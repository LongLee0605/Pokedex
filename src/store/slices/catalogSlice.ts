import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  fetchPokemonPageLive,
  type NamedApiResource,
} from "@/lib/pokeapi";
import { extractPokemonIdFromUrl } from "@/lib/utils";

const PAGE_SIZE = 200;

export type CatalogEntry = {
  name: string;
  url: string;
  id: number;
};

export type CatalogState = {
  entries: CatalogEntry[];
  totalCount: number | null;
  status: "idle" | "loading" | "ready" | "failed";
  error: string | null;
};

const initialState: CatalogState = {
  entries: [],
  totalCount: null,
  status: "idle",
  error: null,
};

function normalize(results: NamedApiResource[]): CatalogEntry[] {
  return results
    .map((r) => {
      const id = extractPokemonIdFromUrl(r.url);
      if (id == null) return null;
      return { name: r.name, url: r.url, id };
    })
    .filter((x): x is CatalogEntry => x != null);
}

export function buildCatalogStateFromResults(
  results: NamedApiResource[],
  totalCount: number,
): CatalogState {
  return {
    entries: normalize(results).sort((a, b) => a.id - b.id),
    totalCount,
    status: "ready",
    error: null,
  };
}

async function loadAllPagesParallel(): Promise<{
  results: NamedApiResource[];
  totalCount: number;
}> {
  const first = await fetchPokemonPageLive(PAGE_SIZE, 0);
  const { count } = first;
  const offsets: number[] = [];
  for (let o = PAGE_SIZE; o < count; o += PAGE_SIZE) {
    offsets.push(o);
  }
  const rest =
    offsets.length > 0
      ? await Promise.all(
          offsets.map((offset) => fetchPokemonPageLive(PAGE_SIZE, offset)),
        )
      : [];
  const results = [
    ...first.results,
    ...rest.flatMap((p) => p.results),
  ];
  return { results, totalCount: count };
}

export const loadFullCatalog = createAsyncThunk(
  "catalog/loadFull",
  async (_, { rejectWithValue }) => {
    const delays = [0, 400, 1200];
    let lastMessage = "Failed to load Pokemon list";
    for (let attempt = 0; attempt < delays.length; attempt++) {
      if (delays[attempt] > 0) {
        await new Promise((r) => setTimeout(r, delays[attempt]));
      }
      try {
        return await loadAllPagesParallel();
      } catch (e) {
        lastMessage =
          e instanceof Error ? e.message : "Failed to load Pokemon list";
      }
    }
    return rejectWithValue(lastMessage);
  },
);

export const catalogSlice = createSlice({
  name: "catalog",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadFullCatalog.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(loadFullCatalog.fulfilled, (state, action) => {
        state.status = "ready";
        state.entries = normalize(action.payload.results).sort(
          (a, b) => a.id - b.id,
        );
        state.totalCount = action.payload.totalCount;
      })
      .addCase(loadFullCatalog.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          (action.payload as string) ?? action.error.message ?? "Unknown error";
      });
  },
});

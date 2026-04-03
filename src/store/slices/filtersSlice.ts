import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { fetchTypeLive } from "@/lib/pokeapi";

type FiltersState = {
  searchQuery: string;
  /** Type API name, e.g. "fire", or null = all */
  selectedType: string | null;
  /** Pokémon names allowed when type filter active */
  typeMemberNames: Set<string> | null;
  typeFilterStatus: "idle" | "loading" | "ready" | "failed";
  visibleCount: number;
  showFavoritesOnly: boolean;
};

const initialState: FiltersState = {
  searchQuery: "",
  selectedType: null,
  typeMemberNames: null,
  typeFilterStatus: "idle",
  visibleCount: 48,
  showFavoritesOnly: false,
};

export const applyTypeFilter = createAsyncThunk(
  "filters/applyType",
  async (typeName: string, { rejectWithValue }) => {
    try {
      const detail = await fetchTypeLive(typeName);
      const names = new Set(
        detail.pokemon.map((p) => p.pokemon.name.toLowerCase()),
      );
      return { typeName, names };
    } catch (e) {
      return rejectWithValue(
        e instanceof Error ? e.message : "Type filter failed",
      );
    }
  },
);

export const filtersSlice = createSlice({
  name: "filters",
  initialState,
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      state.visibleCount = 48;
    },
    setShowFavoritesOnly: (state, action: PayloadAction<boolean>) => {
      state.showFavoritesOnly = action.payload;
      state.visibleCount = 48;
    },
    setSelectedType: (state, action: PayloadAction<string | null>) => {
      state.selectedType = action.payload;
      state.typeMemberNames = null;
      state.typeFilterStatus = action.payload ? "loading" : "idle";
      state.visibleCount = 48;
    },
    loadMoreVisible: (state) => {
      state.visibleCount += 48;
    },
    resetVisible: (state) => {
      state.visibleCount = 48;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(applyTypeFilter.pending, (state) => {
        state.typeFilterStatus = "loading";
      })
      .addCase(applyTypeFilter.fulfilled, (state, action) => {
        state.typeFilterStatus = "ready";
        state.typeMemberNames = action.payload.names;
      })
      .addCase(applyTypeFilter.rejected, (state) => {
        state.typeFilterStatus = "failed";
        state.typeMemberNames = null;
        state.selectedType = null;
      });
  },
});

export const {
  setSearchQuery,
  setSelectedType,
  loadMoreVisible,
  resetVisible,
  setShowFavoritesOnly,
} = filtersSlice.actions;

import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

const STORAGE_KEY = "pokedex:favorites";

export type FavoritesState = {
  ids: number[];
};

const initialState: FavoritesState = {
  ids: [],
};

export const favoritesSlice = createSlice({
  name: "favorites",
  initialState,
  reducers: {
    hydrateFavorites: (state, action: PayloadAction<number[]>) => {
      state.ids = action.payload;
    },
    toggleFavorite: (state, action: PayloadAction<number>) => {
      const id = action.payload;
      const i = state.ids.indexOf(id);
      if (i >= 0) state.ids.splice(i, 1);
      else state.ids.push(id);
    },
  },
});

export const { hydrateFavorites, toggleFavorite } = favoritesSlice.actions;

export function readFavoritesFromStorage(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is number => typeof x === "number");
  } catch {
    return [];
  }
}

export function writeFavoritesToStorage(ids: number[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    /* ignore */
  }
}

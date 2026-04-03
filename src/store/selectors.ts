import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "./store";

const selectCatalogEntries = (s: RootState) => s.catalog.entries;
const selectSearch = (s: RootState) => s.filters.searchQuery.trim().toLowerCase();
const selectTypeMembers = (s: RootState) => s.filters.typeMemberNames;
const selectSelectedType = (s: RootState) => s.filters.selectedType;
const selectVisibleCount = (s: RootState) => s.filters.visibleCount;
const selectTypeFilterStatus = (s: RootState) => s.filters.typeFilterStatus;
const selectShowFavoritesOnly = (s: RootState) => s.filters.showFavoritesOnly;
const selectFavoriteIds = (s: RootState) => s.favorites.ids;

export const selectFilteredPokemon = createSelector(
  [
    selectCatalogEntries,
    selectSearch,
    selectTypeMembers,
    selectSelectedType,
    selectTypeFilterStatus,
    selectShowFavoritesOnly,
    selectFavoriteIds,
  ],
  (
    entries,
    search,
    typeMembers,
    selectedType,
    typeStatus,
    favOnly,
    favIds,
  ) => {
    let list = entries;
    if (favOnly) {
      const set = new Set(favIds);
      list = list.filter((e) => set.has(e.id));
    }
    if (search) {
      list = list.filter((e) => e.name.includes(search));
    }
    if (selectedType) {
      if (!typeMembers || typeStatus === "loading") {
        return [];
      }
      list = list.filter((e) => typeMembers.has(e.name.toLowerCase()));
    }
    return list;
  },
);

export const selectVisiblePokemon = createSelector(
  [selectFilteredPokemon, selectVisibleCount],
  (filtered, count) => filtered.slice(0, count),
);

export const selectHasMore = createSelector(
  [selectFilteredPokemon, selectVisibleCount],
  (filtered, count) => filtered.length > count,
);

export const selectFilteredTotal = createSelector(
  [selectFilteredPokemon],
  (filtered) => filtered.length,
);

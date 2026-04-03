import { configureStore } from "@reduxjs/toolkit";
import {
  catalogSlice,
  type CatalogState,
} from "./slices/catalogSlice";
import { favoritesSlice } from "./slices/favoritesSlice";
import { filtersSlice } from "./slices/filtersSlice";

export type MakeStoreOptions = {
  /** Filled on the server so the list renders without a client-only fetch. */
  catalog?: CatalogState;
};

export const makeStore = (options?: MakeStoreOptions) =>
  configureStore({
    reducer: {
      catalog: catalogSlice.reducer,
      filters: filtersSlice.reducer,
      favorites: favoritesSlice.reducer,
    },
    preloadedState: options?.catalog
      ? {
          catalog: options.catalog,
          filters: filtersSlice.getInitialState(),
          favorites: favoritesSlice.getInitialState(),
        }
      : undefined,
    middleware: (getDefault) =>
      getDefault({
        serializableCheck: {
          ignoredActions: ["filters/applyType/fulfilled"],
          ignoredPaths: ["filters.typeMemberNames"],
        },
      }),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];

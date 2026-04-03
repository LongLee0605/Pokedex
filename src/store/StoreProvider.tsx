"use client";

import { useEffect, useRef } from "react";
import { Provider } from "react-redux";
import { makeStore, type AppStore } from "./store";
import { loadFullCatalog, buildCatalogStateFromResults } from "./slices/catalogSlice";
import type { NamedApiResource } from "@/lib/pokeapi";
import {
  hydrateFavorites,
  writeFavoritesToStorage,
  readFavoritesFromStorage,
} from "./slices/favoritesSlice";

type Props = {
  children: React.ReactNode;
  initialCatalog?: {
    results: NamedApiResource[];
    totalCount: number;
  } | null;
};

export function StoreProvider({ children, initialCatalog }: Props) {
  const storeRef = useRef<AppStore | undefined>(undefined);
  if (!storeRef.current) {
    const hasServerIndex =
      initialCatalog != null &&
      initialCatalog.results.length > 0 &&
      initialCatalog.totalCount > 0;
    storeRef.current = makeStore(
      hasServerIndex
        ? {
            catalog: buildCatalogStateFromResults(
              initialCatalog.results,
              initialCatalog.totalCount,
            ),
          }
        : undefined,
    );
  }

  useEffect(() => {
    const store = storeRef.current!;
    store.dispatch(hydrateFavorites(readFavoritesFromStorage()));
    if (store.getState().catalog.status !== "ready") {
      void store.dispatch(loadFullCatalog());
    }
  }, []);

  useEffect(() => {
    const store = storeRef.current!;
    let prev = JSON.stringify(store.getState().favorites.ids);
    const unsub = store.subscribe(() => {
      const ids = store.getState().favorites.ids;
      const next = JSON.stringify(ids);
      if (next === prev) return;
      prev = next;
      writeFavoritesToStorage(ids);
    });
    return unsub;
  }, []);

  return <Provider store={storeRef.current}>{children}</Provider>;
}

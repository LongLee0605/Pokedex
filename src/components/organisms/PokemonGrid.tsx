"use client";

import { PokemonCard } from "@/components/molecules/PokemonCard";
import { Button } from "@/components/atoms/Button";
import { Spinner } from "@/components/atoms/Spinner";
import { Skeleton } from "@/components/atoms/Skeleton";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  selectFilteredTotal,
  selectHasMore,
  selectVisiblePokemon,
} from "@/store/selectors";
import { loadMoreVisible } from "@/store/slices/filtersSlice";

export function PokemonGrid() {
  const dispatch = useAppDispatch();
  const catalogStatus = useAppSelector((s) => s.catalog.status);
  const catalogError = useAppSelector((s) => s.catalog.error);
  const typeStatus = useAppSelector((s) => s.filters.typeFilterStatus);
  const selectedType = useAppSelector((s) => s.filters.selectedType);

  const visible = useAppSelector(selectVisiblePokemon);
  const total = useAppSelector(selectFilteredTotal);
  const hasMore = useAppSelector(selectHasMore);

  if (catalogStatus === "loading" || catalogStatus === "idle") {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <Skeleton key={i} className="h-56 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (catalogStatus === "failed") {
    return (
      <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-center text-red-200">
        {catalogError ?? "Could not load Pokemon. Try again later."}
      </p>
    );
  }

  const typeLoading = selectedType && typeStatus === "loading";

  return (
    <div className="space-y-6">
      {typeLoading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-zinc-400">
          <Spinner />
          <span>Loading {selectedType} Pokemon...</span>
        </div>
      ) : visible.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-white/5 p-10 text-center text-zinc-400">
          No Pokemon match your filters. Try clearing search or type.
        </p>
      ) : (
        <>
          <p className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-400">
            Showing{" "}
            <span className="font-semibold text-zinc-200">{visible.length}</span>{" "}
            of <span className="font-semibold text-zinc-200">{total}</span>
          </p>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
            {visible.map((p) => (
              <li key={p.id}>
                <PokemonCard id={p.id} name={p.name} />
              </li>
            ))}
          </ul>
          {hasMore && (
            <div className="flex justify-center pt-2">
              <Button
                type="button"
                variant="primary"
                onClick={() => dispatch(loadMoreVisible())}
              >
                Load more
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

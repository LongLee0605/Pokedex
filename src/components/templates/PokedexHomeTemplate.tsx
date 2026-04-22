"use client";

import { SearchField } from "@/components/molecules/SearchField";
import { TypeFilterSelect } from "@/components/molecules/TypeFilterSelect";
import { FavoritesOnlyToggle } from "@/components/molecules/FavoritesOnlyToggle";
import { PokemonGrid } from "@/components/organisms/PokemonGrid";
import { useAppSelector } from "@/store/hooks";
import { selectFilteredTotal } from "@/store/selectors";

export function PokedexHomeTemplate() {
  const total = useAppSelector((s) => s.catalog.totalCount);
  const status = useAppSelector((s) => s.catalog.status);
  const filtered = useAppSelector(selectFilteredTotal);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8 md:px-6 md:py-10">
      <section className="ui-panel space-y-5 p-6 md:p-8">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-50 md:text-4xl">
            Pokemon Explorer
          </h1>
          <p className="max-w-3xl text-sm leading-relaxed text-zinc-400 md:text-base">
            Search, filter, and inspect Pokemon data using PokéAPI v2. Open any card
            to explore stats, evolutions, encounters, and forms in detail.
          </p>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end">
            <SearchField />
            <TypeFilterSelect />
          </div>
          <FavoritesOnlyToggle />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400 md:text-sm">
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
            Catalog: {status === "ready" && total != null ? total : "-"}
          </span>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1">
            Matched: {status === "ready" ? filtered : "-"}
          </span>
        </div>
      </section>

      <section className="ui-panel-soft p-4 md:p-5">
        <PokemonGrid />
      </section>
    </div>
  );
}

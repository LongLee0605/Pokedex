"use client";

import { SearchField } from "@/components/molecules/SearchField";
import { TypeFilterSelect } from "@/components/molecules/TypeFilterSelect";
import { FavoritesOnlyToggle } from "@/components/molecules/FavoritesOnlyToggle";
import { PokemonGrid } from "@/components/organisms/PokemonGrid";
import { useAppSelector } from "@/store/hooks";

export function PokedexHomeTemplate() {
  const count = useAppSelector((s) => s.catalog.totalCount);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 md:px-6">
      <section className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-50 md:text-4xl">
          Explore every Pokemon
        </h1>
        <p className="max-w-2xl text-zinc-400">
          Fast search, type filters, favorites, and rich detail pages with stats,
          abilities, matchups, and evolution - built for clarity and speed.
        </p>
        {count != null && (
          <p className="text-sm text-emerald-400/90">
            {count.toLocaleString()} species indexed from{" "}
            <a
              href="https://pokeapi.co/docs/v2"
              className="underline underline-offset-2 hover:text-emerald-300"
              target="_blank"
              rel="noreferrer"
            >
              PokeAPI
            </a>
          </p>
        )}
      </section>

      <section
        className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-surface-elevated/50 p-4 backdrop-blur-md md:flex-row md:flex-wrap md:items-end"
        aria-label="Filters"
      >
        <SearchField />
        <TypeFilterSelect />
        <div className="flex flex-col gap-1 md:ml-auto">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
            Library
          </span>
          <FavoritesOnlyToggle />
        </div>
      </section>

      <PokemonGrid />
    </div>
  );
}

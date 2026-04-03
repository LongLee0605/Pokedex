"use client";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  applyTypeFilter,
  setSelectedType,
} from "@/store/slices/filtersSlice";
import { TYPE_NAMES } from "@/lib/pokeapi";
import { formatPokemonName } from "@/lib/utils";

export function TypeFilterSelect() {
  const dispatch = useAppDispatch();
  const selected = useAppSelector((s) => s.filters.selectedType);
  const status = useAppSelector((s) => s.filters.typeFilterStatus);

  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor="type-filter"
        className="text-xs font-medium uppercase tracking-wider text-zinc-500"
      >
        Type
      </label>
      <select
        id="type-filter"
        className="min-h-11 w-full min-w-[160px] cursor-pointer rounded-xl border border-white/10 bg-black/30 px-3 text-sm text-zinc-100 focus:border-emerald-400/50 focus:outline-none focus:ring-2 focus:ring-emerald-400/20 md:w-auto"
        value={selected ?? ""}
        disabled={status === "loading"}
        onChange={(e) => {
          const v = e.target.value;
          if (!v) {
            dispatch(setSelectedType(null));
            return;
          }
          dispatch(setSelectedType(v));
          void dispatch(applyTypeFilter(v));
        }}
      >
        <option value="">All types</option>
        {TYPE_NAMES.map((t) => (
          <option key={t} value={t}>
            {formatPokemonName(t)}
          </option>
        ))}
      </select>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/atoms/Input";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useAppDispatch } from "@/store/hooks";
import { setSearchQuery } from "@/store/slices/filtersSlice";

export function SearchField() {
  const dispatch = useAppDispatch();
  const [local, setLocal] = useState("");
  const debounced = useDebouncedValue(local, 240);

  useEffect(() => {
    dispatch(setSearchQuery(debounced));
  }, [debounced, dispatch]);

  return (
    <div className="relative w-full max-w-md">
      <label htmlFor="pokedex-search" className="sr-only">
        Search Pokemon by name
      </label>
      <Input
        id="pokedex-search"
        value={local}
        onChange={(e) => setLocal(e.target.value)}
        placeholder="Search by name (e.g. charizard, pikachu)…"
        autoComplete="off"
        spellCheck={false}
      />
    </div>
  );
}

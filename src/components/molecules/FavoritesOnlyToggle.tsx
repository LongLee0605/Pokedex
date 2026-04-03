"use client";

import { Button } from "@/components/atoms/Button";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setShowFavoritesOnly } from "@/store/slices/filtersSlice";

export function FavoritesOnlyToggle() {
  const dispatch = useAppDispatch();
  const on = useAppSelector((s) => s.filters.showFavoritesOnly);
  const count = useAppSelector((s) => s.favorites.ids.length);

  return (
    <Button
      type="button"
      variant={on ? "primary" : "outline"}
      size="sm"
      onClick={() => dispatch(setShowFavoritesOnly(!on))}
      aria-pressed={on}
      disabled={count === 0 && !on}
      title={
        count === 0 && !on
          ? "Save Pokemon with the heart on each card first"
          : undefined
      }
    >
      Favorites{count > 0 ? ` (${count})` : ""}
    </Button>
  );
}

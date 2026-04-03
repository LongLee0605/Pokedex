"use client";

import { Button } from "@/components/atoms/Button";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleFavorite } from "@/store/slices/favoritesSlice";

type Props = { pokemonId: number };

export function FavoriteToggle({ pokemonId }: Props) {
  const dispatch = useAppDispatch();
  const isFav = useAppSelector((s) => s.favorites.ids.includes(pokemonId));

  return (
    <Button
      type="button"
      variant={isFav ? "primary" : "outline"}
      size="md"
      onClick={() => dispatch(toggleFavorite(pokemonId))}
      aria-pressed={isFav}
    >
      {isFav ? "Saved" : "Save to favorites"}
    </Button>
  );
}

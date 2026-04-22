"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPokemonName } from "@/lib/utils";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toggleFavorite } from "@/store/slices/favoritesSlice";
import { cn } from "@/lib/utils";

type Props = {
  id: number;
  name: string;
};

export function PokemonCard({ id, name }: Props) {
  const dispatch = useAppDispatch();
  const isFav = useAppSelector((s) => s.favorites.ids.includes(id));

  const sprite = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-zinc-900/90 to-zinc-900/70 p-4 shadow-card backdrop-blur-md transition",
        "hover:-translate-y-0.5 hover:border-emerald-400/35 hover:shadow-glow",
      )}
    >
      <div className="absolute right-2 top-2 z-10">
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            dispatch(toggleFavorite(id));
          }}
          className="flex size-9 items-center justify-center rounded-full bg-black/40 text-lg text-zinc-300 backdrop-blur transition hover:bg-rose-500/20 hover:text-rose-300"
          aria-pressed={isFav}
          aria-label={isFav ? "Remove from favorites" : "Add to favorites"}
        >
          {isFav ? "♥" : "♡"}
        </button>
      </div>
      <Link
        href={`/pokemon/${id}`}
        className="flex flex-1 flex-col outline-none ring-emerald-400/0 focus-visible:ring-2"
      >
        <div className="relative mx-auto aspect-square w-[76%] max-w-[150px]">
          <Image
            src={sprite}
            alt=""
            fill
            className="object-contain drop-shadow-lg transition duration-300 group-hover:scale-105"
            sizes="140px"
            unoptimized
          />
        </div>
        <p className="mt-1 text-center text-xs font-medium text-zinc-500">
          #{String(id).padStart(4, "0")}
        </p>
        <h3 className="text-center text-[17px] font-semibold text-zinc-50">
          {formatPokemonName(name)}
        </h3>
        <p className="mt-2 text-center text-xs text-zinc-500">
          Tap for stats, types & evolution
        </p>
      </Link>
    </article>
  );
}

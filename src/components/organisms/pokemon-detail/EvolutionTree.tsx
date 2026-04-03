import Link from "next/link";
import type { ChainLink } from "@/lib/pokeapi";
import { extractPokemonIdFromUrl, formatPokemonName } from "@/lib/utils";

function EvolutionNode({ link }: { link: ChainLink }) {
  const id = extractPokemonIdFromUrl(link.species.url);
  if (id == null) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={`/pokemon/${id}`}
        className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm font-medium text-zinc-100 transition hover:border-emerald-400/40 hover:bg-emerald-500/10"
      >
        {formatPokemonName(link.species.name)}
      </Link>
      {link.evolves_to.length > 0 && (
        <>
          <span className="text-zinc-500" aria-hidden>
            →
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {link.evolves_to.map((next) => (
              <EvolutionNode key={next.species.name} link={next} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

type Props = { chain: ChainLink };

export function EvolutionTree({ chain }: Props) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/20 p-4">
      <EvolutionNode link={chain} />
    </div>
  );
}

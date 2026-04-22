import Link from "next/link";
import Image from "next/image";
import {
  getPokemonDisplayArtwork,
  type ChainLink,
  type PokemonDetail,
} from "@/lib/pokeapi";
import { TypeChip } from "@/components/atoms/TypeChip";
import { extractPokemonIdFromUrl, formatPokemonName } from "@/lib/utils";

function EvolutionNode({
  link,
  byId,
  shinyMode,
}: {
  link: ChainLink;
  byId: Map<number, PokemonDetail>;
  shinyMode: boolean;
}) {
  const id = extractPokemonIdFromUrl(link.species.url);
  if (id == null) return null;
  const detail = byId.get(id);
  const sprite = detail ? getPokemonDisplayArtwork(detail, shinyMode) : null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link
        href={`/pokemon/${id}`}
        className="group flex min-w-[210px] items-center gap-4 rounded-2xl border border-white/15 bg-gradient-to-br from-white/10 via-white/5 to-transparent p-3 pr-4 text-sm font-medium text-zinc-100 shadow-md shadow-black/20 transition hover:-translate-y-0.5 hover:border-emerald-400/45 hover:shadow-emerald-900/30"
      >
        <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-white/10 bg-black/30">
          {sprite ? (
            <Image
              src={sprite}
              alt={formatPokemonName(link.species.name)}
              fill
              className="object-contain p-2"
              unoptimized
            />
          ) : null}
        </div>
        <div className="space-y-1">
          <p className="text-xs font-medium tracking-wide text-zinc-400">
            #{String(id).padStart(4, "0")}
          </p>
          <p className="text-base font-semibold text-zinc-100 group-hover:text-emerald-300">
            {formatPokemonName(link.species.name)}
          </p>
          <div className="mt-1 flex flex-wrap gap-1">
            {(detail?.types ?? []).map((t) => (
              <TypeChip key={`${id}-${t.type.name}`} typeName={t.type.name} small />
            ))}
          </div>
        </div>
      </Link>
      {link.evolves_to.length > 0 && (
        <>
          <span className="text-lg text-zinc-500" aria-hidden>
            →
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {link.evolves_to.map((next) => (
              <EvolutionNode
                key={next.species.name}
                link={next}
                byId={byId}
                shinyMode={shinyMode}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

type Props = {
  chain: ChainLink;
  evolutionPokemon: PokemonDetail[];
  shinyMode: boolean;
};

export function EvolutionTree({ chain, evolutionPokemon, shinyMode }: Props) {
  const byId = new Map(evolutionPokemon.map((p) => [p.id, p]));

  return (
    <div className="app-scroll overflow-x-auto rounded-2xl border border-white/10 bg-gradient-to-br from-black/35 via-black/20 to-transparent p-5">
      <EvolutionNode link={chain} byId={byId} shinyMode={shinyMode} />
    </div>
  );
}

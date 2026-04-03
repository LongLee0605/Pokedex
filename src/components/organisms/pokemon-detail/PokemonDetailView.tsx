import Image from "next/image";
import Link from "next/link";
import { TypeChip } from "@/components/atoms/TypeChip";
import { StatBar } from "@/components/atoms/StatBar";
import { FavoriteToggle } from "@/components/molecules/FavoriteToggle";
import { EvolutionTree } from "@/components/organisms/pokemon-detail/EvolutionTree";
import type {
  EvolutionChain,
  PokemonDetail,
  PokemonSpecies,
  TypeDetail,
} from "@/lib/pokeapi";
import { pickEnglishFlavorText } from "@/lib/flavor-text";
import { formatPokemonName } from "@/lib/utils";

type Props = {
  pokemon: PokemonDetail;
  species: PokemonSpecies;
  evolution: EvolutionChain;
  typeDetails: TypeDetail[];
};

const STAT_LABEL: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
};

function englishGenus(genera: PokemonSpecies["genera"]) {
  const g = genera.find((x) => x.language.name === "en");
  return g?.genus ?? "Pokemon";
}

export function PokemonDetailView({
  pokemon,
  species,
  evolution,
  typeDetails,
}: Props) {
  const art =
    pokemon.sprites.other?.["official-artwork"]?.front_default ??
    pokemon.sprites.front_default ??
    null;

  const flavor = pickEnglishFlavorText(species.flavor_text_entries);
  const genus = englishGenus(species.genera);

  const levelMoves = pokemon.moves
    .flatMap((m) =>
      m.version_group_details
        .filter((d) => d.move_learn_method.name === "level-up")
        .map((d) => ({
          name: m.move.name,
          level: d.level_learned_at,
        })),
    )
    .filter((m) => m.level > 0)
    .sort((a, b) => a.level - b.level)
    .slice(0, 24);

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 md:px-6">
      <nav className="text-sm text-zinc-500">
        <Link href="/" className="hover:text-emerald-400">
          Browse
        </Link>
        <span className="mx-2 text-zinc-600">/</span>
        <span className="text-zinc-300">{formatPokemonName(pokemon.name)}</span>
      </nav>

      <section className="grid gap-8 lg:grid-cols-[minmax(0,320px)_1fr] lg:items-start">
        <div className="relative mx-auto aspect-square w-full max-w-[320px]">
          {art ? (
            <Image
              src={art}
              alt={formatPokemonName(pokemon.name)}
              fill
              className="object-contain drop-shadow-2xl"
              priority
              unoptimized
            />
          ) : (
            <div className="flex h-full items-center justify-center rounded-3xl border border-dashed border-white/20 text-zinc-500">
              No artwork
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium text-emerald-400/90">
                #{String(pokemon.id).padStart(4, "0")}
              </p>
              <h1 className="text-4xl font-bold tracking-tight text-zinc-50">
                {formatPokemonName(pokemon.name)}
              </h1>
              <p className="mt-1 text-lg text-zinc-400">{genus}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {pokemon.types.map((t) => (
                  <TypeChip key={t.slot} typeName={t.type.name} />
                ))}
              </div>
            </div>
            <FavoriteToggle pokemonId={pokemon.id} />
          </div>

          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <dt className="text-xs uppercase tracking-wide text-zinc-500">
                Height
              </dt>
              <dd className="text-lg font-semibold text-zinc-100">
                {(pokemon.height / 10).toFixed(1)} m
              </dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <dt className="text-xs uppercase tracking-wide text-zinc-500">
                Weight
              </dt>
              <dd className="text-lg font-semibold text-zinc-100">
                {(pokemon.weight / 10).toFixed(1)} kg
              </dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <dt className="text-xs uppercase tracking-wide text-zinc-500">
                Base XP
              </dt>
              <dd className="text-lg font-semibold text-zinc-100">
                {pokemon.base_experience}
              </dd>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/5 p-3">
              <dt className="text-xs uppercase tracking-wide text-zinc-500">
                Habitat
              </dt>
              <dd className="text-lg font-semibold capitalize text-zinc-100">
                {species.habitat?.name?.replace(/-/g, " ") ?? "Unknown"}
              </dd>
            </div>
          </dl>

          {(species.is_legendary || species.is_mythical) && (
            <p className="text-sm text-amber-300/90">
              {species.is_mythical ? "Mythical" : "Legendary"} Pokemon
            </p>
          )}

          {flavor && (
            <blockquote className="rounded-2xl border border-white/10 bg-surface-elevated/60 p-5 text-zinc-300">
              {flavor}
            </blockquote>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-zinc-100">Base stats</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {pokemon.stats.map((s) => (
            <StatBar
              key={s.stat.name}
              label={STAT_LABEL[s.stat.name] ?? s.stat.name}
              value={s.base_stat}
            />
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-zinc-100">Abilities</h2>
        <ul className="flex flex-wrap gap-2">
          {pokemon.abilities.map((a) => (
            <li
              key={a.slot}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-200"
            >
              {formatPokemonName(a.ability.name)}
              {a.is_hidden && (
                <span className="ml-2 text-xs text-violet-300">(hidden)</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-zinc-100">
          Type matchups (defending)
        </h2>
        <p className="text-sm text-zinc-500">
          Per-type relations from PokeAPI; dual-type defense uses combined
          typings in games - use this as a quick reference.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          {typeDetails.map((t) => (
            <div
              key={t.id}
              className="space-y-3 rounded-2xl border border-white/10 bg-black/25 p-4"
            >
              <TypeChip typeName={t.name} />
              <div className="grid gap-2 text-sm">
                <MatchRow
                  label="Weak to (×2)"
                  items={t.damage_relations.double_damage_from}
                />
                <MatchRow
                  label="Resists (×½)"
                  items={t.damage_relations.half_damage_from}
                />
                <MatchRow
                  label="Immune"
                  items={t.damage_relations.no_damage_from}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-zinc-100">
          Level-up moves (sample)
        </h2>
        <ul className="columns-1 gap-3 sm:columns-2">
          {levelMoves.map((m) => (
            <li
              key={`${m.name}-${m.level}`}
              className="mb-2 break-inside-avoid rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200"
            >
              <span className="font-medium text-emerald-300">Lv. {m.level}</span>{" "}
              {formatPokemonName(m.name)}
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-zinc-100">Evolution</h2>
        <EvolutionTree chain={evolution.chain} />
      </section>
    </div>
  );
}

function MatchRow({
  label,
  items,
}: {
  label: string;
  items: { name: string }[];
}) {
  if (items.length === 0) {
    return (
      <div>
        <p className="text-xs uppercase tracking-wide text-zinc-500">{label}</p>
        <p className="text-zinc-600">-</p>
      </div>
    );
  }
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-zinc-500">{label}</p>
      <div className="mt-1 flex flex-wrap gap-1">
        {items.map((i) => (
          <TypeChip key={i.name} typeName={i.name} small />
        ))}
      </div>
    </div>
  );
}

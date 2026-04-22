"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { TypeChip } from "@/components/atoms/TypeChip";
import { StatBar } from "@/components/atoms/StatBar";
import { FavoriteToggle } from "@/components/molecules/FavoriteToggle";
import { EvolutionTree } from "@/components/organisms/pokemon-detail/EvolutionTree";
import type {
  EvolutionChain,
  PokemonDetail,
  PokemonEncounter,
  PokemonSpecies,
  TypeDetail,
} from "@/lib/pokeapi";
import { TYPE_NAMES, getPokemonDisplayArtwork } from "@/lib/pokeapi";
import { pickEnglishFlavorText } from "@/lib/flavor-text";
import { formatPokemonName } from "@/lib/utils";

type Props = {
  pokemon: PokemonDetail;
  species: PokemonSpecies;
  evolution: EvolutionChain;
  typeDetails: TypeDetail[];
  encounters: PokemonEncounter[];
  evolutionPokemon: PokemonDetail[];
};

const STAT_LABEL: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  "special-attack": "Sp. Atk",
  "special-defense": "Sp. Def",
  speed: "Speed",
};

const VERSION_GROUP_PRIORITY = [
  "scarlet-violet",
  "sword-shield",
  "ultra-sun-ultra-moon",
  "sun-moon",
  "omega-ruby-alpha-sapphire",
  "x-y",
  "black-2-white-2",
  "black-white",
  "heartgold-soulsilver",
  "platinum",
  "diamond-pearl",
  "emerald",
  "ruby-sapphire",
  "crystal",
  "gold-silver",
  "yellow",
  "red-blue",
] as const;

function englishGenus(genera: PokemonSpecies["genera"]) {
  const g = genera.find((x) => x.language.name === "en");
  return g?.genus ?? "Pokemon";
}

function computeCombinedDefense(typeDetails: TypeDetail[]) {
  const multipliers = new Map<string, number>(
    TYPE_NAMES.map((typeName) => [typeName, 1]),
  );

  for (const detail of typeDetails) {
    for (const source of detail.damage_relations.double_damage_from) {
      multipliers.set(source.name, (multipliers.get(source.name) ?? 1) * 2);
    }
    for (const source of detail.damage_relations.half_damage_from) {
      multipliers.set(source.name, (multipliers.get(source.name) ?? 1) * 0.5);
    }
    for (const source of detail.damage_relations.no_damage_from) {
      multipliers.set(source.name, 0);
    }
  }

  const entries = Array.from(multipliers.entries()).map(([name, multiplier]) => ({
    name,
    multiplier,
  }));

  return {
    quadWeak: entries.filter((x) => x.multiplier === 4),
    weak: entries.filter((x) => x.multiplier === 2),
    neutral: entries.filter((x) => x.multiplier === 1),
    resist: entries.filter((x) => x.multiplier === 0.5),
    quadResist: entries.filter((x) => x.multiplier === 0.25),
    immune: entries.filter((x) => x.multiplier === 0),
  };
}

function pickPreferredVersionGroup(pokemon: PokemonDetail): string | null {
  const available = new Set<string>();
  for (const move of pokemon.moves) {
    for (const detail of move.version_group_details) {
      available.add(detail.version_group.name);
    }
  }

  for (const candidate of VERSION_GROUP_PRIORITY) {
    if (available.has(candidate)) return candidate;
  }

  const first = available.values().next();
  return first.done ? null : first.value;
}

export function PokemonDetailView({
  pokemon,
  species,
  evolution,
  typeDetails,
  encounters,
  evolutionPokemon,
}: Props) {
  const [isShiny, setIsShiny] = useState(false);
  const [openQuickActions, setOpenQuickActions] = useState(false);

  const art = getPokemonDisplayArtwork(pokemon, isShiny);

  const flavor = pickEnglishFlavorText(species.flavor_text_entries);
  const genus = englishGenus(species.genera);
  const preferredVersionGroup = pickPreferredVersionGroup(pokemon);

  const levelMoves = pokemon.moves
    .flatMap((m) => {
      const detail = m.version_group_details.find(
        (d) =>
          d.move_learn_method.name === "level-up" &&
          d.version_group.name === preferredVersionGroup,
      );
      if (!detail) return [];
      return [
        {
          name: m.move.name,
          level: detail.level_learned_at,
          versionGroup: detail.version_group.name,
        },
      ];
    })
    .filter((m) => m.level > 0)
    .sort((a, b) => a.level - b.level)
    .reduce<{ name: string; level: number; versionGroup: string }[]>(
      (acc, move) => {
        if (acc.some((x) => x.name === move.name)) return acc;
        acc.push(move);
        return acc;
      },
      [],
    );

  const machineMoves = pokemon.moves
    .flatMap((m) => {
      const detail = m.version_group_details.find(
        (d) =>
          (d.move_learn_method.name === "machine" ||
            d.move_learn_method.name === "tutor") &&
          d.version_group.name === preferredVersionGroup,
      );
      if (!detail) return [];
      return [{ name: m.move.name, method: detail.move_learn_method.name }];
    })
    .slice(0, 40);
  const orderedGameIndices = [...pokemon.game_indices].sort(
    (a, b) => b.game_index - a.game_index,
  );
  const regularAbilities = pokemon.abilities.filter((a) => !a.is_hidden);
  const hiddenAbilities = pokemon.abilities.filter((a) => a.is_hidden);
  const forms = pokemon.forms.map((f) => formatPokemonName(f.name));
  const heldItems = pokemon.held_items.slice(0, 8);
  const encounterSample = encounters.slice(0, 8);
  const totalBaseStats = pokemon.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
  const defense = computeCombinedDefense(typeDetails);
  const defaultVariety = species.varieties.find((x) => x.is_default);
  const spriteShowcase = isShiny
    ? [pokemon.sprites.front_shiny, pokemon.sprites.back_shiny ?? null]
    : [pokemon.sprites.front_default, pokemon.sprites.back_default ?? null];
  const visibleSprites = spriteShowcase.filter(
    (sprite): sprite is string => Boolean(sprite),
  );

  return (
    <div className="relative mx-auto max-w-6xl space-y-6 px-4 py-8 md:px-6 md:py-10">
      <nav className="text-sm text-zinc-500">
        <Link href="/" className="hover:text-emerald-400">
          Browse
        </Link>
        <span className="mx-2 text-zinc-600">/</span>
        <span className="text-zinc-300">{formatPokemonName(pokemon.name)}</span>
      </nav>

      <section className="ui-panel grid gap-8 p-5 lg:grid-cols-[minmax(0,320px)_1fr] lg:items-start md:p-6">
        <div className="relative mx-auto aspect-square w-full max-w-[320px] rounded-3xl border border-white/10 bg-gradient-to-b from-white/10 to-white/0 p-4 shadow-[0_14px_34px_rgba(0,0,0,0.35)]">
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

        <div className="space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-medium text-emerald-400/90">
                #{String(pokemon.id).padStart(4, "0")}
              </p>
              <h1 className="text-4xl font-bold tracking-tight text-zinc-50">
                {formatPokemonName(pokemon.name)}
              </h1>
              <p className="mt-1 text-lg text-zinc-400">{genus}</p>
              <div className="mt-2 flex flex-wrap gap-2 text-xs text-zinc-400">
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
                  Order #{pokemon.order}
                </span>
                <span className="rounded-full border border-emerald-300/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                  {isShiny ? "Shiny mode" : "Normal mode"}
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
                  {pokemon.is_default ? "Default form" : "Alternate form"}
                </span>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
                  Base stat total: {totalBaseStats}
                </span>
              </div>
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

      <section className="ui-panel space-y-4 p-5 md:p-6">
        <h2 className="ui-section-title">Evolution</h2>
        <EvolutionTree
          chain={evolution.chain}
          evolutionPokemon={evolutionPokemon}
          shinyMode={isShiny}
        />
      </section>

      <section className="ui-panel space-y-4 p-5 md:p-6">
        <h2 className="ui-section-title">Base stats</h2>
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

      <section className="ui-panel space-y-4 p-5 md:p-6">
        <h2 className="ui-section-title">Abilities</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <DataCard title="Regular abilities">
            {regularAbilities.length === 0 ? (
              <EmptyText />
            ) : (
              <ul className="flex flex-wrap gap-2">
                {regularAbilities.map((a) => (
                  <li
                    key={a.slot}
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-zinc-200"
                  >
                    {formatPokemonName(a.ability.name)}
                  </li>
                ))}
              </ul>
            )}
          </DataCard>
          <DataCard title="Hidden abilities">
            {hiddenAbilities.length === 0 ? (
              <EmptyText />
            ) : (
              <ul className="flex flex-wrap gap-2">
                {hiddenAbilities.map((a) => (
                  <li
                    key={a.slot}
                    className="rounded-xl border border-violet-300/20 bg-violet-500/10 px-4 py-2 text-sm text-violet-100"
                  >
                    {formatPokemonName(a.ability.name)}
                  </li>
                ))}
              </ul>
            )}
          </DataCard>
        </div>
      </section>

      <section className="ui-panel space-y-4 p-5 md:p-6">
        <h2 className="ui-section-title">Type matchups (combined defending)</h2>
        <p className="text-sm text-zinc-500">
          Combined multipliers are computed from all current Pokemon typings.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <DataCard title="x4 damage">
            <MatchRow label="Very weak to" items={defense.quadWeak} includeMultiplier />
          </DataCard>
          <DataCard title="x2 damage">
            <MatchRow label="Weak to" items={defense.weak} includeMultiplier />
          </DataCard>
          <DataCard title="x1 damage">
            <MatchRow label="Neutral" items={defense.neutral} includeMultiplier />
          </DataCard>
          <DataCard title="x0.5 damage">
            <MatchRow label="Resists" items={defense.resist} includeMultiplier />
          </DataCard>
          <DataCard title="x0.25 damage">
            <MatchRow label="Strong resist" items={defense.quadResist} includeMultiplier />
          </DataCard>
          <DataCard title="x0 damage">
            <MatchRow label="Immune" items={defense.immune} includeMultiplier />
          </DataCard>
        </div>
      </section>

      <section className="ui-panel space-y-3 p-5 md:p-6">
        <h2 className="ui-section-title">Sprites</h2>
        {visibleSprites.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <EmptyText text="No sprite image available." />
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:max-w-md">
            {visibleSprites.map((sprite) => (
              <div
                key={sprite}
                className="relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-black/20"
              >
                <Image src={sprite} alt={`${pokemon.name} sprite`} fill className="object-contain p-3" unoptimized />
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="ui-panel space-y-4 p-5 md:p-6">
        <h2 className="ui-section-title">Skills</h2>
        <p className="text-sm text-zinc-400">
          Showing move data from{" "}
          <span className="font-medium text-zinc-200">
            {preferredVersionGroup
              ? formatPokemonName(preferredVersionGroup)
              : "available versions"}
          </span>{" "}
          for this Pokemon.
        </p>
        <div className="grid gap-4 lg:grid-cols-2">
          <DataCard title={`Level-up skills (${levelMoves.length})`}>
            {levelMoves.length === 0 ? (
              <EmptyText text="No level-up skills in selected version group." />
            ) : (
              <ul className="app-scroll max-h-[320px] space-y-2 overflow-auto pr-1">
                {levelMoves.map((m) => (
                  <li
                    key={`${m.name}-${m.level}`}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200"
                  >
                    <span className="font-medium text-emerald-300">Lv. {m.level}</span>
                    <span>{formatPokemonName(m.name)}</span>
                  </li>
                ))}
              </ul>
            )}
          </DataCard>
          <DataCard title={`Machine/Tutor skills (${machineMoves.length})`}>
            {machineMoves.length === 0 ? (
              <EmptyText text="No machine or tutor skills in selected version group." />
            ) : (
              <ul className="app-scroll max-h-[320px] space-y-2 overflow-auto pr-1">
                {machineMoves.map((m, idx) => (
                  <li
                    key={`${m.name}-${idx}`}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-zinc-200"
                  >
                    <span>{formatPokemonName(m.name)}</span>
                    <span className="text-xs text-zinc-500">
                      {formatPokemonName(m.method)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </DataCard>
        </div>
      </section>

      <section className="ui-panel space-y-3 p-5 md:p-6">
        <h2 className="ui-section-title">Forms & versions</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <DataCard title="Forms">
            {forms.length === 0 ? (
              <EmptyText />
            ) : (
              <ul className="space-y-2 text-sm text-zinc-200">
                {forms.map((form) => (
                  <li key={form} className="rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                    {form}
                  </li>
                ))}
              </ul>
            )}
          </DataCard>
          <DataCard title="Game indices">
            {orderedGameIndices.length === 0 ? (
              <EmptyText />
            ) : (
              <ul className="app-scroll max-h-[260px] space-y-2 overflow-auto pr-1 text-sm text-zinc-200">
                {orderedGameIndices.map((entry, index) => (
                  <li
                    key={`${entry.version.name}-${index}`}
                    className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2"
                  >
                    <span>{formatPokemonName(entry.version.name)}</span>
                    <span className="tabular-nums text-zinc-400">#{entry.game_index}</span>
                  </li>
                ))}
              </ul>
            )}
          </DataCard>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <DataCard title="Species details">
            <ul className="space-y-2 text-sm text-zinc-300">
              <li className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                <span>Generation</span>
                <span>{formatPokemonName(species.generation.name)}</span>
              </li>
              <li className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                <span>Growth rate</span>
                <span>{formatPokemonName(species.growth_rate.name)}</span>
              </li>
              <li className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                <span>Capture rate</span>
                <span>{species.capture_rate}</span>
              </li>
              <li className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                <span>Base happiness</span>
                <span>{species.base_happiness}</span>
              </li>
              <li className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                <span>Hatch counter</span>
                <span>{species.hatch_counter}</span>
              </li>
            </ul>
          </DataCard>
          <DataCard title="Breeding / variety">
            <ul className="space-y-2 text-sm text-zinc-300">
              <li className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                <span>Gender rate</span>
                <span>{species.gender_rate}</span>
              </li>
              <li className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                <span>Forms switchable</span>
                <span>{species.forms_switchable ? "Yes" : "No"}</span>
              </li>
              <li className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                <span>Gender differences</span>
                <span>{species.has_gender_differences ? "Yes" : "No"}</span>
              </li>
              <li className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                <span>Evolves from</span>
                <span>
                  {species.evolves_from_species
                    ? formatPokemonName(species.evolves_from_species.name)
                    : "-"}
                </span>
              </li>
              <li className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                <span>Default variety</span>
                <span>
                  {defaultVariety
                    ? formatPokemonName(defaultVariety.pokemon.name)
                    : formatPokemonName(pokemon.name)}
                </span>
              </li>
            </ul>
          </DataCard>
        </div>
      </section>

      <section className="ui-panel space-y-3 p-5 md:p-6">
        <h2 className="ui-section-title">Held items</h2>
        {heldItems.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <EmptyText />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {heldItems.map((entry) => (
              <DataCard key={entry.item.name} title={formatPokemonName(entry.item.name)}>
                <ul className="space-y-2 text-sm text-zinc-300">
                  {entry.version_details.slice(0, 4).map((versionDetail, index) => (
                    <li
                      key={`${versionDetail.version.name}-${index}`}
                      className="flex items-center justify-between rounded-lg border border-white/10 bg-black/20 px-3 py-2"
                    >
                      <span>{formatPokemonName(versionDetail.version.name)}</span>
                      <span className="tabular-nums text-zinc-400">{versionDetail.rarity}%</span>
                    </li>
                  ))}
                </ul>
              </DataCard>
            ))}
          </div>
        )}
      </section>

      <section className="ui-panel space-y-3 p-5 md:p-6">
        <h2 className="ui-section-title">Encounters</h2>
        {encounterSample.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <EmptyText text="No encounter data available from current endpoint." />
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {encounterSample.map((encounter) => (
              <DataCard
                key={encounter.location_area.name}
                title={formatPokemonName(encounter.location_area.name)}
              >
                <ul className="space-y-2 text-sm text-zinc-300">
                  {encounter.version_details.slice(0, 4).map((detail) => (
                    <li
                      key={detail.version.name}
                      className="rounded-lg border border-white/10 bg-black/20 px-3 py-2"
                    >
                      <p className="font-medium text-zinc-100">
                        {formatPokemonName(detail.version.name)}
                      </p>
                      <p className="text-zinc-400">Max chance: {detail.max_chance}%</p>
                    </li>
                  ))}
                </ul>
              </DataCard>
            ))}
          </div>
        )}
      </section>

      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
        {openQuickActions && (
          <button
            type="button"
            onClick={() => setIsShiny((prev) => !prev)}
            className="rounded-full border border-emerald-300/40 bg-zinc-900/95 px-4 py-2 text-sm font-medium text-emerald-200 shadow-lg shadow-black/40 transition hover:border-emerald-300 hover:bg-emerald-500/20"
          >
            Shiny: {isShiny ? "On" : "Off"}
          </button>
        )}
        <button
          type="button"
          onClick={() => setOpenQuickActions((prev) => !prev)}
          className="h-12 w-12 rounded-full border border-white/20 bg-zinc-900/95 text-base font-semibold text-zinc-100 shadow-xl shadow-black/50 transition hover:border-emerald-300/50 hover:text-emerald-300"
          aria-label="Toggle quick actions"
          aria-expanded={openQuickActions}
        >
          UI
        </button>
      </div>
    </div>
  );
}

function DataCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <article className="space-y-3 rounded-2xl border border-white/10 bg-gradient-to-b from-black/25 to-black/10 p-4">
      <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-zinc-400">{title}</h3>
      {children}
    </article>
  );
}

function EmptyText({ text = "No data" }: { text?: string }) {
  return <p className="text-sm text-zinc-500">{text}</p>;
}

function MatchRow({
  label,
  items,
  includeMultiplier = false,
}: {
  label: string;
  items: { name: string; multiplier?: number }[];
  includeMultiplier?: boolean;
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
          <span key={i.name} className="inline-flex items-center gap-1">
            <TypeChip typeName={i.name} small />
            {includeMultiplier && typeof i.multiplier === "number" ? (
              <span className="text-[11px] text-zinc-500">x{i.multiplier}</span>
            ) : null}
          </span>
        ))}
      </div>
    </div>
  );
}

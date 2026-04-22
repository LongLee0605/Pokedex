import { notFound } from "next/navigation";
import { PokemonDetailView } from "@/components/organisms/pokemon-detail/PokemonDetailView";
import {
  type ChainLink,
  PokeApiError,
  fetchEvolutionChainByUrl,
  fetchPokemonByIdOrName,
  fetchPokemonEncounters,
  fetchPokemonSpecies,
  fetchType,
} from "@/lib/pokeapi";

type PageProps = { params: Promise<{ id: string }> };

function collectEvolutionPokemonIds(link: ChainLink): number[] {
  const ids: number[] = [];
  const stack: ChainLink[] = [link];
  while (stack.length > 0) {
    const current = stack.pop();
    if (!current) continue;
    const match = /\/pokemon-species\/(\d+)\/?$/.exec(current.species.url);
    if (match) ids.push(Number(match[1]));
    if (current.evolves_to.length > 0) stack.push(...current.evolves_to);
  }
  return [...new Set(ids)];
}

export async function generateMetadata({ params }: PageProps) {
  const { id } = await params;
  try {
    const p = await fetchPokemonByIdOrName(id);
    return {
      title: `${p.name.replace(/-/g, " ")} | Pokedex`,
      description: `Stats, types, abilities, and evolution for ${p.name}.`,
    };
  } catch {
    return { title: "Pokemon | Pokedex" };
  }
}

export default async function PokemonPage({ params }: PageProps) {
  const { id } = await params;

  let pokemon;
  try {
    pokemon = await fetchPokemonByIdOrName(id);
  } catch (e) {
    if (e instanceof PokeApiError && e.status === 404) notFound();
    throw e;
  }

  const species = await fetchPokemonSpecies(pokemon.species.name);
  const evolution = await fetchEvolutionChainByUrl(species.evolution_chain.url);

  const typeDetails = await Promise.all(
    pokemon.types.map((t) => fetchType(t.type.name)),
  );
  const encounters = await fetchPokemonEncounters(pokemon.id);
  const evolutionIds = collectEvolutionPokemonIds(evolution.chain);
  const evolutionPokemon = await Promise.all(
    evolutionIds.map((evoId) => fetchPokemonByIdOrName(evoId)),
  );

  return (
    <PokemonDetailView
      pokemon={pokemon}
      species={species}
      evolution={evolution}
      typeDetails={typeDetails}
      encounters={encounters}
      evolutionPokemon={evolutionPokemon}
    />
  );
}

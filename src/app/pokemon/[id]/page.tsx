import { notFound } from "next/navigation";
import { PokemonDetailView } from "@/components/organisms/pokemon-detail/PokemonDetailView";
import {
  PokeApiError,
  fetchEvolutionChainByUrl,
  fetchPokemonByIdOrName,
  fetchPokemonSpecies,
  fetchType,
} from "@/lib/pokeapi";

type PageProps = { params: Promise<{ id: string }> };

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

  return (
    <PokemonDetailView
      pokemon={pokemon}
      species={species}
      evolution={evolution}
      typeDetails={typeDetails}
    />
  );
}

const BASE = "https://pokeapi.co/api/v2";

export class PokeApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "PokeApiError";
  }
}

async function pokeFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = path.startsWith("http") ? path : `${BASE}${path}`;
  const res = await fetch(url, init);
  if (!res.ok) {
    throw new PokeApiError(res.statusText, res.status);
  }
  return res.json() as Promise<T>;
}

/** Server Components: cache-friendly */
export async function pokeFetchCached<T>(path: string): Promise<T> {
  return pokeFetch<T>(path, { next: { revalidate: 3600 } });
}

/** Client / Redux thunks */
export async function pokeFetchLive<T>(path: string): Promise<T> {
  return pokeFetch<T>(path);
}

export type NamedApiResource = { name: string; url: string };

export type PokemonListResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: NamedApiResource[];
};

export async function fetchPokemonPage(
  limit: number,
  offset: number,
): Promise<PokemonListResponse> {
  return pokeFetchCached(`/pokemon?limit=${limit}&offset=${offset}`);
}

export async function fetchPokemonPageLive(
  limit: number,
  offset: number,
): Promise<PokemonListResponse> {
  return pokeFetchLive(`/pokemon?limit=${limit}&offset=${offset}`);
}

export type PokemonAbilitySlot = {
  is_hidden: boolean;
  slot: number;
  ability: NamedApiResource;
};

export type PokemonStat = {
  base_stat: number;
  effort: number;
  stat: NamedApiResource;
};

export type PokemonTypeSlot = {
  slot: number;
  type: NamedApiResource;
};

export type PokemonMove = {
  move: NamedApiResource;
  version_group_details: {
    level_learned_at: number;
    move_learn_method: NamedApiResource;
    version_group: NamedApiResource;
  }[];
};

export type PokemonDetail = {
  abilities: PokemonAbilitySlot[];
  base_experience: number;
  cries?: {
    latest: string;
    legacy: string;
  };
  forms: NamedApiResource[];
  game_indices: {
    game_index: number;
    version: NamedApiResource;
  }[];
  height: number;
  held_items: {
    item: NamedApiResource;
    version_details: {
      rarity: number;
      version: NamedApiResource;
    }[];
  }[];
  id: number;
  is_default: boolean;
  location_area_encounters: string;
  moves: PokemonMove[];
  name: string;
  order: number;
  past_abilities?: {
    abilities: PokemonAbilitySlot[];
    generation: NamedApiResource;
  }[];
  past_types?: {
    generation: NamedApiResource;
    types: PokemonTypeSlot[];
  }[];
  species: NamedApiResource;
  stats: PokemonStat[];
  types: PokemonTypeSlot[];
  weight: number;
  sprites: {
    back_default?: string | null;
    back_shiny?: string | null;
    other?: {
      "official-artwork"?: {
        front_default: string | null;
        front_shiny?: string | null;
      };
      home?: {
        front_default: string | null;
        front_shiny?: string | null;
      };
    };
    front_default: string | null;
    front_shiny: string | null;
  };
};

export function getPokemonDisplayArtwork(
  pokemon: PokemonDetail,
  shinyMode: boolean,
): string | null {
  if (shinyMode) {
    return (
      pokemon.sprites.other?.["official-artwork"]?.front_shiny ??
      pokemon.sprites.other?.home?.front_shiny ??
      pokemon.sprites.front_shiny ??
      pokemon.sprites.other?.["official-artwork"]?.front_default ??
      pokemon.sprites.other?.home?.front_default ??
      pokemon.sprites.front_default ??
      null
    );
  }

  return (
    pokemon.sprites.other?.["official-artwork"]?.front_default ??
    pokemon.sprites.other?.home?.front_default ??
    pokemon.sprites.front_default ??
    pokemon.sprites.other?.["official-artwork"]?.front_shiny ??
    pokemon.sprites.other?.home?.front_shiny ??
    pokemon.sprites.front_shiny ??
    null
  );
}

export async function fetchPokemonByIdOrName(
  idOrName: string | number,
): Promise<PokemonDetail> {
  return pokeFetchCached(`/pokemon/${idOrName}`);
}

export type PokemonEncounter = {
  location_area: NamedApiResource;
  version_details: {
    max_chance: number;
    encounter_details: {
      chance: number;
      condition_values: NamedApiResource[];
      max_level: number;
      method: NamedApiResource;
      min_level: number;
    }[];
    version: NamedApiResource;
  }[];
};

export async function fetchPokemonEncounters(
  id: number,
): Promise<PokemonEncounter[]> {
  return pokeFetchCached(`/pokemon/${id}/encounters`);
}

export type FlavorText = {
  flavor_text: string;
  language: NamedApiResource;
  version: NamedApiResource;
};

export type Genus = {
  genus: string;
  language: NamedApiResource;
};

export type PokemonSpecies = {
  base_happiness: number;
  capture_rate: number;
  id: number;
  color: NamedApiResource;
  evolution_chain: { url: string };
  evolves_from_species: NamedApiResource | null;
  flavor_text_entries: FlavorText[];
  form_descriptions: {
    description: string;
    language: NamedApiResource;
  }[];
  forms_switchable: boolean;
  gender_rate: number;
  genera: Genus[];
  generation: NamedApiResource;
  growth_rate: NamedApiResource;
  habitat: NamedApiResource | null;
  has_gender_differences: boolean;
  hatch_counter: number;
  is_legendary: boolean;
  is_mythical: boolean;
  name: string;
  names: {
    language: NamedApiResource;
    name: string;
  }[];
  order: number;
  pal_park_encounters: {
    area: NamedApiResource;
    base_score: number;
    rate: number;
  }[];
  pokedex_numbers: {
    entry_number: number;
    pokedex: NamedApiResource;
  }[];
  egg_groups: NamedApiResource[];
  shape: NamedApiResource | null;
  varieties: {
    is_default: boolean;
    pokemon: NamedApiResource;
  }[];
};

export async function fetchPokemonSpecies(
  idOrName: string | number,
): Promise<PokemonSpecies> {
  return pokeFetchCached(`/pokemon-species/${idOrName}`);
}

export type ChainLink = {
  species: NamedApiResource;
  evolves_to: ChainLink[];
  evolution_details: {
    min_level: number | null;
    trigger: NamedApiResource;
    item: NamedApiResource | null;
  }[];
};

export type EvolutionChain = {
  id: number;
  chain: ChainLink;
};

export async function fetchEvolutionChain(
  id: number,
): Promise<EvolutionChain> {
  return pokeFetchCached(`/evolution-chain/${id}`);
}

export async function fetchEvolutionChainByUrl(
  resourceUrl: string,
): Promise<EvolutionChain> {
  return pokeFetchCached(resourceUrl);
}

export type TypeRelation = {
  double_damage_from: NamedApiResource[];
  double_damage_to: NamedApiResource[];
  half_damage_from: NamedApiResource[];
  half_damage_to: NamedApiResource[];
  no_damage_from: NamedApiResource[];
  no_damage_to: NamedApiResource[];
};

export type TypeDetail = {
  id: number;
  name: string;
  damage_relations: TypeRelation;
  pokemon: { pokemon: NamedApiResource; slot: number }[];
};

export async function fetchType(idOrName: string | number): Promise<TypeDetail> {
  return pokeFetchCached(`/type/${idOrName}`);
}

export async function fetchTypeLive(
  idOrName: string | number,
): Promise<TypeDetail> {
  return pokeFetchLive(`/type/${idOrName}`);
}

export const TYPE_NAMES = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
] as const;

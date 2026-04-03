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
  id: number;
  name: string;
  height: number;
  weight: number;
  base_experience: number;
  abilities: PokemonAbilitySlot[];
  stats: PokemonStat[];
  types: PokemonTypeSlot[];
  moves: PokemonMove[];
  species: NamedApiResource;
  sprites: {
    other?: {
      "official-artwork"?: { front_default: string | null };
      home?: { front_default: string | null };
    };
    front_default: string | null;
    front_shiny: string | null;
  };
};

export async function fetchPokemonByIdOrName(
  idOrName: string | number,
): Promise<PokemonDetail> {
  return pokeFetchCached(`/pokemon/${idOrName}`);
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
  id: number;
  name: string;
  flavor_text_entries: FlavorText[];
  genera: Genus[];
  evolution_chain: { url: string };
  color: NamedApiResource;
  habitat: NamedApiResource | null;
  is_legendary: boolean;
  is_mythical: boolean;
  shape: NamedApiResource;
  egg_groups: NamedApiResource[];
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

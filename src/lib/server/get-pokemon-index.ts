import { cache } from "react";
import {
  fetchPokemonPage,
  type NamedApiResource,
} from "@/lib/pokeapi";

const PAGE = 200;

/**
 * Full Pokémon index for the home grid. Cached per request (React cache) and
 * HTTP-cached via fetch revalidate inside fetchPokemonPage.
 */
export const getPokemonIndex = cache(async (): Promise<{
  results: NamedApiResource[];
  totalCount: number;
} | null> => {
  try {
    const first = await fetchPokemonPage(PAGE, 0);
    const { count } = first;
    const offsets: number[] = [];
    for (let o = PAGE; o < count; o += PAGE) {
      offsets.push(o);
    }
    const rest =
      offsets.length > 0
        ? await Promise.all(
            offsets.map((offset) => fetchPokemonPage(PAGE, offset)),
          )
        : [];
    const results: NamedApiResource[] = [
      ...first.results,
      ...rest.flatMap((p) => p.results),
    ];
    return { results, totalCount: count };
  } catch {
    return null;
  }
});

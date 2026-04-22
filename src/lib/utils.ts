import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function extractPokemonIdFromUrl(url: string): number | null {
  const match = /\/(?:pokemon|pokemon-species)\/(\d+)\/?$/.exec(url);
  return match ? Number(match[1]) : null;
}

export function formatPokemonName(name: string) {
  return name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

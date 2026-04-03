import type { FlavorText } from "@/lib/pokeapi";

export function pickEnglishFlavorText(entries: FlavorText[]): string | null {
  const en = entries.filter((e) => e.language.name === "en");
  if (en.length === 0) return null;
  const text = en[en.length - 1].flavor_text;
  return text.replace(/\f/g, " ").replace(/\n/g, " ").replace(/\s+/g, " ").trim();
}

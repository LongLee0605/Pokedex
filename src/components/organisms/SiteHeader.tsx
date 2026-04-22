import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-zinc-950/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 md:px-6">
        <Link href="/" className="group inline-flex items-center gap-3">
          <span className="inline-block h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_24px_rgba(52,211,153,0.8)]" />
          <span className="text-sm font-semibold uppercase tracking-[0.22em] text-zinc-200 group-hover:text-emerald-300">
            Pokedex
          </span>
        </Link>
        <a
          href="https://pokeapi.co/docs/v2"
          target="_blank"
          rel="noreferrer"
          className="text-xs font-medium text-zinc-400 transition hover:text-zinc-200"
        >
          Powered by PokeAPI v2
        </a>
      </div>
    </header>
  );
}

import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-zinc-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 md:px-6">
        <Link href="/" className="group flex items-center gap-3">
          <span
            className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-600 text-lg font-black text-zinc-950 shadow-glow"
            aria-hidden
          >
            Px
          </span>
          <div>
            <p className="text-sm font-semibold text-zinc-100 transition group-hover:text-emerald-300">
              Pokedex
            </p>
            <p className="text-xs text-zinc-500">Powered by PokeAPI v2</p>
          </div>
        </Link>
        <nav className="text-sm" aria-label="Main">
          <Link
            href="/"
            className="rounded-lg px-3 py-2 text-zinc-400 transition hover:bg-white/5 hover:text-zinc-100"
          >
            Browse
          </Link>
        </nav>
      </div>
    </header>
  );
}

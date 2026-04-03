import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center gap-6 px-4 py-24 text-center">
      <h1 className="text-2xl font-bold text-zinc-100">Nothing here</h1>
      <p className="text-zinc-400">
        That Pokemon may not exist in the API, or the link is wrong.
      </p>
      <Link
        href="/"
        className="inline-flex min-h-11 items-center justify-center rounded-xl bg-emerald-500/90 px-6 text-sm font-medium text-zinc-950 shadow-glow transition hover:bg-emerald-400"
      >
        Back to Pokedex
      </Link>
    </div>
  );
}

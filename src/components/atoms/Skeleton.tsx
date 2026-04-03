import { cn } from "@/lib/utils";

type Props = { className?: string };

export function Skeleton({ className }: Props) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-gradient-to-r from-zinc-800 via-zinc-700 to-zinc-800 bg-[length:200%_100%]",
        className,
      )}
    />
  );
}

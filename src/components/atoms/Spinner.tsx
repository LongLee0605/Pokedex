import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  label?: string;
};

export function Spinner({ className, label = "Loading" }: Props) {
  return (
    <span
      className={cn("inline-flex items-center gap-2", className)}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <span
        className="size-5 animate-spin rounded-full border-2 border-zinc-600 border-t-emerald-400"
        aria-hidden
      />
    </span>
  );
}

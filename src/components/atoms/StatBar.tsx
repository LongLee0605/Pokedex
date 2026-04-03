import { cn } from "@/lib/utils";

type Props = {
  label: string;
  value: number;
  max?: number;
  className?: string;
};

export function StatBar({ label, value, max = 255, className }: Props) {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex justify-between text-xs text-zinc-400">
        <span className="font-medium uppercase tracking-wide text-zinc-300">
          {label}
        </span>
        <span className="tabular-nums text-zinc-200">{value}</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-zinc-800"
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={`${label} ${value}`}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-cyan-400 transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

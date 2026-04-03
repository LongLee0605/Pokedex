import { cn } from "@/lib/utils";
import { TYPE_COLORS } from "@/lib/type-colors";
import { formatPokemonName } from "@/lib/utils";

type Props = {
  typeName: string;
  className?: string;
  small?: boolean;
};

export function TypeChip({ typeName, className, small }: Props) {
  const bg = TYPE_COLORS[typeName] ?? "#6b7280";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-lg border font-medium capitalize",
        small ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-xs",
        className,
      )}
      style={{
        backgroundColor: `${bg}40`,
        borderColor: `${bg}99`,
        color: "#fafafa",
      }}
    >
      {formatPokemonName(typeName)}
    </span>
  );
}

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { className, variant = "primary", size = "md", type = "button", ...props },
    ref,
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:pointer-events-none disabled:opacity-40",
          variant === "primary" &&
            "bg-emerald-500/90 text-zinc-950 shadow-glow hover:bg-emerald-400",
          variant === "ghost" &&
            "bg-transparent text-zinc-200 hover:bg-white/5",
          variant === "outline" &&
            "border border-white/15 bg-white/5 text-zinc-100 hover:border-emerald-400/40 hover:bg-emerald-500/10",
          size === "sm" && "min-h-9 px-3 text-sm",
          size === "md" && "min-h-11 px-4 text-sm",
          size === "lg" && "min-h-12 px-6 text-base",
          className,
        )}
        {...props}
      />
    );
  },
);

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input({ className, type = "text", ...props }, ref) {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          "w-full min-h-11 rounded-xl border border-white/10 bg-black/30 px-4 text-sm text-zinc-100 placeholder:text-zinc-500",
          "focus:border-emerald-400/50 focus:outline-none focus:ring-2 focus:ring-emerald-400/20",
          className,
        )}
        {...props}
      />
    );
  },
);

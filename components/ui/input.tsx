import type { InputHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "w-full rounded-2xl border border-line bg-white/70 px-4 py-3 text-sm outline-none transition",
        "placeholder:text-muted-foreground focus:border-accent focus:bg-white",
        props.className
      )}
    />
  );
}


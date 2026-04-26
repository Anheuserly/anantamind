import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "min-h-[120px] w-full rounded-2xl border border-line bg-white/70 px-4 py-3 text-sm outline-none transition",
        "placeholder:text-muted-foreground focus:border-accent focus:bg-white",
        props.className
      )}
    />
  );
}


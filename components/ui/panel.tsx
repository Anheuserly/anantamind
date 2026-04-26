import type { HTMLAttributes } from "react";
import { cn } from "@/utils/cn";

export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("glass-panel rounded-[28px] shadow-panel", className)} {...props} />;
}


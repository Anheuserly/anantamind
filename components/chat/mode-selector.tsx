"use client";

import type { ChatMode } from "@/lib/ai/contracts";
import { cn } from "@/utils/cn";

const options: Array<{ value: ChatMode; label: string }> = [
  { value: "general", label: "General" },
  { value: "code", label: "Code" },
  { value: "research", label: "Research" }
];

export function ModeSelector({
  value,
  onChange
}: Readonly<{
  value: ChatMode;
  onChange(value: ChatMode): void;
}>) {
  return (
    <div className="flex flex-wrap gap-2 rounded-2xl bg-muted p-1">
      {options.map((option) => (
        <button
          className={cn(
            "rounded-2xl px-3 py-2 text-sm transition",
            value === option.value ? "bg-white shadow-sm" : "text-muted-foreground"
          )}
          key={option.value}
          onClick={() => onChange(option.value)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}


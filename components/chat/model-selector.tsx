"use client";

import type { ModelSelection } from "@/lib/ai/contracts";

const options: Array<{ value: ModelSelection; label: string }> = [
  { value: "auto", label: "Auto Router" },
  { value: "openai", label: "OpenAI" },
  { value: "claude", label: "Claude" },
  { value: "gemini", label: "Gemini" }
];

export function ModelSelector({
  value,
  onChange
}: Readonly<{
  value: ModelSelection;
  onChange(value: ModelSelection): void;
}>) {
  return (
    <select
      className="rounded-2xl border border-line bg-white/70 px-4 py-2.5 text-sm outline-none"
      onChange={(event) => onChange(event.target.value as ModelSelection)}
      value={value}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}


"use client";

import { Button } from "@/components/ui/button";

export type FilterValue = "all" | "active" | "completed";

interface TaskFiltersProps {
  current: FilterValue;
  onChange: (filter: FilterValue) => void;
}

const filters: { label: string; value: FilterValue }[] = [
  { label: "All", value: "all" },
  { label: "Active", value: "active" },
  { label: "Completed", value: "completed" },
];

export function TaskFilters({ current, onChange }: TaskFiltersProps) {
  return (
    <div className="flex gap-2" role="group" aria-label="Filter tasks">
      {filters.map(({ label, value }) => (
        <Button
          key={value}
          variant={current === value ? "default" : "outline"}
          size="sm"
          aria-pressed={current === value}
          onClick={() => onChange(value)}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}

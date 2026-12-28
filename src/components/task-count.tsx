"use client";

import type { Task } from "@/types/todo";

interface TaskCountProps {
  tasks: Task[];
}

export function TaskCount({ tasks }: TaskCountProps) {
  const remaining = tasks.filter((task) => !task.completed).length;

  return (
    <p className="text-sm text-muted-foreground" aria-live="polite">
      {remaining} {remaining === 1 ? "task" : "tasks"} remaining
    </p>
  );
}

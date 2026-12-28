"use client";

import { Trash2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import type { Task } from "@/types/todo";

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  return (
    <li className="flex items-center gap-3 rounded-md border px-3 py-2">
      <Checkbox
        checked={task.completed}
        onCheckedChange={() => onToggle(task.id)}
        aria-label={`Mark "${task.text}" as ${task.completed ? "incomplete" : "complete"}`}
      />
      <span
        className={
          task.completed
            ? "flex-1 line-through text-muted-foreground"
            : "flex-1"
        }
      >
        {task.text}
      </span>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Delete task"
        onClick={() => onDelete(task.id)}
        className="size-8 text-muted-foreground hover:text-destructive"
      >
        <Trash2 className="size-4" />
      </Button>
    </li>
  );
}

"use client";

import { useState, useMemo } from "react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { Task } from "@/types/todo";
import { AddTaskForm } from "@/components/add-task-form";
import { TaskCount } from "@/components/task-count";
import { TaskFilters, type FilterValue } from "@/components/task-filters";
import { TaskList } from "@/components/task-list";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

export function TodoApp() {
  const [tasks, setTasks] = useLocalStorage<Task[]>("demo-todo-tasks", []);
  const [filter, setFilter] = useState<FilterValue>("all");

  const filteredTasks = useMemo(() => {
    switch (filter) {
      case "active":
        return tasks.filter((task) => !task.completed);
      case "completed":
        return tasks.filter((task) => task.completed);
      default:
        return tasks;
    }
  }, [tasks, filter]);

  function addTask(text: string) {
    const newTask: Task = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
  }

  function toggleTask(id: string) {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  }

  function deleteTask(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
    toast("Task deleted");
  }

  function clearCompleted() {
    const count = tasks.filter((task) => task.completed).length;
    if (count === 0) return;
    setTasks((prev) => prev.filter((task) => !task.completed));
    toast(`Cleared ${count} ${count === 1 ? "task" : "tasks"}`);
  }

  return (
    <div className="mx-auto w-full max-w-[600px] px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>
            <h1 className="text-xl text-primary">Todo App</h1>
          </CardTitle>
          <CardDescription>Keep track of your tasks — built by AI agents</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <AddTaskForm onAdd={addTask} />
          <TaskCount tasks={tasks} />
          <TaskFilters
            current={filter}
            onChange={setFilter}
            completedCount={tasks.filter((t) => t.completed).length}
            onClearCompleted={clearCompleted}
          />
          <TaskList
            tasks={filteredTasks}
            onToggle={toggleTask}
            onDelete={deleteTask}
            emptyMessage={
              filter === "active"
                ? "No active tasks"
                : filter === "completed"
                  ? "No completed tasks"
                  : undefined
            }
          />
        </CardContent>
        <CardFooter>
          <p className="text-xs text-muted-foreground">
            {tasks.length} {tasks.length === 1 ? "task" : "tasks"} total
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}

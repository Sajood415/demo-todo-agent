"use client";

import { useLocalStorage } from "@/hooks/use-local-storage";
import type { Task } from "@/types/todo";
import { AddTaskForm } from "@/components/add-task-form";
import { TaskCount } from "@/components/task-count";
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

  function addTask(text: string) {
    const newTask: Task = {
      id: crypto.randomUUID(),
      text,
      completed: false,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
  }

  return (
    <div className="mx-auto w-full max-w-[600px] px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl text-primary">Todo App</CardTitle>
          <CardDescription>Keep track of your tasks</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <AddTaskForm onAdd={addTask} />
          <TaskCount tasks={tasks} />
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

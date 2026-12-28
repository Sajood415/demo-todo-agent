"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface AddTaskFormProps {
  onAdd: (text: string) => void;
}

export function AddTaskForm({ onAdd }: AddTaskFormProps) {
  const [text, setText] = useState("");

  function handleSubmit() {
    const trimmed = text.trim();
    if (!trimmed) {
      toast.error("Task cannot be empty");
      return;
    }
    onAdd(trimmed);
    setText("");
  }

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    handleSubmit();
  }

  return (
    <form className="flex gap-2" onSubmit={handleFormSubmit}>
      <Input
        type="text"
        placeholder="What needs to be done?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="New task text"
        className="flex-1"
      />
      <Button type="submit" aria-label="Add task">
        <Plus data-icon="inline-start" className="size-4" />
        Add
      </Button>
    </form>
  );
}

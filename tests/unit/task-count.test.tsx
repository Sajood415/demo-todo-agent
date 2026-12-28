import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TaskCount } from "@/components/task-count";
import type { Task } from "@/types/todo";

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: crypto.randomUUID(),
    text: "Test task",
    completed: false,
    createdAt: Date.now(),
    ...overrides,
  };
}

describe("TaskCount", () => {
  it("displays '0 tasks remaining' when there are no tasks", () => {
    render(<TaskCount tasks={[]} />);
    expect(screen.getByText("0 tasks remaining")).toBeInTheDocument();
  });

  it("displays '1 task remaining' for a single incomplete task (singular)", () => {
    render(<TaskCount tasks={[makeTask()]} />);
    expect(screen.getByText("1 task remaining")).toBeInTheDocument();
  });

  it("displays '2 tasks remaining' for two incomplete tasks (plural)", () => {
    render(<TaskCount tasks={[makeTask(), makeTask()]} />);
    expect(screen.getByText("2 tasks remaining")).toBeInTheDocument();
  });

  it("excludes completed tasks from the count", () => {
    const tasks = [
      makeTask({ completed: false }),
      makeTask({ completed: true }),
      makeTask({ completed: false }),
    ];
    render(<TaskCount tasks={tasks} />);
    expect(screen.getByText("2 tasks remaining")).toBeInTheDocument();
  });

  it("displays '0 tasks remaining' when all tasks are completed", () => {
    const tasks = [
      makeTask({ completed: true }),
      makeTask({ completed: true }),
    ];
    render(<TaskCount tasks={tasks} />);
    expect(screen.getByText("0 tasks remaining")).toBeInTheDocument();
  });

  it("has an aria-live region for accessibility", () => {
    render(<TaskCount tasks={[]} />);
    const element = screen.getByText("0 tasks remaining");
    expect(element).toHaveAttribute("aria-live", "polite");
  });
});

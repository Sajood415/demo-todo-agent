import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskItem } from "@/components/task-item";
import type { Task } from "@/types/todo";

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: "task-1",
    text: "Buy groceries",
    completed: false,
    createdAt: Date.now(),
    ...overrides,
  };
}

describe("TaskItem", () => {
  let onToggle: ReturnType<typeof vi.fn<(id: string) => void>>;
  let onDelete: ReturnType<typeof vi.fn<(id: string) => void>>;

  beforeEach(() => {
    onToggle = vi.fn<(id: string) => void>();
    onDelete = vi.fn<(id: string) => void>();
  });

  it("renders the task text", () => {
    render(
      <TaskItem task={makeTask()} onToggle={onToggle} onDelete={onDelete} />
    );
    expect(screen.getByText("Buy groceries")).toBeInTheDocument();
  });

  it("renders a checkbox", () => {
    render(
      <TaskItem task={makeTask()} onToggle={onToggle} onDelete={onDelete} />
    );
    expect(
      screen.getByLabelText('Mark "Buy groceries" as complete')
    ).toBeInTheDocument();
  });

  it("renders a delete button with proper aria-label", () => {
    render(
      <TaskItem task={makeTask()} onToggle={onToggle} onDelete={onDelete} />
    );
    expect(screen.getByLabelText("Delete task")).toBeInTheDocument();
  });

  it("calls onToggle when the checkbox is clicked", async () => {
    const user = userEvent.setup();
    render(
      <TaskItem task={makeTask()} onToggle={onToggle} onDelete={onDelete} />
    );

    await user.click(
      screen.getByLabelText('Mark "Buy groceries" as complete')
    );
    expect(onToggle).toHaveBeenCalledWith("task-1");
  });

  it("calls onDelete when the delete button is clicked", async () => {
    const user = userEvent.setup();
    render(
      <TaskItem task={makeTask()} onToggle={onToggle} onDelete={onDelete} />
    );

    await user.click(screen.getByLabelText("Delete task"));
    expect(onDelete).toHaveBeenCalledWith("task-1");
  });

  it("applies strikethrough and muted styling when task is completed", () => {
    render(
      <TaskItem
        task={makeTask({ completed: true })}
        onToggle={onToggle}
        onDelete={onDelete}
      />
    );

    const textElement = screen.getByText("Buy groceries");
    expect(textElement.className).toContain("line-through");
    expect(textElement.className).toContain("text-muted-foreground");
  });

  it("does not apply strikethrough styling when task is not completed", () => {
    render(
      <TaskItem
        task={makeTask({ completed: false })}
        onToggle={onToggle}
        onDelete={onDelete}
      />
    );

    const textElement = screen.getByText("Buy groceries");
    expect(textElement.className).not.toContain("line-through");
    expect(textElement.className).not.toContain("text-muted-foreground");
  });

  it("shows correct aria-label for completed task checkbox", () => {
    render(
      <TaskItem
        task={makeTask({ completed: true })}
        onToggle={onToggle}
        onDelete={onDelete}
      />
    );
    expect(
      screen.getByLabelText('Mark "Buy groceries" as incomplete')
    ).toBeInTheDocument();
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskList } from "@/components/task-list";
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

describe("TaskList", () => {
  let onToggle: ReturnType<typeof vi.fn<(id: string) => void>>;
  let onDelete: ReturnType<typeof vi.fn<(id: string) => void>>;

  beforeEach(() => {
    onToggle = vi.fn<(id: string) => void>();
    onDelete = vi.fn<(id: string) => void>();
  });

  it("displays empty state message when there are no tasks", () => {
    render(<TaskList tasks={[]} onToggle={onToggle} onDelete={onDelete} />);
    expect(
      screen.getByText("No tasks yet. Add one above!")
    ).toBeInTheDocument();
  });

  it("does not render a list when there are no tasks", () => {
    render(<TaskList tasks={[]} onToggle={onToggle} onDelete={onDelete} />);
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("renders all tasks in a list", () => {
    const tasks = [
      makeTask({ id: "1", text: "Task one" }),
      makeTask({ id: "2", text: "Task two" }),
      makeTask({ id: "3", text: "Task three" }),
    ];

    render(
      <TaskList tasks={tasks} onToggle={onToggle} onDelete={onDelete} />
    );

    expect(screen.getByText("Task one")).toBeInTheDocument();
    expect(screen.getByText("Task two")).toBeInTheDocument();
    expect(screen.getByText("Task three")).toBeInTheDocument();
  });

  it("does not show empty state when tasks exist", () => {
    const tasks = [makeTask({ id: "1", text: "Task one" })];

    render(
      <TaskList tasks={tasks} onToggle={onToggle} onDelete={onDelete} />
    );

    expect(
      screen.queryByText("No tasks yet. Add one above!")
    ).not.toBeInTheDocument();
  });

  it("passes onToggle to each TaskItem", async () => {
    const user = userEvent.setup();
    const tasks = [makeTask({ id: "abc", text: "Toggle me" })];

    render(
      <TaskList tasks={tasks} onToggle={onToggle} onDelete={onDelete} />
    );

    await user.click(
      screen.getByLabelText('Mark "Toggle me" as complete')
    );
    expect(onToggle).toHaveBeenCalledWith("abc");
  });

  it("passes onDelete to each TaskItem", async () => {
    const user = userEvent.setup();
    const tasks = [makeTask({ id: "def", text: "Delete me" })];

    render(
      <TaskList tasks={tasks} onToggle={onToggle} onDelete={onDelete} />
    );

    await user.click(screen.getByLabelText("Delete task"));
    expect(onDelete).toHaveBeenCalledWith("def");
  });

  it("renders completed tasks with strikethrough styling", () => {
    const tasks = [makeTask({ id: "1", text: "Done task", completed: true })];

    render(
      <TaskList tasks={tasks} onToggle={onToggle} onDelete={onDelete} />
    );

    const textElement = screen.getByText("Done task");
    expect(textElement.className).toContain("line-through");
    expect(textElement.className).toContain("text-muted-foreground");
  });
});

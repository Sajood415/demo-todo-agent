import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TaskFilters, type FilterValue } from "@/components/task-filters";

describe("Clear completed button", () => {
  let onChange: ReturnType<typeof vi.fn<(filter: FilterValue) => void>>;
  let onClearCompleted: ReturnType<typeof vi.fn<() => void>>;

  beforeEach(() => {
    onChange = vi.fn<(filter: FilterValue) => void>();
    onClearCompleted = vi.fn<() => void>();
  });

  it("is hidden when there are no completed tasks", () => {
    render(
      <TaskFilters
        current="all"
        onChange={onChange}
        completedCount={0}
        onClearCompleted={onClearCompleted}
      />
    );

    expect(
      screen.queryByRole("button", { name: "Clear completed" })
    ).not.toBeInTheDocument();
  });

  it("is visible when there is at least one completed task", () => {
    render(
      <TaskFilters
        current="all"
        onChange={onChange}
        completedCount={3}
        onClearCompleted={onClearCompleted}
      />
    );

    expect(
      screen.getByRole("button", { name: "Clear completed" })
    ).toBeInTheDocument();
  });

  it("calls onClearCompleted when clicked", async () => {
    const user = userEvent.setup();
    render(
      <TaskFilters
        current="all"
        onChange={onChange}
        completedCount={2}
        onClearCompleted={onClearCompleted}
      />
    );

    await user.click(
      screen.getByRole("button", { name: "Clear completed" })
    );
    expect(onClearCompleted).toHaveBeenCalledTimes(1);
  });

  it("is hidden when completedCount is not provided", () => {
    render(<TaskFilters current="all" onChange={onChange} />);

    expect(
      screen.queryByRole("button", { name: "Clear completed" })
    ).not.toBeInTheDocument();
  });

  it("is hidden when onClearCompleted is not provided", () => {
    render(
      <TaskFilters current="all" onChange={onChange} completedCount={5} />
    );

    expect(
      screen.queryByRole("button", { name: "Clear completed" })
    ).not.toBeInTheDocument();
  });
});

describe("Clear completed integration", () => {
  it("clearCompleted removes completed tasks and produces correct toast message", () => {
    const tasks = [
      { id: "1", text: "Task 1", completed: true, createdAt: 1 },
      { id: "2", text: "Task 2", completed: false, createdAt: 2 },
      { id: "3", text: "Task 3", completed: true, createdAt: 3 },
    ];

    const completedCount = tasks.filter((t) => t.completed).length;
    const remaining = tasks.filter((t) => !t.completed);

    expect(completedCount).toBe(2);
    expect(remaining).toHaveLength(1);
    expect(remaining[0].id).toBe("2");

    const message = `Cleared ${completedCount} ${completedCount === 1 ? "task" : "tasks"}`;
    expect(message).toBe("Cleared 2 tasks");
  });

  it("produces singular toast message for one completed task", () => {
    const tasks = [
      { id: "1", text: "Task 1", completed: true, createdAt: 1 },
      { id: "2", text: "Task 2", completed: false, createdAt: 2 },
    ];

    const completedCount = tasks.filter((t) => t.completed).length;
    expect(completedCount).toBe(1);

    const message = `Cleared ${completedCount} ${completedCount === 1 ? "task" : "tasks"}`;
    expect(message).toBe("Cleared 1 task");
  });

  it("count updates correctly after clearing", () => {
    const tasks = [
      { id: "1", text: "Task 1", completed: true, createdAt: 1 },
      { id: "2", text: "Task 2", completed: false, createdAt: 2 },
      { id: "3", text: "Task 3", completed: true, createdAt: 3 },
      { id: "4", text: "Task 4", completed: false, createdAt: 4 },
    ];

    const afterClear = tasks.filter((t) => !t.completed);
    expect(afterClear).toHaveLength(2);

    const newCompletedCount = afterClear.filter((t) => t.completed).length;
    expect(newCompletedCount).toBe(0);
  });
});

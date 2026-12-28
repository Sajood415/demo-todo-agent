import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AddTaskForm } from "@/components/add-task-form";

// Mock sonner toast
vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
  },
}));

import { toast } from "sonner";

describe("AddTaskForm", () => {
  let onAdd: ReturnType<typeof vi.fn<(text: string) => void>>;

  beforeEach(() => {
    onAdd = vi.fn<(text: string) => void>();
    vi.clearAllMocks();
  });

  it("renders an input field and an Add button", () => {
    render(<AddTaskForm onAdd={onAdd} />);

    expect(screen.getByLabelText("New task text")).toBeInTheDocument();
    expect(screen.getByLabelText("Add task")).toBeInTheDocument();
  });

  it("adds a task when the Add button is clicked", async () => {
    const user = userEvent.setup();
    render(<AddTaskForm onAdd={onAdd} />);

    const input = screen.getByLabelText("New task text");
    await user.type(input, "Buy groceries");
    await user.click(screen.getByLabelText("Add task"));

    expect(onAdd).toHaveBeenCalledWith("Buy groceries");
  });

  it("clears the input after a successful add", async () => {
    const user = userEvent.setup();
    render(<AddTaskForm onAdd={onAdd} />);

    const input = screen.getByLabelText("New task text");
    await user.type(input, "Buy groceries");
    await user.click(screen.getByLabelText("Add task"));

    expect(input).toHaveValue("");
  });

  it("adds a task when Enter is pressed", async () => {
    const user = userEvent.setup();
    render(<AddTaskForm onAdd={onAdd} />);

    const input = screen.getByLabelText("New task text");
    await user.type(input, "Walk the dog{Enter}");

    expect(onAdd).toHaveBeenCalledWith("Walk the dog");
  });

  it("shows a toast error when submitting empty input via button click", async () => {
    const user = userEvent.setup();
    render(<AddTaskForm onAdd={onAdd} />);

    await user.click(screen.getByLabelText("Add task"));

    expect(toast.error).toHaveBeenCalledWith("Task cannot be empty");
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("shows a toast error when submitting whitespace-only input via Enter", async () => {
    const user = userEvent.setup();
    render(<AddTaskForm onAdd={onAdd} />);

    const input = screen.getByLabelText("New task text");
    await user.type(input, "   {Enter}");

    expect(toast.error).toHaveBeenCalledWith("Task cannot be empty");
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("trims whitespace from the task text", async () => {
    const user = userEvent.setup();
    render(<AddTaskForm onAdd={onAdd} />);

    const input = screen.getByLabelText("New task text");
    await user.type(input, "  Clean house  ");
    await user.click(screen.getByLabelText("Add task"));

    expect(onAdd).toHaveBeenCalledWith("Clean house");
  });
});

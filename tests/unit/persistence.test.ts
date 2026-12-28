import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useLocalStorage } from "@/hooks/use-local-storage";
import type { Task } from "@/types/todo";

const STORAGE_KEY = "demo-todo-tasks";

function createTask(overrides: Partial<Task> = {}): Task {
  return {
    id: crypto.randomUUID(),
    text: "Test task",
    completed: false,
    createdAt: Date.now(),
    ...overrides,
  };
}

describe("localStorage persistence round-trip", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("tasks survive a simulated page refresh", () => {
    // First "page load": add tasks
    const { result, unmount } = renderHook(() =>
      useLocalStorage<Task[]>(STORAGE_KEY, [])
    );

    const task1 = createTask({ text: "Buy groceries" });
    const task2 = createTask({ text: "Walk the dog" });

    act(() => {
      result.current[1]([task1, task2]);
    });

    expect(result.current[0]).toHaveLength(2);

    // Unmount to simulate leaving the page
    unmount();

    // Second "page load": remount the hook and verify tasks are restored
    const { result: result2 } = renderHook(() =>
      useLocalStorage<Task[]>(STORAGE_KEY, [])
    );

    expect(result2.current[0]).toHaveLength(2);
    expect(result2.current[0][0].text).toBe("Buy groceries");
    expect(result2.current[0][1].text).toBe("Walk the dog");
  });

  it("completion state is preserved across refresh", () => {
    // First "page load": add a task and mark it completed
    const { result, unmount } = renderHook(() =>
      useLocalStorage<Task[]>(STORAGE_KEY, [])
    );

    const task = createTask({ text: "Finish report", completed: false });

    act(() => {
      result.current[1]([task]);
    });

    // Toggle completion
    act(() => {
      result.current[1]((prev) =>
        prev.map((t) =>
          t.id === task.id ? { ...t, completed: true } : t
        )
      );
    });

    expect(result.current[0][0].completed).toBe(true);
    unmount();

    // Second "page load": verify completion state persisted
    const { result: result2 } = renderHook(() =>
      useLocalStorage<Task[]>(STORAGE_KEY, [])
    );

    expect(result2.current[0]).toHaveLength(1);
    expect(result2.current[0][0].text).toBe("Finish report");
    expect(result2.current[0][0].completed).toBe(true);
  });

  it("deleted tasks stay gone after refresh", () => {
    // First "page load": add tasks then delete one
    const { result, unmount } = renderHook(() =>
      useLocalStorage<Task[]>(STORAGE_KEY, [])
    );

    const task1 = createTask({ text: "Keep me" });
    const task2 = createTask({ text: "Delete me" });

    act(() => {
      result.current[1]([task1, task2]);
    });

    expect(result.current[0]).toHaveLength(2);

    // Delete the second task
    act(() => {
      result.current[1]((prev) =>
        prev.filter((t) => t.id !== task2.id)
      );
    });

    expect(result.current[0]).toHaveLength(1);
    unmount();

    // Second "page load": deleted task should not reappear
    const { result: result2 } = renderHook(() =>
      useLocalStorage<Task[]>(STORAGE_KEY, [])
    );

    expect(result2.current[0]).toHaveLength(1);
    expect(result2.current[0][0].text).toBe("Keep me");
  });

  it("starts with initialValue before hydration (SSR safety)", () => {
    // Pre-populate localStorage with data
    const existingTasks = [createTask({ text: "Existing" })];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(existingTasks));

    // The hook should start with the initial value (empty array) on first
    // synchronous render, then hydrate from localStorage.
    // After effects run (which renderHook handles), the persisted value is active.
    const { result } = renderHook(() =>
      useLocalStorage<Task[]>(STORAGE_KEY, [])
    );

    // After hydration, the stored value should be available
    expect(result.current[0]).toHaveLength(1);
    expect(result.current[0][0].text).toBe("Existing");
  });

  it("does not overwrite localStorage with empty initial value on mount", () => {
    // Pre-populate localStorage
    const tasks = [
      createTask({ text: "Task A" }),
      createTask({ text: "Task B" }),
    ];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));

    // Mount the hook with empty initial value
    renderHook(() => useLocalStorage<Task[]>(STORAGE_KEY, []));

    // localStorage should still have the original tasks
    const stored = JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) || "[]"
    ) as Task[];
    expect(stored).toHaveLength(2);
    expect(stored[0].text).toBe("Task A");
    expect(stored[1].text).toBe("Task B");
  });

  it("handles multiple add-toggle-delete operations across refreshes", () => {
    // First session: add three tasks
    const { result, unmount } = renderHook(() =>
      useLocalStorage<Task[]>(STORAGE_KEY, [])
    );

    const taskA = createTask({ text: "A" });
    const taskB = createTask({ text: "B" });
    const taskC = createTask({ text: "C" });

    act(() => {
      result.current[1]([taskA, taskB, taskC]);
    });

    // Complete task B
    act(() => {
      result.current[1]((prev) =>
        prev.map((t) =>
          t.id === taskB.id ? { ...t, completed: true } : t
        )
      );
    });

    // Delete task A
    act(() => {
      result.current[1]((prev) =>
        prev.filter((t) => t.id !== taskA.id)
      );
    });

    unmount();

    // Second session: verify state
    const { result: r2, unmount: unmount2 } = renderHook(() =>
      useLocalStorage<Task[]>(STORAGE_KEY, [])
    );

    expect(r2.current[0]).toHaveLength(2);
    const persistedB = r2.current[0].find((t) => t.id === taskB.id);
    const persistedC = r2.current[0].find((t) => t.id === taskC.id);
    expect(persistedB?.completed).toBe(true);
    expect(persistedC?.completed).toBe(false);

    // Add a new task in the second session
    const taskD = createTask({ text: "D" });
    act(() => {
      r2.current[1]((prev) => [...prev, taskD]);
    });

    unmount2();

    // Third session: everything persisted
    const { result: r3 } = renderHook(() =>
      useLocalStorage<Task[]>(STORAGE_KEY, [])
    );

    expect(r3.current[0]).toHaveLength(3);
    expect(r3.current[0].find((t) => t.id === taskD.id)?.text).toBe("D");
  });
});

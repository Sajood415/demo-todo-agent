import { describe, it, expect, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useLocalStorage } from "@/hooks/use-local-storage";

describe("useLocalStorage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("returns the initial value when localStorage is empty", () => {
    const { result } = renderHook(() =>
      useLocalStorage("test-key", "default")
    );
    expect(result.current[0]).toBe("default");
  });

  it("returns the initial value for complex objects when localStorage is empty", () => {
    const initial = { count: 0, items: ["a", "b"] };
    const { result } = renderHook(() =>
      useLocalStorage("test-key", initial)
    );
    expect(result.current[0]).toEqual(initial);
  });

  it("persists value to localStorage after setState", () => {
    const { result } = renderHook(() =>
      useLocalStorage("test-key", "initial")
    );

    act(() => {
      result.current[1]("updated");
    });

    expect(result.current[0]).toBe("updated");
    expect(window.localStorage.getItem("test-key")).toBe(
      JSON.stringify("updated")
    );
  });

  it("reads an existing value from localStorage after hydration", () => {
    window.localStorage.setItem("test-key", JSON.stringify("stored"));

    const { result } = renderHook(() =>
      useLocalStorage("test-key", "default")
    );

    // After hydration effect runs, the persisted value should be returned
    expect(result.current[0]).toBe("stored");
  });

  it("recovers from corrupted JSON in localStorage", () => {
    window.localStorage.setItem("test-key", "this is {not valid json");

    const { result } = renderHook(() =>
      useLocalStorage("test-key", "fallback")
    );
    expect(result.current[0]).toBe("fallback");
  });

  it("supports functional updates", () => {
    const { result } = renderHook(() =>
      useLocalStorage("counter", 0)
    );

    act(() => {
      result.current[1]((prev) => prev + 1);
    });

    expect(result.current[0]).toBe(1);

    act(() => {
      result.current[1]((prev) => prev + 5);
    });

    expect(result.current[0]).toBe(6);
  });

  it("works with arrays", () => {
    const { result } = renderHook(() =>
      useLocalStorage<string[]>("items", [])
    );

    act(() => {
      result.current[1](["a", "b", "c"]);
    });

    expect(result.current[0]).toEqual(["a", "b", "c"]);
    expect(window.localStorage.getItem("items")).toBe(
      JSON.stringify(["a", "b", "c"])
    );
  });

  it("handles boolean values", () => {
    const { result } = renderHook(() =>
      useLocalStorage("flag", false)
    );

    act(() => {
      result.current[1](true);
    });

    expect(result.current[0]).toBe(true);
  });

  it("does not overwrite localStorage with initialValue on mount", () => {
    // Pre-populate localStorage with existing data
    window.localStorage.setItem("test-key", JSON.stringify("existing-data"));

    renderHook(() => useLocalStorage("test-key", "default"));

    // localStorage should still contain the original value, not the initialValue
    expect(window.localStorage.getItem("test-key")).toBe(
      JSON.stringify("existing-data")
    );
  });
});

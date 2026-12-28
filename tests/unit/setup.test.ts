import { describe, it, expect } from "vitest";

describe("Project setup", () => {
  it("vitest is configured correctly", () => {
    expect(true).toBe(true);
  });

  it("can import from src using @ alias", async () => {
    const utils = await import("@/lib/utils");
    expect(utils.cn).toBeDefined();
  });
});

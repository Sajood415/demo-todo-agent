import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("Accessibility", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
    // Clear localStorage to start fresh
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector("h1");
  });

  test("axe-core scan reports zero serious or critical violations", async ({
    page,
  }) => {
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    const serious = results.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical"
    );

    // If there are violations, format them into the assertion message for debugging
    const summary = serious
      .map(
        (v) =>
          `[${v.impact}] ${v.id}: ${v.description} (${v.nodes.length} instance(s))`
      )
      .join("\n");

    expect(serious, `Axe violations found:\n${summary}`).toHaveLength(0);
  });

  test("axe-core scan passes with tasks present", async ({ page }) => {
    // Add a task so we can test the full UI
    const input = page.getByLabel("New task text");
    await input.fill("Test accessibility task");
    await page.getByRole("button", { name: "Add task" }).click();

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    const serious = results.violations.filter(
      (v) => v.impact === "serious" || v.impact === "critical"
    );

    expect(serious).toHaveLength(0);
  });

  test("all interactive elements have visible focus indicators", async ({
    page,
  }) => {
    // Add a task so all interactive elements are visible
    const input = page.getByLabel("New task text");
    await input.fill("Focus test task");
    await page.getByRole("button", { name: "Add task" }).click();

    // Click in the body first, then Tab through interactive elements
    // Using keyboard Tab triggers :focus-visible
    await page.locator("body").click();

    // Tab to the input
    await page.keyboard.press("Tab");
    // Keep tabbing through all interactive elements and check each has focus indicator
    const expectedFocusOrder = [
      "New task text",
      "Add task",
      "All",
      "Active",
      "Completed",
    ];

    for (const name of expectedFocusOrder) {
      // Find the currently focused element and verify it has a visible focus indicator
      const hasFocusIndicator = await page.evaluate(() => {
        const el = document.activeElement;
        if (!el) return false;
        const computed = window.getComputedStyle(el);
        return (
          (computed.outlineStyle !== "none" &&
            parseFloat(computed.outlineWidth) > 0) ||
          computed.boxShadow !== "none"
        );
      });
      expect(
        hasFocusIndicator,
        `Element "${name}" should have a visible focus indicator`
      ).toBe(true);

      // Move to the next element
      await page.keyboard.press("Tab");
    }
  });

  test("semantic HTML: page has heading, labels, and proper button elements", async ({
    page,
  }) => {
    // Check for h1 heading
    const heading = page.locator("h1");
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText("Todo App");

    // Check that the main landmark exists
    const main = page.locator("main");
    await expect(main).toBeVisible();

    // Check that buttons are actual <button> elements (not divs)
    const addButton = page.getByRole("button", { name: "Add task" });
    await expect(addButton).toBeVisible();
    const tagName = await addButton.evaluate((el) =>
      el.tagName.toLowerCase()
    );
    expect(tagName).toBe("button");

    // Check that form exists
    const form = page.locator("form");
    await expect(form).toBeVisible();

    // Check that the task list uses <ul> element
    // Add a task first to make the list appear
    const input = page.getByLabel("New task text");
    await input.fill("Semantic test");
    await page.getByRole("button", { name: "Add task" }).click();

    const list = page.locator("ul");
    await expect(list).toBeVisible();

    // Check task items use <li> elements
    const listItem = page.locator("li");
    await expect(listItem.first()).toBeVisible();
  });

  test("form inputs have labels (visible or aria-label)", async ({ page }) => {
    // The text input has an aria-label
    const input = page.getByLabel("New task text");
    await expect(input).toBeVisible();

    // The add button has an aria-label
    const addButton = page.getByLabel("Add task");
    await expect(addButton).toBeVisible();

    // Add a task to check checkbox and delete button labels
    await input.fill("Label test");
    await page.getByRole("button", { name: "Add task" }).click();

    // The checkbox has an aria-label
    const checkbox = page.getByLabel(/Mark "Label test" as/);
    await expect(checkbox).toBeVisible();

    // The delete button has aria-label="Delete task"
    const deleteButton = page.getByLabel("Delete task");
    await expect(deleteButton).toBeVisible();
  });

  test("delete button has aria-label='Delete task'", async ({ page }) => {
    // Add a task
    const input = page.getByLabel("New task text");
    await input.fill("Delete label test");
    await page.getByRole("button", { name: "Add task" }).click();

    // Verify the delete button's aria-label attribute
    const deleteButton = page.locator('button[aria-label="Delete task"]');
    await expect(deleteButton).toBeVisible();
    await expect(deleteButton).toHaveAttribute("aria-label", "Delete task");
  });

  test("keyboard navigation: Tab moves through controls in logical order", async ({
    page,
  }) => {
    // Add a task so all controls are visible
    const input = page.getByLabel("New task text");
    await input.fill("Tab order test");
    await page.getByRole("button", { name: "Add task" }).click();

    // Focus the input first
    await input.focus();
    await expect(input).toBeFocused();

    // Tab to the Add button
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "Add task" })
    ).toBeFocused();

    // Tab to filter buttons: All, Active, Completed
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "All" })
    ).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "Active" })
    ).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "Completed" })
    ).toBeFocused();

    // Tab to the task checkbox
    await page.keyboard.press("Tab");
    const focusedRole = await page.evaluate(() =>
      document.activeElement?.getAttribute("role")
    );
    // The checkbox should be focused (base-ui checkbox uses role="checkbox")
    expect(focusedRole).toBe("checkbox");

    // Tab to delete button
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "Delete task" }).first()
    ).toBeFocused();
  });

  test("filter group has role and aria-label", async ({ page }) => {
    const filterGroup = page.locator('[role="group"][aria-label="Filter tasks"]');
    await expect(filterGroup).toBeVisible();

    // Filter buttons have aria-pressed attribute
    const allButton = page.getByRole("button", { name: "All" });
    await expect(allButton).toHaveAttribute("aria-pressed", "true");

    const activeButton = page.getByRole("button", { name: "Active" });
    await expect(activeButton).toHaveAttribute("aria-pressed", "false");
  });

  test("task count has aria-live for screen reader announcements", async ({
    page,
  }) => {
    const liveRegion = page.locator('p[aria-live="polite"]');
    await expect(liveRegion).toBeVisible();
    await expect(liveRegion).toHaveText("0 tasks remaining");
  });
});

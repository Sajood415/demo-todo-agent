import { test, expect } from "@playwright/test";

test.describe("Todo App E2E", () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test for isolation
    await page.goto("/");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.waitForSelector('[aria-label="New task text"]');
  });

  test.describe("Adding tasks", () => {
    test("adds a task via Add button click", async ({ page }) => {
      const input = page.getByLabel("New task text");
      await input.fill("Buy groceries");
      await page.getByRole("button", { name: "Add task" }).click();

      await expect(page.getByText("Buy groceries")).toBeVisible();
      await expect(input).toHaveValue("");
    });

    test("adds a task via Enter key", async ({ page }) => {
      const input = page.getByLabel("New task text");
      await input.fill("Walk the dog");
      await input.press("Enter");

      await expect(page.getByText("Walk the dog")).toBeVisible();
      await expect(input).toHaveValue("");
    });

    test("shows toast error when input is empty", async ({ page }) => {
      await page.getByRole("button", { name: "Add task" }).click();

      // Sonner renders toasts in an ordered list
      const toast = page.locator('[data-sonner-toast][data-type="error"]');
      await expect(toast).toBeVisible({ timeout: 5000 });
      await expect(toast).toContainText("Task cannot be empty");
    });

    test("shows toast error when input has only whitespace", async ({
      page,
    }) => {
      const input = page.getByLabel("New task text");
      await input.fill("   ");
      await input.press("Enter");

      const toast = page.locator('[data-sonner-toast][data-type="error"]');
      await expect(toast).toBeVisible({ timeout: 5000 });
      await expect(toast).toContainText("Task cannot be empty");
    });
  });

  test.describe("Completing tasks", () => {
    test("toggles task completion with checkbox and shows strikethrough", async ({
      page,
    }) => {
      // Add a task first
      const input = page.getByLabel("New task text");
      await input.fill("Test task");
      await input.press("Enter");

      const taskText = page.getByText("Test task");
      await expect(taskText).toBeVisible();

      // The text should NOT have line-through initially
      await expect(taskText).not.toHaveClass(/line-through/);

      // Click the checkbox to complete the task
      const checkbox = page.getByLabel(/Mark "Test task" as complete/);
      await checkbox.click();

      // Now the text should have line-through class
      await expect(taskText).toHaveClass(/line-through/);

      // Click again to uncomplete
      const uncompleteCheckbox = page.getByLabel(
        /Mark "Test task" as incomplete/
      );
      await uncompleteCheckbox.click();

      // Strikethrough should be removed
      await expect(taskText).not.toHaveClass(/line-through/);
    });
  });

  test.describe("Deleting tasks", () => {
    test("deletes a task and shows toast notification", async ({ page }) => {
      // Add a task
      const input = page.getByLabel("New task text");
      await input.fill("Task to delete");
      await input.press("Enter");

      await expect(page.getByText("Task to delete")).toBeVisible();

      // Click the delete button
      await page.getByRole("button", { name: "Delete task" }).click();

      // Task should be removed
      await expect(page.getByText("Task to delete")).not.toBeVisible();

      // Toast should appear
      const toast = page.locator("[data-sonner-toast]");
      await expect(toast).toBeVisible({ timeout: 5000 });
      await expect(toast).toContainText("Task deleted");
    });
  });

  test.describe("Filtering tasks", () => {
    test.beforeEach(async ({ page }) => {
      // Add some tasks with mixed completion states
      const input = page.getByLabel("New task text");

      await input.fill("Active task 1");
      await input.press("Enter");

      await input.fill("Completed task");
      await input.press("Enter");

      await input.fill("Active task 2");
      await input.press("Enter");

      // Complete one task
      await page.getByLabel(/Mark "Completed task" as complete/).click();
    });

    test("All filter shows all tasks", async ({ page }) => {
      await page.getByRole("button", { name: "All" }).click();

      await expect(page.getByText("Active task 1")).toBeVisible();
      await expect(page.getByText("Active task 2")).toBeVisible();
      await expect(page.getByText("Completed task")).toBeVisible();
    });

    test("Active filter shows only active tasks", async ({ page }) => {
      await page.getByRole("button", { name: "Active" }).click();

      await expect(page.getByText("Active task 1")).toBeVisible();
      await expect(page.getByText("Active task 2")).toBeVisible();
      await expect(page.getByText("Completed task")).not.toBeVisible();
    });

    test("Completed filter shows only completed tasks", async ({ page }) => {
      await page
        .getByRole("button", { name: "Completed", exact: true })
        .click();

      await expect(page.getByText("Completed task")).toBeVisible();
      await expect(page.getByText("Active task 1")).not.toBeVisible();
      await expect(page.getByText("Active task 2")).not.toBeVisible();
    });
  });

  test.describe("Clear completed", () => {
    test("clear completed button appears only when tasks are completed", async ({
      page,
    }) => {
      // No clear button initially
      await expect(
        page.getByRole("button", { name: "Clear completed" })
      ).not.toBeVisible();

      // Add and complete a task
      const input = page.getByLabel("New task text");
      await input.fill("Task to complete");
      await input.press("Enter");

      // Still no clear button when tasks exist but none completed
      await expect(
        page.getByRole("button", { name: "Clear completed" })
      ).not.toBeVisible();

      // Complete the task
      await page.getByLabel(/Mark "Task to complete" as complete/).click();

      // Now clear button should be visible
      await expect(
        page.getByRole("button", { name: "Clear completed" })
      ).toBeVisible();
    });

    test("clears completed tasks and shows toast with count", async ({
      page,
    }) => {
      const input = page.getByLabel("New task text");
      await input.fill("Keep this");
      await input.press("Enter");

      await input.fill("Clear this 1");
      await input.press("Enter");

      await input.fill("Clear this 2");
      await input.press("Enter");

      // Complete two tasks
      await page.getByLabel(/Mark "Clear this 1" as complete/).click();
      await page.getByLabel(/Mark "Clear this 2" as complete/).click();

      // Click clear completed
      await page.getByRole("button", { name: "Clear completed" }).click();

      // The completed tasks should be gone
      await expect(page.getByText("Clear this 1")).not.toBeVisible();
      await expect(page.getByText("Clear this 2")).not.toBeVisible();

      // The active task should remain
      await expect(page.getByText("Keep this")).toBeVisible();

      // Toast should show count
      const toast = page.locator("[data-sonner-toast]");
      await expect(toast).toBeVisible({ timeout: 5000 });
      await expect(toast).toContainText("Cleared 2 tasks");

      // Clear completed button should disappear
      await expect(
        page.getByRole("button", { name: "Clear completed" })
      ).not.toBeVisible();
    });

    test("clearing single completed task shows singular toast", async ({
      page,
    }) => {
      const input = page.getByLabel("New task text");
      await input.fill("Single task");
      await input.press("Enter");

      await page.getByLabel(/Mark "Single task" as complete/).click();

      await page.getByRole("button", { name: "Clear completed" }).click();

      const toast = page.locator("[data-sonner-toast]");
      await expect(toast).toBeVisible({ timeout: 5000 });
      await expect(toast).toContainText("Cleared 1 task");
    });
  });

  test.describe("Task count", () => {
    test("displays correct remaining task count", async ({ page }) => {
      // Initially 0 tasks
      await expect(page.getByText("0 tasks remaining")).toBeVisible();

      const input = page.getByLabel("New task text");

      // Add first task
      await input.fill("Task 1");
      await input.press("Enter");
      await expect(page.getByText("1 task remaining")).toBeVisible();

      // Add second task
      await input.fill("Task 2");
      await input.press("Enter");
      await expect(page.getByText("2 tasks remaining")).toBeVisible();

      // Complete one task
      await page.getByLabel(/Mark "Task 1" as complete/).click();
      await expect(page.getByText("1 task remaining")).toBeVisible();

      // Delete the completed task
      // There are multiple delete buttons; click the first one (the completed task is second in list since newest is first)
      const deleteButtons = page.getByRole("button", { name: "Delete task" });
      // Task 2 is first (newest), Task 1 is second
      // Task 1 is completed, let's delete Task 2 to test count
      await deleteButtons.first().click();
      await expect(page.getByText("0 tasks remaining")).toBeVisible();
    });

    test("footer shows total task count", async ({ page }) => {
      await expect(page.getByText("0 tasks total")).toBeVisible();

      const input = page.getByLabel("New task text");
      await input.fill("Task A");
      await input.press("Enter");
      await expect(page.getByText("1 task total")).toBeVisible();

      await input.fill("Task B");
      await input.press("Enter");
      await expect(page.getByText("2 tasks total")).toBeVisible();
    });
  });

  test.describe("Persistence", () => {
    test("tasks persist after page reload", async ({ page }) => {
      const input = page.getByLabel("New task text");

      // Add tasks
      await input.fill("Persistent task 1");
      await input.press("Enter");
      await input.fill("Persistent task 2");
      await input.press("Enter");

      // Complete one
      await page.getByLabel(/Mark "Persistent task 1" as complete/).click();

      // Reload page
      await page.reload();
      await page.waitForSelector('[aria-label="New task text"]');

      // Tasks should still be there
      await expect(page.getByText("Persistent task 1")).toBeVisible();
      await expect(page.getByText("Persistent task 2")).toBeVisible();

      // Completion state should be preserved (strikethrough)
      const task1Text = page.getByText("Persistent task 1");
      await expect(task1Text).toHaveClass(/line-through/);

      // Active task should NOT have strikethrough
      const task2Text = page.getByText("Persistent task 2");
      await expect(task2Text).not.toHaveClass(/line-through/);
    });
  });

  test.describe("Empty state", () => {
    test("shows empty state when no tasks exist", async ({ page }) => {
      await expect(page.getByText("No tasks yet. Add one above!")).toBeVisible();
    });

    test("shows appropriate empty state for Active filter", async ({
      page,
    }) => {
      const input = page.getByLabel("New task text");
      await input.fill("Only task");
      await input.press("Enter");

      // Complete it
      await page.getByLabel(/Mark "Only task" as complete/).click();

      // Switch to Active filter
      await page.getByRole("button", { name: "Active" }).click();

      await expect(page.getByText("No active tasks")).toBeVisible();
    });

    test("shows appropriate empty state for Completed filter", async ({
      page,
    }) => {
      const input = page.getByLabel("New task text");
      await input.fill("Active only");
      await input.press("Enter");

      // Switch to Completed filter
      await page
        .getByRole("button", { name: "Completed", exact: true })
        .click();

      await expect(page.getByText("No completed tasks")).toBeVisible();
    });
  });

  test.describe("Keyboard navigation", () => {
    test("can tab through controls", async ({ page }) => {
      // Add a task first so we have interactive elements
      const input = page.getByLabel("New task text");
      await input.fill("Tab test");
      await input.press("Enter");

      // Focus the input first
      await input.focus();
      await expect(input).toBeFocused();

      // Tab to Add button
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("button", { name: "Add task" })
      ).toBeFocused();

      // Tab to filter group: All button
      await page.keyboard.press("Tab");
      await expect(page.getByRole("button", { name: "All" })).toBeFocused();

      // Tab to Active button
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("button", { name: "Active" })
      ).toBeFocused();

      // Tab to Completed button
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("button", { name: "Completed", exact: true })
      ).toBeFocused();
    });

    test("can add task using only keyboard", async ({ page }) => {
      // Focus input
      const input = page.getByLabel("New task text");
      await input.focus();

      // Type and press Enter
      await page.keyboard.type("Keyboard task");
      await page.keyboard.press("Enter");

      await expect(page.getByText("Keyboard task")).toBeVisible();
      await expect(input).toHaveValue("");
    });
  });
});

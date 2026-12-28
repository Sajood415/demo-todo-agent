import { test, expect } from "@playwright/test";

const viewportWidths = [360, 390, 414, 768, 1024, 1280, 1440, 1920];

test.describe("Responsive layout", () => {
  for (const width of viewportWidths) {
    test.describe(`at ${width}px`, () => {
      test.beforeEach(async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto("/");
        await page.evaluate(() => localStorage.clear());
        await page.reload();
        await page.waitForSelector('[aria-label="New task text"]');
      });

      test(`captures screenshot at ${width}px`, async ({ page }) => {
        // Add some tasks for a realistic screenshot
        const input = page.getByLabel("New task text");

        await input.fill("Buy groceries");
        await input.press("Enter");
        await input.fill("Walk the dog");
        await input.press("Enter");
        await input.fill("Read a book");
        await input.press("Enter");

        // Complete one task for visual variety
        await page.getByLabel(/Mark "Walk the dog" as complete/).click();

        await expect(page).toHaveScreenshot(`todo-app-${width}px.png`, {
          fullPage: true,
        });
      });

      test(`has no horizontal scrollbar at ${width}px`, async ({ page }) => {
        // Add tasks to populate the page
        const input = page.getByLabel("New task text");
        await input.fill("Sample task");
        await input.press("Enter");

        const hasHorizontalScroll = await page.evaluate(() => {
          return (
            document.documentElement.scrollWidth >
            document.documentElement.clientWidth
          );
        });

        expect(hasHorizontalScroll).toBe(false);
      });
    });
  }
});

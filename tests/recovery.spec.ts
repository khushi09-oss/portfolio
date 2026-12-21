import { test, expect } from "@playwright/test";

test("a reloaded project returns to its booth position and invoking link", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await page.evaluate(() => scrollTo({ top: 600, behavior: "instant" }));
  const card = page.locator(".strip-card").filter({ hasText: "Tiny Town" });
  await card.focus();
  await card.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Tiny Town", exact: true }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("link", { name: "Back to the booth" }).click();
  await expect(card).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300);
});

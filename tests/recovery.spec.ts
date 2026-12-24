import { test, expect } from "@playwright/test";
import { skipIntro } from "./helpers";

test("a reloaded case study returns to its chapter and the link that opened it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await skipIntro(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  const link = page.getByRole("link", { name: /How I built it ?: Tiny Town/ });
  await link.scrollIntoViewIfNeeded();
  await link.focus();
  await link.press("Enter");
  await expect(page.getByRole("heading", { name: "Tiny Town", exact: true, level: 1 })).toBeVisible();
  await page.reload();
  await page.getByRole("link", { name: "All projects" }).click();
  await expect(link).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300);
});

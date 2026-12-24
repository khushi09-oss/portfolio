import { test, expect } from "@playwright/test";
import { skipIntro } from "./helpers";

test("case studies load sharp screens, and About and Contact keep the profile", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await skipIntro(page);
  await page.goto("/project/tiny-town");
  const town = page.getByRole("img", { name: /Tiny Town's pixel village with thirty residents/ });
  await expect(town).toBeVisible();
  await expect
    .poll(() =>
      town.evaluate(
        (image: HTMLImageElement) => image.complete && image.naturalWidth >= image.clientWidth && image.naturalWidth > 0,
      ),
    )
    .toBe(true);
  await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "About", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Khushi Sahni");
  await expect(page.getByText("May to October 2026")).toBeVisible();
  await page.getByRole("button", { name: /Say hi/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Say hi");
  await expect(page.locator("main").getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/khushi-sahni",
  );
  await page.getByRole("link", { name: "Done" }).click();
  await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/);
  expect(errors).toEqual([]);
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`portfolio fits ${width}px with reduced motion`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await skipIntro(page);
    for (const route of ["", "project/journal-corner", "project/galilearn", "about", "contact"]) {
      await page.goto(`/${route}`);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
    }
  });
}

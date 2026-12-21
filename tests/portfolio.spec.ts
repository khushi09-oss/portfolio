import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("project previews show real interfaces and Tiny Town follows the selected theme", async ({
  page,
}) => {
  await page.goto("/project/tiny-town");
  const town = page.getByRole("img", { name: /Tiny Town's pixel village/ });
  await expect(town).toBeVisible();
  await expect
    .poll(() =>
      town.evaluate(
        (image: HTMLImageElement) =>
          image.complete &&
          image.naturalWidth >= image.clientWidth &&
          image.naturalWidth > 0,
      ),
    )
    .toBe(true);
  await page.getByRole("button", { name: "Switch to night mode" }).click();
  await expect(town).toHaveAttribute("src", "/projects/tiny-town-night.png");
  await page.getByRole("link", { name: "Back to the booth" }).click();
  await page.getByRole("button", { name: /GaliLearn/ }).click();
  const galilearn = page.locator(".booth-window").getByRole("img", {
    name: /GaliLearn's welcome page/,
  });
  await expect(galilearn).toBeVisible();
  await expect
    .poll(() =>
      galilearn.evaluate(
        (image: HTMLImageElement) =>
          image.complete &&
          image.naturalWidth >= image.clientWidth &&
          image.naturalWidth > 0,
      ),
    )
    .toBe(true);
});

test("portfolio content, contact links, and shareable project page", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("link", { name: "How I built it" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Journal Corner",
  );
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "About", exact: true })
    .click();
  await expect(page.getByText("May – October 2026")).toBeVisible();
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Contact", exact: true })
    .click();
  await expect(page.getByRole("link", { name: "Email me" })).toHaveAttribute(
    "href",
    "mailto:work.khushisahni@gmail.com",
  );
  await expect(page.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/khushi-sahni",
  );
  expect(errors).toEqual([]);
});

test("theme persists and both routes pass automated accessibility checks", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("button", { name: "Switch to night mode" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("link", { name: "About", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Khushi Sahni",
  );
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`portfolio fits ${width}px with reduced motion`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    for (const route of [
      "project/journal-corner",
      "project/galilearn",
      "about",
      "contact",
    ]) {
      await page.goto(`/${route}`);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  });
}


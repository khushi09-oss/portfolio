import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

// Let entrance animations finish so contrast is measured on the settled page.
async function settled(page: Page) {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
}

const order = [
  "Journal Corner",
  "hapaxy",
  "Tiny Town",
  "GitHub MCP",
  "GaliLearn",
  "Inkfield",
];

test("the booth shows real screens and swaps strips after the countdown", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "ML engineer. I also design and ship whole apps.",
  );
  const window = page.locator(".booth-window");
  await expect(window.locator("figure.photo")).toHaveCount(3);
  await expect(
    page.getByRole("link", { name: /Open Journal Corner/ }),
  ).toHaveAttribute("href", "https://journalcorner.me");
  const hapaxy = page.getByRole("button", { name: /hapaxy/ });
  await hapaxy.click();
  await expect(hapaxy).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".booth-now strong")).toHaveText("hapaxy");
  await expect(
    page.getByRole("link", { name: /Open hapaxy/ }),
  ).toHaveAttribute("href", "https://hapaxy.amplify.app");
  await expect(window.getByRole("img").first()).toHaveAttribute(
    "src",
    /hapaxy-/,
  );
  await expect(page.locator(".strip-card strong")).toHaveText(order);
  expect(errors).toEqual([]);
});

test("reduced motion swaps strips at once with no countdown or flash", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: /Tiny Town/ }).click();
  await expect(page.locator(".booth-now strong")).toHaveText("Tiny Town");
  await expect(page.locator(".flash")).toHaveCount(0);
});

test("old gallery, notebook and work links reach the booth or the project", async ({
  page,
}) => {
  await page.goto("/work/hapaxy");
  await expect(page).toHaveURL(/\/project\/hapaxy$/);
  await expect(
    page.getByRole("heading", { name: "hapaxy", exact: true }),
  ).toBeVisible();
  await page.goto("/projects");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "ML engineer",
  );
  // The Lab was retired; its shared links land on the booth.
  await page.goto("/lab?from=github-mcp");
  await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "ML engineer",
  );
});

test("a visited project gets a stamp and the back link returns to its strip", async ({
  page,
}) => {
  await page.goto("/");
  const card = page.locator(".strip-card").filter({ hasText: "Tiny Town" });
  await card.scrollIntoViewIfNeeded();
  await card.click();
  await expect(
    page.getByRole("heading", { name: "Tiny Town", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Back to the booth" }).click();
  await expect(card).toBeFocused();
  await expect(card.locator(".visited")).toContainText("seen");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300);
});

test("the booth and a project page pass automated accessibility checks in both themes", async ({
  page,
}) => {
  for (const path of ["/", "/project/journal-corner"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await settled(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
  await page.getByRole("button", { name: "Switch to night mode" }).click();
  for (const path of ["/", "/project/hapaxy"]) {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "night");
    await settled(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
});

test("every strip is readable without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  try {
    await page.goto(`${baseURL}/`);
    await expect(page.locator(".strip-card strong")).toHaveText(order);
    await expect(page.locator(".booth-window img").first()).toBeVisible();
  } finally {
    await context.close();
  }
});

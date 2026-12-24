import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { order, settled, skipIntro } from "./helpers";

test("the name intro plays once per visit, then six chapters show real screens", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator(".intro")).toBeVisible();
  await expect(page.locator(".intro")).toHaveCount(0, { timeout: 6000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Khushi Sahni");
  await expect(page.locator(".ch-name")).toHaveText(order);
  await expect(page.locator("#journal-corner .btn")).toHaveAttribute("href", "https://journalcorner.me");
  await expect(page.locator("#hapaxy .btn")).toHaveAttribute("href", "https://hapaxy.amplify.app");
  await page.reload();
  await expect(page.locator(".intro")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("Mochi places a chapter's sticker and offers its case study", async ({ page }) => {
  await skipIntro(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.locator("#hapaxy").scrollIntoViewIfNeeded();
  await page.evaluate(() => {
    const s = document.getElementById("hapaxy")!;
    scrollTo({ top: s.offsetTop + s.offsetHeight / 2 - innerHeight / 2, behavior: "instant" });
  });
  await expect(page.locator("#hapaxy .stk.main")).toHaveClass(/placed/);
  await expect(page.locator("#bubble")).toHaveText("peek inside?", { timeout: 15000 });
  // The bubble rides on Mochi, who never holds still, so it never counts as stable for click().
  await page.locator("#bubble").evaluate((bubble: HTMLButtonElement) => bubble.click());
  await expect(page).toHaveURL(/\/project\/hapaxy$/);
});

test("a case study opens from its chapter and All projects returns to it", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/");
  const link = page.getByRole("link", { name: /How I built it ?: Tiny Town/ });
  await link.scrollIntoViewIfNeeded();
  await link.click();
  await expect(page.getByRole("heading", { name: "Tiny Town", exact: true, level: 1 })).toBeVisible();
  await expect(page.getByText("Thirty residents eat, work, rest")).toBeVisible();
  await page.getByRole("link", { name: "All projects" }).click();
  await expect(link).toBeFocused();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300);
});

test("search finds a project by what it does and opens its case study", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/");
  await page.getByRole("button", { name: /Search/ }).click();
  const box = page.getByRole("combobox", { name: "Search projects, skills and links" });
  await expect(box).toBeFocused();
  await box.fill("invoice");
  await expect(page.getByRole("option", { name: /Inkfield/ }).first()).toBeVisible();
  await page.getByRole("option", { name: /How I built Inkfield/ }).click();
  await expect(page).toHaveURL(/\/project\/inkfield$/);
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog", { name: "Search" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Search" })).toBeHidden();
});

test("with reduced motion every sticker is in place and every screen settled", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await skipIntro(page);
  await page.goto("/");
  await expect(page.locator(".ch .stk.main.placed")).toHaveCount(6);
  await page.locator("#journal-corner").scrollIntoViewIfNeeded();
  await expect(page.locator("#journal-corner .phone.l")).toHaveCSS("opacity", "1");
});

test("old gallery, notebook, work and lab links reach the home page or the project", async ({ page }) => {
  await skipIntro(page);
  await page.goto("/work/hapaxy");
  await expect(page).toHaveURL(/\/project\/hapaxy$/);
  await expect(page.getByRole("heading", { name: "hapaxy", exact: true })).toBeVisible();
  await page.goto("/projects");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Khushi Sahni");
  await page.goto("/lab?from=github-mcp");
  await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/$/);
});

test("home, a case study, About and Contact pass automated accessibility checks", async ({ page }) => {
  await skipIntro(page);
  for (const path of ["/", "/project/journal-corner", "/project/tiny-town", "/about", "/contact"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await settled(page);
    expect((await new AxeBuilder({ page }).analyze()).violations, path).toEqual([]);
  }
});

test("every chapter is readable without JavaScript", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  try {
    await page.goto(`${baseURL}/`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Khushi Sahni");
    await expect(page.locator(".ch-name")).toHaveText(order);
    await page.locator("#inkfield").scrollIntoViewIfNeeded();
    await expect(page.locator("#inkfield .lid img")).toBeVisible();
    await expect(page.locator("#mochi")).toHaveCSS("opacity", "0");
  } finally {
    await context.close();
  }
});

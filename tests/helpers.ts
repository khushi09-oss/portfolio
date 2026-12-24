import type { Page } from "@playwright/test";

/** Skip the once-per-visit name intro, for tests about something else. */
export async function skipIntro(page: Page) {
  await page.addInitScript(() => sessionStorage.setItem("intro-seen", "1"));
}

/** Let finite animations end so contrast is measured on the settled page. */
export async function settled(page: Page) {
  await page.evaluate(() =>
    Promise.all(
      document
        .getAnimations()
        .filter((a) => a.effect?.getTiming().iterations !== Infinity)
        .map((a) => a.finished.catch(() => undefined)),
    ),
  );
}

export const order = ["Journal Corner", "hapaxy", "Tiny Town", "GitHub MCP", "GaliLearn", "Inkfield"];

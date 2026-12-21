import { test, expect } from "@playwright/test";

for (const denied of [false, true]) {
  test(`contact exposes the email and handles ${denied ? "denied" : "successful"} copying`, async ({
    page,
  }) => {
    await page.addInitScript((denied) => {
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (text: string) => {
            if (denied)
              throw new DOMException("Unavailable", "NotAllowedError");
            (window as unknown as { copiedEmail: string }).copiedEmail = text;
          },
        },
      });
    }, denied);
    await page.goto("/contact");
    await expect(
      page.getByRole("link", {
        name: "work.khushisahni@gmail.com",
        exact: true,
      }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Copy email", exact: true }).click();
    await expect(page.getByRole("status")).toHaveText(
      denied ? "Select the address above to copy it." : "Email copied.",
    );
    if (!denied)
      expect(
        await page.evaluate(
          () => (window as unknown as { copiedEmail: string }).copiedEmail,
        ),
      ).toBe("work.khushisahni@gmail.com");
  });
}

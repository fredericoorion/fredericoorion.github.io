// The page has to fit and work on phones, tablets and computers.
import { test, expect } from "@playwright/test";

const screens = [
  { name: "small phone", width: 320, height: 568 },
  { name: "phone", width: 390, height: 844 },
  { name: "phone on its side", width: 844, height: 390 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "laptop", width: 1366, height: 768 },
  { name: "large screen", width: 1920, height: 1080 },
];

for (const { name, width, height } of screens) {
  test.describe(`${name} (${width}x${height})`, () => {
    const phone = Math.min(width, height) < 500;
    test.use({ viewport: { width, height }, isMobile: phone, hasTouch: phone });

    test("nothing is wider than the screen or cut off", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      const tooWide = await page.evaluate((screenWidth) => {
        const hidden = ".skip-link, .hp-field, .hp-field *, .visually-hidden";
        return [...document.querySelectorAll("body *")]
          .filter((el) => !el.matches(hidden) && !el.closest("svg svg, svg > *"))
          .filter((el) => {
            const box = el.getBoundingClientRect();
            return box.width > 0 && (box.left < -1 || box.right > screenWidth + 1);
          })
          .map((el) => `${el.tagName.toLowerCase()}.${el.getAttribute("class") || ""}`);
      }, width);
      expect(tooWide, "parts that stick out past the edge of the screen").toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });

    test("menu, buttons and pictures all show", async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/");
      for (const link of await page.locator("[data-nav] a").all()) {
        await expect(link).toBeInViewport({ ratio: 1 });
      }
      for (const button of await page.locator(".actions .btn").all()) {
        // Very short screens need a little scrolling to reach the buttons
        if (height < 700) await button.scrollIntoViewIfNeeded();
        await expect(button).toBeInViewport({ ratio: 1 });
      }
      for (const image of await page.locator("img").all()) {
        await image.scrollIntoViewIfNeeded();
        await expect
          .poll(() => image.evaluate((el) => el.complete && el.naturalWidth), {
            message: `picture loads: ${await image.getAttribute("src")}`,
          })
          .toBeGreaterThan(0);
      }
    });
  });
}

test("sections fade in when you scroll to them", async ({ page }) => {
  await page.goto("/");
  for (const id of ["work", "about", "skills", "contact"]) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.locator(`[data-nav] a[href="#${id}"]`).click();
    await expect(page.locator(`#${id} .section-heading`)).toBeInViewport();
    await expect(page.locator(`#${id} .section-heading`)).toHaveCSS("opacity", "1");
  }
});

test("everything shows when JavaScript is off", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4173/");
  for (const part of await page.locator("h1, [data-reveal], [data-reveal-group] > *").all()) {
    await expect(part).toHaveCSS("opacity", "1");
  }
  await context.close();
});

test.describe("contact form", () => {
  // Formspree is always faked here, so the checks never send a real message
  test("asks for missing details and doesn't send", async ({ page }) => {
    let sent = 0;
    await page.route("https://formspree.io/**", (route) => {
      sent += 1;
      return route.abort();
    });
    await page.goto("/");
    await page.getByRole("button", { name: "Send message" }).click();
    await expect(page.locator("#name-error")).not.toBeEmpty();
    await expect(page.locator("#email-error")).not.toBeEmpty();
    await expect(page.locator("#message-error")).not.toBeEmpty();
    expect(sent).toBe(0);
  });

  for (const works of [true, false]) {
    test(works ? "says thanks once sent" : "says so when sending fails", async ({ page }) => {
      await page.route("https://formspree.io/**", (route) =>
        route.fulfill({
          status: works ? 200 : 500,
          headers: { "Access-Control-Allow-Origin": "*" },
          json: { ok: works },
        })
      );
      await page.goto("/");
      await page.getByLabel("Name").fill("Test Person");
      await page.getByLabel("Email").fill("test@example.com");
      await page.getByLabel("Message").fill("Hello from the automatic checks.");
      await page.getByRole("button", { name: "Send message" }).click();
      if (works) await expect(page.locator("#form-success")).toBeVisible();
      else await expect(page.locator("#form-status")).toContainText("didn't send");
    });
  }
});

// WCAG 2.2 A and AA rules that a machine can check: contrast, labels, alt text,
// headings and so on. It doesn't replace trying the page with a keyboard.
import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";

for (const { name, width, height } of [
  { name: "phone", width: 390, height: 844 },
  { name: "computer", width: 1366, height: 768 },
]) {
  test(`no accessibility problems on a ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    // Without motion everything is on screen at once, so nothing gets skipped
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    // Show the form's error messages too, so their colours get checked
    await page.getByRole("button", { name: "Send message" }).click();

    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
      .analyze();
    const problems = violations.flatMap((rule) =>
      rule.nodes.map((node) => `${rule.help}: ${node.target.join(" ")} (${rule.helpUrl})`)
    );
    expect(problems).toEqual([]);
  });
}

test("the skip link is the first stop for keyboard users", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await expect(page.locator(".skip-link")).toBeInViewport();
});

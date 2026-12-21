// Google Lighthouse on a simulated mid-range phone with a slow 4G connection.
import { test, expect, chromium } from "@playwright/test";
import lighthouse from "lighthouse";

const runs = 3;
const lowest = { performance: 90, accessibility: 100, "best-practices": 95, seo: 100 };

test("Lighthouse scores stay high on a phone", async ({ baseURL }, testInfo) => {
  test.setTimeout(240_000);
  const port = 9333;
  const browser = await chromium.launch({ args: [`--remote-debugging-port=${port}`] });
  const results = [];
  try {
    for (let i = 0; i < runs; i += 1) {
      results.push(
        await lighthouse(baseURL, {
          port,
          output: "html",
          logLevel: "error",
          onlyCategories: Object.keys(lowest),
          // The site's security policy stops Lighthouse fetching robots.txt from
          // inside the page. Search engines fetch it directly, so they aren't affected.
          skipAudits: ["robots-txt"],
        })
      );
    }
  } finally {
    await browser.close();
  }

  // Speed varies a little between runs, so the middle one counts
  const score = (result, name) => Math.round(result.lhr.categories[name].score * 100);
  results.sort((a, b) => score(a, "performance") - score(b, "performance"));
  const middle = results[Math.floor(runs / 2)];
  await testInfo.attach("lighthouse.html", { body: middle.report, contentType: "text/html" });

  for (const [name, minimum] of Object.entries(lowest)) {
    console.log(`  ${name}: ${score(middle, name)} (lowest allowed ${minimum})`);
    expect.soft(score(middle, name), name).toBeGreaterThanOrEqual(minimum);
  }
  const shift = middle.lhr.audits["cumulative-layout-shift"].numericValue;
  expect.soft(shift, "how much the page jumps while loading").toBeLessThan(0.1);
});

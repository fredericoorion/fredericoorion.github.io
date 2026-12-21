// Links and files inside the site. Links to other sites: external-links.mjs.
import { test, expect } from "@playwright/test";

test("menu and in-page links point at sections that exist", async ({ page }) => {
  await page.goto("/");
  const missing = await page.$$eval('a[href^="#"]', (links) =>
    links
      .map((link) => link.getAttribute("href"))
      .filter((href) => href === "#" || !document.getElementById(href.slice(1)))
  );
  expect(missing, "links to a section that isn't on the page").toEqual([]);
});

test("every file the page uses exists", async ({ page, request }) => {
  await page.goto("/");
  const files = await page.evaluate(() => {
    const live = "https://fredericoorion.github.io/";
    const found = new Set();
    const add = (value) => {
      if (!value) return;
      // Addresses of the live site are checked against the files in this change
      const url = new URL(value.replace(live, "/"), document.baseURI);
      if (url.origin === location.origin) found.add(url.pathname);
    };
    document.querySelectorAll("[src]").forEach((el) => add(el.getAttribute("src")));
    document.querySelectorAll("link[href]").forEach((el) => add(el.getAttribute("href")));
    document.querySelectorAll("[srcset]").forEach((el) =>
      el.srcset.split(",").forEach((part) => add(part.trim().split(/\s+/)[0]))
    );
    document
      .querySelectorAll('meta[property="og:image"], meta[name="twitter:image"]')
      .forEach((el) => add(el.content));
    return [...found];
  });

  const manifest = await (await request.get("/manifest.webmanifest")).json();
  manifest.icons.forEach((icon) => files.push("/" + icon.src.replace(/^\//, "")));

  const css = await (await request.get("/styles.css")).text();
  for (const [, file] of css.matchAll(/url\("([^"#:]+)"\)/g)) files.push("/" + file);

  expect(files.length).toBeGreaterThan(20);
  const missing = [];
  for (const file of new Set(files)) {
    if (!(await request.get(file)).ok()) missing.push(file);
  }
  expect(missing, "files that are missing").toEqual([]);
});

test("the page loads without errors", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/", { waitUntil: "networkidle" });
  expect(errors).toEqual([]);
});

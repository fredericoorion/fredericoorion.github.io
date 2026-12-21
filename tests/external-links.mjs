// Opens every link that leaves the site, such as the project dashboards.
// A page that is gone fails the check. Some sites, LinkedIn for one, turn
// automatic visitors away even when the page is fine, so those only warn.
import { readFile } from "node:fs/promises";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const links = [...new Set([...html.matchAll(/<a\b[^>]*\bhref="(https?:[^"]+)"/g)].map((m) => m[1].replaceAll("&amp;", "&")))];
const refusals = new Set([401, 403, 405, 429, 999]);
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function visit(url) {
  let problem;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    if (attempt > 1) await pause(attempt * 3000);
    try {
      const response = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; portfolio-link-check)" },
        signal: AbortSignal.timeout(20_000),
      });
      await response.body?.cancel();
      // A private Google Drive file sends visitors to a sign-in page
      if (new URL(response.url).hostname === "accounts.google.com") {
        return { state: "broken", detail: "asks visitors to sign in" };
      }
      if (response.ok) return { state: "ok", detail: response.status };
      if (refusals.has(response.status)) return { state: "unsure", detail: response.status };
      problem = response.status;
    } catch (error) {
      problem = error.cause?.code || error.message;
    }
  }
  return { state: "broken", detail: problem };
}

if (links.length === 0) throw new Error("No links found in index.html");

const results = await Promise.all(links.map(async (url) => ({ url, ...(await visit(url)) })));
for (const { url, state, detail } of results) {
  console.log(`${state.padEnd(6)} ${url} (${detail})`);
  if (!process.env.GITHUB_ACTIONS || state === "ok") continue;
  if (state === "broken") console.log(`::error title=Broken link::${url} (${detail})`);
  else console.log(`::warning title=Check by hand::${url} turned the check away (${detail})`);
}
if (results.some(({ state }) => state === "broken")) process.exitCode = 1;

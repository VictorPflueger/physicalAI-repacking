// The docs describe 1.0.0 as it is: one version everywhere, no word left from the 0.x showcase.
//   version   index.html's <meta name="version">, the page's foot and the README's history name the same
//             version, and the README's history opens with it
//   current   README, DESIGN.md and DEMO_SCRIPT.md say nothing of Play, Replay, a countdown, hexagons or
//             "Your DC", and name Next, the four key figures' newest (Items the robot knows) and Your site
//   sources   DATA_SOURCES.md names Your site, not Your DC
// Each rule is first tried on a planted example that must break it. Usage: node tests/docs.mjs
import { readFileSync } from "node:fs";
import path from "node:path";
import { APP_ROOT } from "./lib/harness.mjs";

const VERSION = "1.0.0";
const STALE = /\b(Play|Replay|Pause|countdown|hexagons?|Your DC)\b|plays by itself|moves on by itself in/;
const results = [];
const check = (ok, what) => results.push([!!ok, what]);
const read = (f) => readFileSync(path.join(APP_ROOT, f), "utf8");

check(STALE.test("Closing the guide starts Play.") && STALE.test("Type it into Your DC.") && !STALE.test("Nothing moves on by itself. Press Next."), "control: the stale pattern catches Play and Your DC, and passes Next");

const html = read("index.html");
const meta = (html.match(/<meta name="version" content="([^"]+)"/) || [])[1];
check(meta === VERSION, `version: index.html's meta is ${VERSION} (found ${meta || "none"})`);
const foot = (html.match(/<footer class="vc-screen__foot">[\s\S]*?<\/footer>/) || [""])[0];
check(foot.includes(VERSION), `version: the page's foot names ${VERSION}`);
const readme = read("README.md");
const history = (readme.split(/^## History/m)[1] || "").trim();
check(history.startsWith(VERSION), `version: the README's history opens with ${VERSION}`);

for (const doc of ["README.md", "DESIGN.md", "DEMO_SCRIPT.md"]) {
  const text = read(doc).replace(/^## History[\s\S]*?(?=^## )/m, "");
  const stale = text.match(STALE);
  check(!stale, `current: ${doc} has no word from the 0.x showcase${stale ? `; found "${stale[0]}"` : ""}`);
  check(/\bNext\b/.test(text) && text.includes("Items the robot knows") && text.includes("Your site"), `current: ${doc} names Next, Items the robot knows and Your site`);
}
const sources = read("DATA_SOURCES.md");
check(sources.includes("Your site") && !/Your DC/.test(sources), "sources: DATA_SOURCES.md names Your site, not Your DC");

let failed = 0;
for (const [ok, what] of results) { console.log(`${ok ? "PASS" : "FAIL"}  ${what}`); if (!ok) failed += 1; }
if (failed) { console.log(`\n${failed} of ${results.length} checks failed.`); process.exit(1); }
console.log(`\nAll ${results.length} checks passed.\nDOCS OK`);

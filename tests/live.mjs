// Checks, after a merge, that GitHub Pages serves the version given. Usage: node tests/live.mjs 1.0.0
// First it fetches the live page and checks its <meta name="version">, its stylesheet from vici/dist,
// the layers icon and the favicon. Where that host can't be reached (a sandbox whose proxy blocks
// github.io), it checks through the GitHub API instead, with the gh command line: the github-pages
// deployment of main's head commit succeeded at the live address, and that commit's index.html and
// favicon.svg carry the same four things. It says which way it checked.
import { execFileSync } from "node:child_process";

const REPO = "VictorPflueger/physicalAI-repacking";
const LIVE = "https://victorpflueger.github.io/physicalAI-repacking/";
const want = process.argv[2];
if (!want) { console.log("FAIL  give the version to expect, e.g. node tests/live.mjs 1.0.0"); process.exit(1); }
const results = [];
const check = (ok, what) => results.push([!!ok, what]);
const pageChecks = (html, favicon, where) => {
  const version = (html.match(/<meta name="version" content="([^"]+)"/) || [])[1];
  check(version === want, `${where}: the page is version ${want} (found ${version || "none"})`);
  check(/vici\/dist\/vici(\.min)?\.css/.test(html), `${where}: the page loads Vici 2.0 from vici/dist`);
  check(/vc-icon--layers/.test(html), `${where}: the page carries the layers icon`);
  check(/M12 3 L21 8 L12 13 L3 8 Z/.test(favicon), `${where}: the favicon is the 2.0 layers mark`);
};

const get = async (url) => { try { const r = await fetch(url, { cache: "no-store" }); return r.ok ? await r.text() : null; } catch { return null; } };
const html = await get(`${LIVE}?v=${Date.now()}`);
if (html !== null) {
  pageChecks(html, (await get(`${LIVE}favicon.svg?v=${Date.now()}`)) || "", "live page");
} else {
  console.log(`NOTE  ${LIVE} can't be reached from here; checking the Pages deployment through the GitHub API`);
  const api = (p) => JSON.parse(execFileSync("gh", ["api", p], { encoding: "utf8" }));
  const raw = (file, sha) => Buffer.from(api(`repos/${REPO}/contents/${file}?ref=${sha}`).content, "base64").toString("utf8");
  const head = api(`repos/${REPO}/commits/main`).sha;
  const deployment = api(`repos/${REPO}/deployments?environment=github-pages&per_page=10`).find((d) => d.sha === head);
  check(!!deployment, `deployment: GitHub Pages deployed main's head ${head.slice(0, 7)}`);
  const status = deployment ? api(`repos/${REPO}/deployments/${deployment.id}/statuses`)[0] : null;
  check(status?.state === "success" && status.environment_url === LIVE, `deployment: it succeeded at ${LIVE} (${status?.state || "no status"})`);
  pageChecks(raw("index.html", head), raw("favicon.svg", head), `deployed commit ${head.slice(0, 7)}`);
}

for (const [ok, what] of results) console.log(`${ok ? "PASS" : "FAIL"}  ${what}`);
const failed = results.filter(([ok]) => !ok).length;
if (failed) { console.log(`\n${failed} of ${results.length} checks failed.`); process.exit(1); }
console.log(`\nAll ${results.length} checks passed.\nLIVE OK`);

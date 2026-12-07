// Vici 2.0's form rule (DESIGN.md, Shapes; Vici's scripts/check-shape.mjs): square corners and flat grounds.
// Vici 1.x drew circles as hexagons, and this suite checked that rule until 0.7.0; 2.0 draws every box
// square, so the same suite now checks the square rule, in three parts:
//   1. the app's own stylesheets, with Vici's own shapeProblems(): no rounded corner, round or polygon
//      clip, hexagon geometry, gradient that blends or glow, outside the radio dot, the switch thumb and
//      the spinner, which Vici alone draws;
//   2. the app's HTML, JavaScript and SVG files: no style attribute or <style> that rounds, no circle,
//      ellipse or pill in SVG (Vici's htmlShapeProblems() and svgShapeProblems()), and no code that sets
//      a radius or draws a round shape;
//   3. the rendered page at the main states of the night, in both themes: no element (or ::before and
//      ::after) with a rounded corner, no round or polygon clip, no radial gradient, and no circle,
//      ellipse, pill or arc in SVG, outside Vici's spinner.
// Each part first proves on planted examples that it catches every kind. vici/ is Vici's own (Vici
// checks it); tests/ and tools/ are not part of the app.
// Usage: node tests/shape.mjs [--require-vici]        (all three parts)
//        node tests/shape.mjs files                    (parts 1 and 2 only, no browser)
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { APP_ROOT, ONLY, launchBrowser, serveStatic, NETWORK_NOISE, viciDir } from "./lib/harness.mjs";

const NAME = "Repack Pilot";
const dir = viciDir();
if (!dir) {
  const required = process.argv.includes("--require-vici");
  console.log(`${required ? "FAIL" : "SKIP"}  no ViciDesign checkout next to this repository (../ViciDesign) or in VICI_DIR, for Vici's shapeProblems()`);
  process.exit(required ? 1 : 0);
}
const { shapeProblems, htmlShapeProblems, svgShapeProblems } = await import(pathToFileURL(path.join(dir, "scripts/lib/shape.mjs")).href);
const radius = JSON.parse(readFileSync(path.join(APP_ROOT, "vici/dist/tokens.json"), "utf8")).radius || {};

/** The states to look at: the guide's first and last chapters, the five steps, the decision, the night running. */
async function tour(page, visit) {
  await page.waitForFunction(() => document.documentElement.dataset.boot === "ready", null, { timeout: 15000 });
  await visit("guide, chapter 1");
  await page.click(".vc-guide__rail .vc-step__button >> nth=-1");
  await visit("guide, the talk track");
  await page.keyboard.press("Escape");
  for (const id of ["plan", "learns", "asks", "result", "your-dc"]) {
    await page.waitForFunction(() => !window.repackPilot.run.raf, null, { timeout: 10000 });
    await visit(id);
    if (id === "asks") { await page.click("#confirm"); await visit("asks, confirmed"); }
    if (id === "learns") { await page.click("#next"); await visit("the night running", { settle: 900 }); continue; }
    if (id !== "your-dc") await page.click("#next");
  }
}

const SKIP_DIRS = new Set(["vici", "vendor", "tests", "tools", "node_modules", ".git", ".github", "history"]);
const KINDS = { ".css": "css", ".html": "html", ".svg": "svg", ".js": "js", ".mjs": "js" };

// ---------------------------------------------------------------------- 1 and 2. the app's files
/** Code that rounds or draws round: a radius set from a script, a round SVG element made, a canvas arc. */
function codeProblems(text) {
  const hits = [];
  for (const m of text.matchAll(/borderRadius\s*=\s*["'`]([^"'`]+)["'`]|setProperty\(\s*["'`]border-(?:[a-z]+-)*radius["'`]\s*,\s*["'`]([^"'`]+)["'`]/g)) {
    const v = (m[1] || m[2]).trim();
    if (parseFloat(v) !== 0) hits.push(`a radius set from code: ${v}`);
  }
  for (const m of text.matchAll(/createElement(?:NS)?\(\s*(?:[^,()]+,\s*)?["'`](circle|ellipse)["'`]/g)) hits.push(m[0]);
  for (const m of text.matchAll(/\b(?!createElement)[A-Za-z_$][\w$]*\(\s*["'`](circle|ellipse)["'`]/g)) hits.push(m[0]);
  for (const m of text.matchAll(/\.(arc|arcTo|ellipse)\s*\(/g)) hits.push(`canvas ${m[0]}`);
  return hits;
}
function scan(name, text, kind) {
  if (kind === "css") return shapeProblems(text, { file: name, radius });
  if (kind === "html") return htmlShapeProblems(text, { file: name, radius });
  if (kind === "svg") return svgShapeProblems(text, { file: name });
  return [...svgShapeProblems(text, { file: name }), ...codeProblems(text).map((h) => `${name}: ${h}`)];
}
const FIXTURES = [
  [".a { border-radius: 4px; }", "css"],
  [".a { border-radius: 50%; }", "css"],
  [".a { border-top-left-radius: 2px; }", "css"],
  [".a { clip-path: circle(40%); }", "css"],
  [".a { clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%); }", "css"],
  [".a { background: radial-gradient(circle, #fff, transparent 70%); }", "css"],
  [".a { box-shadow: 0 0 12px var(--vc-accent); }", "css"],
  ['<span style="border-radius: 999px">pill</span>', "html"],
  ['<svg><circle cx="5" cy="5" r="4"/></svg>', "svg"],
  ['<svg><rect width="20" height="10" rx="5"/></svg>', "svg"],
  ['const c = document.createElementNS(SVG, "circle");', "js"],
  ["ctx.beginPath(); ctx.arc(10, 10, 5, 0, Math.PI * 2);", "js"],
  ["el.style.borderRadius = \"6px\";", "js"]
];
const CLEAN = [
  [".a { border-radius: 0; background: linear-gradient(to right, var(--vc-text) 50%, transparent 50%); }", "css"],
  ['<svg viewBox="0 0 120 120"><path d="M0 0H120V120H0Z"/><path d="M12 3 L21 8 L12 13 Z"/></svg>', "svg"],
  ["el.style.setProperty(\"--value\", \"36.4\"); const label = 'Ascending order';", "js"]
];

function appFiles(d = APP_ROOT) {
  const out = [];
  for (const e of readdirSync(d, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) out.push(...appFiles(path.join(d, e.name))); continue; }
    if (KINDS[path.extname(e.name)] && e.name !== "world.js") out.push(path.join(d, e.name));
  }
  return out;
}

const failures = [];
const report = [];
{
  const missed = FIXTURES.filter(([text, kind]) => !scan("fixture", text, kind).length).map(([text]) => text);
  const flagged = CLEAN.filter(([text, kind]) => scan("clean", text, kind).length).map(([text, kind]) => `${text} → ${scan("clean", text, kind).join("; ")}`);
  for (const m of missed) failures.push(`self-test: the file scan missed a planted example: ${m}`);
  for (const f of flagged) failures.push(`self-test: the file scan flagged a legitimate rule: ${f}`);
  const files = appFiles();
  let found = 0;
  for (const f of files) {
    const rel = path.relative(APP_ROOT, f).split(path.sep).join("/");
    for (const hit of scan(rel, readFileSync(f, "utf8"), KINDS[path.extname(f)])) { failures.push(hit); found += 1; }
  }
  report.push(`${missed.length || flagged.length ? "FAIL" : "PASS"}  files: the scan caught ${FIXTURES.length - missed.length}/${FIXTURES.length} planted examples and passed ${CLEAN.length - flagged.length}/${CLEAN.length} clean ones; ${files.length} of ${NAME}'s files: ${found ? `${found} problem(s)` : "every box square, every ground flat"}`);
}

// ---------------------------------------------------------------------- 3. the rendered page
/** Runs in the page: every rounded corner, round or polygon clip, radial gradient and round SVG shape. */
function roundInPage() {
  const out = [];
  const allowed = (el) => !!el.closest?.(".vc-spinner, .vc-radio, .vc-switch, .vc-ring__cells");
  const name = (el) => {
    const id = el.id ? `#${el.id}` : "";
    const c = (el.getAttribute("class") || "").trim();
    return `${el.tagName.toLowerCase()}${id}${c ? `.${c.split(/\s+/).slice(0, 3).join(".")}` : ""}`;
  };
  const CORNERS = ["border-top-left-radius", "border-top-right-radius", "border-bottom-right-radius", "border-bottom-left-radius"];
  const look = (el, pseudo) => {
    if (allowed(el)) return;
    const cs = getComputedStyle(el, pseudo);
    if (cs.display === "none") return;
    if (pseudo && (cs.content === "none" || cs.content === "normal")) return;
    const what = `${name(el)}${pseudo || ""}`;
    for (const c of CORNERS) { const v = cs.getPropertyValue(c).trim(); if (v && v.split(/\s+/).some((x) => parseFloat(x) > 0)) { out.push(`${what}: corner radius ${v}`); break; } }
    const clip = cs.clipPath || "";
    if (/\b(circle|ellipse|polygon)\(/.test(clip)) out.push(`${what}: clip-path ${clip.slice(0, 40)}`);
    for (const prop of ["background-image", "mask-image", "-webkit-mask-image"]) if (/radial-gradient\(/.test(cs.getPropertyValue(prop) || "")) out.push(`${what}: ${prop} with a radial gradient`);
  };
  for (const el of document.querySelectorAll("*")) { look(el, null); if (el instanceof HTMLElement) { look(el, "::before"); look(el, "::after"); } }
  for (const el of document.querySelectorAll("circle, ellipse")) if (!allowed(el)) out.push(`<${el.tagName.toLowerCase()}> in ${name(el.ownerSVGElement || el)}`);
  for (const el of document.querySelectorAll("rect")) {
    const rx = parseFloat(el.getAttribute("rx") || el.getAttribute("ry") || "0");
    if (rx > 0 && !allowed(el)) out.push(`<rect rx="${rx}"> in ${name(el.ownerSVGElement || el)}`);
  }
  for (const el of document.querySelectorAll("path")) if (/[Aa]/.test(el.getAttribute("d") || "") && !allowed(el)) out.push(`<path> with an arc in ${name(el.ownerSVGElement || el)}`);
  return [...new Set(out)];
}
const PLANTED_PAGE = `<!doctype html><html><head><style>
  .round { width: 40px; height: 40px; border-radius: 50%; background: #333; }
  .soft { width: 120px; height: 24px; border-radius: 3px; background: #333; }
  .ring::after { content: ""; display: block; width: 30px; height: 30px; border-radius: 999px; border: 2px solid #333; }
  .hex { width: 40px; height: 40px; clip-path: polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%); background: #333; }
  .dots { width: 80px; height: 40px; background-image: radial-gradient(circle at 1px 1px, #333 1px, transparent 1.4px); }
  .square { width: 80px; height: 40px; background: #ccc; }
  .vc-spinner { width: 20px; height: 20px; border-radius: 50%; border: 2px solid #333; }
</style></head><body>
  <div class="round"></div><div class="soft"></div><div class="ring"></div><div class="hex"></div><div class="dots"></div><div class="square"></div><span class="vc-spinner"></span>
  <svg width="200" height="60"><circle cx="10" cy="10" r="8"/><rect x="60" y="0" width="40" height="20" rx="3"/><path d="M110 20 A10 10 0 0 1 130 20"/></svg>
</body></html>`;
const PLANTED_KINDS = [".round", ".soft", ".ring::after", ".hex", ".dots", "<circle>", "<rect rx", "<path> with an arc"];

if (!ONLY.includes("files")) {
  const browser = await launchBrowser();
  try {
    {
      const page = await browser.newPage();
      await page.setContent(PLANTED_PAGE);
      const found = await page.evaluate(roundInPage);
      const missed = PLANTED_KINDS.filter((k) => !found.some((f) => f.includes(k)));
      const wrong = found.filter((f) => f.includes(".square") || f.includes("spinner"));
      for (const m of missed) failures.push(`self-test: the page check missed a planted example: ${m}`);
      for (const w of wrong) failures.push(`self-test: the page check flagged a square box or Vici's spinner: ${w}`);
      report.push(`${missed.length || wrong.length ? "FAIL" : "PASS"}  page check: caught ${PLANTED_KINDS.length - missed.length}/${PLANTED_KINDS.length} planted examples, passed the square box and Vici's spinner`);
      await page.close();
    }
    const server = await serveStatic(APP_ROOT, 8790 + Math.floor(Math.random() * 300));
    try {
      for (const theme of ["light", "dark"]) {
        const context = await browser.newContext({ viewport: { width: 1600, height: 900 }, colorScheme: theme });
        await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort("blockedbyclient"));
        await context.addInitScript((t) => { try { localStorage.setItem("vc-theme", t); } catch { /* blocked storage */ } }, theme);
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", (e) => errors.push(String(e.message || e)));
        page.on("console", (m) => { if (m.type() === "error" && !NETWORK_NOISE.test(m.text())) errors.push(m.text()); });
        const states = [];
        const visit = async (state, { settle = 250 } = {}) => {
          await page.waitForTimeout(settle);
          const found = await page.evaluate(roundInPage);
          for (const f of found) failures.push(`${theme}, ${state}: ${f}`);
          states.push(`${state}${found.length ? ` (${found.length})` : ""}`);
        };
        try {
          await page.goto(server.base);
          await tour(page, visit);
        } catch (e) {
          failures.push(`${theme}: the tour stopped: ${String(e.message || e).split("\n")[0]}`);
        }
        for (const e of errors) failures.push(`${theme}: page error: ${e}`);
        report.push(`${failures.some((f) => f.startsWith(`${theme},`) || f.startsWith(`${theme}:`)) ? "FAIL" : "PASS"}  rendered, ${theme} theme: ${states.join("; ")}`);
        await context.close();
      }
    } finally {
      await server.close();
    }
  } finally {
    await browser.close();
  }
}

console.log(report.join("\n"));
if (failures.length) {
  console.error(`\n${failures.map((f) => `✗ ${f}`).join("\n")}\n\n${failures.length} problem(s). Vici 2.0 draws every box square on a flat ground; take the shape from Vici's classes.`);
  process.exit(1);
}
console.log(`\nEvery box in ${NAME} is square and every ground flat.\nSHAPE OK`);

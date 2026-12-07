# Tests (for developers)

The showcase needs no Node.js, npm or build step. These suites check it; GitHub Actions runs all of them on every push and pull request (`.github/workflows/tests.yml`).

| Suite | Command | Checks |
|---|---|---|
| figures | `node tests/figures.mjs` | Every value figure recomputed from the engine's formulas; tonight's units, hours and euros recomputed from the unit log; detection to decision measured from the night's events; the five steps at their moments with those figures, each claim holding its figure and each ask in 75 characters; the talk track and the docs naming the four key figures; every figure written into `index.html` and the guide equal to the computed one |
| files | `node tests/files.mjs` | Every file the page loads exists; every module import resolves and every module is used; the suites and the workflow name real files; `data/world.js` is what `tools/build_world.mjs` writes; `vici/` holds exactly the files its README lists, byte for byte as in ViciDesign's `dist/` and `assets/` at the pinned commit; no stand-in for what Vici ships |
| lean | `node tests/lean.mjs` | At most 12 modules, 2,200 lines of JavaScript and 1,100 of CSS; no network, key or model code; a policy that connects nowhere; README and demo script within their word counts |
| vici | `node tests/vici.mjs` | Vici 2.0's own checks on the page and every sentence the steps write: guide, byline, writing, exhibits, panels, counts, short forms, no auto-advance, no 1.x names; four key figures; the layers icon in favicon, band and loading screen |
| docs | `node tests/docs.mjs` | One version in the page's meta, its foot and the README's history; no word from the 0.x showcase in the docs |
| showcase | `node tests/showcase.mjs` | In Chromium: boot without errors or outside requests; the five steps by Next, click, key and address, a step not yet reached disabled; every step left alone for 30 seconds and nothing changing (`idle`); the four key figures with the night's values; the decision bar at 23:10, Next blocked until you answer, the answer logged and Items the robot knows moving, Undo; Your site against the engine; nothing stored; the layout at 1920 × 1080, 1366 × 768, 1280 × 720 and 375 px in both themes. Name a case to run only it: `node tests/showcase.mjs idle` |
| guide | `node tests/guide-behaviour.mjs` | The guide's behaviour over http; every chapter fits 1280 × 720 and 1366 × 768 without scrolling |
| guiderender | `node tests/guide-render.mjs` | Vici's own `scripts/check-guide-render.mjs` on the served page, ending in `GUIDE BEHAVIOUR OK` |
| contrast | `node tests/contrast.mjs` | WCAG 2.2 AA for every visible text in ten states, light and dark, at two sizes |
| shape | `node tests/shape.mjs` | Vici's square-and-flat rule in the app's files and the rendered page, both themes |

`node tests/live.mjs 1.0.0` checks, after a merge, that GitHub Pages serves that version.

`node tests/run-all.mjs` runs them in that order and ends with `ALL SUITES PASSED`. Name suites to run only those: `node tests/run-all.mjs figures vici`.

## Setup

The browser suites need Playwright with Chromium:

```
npm install -g playwright@1.56.0
npx playwright install chromium
NODE_PATH="$(npm root -g)" node tests/run-all.mjs
```

On Windows PowerShell: `$env:NODE_PATH = (npm root -g); node tests/run-all.mjs`.

The `files`, `vici` and `guiderender` suites use a checkout of ViciDesign next to this repository (`../ViciDesign`, or the folder in `VICI_DIR`). Without one they say so and pass; with `--require-vici`, as on GitHub Actions, they fail instead.

Options: `CHROME_PATH` uses another Chrome or Chromium; `RP_TEST_OUT` sets the folder for screenshots (default: the system's temp folder, `repack-pilot-tests/`). The suites serve the page on 127.0.0.1, ports 8865 to 8871 and one between 8790 and 9089 (any free port when one is taken), and block every other host.

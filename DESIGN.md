# Repack Pilot: design

How the showcase looks and why. The look is **Vici 2.0**, Victor Pflüger's design system. `vici/` holds its `dist/` and `assets/` unchanged from one pinned commit (`vici/README.md`). Vici decides colours, type, components, icons and shapes; this file says what they mean here.

## The brief

- **One screen, one story.** A customer sees what the cell does, how its world model works and what it is worth in five minutes, on a 1080p projector in a lit room or a shared laptop screen.
- **The presenter drives; nothing moves on by itself.** The page waits on every step until Next is pressed. Next lets the night run on to the next step's moment in a few seconds and stops there, at once under reduced motion. A click on a step, a key or a link shows a step at once. A step not yet reached is disabled in the band, and Next can't pass 23:10 until the entry is confirmed or rejected. `tests/showcase.mjs idle` leaves every step alone for 30 seconds and checks nothing changed.
- **Four key figures, top right,** each marked `data-vc-kpi` and explained in a row of its own in the guide's *How it works*: labour per 1,000 units (the saving), detection to decision (how fast the cell acts when a reading disagrees with its model), store orders on time (the service) and items the robot knows (the world model, which your answer at 23:10 moves from 24 to 25). Items the robot knows is new in 1.0.0, so that the decision moves a key figure, as Vici asks.
- **Honest.** The cell is simulated, the retailer fictional, the agent's words a scripted replay; the figures are the engine's. SIMULATION in the band, its tooltip, the subtitle, the guide and the foot say so.

## Layout

Vici's exhibit page, `vc-screen`:

| Part | What it holds |
|---|---|
| Band | The layers icon and name, SIMULATION, the five steps on Vici's stepper, *How it works* and the theme switch |
| Head | The step's claim (`vc-claim`) with its figure under the highlighter, a subtitle, and the four key figures |
| Left panel, *The robot cell* | Exhibit 1.1, one item's way through five named stations (camera, world model, robot, scale, person); Exhibit 1.2, tonight's pallet, one tile per item |
| Right panel, *What the agent does* | The step's two sentences, its one exhibit (the labour comparison at 06:00), Your site, the agent's scripted words in Vici's AI callout, your answer and the decision log |
| Decision bar | `vc-turn`: in words what to decide or what comes next, with its one primary action, Back, and Undo once you have answered |
| Foot | The byline and what is simulated, with the version |

Exhibits are numbered by step and order (`Exhibit 2.1`), each with one point and a source line. The pallet has six columns, so the 18 items for the robot fill three rows and the 6 for people the fourth; the unknown item's place is kept from the start, so nothing moves at 23:10.

## Colour

Flat grounds, square corners. Colour marks an exhibit's one point and nothing else:

| Colour | Means |
|---|---|
| Info | What the world model learns: the jar's weight, and the barcode once you confirm it |
| Warning | What the model doesn't know: the unknown barcode, until you confirm it |
| Merlot | The highlighter on the claim's figure and the bar's primary action |
| Ink | Everything else |

A colour never carries meaning alone: every state has its words, the legend names the marks, and under forced colours the point keeps a double border.

## Rules followed

- **The guide** is Vici's How it works standard: *How the showcase works*, chapters *What it does*, *How it works* (a row for each key figure), *What is real* and *Show it in five minutes*, a timed script. It opens in every new tab; closing it puts focus on Next. `tests/guide-render.mjs` runs Vici's own guide test.
- **The byline** is Vici's, at the end of the page: "Built by", the name and LinkedIn as one link, the globe for the website, both `rel="author"`, opening a new tab so a running demo is never lost.
- **The decision bar** asks in 75 characters at most. At 23:10 Confirm entry carries `vc-attention` and Reject is the secondary choice; the answer goes into the decision log and Undo takes it back. After six seconds without a key or a click, Next draws the eye the same way, and moves nothing.
- **Square and flat.** The app draws nothing round and no gradient (`tests/shape.mjs`, Vici's own shape rules).
- **Writing.** British English, sentence case, no eyebrows, no em dashes, no short forms a visitor must decode, a no-break space between a number and its unit, Vici's list of stock words left out (`tests/vici.mjs`).
- **Sizes.** Full at 1920 × 1080; at 1366 × 768 and 1280 × 720 the stepper drops its hints and the figures' notes tighten, so everything stays in view; below 1000 px the panels stack and the decision bar stays at the foot of the screen, and at 375 px the page is one column with 44 px step buttons. `tests/showcase.mjs layout` checks these sizes in both themes.
- **Motion.** One moving thing: the night running on after Next, the stations changing at most every 0.65 s so a name can be read. Under reduced motion the step shows at once.

## Deviations from Vici

- Vici spaces the items of a prose list (`li + li`). The stations, the tiles and the legend are lists laid out as grids, so they set that margin back to zero.
- The stations draw their own small icons (`station-icon`) beside their names instead of Vici's hex cells, which 2.0 no longer has.

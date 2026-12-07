# Repack Pilot

A five-minute customer showcase of Physical AI in a grocery distribution centre. You watch one night shift: a robot cell that works from a model of every item repacks 3,000 units for 12 stores, learns that a jam jar weighs 400 g, hands a barcode it has never seen to a person, and cuts labour per 1,000 units from €89.50 by hand to €32.49 with the cell.

**Live:** https://victorpflueger.github.io/physicalAI-repacking/

It is a static page: no backend, no build step, no request to any other site. The robot cell, the retailer and its stores are simulated and fictional; the arithmetic and its sourced inputs are real.

## The page

A Vici 2.0 exhibit: the band with SIMULATION and the five steps, the step's claim with its figure, four key figures, numbered exhibits with their sources, the decision bar with its one primary action, and the byline.

## The four key figures

| Figure | What it shows | Tonight |
|---|---|---|
| Labour per 1,000 units | Labour cost of repacking, with the cell and by hand | €32.49 with the cell, €89.50 by hand, −64 % |
| Detection → decision | How fast the cell acts when a reading disagrees with its model | < 1 s, both catches |
| Store orders on time | Orders ready before their truck leaves | 12 of 12 |
| Items the robot knows | Items whose weight, size and grip are in its world model | 24, then 25 once you confirm the new barcode |

## The talk track

Vici's guide, *How the showcase works*, opens in every new tab and ends in this talk track, a minute a step.

| Step | What the room sees | What you say |
|---|---|---|
| 22:00 The plan | The four figures; 2,100 units for the robot, 900 for people | "What the cell saves, how fast it reacts, whether trucks leave on time, what the robot knows." |
| 22:17 It learns | The scale weighs the apricot jam jar at 400 g, the master data say 200 g | "The model learns it in under a second." |
| 23:10 It asks | A barcode the model doesn't know: its 6 units go to a person. The decision bar asks you to confirm the agent's entry | "Confirmed, the robot knows 25 items." |
| 06:00 The result | 12 of 12 store orders on time, 2.74 h of labour against 7.52 h by hand | "With 64 % less labour." |
| Your site | The customer's yearly volume, labour cost and picking rate, priced by the engine | "The next step is a pilot cell in shadow mode." |

`DEMO_SCRIPT.md` has the timings, the pre-flight and the questions you will get.

**Moving through it.** Nothing moves on by itself. Next lets the night run on to the next step's moment and stops there; at 23:10 it waits for your answer, which Undo takes back. A click on a step, 1 to 5, the arrows or a clicker show a step at once; Home starts again.

**Links.** The address holds the step: `?step=plan`, `learns`, `asks`, `result` or `your-dc` (Your site). Add `&guide=0` to keep the guide closed, or open `?guide=present` to start at the talk track.

## What is real

| | |
|---|---|
| Simulated | The robot cell, its camera and scale, the warehouse system, the retailer Ruhrkorb and its 12 stores in real Ruhr towns |
| Scripted | The agent's words: a scripted replay of the agent's run |
| Sourced | 400 picks an hour by hand (Fraunhofer Institute for Material Flow and Logistics) and €35.80 an hour of labour (Eurostat, Germany, 2025) |
| Assumed | The robot may take 70 % of units, succeeds on 91 % of grasps and tries 500 an hour |

The yearly figure is gross, before cell costs; the break-even says what a cell may cost an hour and still pay. `DATA_SOURCES.md` lists every source.

## How it works

```
data/world.js      the synthetic world: stores, truck times, 24 items, tonight's 3,000 units
js/nightsim.js     simulates the night unit by unit, seeded: camera, world model, grasp, scale, people
js/engine.js       prices the work: hours and euros per 1,000 units, a year, the break-even
js/story.js        the five steps, their claims and every sentence the page says
js/timeline.js     the night at any moment, for jumping and for running on to a step
js/view.js         draws the figures, the exhibits, the story, the decision bar, the log and Your site
js/main.js         starts it, runs the night on Next, follows clicks, keys and the address
```

The night is the same in every browser to the millisecond. `tests/figures.mjs` recomputes the figures from the formulas and the unit log and checks every figure written in the page and the guide.

The look is Vici 2.0, Victor's design system: `vici/` holds its `dist/` and `assets/` unchanged from one pinned commit (`vici/README.md`).

## Run it

Browsers don't run the page's modules from a file. Serve the folder instead:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. On Windows: `py -m http.server 8000`.

## Tests

```
NODE_PATH="$(npm root -g)" node tests/run-all.mjs
```

Ten suites: the figures, the files, how lean the app stays, Vici's standards, the docs, the showcase in Chromium (steps, Next, a 30-second idle on every step, the decision, Your site, four window sizes, both themes), the guide's behaviour, Vici's own guide test, contrast, and Vici's square-and-flat rule. GitHub Actions runs them on every push. `tests/README.md` has the setup.

## History

1.0.0 (7 December 2026) rebuilds the showcase on Vici 2.0 as an exhibit: a claim with its figure, a fourth key figure, Items the robot knows, that your answer at 23:10 moves, numbered exhibits with sources, and the decision bar. Play is gone: the page waits on every step until you press Next. The last step is now called Your site.

0.7.0 (23 November 2026) handed the decision at 23:10 to the visitor; 0.6.0 made the one-screen showcase. The lab version, 0.5.0, is in the git history at commit `c319649`.

## Author

Built by Victor Pflüger · [LinkedIn](https://www.linkedin.com/in/victorpflueger) · [Website](https://victorpflueger.github.io/VIP/index.html)

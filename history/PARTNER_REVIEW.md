# Partner review, 1.0.0

Reviewed cold at 1280 × 720, as the partner who presents it tomorrow, along Vici's brief (start/prototypes.html#partner-review). 7 December 2026.

**Verdict: ready.**

**The One Thing.** A robot cell that works from a model of every item repacks a night's 3,000 units, hands what it doesn't know to a person, and cuts labour per 1,000 units from €89.50 by hand to €32.49 (the key figure *Labour per 1,000 units*).

**Does it keep its promise?** Yes. The claim of every step holds the figure the step is about, and the four key figures say what moved: *Items the robot knows* at 23:10 (24 → 25 on your confirmation), *Store orders on time* at 06:00 (0 → 12 of 12). Every figure is the engine's or the night's; each exhibit names its source one line under it.

## Walk, as the dumbest user possible

| Step | What it does | What it is worth | Which key figure moved |
|---|---|---|---|
| 22:00 The plan | Claim: 3,000 units for 12 stores; the stations say what each does | Labour per 1,000 units, before anything runs | none yet; the bar says what comes next |
| 22:17 It learns | The scale weighs 400 g, the model said 200 g | Detection → decision, under a second | Detection → decision's note: 1 caught |
| 23:10 It asks | An unknown barcode, its 6 units to a person; the bar asks you to confirm | Nothing is picked blind | Items the robot knows, 24 → 25 on Confirm |
| 06:00 The result | Every truck on time; the labour bars | −64 % labour | Store orders on time, 12 of 12 |
| Your site | The visitor's volume priced by the engine | Their yearly saving, gross | the claim's figure follows the inputs |

Steps until a key figure first moves: two Next presses. Nothing to cut: each step moves the story.

## Screens nobody demos

- Loading: the boot screen shows the layers icon and the name, then the page; no flash of unstyled content.
- Other theme: dark checked at every step and size, contrast AA in both (`tests/contrast.mjs`).
- Empty and failed live run: there is no live run and no empty state; the agent is a scripted replay, and the page says so in the band, the subtitle, the guide and the foot.
- Phone, 375 px: one column; the decision bar stays at the foot of the screen.

## Timed run

Walked once along the guide's script in a browser, without a live audience. The script gives each step a minute; the page's own waits are the night running on after Next, 3.5 s to 5 s, so the five steps fit five minutes with the talk. A rehearsal with a person presenting is still worth doing before the first customer.

## Cut list

Nothing. Play was cut in this release; the page waits on every step.

## Fix list

Empty. Fixed during this review: the labour bars were squeezed into 85 px of the story panel at 1280 × 720; a number key and a link to 06:00 could pass the open question at 23:10; the run to 06:00 took 3.5 s, not 5; the steps were 15 px wide on a phone; the phone hid the decision below the pallet.

## Keep list

- The byline at the end of the page.
- The talk track: How it works, opening on start, a row for every key figure, five timed steps.
- The four key figures.
- The labour exhibit's hand-versus-cell bars and the decision log.
- The night simulated unit by unit, the same in every browser.

## Known and accepted

At 1280 × 720 the pallet (Exhibit x.2) sits below the fold of the left panel. The step's point is also on the station row above it, and *Items the robot knows* is a button that scrolls to the pallet. At 1920 × 1080 both exhibits are in view.

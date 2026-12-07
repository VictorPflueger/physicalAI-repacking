// The showcase in Chromium, as a presenter or a visitor alone uses it.
//   boot      the page starts without a console error or a request to another site, opens the guide on
//             a first visit and lands on 22:00 with nothing running; Start in the guide puts the focus on
//             the bar's Next
//   steps     each of the five steps by Next, by click on a reached step, by key (1 to 5, arrows,
//             PageDown, PageUp, Home) and by address (?step=): its claim, its clock and the figures equal
//             the night's state then; a step not reached yet is disabled
//   next      Next shows the next step and the night runs on to its moment in a few seconds, saying so
//             in the bar, then stops there; under reduced motion it shows the moment at once
//   idle      nothing moves on by itself: on every step, 30 seconds without input leave the step, its
//             address, its clock and the bar as they were, with no countdown and no Play anywhere
//   kpis      the four key figures (data-vc-kpi) top right beside the claim, with the night's values:
//             detection to decision counts what was caught, store orders on time 12 of 12 at 06:00
//   decide    the decision bar says "Your turn" and holds Confirm entry, marked with vc-attention, as the
//             one primary action and Reject; Next can't pass the open question; the answer is logged,
//             moves Items the robot knows through Vici.figure (24 struck through, 25 marked), shows in
//             the button that made it, and the claim states it; Undo opens the question again; Home
//             clears it; Reject gives its own answer
//   dc        Your site priced by the engine (10,000,000 units as the demo script types them), the claim
//             following it; a refused value says why; Reset appears once something is typed and goes back
//   storage   a full run in a fresh browser leaves only vc-theme and Vici's vc-guide note
//             (storedKeyProblems), and no record id of the data reaches the screen (recordIdProblems);
//             both checks first catch a planted key and a planted id
//   layout    at 1920 × 1080, 1366 × 768 and 1280 × 720, light and dark, in all five steps: the band,
//             the claim with its mark, the key figures top right, the first exhibit and the decision bar
//             in the first view; nothing overflows; targets of 24 px at least, the bar's at 40 px; at
//             375 px the page reflows without sideways scrolling
// Usage: NODE_PATH="$(npm root -g)" node tests/showcase.mjs [case …]
import path from "node:path";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { APP_ROOT, launchBrowser, serveStatic, wanted, outDir, VIEWPORTS, viciDir } from "./lib/harness.mjs";

const E = await import(pathToFileURL(path.join(APP_ROOT, "js/engine.js")).href);
const W = await import(pathToFileURL(path.join(APP_ROOT, "js/worth.js")).href);

const results = [];
const check = (ok, what) => results.push([!!ok, what]);
const out = await outDir("showcase");
const server = await serveStatic(APP_ROOT, 8865);
const browser = await launchBrowser();
const IDS = ["plan", "learns", "asks", "result", "your-dc"];

/** A page on the showcase that records console errors and blocks every other host. */
async function open(query = "", { width = 1920, height = 1080, theme = "light", context, reducedMotion = "no-preference" } = {}) {
  const ctx = context || await browser.newContext({ viewport: { width, height }, colorScheme: theme, reducedMotion });
  if (!context) await ctx.addInitScript((t) => { try { localStorage.setItem("vc-theme", t); } catch { /* blocked */ } }, theme);
  const page = await ctx.newPage();
  const errors = [];
  const outside = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (url.startsWith(server.base) || url.startsWith("data:")) return route.continue();
    outside.push(url);
    return route.abort();
  });
  await page.goto(`${server.base}${query}`);
  await page.waitForFunction(() => document.documentElement.dataset.boot === "ready", null, { timeout: 15000 });
  return { page, ctx, errors, outside };
}
const closeGuide = async (page) => { if (await page.evaluate(() => document.getElementById("guide").open)) { await page.keyboard.press("Escape"); await page.waitForTimeout(150); } };
/** Waits until the night has run on to the step's moment (the bar no longer says it runs). */
const settled = (page) => page.waitForFunction(() => !window.repackPilot.run.raf, null, { timeout: 10000 });
const view = (page) => page.evaluate(() => {
  const rp = window.repackPilot;
  const step = rp.steps[rp.state.index];
  const s = rp.stateAt(rp.state.t);
  return {
    id: new URL(location.href).searchParams.get("step"), index: rp.state.index,
    claim: document.getElementById("claim").textContent, mark: document.querySelector("#claim mark")?.textContent, heading: step.heading,
    clock: document.getElementById("clock").textContent, stepClock: step.clock, stateClock: s.clock,
    units: document.getElementById("units-done").textContent, repacked: s.repacked.toLocaleString("en-GB"),
    orders: document.getElementById("orders-ready").textContent, onTime: String(s.onTime),
    caught: document.getElementById("decision-note").textContent,
    current: document.querySelector('#steps [aria-current="step"]')?.closest("li")?.dataset.step,
    disabled: [...document.querySelectorAll("#steps button")].map((b) => b.disabled),
    ask: document.getElementById("turn-ask").textContent,
    bar: document.getElementById("turn").innerText.replace(/\s+/g, " ").trim(),
    actions: [...document.querySelectorAll("#turn-actions button")].map((b) => b.id)
  };
});
const consistent = (v) => v.clock === v.stateClock && v.units === v.repacked && v.orders === v.onTime && v.current === IDS[v.index];
/** What the detection figure says at each step: nothing caught at 22:00, the jar at 22:17, the barcode from 23:10. */
const CAUGHT = { plan: "scale and camera check every unit", learns: "1 caught: a wrong weight", asks: "2 caught: a weight, a barcode", result: "2 caught: a weight, a barcode", "your-dc": "2 caught: a weight, a barcode" };
/** No Play, Pause or Replay, no countdown, no word that says the page plays by itself. */
const walks = (page) => page.evaluate(() => {
  const text = document.body.innerText;
  const buttons = [...document.querySelectorAll("button")].map((b) => b.textContent.trim());
  return [
    ...buttons.filter((t) => /^(play|pause|resume|replay)$/i.test(t)).map((t) => `a "${t}" button`),
    ...(/\bin \d+ ?s\b/.test(text) ? ["a countdown"] : []),
    ...(/\bplaying\b/i.test(text) ? ['"Playing"'] : []),
    ...(document.querySelector(".vc-icon--pause") ? ["a pause icon"] : [])
  ];
});

try {
  // ---- boot ---------------------------------------------------------------------------------------
  if (wanted("boot")) {
    const { page, ctx, errors, outside } = await open();
    check(await page.evaluate(() => document.getElementById("guide").open), "boot: the guide opens by itself on a first visit");
    await page.click(".vc-guide__rail .vc-step__button >> nth=-1");
    await page.click("[data-vc-guide-next]");
    await page.waitForTimeout(200);
    const v = await view(page);
    const focus = await page.evaluate(() => document.activeElement?.id);
    check(v.id === "plan" && v.clock === "22:00" && v.claim === v.heading && consistent(v), `boot: lands on 22:00, the plan ("${v.claim}")`);
    check(focus === "next" && v.actions.join() === "next", `boot: Start in the guide leaves the focus on the bar's Next (${focus})`);
    await page.waitForTimeout(2500);
    const still = await view(page);
    check(still.clock === "22:00" && still.index === 0 && (await page.evaluate(() => !window.repackPilot.run.raf)), "boot: closing the guide starts nothing; the night waits at 22:00");
    check(!(await walks(page)).length, `boot: no Play, Pause, Replay or countdown on the page${(await walks(page)).join(", ")}`);
    await page.screenshot({ path: path.join(out, "boot.png") });
    check(!errors.length, `boot: no console error${errors.length ? `: ${errors.join(" | ")}` : ""}`);
    check(!outside.length, `boot: no request to another site${outside.length ? `: ${outside.join(", ")}` : ""}`);
    await ctx.close();
  }

  // ---- steps by Next, click, key and address ------------------------------------------------------
  if (wanted("steps")) {
    const { page, ctx, errors } = await open("?guide=0", { reducedMotion: "reduce" });
    check(!(await page.evaluate(() => document.getElementById("guide").open)), "steps: ?guide=0 keeps the guide closed");
    const first = await view(page);
    check(first.disabled.join() === "false,true,true,true,true", `steps: on a first visit only the plan is reached; the other steps are disabled (${first.disabled.join()})`);
    for (const id of IDS) {
      const v = await view(page);
      check(v.id === id && v.claim === v.heading && consistent(v), `steps: Next reaches ${id} with its claim, its clock ${v.clock} and the figures at that moment`);
      check(v.caught === CAUGHT[id], `steps: at ${id} detection to decision says "${v.caught}"`);
      if (id === "asks") await page.click("#confirm");
      if (id !== "your-dc") { await page.click("#next"); await settled(page); }
    }
    const end = await page.evaluate(() => ({
      names: [...document.querySelectorAll(".vc-screen__head [data-vc-kpi]")].map((k) => k.dataset.vcKpi),
      labels: [...document.querySelectorAll(".vc-screen__head [data-vc-kpi] .vc-stat__label")].map((l) => l.textContent),
      time: document.querySelector('#kpi-decision [data-fig="decision-time"]').textContent,
      orders: document.getElementById("orders-ready").textContent, of: document.querySelector("#kpi-orders .vc-stat__unit").textContent.trim(),
      note: document.getElementById("orders-note").textContent,
      count: document.querySelector("#exhibit-pallet figcaption")?.textContent.replace(/^Exhibit \d\.\d/, "")
    }));
    const names = ["Labour per 1,000 units", "Detection → decision", "Store orders on time", "Items the robot knows"];
    check(end.names.join("|") === names.join("|") && end.labels.join("|") === names.join("|"), `kpis: the key figures are ${end.names.join(", ")}`);
    check(end.time === "< 1 s" && end.orders === "12" && end.of === "of 12" && end.note === "every truck left on time", `kpis: at 06:00 detection to decision reads ${end.time}, store orders on time ${end.orders} ${end.of} (${end.note})`);
    check(end.count === "Tonight's pallet: 3,000 of 3,000 units repacked", `kpis: the units count sits with the pallet ("${end.count}")`);
    const reached = await view(page);
    check(reached.disabled.every((d) => !d), "steps: every step reached is enabled in the band");
    let clicked = true;
    for (const id of IDS) { await page.click(`#steps [data-step="${id}"] button`); const v = await view(page); if (v.id !== id || !consistent(v)) clicked = false; }
    check(clicked, "steps: a click on a reached step in the band shows it at once");
    await page.click("#claim");
    const keys = [["1", "plan"], ["ArrowRight", "learns"], ["PageDown", "asks"], ["4", "result"], ["ArrowLeft", "asks"], ["5", "your-dc"], ["PageUp", "result"], ["Home", "plan"]];
    let keyed = true;
    for (const [key, id] of keys) { await page.keyboard.press(key); await settled(page); const v = await view(page); if (v.id !== id || !consistent(v)) keyed = false; }
    check(keyed, "steps: keys 1 to 5, the arrows, a clicker's PageDown and PageUp, and Home move between the steps");
    const home = await view(page);
    check(home.disabled.join() === "false,true,true,true,true", "steps: Home starts the night again, the later steps disabled again");
    for (const id of ["asks", "result"]) {
      const p2 = await ctx.newPage();
      await p2.goto(`${server.base}?step=${id}&guide=0`);
      await p2.waitForFunction(() => document.documentElement.dataset.boot === "ready");
      const v = await view(p2);
      check(v.id === id && consistent(v) && v.disabled.slice(0, IDS.indexOf(id) + 1).every((d) => !d), `steps: the address ?step=${id} opens that step, the steps before it reached`);
      await p2.close();
    }
    check(!errors.length, `steps: no console error${errors.length ? `: ${errors.join(" | ")}` : ""}`);
    await ctx.close();
  }

  // ---- Next lets the night run on to the step's moment, then stops --------------------------------
  if (wanted("next")) {
    const { page, ctx, errors } = await open("?guide=0");
    await page.click("#next");
    await page.waitForTimeout(1200);
    const mid = await view(page);
    check(mid.id === "learns" && mid.clock > "22:00" && mid.clock < "22:17" && /^The night runs on to 22:17\.$/.test(mid.ask), `next: Next opens 22:17 and the night runs on towards it, the bar saying so (${mid.clock}, "${mid.ask}")`);
    await settled(page);
    const at = await view(page);
    check(at.id === "learns" && at.clock === "22:17" && consistent(at) && at.ask === (await page.evaluate(() => window.repackPilot.steps[1].ask)), `next: the night stops at 22:17 and the bar names the next step ("${at.bar}")`);
    await ctx.close();
    const rm = await open("?guide=0", { reducedMotion: "reduce" });
    await rm.page.click("#next");
    const now = await view(rm.page);
    check(now.clock === "22:17" && consistent(now) && !(await rm.page.evaluate(() => window.repackPilot.run.raf)), "next: under reduced motion Next shows 22:17 at once");
    check(!errors.length && !rm.errors.length, `next: no console error${[...errors, ...rm.errors].length ? `: ${[...errors, ...rm.errors].join(" | ")}` : ""}`);
    await rm.ctx.close();
  }

  // ---- idle: nothing moves on by itself -----------------------------------------------------------
  if (wanted("idle")) {
    const { page, ctx, errors } = await open("?guide=0");
    const changed = [];
    for (const id of IDS) {
      await settled(page);
      const before = await view(page);
      const url = page.url();
      await page.waitForTimeout(30000);
      const after = await view(page);
      const w = await walks(page);
      if (after.id !== id || before.index !== after.index || page.url() !== url || after.clock !== before.clock || after.ask !== before.ask || w.length) changed.push(`${id}: ${before.id} ${before.clock} "${before.ask}" became ${after.id} ${after.clock} "${after.ask}"${w.length ? `; ${w.join(", ")}` : ""}`);
      check(after.id === id, `idle: ${id} still shows after 30 seconds without input`);
      if (id === "asks") await page.click("#confirm");
      if (id !== "your-dc") await page.click("#next");
    }
    check(!changed.length, `idle: on all five steps, 30 seconds without input change neither the step, its address, its clock nor the bar, and no countdown shows${changed.length ? `: ${changed.join(" | ")}` : ""}`);
    check(!errors.length, `idle: no console error${errors.length ? `: ${errors.join(" | ")}` : ""}`);
    await ctx.close();
  }

  // ---- the decision -------------------------------------------------------------------------------
  if (wanted("decide")) {
    const { page, ctx, errors } = await open("?step=asks&guide=0");
    const said = () => page.evaluate(() => {
      const model = document.querySelector('.station[data-station="model"]');
      const tile = document.querySelector('.tile[data-sku="unknown"]');
      const kpi = document.getElementById("kpi-model");
      return { model: `${model.querySelector(".station-value").textContent} / ${model.querySelector(".station-note").textContent}`, modelTone: model.dataset.tone || "", tile: tile.dataset.tone || "", note: tile.querySelector(".tile-note").textContent,
        point: tile.classList.contains("is-point"), figure: [...kpi.querySelector(".vc-stat__value").childNodes].map((n) => n.textContent.trim()).filter(Boolean).join(" "), was: kpi.querySelector(".vc-stat__was")?.textContent ?? null, marked: !!kpi.querySelector(".vc-stat__value mark"), kpiNote: document.getElementById("model-note").textContent };
    });
    const before = { ...(await view(page)), ...(await said()) };
    check(before.actions.join() === "back,confirm,reject" && before.tile === "unknown" && before.point && before.note === "not in the model" && before.model === "Not in the model / a new entry waits for you", `decide: at 23:10 the bar holds Back, Confirm entry and Reject; station and tile say the barcode isn't in the model, the tile is the exhibit's point (${before.model})`);
    check(before.figure === "24 items" && before.was === null && before.kpiNote === "1 new barcode waits for you", `decide: Items the robot knows reads 24 while the entry waits ("${before.kpiNote}")`);
    const turn = await page.evaluate(() => ({
      region: document.getElementById("turn").getAttribute("aria-label"), title: document.querySelector("#turn .vc-turn__title").textContent,
      ask: document.getElementById("turn-ask").textContent, want: window.repackPilot.steps[2].ask,
      confirm: document.getElementById("confirm").className, reject: document.getElementById("reject").className,
      primaries: [...document.querySelectorAll("#turn-actions .vc-button")].filter((b) => !/vc-button--/.test(b.className)).length
    }));
    check(turn.region === "Your turn" && turn.title === "Your turn" && turn.ask === turn.want && turn.ask.length <= 75, `decide: the bar is the region "Your turn" and asks in ${turn.ask.length} characters what confirming changes`);
    check(/\bvc-attention\b/.test(turn.confirm) && turn.primaries === 1 && /vc-button--secondary/.test(turn.reject), "decide: Confirm entry is the one primary action, marked with vc-attention; Reject is the second choice");
    await page.click("#claim");
    await page.keyboard.press("ArrowRight");
    const blocked = await view(page);
    check(blocked.id === "asks" && blocked.actions.join() === "back,confirm,reject", "decide: the arrow key can't pass the open question");
    // Back a step, then a number key for 06:00: the open question still holds it.
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("4");
    const skipped = await view(page);
    check(skipped.id === "learns", `decide: a number key from an earlier step can't pass the open question (on ${skipped.id})`);
    await page.keyboard.press("3");
    await page.click("#confirm");
    const after = await page.evaluate(() => ({
      outcome: document.getElementById("decision-outcome").textContent, shown: !document.getElementById("decision-outcome").hidden,
      want: window.repackPilot.steps[2].decision.confirm, focus: document.activeElement?.closest("#turn") ? document.activeElement.id : null,
      log: document.getElementById("log").hidden ? null : document.getElementById("log-list").textContent, summary: document.getElementById("log-summary").textContent,
      pressed: document.getElementById("confirm-chosen")?.getAttribute("aria-pressed"), check: !!document.querySelector("#confirm-chosen .vc-button__check"),
      claim: document.getElementById("claim").textContent, claimIf: window.repackPilot.steps[2].claimIf.confirm.join(""), actions: [...document.querySelectorAll("#turn-actions button")].map((b) => b.id)
    }));
    const confirmed = await said();
    check(after.shown && after.outcome === after.want && after.claim === after.claimIf, `decide: Confirm entry decides: the answer shows and the claim states it ("${after.claim}")`);
    check(after.pressed === "true" && after.check && after.actions.join() === "back,next,confirm-chosen,undo", `decide: the decision shows in the button that made it, pressed with its check, beside Next and Undo (${after.actions.join(", ")})`);
    check(after.log === "23:10 You confirmed the agent's entry for the unknown barcode." && after.summary === "Decision log: 1 entry", `decide: the decision log keeps who answered what, and when ("${after.log}")`);
    check(confirmed.tile === "learn" && confirmed.note === "confirmed by you" && confirmed.modelTone === "learn" && confirmed.model === "Now in the model / no weight or grip yet", `decide: confirmed, station and tile say the model learned the barcode (${confirmed.model})`);
    check(confirmed.was === "24" && confirmed.figure === "24 25 items" && confirmed.marked && confirmed.kpiNote === "the barcode added by you, no weight yet", `decide: Items the robot knows moves from 24, struck through, to 25 under the highlighter (${confirmed.figure})`);
    check(after.focus === "next", `decide: focus moves to Next, the bar's action now (${after.focus})`);
    await page.click("#next");
    await settled(page);
    const learned2 = (await said()).model;
    check(learned2 === "Learned 2 / a weight, a barcode", `decide: confirmed, the result says the model learned a weight and a barcode (${learned2})`);
    await page.click('#steps [data-step="asks"] button');
    const kept = await page.evaluate(() => !document.getElementById("decision-outcome").hidden && document.getElementById("confirm-chosen")?.getAttribute("aria-pressed") === "true") && (await said()).tile === "learn";
    check(kept, "decide: the answer stays when the presenter moves on and back, and the question isn't asked again");
    await page.click("#undo");
    const undone = { ...(await view(page)), ...(await said()) };
    const undoneLog = await page.evaluate(() => document.getElementById("log").hidden && document.getElementById("decision-outcome").hidden);
    check(undone.actions.join() === "back,confirm,reject" && undone.tile === "unknown" && undone.figure === "24 items" && undone.was === null && undoneLog && undone.disabled[3] === true, "decide: Undo opens the question again: the log, the answer and the 25 go, and the later steps wait again");
    await page.click("#reject");
    const rejectedText = await page.evaluate(() => document.getElementById("decision-outcome").textContent === window.repackPilot.steps[2].decision.reject && document.getElementById("log-list").textContent === "23:10 You rejected the agent's entry for the unknown barcode.");
    const rejected = await said();
    await page.click("#next");
    await settled(page);
    const learned1 = (await said()).model;
    check(rejectedText && rejected.tile === "unknown" && rejected.note === "rejected by you" && rejected.model === "Not in the model / rejected by you" && rejected.figure === "24 items" && rejected.kpiNote === "the barcode rejected by you" && learned1 === "Learned 1 / a weight, not the barcode", `decide: Reject gives its own answer, and station, tile, figure and result follow it (${rejected.model}; ${learned1})`);
    await page.click("#claim");
    await page.keyboard.press("Home");
    const home = await page.evaluate(() => window.repackPilot.state.decision === null && document.getElementById("log").hidden);
    const reset = { ...(await said()) };
    check(home && reset.figure === "24 items", "decide: Home clears the answer and its log for the next demo");
    const p2 = await ctx.newPage();
    await p2.goto(`${server.base}?step=result&guide=0`);
    await p2.waitForFunction(() => document.documentElement.dataset.boot === "ready");
    const undecided = await p2.evaluate(() => document.querySelector('.station[data-station="model"]').textContent);
    check(/Learned 1.*not yet the barcode/.test(undecided), `decide: unanswered, the result counts the weight only (${undecided.replace(/\s+/g, " ")})`);
    // From a link to 06:00, back at 23:10 the question holds again: Next, the arrow and the band can't pass it.
    await p2.click('#steps [data-step="asks"] button');
    await p2.keyboard.press("ArrowRight");
    const held = await p2.evaluate(() => ({ id: window.repackPilot.state.index, next: !!document.getElementById("next"), result: document.querySelector('#steps [data-step="result"] button').disabled }));
    check(held.id === 2 && !held.next && held.result, `decide: after a link to 06:00, 23:10 asks again before anything passes it (step ${held.id + 1}, band's 06:00 disabled: ${held.result})`);
    check(!errors.length, `decide: no console error${errors.length ? `: ${errors.join(" | ")}` : ""}`);
    await ctx.close();
  }

  // ---- Your site ----------------------------------------------------------------------------------
  if (wanted("dc")) {
    const { page, ctx, errors } = await open("?step=your-dc&guide=0");
    const text = (id) => page.$eval(`#${id}`, (el) => el.textContent);
    const ref = W.worth(E.defaults()).text;
    const resetShown = () => page.evaluate(() => getComputedStyle(document.getElementById("dc-reset")).visibility === "visible");
    const mark = () => page.$eval("#claim mark", (el) => el.textContent);
    check(await text("dc-year") === ref.year && await mark() === ref.year && (await text("dc-detail")).includes(`${ref.cells} cells`) && (await text("dc-break-even")).startsWith(ref.break_even), `Your site: the reference site reads ${ref.year} with ${ref.cells} cells, break-even ${ref.break_even}, the claim with it`);
    check(!(await resetShown()), "Your site: Reset stays hidden while the inputs are the reference site's");
    await page.fill("#dc-units", "10,000,000");
    const ten = W.worth(E.inputs({ N: 10000000 })).text;
    check(await text("dc-year") === ten.year && await mark() === ten.year && (await text("dc-detail")).includes(`${ten.cells} cells`), `Your site: 10,000,000 units give ${ten.year} with ${ten.cells} cells, as the engine computes, and the claim says so`);
    await page.fill("#dc-cost", "42,50");
    await page.fill("#dc-rate", "550");
    const mine = W.worth(E.inputs({ N: 10000000, c: 42.5, r_m: 550 })).text;
    check(await text("dc-year") === mine.year && (await text("dc-per1000")) === `${mine.manual} by hand, ${mine.hybrid} with the cell`, `Your site: €42.50 an hour and 550 picks give ${mine.year}, ${mine.manual} → ${mine.hybrid} per 1,000 units`);
    await page.fill("#dc-units", "lots");
    const refused = await page.evaluate(() => ({ error: !document.getElementById("dc-error").hidden, text: document.getElementById("dc-error").textContent, invalid: document.getElementById("dc-units").getAttribute("aria-invalid") }));
    check(refused.error && refused.invalid === "true" && /type a number from 100,000 to 100,000,000/.test(refused.text), `Your site: a value that isn't a number is refused and the field says why ("${refused.text}")`);
    check(await mark() === mine.year && await text("dc-year") === mine.year && mine.year !== W.worth(E.inputs({ c: 42.5, r_m: 550 })).text.year, `Your site: while a field is refused, the claim keeps the last valid figure (${mine.year}), not the reference volume's`);
    const shownWhenTyped = await resetShown();
    await page.click("#dc-reset");
    const back = await page.evaluate(() => ({ error: document.getElementById("dc-error").hidden, focus: document.activeElement?.id }));
    check(shownWhenTyped && await text("dc-year") === ref.year && await page.inputValue("#dc-units") === "6,000,000" && back.error && !(await resetShown()) && back.focus === "dc-units", "Your site: Reset shows once something is typed, goes back to 6,000,000 units, hides and returns focus to the first field");
    check(!errors.length, `Your site: no console error${errors.length ? `: ${errors.join(" | ")}` : ""}`);
    await ctx.close();
  }

  // ---- nothing is kept, and names, not ids ---------------------------------------------------------
  if (wanted("storage")) {
    const dir = viciDir();
    if (!dir) check(!process.argv.includes("--require-vici"), "storage: (skipped) no ViciDesign checkout for storedKeyProblems and recordIdProblems");
    else {
      const { storedKeyProblems } = await import(pathToFileURL(path.join(dir, "scripts/lib/storage.mjs")).href);
      const { recordIdProblems } = await import(pathToFileURL(path.join(dir, "scripts/lib/ids.mjs")).href);
      const sandbox = { window: {} };
      vm.createContext(sandbox);
      vm.runInContext(readFileSync(path.join(APP_ROOT, "data/world.js"), "utf8"), sandbox);
      const world = sandbox.window.WORLD;
      const ids = new Set();
      const collect = (o) => { if (Array.isArray(o)) o.forEach(collect); else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) { if (/^(id|code|sku|barcode)$/.test(k) && (typeof v === "string" || typeof v === "number")) ids.add(String(v)); else collect(v); } };
      collect(world);
      check(storedKeyProblems({ local: ["vc-theme", "rp.key"], session: [] }, { prefix: "rp" }).length > 0, "control: storedKeyProblems catches a planted key");
      check(recordIdProblems("Vendor S07 picked", ["S07"]).length > 0 && ids.size > 30, `control: recordIdProblems catches a planted id; the data holds ${ids.size} ids`);
      // A fresh browser, no theme set: the whole run by Next, the decision, Your site typed.
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
      const page = await ctx.newPage();
      await page.goto(server.base);
      await page.waitForFunction(() => document.documentElement.dataset.boot === "ready");
      await page.click(".vc-guide__rail .vc-step__button >> nth=-1");
      await page.click("[data-vc-guide-next]");
      await page.click("[data-vc-theme-toggle]");
      const seen = [];
      for (const id of IDS) {
        await settled(page);
        seen.push(...recordIdProblems(await page.evaluate(() => document.body.innerText), ids).map((p) => `${id}: ${p}`));
        if (id === "asks") { await page.click("#confirm"); seen.push(...recordIdProblems(await page.evaluate(() => document.body.innerText), ids).map((p) => `${id}, confirmed: ${p}`)); }
        if (id !== "your-dc") await page.click("#next");
      }
      await page.fill("#dc-units", "9,000,000");
      const keys = await page.evaluate(async () => ({ local: Object.keys(localStorage), session: Object.keys(sessionStorage), databases: (await indexedDB.databases()).map((d) => d.name), caches: await caches.keys(), cookie: document.cookie }));
      const stored = storedKeyProblems(keys, { prefix: "repack" });
      check(!stored.length, `storage: a full run leaves only ${[...keys.local, ...keys.session].join(", ")}${stored.length ? `; ${stored.join("; ")}` : ""}`);
      check(!seen.length, `storage: no record id of the data shows on any step${seen.length ? `: ${seen.slice(0, 5).join(" | ")}` : ""}`);
      await ctx.close();
    }
  }

  // ---- layout -------------------------------------------------------------------------------------
  if (wanted("layout")) {
    for (const [width, height] of VIEWPORTS) {
      for (const theme of ["light", "dark"]) {
        const { page, ctx, errors } = await open("?guide=0", { width, height, theme, reducedMotion: "reduce" });
        const problems = [];
        for (const id of IDS) {
          await page.waitForTimeout(80);
          const p = await page.evaluate((stepId) => {
            const issues = [];
            const vw = innerWidth;
            const vh = innerHeight;
            const r = (el) => el.getBoundingClientRect();
            const inView = (el, box = { left: 0, top: 0, right: vw, bottom: vh }) => { if (!el) return false; const b = r(el); return b.width > 0 && b.height > 0 && b.left >= box.left - 0.5 && b.top >= box.top - 0.5 && b.right <= box.right + 0.5 && b.bottom <= box.bottom + 0.5; };
            if (document.documentElement.scrollWidth > vw) issues.push(`page ${document.documentElement.scrollWidth} px wide`);
            // The first view, as the brief asks: the band, the claim with its figure, the key figures, the first exhibit and the decision bar.
            for (const sel of [".vc-header", ".vc-header .vc-tag", "#steps", "#claim", "#claim mark", ".vc-figures", "#exhibit-flow figcaption", "#exhibit-flow .flow", "#turn", "#turn-actions .vc-button:not(.vc-button--ghost)", ".vc-screen__foot .vc-byline"]) if (!inView(document.querySelector(sel))) issues.push(`${sel} not in view`);
            const kpis = [...document.querySelectorAll(".vc-screen__head [data-vc-kpi]")];
            if (kpis.length !== 4) issues.push(`${kpis.length} key figures`);
            const claim = r(document.getElementById("claim"));
            for (const k of kpis) { const b = r(k); if (b.left < claim.right - 1 || b.left < vw * 0.35 || !inView(k)) issues.push(`key figure ${k.dataset.vcKpi} not top right`); }
            const tops = [...document.querySelectorAll(".station")].map((el) => Math.round(r(el).top));
            if (new Set(tops).size > 1) issues.push(`stations not in line (${tops.join(", ")})`);
            const tiles = [...document.querySelectorAll(".pallet .tile")];
            tiles.forEach((el, i) => { if (i % 6 && Math.abs(r(el).top - r(tiles[i - 1]).top) > 0.5) issues.push(`tile ${el.dataset.sku} out of its row`); });
            if (stepId === "asks") for (const sel of ["#confirm", "#reject"]) if (!inView(document.querySelector(sel))) issues.push(`${sel} not in view`);
            for (const el of document.querySelectorAll(".vc-stat__value, .station-value, .tile-name, .vc-turn__text")) if (el.scrollWidth > el.clientWidth + 1) issues.push(`text cut: ${el.textContent.trim().slice(0, 30)}`);
            for (const el of document.querySelectorAll("button, input, a")) { const b = r(el); if (el.offsetParent && b.height > 0 && Math.min(b.height, b.width) < 24) issues.push(`small target ${el.id || el.className}`); }
            for (const el of document.querySelectorAll("#turn-actions button, .dc-inputs input")) { const b = r(el); if (el.offsetParent && b.height < 39.5) issues.push(`target under 40 px: ${el.id || el.textContent.trim().slice(0, 20)}`); }
            return issues;
          }, id);
          if (p.length) problems.push(`${id}: ${[...new Set(p)].slice(0, 6).join("; ")}`);
          if (width !== 1366) await page.screenshot({ path: path.join(out, `layout-${width}x${height}-${theme}-${id}.png`) });
          if (id === "asks") await page.click("#confirm");
          if (id !== "your-dc") await page.click("#next");
        }
        check(!problems.length, `layout ${width} × ${height} ${theme}: the first view holds the band, the claim, the key figures, the first exhibit and the decision bar on every step${problems.length ? `: ${problems.join(" | ")}` : ""}`);
        check(!errors.length, `layout ${width} × ${height} ${theme}: no console error${errors.length ? `: ${errors.join(" | ")}` : ""}`);
        await ctx.close();
      }
    }
    for (const theme of ["light", "dark"]) {
      const { page, ctx } = await open("?step=your-dc&guide=0", { width: 375, height: 760, theme, reducedMotion: "reduce" });
      const narrow = [];
      for (const id of IDS) {
        await page.click(`#steps [data-step="${id}"] button`);
        const w = await page.evaluate(() => document.documentElement.scrollWidth);
        if (w > 375) narrow.push(`${id}: ${w} px`);
        if (id === "plan" || id === "asks") await page.screenshot({ path: path.join(out, `layout-375-${theme}-${id}.png`), fullPage: true });
        // 23:10 asks again before the band passes it.
        if (id === "asks") await page.click("#confirm");
      }
      check(!narrow.length, `layout 375 px ${theme}: the page reflows without sideways scrolling${narrow.length ? `: ${narrow.join(", ")}` : ""}`);
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}

let failed = 0;
for (const [ok, what] of results) { console.log(`${ok ? "PASS" : "FAIL"}  ${what}`); if (!ok) failed += 1; }
console.log(`(screenshots in ${out})`);
if (failed) { console.log(`\n${failed} of ${results.length} checks failed.`); process.exit(1); }
console.log(`\nAll ${results.length} checks passed.\nSHOWCASE OK`);

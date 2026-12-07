// Starts the showcase: simulates tonight's night, draws it, and shows the five steps. Nothing moves on by
// itself: the page waits on every step, and the decision bar at the foot of the screen says in words what
// comes next or what to decide, with its one primary action. Next shows the next step and lets the night
// run on to its moment in a few seconds, then stops there (at once under reduced motion); a click on a
// step in the band, a number key or a link shows a step at once. At 23:10 the bar asks you to confirm or
// reject the agent's entry for an unknown barcode, and Next can't pass until you have; the answer goes
// into the decision log and moves Items in the world model, and Undo takes it back. Keys: 1 to 5, the
// arrows, a clicker's PageDown and PageUp, and Home, which starts the night again. Links: ?step=asks.

import { buildShowcase, STEP_IDS, stepById, flowOf } from "./story.js";
import { buildTimeline, stateAt } from "./timeline.js";
import { fillFigures, figuresOf, createFlow, liveFlow, createPallet, updateFigures, setModelFigure, renderStory, renderLog, setTurn, setClaim, createYourDc } from "./view.js";

/** How long the night takes to run on to step i's moment after Next: the long stretch to 06:00 gets more. */
const RUN_MS = [0, 3500, 3500, 5000, 0];
/** Between two items the stations change at most this often, so a name can be read. */
const FLOW_EVERY_MS = 650;
/** Where Next is all that is left, it draws the eye after this long without a click or a key. */
const NUDGE_MS = 6000;

const $ = (id) => document.getElementById(id);
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

boot().catch((err) => failBoot(err));

async function boot() {
  if (!window.WORLD) throw new Error("data/world.js did not load. Deploy it next to index.html and reload.");
  if (!window.Vici) throw new Error("vici/dist/vici.js did not load. Deploy the vici folder next to index.html and reload.");
  const show = buildShowcase(window.WORLD);
  const timeline = buildTimeline(show);
  const F = show.facts;
  const steps = show.steps;
  const last = steps.length - 1;
  const ASKS = STEP_IDS.indexOf("asks");
  const names = new Map(timeline.items.map((it) => [it.sku, it.name]));

  fillFigures(figuresOf(F));
  const drawFlow = createFlow($("flow"));
  const drawPallet = createPallet($("pallet"), timeline, F);
  /** What Your site says now: the engine's words for the inputs typed. */
  let site = F.worth.text;

  const ui = {
    stepButtons: [...document.querySelectorAll("#steps .vc-step")].map((li) => ({ li, button: li.querySelector("button"), id: li.dataset.step })),
    announce: $("announce"),
    guide: $("guide")
  };
  /**
   * The night on screen: its step and time, the answer at 23:10 and its log, and the furthest step reached
   * (a step beyond it is disabled). run is the night running on to the step's moment after Next.
   */
  const state = { index: 0, t: 0, decision: null, log: [], reached: 0, drawnT: 0, flowAt: 0, flowRows: null };
  const run = { raf: 0, from: 0, to: 0, start: 0, ms: 0, index: -1 };

  /** 23:10 before the answer: Next can't pass it. */
  const waits = (i = state.index) => i === ASKS && !state.decision;
  /** Whether step i can be shown from where the page stands: no further than one past the furthest step
   * reached, and never past an open question at 23:10 from a step before it (a link to a later step
   * shows that step, but going back to 23:10 asks again). */
  const canShow = (i) => i <= state.reached + (waits() ? 0 : 1) && !(i > ASKS && state.index <= ASKS && !state.decision);
  const covered = () => !!document.querySelector("dialog[open]");
  const running = () => run.raf !== 0;

  // ---- drawing

  /** The stage at time t: the clock, the moving figures, the pallet and the five stations. moment: the
   * step's own moment, with the stations saying what the step is about; otherwise the last unit through. */
  function drawNight(t, { moment }) {
    const s = stateAt(timeline, t);
    state.drawnT = t;
    $("clock").textContent = s.clock;
    updateFigures(s, F);
    const step = steps[state.index];
    const point = !moment ? null : step.id === "learns" ? F.jar.sku : step.id === "asks" ? "unknown" : null;
    drawPallet(s, state.decision, point);
    setModelFigure(F, { seen: s.unknownSeen, decision: state.decision });
    const now = performance.now();
    if (moment) {
      state.flowRows = null;
      drawFlow(flowOf(steps[Math.min(state.index, 3)], state.decision));
    } else if (!state.flowRows || now - state.flowAt >= FLOW_EVERY_MS) {
      state.flowRows = liveFlow(s, timeline, names);
      state.flowAt = now;
      const g = s.grasp;
      drawFlow(state.flowRows, g ? (g.ok ? 2 : 4) : -1);
    }
  }

  function drawSteps() {
    ui.stepButtons.forEach((b, i) => {
      b.li.classList.toggle("vc-step--current", i === state.index);
      b.li.classList.toggle("vc-step--done", i < state.index);
      b.li.dataset.waits = String(waits(i));
      b.button.disabled = i !== state.index && (i > state.reached || !canShow(i));
      if (i === state.index) { b.button.setAttribute("aria-current", "step"); b.li.setAttribute("aria-current", "step"); }
      else { b.button.removeAttribute("aria-current"); b.li.removeAttribute("aria-current"); }
    });
  }

  // ---- the decision bar: what comes next, or what to decide

  function turnFor() {
    const i = state.index;
    const step = steps[i];
    const next = steps[i + 1];
    const back = i > 0 ? [{ id: "back", label: "Back", icon: "chevron-left", kind: "ghost", onClick: () => goTo(i - 1, { how: "click" }) }] : [];
    if (running()) return { ask: `The night runs on to ${step.clock}.`, actions: [...back, ...(next && canShow(i + 1) ? [nextAction(i, next)] : [])] };
    if (waits(i)) {
      return { ask: step.ask, actions: [
        ...back,
        { id: "confirm", label: "Confirm entry", attention: true, onClick: () => decide("confirm") },
        { id: "reject", label: "Reject", kind: "secondary", onClick: () => decide("reject") }
      ] };
    }
    if (step.decision) {
      const chosen = state.decision === "confirm" ? { id: "confirm", label: "Confirm entry" } : { id: "reject", label: "Reject" };
      return { ask: step.askIf, actions: [
        ...back,
        nextAction(i, next),
        { ...chosen, id: `${chosen.id}-chosen`, kind: "secondary", pressed: true, onClick: () => {} },
        { id: "undo", label: "Undo", kind: "ghost", onClick: undo }
      ] };
    }
    if (!next) return { ask: step.ask, actions: [...back, { id: "again", label: "Start the night again", icon: "refresh", onClick: startAgain }] };
    return { ask: step.ask, actions: [...back, nextAction(i, next)] };
  }
  function nextAction(i, next) {
    const label = next.id === "your-dc" ? "Next: your site" : `Next: ${next.clock}, ${next.label.toLowerCase()}`;
    return { id: "next", label, iconEnd: "chevron-right", onClick: () => goTo(i + 1, { how: "next" }) };
  }

  /** The bar, and after six quiet seconds Vici's ring on Next, where Next is all that is left. The ring is
   * a class on the button that stands, so a press that has begun is never lost to a new button. */
  let idle = 0;
  function drawTurn() {
    setTurn(turnFor());
    nudge(false);
  }
  function nudge(on) {
    $("next")?.classList.toggle("vc-attention", on);
    clearTimeout(idle);
    // Under an open dialog the six seconds start again, so the ring still comes once it closes.
    if (!on && !waits() && state.index < last && !running()) idle = setTimeout(() => nudge(!covered()), NUDGE_MS);
  }
  /** A click or a key starts the six seconds again. */
  for (const type of ["pointerdown", "keydown"]) document.addEventListener(type, () => nudge(false), { capture: true, passive: true });

  // ---- moving between steps

  /**
   * Shows step `index`. how: "next" lets the night run on from where it stands to the step's moment and
   * stops there; "click" and "key" show the step at once and move the focus to its claim; "code" shows it
   * at once and changes neither the focus nor the announcement.
   */
  function goTo(index, { how = "click" } = {}) {
    index = Math.max(0, Math.min(last, index));
    if (how !== "code" && !canShow(index)) return;
    // A Next pressed while the night still runs goes on from the time on screen, so the clock never jumps.
    const from = running() ? state.drawnT : state.t;
    stopRun();
    state.index = index;
    state.reached = Math.max(state.reached, index);
    const step = steps[index];
    state.t = step.t;
    renderStory(step, { decision: state.decision });
    if (step.id === "your-dc") setClaim([step.claim[0], site.year, step.claim[2]]);
    renderLog(state.log, step.id === "asks" || step.id === "result");
    const ms = how === "next" && !reducedMotion() && step.t > from ? RUN_MS[index] : 0;
    if (ms) startRun(from, step.t, ms, index);
    else drawNight(state.t, { moment: true });
    drawSteps();
    drawTurn();
    if (how !== "code") ui.announce.textContent = `${step.id === "your-dc" ? "" : `${step.clock}, `}${step.label}. ${$("claim").textContent}${waits() ? ` Your turn: ${step.ask}` : ""}`;
    if (how === "click" || how === "key") $("claim").focus({ preventScroll: true });
    const url = new URL(window.location.href);
    url.searchParams.set("step", step.id);
    window.history.replaceState(null, "", url);
  }

  /** Sim time for progress p (0..1) of the night from `from` to `to`; the long stretch to 06:00 spends
   * 80 % of it on the work, which ends long before the last truck. */
  function timeAt(from, to, p) {
    const work = Math.min(to, timeline.lastWork + 60000);
    if (to <= work) return from + (to - from) * p;
    return p < 0.8 ? from + (work - from) * (p / 0.8) : work + (to - work) * ((p - 0.8) / 0.2);
  }

  /** The night runs on inside the step and stops at its moment; nothing opens the next step. */
  function startRun(from, to, ms, index) {
    Object.assign(run, { from, to, ms, index, start: 0 });
    const frame = (now) => {
      if (state.index !== run.index) { run.raf = 0; return; }
      if (!run.start) run.start = now;
      const p = Math.min(1, (now - run.start) / run.ms);
      if (p < 1) {
        drawNight(timeAt(run.from, run.to, p), { moment: false });
        run.raf = requestAnimationFrame(frame);
        return;
      }
      run.raf = 0;
      drawNight(steps[run.index].t, { moment: true });
      drawTurn();
    };
    drawNight(from, { moment: false });
    run.raf = requestAnimationFrame(frame);
  }
  function stopRun() {
    if (!run.raf) return;
    cancelAnimationFrame(run.raf);
    run.raf = 0;
  }

  /** The person's answer at 23:10: logged, and the stations, the tile, the claim and the figure follow it. */
  function decide(choice) {
    const step = steps[state.index];
    if (state.decision || !step.decision) return;
    stopRun();
    state.decision = choice;
    state.log = [{ at: step.clock, what: step.log[choice] }];
    renderStory(step, { decision: choice });
    renderLog(state.log, true);
    drawNight(state.t, { moment: true });
    setModelFigure(F, { seen: true, decision: choice, marked: choice === "confirm" });
    drawSteps();
    drawTurn();
    $("next")?.focus({ preventScroll: true });
    ui.announce.textContent = step.decision[choice];
  }

  /** Undo: the question is open again, its log entry goes, and Next waits for the answer again. */
  function undo() {
    state.decision = null;
    state.log = [];
    state.reached = Math.min(state.reached, ASKS);
    goTo(ASKS, { how: "code" });
    $("confirm")?.focus({ preventScroll: true });
    ui.announce.textContent = "Undone. The agent's entry waits for your answer again.";
  }

  /** The night again from 22:00, with its question open again: for the next audience. */
  function startAgain() {
    state.decision = null;
    state.log = [];
    state.reached = 0;
    goTo(0, { how: "key" });
  }

  createYourDc((text) => {
    site = text;
    if (steps[state.index].id === "your-dc") setClaim([steps[state.index].claim[0], site.year, steps[state.index].claim[2]]);
  });

  // ---- wiring

  ui.stepButtons.forEach((b, i) => b.button.addEventListener("click", () => goTo(i)));
  $("kpi-model").addEventListener("click", () => {
    const pallet = $("exhibit-pallet");
    pallet.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
    pallet.focus({ preventScroll: true });
  });
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (covered()) return;
    const t = e.target;
    if (t instanceof HTMLElement && t.closest("input, textarea, select, [contenteditable]")) return;
    // A presentation clicker sends PageDown and PageUp, or the arrow keys.
    if (e.key === "ArrowRight" || e.key === "PageDown") goTo(state.index + 1, { how: "next" });
    else if (e.key === "ArrowLeft" || e.key === "PageUp") goTo(state.index - 1, { how: "key" });
    else if (e.key === "Home") startAgain();
    else if (/^[1-5]$/.test(e.key)) goTo(Number(e.key) - 1, { how: "key" });
    else return;
    e.preventDefault();
  });

  // Start in the guide puts the focus on the bar's primary action, where the presenter goes on.
  document.addEventListener("vc:guideclose", (e) => {
    if (e.target?.id !== "guide" || e.detail?.returnValue !== "done") return;
    $("turn").querySelector(".vc-button:not(.vc-button--ghost)")?.focus({ preventScroll: true });
  });

  // A link to a later step shows the steps before it as reached, and opens on that step.
  const fromUrl = stepById(steps, new URL(window.location.href).searchParams.get("step"));
  state.reached = STEP_IDS.indexOf(fromUrl.id);
  goTo(state.reached, { how: "code" });
  document.documentElement.dataset.boot = "ready";
  window.repackPilot = { show, timeline, steps, goTo, decide, undo, startAgain, state, run, stateAt: (t) => stateAt(timeline, t) };
  hideBoot();
}

function hideBoot() {
  const el = document.getElementById("boot");
  if (!el) return;
  el.dataset.state = "done";
  setTimeout(() => el.remove(), 400);
}

function failBoot(err) {
  console.error("[Repack Pilot] Start-up failed:", err);
  const el = document.getElementById("boot");
  if (!el) return;
  el.dataset.state = "failed";
  const status = document.getElementById("boot-status");
  if (status) status.textContent = "Repack Pilot could not start.";
  const detail = document.getElementById("boot-detail");
  if (detail) { detail.textContent = String(err?.message || err); detail.hidden = false; }
}

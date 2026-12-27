// BELLWETHER: the shell. Loads everything, keeps the one clock, and turns the pages.
import * as R from './run.js';
import * as S from './sim.js';
import { chooseNode, chooseOvertone, chooseEncounter, chooseFoundry } from './autopilot.js';
import { makeSpec, BELLS, BELL_BY_ID, SKIES } from './content.js';
import { createUI, dayName } from './ui.js';
import { createInput } from './input.js';
import { createBattleScreen } from './battle.js';
import { createTutorial } from './tutorial.js';
import { settings, isCalm, write, saveVoyage, loadVoyage, dropVoyage, addBest, noteDaily, dailyState, today, saveLast, loadLast, TEST } from './store.js';
import { say, wait, clamp, word } from './dom.js';
import * as song from './song.js';           // here from the start: the first bar has to be written down like all the others

const Q = new URLSearchParams(location.search), $ = (id) => document.getElementById(id), errors = [];
addEventListener('error', (e) => { if (e.message) errors.push(String(e.message)); }); addEventListener('unhandledrejection', (e) => errors.push(String(e.reason?.stack || e.reason)));
const boot = window.__boot || { set() {}, done() {}, fail() {} };

let stage, view, audio, ui, input, chart, titleShow, cinema, battle, atlas;
let run = null, screen = 'load', demo = false, unsaved = false, lost = false, paused = false, auto = null, chartUi = null, turning = 0, cineSkip = null;

async function start() {
  const canvas = $('sky'); textSize();
  boot.begin?.(); boot.set(.04, 'Unrolling the chart'); await Promise.all([fonts(), boot.three]);
  boot.set(.4, 'Casting the bell');
  const [{ createStage }, { createBattleView }, { createChart }, { createTitle }, { createCinema }, { createAudio }, shared] = await Promise.all(['stage', 'entities', 'chart3d', 'title3d', 'cinema', 'audio', 'atlas3d'].map((n) => import(`./${n}.js`))); atlas = shared;
  audio = createAudio(); audio.setMusic(Q.get('mute') === '1' ? 0 : settings.music); audio.setSfx(Q.get('mute') === '1' ? 0 : settings.sfx); try { audio.prepare?.(); } catch (e) { console.warn(e); }
  boot.set(.46, 'Grinding the ink'); await wait(20);
  stage = await createStage(canvas, { quality: Q.get('q') || settings.quality, forceWebGL: Q.get('webgl') === '1', reducedMotion: isCalm() });
  boot.set(.62, 'Folding the paper');
  view = createBattleView(stage); await wait(10); chart = createChart(stage); titleShow = createTitle(stage); cinema = createCinema(stage); await Promise.all([titleShow.ready, cinema.ready]);
  boot.set(.74, 'Lighting the lamps');
  await stage.warmup((a, b) => { if (b) boot.set(.74 + .2 * a / b, 'Lighting the lamps'); });
  boot.set(.95, 'Tuning');
  ui = createUI({ root: $('ui'), audio, act });
  battle = createBattleScreen({ stage, view, audio, ui, cinema, save: (b, plan) => { if (run && !rehearsing) keep({ battle: { ...b, events: [] }, plan }); }, sang, filmed: () => !auto?.fast, onEnd: battleEnd, onPause: () => act.pause() });
  ui.mount('battle', battle.el);
  input = createInput({ stage, canvas, onKind: () => battle.handsChanged(), target: (keys) => (paused || ui.modal || songPage?.isOpen ? null : screen === 'battle' ? battle : screen === 'chart' ? chartHands : keys && screen === 'cine' ? cineHands : null) });
  stage.onLost = () => {
    if (lost) return; lost = true; try { audio.suspend(); } catch { /* it had stopped already */ } boot.fail(`The graphics driver stopped.${!unsaved && saved() ? ' Your voyage is saved.' : ''} Reload the page to go on.`);
    if (document.hidden) document.addEventListener('visibilitychange', () => { if (!document.hidden) location.reload(); }, { once: true });   // nobody was looking: simply be ready when they come back
  };
  stage.onQuality = (q) => console.info('Picture lowered to ' + q);
  cinema.onCue = (n, d) => { if (n === 'whole') entrance?.();   // it is all unfolded: now it has a name
    if (n === 'unfold') audio.event({ t: d.n ? 'clash' : 'phase', x: 0 });
    if (n === 'crack' && screen === 'cine' && !battle.lost) audio.event({ t: 'kindle', n: d.n, need: d.of + 1, x: 0 }); else if (n === 'burst') { audio.event({ t: 'ignite' }); if (!d.final) setTimeout(() => audio.event({ t: 'win', how: 'kindle' }), 60); } else if (n === 'toll') audio.event({ t: 'toll' }); else if (n === 'thread' || n === 'star') audio.event({ t: 'chime', id: d.n, x: (d.n % 5 - 2) * 18 }); else if (n === 'home') audio.ui('seal'); else if (n === 'bell') audio.ui('voice'); };
  titleShow.onCue = (n) => { if (n === 'toll' && !rehearsing && !songPage?.isOpen) audio.event({ t: 'toll' }); };
  chart.onCue = (n) => { if (rehearsing) return; if (n === 'depart') audio.ui('travel'); else if (n === 'silence') audio.ui('silence'); else if (n === 'kindled') audio.ui('mend'); };
  addEventListener('resize', resize); addEventListener('orientationchange', resize); if (window.visualViewport) visualViewport.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', () => { if (document.hidden && screen === 'battle' && battle.playing && !demo && !auto) act.pause(); });
  addEventListener('bw-back', back); addEventListener('keydown', (e) => { if (e.key === 'Escape' && !e.defaultPrevented && (ui.modal || !['battle', 'chart'].includes(screen))) { e.preventDefault(); back(); } });
  if (TEST) window.__bw = { stage, view, audio, errors, S, R, ui, battle, get state() { return battle.state; }, get run() { return run; }, get screen() { return screen; }, get chart() { return chart; }, get cinema() { return cinema; }, goto, autoplay: (on, o = {}) => { auto = on ? { fast: true, samples: 60, rate: 1, ...o } : null; battle.setAuto(auto ? { ...auto } : null); if (on) nudge(); }, frames, titleShow, get ledger() { return ledger; }, get song() { return song; }, get last() { return loadLast(); }, daily: () => act.daily() };
  boot.set(.97, 'Tuning'); await rehearse(); requestAnimationFrame(frame);
  boot.set(1, 'Ready'); await wait(120); await title(true); for (let i = 0; i < 4; i++) await new Promise((r) => { const t = setTimeout(r, 120); requestAnimationFrame(() => { clearTimeout(t); r(); }); }); boot.done(); fetchLedger();
}
const fonts = () => { const l = $('fonts'), sheet = l && l.media === 'print' ? new Promise((r) => { l.addEventListener('load', r); l.addEventListener('error', r); }) : Promise.resolve(); return Promise.race([sheet.then(faces), wait(1800)]); };
const faces = () => (document.fonts ? Promise.all(['400 20px "IM Fell DW Pica"', 'italic 400 20px "IM Fell DW Pica"', '400 20px "IM Fell DW Pica SC"', '400 16px Spectral'].map((f) => document.fonts.load(f).catch(() => {}))) : null);

/** Put the voyage away, and say so once if this browser will not keep it. */
function keep(v = {}) {
  if (demo || !run) return; let ok = false; try { ok = saveVoyage({ run, battle: null, plan: null, ...v }) !== false && write('kept', 1) !== false; } catch { /* it will not */ }
  if (!ok && !unsaved) ui.notice('This browser will not keep your voyage after you close the page.'); unsaved = !ok;
}
/** The voyage under way, if there is one that can be carried on. Anything damaged is put aside, and never stands in the way of a new one. */
function saved() {
  let v = null; try { v = loadVoyage(); } catch { /* unreadable */ } if (!v) return null;
  try { if (!R.validRun(v.run)) throw 0; if (v.battle && !S.validBattle(v.battle)) v.battle = v.plan = null; if (v.plan && !(v.plan.move && Array.isArray(v.plan.slots) && v.plan.slots.length === 4)) v.plan = null; if (v.battle && v.run.phase !== 'battle') v.battle = v.plan = null; return v; } catch { try { dropVoyage(); } catch { /* fine */ } return null; }
}
/** Write a finished voyage into the best list, once, however often its last page is opened. */
function record() {
  if (demo || run.recorded) return; const sum = sumOf(run); run.ended = Date.now(); run.recorded = { place: -1, size: 0 };
  const left = run.over?.how === 'left';                                  // turned for home: what was scored counts, the day does not
  if (!left || run.score > 0) {
    try { const b = addBest(sum); run.recorded = { place: b.place, size: b.list.length }; } catch (e) { console.warn('The best list would not take it.', e); }
    if (run.daily) noteDaily(run.daily, run.score);
  }
  if (tune(run)) saveLast(run); note('end', { run, sum });
}
/** The summary of a voyage, always with its bell and its date, whichever edition it began in. */
const sumOf = (r) => ({ ...R.runSummary(r), bell: r.bell || 'bellwether', daily: r.daily || null }), tune = (r) => (Array.isArray(r?.song) && r.song.length >= 3 ? r : null);

// ------------------------------------------------------------------ the two books: the song of a voyage, and the ledger of all of them
// Nothing on the first page needs the ledger or the sheet the song is written on, so they are fetched once that page is up.
let ledger = null, ledgerAt = null, tries = 0, songPage = null, songSheet = null, songAsked = false, songAt = 0;
/** Fetch the ledger. If it did not come the last time, every call tries once more, by a new name, because a browser may remember the failure. */
const fetchLedger = () => (ledgerAt ||= import(`./ledger.js${tries ? '?again=' + tries : ''}`).then((m) => { ledger = m; }, (e) => { tries++; ledgerAt = null; console.info('The ledger is missing.', e.message); }));
/** The page the song is written on: only ever one, however often it is asked for while it is on its way. */
const fetchSongPage = () => (songSheet ||= import('./songpage.js').then((m) => (songPage = m.createSongPage({ audio, act }))).catch((e) => { songSheet = null; console.warn(e); return null; }));
/** A bar has been rung: write it into the voyage's song, put the voyage away, and only then tell the ledger, so no bar can be told twice. */
function sang(rec) {
  if (!run || rehearsing) return; const st = battle.state;
  try { song.noteBar(run, rec); } catch (e) { console.warn('That bar was not written down.', e); }
  if (st.phase === 'plan') keep({ battle: { ...st, events: [] } });
  note('bar', { run, rec, state: st });
}
/** Tell the ledger. Never while the ship plays itself. What happens while the ledger is still on its way is kept, as it was, and told when it comes. */
const untold = [];
function note(kind, data) {
  if (demo || rehearsing) return; const tell = (k, d) => { try { ui.deeds((ledger.note || ledger.ledger?.note)?.(k, d)); } catch (e) { console.warn('The ledger would not take it.', e); } };
  if (ledger) { tell(kind, data); return; }
  if (untold.length < 80) untold.push([kind, JSON.parse(JSON.stringify(data))]);
  fetchLedger().then(() => { while (ledger && untold.length) tell(...untold.shift()); });
}
/** The bell on every stage and in every sound is the one being sailed. */
function crew(id) { const b = BELL_BY_ID[id] ? id : 'bellwether'; atlas.sailAs(b); audio.setBell?.(b); }

/**
 * Behind the loading page, open the chart, sail a road, choose a bell and play a few beats of two battles,
 * so that nothing is built, compiled or drawn for the first time in front of anybody.
 */
let rehearsing = false;
async function rehearse() {
  rehearsing = true; const hush = document.getElementById('say');
  const tick = () => new Promise((r) => { const t = setTimeout(r, 90); requestAnimationFrame(() => { clearTimeout(t); r(); }); });
  const turnChart = async (n) => { for (let i = 0; i < n; i++) { stage.render(i % 3 === 2 ? .3 : 1 / 60); placePins(); await tick(); } };
  const beats = async (n, dt) => { for (let i = 0; i < n; i++) { battle.update(dt, input.held); stage.render(1 / 60); battle.late(); await tick(); } };
  const fight = async (spec, bell, first, second) => {
    run.bell = bell; const st = S.createBattle(makeSpec({ kind: 'mute', ...spec }), R.battleLoadout(run)); stage.env.setSystem(st);
    battle.begin(st, { move: { x: .4, z: -.6 }, slots: [{ type: 'toll' }, null, { type: 'lance', angle: -1.5 }, { type: 'chime', x: 10, z: 30 }] }, {});
    await beats(first, 1 / 60); battle.ring(); if (!battle.playing) console.warn('The rehearsal did not play.'); await beats(second, .1); battle.end();
  };
  try {
    run = R.createRun({ seed: 5, difficulty: 'true' });
    chartUi = ui.chart(run, R.reachable(run), { go() {}, hover() {} }); chartUi.el.classList.add('has3d'); ui.show('chart'); chart.begin(run);
    await turnChart(5); chart.skip(); await turnChart(3);                       // past the opening view, to where the lettering begins
    const next = R.reachable(run)[0]; Object.assign(next, { visited: true, lit: true }); run.at = next.id; run.path.push(next.id);
    for (let i = 0; i < 4; i++) { run.silence += .02; chart.sync(run, 0); }     // the Silence is worked out spot by spot: often enough to be quick at it
    chart.travelTo(R.reachable(run)[0].id); await turnChart(3); chart.end(); chartUi = null;
    ui.newVoyage(false); for (let i = 0; i < 3; i++) { stage.render(1 / 60); await tick(); } ui.closeAll(); titleShow.end();
    ui.show('battle'); ui.announce('Bellwether', 'Tuning', 1500, true);
    await fight({ layer: 4, seed: 9, sky: 'twin' }, 'bellwether', 8, 14); await fight({ layer: 7, seed: 12, sky: 'comet' }, 'carillon', 3, 8);
  } catch (e) {
    errors.push(String(e.stack || e)); console.error('The rehearsal stopped early.', e); if (battle.running) battle.end();      // the evening goes on without it
  } finally { rehearsing = false; run = null; chartUi = null; ui.closeAll(); ui.unannounce(); ui.show('none'); hush.textContent = ''; }
}

// ------------------------------------------------------------------ the one clock
let lastT = 0; const frames = { n: 0, slow: 0, worst: 0, reset() { this.n = this.slow = this.worst = 0; } };
function frame(t) {
  if (lost) return; requestAnimationFrame(frame);
  if (songPage?.isOpen && t - songAt > 700) { input.pad(clamp((t - lastT) / 1000, 0, .1)); lastT = t; return; }   // the sheet covers everything: leave the machine to it, and only listen
  const ms = t - lastT; lastT = t; const dt = clamp(ms / 1000, 0, .1); if (ms < 1000) { frames.n++; if (ms > 25) frames.slow++; if (ms > frames.worst) frames.worst = ms; }
  try {
    input.pad(dt); if (!paused) { if (screen === 'battle' || battle.running) battle.update(paused ? 0 : dt, input.held); }
    if (screen === 'chart') chart.sync(run, dt); titleShow.update(dt); pilot(dt);
    stage.render(!paused ? dt : sailing ? 0 : screen === 'battle' ? dt * .25 : dt);
    if (battle.running) battle.late(); if (screen === 'chart') placePins();
  } catch (e) { if (errors.length < 40) { errors.push(String(e.stack || e)); console.error(e); } }
}
function resize() { stage.resize(); requestAnimationFrame(() => { if (battle.running) battle.insets(); if (screen === 'chart') chartInsets(); }); }
function textSize() { document.documentElement.style.setProperty('--text', settings.text); }

// ------------------------------------------------------------------ turning pages
/** Pages where a slip of paper in the corner is in nobody's way. */
const quiet = (name) => name === 'chart' || name === 'title';
/** Show a page. It does not listen for a moment, so a press meant for the last one is not taken for an answer here. */
let entrance = null, filmed = false; function show(name, focus) { ui.show(name, focus); ui.holdDeeds(!quiet(name) || rehearsing); input?.guard(500, filmed && name !== 'battle' ? 450 : 0); filmed = false; }   // in a battle, the Ring button keeps its own watch
async function leave() { turning++; stage.settleQuality?.(); ui.unannounce(); filmed ||= screen === 'cine' || sailed; sailed = false; ui.skipper(null); if (screen === 'end') cinema.clear(); if (screen === 'title') titleShow.end(); if (screen === 'chart') { stripWatch?.disconnect(); chart.end(); chartUi = null; stage.canvas.style.cursor = ''; stage.rig.setInsets({ top: 0, bottom: 0, left: 0, right: 0 }); } if (battle.running && screen !== 'battle') battle.end(); return turning; }
let homeBell = 'bellwether';
async function title(first) {
  await leave(); if (battle.running) battle.end(); screen = 'title'; demo = false; auto = null; ui.demo(false); battle.setAuto(null); run = null; const v = saved(); let where = null; if (v?.run.phase === 'won') where = 'The Unsung sings. See how it ended'; else if (v?.run.phase === 'lost') where = 'The voyage is over. See how it ended'; else if (v) { const n = v.run.nodes.find((q) => q.id === v.run.at); where = v.run.jumps ? `${v.run.phase === 'chart' ? 'Leaving' : 'At'} ${n.name}, hull ${v.run.hull} of ${v.run.hullMax}` : 'At the Cradle'; if (v.run.bell) where += `, in the ${BELL_BY_ID[v.run.bell]?.name || 'Bellwether'}`; if (v.run.daily) where += `, the voyage of ${dayName(v.run.daily)}`; }
  homeBell = v?.run.bell || (v ? 'bellwether' : settings.bell); crew(homeBell); ui.title({ canContinue: !!v, where, last: loadLast() }); stage.setWaves([], 0); stage.post.fade.value = 0; stage.post.paper.value = 0;
  titleShow.begin(); audio.scene('title'); audio.silence(0); show('title', !first);
}
function chartInsets() { const l = innerHeight < 500, r = chartUi?.strip.getBoundingClientRect(); if (r) stage.rig.setInsets({ bottom: innerHeight - r.top + 6, top: l ? 6 : 64, left: 0, right: 0 }); }
let stripWatch = null, stripH = 0;
async function toChart() {
  await leave(); if (battle.running) battle.end(); screen = 'chart'; const nodes = R.reachable(run); stage.post.fade.value = 0; crew(run.bell); keep();
  chartUi = ui.chart(run, nodes, { go: (id) => sail(id), hover: (id) => chart.setHover(id) }); chart.begin(run); chartUi.el.classList.add('has3d'); show('chart'); chartInsets(); stripH = chartUi.strip.offsetHeight; if (window.ResizeObserver) (stripWatch = new ResizeObserver(() => { const h = chartUi?.strip.offsetHeight; if (h && Math.abs(h - stripH) > 2) { stripH = h; chartInsets(); } })).observe(chartUi.strip); audio.scene('chart', { seed: run.seed }); audio.voices(run.voices); audio.silence(clamp((run.silence + 1.4) / 11)); auto && (auto.t = 0); chartT = 0;
  say(`The chart. ${nodes.length === 1 ? 'One road' : word(nodes.length) + ' roads'} ahead.`); if (!run.jumps && !auto) ui.announce('The Unsung has silenced the stars.', 'Cross the chart and wake it.', isCalm() ? 3200 : 5200);
}
function placePins() { chartUi?.place((id) => chart.anchor(id)); }
let sailing = false, sailed = false;
async function sail(id) {
  if (screen !== 'chart' || sailing) return; const before = run.phase; if (before !== 'chart') return; const t = R.travel(run, id); if (!t) { audio.ui('no'); return; } sailing = true; chartUi.el.classList.add('leaving'); keep();
  const mine = turning; ui.skipper(() => chart.skip()); try { await chart.travelTo(id, { speed: auto?.fast ? 6 : 1 }); } finally { sailing = false; sailed = true; ui.skipper(null); } if (mine !== turning) return;
  if (t.swallowed.length) say(`The Silence takes ${t.swallowed.map((q) => R.nodeById(run, q).name).join(', ')}.`); await enter();
}
/** Go to whatever the voyage says comes next. */
function enter(v) { const p = run.phase; if (p === 'chart') return toChart(); if (p === 'battle') return toBattle(v); if (p === 'reward') return toReward(null, v); if (p === 'encounter') return toEncounter(); if (p === 'foundry') return toFoundry(); return toEnd(); }

async function toBattle(v) {
  const mine = await leave(); const spec = R.battleSpec(run), fresh = !v?.battle, st = fresh ? S.createBattle(spec, R.battleLoadout(run)) : v.battle; if (battle.running) battle.end();
  screen = 'cine'; ui.show('none'); ui.holdDeeds(true); ui.closeAll(); crew(run.bell); stage.setWaves([], 0); const film = fresh && !auto?.fast, baked = film ? null : stage.env.setSystem(st); const boss = spec.kind === 'caesura' || spec.kind === 'unsung';
  audio.scene(boss ? 'boss' : 'battle', { seed: spec.seed, starClass: spec.star.cls, phase: 1, layer: spec.layer, sky: spec.sky }); audio.voices(run.voices);
  battle.home(); battle.insets(); if (film) { const call = (ms) => ui.announce(spec.name, spec.blurb, ms, boss); if (boss) entrance = () => { entrance = null; call(isCalm() ? 2400 : 3400); }; else call(isCalm() ? 1700 : 3600); await cine(cinema.arrive(st, { run })); entrance = null; } else await Promise.race([baked, wait(1500)]); if (mine !== turning) return; stage.post.fade.value = 0; ui.unannounce();
  screen = 'battle'; const mineRun = run, teach = run.tutorial && st.meta.tutorial && !auto && !run.lessonDone ? createTutorial({ audio, onDone() { mineRun.lessonDone = true; if (run === mineRun && screen === 'battle' && !battle.playing && battle.state?.phase === 'plan') keep({ battle: { ...battle.state, events: [] }, plan: battle.plan }); } }) : null; show('battle'); battle.begin(st, v?.plan, { auto: auto ? { ...auto, demo } : null, tutorial: teach });
}
/** Let a short film run, with a way past it. */
async function cine(promise, most = 12000) {
  let out, over = false, left = most; const limit = new Promise((r) => { const tick = () => { if (over) return; if (!document.hidden) left -= 200; if (left > 0) setTimeout(tick, 200); else { cinema.skip(); r(); } }; tick(); });   // only the time somebody could have watched counts
  const skip = new Promise((r) => { out = r; }); cineSkip = () => { cinema.skip(); out(); }; ui.skipper(cineSkip); try { await Promise.race([promise, skip.then(() => Promise.race([promise, wait(900)])), limit]); } catch (e) { errors.push('cinema: ' + (e.stack || e)); } finally { over = true; cineSkip = null; ui.skipper(null); }
}
const cineHands = { key: (k) => { if (['Enter', ' ', 'Escape'].includes(k) && cineSkip) { cineSkip(); return true; } return false; }, pad: () => { cineSkip?.(); return true; } };

async function battleEnd(st) {
  const mine = turning, won = st.phase === 'won', quick = auto?.fast, kin = st.how === 'kindle'; 
  const res = R.finishBattle(run, st); note('battle', { run, state: st, res }); if (res.voice) note('voice', { id: res.voice.id }); if (run.phase === 'won' || run.phase === 'lost') record(); keep({ res });   // a last page can still be reached if this one is closed during the film
  if (!quick) {
    await wait(won ? (kin ? 150 : 900) : 700); if (mine !== turning) return; screen = 'cine'; battle.el.classList.add('filming');
    ui.show('none'); if (!isCalm()) await wait(420); if (mine !== turning) return; battle.end(); if (won && run.phase === 'won') { audio.scene('end', { won: true }); await cine(cinema.finale(st, { run }), 22000); } else if (won) await cine(cinema.ignite(st, { run, ownShip: true })); else { audio.event({ t: 'lose' }); await cine(cinema.defeat(st)); }
    battle.el.classList.remove('filming'); if (mine !== turning) return;
  }
  if (run.phase === 'reward') return toReward(res); return toEnd();
}
function toReward(res, v) {
  leave(); res ||= v?.res || run.lastReward; const from = run.pending?.from; if (from === 'foundry' || from === 'drift') res = null; screen = 'reward'; const choices = R.pendingChoices(run); if (res?.voice) { audio.voices(run.voices); audio.ui('voice'); } else audio.ui('reward'); chartT = 0;
  ui.reward({ run, res, choices, from, take: (id) => { if (screen !== 'reward') return; R.takeOvertone(run, id); if (id) note('overtone', { id }); toChart(); } }); show('reward'); keep({ res });
}
function toEncounter() { leave(); if (battle.running) battle.end(); quietSky(); screen = 'encounter'; chartT = 0; ui.encounter({ enc: R.encounter(run), run, choose: (id) => { const r = R.resolveEncounter(run, id); if (r) keep(); return r; }, done: () => enter() }); show('encounter'); audio.ui('page'); }
function toFoundry() { leave(); if (battle.running) battle.end(); quietSky(); screen = 'foundry'; chartT = 0; ui.foundry({ run, opts: R.foundryOptions(run), swallowed: R.currentNode(run).swallowed, use: (o) => { R.useFoundry(run, o); keep(); setTimeout(enter, 380); }, leave: () => { R.leaveFoundry(run); enter(); } }); show('foundry'); audio.ui('page'); }
function quietSky() { const n = R.currentNode(run); stage.setWaves([], 0); stage.post.fade.value = 0; stage.env.show({ arena: 0, star: 0, planets: 0, gloom: n.swallowed ? .6 : .1 }, true); stage.env.setSystem({ seed: n.seed >>> 0, star: { r: 8, kindle: 0, need: 9 } }); stage.rig.framing(0, 0, 70, { immediate: true, reset: true, tilt: 24 }); }
function toEnd(abandoned) {
  leave(); if (battle.running) battle.end(); screen = 'end'; const sum = sumOf(run), r = (record(), run.recorded), b = !demo && r ? { place: r.place, list: { length: r.size } } : null; chartT = 0; if (!demo) dropVoyage(); audio.scene('end', { won: sum.won }); const again = { difficulty: run.difficulty, bell: sum.bell, seed: null }, open = sum.daily && sum.daily === today() && !demo; if (tune(run)) fetchSongPage();
  ui.end({ sum, best: b, submit: !demo, abandoned, hear: tune(run), daily: sum.daily ? { ...dailyState(sum.daily), open } : null, again: () => (demo ? act.demo() : open ? act.beginDaily(act.daily()) : act.begin(again)), home: () => title() }); show('end');
}

async function depart(next) { if (screen === 'title' && !isCalm()) { screen = 'cine'; ui.show('none'); const mine = turning; await Promise.race([titleShow.depart(), wait(2600)]); if (mine !== turning) return; titleShow.end(); } next(); }

// ------------------------------------------------------------------ what the pages can ask for
const act = {
  begin({ difficulty = settings.difficulty, bell = settings.bell, seed = null, tutorial = false, daily = null } = {}) { audio.unlock(); audio.ui('begin'); demo = false; ui.demo(false); run = R.createRun({ seed: seed ?? Q.get('seed') ?? (TEST ? 237 : (Math.random() * 2 ** 31) | 0), difficulty, bell, daily, tutorial }); audio.setBell?.(run.bell); note('start', { run }); depart(toChart); },
  resume() {
    const v = saved(); if (!v) { title(); return; } audio.unlock(); audio.ui('continue'); demo = false; run = v.run; audio.setBell?.(run.bell || 'bellwether');
    depart(async () => { try { await enter(v); } catch (e) { console.warn(e); errors.push(String(e.stack || e)); dropVoyage(); await title(); ui.notice('That voyage could not be opened again. The best list is safe.'); } });
  },
  demo() { audio.unlock(); audio.ui('begin'); demo = true; ui.demo(true); auto = { demo: true, samples: 220, rate: 1 }; run = R.createRun({ seed: (Math.random() * 2 ** 31) | 0, difficulty: 'true', bell: BELLS[Math.random() * BELLS.length | 0].id }); audio.setBell?.(run.bell); depart(toChart); },
  /** Today's voyage: {date, seed, bell, difficulty}, the same for everybody. */ daily: () => { try { return R.dailyVoyage?.(today()) || null; } catch { return null; } },
  beginDaily(v) { act.begin({ seed: v.seed, difficulty: v.difficulty, bell: v.bell, daily: v.date }); },
  /** The bells are being looked over: free is what the page leaves open of the sky, or null when it is closed. */
  yard(free) { titleShow.yard(free); if (!free) act.showBell(homeBell, -1, true); }, showBell(id, dir, hush) { titleShow.show(id, dir); audio.setBell?.(id); if (dir && !hush) audio.ui('bell', { id }); },
  sum: sumOf, /** Which page is up. It changes the moment that page is left, so whoever waited for something can tell that nobody is waiting any more. */
  where: () => screen + turning, songOn() { ui.holdDeeds(true); songAt = performance.now(); }, songClosed() { chartT = 0; ui.holdDeeds(!quiet(screen)); },
  async songPage() { songAsked = true; try { return await fetchSongPage(); } finally { songAsked = false; chartT = 0; } },
  async ledgerPage() { await fetchLedger(); try { return (ledger?.createLedgerPage || ledger?.ledger?.createLedgerPage)?.() || null; } catch (e) { console.warn(e); return null; } },
  quit() { ui.closeAll(); if (!demo && battle.running && battle.state?.phase === 'plan') keep({ battle: { ...battle.state, events: [] }, plan: battle.plan }); title(); },
  /** The words on a page have changed under the player's hand. */ turned() { input.guard(450, 450); }, sign: (kind) => chart.icon(kind, 30, '#7a4a12'),
  abandon() { run.phase = 'lost'; run.over = { won: false, at: R.currentNode(run).name, layer: R.currentNode(run).layer, how: 'left' }; toEnd(true); },
  pause() { if (paused || ui.modal) return; paused = true; audio.muffle(true); ui.pause({ run, demo, unsaved }); }, unpause() { paused = false; audio.muffle(false); },
  quality(q) { stage.setQuality(q); requestAnimationFrame(resize); }, textSize() { textSize(); requestAnimationFrame(resize); }, calm() { stage.setReducedMotion(isCalm()); document.documentElement.classList.toggle('calm', isCalm()); },
};
document.documentElement.classList.toggle('calm', isCalm());
function back() { if (ui.modal) { ui.close(); return; } if (cineSkip) { cineSkip(); return; } if (demo) { act.quit(); return; } if (['battle', 'chart', 'reward', 'encounter', 'foundry'].includes(screen)) act.pause(); }

// ------------------------------------------------------------------ hands on the chart
const chartHands = {
  grabAt: () => 'orbit', orbit: (x, z) => chart.pan(-x / .0042, z / .12), zoom: (f) => chart.zoom(f),
  hoverAt(x, y) { const id = x < 0 ? null : chart.pick(x, y) || null; if (id !== chartHands.h) { chartHands.h = id; chart.setHover(id || chartUi?.selected); chartUi?.hoverNode(id); } stage.canvas.style.cursor = id ? 'pointer' : ''; },
  tapAt(x, y, touch, twice) { const id = chart.pick(x, y, { touch }); if (!id) { if (twice) chart.resetView(); chart.setHover(chartUi.selected); chartUi.hoverNode(null); return; } if (chartUi.map.has(id)) { if (twice && chartUi.selected === id) sail(id); else chartUi.choose(id); } else { chartUi.hoverNode(id); chart.setHover(id); } },
  key(k) { if (k === 'Escape' || k === 'p') { act.pause(); return true; } if (k === 'Enter' && chartUi?.bound) { sail(chartUi.bound); return true; } if (k === 'ArrowRight' || k === 'ArrowDown') { chartUi.step(1); return true; } if (k === 'ArrowLeft' || k === 'ArrowUp') { chartUi.step(-1); return true; } return false; },
  pad(n) { if (n === 'right' || n === 'down') chartUi.step(1); else if (n === 'left' || n === 'up') chartUi.step(-1); else if (n === 'a' || n === 'rt') { if (chartUi.bound) sail(chartUi.bound); else chartUi.step(1); } else if (n === 'start' || n === 'b') act.pause(); else return false; return true; },
};

// ------------------------------------------------------------------ the ship plays itself, between battles too
let chartT = 0, pilotStep = '';
function pilot(dt) {
  if (!auto || paused || songAsked || songPage?.isOpen) return; chartT += dt; const f = auto.fast ? .08 : 1, key = screen + turning;
  if (screen === 'chart' && !sailing && run.phase === 'chart') { const id = chooseNode(run); if (chartT > 1.500 * f && pilotStep !== key) { pilotStep = key; chartUi.choose(id); } if (chartT > 3 * f && chartUi?.selected) sail(chartUi.selected); }
  else if (screen === 'reward' && chartT > 3.600 * f && pilotStep !== key) { pilotStep = key; const c = R.pendingChoices(run); ui.screens.get('reward')._pick(chooseOvertone(run, c)); }
  else if (screen === 'encounter') { const e = ui.screens.get('encounter'); if (chartT > 4 * f && pilotStep !== key) { pilotStep = key; e._pick(chooseEncounter(run)); chartT = 0; } else if (pilotStep === key && chartT > 3.500 * f) { chartT = 0; e._done(); } }
  else if (screen === 'foundry' && chartT > 3.500 * f && pilotStep !== key) { pilotStep = key; const c = chooseFoundry(run); if (typeof c === 'string') ui.screens.get('foundry')._pick(c); else ui.screens.get('foundry')._pick(c.id, c.overtone); }
  else if (screen === 'end' && demo && chartT > 9) act.demo();
}
function nudge() { chartT = 0; pilotStep = ''; }

/** For tests: open any screen directly. */
async function goto(name, o = {}) {
  ui.closeAll(); paused = false; if (name === 'title') return title(); if (name === 'howto') return ui.howTo(); if (name === 'options') return ui.options(); if (name === 'best') return ui.best(); if (name === 'new') return ui.newVoyage(false); if (name === 'daily') return ui.dailyVoyage(false); if (name === 'ledger') return ui.ledger(); if (name === 'song') return ui.hear(o.run || run || loadLast());
  demo = false; if (!run || o.seed != null || o.fresh) run = R.createRun({ seed: o.seed ?? 237, difficulty: o.difficulty || 'true', tutorial: !!o.tutorial, bell: o.bell, daily: o.daily || null }); if (o.bell) run.bell = o.bell; if (o.daily) run.daily = o.daily; if (o.overtones) run.overtones = o.overtones.slice(); if (o.voices) run.voices = o.voices.slice(); if (o.hull) run.hull = o.hull; if (o.score) run.score = o.score;
  const put = (kinds, layer) => { const n = run.nodes.find((q) => kinds.includes(q.kind) && (layer == null || q.layer === layer)) || run.nodes.find((q) => kinds.includes(q.kind)); const path = [run.nodes[0]]; for (let L = 1; L < n.layer; L++) { const q = run.nodes.find((z) => z.layer === L); q.visited = q.lit = true; path.push(q); } run.at = n.id; n.visited = true; run.path = [...path.map((q) => q.id), n.id]; run.jumps = n.layer; run.silence = n.layer - 1.4; if ('sky' in o) n.sky = SKIES[o.sky] ? o.sky : null; return n; };
  if (name === 'chart') { if (o.layer) { put(['mute', 'elite', 'choir', 'caesura', 'foundry', 'drift'], o.layer).lit = true; } run.phase = 'chart'; return toChart(); }
  if (name === 'battle') { put(o.kind ? [o.kind] : ['mute'], o.layer ?? 1); run.phase = 'battle'; return toBattle(); }
  if (name === 'reward') { const n = put(o.kind ? [o.kind] : ['mute'], o.layer); run.phase = 'battle'; const st = S.createBattle(R.battleSpec(run), R.battleLoadout(run)); st.phase = 'won'; st.how = o.how || 'kindle'; st.stats.bars = 4; st.stats.kills = 3; st.stats.chords = [0, 0, 4, 2, 0, 0]; void n; return toReward(R.finishBattle(run, st)); }
  if (name === 'encounter') { const n = put(['drift']); if (o.id) n.encounter = o.id; run.phase = 'encounter'; return toEncounter(); } if (name === 'foundry') { put(['foundry']); run.phase = 'foundry'; return toFoundry(); }
  if (name === 'victory') { put(['unsung']); run.phase = 'won'; run.score = o.score || 9120; run.stats.kills = 41; run.stats.litStars = 9; run.stats.bars = 58; run.stats.chords = [0, 0, 40, 22, 6, 1]; return toEnd(); } if (name === 'defeat') { put(['mute'], o.layer ?? 4); run.phase = 'lost'; run.score = o.score ?? 1840; run.stats.kills = 12; run.stats.litStars = o.layer === 1 ? 0 : 3; run.stats.bars = 19; run.stats.chords = [0, 0, 9, 3, 0, 0]; return toEnd(); }
}

start().catch((e) => { console.error(e); errors.push(String(e.stack || e)); boot.fail(e.noGraphics ? e.message : 'Something tore while the chart was being unrolled. Reload the page to try again.'); });

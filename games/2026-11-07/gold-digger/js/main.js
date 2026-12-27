// Gold Digger: the game shell. Fixed-step simulation (sim.js) + renderer (render.js), level flow, the general store,
// the journal of discoveries, tips, cinematics, the attract demo, the AI playthrough, scores and menus.
import { VERSION, STEP, T, BIOMES, LEVELS, DEPTHS, UPGRADES, TYPICAL_UP, DIFFICULTY, MEDALS, RELICS, FOSSILS, WONDERS, NOTES, CREATURES, RANKS, START, STRATA, REWARDS, MAX_PERKS, variantOf } from './config.js?v=28';
import { makeWorld, step, drainEvents, cloneWorld, carryOut } from './sim.js?v=28';
import { Builder, injectBuilder, CAVE_SCREENS, fmtS } from './builder.js?v=28';
import { decode, planId } from './build.js?v=28';
import { hash, findName } from './levelgen.js?v=28';
import { Autopilot } from './ai.js?v=28';
import { Renderer, pickQuality, LOOKS } from './render.js?v=28';
import { CALM } from './fx.js?v=28';
import { Audio } from './audio.js?v=28';
import { Input } from './input.js?v=28';
import { Scores, NO_POST, KINDS, boardId, rushScore, flush as flushScores, startScores } from './scores.js?v=28';
import { Recorder, Replay } from './replay.js?v=28';
import { FROZEN } from './winter.js?v=28';
import { Ghost, drawGhost, hideGhost } from './ghost.js?v=28';
import { Rival, RIVALS, RIVAL0 } from './rival.js?v=28';
import { CRITTERS, MINERALS, FISH, BUFFS, MODS, MOLE_LINES, SIGNS, comboMul, FOLK, TRADES, BUILDINGS, BUILD_COST, DOGS } from './content.js?v=28';
import { loadRide, rideFrame, rideEvent } from './cart.js?v=28';
import { makeRide, stepRide, drive } from './ride.js?v=28';
import { DrillGame, injectBore, BORE_SCREENS } from './boreui.js?v=28';
import { loadCamp, campFrame, campBuilt as campShow, STOPS } from './camp.js?v=28';
import { Hub, inject, dailyOf, dayKey } from './hub.js?v=28';

injectBuilder(); inject(); injectBore();   // the version 2 screens and HUD, added to the page before anything looks them up

const Q = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const store = { get(k, d) { try { const v = localStorage.getItem('gd.' + k); return v == null ? d : JSON.parse(v) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('gd.' + k, JSON.stringify(v)); } catch { /* private mode */ } } };
const FIXED = Q.has('fixed');

// ------------------------------------------------------------------ settings and saves
const settings = Object.assign({ music: 55, sfx: 85, voice: 90, talk: 'on', flash: 'full', shake: '1', tips: 'on', rumble: 'on', touch: 'auto', quality: 'auto', diff: 'normal', aiFrom: '0', aiDiff: 'normal', aiSpeed: '1' }, store.get('settings', {}));
const saveSettings = () => store.set('settings', settings);
const journal = Object.assign({ relic: [], fossil: [], wonder: [], note: [], creature: [], secret: 0, endless: [], cache: [], critter: [], mineral: [], fish: [], folk: [], stars: 0, jobs: 0, lamps: 0, counts: {}, starsBy: {}, life: {} }, store.get('journal', {}));
const saveJournal = () => { store.set('journal', journal); if (typeof checkUnlocks === 'function') checkUnlocks(); };
const camp = Object.assign({ fund: 800, lv: {} }, store.get('camp', {}));   // the camp on the surface: gold to build with, and the stage each building has reached
let medals = store.get('medals', []);
let reached = store.get('reached', 0);
const reachedLv = store.get('reachedLv', {});
let bests = store.get('bests', {});
let tipsSeen = store.get('tips', {});
let unlocks = store.get('unlocks', []);
const loadout = Object.assign({ lamp: null, pick: null, perks: [] }, store.get('loadout', {}));
const rewardOf = (k) => REWARDS.find((r) => r.key === k);
function applyLoadout() {
  const lamp = loadout.lamp && unlocks.includes(loadout.lamp) ? rewardOf(loadout.lamp) : null;
  const pick = loadout.pick && unlocks.includes(loadout.pick) ? rewardOf(loadout.pick) : null;
  loadout.perks = loadout.perks.filter((k) => unlocks.includes(k)).slice(0, MAX_PERKS);
  R.setLoadout({ lampCol: lamp ? lamp.col : null, pickMat: pick ? pick.mat : null, keen: loadout.perks.includes('keeneye') });
  store.set('loadout', loadout);
}
// anything newly earned is announced (in play) and kept
function checkUnlocks(quiet) {
  const fresh = [];
  for (const r of REWARDS) { if (unlocks.includes(r.key)) continue; const [h, n] = r.need(journal); if (h >= n) { unlocks.push(r.key); fresh.push(r); } }
  if (!fresh.length) return;
  store.set('unlocks', unlocks);
  if (quiet) return;
  const r = fresh[0];
  setTimeout(() => { popBanner('UNLOCKED', r.name + (fresh.length > 1 ? ` +${fresh.length - 1} MORE` : '') + ' · SEE THE LOCKER'); A.play('medal', { vol: 0.9 }); }, 1800);
}
const discoveries = () => journal.relic.length + journal.fossil.length + journal.wonder.length + journal.note.length + journal.creature.length + Math.min(journal.secret, 30) + journal.endless.length + (journal.cache || []).length + journal.critter.length + journal.mineral.length + journal.fish.length + journal.folk.length;
const some = (n, w) => `${n} ${w}${n === 1 ? '' : 'S'}`;
// redraw a screen and leave the keyboard's choice where it was
function keepSel(fn) { const i = menuItems().findIndex((b) => b.classList.contains('sel')); fn(); if (i < 0) return; const m = menuItems(); if (m.length && !m.some((b) => b.classList.contains('sel'))) m[Math.min(i, m.length - 1)].classList.add('sel'); }
const rankName = () => { let r = RANKS[0][1]; for (const [n, name] of RANKS) if (discoveries() >= n) r = name; return r; };

// ------------------------------------------------------------------ setup
const q = pickQuality(settings.quality === 'auto' ? null : settings.quality);
const canvas = $('gl');
const R = new Renderer(canvas, q);
R.sfx = (n, o) => A.play(n, o);
const A = new Audio('./');
const I = new Input();
const rec = new Recorder();
const boards = {};
const board = (kind, diff, day = dayKey()) => { const k = boardId(kind, diff, day); return boards[k] || (boards[k] = new Scores(k, kind)); };
const kindOf = (run) => (run.daily ? 'daily' : ['rush', 'hoard', 'frost', 'endless', 'race'].includes(run.mode) ? run.mode : 'campaign');
// the score to beat, shown at the top right: every way to play has its own
const bestFor = (run) => { if (run.cave) return 0; const k = kindOf(run), s = store.get(k, null); return k === 'daily' ? ((store.get('daily', {}).days || {})[run.daily] || {}).s || 0 : k === 'campaign' || k === 'endless' ? board(k, run.diff).best() : (s && s.s) || 0; };
const dayBefore = (k) => { const [y, m, d] = k.split('-').map(Number); return dayKey(new Date(y, m - 1, d - 1)); };
let ini = ['A', 'A', 'A'], iniOpen = false, iniFor = null, iniAt = 0;   // the letters being entered for a score (see askIni)
const G = { state: 'boot', screen: 'title', mode: 'title', W: null, run: null, acc: 0, slow: 1, slowT: 0, replay: null, clip: null, idleT: 0, demoT: 0, ap: null, paused: false, tipT: 0, findT: 0, transT: 0, levelT: 0, newMedals: [] };
window.__gd = { G, R, A, I, VERSION, settings, journal };
const caves = new Builder({ store, show: (n) => show(n), screen: () => G.screen, play: playCave, sound: (n, o) => A.play(n, o), medal: (k) => award(k), url: () => location.origin + location.pathname });
const drill = new DrillGame({ R, A, I, G, store, settings, fixed: FIXED, show: (n, p) => show(n, p), award: (k) => award(k), board: (k) => board(k), askIni: (...a) => askIni(...a), seed: () => (Q.has('seed') ? +Q.get('seed') : randSeed()), camp: (v) => { camp.fund += v; store.set('camp', camp); },
  hideHud() { for (const k of ['hud', 'bossbar', 'letterbox', 'find', 'tut', 'demo-badge', 'tb-pause', 'tb-map']) $(k).classList.add('hidden'); document.querySelectorAll('.bub').forEach((b) => b.remove()); } });
const hub = new Hub({ caveBox: () => drill.box() + caves.box(), ghost: () => G.state === 'play' ? G.ghost : null, rival: () => G.state === 'play' ? G.rival : null, G, R, A, I, store, settings, journal, discoveries: () => discoveries(), unlocks: () => unlocks, medals: () => medals, bests: () => bests, openTo: (d) => openTo(d), startAt(d, l) { A.play('uiok'); startCampaign(d, { level: l }); }, findName,
  camp: () => camp, campBuilt: () => campBuilt(), rushOpen: () => rushOpen(),
  supply: (k) => supply(k), buySupply: (k) => buySupply(k), stoneCost: () => stoneCost(), betList: () => betList(), jar: () => jar(), addJar: (v) => addJar(v), pansLeft: () => pansLeft(), usePan: () => usePan(), takings: () => takings() });

function applySettings() {
  A.vol.music = settings.music / 100; A.vol.sfx = settings.sfx / 100; A.vol.voice = settings.voice / 100; A.applyVolumes();
  CALM.on = settings.flash === 'reduced';
  R.view.shake = +settings.shake;
  const touch = settings.touch === 'on' || (settings.touch === 'auto' && I.isTouch);
  I.touchOn = touch; I.rumbleOn = settings.rumble !== 'off';
  $('title-best').textContent = 'BEST ' + (board('campaign', settings.diff).best() || 0).toLocaleString();
  document.querySelectorAll('[data-opt]').forEach((seg) => { const k = seg.dataset.opt; seg.querySelectorAll('button').forEach((b) => b.classList.toggle('on', String(settings[k]) === b.dataset.v)); });
  document.querySelectorAll('[data-set]').forEach((r) => { r.value = settings[r.dataset.set]; });
  $('diff-desc').textContent = (DIFFICULTY[settings.diff] || DIFFICULTY.normal).desc;
}
function resize() { R.resize(innerWidth, innerHeight); }
addEventListener('resize', resize);
resize();

// ------------------------------------------------------------------ screens
const SCREENS = [...CAVE_SCREENS, ...BORE_SCREENS, 'title', 'depths', 'shop', 'results', 'journal', 'map', 'scores', 'medals', 'options', 'help', 'pause', 'museum', 'locker', 'report', 'pan', 'ai', 'basecamp', 'cartend', 'racecard'];
let screenStack = [];
function show(name, push = false) {
  if (iniOpen && name !== iniFor.scr) submitIni();
  if (push && G.screen) screenStack.push(G.screen); else if (!push) screenStack = [];
  G.screen = name; if (name) { clearTimeout(G.descTimer); $('descend').classList.add('hidden'); }   // (the level's title card never lies over a screen)
  for (const s of SCREENS) $(s).classList.toggle('hidden', s !== name);
  document.body.classList.toggle('paused', name === 'pause'); if (name) hub.aiBar(null);
  if (name === 'title') refreshTitle();
  if (name === 'journal') { drawJournal(); $('j-museum').classList.toggle('hidden', G.state !== 'title'); }
  if (name === 'map') drawMap();
  if (name === 'scores') drawScores();
  if (name === 'medals') drawMedals();
  if (name === 'locker') drawLocker();
  if (name === 'depths') hub.depths();
  if (name === 'pan') hub.panOpen();
  if (name === 'cavelist') caves.shelf();
  hub.fill();
  firstSel();
}
function back() {
  A.play('uiback', { vol: 0.5 });
  if (G.state === 'museum' && G.screen === 'locker') { G.lockerFromMuseum = false; show('museum'); drawMuseum(); return; }
  if (G.state === 'museum' || G.state === 'basecamp') { toTitle(); return; }
  const prev = screenStack.pop();
  if (prev) { G.screen = null; show(prev, false); screenStack = screenStack; return; }
  show(G.state === 'paused' ? 'pause' : 'title');
}
function firstSel() {
  const scr = $(G.screen); if (!scr) return;
  document.querySelectorAll('.screen .sel').forEach((e) => e.classList.remove('sel'));
  if (I.lastKind !== 'pad' && I.lastKind !== 'key') return;
  if (G.screen === 'basecamp' || G.screen === 'museum') return;   // (left and right walk there; up and down pick a button)
  const b = scr.querySelector('.mbtn.primary:not(.hidden), .mbtn:not(.hidden), .upg, .sec:not([disabled])');
  if (b) b.classList.add('sel');
}
function refreshTitle() {
  $('ver').textContent = VERSION;
  $('j-sub').textContent = `${discoveries()} discover${discoveries() === 1 ? 'y' : 'ies'}`;
  $('med-sub').textContent = `${medals.length} / ${MEDALS.length}`;
  $('lk-sub').textContent = `${unlocks.length} / ${REWARDS.length} unlocked`;
  $('rank').textContent = rankName();
  $('title-best').textContent = 'BEST ' + (board('campaign', settings.diff).best() || 0).toLocaleString();
  applySettings();
  const dd = store.get('daily', {}); if (dd.streak && dd.last !== dayKey() && dd.last !== dayBefore(dayKey())) { dd.streak = 0; store.set('daily', dd); }
  hub.title(); drawTitleWorld();
}

// ------------------------------------------------------------------ runs and levels
const randSeed = () => (Q.has('seed') ? +Q.get('seed') : (Date.now() ^ (Math.random() * 1e9)) >>> 0);
function startCampaign(depth = 0, o = {}) {
  G.newMedals = [];
  A.unlock();
  const up = { ...(TYPICAL_UP[o.mode === 'frost' ? 1 : depth] || {}) };
  const run = { cave: o.cave || null, mode: o.mode || 'campaign', diff: o.diff || settings.diff, depth, level: o.level || 0, endlessN: 0, seed: o.seed ?? randSeed(), purse: o.purse ?? (o.auto || o.cave || o.mode === 'daily' ? 0 : takeJar()), up, carry: { up }, mods: o.mods || [], daily: o.daily || null, route: [], items: [],
    auto: o.auto || null, watch: o.mode === 'playthrough' || !!o.watch, startDepth: depth, medals: [], noHitLevel: true, finds: 0, gold: 0 };
  if (depth > 0) { const D = DIFFICULTY[run.diff]; run.carry.dyn = START.dyn + 2 * (up.satchel || 0); run.carry.flares = START.flares + 2 * (up.pouch || 0); }
  if (run.mode === 'hoard') { run.level = LEVELS; run.carry.lives = 0; }
  outfit(run);
  G.run = run; G.mode = run.mode;
  if (!run.auto && !run.cave) { journal.life.runs = (journal.life.runs || 0) + 1; store.set('journal', journal); }
  loadLevel();
}
// what the camp sends you out with (never on the Daily Dig, the Guardian Rush or an AI run: those are the same for everyone)
function outfit(run) {
  run.solo = !!run.daily || run.mode === 'rush' || run.mode === 'frost' || run.mode === 'hoard' || run.mode === 'race' || !!run.cave; run.camp = run.auto || run.solo ? null : { ...camp.lv };
  if (run.mode === 'race') { const up = run.up = { ...TYPICAL_UP[run.depth] }; run.purse = 0; run.carry = { up, lives: 2, dyn: START.dyn + 2 * (up.satchel || 0), flares: START.flares + 2 * (up.pouch || 0) }; }
  if (run.cave) { run.up = {}; run.carry = { up: run.up, lives: 2, dyn: START.dyn, flares: START.flares }; }
  if (!run.camp) return;
  const c = run.carry, L = run.camp; if (L.powder) c.dyn = (c.dyn ?? START.dyn) + L.powder; if (L.lamps) c.flares = (c.flares ?? START.flares) + L.lamps;
  if (L.doctor >= 3) c.lives = Math.max(1, START.lives + (DIFFICULTY[run.diff] || DIFFICULTY.normal).lives) + 1;
}
// all five guardians in a row: set gear, a clock, and a few hearts back in between
const rushOpen = () => reached >= 1 || medals.includes('first-depth');
function startRush() { if (rushOpen()) startCampaign(0, { level: LEVELS, mode: 'rush', purse: 0 }); }
// the holiday special: three frozen levels of its own
function startHoard() { startCampaign(0, { mode: 'hoard', purse: 0 }); }
function startFrost() { startCampaign(2, { mode: 'frost', purse: 0 }); }
// the Claim Race: five rivals in a row, one heat in each depth
function startRace() { startCampaign(0, { mode: 'race', level: 1, purse: 0 }); }
function openRace() { if (G.state !== 'title') return; hub.raceCard({ k: 0 }); show('racecard', true); }
// a cave from the builder: N says what it is and where it came from (builder.js)
function playCave(P, N) { startCampaign(P.b, { cave: { ...N, P }, level: 1, seed: 1, purse: 0, mode: 'cave', diff: 'normal', auto: N.auto ? 'demo' : null, watch: !!N.auto }); }
function caveDone(won) {
  const W = G.W, run = G.run, N = run.cave, L = G.caveLoot || []; if (G.state !== 'play' && G.state !== 'between' && G.state !== 'paused') return; const got = L.filter((l) => l.got).length;
  A.stopLoops(); A.muffle(false); if (A.ctx) A.sting(won ? 'clear' : 'over');
  const r = { won, t: Math.round(W.t * 10) / 10, got, of: L.length, all: got === L.length, gold: W.stats.gold, cause: W.over ? W.players[0].cause : '', auto: !!run.auto }; const P = N.P, M = { ...N, auto: false };
  const gone = r.auto && !won && !W.over; toTitle(); M.P = P; if (gone) caves.card(M); else caves.done(M, r);   // (skipped: neither won nor lost)
}
// your heat is over: up the shaft, out of lives, or caught by the whistle. The rival gets what is left of the clock first
function raceEnd() {
  const W = G.W, run = G.run, V = G.rival, k = V.k; G.state = 'between'; A.stopLoops(); hub.hush();
  if (V.whistle && !W.clear && !W.over) popBanner('THE WHISTLE BLOWS', 'HALF YOUR GOLD STAYS BELOW'); else if (W.clear) { const n = V.done === 'clear' ? '' : `${V.R.name} IS STILL DIGGING`; if (n) popBanner('YOU ARE OUT FIRST', n); }
  const go = () => { if (G.run !== run || G.W !== W || G.state !== 'between') return; if (!V.finish(W, FIXED ? 1e9 : 700)) { setTimeout(go, 12); return; } finish(); };
  const finish = () => {
    const x = V.result(W); V.ev.length = V.words.length = 0; run.raceTotal = (run.raceTotal || 0) + x.me; (run.raceLog = run.raceLog || []).push({ won: x.won, me: x.me, it: x.it }); run.beat = x.won ? k + 1 : k; run.won = x.won && k === 4;
    const L = journal.life; L.rivals = Math.max(L.rivals || 0, run.beat); L.shaken = (L.shaken || 0) + V.lost; run.route.push({ n: String(k + 1), b: W.biome, s: x.won ? 1 : 0 }); bank(W, W.clear);
    if (x.won) award('race1'); if (run.won) award('race5'); if (L.shaken >= 10000) award('wallop');
    G.state = 'report'; G.after = x.won && k < 4 ? () => { run.depth++; outfit(run); transition(); } : () => { G.state = 'results'; showResults(run.won); };
    if (A.ctx) A.sting(x.won ? 'clear' : 'over'); touchUI(); hub.raceCard({ k, x, W, V, run }); show('racecard');
  };
  if (FIXED) go(); else setTimeout(go, W.clear ? 1400 : 2200);
}
// what a rival shouts: over their head when you can see them, with their picture when you cannot
function rivalSays(V, W, text) {
  const S = V.pose(W.M), [x, y] = R.toScreen(S.x, S.y + 1); if (x > 20 && x < innerWidth - 20 && y > 90 && y < innerHeight - 10) hub.bubble(V.R.name, text, () => [V.S.x, V.S.y + 2.05], 3400); else hub.toast('miner', RIVAL0 + V.k, V.R.name, text, V.R.title, 3400);
}
// one fixed level a day, with a good twist and a bad one
function startDaily() {
  const D = dailyOf(dayKey());
  startCampaign(D.depth, { level: D.level, seed: D.seed, mods: D.mods, mode: 'daily', daily: D.key, diff: 'normal' });
}
function startEndless(o = {}) {
  G.newMedals = [];
  A.unlock();
  const run = { mode: 'endless', diff: o.diff || settings.diff, depth: 0, level: 0, endlessN: o.n || 0, seed: o.seed ?? randSeed(), purse: o.auto ? 0 : takeJar(), up: {}, carry: { up: {} }, auto: o.auto || null, watch: !!o.watch, medals: [], finds: 0, gold: 0, mods: [], route: [], items: [] };
  outfit(run);
  G.run = run; G.mode = 'endless';
  if (!run.auto) { journal.life.runs = (journal.life.runs || 0) + 1; store.set('journal', journal); }
  loadLevel();
}
const dogCoat = () => { const r = loadout.dog && unlocks.includes(loadout.dog) ? rewardOf(loadout.dog) : null; return r ? r.coat : 0; };
function levelSeed(run) { return hash(run.seed, run.depth, run.level, run.endlessN) >>> 0; }
function loadLevel() {
  const run = G.run;
  run.carry.up = run.up;
  run.carry.camp = run.camp || null;
  if (run.camp && run.camp.doctor && run.carry.hp !== undefined) run.carry.hp += Math.min(2, run.camp.doctor);   // the infirmary: a heart or two mends on the ride down
  run.carry.perks = run.auto || run.solo ? [] : loadout.perks.slice();
  run.carry.dog = run.mode === 'hoard' ? null : run.mode === 'frost' && !run.auto ? (loadout.dog === 'none' ? null : dogCoat()) : loadout.dog === 'none' && !run.auto && !run.solo ? null : run.solo || run.auto ? 0 : dogCoat();
  run.carry.purse = run.purse;
  // a scorched map from the store: one detour to the dragon, and then the level that was due
  const det = run.detour = !!run.map; run.map = false;
  const mods = det ? [] : [...(run.mods || []), ...(run.nextMods || [])]; if (!det) run.nextMods = null;
  // now and then the whole level is full of moon dust (never for the AI, whose jumps are planned at normal weight)
  if (!det && !run.auto && !run.solo && !run.daily && (run.mode === 'campaign' || run.mode === 'endless') && (run.mode === 'endless' ? run.endlessN % 5 !== 4 : run.level < LEVELS && run.depth + run.level > 0) && (levelSeed(run) >>> 7) % 8 === 0) mods.push('moon');
  const spec = run.cave ? { seed: parseInt(planId(run.cave.P).slice(2), 36) >>> 0 || 1, mode: 'cave', diff: 'normal', depth: run.cave.P.b, level: 1, endlessN: 0, plan: run.cave.P, carry: run.carry, mods: [] } : det ? { seed: levelSeed(run) ^ 0xd4a6, mode: 'hoard', detour: true, diff: run.diff, depth: 0, level: LEVELS, endlessN: 0, carry: { ...run.carry, lives: 0, dog: null }, mods } : { seed: levelSeed(run), mode: ['endless', 'frost', 'hoard'].includes(run.mode) ? run.mode : 'campaign', diff: run.diff, depth: run.depth, level: run.level, endlessN: run.endlessN, carry: run.mode === 'hoard' ? { ...run.carry, lives: 0 } : run.carry, mods }, W = makeWorld(spec);
  { const g = store.get('ghost', null); G.ghost = run.daily ? new Ghost(g && g.k === run.daily && g.v === VERSION && g.d.length > 40 ? g : null, { ...spec, carry: JSON.parse(JSON.stringify(run.carry)) }, levelSeed(run)) : null; G.ghostSaid = 0; G.rival = run.mode === 'race' ? new Rival(run.depth, spec, W, levelSeed(run)) : null; }
  G.caveLoot = run.cave ? W.loot.filter((l) => ['gold', 'gem', 'chest'].includes(l.k)) : null;
  G.W = W; G.way = null; G.news = new Set(); G.after = null; G.state = 'play'; G.paused = false; G.acc = 0; G.levelT = 0; G.slow = 1; G.slowT = 0; if (A.ctx) A.setRate(1); G.replay = null; G.clip = null; G.medal0 = G.newMedals.length;
  rec.reset();
  R.load(W);
  G.ap = run.auto && !run.hands ? new Autopilot(run.auto, levelSeed(run) & 0xffff) : null;
  $('letterbox').classList.add('hidden'); $('tut').classList.add('hidden'); $('find').classList.add('hidden'); $('caption').classList.add('hidden'); G.findT = 0; I.taps.clear();
  show(null);
  for (const s of SCREENS) $(s).classList.add('hidden');
  G.screen = null;
  $('hud').classList.remove('hidden');
  hub.warm(W); hub.startLevel(W);
  $('bossbar').classList.toggle('hidden', !W.boss && !W.hoard); document.body.classList.toggle('hoard', !!W.hoard);
  const bossName = W.frost ? FROZEN.bossName : BIOMES[W.depth].bossName;
  if (W.boss) $('boss-name').textContent = bossName;
  const B = BIOMES[W.biome];
  const dname = run.cave ? run.cave.P.name : W.hoard ? 'THE DRAGON\'S HOARD' : W.frost ? 'THE FROZEN MINE' : W.endless ? `${STRATA[Math.floor(W.endlessN / 3) % STRATA.length]} ${B.name.split(' ').pop()}` : B.name;
  $('depth-name').textContent = dname;
  $('level-name').textContent = run.cave ? (run.auto ? 'THE AI TRIES IT' : run.cave.par ? `TIME TO BEAT ${fmtS(run.cave.par)}` : { made: 'DRAWING OFFICE', sent: 'SENT TO YOU' }[run.cave.src] || 'YOUR OWN CAVE') : W.hoard ? 'ONE CAVE · ONE CHANCE' : run.daily ? `DAILY DIG · ${run.daily}` : run.mode === 'race' ? `CLAIM RACE · RIVAL ${W.depth + 1} OF 5` : run.mode === 'rush' ? `BOSS RUSH · ${W.depth + 1} OF ${DEPTHS}` : W.frost ? `${FROZEN.levels[W.level]} · ${W.level + 1} OF 4` : W.endless ? `THE ENDLESS DEEP · LEVEL ${W.endlessN + 1}` : W.boss ? `DEPTH ${W.depth + 1} · THE GUARDIAN` : `DEPTH ${W.depth + 1} · LEVEL ${W.level + 1}`;
  const hi = bestFor(run);
  $('hiscore').textContent = hi.toLocaleString(); $('hi-lbl').textContent = run.cave ? 'TREASURE' : 'BEST';
  if (run.cave) descendCard(dname, $('level-name').textContent, run.cave.about || 'Drawn by hand. Mind the smudges.'); else if (G.rival) descendCard(dname, `AGAINST ${G.rival.R.name}`, G.rival.R.about); else descendCard(dname, W.hoard ? 'TAKE WHAT YOU DARE' : W.boss ? bossName : W.endless ? `LEVEL ${W.endlessN + 1}` : `LEVEL ${W.level + 1} OF ${LEVELS}`, W.hoard ? 'She is a light sleeper.' : W.boss ? (W.frost ? 'Bow, or bring a pick.' : 'Something is waiting at the bottom of the shaft.') : W.frost ? ['Mind the ice. It minds nobody.', 'Somebody has been wrapping.', 'One more tree to light.'][W.level] : (B.levels[variantOf(W.M)] || B.sub).charAt(0) + (B.levels[variantOf(W.M)] || B.sub).slice(1).toLowerCase());
  // music and the old prospector (rarely)
  A.playMusic(W.endless || W.hoard ? 'deep' : B.music);
  if (A.ctx) A.setBed('amb', B.amb, 0.32);
  if ((!run.auto || run.watch) && !W.hoard) {
    if (!run.cave && !W.endless && W.level === 0 && !W.boss) say(W.depth === 0 ? 'v_begin' : 'v_d' + (W.depth + 1), 2.5);
    if (W.endless && run.endlessN === 0) say('v_deep', 2.5);
  }
  if (!W.endless && !run.auto && !run.solo && !W.hoard) { reached = Math.max(reached, W.depth); store.set('reached', reached); if (W.level > (reachedLv[W.depth] || 0)) { reachedLv[W.depth] = W.level; store.set('reachedLv', reachedLv); } }
  run.levelHits = W.stats.hits;
  touchUI();
  G.tipT = 0;
}
function descendCard(a, b, c) {
  const d = $('descend');
  d.querySelector('.d1').textContent = a; d.querySelector('.d2').textContent = b; d.querySelector('.d3').textContent = c;
  d.classList.remove('hidden'); d.style.opacity = 1; d.style.transition = 'none';
  clearTimeout(G.descTimer);
  G.descTimer = setTimeout(() => { d.style.transition = 'opacity 1.2s'; d.style.opacity = 0; G.descTimer = setTimeout(() => d.classList.add('hidden'), 1300); }, FIXED ? 10 : G.run && !G.run.auto ? 4200 : 2600);
}
function say(name, delay = 0) { if (settings.talk !== 'on' || !A.ctx) return; A.say(name, { delay }); }

// the haul counts for the records, wherever the visit started from
function hoardDone(W, won) {
  const run = G.run, H = W.hoard, haul = W.purse - H.p0, kept = won ? haul : Math.round(haul / 2), HB = store.get('hoard', { s: 0, w: 0 });
  if (!run.auto) { run.hoardBest = kept > HB.s; store.set('hoard', { s: Math.max(HB.s, kept), w: HB.w + (won ? 1 : 0) }); if (won && haul >= 10000) award('hoard1'); if (won && H.crown && !H.woke) award('hoard2'); }
  return { haul, kept };
}
// back from a detour to the dragon: alive or singed, the expedition goes on
function detourDone(won) {
  const W = G.W, run = G.run, P = W.players[0], c = run.carry, { haul, kept } = hoardDone(W, won); G.state = 'between'; bank(W, won); A.stopLoops(); A.sting(won ? 'clear' : 'over');
  c.hat = c.hat && P.helmet > 0 ? 1 : 0; run.purse = W.hoard.p0 + kept; c.score = (c.score || 0) + (won ? W.score - (c.score || 0) : Math.round((W.score - (c.score || 0)) / 2)); c.hp = Math.max(won ? 1 : 2, P.hp); c.dyn = P.dyn; c.flares = P.flares; c.oil = Math.max(60, P.oil);
  popBanner(won ? (W.hoard.woke ? 'OUT WITH SINGED BOOTS' : 'SHE NEVER KNEW') : 'SINGED, BUT ALIVE', won ? `${haul.toLocaleString()} GOLD CARRIED OFF` : `HALF THE GOLD DROPPED · ${kept.toLocaleString()} KEPT`);
  setTimeout(() => { if (G.run === run && G.state === 'between') transition(); }, FIXED ? 0 : 2600);
}
function levelDone() {
  if (G.run && G.run.cave) { caveDone(!!G.W.clear); return; }
  if (G.rival) { raceEnd(); return; }
  const W = G.W, run = G.run;
  if (W.hoard && run.detour) { detourDone(true); return; }
  if (W.hoard) { G.state = 'results'; run.won = true; showResults(true); return; }
  G.state = 'between';
  // bests and medals
  const key = `${run.diff}:${W.endless ? 'e' + W.endlessN : W.depth + '.' + W.level}`;
  const b = bests[key] || {}, stars = W.jobs.filter((j) => j.done).length;
  const before = { ...b };
  if (!run.solo && !run.auto) { if (!b.t || W.t < b.t) b.t = Math.round(W.t * 10) / 10; if (!b.s || W.score > b.s) b.s = W.score; bests[key] = b; store.set('bests', bests); }
  if (!run.auto) {
    if (W.stats.hits === run.levelHits && !W.stats.deaths && !W.boss) award('nohit');
    if (W.M.totalGold && W.stats.goldGot >= W.M.totalGold) award('allgold');
    if ((W.stats.seenPct || 0) >= 0.95) award('explorer');
    if (W.boss && run.mode !== 'rush' && !W.frost) award(['first-depth', 'glow', 'geode', 'drowned', 'heart'][W.depth]);
    if (W.endless && W.endlessN + 1 >= 10) award('endless10');
  }
  run.purse = W.purse;
  run.carry = carryOut(W);
  run.carry.up = run.up;
  let bet = null;
  if (run.bet) { bet = { text: run.bet.text, pay: run.bet.pay, won: !!run.bet.test(W) }; if (bet.won) run.purse += bet.pay; run.bet = null; }
  run.bets = null;
  if (run.auto) { run.seenGifts = (run.seenGifts || 0) + (W.tally.gift || 0); run.seenTrees = (run.seenTrees || 0) + (W.tally.tree || 0); nextLevel(); return; }
  if (run.mode === 'rush') run.rushT = (run.rushT || 0) + W.t;
  bank(W, true);
  run.route.push({ n: W.endless ? String(W.endlessN + 1) : `${W.depth + 1}-${W.boss ? '☠' : W.level + 1}`, b: W.biome, s: stars });
  run.stars = (run.stars || 0) + stars;
  if (run.daily) { saveDaily(W, stars); logRun(W); }
  const next = run.daily ? 'See the world board for today' : W.frost ? (W.boss ? 'Up to the snow and the stars' : `On to ${FROZEN.levels[W.level + 1].toLowerCase()}`) : run.mode === 'rush' ? (W.depth >= DEPTHS - 1 ? 'That was all of them' : `${BIOMES[W.depth + 1].bossName} is next · ${fmtT(run.rushT)} so far`) : W.endless ? ((W.endlessN + 1) % 3 === 0 ? 'A trading post is close' : `On to level ${W.endlessN + 2}`) : W.boss ? (W.depth >= DEPTHS - 1 ? 'See what is under the mountain' : 'To the general store') : W.level + 1 >= LEVELS ? 'The guardian is waiting' : `${BIOMES[W.depth].name} · level ${W.level + 2}`;
  G.state = 'report'; G.after = run.daily ? () => { G.state = 'results'; run.won = true; showResults(true); } : nextLevel;
  setTimeout(() => {
    if (G.state !== 'report') return; touchUI();
    hub.report({ last: !!run.daily || (W.boss && (W.frost || (!W.endless && W.depth >= DEPTHS - 1))), W, stars, sent: W.sent, best: run.solo ? null : before.t ? before : { t: W.t }, news: G.news, next, bet, medals: G.newMedals.slice(G.medal0), label: $('level-name').textContent, name: W.boss ? (W.frost ? FROZEN.bossName : BIOMES[W.depth].bossName) + ' IS DOWN' : $('depth-name').textContent });
    show('report');
  }, FIXED ? 0 : 900);
}
// everything a level earned goes into the lifetime records, once, whether it was finished or not
const LIFE = ['smash', 'lamps', 'critter', 'geode', 'chime', 'rat', 'cart', 'shrine', 'fish', 'chute', 'bounce', 'wares', 'veins', 'wisp', 'stew', 'buff', 'rescue', 'bell', 'gilt', 'mimic', 'spider', 'bore', 'dog', 'idol', 'outrun', 'gift', 'snowman', 'tree', 'hook', 'zip', 'cups'];
function bank(W, cleared) {
  const run = G.run; if (!run || run.auto || run.cave || !W || G.banked === W) return; G.banked = W;
  const L = journal.life, add = (k, v) => { if (v) L[k] = (L[k] || 0) + v; }, t = W.tally || {}, jobs = (W.jobs || []).filter((j) => j.done).length;
  run.tally = run.tally || {}; for (const k of LIFE) { add(k, t[k]); run.tally[k] = (run.tally[k] || 0) + (t[k] || 0); }
  add('kills', W.stats.kills); add('gold', W.stats.gold); add('time', Math.round(W.t)); add('deaths', W.stats.deaths); if (cleared) add('levels', 1); if (W.sweep) add('sweeps', 1); if (cleared && W.boss) add('bosses', 1);
  L.streak = Math.max(L.streak || 0, W.comboBest || 0); run.kills = (run.kills || 0) + W.stats.kills; run.jobs = (run.jobs || 0) + jobs;
  journal.jobs += jobs; journal.lamps += t.lamps || 0;
  // a quarter of the gold goes up to the camp, and the miners who live there earn for it too
  { const v = Math.round(W.stats.gold * 0.25) + (cleared ? journal.folk.length * 25 : 0) + (t.rescue || 0) * 300; if (v) { camp.fund += v; W.sent = v; run.sent = (run.sent || 0) + v; store.set('camp', camp); } }
  if (cleared && !W.endless && !run.solo) { const k = W.depth + '.' + W.level; journal.starsBy[k] = Math.max(journal.starsBy[k] || 0, jobs); journal.stars = Object.values(journal.starsBy).reduce((a, b) => a + b, 0); }
  saveJournal();
  if (L.bell >= 3) award('bell3'); if (L.gilt >= 3) award('gilt3'); if (L.mimic) award('mimic1'); if (L.bore >= 250) award('bore250'); if (L.dog >= 10) award('dog10'); if (L.outrun) award('outrun1'); if (L.hook >= 50) award('hook50'); if (L.zip >= 10) award('zip10'); if (L.cups >= 12) award('cups12'); if (L.spider >= 15) award('spider15');
  if (W.sweep) award('sweep'); if (journal.jobs >= 25) award('jobs25'); if (journal.stars >= 45) award('stars45'); if (L.streak >= 25) award('streak25'); if (L.rat >= 5) award('ratking'); if (L.chime >= 5) award('maestro'); if (journal.lamps >= 50) award('lamps50'); if (L.smash >= 200) award('smash200');
}
function saveDaily(W, stars) {
  if (G.run.dailySaved) return; G.run.dailySaved = true;   // (the report and the results both come by here)
  const D = store.get('daily', {}), k = G.run.daily; D.days = D.days || {}; const r = D.days[k] || { s: 0, j: 0 };
  if (G.ghost) {
    if (W.score > r.s && W.score > 0) store.set('ghost', { k, v: VERSION, ...G.ghost.save(W) });
    if (G.ghost.who === 'foreman' && W.clear && W.score > G.ghost.score) award('foreman1'); if (W.clear && W.score > (G.ghost.d ? G.ghost.d[G.ghost.d.length - 1] : G.ghost.score)) { journal.life.ghost = (journal.life.ghost || 0) + 1; store.set('journal', journal); }
  }
  r.s = Math.max(r.s, W.score); r.j = Math.max(r.j, stars); D.days[k] = r;
  if (D.last !== k) { D.streak = D.last === dayBefore(k) ? (D.streak || 0) + 1 : 1; D.last = k; }
  for (const old of Object.keys(D.days).sort().slice(0, -30)) delete D.days[old];
  store.set('daily', D); if (D.streak >= 3) award('daily3');
}
// the last few expeditions, for the scores screen
function logRun(W) {
  const run = G.run, race = run && run.mode === 'race'; if (!run || run.auto || run.cave || run.logged || !W || !(race ? run.raceTotal : W.score)) return; run.logged = true;
  const w = race ? `CLAIM RACE · BEAT ${run.beat || 0} OF 5` : W.hoard && !run.detour ? `DRAGON'S HOARD · ${run.won ? 'GOT AWAY' : 'TOASTED'}` : run.detour ? `DEPTH ${run.depth + 1} · THE DRAGON'S CAVE` : run.daily ? 'DAILY DIG' : run.mode === 'rush' ? `BOSS RUSH · ${run.won ? 'ALL FIVE' : W.depth + ' DOWN'}` : W.frost ? `FROZEN MINE · ${run.won ? 'THE KING IS DOWN' : 'LEVEL ' + (W.level + 1)}` : W.endless ? `ENDLESS · LEVEL ${W.endlessN + 1}` : run.won ? 'REACHED THE HEART' : `DEPTH ${W.depth + 1} · ${W.isBoss ? 'GUARDIAN' : 'LEVEL ' + (W.level + 1)}`;
  store.set('runs', [{ d: dayKey().slice(5), w, s: race ? run.raceTotal : W.score }, ...store.get('runs', [])].slice(0, 8));
}
function nextLevel() {
  const W = G.W, run = G.run;
  G.state = 'between';
  if (W.endless) {
    run.endlessN++;
    if (run.endlessN % 3 === 0) { if (!run.auto || run.watch) startCart({ biome: W.biome ?? 0, len: 760 + Math.min(500, run.endlessN * 20), run }); else toStore(); }
    else transition();
    return;
  }
  if (run.mode === 'rush') {
    if (W.depth >= DEPTHS - 1) { victory(); return; }
    run.depth++; run.up = { ...TYPICAL_UP[run.depth] }; const c = run.carry; c.hp = (c.hp || 1) + 2; c.oil = 999; c.dyn = Math.max(c.dyn || 0, 4); c.flares = Math.max(c.flares || 0, 3); transition(); return;
  }
  if (run.mode === 'frost' && W.boss) { victory(); return; }
  if (W.boss) {
    if (W.depth >= DEPTHS - 1) { victory(); return; }
    run.depth++; run.level = 0;
    if (!run.auto || run.watch) { startCart({ biome: run.depth, len: 760 + run.depth * 60, run }); return; }
    toStore(); return;
  }
  run.level++;
  transition();
}
function toStore() {
  const run = G.run; if (run.mode === 'endless') { openShop('A TRADING POST', 'EVEN DOWN HERE SOMEBODY SELLS LAMP OIL'); return; } {
    openShop('THE GENERAL STORE', `${BIOMES[run.depth - 1].bossName} IS DOWN · SPEND YOUR GOLD BEFORE ${BIOMES[run.depth].name}`);
  }
}
// ------------------------------------------------------------------ the runaway cart: down to the next depth after a guardian, or for its own sake from the title
function startCart(o) {
  const tok = G.cartTok = {}; A.unlock(); $('fade').dataset.t = o.run ? 'THE CART BREAKS LOOSE' : 'CLIMB IN'; $('fade').classList.add('on'); if (!o.run) { G.state = 'between'; G.mode = 'title'; }
  setTimeout(() => {
    if (G.cartTok !== tok || (!o.run && G.state !== 'between')) { $('fade').classList.remove('on'); $('fade').dataset.t = ''; return; }
    const B = BIOMES[o.biome], ai = !!(o.run && o.run.auto && !o.run.hands); G.ride = makeRide({ seed: o.seed ?? randSeed(), len: o.len || 0, biome: o.biome }); G.rideO = o; G.rideAcc = 0; G.rideIn = {}; G.rideAI = ai; G.ridePaused = false; G.rideCoin = 0;
    A.stopLoops(); show(null); $('hud').classList.add('hidden'); $('bossbar').classList.add('hidden'); $('letterbox').classList.add('hidden'); $('find').classList.add('hidden'); $('tut').classList.add('hidden'); $('demo-badge').classList.add('hidden'); document.querySelectorAll('.bub').forEach((b) => b.remove());
    G.state = 'cart'; loadRide(R, G.ride, o.biome); $('cartui').classList.remove('hidden'); $('cart-pause').classList.add('hidden'); touchUI();
    cartBig('HOLD ON!', o.len ? (o.run && o.run.mode === 'endless' ? 'DOWN TO THE TRADING POST' : `DOWN TO ${B.name}`) : 'THREE BUMPS AND YOU ARE OUT', 2600); const k = I.lastKind, h = $('cart-hint'); h.style.opacity = 1; h.innerHTML = ai ? 'THE AI HAS THE BRAKE' : k === 'touch' ? '<b>SWIPE</b> to change track, jump and duck · <b>TAP</b> to jump' : k === 'pad' ? '<b>STICK</b> to change track and duck · <b>A</b> to jump' : '<b>← →</b> change track · <b>SPACE</b> jump · <b>↓</b> duck'; setTimeout(() => { h.style.opacity = 0; }, 7000);
    A.playMusic(B.music, 0.5); A.play('cart', { vol: 0.9 }); cartHud(); setTimeout(() => { $('fade').classList.remove('on'); $('fade').dataset.t = ''; }, 60);
  }, FIXED ? 0 : 500);
}
let cartBigT = 0;
function cartBig(t, sub = '', ms = 1200) { const b = $('cart-big'); b.innerHTML = t + (sub ? `<small>${sub}</small>` : ''); b.style.opacity = 1; clearTimeout(cartBigT); cartBigT = setTimeout(() => { b.style.opacity = 0; }, ms); }
function cartHud() { const o = G.ride, m = o.len ? Math.max(0, Math.round(o.len - 26 - o.s)) : Math.floor(o.s); $('cart-d').textContent = m.toLocaleString(); $('cart-u').textContent = o.len ? 'M TO GO' : 'M'; $('cart-g').textContent = o.gold.toLocaleString(); $('cart-h').innerHTML = [0, 1, 2].map((i) => i < o.hp ? '♥' : '<u>♥</u>').join(''); $('cart-bar').classList.toggle('hidden', !o.len); $('cart-bar').firstChild.style.width = Math.min(100, o.s / Math.max(1, o.len - 26) * 100) + '%'; }
const RSND = { lane: ['cart', 0.25, 1.5], jump: ['jump', 0.6, 0.8], land: ['clang', 0.4, 0.8], duck: ['swing', 0.3, 0.7], gem: ['gem', 0.9], crate: ['potbreak', 0.8], bump: ['clang', 1], crash: ['rubble', 1], station: ['cartstop', 0.9] };
function cartTick(dt) {
  const o = G.ride; if (!o) return; if (G.ridePaused) { rideFrame(R, 0); return; }
  if (G.state === 'cart') {
    if (G.rideAI) dt *= aiSpeed(); G.rideAcc = Math.min(0.2, G.rideAcc + dt); const c = I.control();
    while (G.rideAcc >= 1 / 120) { const inp = G.rideAI ? drive(o) : { ...G.rideIn, hold: c.my < -0.5 }; G.rideIn = {}; stepRide(o, 1 / 120, inp); G.rideAcc -= 1 / 120; }
    for (const e of o.ev) {
      rideEvent(R, e); const s = RSND[e.k];
      if (A.ctx) { if (e.k === 'coin') A.play('gold', { vol: 0.4, rate: Math.min(1.9, 0.95 + (e.n % 14) * 0.06), vary: 0 }); else if (s) A.play(s[0], { vol: s[1], rate: s[2] || 1 }); }
      if (e.k === 'bump') { I.rumble(1, 0.7, 260); if (o.hp > 0) cartBig(e.what === 'beam' ? 'DUCK!' : e.what === 'gap' ? 'JUMP!' : 'LOOK OUT!', `${o.hp} ${o.hp === 1 ? 'BUMP' : 'BUMPS'} LEFT`); if (A.ctx) A.play('hurt', { vol: 0.6 }); }
      if (e.k === 'crash') cartBig('CRASH!', '', 1800); if (e.k === 'station') cartBig('END OF THE LINE', '', 1800);
    }
    o.ev.length = 0; if (!o.len && !o.over) { const k = Math.floor(o.s / 500); if (k > (G.rideK || 0)) cartBig(`${(k * 500).toLocaleString()} M`); G.rideK = k; }
    G.rideRoll = (G.rideRoll || 0) - dt * o.v; if (G.rideRoll <= 0 && o.y <= 0 && o.v > 3) { G.rideRoll = 7.5; if (A.ctx) A.play('woodknock', { vol: 0.16, rate: 1.3, vary: 0.2 }); }
    cartHud(); if (o.over && o.overT > (o.over === 'crash' ? 1.5 : 2.1)) cartOver();
  }
  rideFrame(R, dt);
}
function cartOver() {
  const o = G.ride, c = G.rideO, run = c.run; if (G.state !== 'cart') return; G.state = 'cartend'; $('cartui').classList.add('hidden');
  if (run) { run.purse += o.gold; if (run.auto) { setTimeout(() => { if (G.run === run && G.state === 'cartend') toStore(); }, FIXED ? 0 : 1200); return; } if (o.over === 'station' && !o.bumps) award('cartclean'); }
  const st = store.get('cart', null), d = Math.floor(o.s), best = !run && d >= 50 && (!st || d > st.best), sent = run ? 0 : Math.round(o.gold / 2); if (!run) { if (best) store.set('cart', { best: d }); camp.fund += sent; store.set('camp', camp); if (d >= 2000) award('cart2k'); }
  $('ce-k').textContent = run ? 'THE RUNAWAY CART' : best && st ? 'YOUR BEST RIDE YET' : 'THE RUNAWAY CART'; $('ce-t').textContent = o.over === 'station' ? (o.bumps ? 'YOU MADE IT DOWN' : 'NOT A SCRATCH') : o.over === 'out' ? 'YOU JUMPED OUT' : run ? 'A ROUGH LANDING' : `${d.toLocaleString()} METRES`;
  $('ce-s').innerHTML = [[o.gold.toLocaleString(), 'GOLD'], [o.coins, 'COINS'], [o.gems, 'GEMS'], [o.crates, 'CRATES']].map(([a, b]) => `<div class="stat"><b>${a}</b><small>${b}</small></div>`).join('');
  $('ce-p').textContent = run ? `The gold goes in your purse, ready for the store.` : `${sent.toLocaleString()} gold goes to your camp fund.${st && !best ? ` Your best ride is ${st.best.toLocaleString()} metres.` : ''}`;
  $('ce-b').innerHTML = run ? '<button class="mbtn primary" data-act="cart-go">TO THE STORE<small>Spend it before you go on</small></button>' : '<button class="mbtn primary" data-act="cart">RIDE AGAIN</button><button class="mbtn" data-act="done">BACK TO THE TITLE</button>'; $('ce-b').classList.toggle('two', !run);
  show('cartend'); askIni('cartend', run ? null : board('cart'), d >= 50 ? d : 0);
}
function cartPause(on = !G.ridePaused) { if (G.state !== 'cart' || G.ride.over) return; G.ridePaused = on; $('cart-pause').classList.toggle('hidden', !on); A.muffle(on); A.play(on ? 'uiback' : 'uimove', { vol: 0.5 }); }
const cartIn = (k) => { if (G.state === 'cart' && !G.ridePaused) G.rideIn[k] = true; };
{ // swipes: act as soon as the finger has gone far enough, and again if it keeps going
  let p = null; addEventListener('pointerdown', (e) => { if (G.state === 'cart' && !(e.target.closest && e.target.closest('button'))) p = { x: e.clientX, y: e.clientY, used: 0 }; });
  addEventListener('pointermove', (e) => { if (!p || G.state !== 'cart') return; const dx = e.clientX - p.x, dy = e.clientY - p.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return; cartIn(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'jump' : 'duck'); p = { x: e.clientX, y: e.clientY, used: 1 }; });
  addEventListener('pointerup', () => { if (p && !p.used) cartIn('jump'); p = null; });
}
function transition() {
  $('fade').classList.add('on');
  setTimeout(() => { loadLevel(); setTimeout(() => $('fade').classList.remove('on'), 60); }, FIXED ? 0 : 650);
}

// ------------------------------------------------------------------ the store
let shopSel = 0, shopAuto = null;
function openShop(title, sub) {
  G.state = 'shop';
  $('shop-title').textContent = title; $('shop-sub').textContent = sub;
  $('next-sub').textContent = G.run.mode === 'endless' ? `On to level ${G.run.endlessN + 1}` : `Down to ${BIOMES[G.run.depth].name}`;
  $('shop-replay').classList.toggle('hidden', !G.clip);
  show('shop'); drawShop();
  A.playMusic('title');
  if (G.run.auto && !G.run.hands) {
    // the autopilot buys in a sensible order, then rolls on
    const order = ['lamp', 'heart', 'boots', 'pick', 'satchel', 'canary', 'helmet', 'magnet', 'pouch', 'loupe', 'lamp', 'heart', 'pick', 'boots', 'lamp', 'magnet'];
    let n = 0;
    for (const k of order) { const u = UPGRADES.find((x) => x.key === k); const lv = G.run.up[k] || 0; if (lv < u.max && G.run.purse >= priceOf(u, lv)) { buy(k, true); n++; } }
    if (G.run.watch && G.run.depth === 2) buySupply('map');
    drawShop();
    shopAuto = setTimeout(() => { if (G.state === 'shop') nextFromShop(); }, FIXED ? 10 : 5000 / aiSpeed());
  }
}
function drawShop() {
  const sel = $('shop').querySelector('.sel'), at = sel ? menuItems().indexOf(sel) : -1;
  $('purse-n').textContent = G.run.purse.toLocaleString();
  const g = $('upgrid'); g.innerHTML = '';
  for (const u of UPGRADES) {
    const lv = G.run.up[u.key] || 0, max = lv >= u.max, cost = max ? 0 : priceOf(u, lv);
    const el = document.createElement('button');
    el.className = 'upg' + (max ? ' max' : G.run.purse < cost ? ' poor' : '') + (G.run.bought && G.run.bought.includes(u.key) ? ' pick' : '');
    el.style.setProperty('--uc', u.col);
    el.innerHTML = `<i>${u.icon}</i><b>${u.name}</b><span class="lvl">${Array.from({ length: u.max }, (_, i) => `<em class="${i < lv ? 'on' : ''}"></em>`).join('')}</span><small>${max ? 'Fully upgraded' : u.desc[lv]}</small><span class="cost">${max ? 'MAXED' : cost.toLocaleString() + ' GOLD' + (G.run.purse < cost ? ` · NEED ${(cost - G.run.purse).toLocaleString()} MORE` : '')}</span>`;
    el.onclick = () => buy(u.key);
    g.appendChild(el);
  }
  hub.shop();
  if (at >= 0) { const m = menuItems(); (m[Math.min(at, m.length - 1)] || m[0]).classList.add('sel'); }
}
// ---- supplies: one-off help for the next level, from the store or the cart between levels
const SUP = { dyn: ['DYNAMITE', 250, ['ware', 'dyn']], flare: ['FLARE', 180, ['ware', 'flare']], heart: ['HEART TONIC', 500, ['ware', 'heart']], oil: ['LAMP OIL', 200, ['ware', 'oil']], hat: ['SPARE HARD HAT', 700, ['ware', 'hat']], life: ['EXTRA LIFE', 3000, null], tonic: ['TONIC WATER', 450, ['ware', 'buff']], map: ['SCORCHED MAP', 1200, null] };
function supply(k) {
  const c = G.run.carry, up = G.run.up, [name, cost, pic] = SUP[k], D = DIFFICULTY[G.run.diff], g = { name, cost, pic, icon: '♥' };
  const cnt = (have, max) => { g.have = `${Math.floor(have)} / ${max}`; g.full = have >= max; g.max = max; };
  if (k === 'dyn') cnt(c.dyn ?? START.dyn, START.dynMax + 2 * (up.satchel || 0));
  if (k === 'flare') cnt(c.flares ?? START.flares, START.flareMax + 2 * (up.pouch || 0));
  if (k === 'heart') { const m = Math.max(1, START.hearts + (up.heart || 0) + D.hearts); cnt(c.hp ?? m, m); }
  if (k === 'oil') { const m = 100 + 30 * (up.lamp || 0); cnt(Math.min(m, c.oil ?? m), m); }
  if (k === 'life') cnt(c.lives ?? START.lives, 6);
  if (k === 'hat') { g.have = c.hat ? 'Ready to wear' : 'Stops one blow'; g.full = !!c.hat; }
  if (k === 'map') { g.icon = '✖'; g.have = G.run.map ? 'You go there next' : 'To a dragon\'s hoard'; g.full = !!G.run.map; }
  if (k === 'tonic') { g.have = G.run.nextMods ? 'In your pack' : 'Power-ups last double'; g.full = !!G.run.nextMods; }
  return g;
}
function buySupply(k) {
  const g = supply(k), c = G.run.carry; if (g.full || G.run.purse < g.cost) { A.play('uiback', { vol: 0.5 }); return; }
  G.run.purse -= g.cost;
  if (k === 'dyn') c.dyn = (c.dyn ?? START.dyn) + 1; if (k === 'flare') c.flares = (c.flares ?? START.flares) + 1; if (k === 'heart') c.hp += 1; if (k === 'oil') c.oil = Math.min(g.max, c.oil + 50);
  if (k === 'life') c.lives += 1; if (k === 'hat') c.hat = 1; if (k === 'tonic') G.run.nextMods = ['tonic']; if (k === 'map') { G.run.map = true; $('next-sub').textContent = 'To the Dragon\'s Hoard, and then on down'; }
  A.play({ dyn: 'woodknock', flare: 'flare', heart: 'heart', oil: 'oil', hat: 'clang', life: 'life', tonic: 'potbreak', map: 'journal' }[k], { vol: 0.6 });
  if (G.screen === 'shop') drawShop(); else { const it = menuItems(), i = it.findIndex((b) => b.classList.contains('sel')); hub.goods('rp-goods', ['dyn', 'flare', 'heart', 'oil']); if (i >= 0) { const m = menuItems(); (m[Math.min(i, m.length - 1)]).classList.add('sel'); } }
}
// ---- the geode bench: four blows and you see what you bought
const stoneDepth = () => { const r = G.run, W = G.W; return r.mode === 'endless' ? W.biome : W.depth; };
const stoneCost = () => 500 + 150 * stoneDepth();
function buyStone() {
  const run = G.run, cost = stoneCost(); if (run.purse < cost || (run.stone && run.stone.hp > 0)) return;
  run.purse -= cost; const d = stoneDepth(), r = Math.random(), id = d * 3 + (r < 0.44 ? 0 : r < 0.84 ? 1 : 2);
  run.stone = { hp: 4, cr: [], id, v: Math.round(MINERALS[id][3] * 0.6 / 10) * 10, isNew: false }; A.play('rubble', { vol: 0.5 }); drawShop();
}
function crackStone() {
  const s = G.run.stone; if (!s || s.hp <= 0) return;
  s.hp--; let a = Math.random() * 6.28, x = 62, y = 62, p = 'M62 62'; for (let i = 0; i < 5; i++) { a += (Math.random() - 0.5) * 1.1; x += Math.cos(a) * 10; y += Math.sin(a) * 10; p += `L${x.toFixed(1)} ${y.toFixed(1)}`; } s.cr.push(p);
  A.play(s.hp ? 'pick' : 'shatter', { vol: 0.7, rate: 1.25 - s.hp * 0.08 }); if (!s.hp) { const keep = !G.run.auto; s.isNew = keep && !journal.mineral.includes(s.id); if (s.isNew) journal.mineral.push(s.id); if (keep) { journal.counts['mineral' + s.id] = (journal.counts['mineral' + s.id] || 0) + 1; journal.life.geode = (journal.life.geode || 0) + 1; } G.run.purse += s.v; if (s.isNew) { A.play('relic', { vol: 0.8, delay: 0.15 }); G.run.items.push(['mineral', s.id, MINERALS[s.id][0]]); } if (keep) { saveJournal(); specMedals(); } }
  drawShop(); const el = $('stone'); el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit');
}
// ---- the foreman's bets on the next level
const BETS = [
  ['Take no damage at all', 400, 1500, (W) => W.stats.hits === 0 && !W.stats.deaths], ['Finish every contract', 500, 2000, (W) => W.sweep], ['Reach the lift inside four minutes', 300, 900, (W) => W.t <= 240],
  ['Build a gold streak of 12', 300, 850, (W) => W.comboBest >= 12], ['Light up 60% of the level', 300, 850, (W) => W.openCells && W.stats.seen / W.openCells >= 0.6], ['Come back with two sticks of dynamite', 250, 650, (W) => W.players[0].dyn >= 2], ['Catch four critters, or all there are', 300, 900, (W) => W.tally.critter >= Math.min(4, W.things.filter((t) => t.k === 'critter').length)],
];
function betList() {
  const run = G.run; if (run.bets) return run.bets;
  const h = hash(run.seed, run.depth, run.endlessN, 77) >>> 0, i = h % 7, step2 = 1 + (h >>> 8) % 3;
  return (run.bets = [0, 1, 2].map((k) => { const [text, stake, pay, test] = BETS[(i + k * step2) % 7]; return { text, stake, pay, test }; }));
}
function placeBet(i) { const run = G.run, b = betList()[i]; if (!b || run.bet || run.purse < b.stake) return; run.purse -= b.stake; run.bet = b; A.play('gold', { vol: 0.7, rate: 0.8 }); drawShop(); }
// ---- the grubstake jar, gold panning and the museum's takings
const today = () => dayKey(), PANS = 5;
const jar = () => store.get('jar', 0), addJar = (v) => { store.set('jar', jar() + v); journal.life.panned = (journal.life.panned || 0) + v; store.set('journal', journal); };
function takeJar() { const v = Math.min(3000, jar()); if (v) store.set('jar', jar() - v); return v; }
const pansLeft = () => { const p = store.get('pans', {}); return p.d === today() ? Math.max(0, PANS - p.n) : PANS; }, usePan = () => { const n = PANS - pansLeft(); store.set('pans', { d: today(), n: n + 1 }); };
const takings = () => (store.get('taken', '') === today() ? 0 : Math.min(800, 12 * (journal.relic.length * 2 + journal.fossil.length + journal.critter.length + journal.mineral.length + journal.endless.length)));
function collectTakings() { const v = takings(); if (!v) return; store.set('taken', today()); store.set('jar', jar() + v); A.play('bigloot', { vol: 0.7 }); keepSel(() => hub.title()); drawTitleWorld(); }
const priceOf = (u, lv) => Math.round(u.cost[lv] * (1 - 0.06 * (G.run.camp?.smithy || 0)) / 10) * 10;   // (the smithy at camp)
function buy(k, quiet) {
  const u = UPGRADES.find((x) => x.key === k), lv = G.run.up[k] || 0;
  if (lv >= u.max) return;
  const cost = priceOf(u, lv);
  if (G.run.purse < cost) { if (!quiet) A.play('uiback', { vol: 0.5 }); return; }
  G.run.purse -= cost; G.run.up = { ...G.run.up, [k]: lv + 1 };
  (G.run.bought ||= []).push(k);
  const c = G.run.carry;
  if (k === 'satchel') c.dyn = (c.dyn || 0) + 2;
  if (k === 'pouch') c.flares = (c.flares || 0) + 2;
  if (k === 'heart') c.hp = (c.hp || 3) + 1;
  if (k === 'lamp') c.oil = 999;
  A.play('upgrade', { vol: 0.8 });
  if (!quiet) drawShop();
}
function nextFromShop() { if (G.state !== 'shop') return; clearTimeout(shopAuto); G.state = 'between'; G.run.stone = null; G.run.bought = []; G.run.carry.oil = 999; transition(); }

// ------------------------------------------------------------------ results
let iniPos = 0;
function gameOver() {
  if (G.run && G.run.cave) { caveDone(false); return; }
  G.state = 'results';
  showResults(false);
}
function victory() {
  G.state = 'results'; G.run.won = true;
  say('v_champion', 1);
  showResults(true);
}
// left: you climbed out from the pause menu. The run is over, but what you scored still counts
function showResults(won, left = false) {
  const W = G.W, run = G.run, kind = kindOf(run), B = board(kind, run.diff, run.daily), best0 = B.best();
  A.stopLoops(); touchUI();
  bank(W, won); const race = run.mode === 'race', beat = run.beat || 0, sum = run.raceTotal || 0; if (!won && !run.auto && run.route && !race) run.route.push({ n: W.endless ? String(W.endlessN + 1) : `${W.depth + 1}-${W.boss ? '☠' : W.level + 1}`, b: W.biome, s: 0 });
  if (run.daily) saveDaily(W, 0); logRun(W);
  if (left) A.playMusic('title'); else if (!won) { A.sting('over'); say('v_gameover', 1.2); } else A.sting('clear');
  const rush = run.mode === 'rush';
  if (rush && won && !run.auto) { const r = store.get('rush', null), t = Math.round(run.rushT * 10) / 10; run.rushBest = !r || t < r.t; if (run.rushBest) store.set('rush', { t, s: Math.max(W.score, r ? r.s : 0) }); award('rush'); }
  const hoard = run.detour ? null : W.hoard, { haul, kept } = hoard ? hoardDone(W, won) : { haul: 0, kept: 0 };
  const frost = run.mode === 'frost', T0 = run.tally || {}; let gifts = T0.gift || 0, trees = T0.tree || 0;
  if (frost && !run.auto) { const r = store.get('frost', { s: 0, g: 0, w: 0 }); store.set('frost', { s: Math.max(r.s, W.score), g: Math.max(r.g, gifts), w: r.w + (won ? 1 : 0) }); if (won) award('frost1'); if (gifts >= 24) award('gifts24'); }
  if (race) { const r = store.get('race', { s: 0, n: 0 }); run.raceBest = sum > r.s; store.set('race', { s: Math.max(r.s, sum), n: Math.max(r.n, beat) }); }
  if (frost && run.auto) { gifts = run.seenGifts || 0; trees = run.seenTrees || 0; }
  const foe = RIVALS[Math.min(4, beat)].name; $('res-title').textContent = race && !left ? (won ? 'THE CLAIM IS YOURS' : `${foe} TAKES THE CLAIM`) : hoard ? (won ? (hoard.woke ? 'OUT WITH SINGED BOOTS' : 'SHE NEVER KNEW') : 'WELL DONE. VERY WELL DONE') : left ? 'BACK IN DAYLIGHT' : won ? (run.daily ? 'THE DAILY DIG' : frost ? 'A WHITE CHRISTMAS' : rush ? 'FIVE GUARDIANS DOWN' : 'THE HEART OF THE MOUNTAIN') : 'THE MOUNTAIN WINS';
  $('res-sub').textContent = race && !left ? (won ? 'FIVE RIVALS, FIVE CAVES, ONE CHAMPION' : `YOU BEAT ${beat} OF 5 RIVALS`) + (run.raceBest ? ' · YOUR BEST RACE' : '') : hoard ? `${haul.toLocaleString()} GOLD CARRIED OFF${won ? '' : ` · HALF OF IT DROPPED: ${kept.toLocaleString()}`}${hoard.crown ? ' · THE KING\'S CHEST' : ''}${run.hoardBest ? ' · YOUR BEST HAUL' : ''}` : left ? 'YOU CLIMBED OUT. WHAT YOU SCORED STILL COUNTS' : won ? (run.daily ? `DUG OUT ON ${run.daily}` : frost ? `${gifts} OF 24 GIFTS · ${trees} OF 3 TREES LIT` : rush ? `ALL FIVE IN ${fmtT(run.rushT)}${run.rushBest ? ' · YOUR BEST TIME' : ''}` : 'YOU REACHED THE BOTTOM OF THE WORLD') : (W.players[0].cause ? 'TAKEN BY ' + W.players[0].cause.toUpperCase() : '');
  const st = [['SCORE', (race ? sum : W.score).toLocaleString()], race ? ['RIVALS BEATEN', `${beat} OF 5`] : ['REACHED', W.hoard ? (W.hoard.crown ? 'THE KING\'S CHEST' : 'THE DRAGON\'S CAVE') : W.frost ? FROZEN.levels[W.level] : W.endless ? `LEVEL ${W.endlessN + 1}` : `DEPTH ${W.depth + 1}${W.boss ? ' GUARDIAN' : ' · LEVEL ' + (W.level + 1)}`], ['DISCOVERIES', String(run.finds || 0)], ['RANK', rankName()]];
  $('res-stats').innerHTML = st.map(([a, b]) => `<div class="stat"><span>${a}</span><b>${b}</b></div>`).join('');
  if (W.score >= 100000 && !run.auto) award('rich');
  $('res-medals').innerHTML = G.newMedals.map((k) => { const m = MEDALS.find((x) => x[0] === k); return m ? `<span class="medal on new">★ ${m[1]}</span>` : ''; }).join('');
  G.newMedals = [];
  // the world board of this way to play
  const val = hoard ? kept : rush ? (won ? rushScore(run.rushT) : 0) : race ? sum : W.score, f = { race: { level: beat }, campaign: { level: run.depth + 1, phase: won ? 5 : run.level + 1 }, endless: { level: run.endlessN + 1 }, daily: { level: W.jobs.filter((j) => j.done).length, phase: won ? 1 : 0 }, rush: { level: DEPTHS }, hoard: { level: hoard && hoard.crown ? 1 : 0, phase: won ? 1 : 0 }, frost: { level: won ? 5 : W.level + 1, phase: gifts } }[kind];
  askIni('results', run.auto ? null : B, val, f);
  $('res-cont').classList.toggle('hidden', won || left || !!run.auto || !!run.solo);
  $('results').querySelector('[data-act="replay"]').classList.toggle('hidden', !G.clip);
  hub.results({ W, run, best: run.solo ? 0 : best0 });
  show('results');
  if (!run.auto && !run.solo && W.score > best0 && W.score > 5000) say('v_newrecord', won ? 5 : 3);
}
function drawIni() { const bs = $('ini').querySelectorAll('b'); bs.forEach((b, i) => { b.textContent = ini[i]; b.classList.toggle('cur', i === iniPos); }); }
// Ask for three letters for a score that earns a place, on the results or after a cart ride. Leaving the screen saves it too.
function askIni(scr, B, score, f = {}) {
  if (iniOpen) submitIni();
  iniOpen = !!B && B.qualifies(score); iniFor = { B, score, f, scr }; iniAt = performance.now();
  const w = $('ini-wrap'), s = $('ini-saved'), n = $('ini-world'), foot = $(scr).querySelector('.card > .btns');
  for (const e of [w, s, n]) foot.before(e);
  w.classList.toggle('hidden', !iniOpen); s.classList.add('hidden'); n.classList.toggle('hidden', !B || !(score > 0));
  if (!B) return;
  ini = B.initials().split(''); iniPos = 0; drawIni(); if (score > 0) drawWorld(iniFor);
}
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
// rows of a board as a table; "me" marks the scores set on this device
const boardRows = (B, list, from = 0) => list.map((r, i) => `<tr class="${r.me || B.isMine(r) ? 'me' : ''}"><td>${from + i + 1}</td><td>${esc(r.initials)}</td><td class="ex">${esc(B.label(r))}</td><td>${B.show(r.score)}</td></tr>`).join('');
// the best five in the world under your results, with your own score where it would stand
async function drawWorld(F) {
  const el = $('ini-world'), { B, score, f } = F, t = (body) => { if (iniFor === F) el.innerHTML = `<h3>WORLD BOARD · ${KINDS[B.kind].name}${KINDS[B.kind].diff ? ' · ' + (DIFFICULTY[G.run ? G.run.diff : settings.diff] || DIFFICULTY.normal).name : ''}</h3>${body}`; };
  if (!F.done) t('<p class="dimx">Asking the world…</p>');
  const g = await B.fresh(F.done ? 0 : 30000); if (iniFor !== F) return;
  if (!g) { t('<p class="dimx">The world board cannot be reached just now. Your score is kept and goes up by itself.</p>'); return; }
  const rows = g.slice(); let at = rows.findIndex((r) => r.score === score && B.isMine(r));
  if (at < 0) { at = rows.findIndex((r) => r.score < score); if (at < 0) at = rows.length; rows.splice(at, 0, { initials: iniOpen ? 'YOU' : ini.join(''), score, ...f, me: true }); }
  t(`<table class="hs">${boardRows(B, rows.slice(0, 5))}${at >= 5 ? boardRows(B, [rows[at]], at) : ''}</table>`);
}
async function submitIni() {
  if (!iniOpen) return;
  iniOpen = false; const F = iniFor, name = ini.join(''), s = $('ini-saved'), put = (t) => { if (iniFor === F) { s.textContent = t; s.classList.remove('hidden'); } };
  $('ini-wrap').classList.add('hidden'); A.play('uiok'); put(`SAVED · ${name}`);
  const r = await F.B.submit(name, F.score, F.f); F.done = true;
  put(r.state === 'sent' ? (r.rank > 0 ? `SAVED · ${name} · NUMBER ${r.rank} IN THE WORLD` : `SAVED · ${name} · ON THIS DEVICE, THE WORLD BOARD IS FULL OF HIGHER ONES`) : r.state === 'queued' ? `SAVED · ${name} · GOES UP TO THE WORLD BOARD AS SOON AS IT CAN` : `SAVED · ${name}`);
  if (iniFor === F) drawWorld(F);
}
addEventListener('pagehide', () => { if (iniOpen) submitIni(); });   // (a closed tab saves it too: the outbox sends it next time)
// QUIT from the pause menu: a run with something on the counter gets its results
function quitRun() {
  if (G.run && G.run.cave) { if (G.state === 'paused') caveDone(false); return; }
  if (G.run && G.run.detour && !G.run.auto && G.W?.hoard && G.state === 'paused') { const c0 = G.run.carry.score || 0; G.W.score = c0 + Math.round((G.W.score - c0) / 2); }   // walking out on the dragon pays what being caught pays
  const W = G.W, run = G.run, k = run && kindOf(run); const pts = k === 'race' ? run.raceTotal || 0 : W ? W.score : 0;
  if (G.state !== 'paused' || !run || run.auto || !W || !(pts > 0) || !['campaign', 'endless', 'frost', 'race'].includes(k) || !board(k, run.diff).qualifies(pts)) { toTitle(); return; }
  G.paused = false; A.muffle(false); A.hush(); G.state = 'results'; $('hud').classList.add('hidden'); showResults(false, true);
}
function continueRun() {
  const run = G.run;
  run.carry = { up: run.up }; outfit(run); run.logged = false; run.bet = null;
  G.W.score = 0;
  loadLevel();
}
function award(k) {
  if (G.run && G.run.cave) return;   // (a cave full of chests proves nothing)
  if (!k || medals.includes(k)) return;
  medals.push(k); store.set('medals', medals); G.newMedals.push(k);
  const m = MEDALS.find((x) => x[0] === k);
  if (m) { popBanner('MEDAL', m[1]); A.play('medal'); }
}

// ------------------------------------------------------------------ the locker (collection rewards)
function drawLocker() {
  const sec = (kind, title, def) => {
    const list = REWARDS.filter((r) => r.kind === kind);
    const eq = kind === 'perk' ? loadout.perks : [loadout[kind]];
    let h = `<h3>${title}</h3><div class="lgrid">`;
    if (def) h += `<button class="lock-it${!loadout[kind] ? ' on' : ''}" data-eq="${kind}:"><b>${def[0]}</b><small>${def[1]}</small><em>${!loadout[kind] ? 'EQUIPPED' : 'TAP TO EQUIP'}</em></button>`;
    if (kind === 'dog') h += `<button class="lock-it${loadout.dog === 'none' ? ' on' : ''}" data-eq="dog:none"><b>NO DOG</b><small>It will wait by the campfire</small><em>${loadout.dog === 'none' ? 'EQUIPPED' : 'TAP TO EQUIP'}</em></button>`;
    for (const r of list) {
      const got = unlocks.includes(r.key), [hv, n] = r.need(journal), on = eq.includes(r.key);
      const sw = r.col ? `<i style="background:#${r.col.toString(16).padStart(6, '0')}"></i>` : r.mat ? `<i style="background:#${r.mat.color.toString(16).padStart(6, '0')}"></i>` : '';
      h += got ? `<button class="lock-it${on ? ' on' : ''}" data-eq="${kind}:${r.key}">${sw}<b>${r.name}</b><small>${r.desc || r.how}</small><em>${on ? 'EQUIPPED' : kind === 'perk' ? 'TAP TO EQUIP' : 'TAP TO EQUIP'}</em></button>`
        : `<div class="lock-it locked">${sw}<b>${r.name}</b><small>${r.desc ? r.desc + ' · ' : ''}${r.how}</small><em>${Math.min(hv, n)} / ${n}</em><span class="bar"><s style="width:${Math.min(100, hv / n * 100)}%"></s></span></div>`;
    }
    return h + '</div>';
  };
  $('lk-sum').textContent = `${unlocks.length} OF ${REWARDS.length} UNLOCKED · PERKS ${loadout.perks.length} / ${MAX_PERKS}`;
  $('lk-body').innerHTML = sec('lamp', 'LAMP COLOUR', ['MINER\'S AMBER', 'The old warm flame']) + sec('pick', 'PICK', ['STEEL PICK', 'Plain and honest']) + sec('dog', 'MINE DOG', ['NUGGET', 'Has been here longer than you']) + sec('perk', `PERKS · EQUIP UP TO ${MAX_PERKS}`);
}
function equip(kind, key) {
  if (kind === 'perk') {
    const i = loadout.perks.indexOf(key);
    if (i >= 0) loadout.perks.splice(i, 1);
    else { if (loadout.perks.length >= MAX_PERKS) loadout.perks.shift(); loadout.perks.push(key); }
  } else loadout[kind] = key || null;
  A.play(kind === 'perk' ? 'uiok' : 'upgrade', { vol: 0.6 });
  applyLoadout(); keepSel(drawLocker);
}

// ------------------------------------------------------------------ the relic museum
function openMuseum() {
  if (G.state !== 'title') return;   // never from the pause menu: that would end the run
  A.unlock();
  G.state = 'museum'; G.mode = 'title'; G.museumSel = Math.min(5, reached);
  $('hud').classList.add('hidden'); $('demo-badge').classList.add('hidden');
  R.loadMuseum(journal, BIOMES);
  show('museum'); drawMuseum();
  setTimeout(drawMuseum, 0);
  A.playMusic('title');
}
function museumGo(d) { G.museumSel = (G.museumSel + d + 8) % 8; A.play('uimove', { vol: 0.5 }); drawMuseum(); }
function drawMuseum() {
  const Mu = R.museum; if (!Mu) return;
  const A2 = Mu.alcoves[G.museumSel];
  const have = A2.slots.filter((s) => s.found).length;
  if (A2.kind !== 'relic') {
    const T3 = A2.kind === 'critter' ? CRITTERS : MINERALS;
    $('mus-name').textContent = A2.name; $('mus-sub').textContent = `${have} OF 15 ${A2.kind === 'critter' ? 'CRITTERS, CAUGHT BY HAND' : 'SPECIMENS, CRACKED FROM GEODES'}`;
    $('mus-total').textContent = A2.kind === 'critter' ? 'EVERY CRITTER IS LET GO AGAIN AFTER ITS PORTRAIT' : 'FIND GEODES IN THE CAVES, OR BUY ONE AT THE STORE';
    $('mus-list').innerHTML = T3.map(([n, t], i) => { const on = journal[A2.kind].includes(i); return `<div class="jent pic${on ? '' : ' locked'}">${hub.pic(A2.kind, i, !on)}<div><b>${on ? n : '? ? ?'}</b><small>${on ? t : (A2.kind === 'critter' ? 'Lives in ' : 'Hides in geodes in ') + BIOMES[Math.floor(i / 3)].name.toLowerCase() + '.'}</small></div></div>`; }).join('');
    hub.fill(); return;
  }
  const total = journal.relic.length + journal.endless.filter((e) => e.kind === 'relic').length;
  $('mus-name').textContent = A2.name;
  $('mus-sub').textContent = G.museumSel < 5 ? `DEPTH ${G.museumSel + 1} · ${have} OF 3 RELICS` : `THE LAST THREE RELICS FROM THE ENDLESS DEEP`;
  $('mus-total').textContent = `${total} RELIC${total === 1 ? '' : 'S'} · ${some(journal.fossil.length, 'FOSSIL')} · ${some(journal.cache.length, 'CACHE')} · ${unlocks.length}/${REWARDS.length} REWARDS`;
  $('mus-list').innerHTML = A2.slots.map((s) => {
    if (s.id < 0) return `<div class="jent locked"><b>EMPTY PLINTH</b><small>Dig deeper into the Endless Deep.</small></div>`;
    const [n, t] = findName('relic', s.id);
    return s.found ? `<div class="jent"><b>${n}</b><small>${t}</small></div>` : `<div class="jent locked"><b>? ? ?</b><small>Still somewhere in ${A2.name.toLowerCase()}. Look for a sealed vault.</small></div>`;
  }).join('');
}

// ------------------------------------------------------------------ the camp on the surface
const campBuilt = () => BUILDINGS.reduce((n, b) => n + (camp.lv[b.key] || 0), 0);
function openCamp() {
  if (G.state !== 'title') return;
  A.unlock(); G.state = 'basecamp'; G.mode = 'title'; if (G.campSel == null) G.campSel = 3;
  $('hud').classList.add('hidden'); $('demo-badge').classList.add('hidden');
  loadCamp(R, camp.lv, journal.folk, loadout.dog === 'none' ? 0 : dogCoat()); show('basecamp'); drawCamp(); A.playMusic('title'); if (A.ctx) A.setBed('amb', 'amb4', 0.16);
}
function campGo(d) { G.campSel = (G.campSel + d + STOPS.length) % STOPS.length; A.play('uimove', { vol: 0.5 }); drawCamp(); }
function drawCamp() {
  const s = STOPS[G.campSel], j = jar(); $('bc-fund').textContent = camp.fund.toLocaleString(); $('bc-jar').textContent = j ? `ADD THE GRUBSTAKE JAR · ${j.toLocaleString()}` : 'THE JAR IS EMPTY'; $('bc-jar').toggleAttribute('disabled', !j);
  const say2 = (k, n, t) => { $('bc-k').textContent = k; $('bc-name').innerHTML = n; $('bc-sub').textContent = t; };
  if (s === 'fire') {
    const h = journal.folk.length; say2(`YOUR CAMP · ${campBuilt()} OF 18 STAGES BUILT`, 'THE CAMPFIRE', h ? `${h} OF ${FOLK.length} MINERS HOME · THEY EARN ${(h * 25).toLocaleString()} GOLD A LEVEL FOR THE CAMP` : 'NOBODY HOME YET · LOOK FOR A LANTERN WAVING IN THE DARK');
    $('bc-body').innerHTML = `<div class="folk">${FOLK.map((f, i) => { const on = journal.folk.includes(i); return `<div class="fk${on ? '' : ' locked'}">${hub.pic('miner', i, !on)}<div><b>${on ? f[0] : '? ? ?'}</b><small>${on ? TRADES[f[1]].name.charAt(0) + TRADES[f[1]].name.slice(1).toLowerCase() : 'Lost in ' + BIOMES[Math.floor(i / 3)].name.toLowerCase().replace(/^the /, 'the ')}</small></div></div>`; }).join('')}</div>`;
    hub.fill(); return;
  }
  const b = BUILDINGS.find((x) => x.key === s), n = camp.lv[s] || 0, cost = BUILD_COST[n], full = n >= 3, poor = !full && camp.fund < cost;
  say2(`YOUR CAMP · ${campBuilt()} OF 18 STAGES BUILT`, `${b.name}<span class="pips">${[0, 1, 2].map((i) => `<u class="${i < n ? 'on' : ''}"></u>`).join('')}</span>`, (n ? b.stages[n - 1] : 'An empty plot with four pegs in the snow').toUpperCase());
  $('bc-body').innerHTML = `<div class="cbody"><div class="cbox"><div class="lbl">${n ? 'WHAT IT DOES FOR YOU' : 'NOTHING HERE YET'}</div>${n ? b.fx(n) : 'Buildings help on every expedition, for good.'}</div><div class="cbox next"><div class="lbl">${full ? 'FINISHED' : `STAGE ${n + 1} · ${b.stages[n]}`}</div>${full ? 'Nothing left to add. It is a fine sight.' : `${b.fx(n + 1)}<div style="margin-top:8px"><button class="mini" data-act="camp-build" ${poor ? 'disabled' : ''}>${n ? 'BUILD ON' : 'BUILD IT'} · ${cost.toLocaleString()}${poor ? ` · ${(cost - camp.fund).toLocaleString()} SHORT` : ''}</button></div>`}</div></div>`;
}
function campBuild() {
  const s = STOPS[G.campSel], n = camp.lv[s] || 0; if (G.state !== 'basecamp' || s === 'fire' || n >= 3 || camp.fund < BUILD_COST[n]) return;
  camp.fund -= BUILD_COST[n]; camp.lv[s] = n + 1; store.set('camp', camp); journal.built = campBuilt(); saveJournal();
  campShow(R, s, n + 1); A.play('timber', { vol: 0.9 }); A.play('woodknock', { vol: 0.8, delay: 0.25 }); A.play('upgrade', { vol: 0.7, delay: 0.7 });
  if (BUILDINGS.every((b) => camp.lv[b.key])) award('camp6'); if (campBuilt() >= 18) award('camp18'); keepSel(drawCamp);
}
function campJar() { const v = jar(); if (!v) return; store.set('jar', 0); camp.fund += v; store.set('camp', camp); A.play('bigloot', { vol: 0.7 }); keepSel(drawCamp); }

// ------------------------------------------------------------------ journal, map, scores, medals, depths
let jTab = 'relic';
function drawJournal() {
  $('jsum').innerHTML = `RANK <b>${rankName()}</b> · <b>${discoveries()}</b> DISCOVER${discoveries() === 1 ? 'Y' : 'IES'} · <b>${journal.secret}</b> SECRET ROOM${journal.secret === 1 ? '' : 'S'} OPENED · <b>${journal.cache.length}</b> CACHE${journal.cache.length === 1 ? '' : 'S'} DUG UP`;
  hub.journalTabs(jTab); if (hub.journal(jTab)) return;
  const g = $('jgrid'); let h = '';
  const ent = (on, name, text, tag) => `<div class="jent${on ? '' : ' locked'}"><em>${tag}</em><b>${on ? name : '? ? ?'}</b><small>${on ? text : 'Not found yet.'}</small></div>`;
  if (jTab === 'fossil') FOSSILS.forEach(([n, t], i) => { h += ent(journal.fossil.includes(i), n, t, `DEPTH ${Math.floor(i / 2) + 1}`); });
  if (jTab === 'wonder') WONDERS.forEach(([n, t], i) => { h += ent(journal.wonder.includes(i), n, t, `DEPTH ${Math.floor(i / 2) + 1}`); });
  if (jTab === 'note') NOTES.forEach((t, i) => { h += ent(journal.note.includes(i), `NOTE ${i + 1}`, t, `DEPTH ${Math.floor(i / 2) + 1}`); });
  if (jTab === 'creature') Object.entries(CREATURES).forEach(([k, [n, t]]) => { h += ent(journal.creature.includes(k), n, t, 'BESTIARY'); });
  if (jTab === 'endless') { h += journal.endless.length ? journal.endless.slice().reverse().map((e) => ent(true, e.name, e.text, e.kind.toUpperCase())).join('') : '<p>Finds from the Endless Deep are recorded here. Every stratum has its own relics and wonders.</p>'; }
  g.innerHTML = h;
}
function drawMap() {
  const W = G.W; if (!W) return;
  const M = W.M, cv = $('mapcv');
  const s = Math.max(4, Math.min(12, Math.floor(Math.min(innerWidth * 0.85 / M.w, innerHeight * 0.55 / M.h))));
  cv.width = M.w * s; cv.height = M.h * s;
  const c = cv.getContext('2d');
  c.fillStyle = '#050403'; c.fillRect(0, 0, cv.width, cv.height);
  for (let y = 0; y < M.h; y++) for (let x = 0; x < M.w; x++) {
    const i = y * M.w + x; if (!M.seen[i] && !W.mapAll) continue;
    const t = M.tiles[i];
    c.fillStyle = t === T.AIR || t === T.SPIKES ? '#3a2f24' : t === T.WATER ? '#1f5a78' : t === T.LAVA ? '#b03010' : t === T.LADDER || t === T.ROPE ? '#8a6a3a' : t === T.PLANK ? '#6a4a2a' : t === T.VEIN ? '#c89a30' : '#141210';
    c.fillRect(x * s, (M.h - 1 - y) * s, s, s);
  }
  const dot = (x, y, col, r = 1) => { c.fillStyle = col; c.beginPath(); c.arc(x * s, (M.h - y) * s, s * r, 0, 7); c.fill(); };
  for (const cp of W.camps) if (W.mapAll || M.seen[Math.floor(cp.y) * M.w + Math.floor(cp.x)]) dot(cp.x, cp.y + 0.5, '#ff9a3a', 0.8);
  for (const f of W.finds) if (!f.got && f.kind !== 'cache' && (W.mapAll || M.seen[Math.floor(f.y) * M.w + Math.floor(f.x)])) dot(f.x, f.y + 0.5, '#c08aff', 0.7);
  const cache = W.mapFound && W.finds.find((f) => f.kind === 'cache' && !f.got);
  if (cache) { c.strokeStyle = '#ff4a30'; c.lineWidth = Math.max(2, s * 0.4); const X = cache.x * s, Y = (M.h - cache.y - 1) * s, r = s * 1.3; c.beginPath(); c.moveTo(X - r, Y - r); c.lineTo(X + r, Y + r); c.moveTo(X + r, Y - r); c.lineTo(X - r, Y + r); c.stroke(); }
  if (M.exit && (W.mapAll || M.seen[M.exit.y * M.w + Math.floor(M.exit.x)])) dot(M.exit.x, M.exit.y + 0.5, '#7dff9a', 1);
  const marks = hub.mapMarks(W); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${Math.max(12, s * 2)}px "Segoe UI Symbol", sans-serif`; c.lineWidth = 3; c.strokeStyle = 'rgba(0,0,0,.8)';
  for (const m of marks) { c.globalAlpha = m.dead ? 0.35 : 1; const X = m.x * s, Y = (M.h - m.y - 0.6) * s; c.strokeText(m.s, X, Y); c.fillStyle = m.c; c.fillText(m.s, X, Y); } c.globalAlpha = 1;
  if (G.way) { const X = G.way.x * s, Y = (M.h - G.way.y) * s; c.strokeStyle = '#8ff0ff'; c.lineWidth = 2.5; for (const r of [1.2, 2.2]) { c.beginPath(); c.arc(X, Y, s * r, 0, 7); c.stroke(); } }
  hub.mapSide(W, marks);
  cv.onclick = (e) => { const b = cv.getBoundingClientRect(); let x = (e.clientX - b.left) / b.width * M.w, y = M.h - (e.clientY - b.top) / b.height * M.h; if (G.way && Math.hypot(G.way.x - x, G.way.y - y) < 2) G.way = null; else { for (const m of marks) if (Math.hypot(m.x - x, m.y + 0.6 - y) < 1.8) { x = m.x; y = m.y + 0.6; } G.way = { x, y }; } A.play('uimove', { vol: 0.5 }); drawMap(); };
  if (G.rival && !G.rival.done) { const S = G.rival.pose(M); dot(S.x, S.y + 0.8, G.rival.R.col, 1.1); }
  const P = W.players[0]; dot(P.x, P.y + 0.8, '#ffd27a', 1.1);
  const pct = W.openCells ? Math.round(W.stats.seen / W.openCells * 100) : 0;
  $('map-title').textContent = $('depth-name').textContent;
  $('map-sub').textContent = `${$('level-name').textContent} · ${pct}% EXPLORED · ${some(W.found.filter((f) => f.kind !== 'creature').length, 'FIND')}`;
}
let hsTab = 'campaign', hsDiff = null;
const NONE = '<tr><td colspan="4" class="msg">Nobody yet. The first place is yours to take.</td></tr>';
async function drawScores() {
  hsDiff = hsDiff || settings.diff; const K = KINDS[hsTab];
  document.querySelectorAll('#scores [data-tab]').forEach((b) => b.classList.toggle('on', b.dataset.tab === hsTab));
  document.querySelectorAll('#hs-diff button').forEach((b) => b.classList.toggle('on', b.dataset.hd === hsDiff));
  $('hs-diff').parentElement.classList.toggle('hidden', !K.diff);
  const B = board(hsTab, hsDiff), at = [hsTab, hsDiff].join();
  $('hs-local').innerHTML = boardRows(B, B.local().map((r) => ({ ...r, me: false }))).replace(/class="me"/g, '') || '<tr><td colspan="4" class="msg">Nothing yet</td></tr>';
  $('hs-global').innerHTML = '<tr><td colspan="4" class="msg">Asking the world…</td></tr>';
  $('besttimes').innerHTML = '<table class="hs">' + BIOMES.map((b, d) => `<tr><td></td><td class="ex">${b.name}</td>` + [0, 1, 2, 3].map((l) => { const x = bests[`${hsDiff}:${d}.${l}`]; return `<td class="ex">${l === 3 ? 'GUARDIAN' : 'LEVEL ' + (l + 1)} <b style="color:${x ? 'var(--paper, #f0e0c0)' : 'var(--dim)'}">${x ? fmtT(x.t) : '—'}</b></td>`; }).join('') + '</tr>').join('') + '</table>';
  hub.scores();
  const g = await B.fresh(20000); if (G.screen !== 'scores' || at !== [hsTab, hsDiff].join()) return;   // (another board was opened meanwhile)
  const mine = g ? g.findIndex((r) => B.isMine(r)) : -1;
  $('hs-global').innerHTML = !g ? '<tr><td colspan="4" class="msg">Offline just now. Scores you set are kept and go up later.</td></tr>' : g.length ? boardRows(B, g.slice(0, 10)) + (mine >= 10 ? boardRows(B, [g[mine]], mine) : '') : NONE;
}
// the title's noticeboard: the best in the world on the main expedition and on today's level
async function drawTitleWorld() {
  const el = $('tw-rows'); if (!el) return; const rows = [];
  const three = [['campaign', 'EXPEDITION'], ['daily', "TODAY'S DAILY DIG"], ['endless', 'ENDLESS DEEP']], Bs = three.map(([k]) => board(k, 'normal')), got = await Promise.all(Bs.map((B) => B.fresh(120000)));
  for (const [i, [, n]] of three.entries()) { const B = Bs[i], g = got[i]; rows.push(`<tr><td colspan="4" class="twh">${n}</td></tr>` + (!g ? '<tr><td colspan="4" class="msg">Offline just now</td></tr>' : g.length ? boardRows(B, g.slice(0, 3)) : '<tr><td colspan="4" class="msg">Nobody yet. Be the first.</td></tr>')); }
  const now = $('tw-rows'); if (now) now.innerHTML = rows.join('');
}
function drawMedals() {
  $('med-count').textContent = `${medals.length} OF ${MEDALS.length} · MEDALS COUNT ON EVERY DIFFICULTY`;
  hub.medals();
}
const fmtT = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

// ------------------------------------------------------------------ events -> sound, effects, HUD, journal
const SND = { step: ['step', 0.32, 0.18], land: ['land', 0.5], jump: ['jump', 0.35], climb: ['climb', 0.35, 0.15], swing: ['swing', 0.45], pick: ['pick', 0.7], ore: ['ore', 0.8], clink: ['pick', 0.5, 0, 1.35],
  throw: ['throw', 0.6], place: ['throw', 0.5], flare: ['flare', 0.8], gold: ['gold', 0.7], gem: ['gem', 0.8], chest: ['chest', 0.9], oil: ['oil', 0.8], heart: ['heart', 0.8], key: ['key', 0.9], tool: ['gold', 0.55, 0, 0.75],
  hurt: ['hurt', 0.9], helmet: ['pick', 0.8, 0, 0.7], death: ['death', 0.9], splash: ['splash', 0.8], batwake: ['bat', 0.35], bat: ['bat', 0.6], hitflesh: ['hitflesh', 0.7], stomp: ['hitflesh', 0.6],
  shadeform: ['shade', 0.55], dispel: ['shadefade', 0.8], ripple: ['swim', 0.4, 0, 0.7], eel: ['eel', 0.8], crack: ['crack', 0.7], stalhit: ['stalfall', 0.85], geywarn: ['geyserwarn', 0.6], geyser: ['geyser', 0.8],
  crumble: ['crumble', 0.8], creak: ['crack', 0.4, 0, 1.3], door: ['door', 0.9], camp: ['checkpoint', 0.9], cageland: ['liftstop', 0.7], cagego: ['lift', 0.7], burn: ['burn', 0.9], secret: ['discover', 0.6],
  rumble: ['rumble', 0.8], burrow: ['burrow', 0.8], slam: ['slam', 0.9], screech: ['screech', 0.7], wings: ['wings', 0.8], beamcharge: ['beam', 0.8], surge: ['surge', 0.8], magma: ['magma', 0.8], spit: ['eel', 0.7, 0, 0.8],
  bossroar: ['bossroar', 0.9], bosshit: ['bosshit', 0.9], bossstun: ['shatter', 0.7], bossdie: ['bossdie', 1],
  mineral: ['shatter', 0.7], tntlit: ['fuse', 0.8], geodehit: ['pick', 0.6, 0.05, 1.5], chimebad: ['pebble', 0.7], chimedone: ['discover', 0.8], rathit: ['bat', 0.6, 0.1, 1.5], ratrobbed: ['bigloot', 0.8], ratrun: ['bat', 0.5, 0.05, 1.7], ratgone: ['shadefade', 0.5], poor: ['uiback', 0.6], noneed: ['uiback', 0.6],
  stew: ['potbreak', 0.4, 0, 0.7], lever: ['clang', 0.7], pour: ['rubble', 0.6], cartgo: ['cart', 0.7], cartcrash: ['rubble', 0.9], cast: ['swim', 0.5], bite: ['splash', 0.7], nobite: ['swim', 0.4], fish: ['splash', 0.8], shrine: ['relic', 0.7], bought: ['gold', 0.8], tremor: ['rumble', 0.9], chirp: ['tinkle', 0.45, 0.06, 1.9],
  lamplit: ['lamp', 0.6], alllamps: ['discover', 0.9], squeak: ['bat', 0.22, 0.12, 1.9], critter: ['tinkle', 0.8, 0.1, 1.4], bounce: ['jump', 0.8, 0.05, 1.5], wisp: ['tinkle', 0.5, 0, 0.8], wispdone: ['discover', 0.7], sign: ['woodknock', 0.4], mole: ['rustle', 0.6], buff: ['life', 0.7], buffend: ['shadefade', 0.4], sweep: ['medal', 0.8], job: ['checkpoint', 0.6], life: ['life', 0.8], projhit: ['splash', 0.5, 0, 1.2], bonk: ['land', 0.3, 0, 1.4], flareout: [null],
  snort: ['snort', 1], eye: ['growl', 0.5], inhale: ['snort', 0.8], dragonfire: ['flame', 1],
  cupshow: ['tinkle', 0.6], cupswap: ['roll', 0.45, 0.12, 1.5], cupwin: ['bigloot', 0.7], cuplose: ['bat', 0.6, 0.1, 1.5], cupall: ['checkpoint', 0.9], hookfire: ['zip', 0.55], zipgo: ['zip', 0.9, 0, 0.6], hookbite: ['clang', 0.55],
  gift: ['bigloot', 0.6], giftall: ['discover', 0.9], snowthrow: ['throw', 0.6], snowhit: ['land', 0.9], snowland: ['land', 0.35], snowmanhit: ['land', 0.8], snowmandie: ['rubble', 0.7], icecrack: ['shatter', 0.7], treelit: ['discover', 1], treeno: ['uiback', 0.5],
  idol: ['bigloot', 0.8], boulderdrop: ['rubble', 1, 0, 0.6], boulderland: ['slam', 0.8, 0.1], boulderroll: ['rubble', 0.5, 0.12, 0.65], boulderhit: ['slam', 0.7], boulderend: ['rockbreak', 1, 0, 0.6],
  dogfind: ['bark', 0.5], doggrowl: ['growl', 0.55], dogfound: ['bark1', 0.5], dogpet: ['whine', 0.35], dogdig: ['dig', 0.35, 0.1, 1.5],
  drillgo: ['cart', 0.9, 0, 0.7], drillgrind: ['rubble', 0.28, 0.12, 1.5], drillstop: ['clang', 0.8], drilloff: ['cart', 0.5, 0, 1.3], drillland: ['rubble', 0.9, 0, 0.7],
  mimicwake: ['bossroar', 0.45, 0, 2.1], mimichop: ['woodknock', 0.5, 0.1, 0.8], mimichit: ['hitflesh', 0.7], mimicbite: ['potbreak', 0.6], mimicdead: ['bigloot', 0.9], spiderwarn: ['shade', 0.5, 0.05, 1.7], spiderdrop: ['swing', 0.5, 0, 0.8], spiderhit: ['hitflesh', 0.7, 0.05, 1.3], spiderdead: ['batdie', 0.8, 0.05, 0.8],
  minercall: ['woodknock', 0.7, 0.05, 1.2], minerjoin: ['checkpoint', 0.9], minerhelp: ['tinkle', 0.7], minerhop: ['step', 0.6], rescued: ['medal', 0.9], bellring: ['clang', 1, 0, 0.62], belltick: ['woodknock', 0.55, 0, 1.6], bellwon: ['bigloot', 0.9], belllost: ['shadefade', 0.6], gilt: ['bigloot', 0.9] };
function onEvent(e) {
  const W = G.W, P = W.players[0];
  const live = !G.replay;
  R.event(e, W);
  const s = SND[e.k];
  if (s && s[0] && A.ctx) A.play(s[0], { x: e.x, y: e.y, z: 0, vol: s[1], vary: s[2] ?? 0.08, rate: s[3] ?? 1 });
  if (!A.ctx) return;
  switch (e.k) {
    case 'pick': if (e.t === T.ROCK || e.t === T.SOFT) A.play('dig', { x: e.x, y: e.y, vol: 0.55 + (e.f || 0) * 0.25, vary: 0.1 }); break;
    case 'break': A.play(e.t === T.VEIN ? 'ore' : 'rockbreak', { x: e.x, y: e.y, vol: 0.8 }); if (e.t === T.VEIN) A.play('gold', { x: e.x, y: e.y, vol: 0.6, delay: 0.15 }); break;
    case 'throw': if (e.what === 'dyn') A.play('fuse', { x: e.x, y: e.y, vol: 0.55 }); break;
    case 'place': A.play('fuse', { x: e.x, y: e.y, vol: 0.55 }); break;
    case 'blast': A.play('boom', { x: e.x, y: e.y, vol: 1 }); A.play('debris', { x: e.x, y: e.y, vol: 0.6, delay: 0.25 }); if (live) I.rumble(0.9, 0.6, 380); break;
    case 'kill': A.play(e.what === 'bat' ? 'batdie' : e.what === 'crawler' ? 'crawldie' : 'hitflesh', { x: e.x, y: e.y, vol: 0.7 }); break;
    case 'hurt': if (live) I.rumble(0.6, 0.5, 220); break;
    case 'chest': A.play('bigloot', { x: e.x, y: e.y, vol: 0.8, delay: 0.3 }); break;
    case 'clear': A.stopLoops(); if (!W.boss) A.overlay('clear', 0.7); break;
    case 'lowoil': A.play('lamp', { vol: 0.6 }); if (!G.run?.auto) say('v_lowoil'); break;
    case 'bosswake': A.playMusic('boss', 0.6); A.play('bossroar', { x: e.x, y: e.y, vol: 1 }); if (!G.run?.auto) say('v_boss', 1.6); R.cinematic(e.x, e.y + 2, 26, 2.6); break;
    case 'bossdie': A.stopMusic(2); setTimeout(() => { if (G.W === W) A.sting('clear'); }, FIXED ? 0 : 2500); if (!G.run?.auto || G.run.mode === 'playthrough') say('v_bossdown', 3); slowmo(0.3, 2.2); R.cinematic(e.x, e.y + 1, 18, 4); break;
    case 'gameover': break;
    case 'smash': A.play(e.what === 'urn' ? 'potbreak' : 'splinter', { x: e.x, y: e.y, vol: 0.75, vary: 0.12 }); break;
    case 'chime': A.play('gem', { x: e.x, y: e.y, vol: 0.8, rate: [0.75, 1, 1.26][e.i] || 1, vary: 0, gap: 0 }); break;
    case 'fish': A.play('gem', { x: e.x, y: e.y, vol: 0.7, delay: 0.2 }); break;
    case 'cartcrash': A.play('clang', { x: e.x, y: e.y, vol: 0.8 }); A.play('bigloot', { x: e.x, y: e.y, vol: 0.6, delay: 0.25 }); break;
  }
  // HUD, journal, cinematics (not in replays)
  if (!live) return;
  if (e.k === 'gold' || e.k === 'gem' || e.k === 'chest') { G.run.gold += e.v || 0; popWorld(e.x, e.y + 0.6, '+' + (e.v || 0), e.k === 'gem' ? 'c' : 'g'); flyCoin(e.x, e.y + 0.3, e.k === 'gem'); }
  if (e.k === 'kill') popWorld(e.x, e.y + 0.6, 'KO', '');
  if (e.k === 'hurt') { popWorld(e.x, e.y + 1.4, '-' + e.n, 'r'); G.run.noHitLevel = false; }
  if (e.k === 'life') popBanner('EXTRA LIFE', '');
  if (e.k === 'rivalhit') { popWorld(e.x, e.y + 0.7, e.v ? '-' + e.v.toLocaleString() : 'OOF', e.me ? 'r' : 'g'); A.play(e.me ? 'hurt' : 'hitflesh', { x: e.x, y: e.y, vol: 0.9 }); A.play('bigloot', { x: e.x, y: e.y, vol: 0.6, delay: 0.08 }); I.rumble(0.7, 0.5, 200); }
  if (e.k === 'death') { if (!G.rival) G.clip = rec.clip(e.n, 3.4, 1.4); caption('TAKEN BY ' + (e.cause || 'THE DARK').toUpperCase(), true); slowmo(0.35, 0.9); if (W.lives === 0 && !G.run.auto) say('v_lastlife', 2.6); }
  if (e.k === 'bossdie') G.clip = rec.clip(e.n, 3.6, 2.4);
  if (e.k === 'secret' && (G.mode === 'demo' || (G.run && (G.run.auto || G.run.cave)))) popBanner('SECRET ROOM', 'THE WALL GIVES WAY');
  else if (e.k === 'secret') { journal.secret++; saveJournal(); popBanner('SECRET ROOM', 'THE WALL GIVES WAY'); if (journal.secret >= 10) award('secrets10'); }
  if (e.k === 'camp') caption('CAMP LIT · YOUR PLACE IS SAVED');
  if (e.k === 'tocamp') { caption('BACK TO CAMP'); R.cam.cine = null; }
  if (e.k === 'key') caption('A KEY · IT OPENS A LOCKED GATE IN THIS LEVEL');
  if (e.k === 'door') caption('THE GATE SWINGS OPEN');
  if (e.k === 'find') onFind(e);
  onThing(e, W);
}
const rows = { critter: CRITTERS, mineral: MINERALS, fish: FISH };
function specMedals() { if (journal.critter.length >= 5) award('critters5'); if (journal.critter.length >= 15) award('critters15'); if (journal.mineral.length >= 5) award('minerals5'); if (journal.mineral.length >= 15) award('minerals15'); if (journal.fish.length >= 5) award('angler'); }
// critters, mineral specimens and fish: a card the first time, a word after that
function specimen(kind, e) {
  const [n, t] = rows[kind][e.id], keep = !G.run.auto && !G.run.cave, isNew = keep && !journal[kind].includes(e.id), x = e.tx ?? e.x;
  if (keep) { journal.counts[kind + e.id] = (journal.counts[kind + e.id] || 0) + 1; if (isNew) { journal[kind].push(e.id); G.news.add(kind + ':' + e.id); if (G.run.items) G.run.items.push([kind, e.id, n]); } saveJournal(); specMedals(); }
  popWorld(x, e.y + 0.9, (isNew ? '' : n + ' ') + '+' + (e.v || 0), 'g');
  if (isNew) hub.toast(kind, e.id, n, t, { critter: 'NEW CRITTER', mineral: 'NEW SPECIMEN', fish: 'NEW CATCH' }[kind]);
}
function onThing(e, W) {
  switch (e.k) {
    case 'critter': case 'mineral': case 'fish': specimen(e.k, e); break;
    case 'job': popBanner('CONTRACT DONE ' + '★'.repeat(e.n), e.text.toUpperCase() + ' · +' + e.g.toLocaleString()); break;
    case 'sweep': setTimeout(() => { if (G.W === W) popBanner('CLEAN SWEEP', 'EVERY CONTRACT DONE · +' + e.v.toLocaleString()); }, FIXED ? 0 : 1500); break;
    case 'buff': caption(BUFFS[e.b].name + ' · ' + BUFFS[e.b].desc.toUpperCase()); break;
    case 'smash': popWorld(e.x, e.y + 0.6, 'SMASH', ''); break;
    case 'lamplit': popWorld(e.x, e.y + 0.8, `${e.n} / ${e.of}`, 'g'); break;
    case 'alllamps': popBanner('EVERY LANTERN LIT', 'THE WHOLE LEVEL IS ON YOUR MAP · +' + (e.v || 0).toLocaleString()); break;
    case 'chimedone': popBanner('THE CRYSTALS SING', '+' + (e.v || 0).toLocaleString()); break;
    case 'chimebad': caption('A SOUR NOTE · LISTEN AGAIN'); break;
    case 'ratrun': caption('A PACK RAT WITH A SACK OF GOLD · CATCH IT'); break;
    case 'ratrobbed': popBanner('RAT ROBBED', 'THE SACK IS YOURS'); break;
    case 'ratgone': caption('THE PACK RAT GOT AWAY'); break;
    case 'poor': caption(`YOU NEED ${(e.need || 0).toLocaleString()} MORE GOLD`); break;
    case 'noneed': caption('YOU DO NOT NEED THAT RIGHT NOW'); break;
    case 'shrine': caption(e.text); break;
    case 'bite': caption('A BITE! PULL!'); break;
    case 'nobite': caption('IT GOT AWAY'); break;
    case 'wisp': break;
    case 'wispdone': caption('THE WISP LEADS YOU TO GOLD · +' + (e.v || 0)); break;
    case 'sign': caption(SIGNS[e.text]); break;
    case 'mole': caption('MOLE TRADER · "' + MOLE_LINES[e.line] + '"'); break;
    case 'minercall': hub.bubble('SOMEBODY', ['Hello? Is that a lamp?', 'Over here! Mind the edge!', 'Is somebody there?', 'Do not shoot! I am a person!'][e.who % 4], minerAt(W), 3600); break;
    case 'minerjoin': { const F = FOLK[e.who], T2 = TRADES[F[1]]; hub.bubble(F[0], F[2], minerAt(W), 5200); caption(`${F[0]} · ${T2.name}`); if (F[1] === 'scout') caption('THE WHOLE LEVEL IS ON YOUR MAP'); break; }
    case 'minerhelp': hub.bubble(FOLK[e.who][0], e.text, minerAt(W), 2600); break;
    case 'rescued': { const F = FOLK[e.who], keep = !G.run.auto && !G.run.cave, isNew = keep && !journal.folk.includes(e.who); hub.bubble(F[0], F[3], minerAt(W), 5000); caption(`${isNew ? 'BROUGHT HOME' : 'BACK TO THE LIFT'} · ${F[0]} · +${e.v.toLocaleString()}`);
      if (keep) { journal.counts['miner' + e.who] = (journal.counts['miner' + e.who] || 0) + 1; if (isNew) { journal.folk.push(e.who); G.news.add('miner:' + e.who); if (G.run.items) G.run.items.push(['miner', e.who, F[0]]); hub.toast('miner', e.who, F[0], 'Moves into your camp on the surface.', 'NEW NEIGHBOUR'); } saveJournal(); award('rescue1'); if (journal.folk.length >= 8) award('rescue8'); if (journal.folk.length >= 15) award('rescue15'); } break; }
    case 'bellring': caption(`${e.n} PIECES OF GOLD · ${e.lim} SECONDS · GO!`); break;
    case 'belllost': caption(`${e.n} OF ${e.of} · ${e.left ? 'RING AGAIN: ' + e.left + (e.left > 1 ? ' TRIES' : ' TRY') + ' LEFT' : 'THE BELL FALLS SILENT'}`); break;
    case 'bellwon': popBanner('GOLD RUN WON', `EVERY PIECE · +${e.v.toLocaleString()}`); break;
    case 'gilt': popBanner('SOLID GOLD', `A GILDED CREATURE BURSTS OPEN · +${e.v.toLocaleString()}`); break;
    case 'gift': caption(`GIFT ${e.n} OF ${FROZEN.gifts} · ${{ gold: '+' + e.v.toLocaleString(), dyn: '2 STICKS OF DYNAMITE', flare: '2 FLARES', heart: 'A HEART', oil: 'A FULL LAMP' }[e.has]}`); break;
    case 'giftall': popBanner('EVERY GIFT', `ALL ${FROZEN.gifts} UNWRAPPED · +${e.v.toLocaleString()}`); break;
    case 'treelit': popBanner('LET THERE BE LIGHT', `THE GREAT TREE SHINES · +${e.v.toLocaleString()} · HEARTS AND LAMP FULL`); break;
    case 'treeno': caption(`THE TREE WANTS ${FROZEN.tree} GIFTS · YOU HAVE ${e.n}`); break;
    case 'snowmandie': caption(`SNOWMAN DOWN · +${e.v}`); break;
    case 'idol': popBanner('RUN!', `THE IDOL IS YOURS · +${e.v.toLocaleString()} · THE ROOF IS NOT HAPPY`); break;
    case 'boulderend': if (e.clean) popBanner('NOT A SCRATCH', `YOU OUTRAN THE BOULDER · +${e.v.toLocaleString()}`); break;
    case 'cupshow': hub.bubble('SLIPPERY PETE', RAT_SAYS.show[e.n], ratAt(e), 2000); break;
    case 'cupwin': hub.bubble('SLIPPERY PETE', RAT_SAYS.win[e.n], ratAt(e), 2200); caption(`RIGHT CUP · +${e.v.toLocaleString()}`); break;
    case 'cuplose': hub.bubble('SLIPPERY PETE', RAT_SAYS.lose[e.n], ratAt(e), 2600); caption('WRONG CUP'); break;
    case 'cupall': popBanner('SHARP EYES', 'PETE IS CLEANED OUT'); if (!G.run.auto) award('cupall'); break;
    case 'dogpet': hub.bubble(DOGS[e.coat][0], e.heal ? 'Woof! (You feel better already.)' : 'Woof! (Your lamp burns brighter.)', dogAt(W), 2600); break;
    case 'dogfind': hub.bubble(DOGS[e.coat][0], ['Sniff sniff… WOOF!', 'Woof! Here! Here!', 'Snff. Snff. DIG!'][Math.floor(Math.random() * 3)], dogAt(W), 1800); break;
    case 'doggrowl': hub.bubble(DOGS[e.coat][0], e.what === 'mimic' ? 'Grrrr. (That chest smells wrong.)' : 'Grrrr. (Something is up there.)', dogAt(W), 2800); break;
    case 'dogfound': caption(`${DOGS[e.coat][0]} DUG SOMETHING UP · +${e.v.toLocaleString()}`); break;
    case 'drillgo': caption('LEFT AND RIGHT STEER · HOLD UP OR DOWN TO BORE AT A SLANT · JUMP TO GET OFF'); break;
    case 'drilloff': if (e.why === 'empty') caption('OUT OF STEAM'); break;
    case 'mimicdead': popBanner('BITTEN BACK', `+${e.v.toLocaleString()} · AND EVERYTHING IT HAD EATEN`); break;
    case 'dragonwake': A.playMusic('boss', 0.4); A.play('bossroar', { x: e.x, y: e.y, vol: 1 }); R.shake(0.7); I.rumble(1, 1, 900); caption('THE DRAGON IS AWAKE', true); slowmo(0.45, 1.1); break;
    case 'crown': popBanner('THE KING\'S CHEST', 'It was under her tail'); break;
    case 'tremor': caption('THE MOUNTAIN SHAKES · GOLD FALLS FROM THE ROOF'); if (!G.run.auto) I.rumble(0.7, 0.7, 500); break;
    case 'stew': caption('HOT STEW · ONE HEART AND A SURPRISE'); break;
    case 'streakend': if (e.n >= 8) caption(`STREAK OF ${e.n} · GOLD WAS WORTH ×${comboMul(e.n).toFixed(2)}`); break;
  }
}
const ratAt = (e) => () => [e.x, e.y + 1.35];
const RAT_SAYS = { show: ['Eyes on the shiny!', 'Same shiny. Quicker paws.', 'Nobody follows this one. Nobody!'], win: ['Beginner\'s luck.', 'You watched my paws!', 'Bah!'], lose: ['Hee hee! Empty!', 'So close! So empty!', 'Paws beat eyes!'] };
const dogAt = (W) => () => { const t = (W.things || []).find((q) => q.k === 'dog'); return t ? [t.x, t.y + 1.05] : [0, 0]; };
const minerAt = (W) => () => { const m = W.things.find((t) => t.k === 'miner'); return m ? [m.x, m.y + 2.05] : [0, 0]; };
function onFind(e) {
  const W = G.W, run = G.run;
  let isNew = false;
  const keep = !run.auto && !run.cave;   // (what the autopilot finds is not yours)
  if (e.kind === 'creature') { if (!keep) return; if (!journal.creature.includes(e.id)) { journal.creature.push(e.id); isNew = true; saveJournal(); const c = CREATURES[e.id]; if (c && !run.auto) caption('NEW IN THE BESTIARY · ' + c[0]); } return; }
  run.finds = (run.finds || 0) + 1;
  if (!keep) isNew = false;
  else if (e.id >= 100) { if (!journal.endless.find((x) => x.kind === e.kind && x.id === e.id)) { journal.endless.push({ kind: e.kind, id: e.id, name: e.name, text: e.text }); isNew = true; } }
  else if (journal[e.kind] && !journal[e.kind].includes(e.id)) { journal[e.kind].push(e.id); isNew = true; }
  if (e.kind === 'map') isNew = false;
  if (isNew) { G.news.add(e.kind + ':' + e.id); if (e.kind === 'relic' && run.items) run.items.push(['relic', e.id, e.name]); }
  if (keep) saveJournal();
  if (keep) { if (journal.relic.length >= 3) award('relics3'); if (journal.relic.length >= 15) award('relics15'); if (journal.wonder.length >= 5) award('wonders'); if (journal.fossil.length >= 5) award('fossils'); }
  const kindName = { relic: 'RELIC', fossil: 'FOSSIL', wonder: 'WONDER', note: "THE OLD PROSPECTOR'S NOTE", map: 'TREASURE MAP', cache: 'BURIED CACHE' }[e.kind];
  if (e.kind === 'map') { caption('X MARKS THE SPOT · CHECK YOUR MAP'); }
  if (e.kind === 'cache' && journal.cache.length >= 5) award('caches5');
  const f = $('find');
  f.className = e.kind === 'note' ? 'note' : '';
  f.querySelector('.k').textContent = (isNew ? 'NEW ' : '') + kindName + ' FOUND';
  f.querySelector('.n').textContent = e.kind === 'note' ? 'Scrawled in pencil:' : e.name;
  f.querySelector('.t').textContent = e.text;
  f.querySelector('.p').textContent = '+' + (e.pts || 0).toLocaleString() + (isNew ? ' · ADDED TO YOUR JOURNAL' : '');
  f.classList.remove('hidden');
  G.findT = e.kind === 'note' ? 7 : 4.5;
  A.play(e.kind === 'note' ? 'journal' : e.kind === 'fossil' ? 'fossil' : 'relic', { vol: 0.9 });
  if (e.kind !== 'note') A.overlay('discover', 0.85);
  // the prospector remarks on a relic or a wonder once per run at most, and only on one you have never found
  // (wonders sit near the start of most levels, so an every-time line repeated at the top of every level)
  const talk = (isNew || run.mode === 'playthrough') && (!run.auto || run.mode === 'playthrough');
  if (e.kind === 'relic') { if (talk && !run.saidRelic) { run.saidRelic = true; say('v_relic', 1.2); } R.cinematic(e.x, e.y + 1.2, 8.5, 3.2); slowmo(0.45, 1.4); }
  if (e.kind === 'wonder') {
    if (talk && !run.saidWonder) { run.saidWonder = true; say('v_wonder', 0.8); }
    // the camera tour of the room is for a wonder you are seeing for the first time
    if (isNew || run.mode === 'playthrough') { const room = W.finds.find((x) => x.kind === 'wonder'); R.cinematic((room && room.room ? room.room[0] + 8 : e.x), e.y + 4, 24, 5); slowmo(0.6, 2.5); }
  }
  if (e.kind === 'fossil' || e.kind === 'cache') { R.cinematic(e.x, e.y + 0.8, 9, 2.5); }
}
function slowmo(s, dur) { G.slow = s; G.slowT = dur; if (A.ctx) A.setRate(Math.max(0.6, s)); }
let popN = 0;
function popWorld(x, y, text, cls) {
  if (popN > 14) return;
  const [sx, sy, vis] = R.toScreen(x, y);
  if (!vis) return;
  const d = document.createElement('div'); d.className = 'pop ' + (cls || ''); d.textContent = text; d.style.left = sx + 'px'; d.style.top = sy + 'px';
  $('popups').appendChild(d); popN++;
  setTimeout(() => { d.remove(); popN--; }, 1200);
}
function popBanner(a, b) {
  const el = $('banner'); el.querySelector('.b1').textContent = a; el.querySelector('.b2').textContent = b;
  el.classList.remove('hidden', 'go'); void el.offsetWidth; el.classList.add('go');
  clearTimeout(G.bannerT); G.bannerT = setTimeout(() => el.classList.add('hidden'), 2200);
}
function caption(t, death) { const c = $('caption'); c.textContent = t; c.className = death ? 'dc' : ''; c.classList.remove('hidden'); clearTimeout(G.capT); G.capT = setTimeout(() => c.classList.add('hidden'), 3200); }
// a coin (or gem) flies from the pickup to the gold counter
let flyN = 0;
function flyCoin(x, y, gem) {
  if (flyN > 10 || !document.body.animate) return;
  const [sx, sy, vis] = R.toScreen(x, y); if (!vis) return;
  const box = $('popups').getBoundingClientRect(), t = $('score').getBoundingClientRect();
  const tx = t.left - box.left + Math.min(40, t.width * 0.5), ty = t.top - box.top + t.height / 2;
  const mx = (sx + tx) / 2 + (Math.random() - 0.5) * 140, my = Math.min(sy, ty) - 50 - Math.random() * 70;
  const d = document.createElement('div'); d.className = 'coinfly' + (gem ? ' gem' : ''); $('popups').appendChild(d); flyN++;
  const a = d.animate([
    { transform: `translate(${sx}px, ${sy}px) scale(0.5)`, opacity: 0.3 },
    { transform: `translate(${mx}px, ${my}px) scale(1.15)`, opacity: 1, offset: 0.42 },
    { transform: `translate(${tx}px, ${ty}px) scale(0.55)`, opacity: 0.85 },
  ], { duration: 640 + Math.random() * 140, easing: 'cubic-bezier(.4,0,.65,1)' });
  const done = () => { if (!d.isConnected) return; d.remove(); flyN--; bump(); };
  a.onfinish = done; setTimeout(done, 1200);
}
function bump() { const s = $('score'); s.classList.add('bump'); clearTimeout(G.bumpT); G.bumpT = setTimeout(() => s.classList.remove('bump'), 160); }

// ------------------------------------------------------------------ tips (first time you meet each thing)
const KEYN = () => I.lastKind === 'pad' ? { jump: 'A', pick: 'X', dyn: 'B', flare: 'Y', up: '↑', down: '↓', map: 'VIEW', use: 'LT', hook: 'LB' } : I.lastKind === 'touch' ? { jump: 'JUMP', pick: 'PICK', dyn: 'TNT', flare: 'FLARE', up: 'drag ↑', down: 'drag ↓', map: '▦', use: 'USE', hook: 'HOOK' } : { jump: 'SPACE', pick: 'J', dyn: 'L', flare: 'F', up: 'W / ↑', down: 'S / ↓', map: 'M', use: 'E', hook: 'Q' };
function tip(key, html, cond = true) {
  if (!cond || tipsSeen[key] || settings.tips !== 'on' || (G.run?.auto && !G.run.hands)) return false;
  if (performance.now() - (G.tipAt || -1e9) < (FIXED ? 0 : 4500)) return true;   // let the last tip be read first
  G.tipAt = performance.now();
  tipsSeen[key] = 1; store.set('tips', tipsSeen);
  const t = $('tut'); t.innerHTML = html; t.classList.remove('hidden');
  clearTimeout(G.tutT); G.tutT = setTimeout(() => t.classList.add('hidden'), 6500);
  return true;
}
function tips(W) {
  if (G.state !== 'play' || G.mode === 'demo') return;
  G.tipT += 1 / 10;
  const P = W.players[0], M = W.M, k = KEYN();
  const near = (kind, r) => { const cx = Math.floor(P.x), cy = Math.floor(P.y); for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) if (x >= 0 && y >= 0 && x < M.w && y < M.h && M.tiles[y * M.w + x] === kind) return true; return false; };
  if (P.inCage) return;
  const thing = (r, ...ks) => (W.things || []).some((q) => q.st !== 'gone' && ks.includes(q.k) && Math.hypot(q.x - P.x, q.y - P.y) < r);
  tip('hoard1', `Hold <kbd>${k.down}</kbd> to go on <b>tiptoe</b>. Running, jumping and digging wake her: watch the bar.`, !!W.hoard && G.levelT > 2.5)
  || tip('hoard2', `When she snorts, stop. If her <b>eye</b> is open, nothing may move.`, !!W.hoard && P.x > 13.5)
  || tip('hoard3', `Take as much as you dare, then stand on the <b>lift</b> by the entrance.`, !!W.hoard && W.hoard.got > 4)
  || tip('king', `Jump the rolling snowballs, dodge the leap. When the <b>Snow King</b> lands, his head rolls off: hit it with the <b>PICK</b>!`, !!W.frost && !!W.boss && W.boss.awake)
  || tip('move', `${I.lastKind === 'touch' ? 'Drag with your left thumb to move' : I.lastKind === 'pad' ? 'Move with the left stick or D-pad' : 'Move with <kbd>A</kbd> <kbd>D</kbd>'}, jump with <kbd>${k.jump}</kbd>. Find the <b>lift down</b> at the bottom of the level.`, true)
  || tip('hook', `New: the <b>GRAPPLING HOOK</b> <kbd>${k.hook}</kbd> flies up and ahead and hauls you to the rock. Hold <kbd>${k.up}</kbd> for straight up, <b>JUMP</b> to let go.`, G.levelT > 14 && P.ground && !W.boss && !(journal.life.hook > 3))
  || tip('ladder', `Hold <kbd>${k.up}</kbd> on a ladder to climb. Ladders always catch a fall.`, !W.hoard && near(T.LADDER, 2))
  || tip('soft', `Loose rubble: swing your <b>PICK</b> <kbd>${k.pick}</kbd> to clear it.`, near(T.SOFT, 2))
  || tip('hard', `A cracked boulder. Throw <b>DYNAMITE</b> <kbd>${k.dyn}</kbd> at it — then <b>run</b>, it hurts you too.`, near(T.HARD, 3))
  || tip('vein', `Gold glints in the rock: chip it out with the <b>PICK</b>.`, near(T.VEIN, 2))
  || tip('bat', `Bats! Swing the <b>PICK</b>, or throw a <b>FLARE</b> <kbd>${k.flare}</kbd> — they hate the light.`, W.bats.some((b) => b.st !== 'hang' && b.st !== 'dead' && Math.hypot(b.x - P.x, b.y - P.y) < 7))
  || tip('water', `Water breaks a fall. Swim up with <kbd>${k.up}</kbd> and jump out at the edge.`, near(T.WATER, 2))
  || tip('camp', `A <b>campfire</b>: light it to rest once (hearts and lamp refilled) and save your place.`, W.camps.some((c) => Math.hypot(c.x - P.x, c.y - P.y) < 5))
  || tip('oil', `Your lamp is burning low. Pick up <b>oil cans</b> to keep the dark away.`, P.oil < P.oilMax * 0.4)
  || tip('shade', `A <b>pale shade</b> comes for the dark. A <b>FLARE</b> melts it away.`, W.shades.some((s) => !s.dead))
  || tip('fossil', `Something is set in the rock here... dig it out with the <b>PICK</b>.`, W.finds.some((f) => f.kind === 'fossil' && !f.got && Math.hypot(f.x - P.x, f.y - P.y) < 4))
  || tip('key', `A key opens a locked gate somewhere in this level.`, P.keys.length > 0)
  || tip('xmap', `A <b>treasure map</b>! Find the red <b>X</b>, stand on it and swing your <b>PICK</b> down (<kbd>↓</kbd> + <kbd>${k.pick}</kbd>).`, !!W.mapFound)
  || tip('crate', `Crates, barrels and urns: smash them with the <b>PICK</b> <kbd>${k.pick}</kbd> for supplies.`, thing(3, 'crate', 'barrel', 'urn'))
  || tip('jobs', `Your three <b>CONTRACTS</b> are listed on the left. Each one pays gold and earns a <b>star</b>.`, G.levelT > 14 && (W.jobs || []).length > 0)
  || tip('lamp', `Old lanterns light as you walk past. They fill your lamp a little and keep shades away.`, thing(4, 'lamp'))
  || tip('critter', `A cave critter! <b>Touch it</b> to catch it for your journal, but it is quick.`, thing(6, 'critter'))
  || tip('geode', `An uncut <b>geode</b>. Hit it with the <b>PICK</b> until it splits.`, thing(3, 'geode'))
  || tip('chimes', `<b>Singing crystals</b>: watch the order they play, then strike them the same way.`, thing(4, 'chimes'))
  || tip('tnt', `Red powder barrels go off when hit. Light one, then <b>run</b>.`, thing(4, 'tnt'))
  || tip('bounce', `A springy mushroom. Jump on it and hold on to your hat.`, thing(4, 'bounce'))
  || tip('wisp', `A blue <b>wisp</b>. Follow it and see where it goes.`, thing(7, 'wisp'))
  || tip('miner', `A <b>lost miner</b>! Press <kbd>${k.use}</kbd> beside them. They follow you to the lift, and their trade helps you on the way.`, thing(7, 'miner'))
  || tip('bell', `The foreman's <b>bell</b>. Ring it with <kbd>${k.use}</kbd>, then grab every piece of gold before the clock runs out.`, thing(5, 'bell'))
  || tip('ice', `<b>Ice!</b> You run faster on it and stop slower. Let go early.`, !!W.frost && !!P.ice)
  || tip('gift', `<b>Gifts</b>: eight in every frozen level. Five light the <b>great tree</b>.`, !!W.frost && !W.boss && G.levelT > 3)
  || tip('snowman', `That snowman has an arm. Snowballs only shove you: get close and use the <b>PICK</b>.`, !!W.frost && (W.things || []).some((q) => q.k === 'snowman' && q.st === 'wind'))
  || tip('ghost', G.ghost && G.ghost.who === 'me' ? 'That blue <b>ghost</b> is your best run of the day. Beat it and it learns your new one.' : 'The <b>foreman\'s ghost</b> digs the same level beside you. Bring out more gold than it does!', !!G.ghost && G.levelT > 3)
  || tip('cups', `The <b>cup game</b> is free. <kbd>${k.use}</kbd> to start, watch the nugget, then stand at its cup and press <kbd>${k.use}</kbd>.`, (W.things || []).some((q) => q.k === 'cups' && q.st === 'idle' && Math.hypot(q.x - P.x, q.y - P.y) < 4))
  || tip('zip', `A <b>zip line</b>: <kbd>${k.use}</kbd> at the top post rides it, <b>JUMP</b> lets go.`, (W.things || []).some((q) => q.k === 'zip' && Math.hypot(q.x - P.x, q.y - P.y) < 4))
  || tip('idol', `A <b>golden idol</b>, just standing there. Press <b>USE</b> to take it. What could go wrong?`, (W.things || []).some((q) => q.k === 'idol' && q.st === 'idle' && Math.hypot(q.x - P.x, q.y - P.y) < 5))
  || tip('boulder', `Run! Or <b>JUMP</b> over it when it is close, or get up a ladder.`, (W.things || []).some((q) => q.k === 'boulder' && q.st !== 'gone'))
  || tip('dog', `<b>${DOGS[(W.dog ?? 0)][0]}</b> comes along: fetches gold, finds buried treasure and growls at trouble.`, W.dog !== null && !W.isBoss && W.t > 7)
  || tip('drill', `A <b>steam drill</b>! Stand on it and press <b>USE</b>. It goes through rock as if it were cheese.`, (W.things || []).some((q) => q.k === 'drill' && q.st === 'idle' && Math.hypot(q.x - P.x, q.y - P.y) < 5))
  || tip('mimic', `That is no chest! Hit it with the <b>PICK</b>. It is full of gold.`, (W.things || []).some((q) => q.k === 'mimic' && (q.st === 'wake' || q.st === 'hunt') && Math.hypot(q.x - P.x, q.y - P.y) < 6))
  || tip('spider', `A <b>cave spider</b> drops on whoever walks under it. Step aside when the dust falls, then hit it.`, (W.things || []).some((q) => q.k === 'spider' && ['warn', 'drop', 'hang'].includes(q.st) && Math.hypot(q.x - P.x, q.y - P.y) < 9))
  || tip('gilt', `A <b>gilded</b> creature. It is quick, and it is solid gold.`, [...W.crawlers, ...W.bats].some((c) => c.gilt === 1 && Math.hypot(c.x - P.x, c.y - P.y) < 9))
  || tip('use', `Press <kbd>${k.use}</kbd> to use what is in front of you.`, !!W.prompt)
  || tip('map', `Press <kbd>${k.map}</kbd> for the map of everywhere your lamp has been.`, G.levelT > 50);
}

// ------------------------------------------------------------------ HUD
let hudN = 0;
function hud(W) {
  const P = W.players[0];
  $('score').textContent = W.score.toLocaleString();
  const h = $('hearts');
  const want = P.maxHp + P.helmet;
  if (h.children.length !== want) { h.innerHTML = ''; for (let i = 0; i < want; i++) h.appendChild(document.createElement('i')); }
  [...h.children].forEach((el, i) => { el.className = i < P.maxHp ? (i < P.hp ? '' : 'off') : 'helm'; });
  $('lives').innerHTML = `×<b>${W.lives}</b>`;
  const oil = P.oil / P.oilMax;
  $('oil').querySelector('.bar i').style.width = Math.round(oil * 100) + '%';
  $('oil').classList.toggle('low', oil < 0.22);
  $('oil').querySelector('.lamp').classList.toggle('dim', oil <= 0);
  $('dyn').textContent = P.dyn; $('flr').textContent = P.flares;
  $('keyw').classList.toggle('hidden', !P.keys.length); $('keys').textContent = P.keys.length;
  $('timer').textContent = fmtT(W.t); if (G.caveLoot) { let n = 0; for (const l of G.caveLoot) if (l.got) n++; $('hiscore').textContent = `${n} / ${G.caveLoot.length}`; }
  const tot = { relic: 0, fossil: 0, wonder: 0, note: 0, cache: 0 }, got = { relic: 0, fossil: 0, wonder: 0, note: 0, cache: 0 };
  for (const f of W.finds) { if (!(f.kind in tot)) continue; tot[f.kind]++; if (f.got) got[f.kind]++; }
  const sym = { relic: '◆', fossil: '❂', wonder: '✧', note: '✎', cache: '✕' };
  $('finds').innerHTML = Object.keys(tot).filter((k) => tot[k]).map((k) => `<span class="${got[k] >= tot[k] ? 'all' : ''}">${sym[k]} <b>${got[k]}/${tot[k]}</b></span>`).join('') + (W.isBoss ? '' : ` <span>SEEN <b>${W.openCells ? Math.round(W.stats.seen / W.openCells * 100) : 0}%</b></span>`);
  if (W.hoard) { const D = W.hoard, on = D.st !== 'sleep', br = R.hoard ? R.hoard.breath : 0; if (br > 0 && !(G.brP > 0) && !on && D.eye === 'shut' && G.state === 'play') A.play('snore', { x: D.x, y: W.M.arena.floorY + 1, vol: 0.75 }); G.brP = br; const tx = on ? (P.dead ? 'THE DRAGON' : 'SHE IS AWAKE · RUN FOR THE LIFT') : D.eye === 'open' ? 'HER EYE IS OPEN · DON\'T MOVE' : D.eye === 'warn' ? 'SHE STIRS…' : D.noise > 0.6 ? 'SHE IS NEARLY AWAKE' : D.noise > 0.25 ? 'SHE SLEEPS LIGHTLY' : 'SHE SLEEPS'; if ($('boss-name').textContent !== tx) $('boss-name').textContent = tx; $('bossbar').querySelector('.bar i').style.width = (on ? 100 : D.noise * 100) + '%'; $('bossbar').classList.toggle('eye', D.eye === 'open'); } else $('bossbar').classList.remove('eye');
  if (W.boss) $('bossbar').querySelector('.bar i').style.width = Math.max(0, W.boss.hp / W.boss.maxHp * 100) + '%';
  if (++hudN % 3 === 0) drawMini(W);
  hub.hud(W);
}
function drawMini(W) {
  const cv = $('mini'), c = cv.getContext('2d'), M = W.M, P = W.players[0];
  const s = 2, vw = cv.width / s, vh = cv.height / s;
  const x0 = Math.floor(P.x - vw / 2), y0 = Math.floor(P.y - vh / 2);
  c.fillStyle = 'rgba(0,0,0,0.6)'; c.fillRect(0, 0, cv.width, cv.height);
  for (let yy = 0; yy < vh; yy++) for (let xx = 0; xx < vw; xx++) {
    const x = x0 + xx, y = y0 + yy;
    if (x < 0 || y < 0 || x >= M.w || y >= M.h) continue;
    const i = y * M.w + x; if (!M.seen[i] && !W.mapAll) continue;
    const t = M.tiles[i];
    if (t === T.ROCK) continue;
    c.fillStyle = t === T.WATER ? '#1f5a78' : t === T.LAVA ? '#b03010' : t === T.LADDER ? '#8a6a3a' : t === T.VEIN ? '#c89a30' : (t === T.SOFT || t === T.HARD) ? '#5a4a3a' : '#3a2f24';
    c.fillRect(xx * s, (vh - 1 - yy) * s, s, s);
  }
  const pt = (x, y, col) => { const sx = (x - x0) * s, sy = (vh - (y - y0)) * s; if (sx < 0 || sy < 0 || sx > cv.width || sy > cv.height) return; c.fillStyle = col; c.fillRect(sx - 2, sy - 2, 4, 4); };
  if (M.exit && (W.mapAll || M.seen[M.exit.y * M.w + Math.floor(M.exit.x)])) pt(M.exit.x, M.exit.y + 0.5, '#7dff9a');
  for (const f of W.finds) if (!f.got && f.kind !== 'cache' && (W.mapAll || M.seen[Math.floor(f.y) * M.w + Math.floor(f.x)])) pt(f.x, f.y + 0.5, '#c08aff');
  for (const m of hub.mapMarks(W)) if (!m.dead) pt(m.x, m.y + 0.5, m.c);
  if (G.way) pt(G.way.x, G.way.y, '#8ff0ff');
  const cache = W.mapFound && W.finds.find((f) => f.kind === 'cache' && !f.got);
  if (cache) { const sx = (cache.x - x0) * s, sy = (vh - (cache.y + 1 - y0)) * s; c.strokeStyle = '#ff4a30'; c.lineWidth = 2; c.beginPath(); c.moveTo(sx - 4, sy - 4); c.lineTo(sx + 4, sy + 4); c.moveTo(sx + 4, sy - 4); c.lineTo(sx - 4, sy + 4); c.stroke(); }
  if (G.rival && !G.rival.done) { const S = G.rival.pose(M); pt(S.x, S.y + 0.8, G.rival.R.col); }
  pt(P.x, P.y + 0.8, '#ffd27a');
}
function touchUI() {
  const on = I.touchOn && G.state === 'play' && G.mode !== 'demo' && !(G.run && G.run.auto && !G.run.hands);
  hub.aiBar(G.state === 'cart' ? null : G.run, I.touchOn);
  $('touch').classList.toggle('hidden', !on);
  $('tb-pause').classList.toggle('hidden', !(G.state === 'play' && G.mode !== 'demo'));
  $('tb-map').classList.toggle('hidden', !(G.state === 'play' && G.mode !== 'demo' && !G.W?.isBoss));
}
let musX = null;
addEventListener('pointerdown', (e) => { if ((G.state === 'museum' || G.state === 'basecamp') && !e.target.closest('button, .card')) musX = e.clientX; });
addEventListener('pointerup', (e) => { if (musX !== null) { const dx = e.clientX - musX; if (Math.abs(dx) > 40) { if (G.state === 'museum') museumGo(dx < 0 ? 1 : -1); else if (G.state === 'basecamp') campGo(dx < 0 ? 1 : -1); } } musX = null; });
I.stickUI = (s) => { const el = $('stick'); if (!s) { el.classList.remove('on'); return; } el.classList.add('on'); el.style.left = s.sx + 'px'; el.style.top = s.sy + 'px'; const i = el.querySelector('i'); i.style.transform = `translate(${s.x - s.sx}px, ${s.y - s.sy}px)`; };

// ------------------------------------------------------------------ demo (attract) and AI playthrough
const DEMO_LEVELS = [[0, 1], [1, 0], [2, 1], [0, 3], [3, 0], [1, 3], [4, 1], [2, 3], [3, 2], [4, 0]];
let demoI = Math.floor(Math.random() * DEMO_LEVELS.length);
function startDemo() {
  const [d, l] = DEMO_LEVELS[demoI++ % DEMO_LEVELS.length];
  A.unlock();
  startCampaign(d, { level: l, mode: 'demo', auto: 'demo', diff: 'normal', seed: (Date.now() & 0xffff) + demoI });
  G.mode = 'demo'; G.demoT = 0;
  $('demo-badge').classList.remove('hidden');
  touchUI();
}
function endDemo() {
  $('demo-badge').classList.add('hidden');
  toTitle();
}
function toTitle() {
  if (G.run && !G.run.auto && G.W && G.state !== 'title') { bank(G.W, false); logRun(G.W); }
  A.hush(); A.stopLoops(); A.muffle(false); G.paused = false; G.ride = null; $('cartui').classList.add('hidden'); drill.leave();
  G.state = 'title'; G.mode = 'title'; G.run = null; G.replay = null; G.rival = null;
  $('hud').classList.add('hidden'); $('bossbar').classList.add('hidden'); $('demo-badge').classList.add('hidden'); $('letterbox').classList.add('hidden'); $('find').classList.add('hidden'); $('tut').classList.add('hidden');
  // a quiet scene behind the title: the copper workings in lamp light
  const W = makeWorld({ seed: 1234, mode: 'campaign', diff: 'normal', depth: 0, level: 0, carry: { dog: loadout.dog === 'none' ? null : dogCoat() } });
  { const D = W.things.find((t) => t.k === 'dog'); if (D) { D.x = W.M.start.x + 2.7; D.y = W.M.start.y; D.st = 'follow'; D.face = -1; } }
  W.cage.state = 'landed'; W.players[0].inCage = false; W.players[0].y = W.M.start.y;
  G.W = W; R.load(W);
  G.idleT = 0;
  show('title');
  A.playMusic('title'); if (A.ctx) A.setBed('amb', BIOMES[0].amb, 0.14);
  touchUI();
  if (G.cavePending) setTimeout(() => { if (G.cavePending && G.state === 'title' && G.screen === 'title') sentCave(); }, 0);   // a cave link that came in while something else was going on
}

// ------------------------------------------------------------------ the loop
function tick(dt) {
  I.pollPads(); { const nh = $('hud').classList.contains('hidden'); if (nh !== G.nohud) { G.nohud = nh; document.body.classList.toggle('nohud', nh); } }
  const W = G.W;
  if (!W) return;
  const playing = G.state === 'play' && !G.paused;
  // slow motion
  if (G.slowT > 0) { G.slowT -= dt; if (G.slowT <= 0) { G.slow = 1; if (A.ctx) A.setRate(1); } }
  if (G.state === 'museum' || G.state === 'basecamp' || R.ride || R.bore || G.replay) hideGhost(R);
  if (G.state === 'museum') { R.museumFrame(dt, G.museumSel); return; }
  if (G.state === 'basecamp') { campFrame(R, dt, STOPS[G.campSel]); return; }
  if (R.bore && (G.state === 'bore' || G.state === 'borend' || G.state === 'between')) { drill.tick(dt); return; }
  if (R.ride && (G.state === 'cart' || G.state === 'cartend' || G.state === 'shop' || G.state === 'between')) { cartTick(dt); return; }
  if (G.replay) {
    const evs = G.replay.advance(dt * 0.6);
    for (const e of evs) { R.event(e, G.replay.W); if (SND[e.k] && SND[e.k][0] && A.ctx) A.play(SND[e.k][0], { x: e.x, y: e.y, vol: SND[e.k][1] * 0.8 }); }
    R.frame(G.replay.W, dt, {});
    if (G.replay.done) endReplay();
    return;
  }
  if (playing) {
    const sp = aiSpeed(), most = 12 * sp;
    G.acc += dt * G.slow * sp;
    let n = 0;
    while (G.acc >= STEP && n < most) {
      const P = W.players[0];
      if (G.ap) P.input = G.ap.control(W); else P.input = I.control();
      if (G.campPress > 0) { P.input.camp = G.campPress === 2; G.campPress--; }
      if (!G.rival) { rec.tick(W); rec.input(W); }   // (a replay plays one world again; a race has two)
      step(W, STEP);
      if (G.ghost) G.ghost.step(W); if (G.rival) G.rival.step(W);
      for (const e of drainEvents(W)) onEvent(e);
      G.run.purse = W.purse;
      G.acc -= STEP; n++;
      if (W.clear || W.over) break;
    }
    if (n >= most) G.acc = 0;
    G.levelT += dt;
    if (W.clear && W.clearT > (W.isBoss ? 0.3 : 0.2) && G.state === 'play') { if (G.mode === 'demo') endDemoLevel(); else levelDone(); }
    if (W.over && G.state === 'play' && W.hoard && G.run.detour) { detourDone(false); }
    if (G.rival && G.state === 'play') { const V = G.rival; for (const e of V.ev) { R.event(e, W); const s = SND[e.k] || (e.k === 'smash' ? ['splinter', 0.6] : null); if (s && s[0] && A.ctx) A.play(s[0], { x: e.x, y: e.y, vol: s[1] * 0.7, rate: s[3] ?? 1 }); } V.ev.length = 0; if (V.words.length) { rivalSays(V, W, V.words.pop()); V.words.length = 0; } if (W.over || (V.whistle && !W.clear)) raceEnd(); }
    if (W.over && G.state === 'play') {
      if (G.mode === 'demo') endDemoLevel();
      else if (G.run.watch && !G.run.cave) { const run = G.run; G.state = 'between'; setTimeout(() => { if (G.run !== run || G.state !== 'between') return; G.run.carry = { up: G.run.up }; loadLevel(); }, FIXED ? 0 : 2500); }
      else { const run = G.run; G.state = 'between'; setTimeout(() => { if (G.run === run && G.state === 'between') gameOver(); }, FIXED ? 0 : 2200); }
    }
    if (G.mode === 'demo') { G.demoT += dt; if (G.demoT > 70) endDemoLevel(); }
    if (G.findT > 0) { G.findT -= dt; if (G.findT <= 0) $('find').classList.add('hidden'); }
    if (Math.floor(G.levelT * 10) !== Math.floor((G.levelT - dt) * 10)) tips(W);
    hud(W);
    if (G.ghost) {
      const g = G.ghost, d = W.score - g.score, side = d >= 0 ? 1 : -1, n = g.who === 'me' ? 'YOUR BEST' : 'THE FOREMAN';
      if (g.done && !g.told) { g.told = 1; caption(g.done === 'over' ? `${n} FELL HERE WITH ${g.score.toLocaleString()}` : `${n} IS OUT WITH ${g.score.toLocaleString()}`); }
      if (G.ghostSaid && side !== G.ghostSaid && G.levelT - (G.ghostAt || -9) > 6) { G.ghostAt = G.levelT; caption(side > 0 ? `YOU TAKE THE LEAD` : `${n} TAKES THE LEAD`); if (side > 0) A.play('bigloot', { vol: 0.5 }); G.ghostSaid = side; } else if (!G.ghostSaid && Math.abs(d) > 200) G.ghostSaid = side;
    }
    if (A.ctx) {
      A.setListener(R.camera);
      const fl = W.flares.find((f) => !f.dead);
      if (fl && G.state === 'play' && !W.clear) { A.loop('flare', 'flareloop', 0.4); A.setLoop('flare', fl.x, fl.y, 0, 1); } else A.setLoop('flare', 0, 0, 0, 0);
    }
  } else if (G.state === 'title') {
    G.idleT += dt;
    if (G.idleT > 90 && G.screen === 'title' && !Q.has('test')) startDemo();
  }
  // draw the world as it is NOW (the tick may have just started a new level, e.g. the demo into a guardian lair)
  const Wn = G.W;
  if (G.ghost && (G.state === 'play' || G.state === 'between') && Wn && !G.paused) drawGhost(R, G.ghost, Wn, dt, G.levelT); else if (!G.paused) hideGhost(R);
  if (!G.paused || !G.rival) R.rival(G.rival, Wn, dt);
  const titleCam = G.state === 'title' ? { x: Wn.M.start.x + 1.2, y: Wn.M.start.y + 1.5, d: 12 } : null;   // (the digger and the dog stand in the gap between the menu and the notices)
  R.frame(Wn, playing ? dt * aiSpeed() : dt, { title: titleCam, desat: G.state === 'results' ? 0.4 : 0 });
}
// ---- the AI playthrough: watch it from any depth at up to four times the speed, take the pick over, hand it back.
// run.auto stays set while a person drives (run.hands), so nothing in such a run counts for scores or collections
const aiSpeed = () => (G.run && G.run.watch && G.ap ? +settings.aiSpeed || 1 : 1);
function startWatch() {
  const from = settings.aiFrom, o = { auto: 'demo', diff: settings.aiDiff };
  if (from === 'deep') startEndless({ ...o, watch: true }); else if (from === 'hoard') startCampaign(0, { ...o, mode: 'hoard', purse: 0, watch: true }); else if (from === 'frost') startCampaign(2, { ...o, mode: 'frost', purse: 0, watch: true }); else startCampaign(+from || 0, { ...o, mode: 'playthrough' });
}
function aiHands(on) {
  const run = G.run; if (!run || !run.watch) return;
  run.hands = on; G.ap = on ? null : new Autopilot(run.auto, levelSeed(run) & 0xffff); I.taps.clear(); G.acc = 0;
  caption(on ? 'YOU HAVE THE PICK' : 'THE AI HAS THE PICK'); touchUI();
}
function aiToggle() {
  const run = G.run; if (!run || !G.W || (run.solo && !run.watch) || !['play', 'paused'].includes(G.state)) return;
  if (run.watch) aiHands(!run.hands);
  else {   // your own run, handed over: what you earned so far is kept, the rest does not count
    bank(G.W, false); logRun(G.W);
    run.auto = 'demo'; run.watch = true; if (run.mode === 'campaign') G.mode = run.mode = 'playthrough';
    aiHands(false);
  }
  if (G.state === 'paused') { if (G.screen !== 'pause') return; resume(); }
  touchUI();
}
function endDemoLevel() {
  G.state = 'between';
  $('fade').classList.add('on');
  setTimeout(() => { $('fade').classList.remove('on'); if (G.mode === 'demo') { if (demoI % 3 === 0) endDemo(); else startDemo(); } }, FIXED ? 0 : 700);
}
function startReplay() {
  if (!G.clip) return;
  const c = G.clip;
  G.replay = new Replay(cloneWorld(c.snap), c.inputs, c.keyN, c.endN);
  G.prevScreen = G.screen; document.body.classList.remove('paused');
  for (const s of SCREENS) $(s).classList.add('hidden');
  $('letterbox').classList.remove('hidden');
  R.load(G.replay.W);
  A.play('rewind', { vol: 0.6 });
}
function endReplay() {
  G.replay = null;
  $('letterbox').classList.add('hidden');
  R.load(G.W);
  show(G.prevScreen || 'title');
}

let last = performance.now();
function raf(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!FIXED) tick(dt);
  requestAnimationFrame(raf);
}

// ------------------------------------------------------------------ UI wiring
function act(a, el) {
  const first = !A.ctx; A.unlock(); if (first && G.state === 'title') { A.playMusic('title'); A.setBed('amb', BIOMES[0].amb, 0.14); }   // (no sound before the first click, so none had started)
  if (el && el.blur) el.blur();   // (or the next SPACE would press it again)
  if (a !== 'back') A.play('uiok', { vol: 0.5 });
  if (a === 'caves') { show('cavelist', true); return; }
  if (a === 'cave-again') { if (G.state === 'paused' && G.run && G.run.cave) { const N = G.run.cave; toTitle(); playCave(N.P, N); } return; }
  if (a.startsWith('cave-')) { caves.act(a, el); return; }
  if (a === 'bore') { if (G.state === 'title') drill.open(); return; }
  if (a.startsWith('bore-')) { drillAct(a, el); return; }
  switch (a) {
    case 'campaign': startCampaign(0); break;
    case 'daily': startDaily(); break;
    case 'basecamp': openCamp(); break;
    case 'camp-prev': campGo(-1); break;
    case 'camp-next': campGo(1); break;
    case 'camp-build': campBuild(); break;
    case 'camp-jar': campJar(); break;
    case 'rush': startRush(); break;
    case 'frost': startFrost(); break;
    case 'hoard': startHoard(); break;
    case 'race': openRace(); break;
    case 'race-go': if (G.state === 'title') startRace(); else if (G.state === 'report' && G.after) { const f = G.after; G.after = null; f(); } break;
    case 'cart': if (G.state === 'title' || G.state === 'cartend') startCart({ biome: Math.floor(Math.random() * (Math.min(DEPTHS - 1, reached) + 1)) }); break;
    case 'cart-pause': cartPause(); break;
    case 'cart-out': G.ridePaused = false; A.muffle(false); $('cart-pause').classList.add('hidden'); if (G.ride) { G.ride.over = 'out'; cartOver(); } break;
    case 'cart-go': if (G.state === 'cartend' && G.run) toStore(); break;
    case 'pan': show('pan', true); break;
    case 'pan-new': hub.panNew(); break;
    case 'takings': collectTakings(); break;
    case 'stone': buyStone(); break;
    case 'crack': if (G.run && G.run.stone && G.run.stone.hp > 0) crackStone(); else buyStone(); break;
    case 'rp-next': if (G.state === 'report' && G.after) { const f = G.after; G.after = null; f(); } break;
    case 'depths': show('depths', true); break;
    case 'endless': startEndless(); break;
    case 'playthrough': show('ai', true); break;
    case 'ai-start': startWatch(); break;
    case 'ai-toggle': aiToggle(); break;
    case 'ai-skip': if (G.run?.watch && G.state === 'play') levelDone(); break;
    case 'journal': show('journal', true); break;
    case 'museum': openMuseum(); break;
    case 'locker': if (G.state === 'museum') { G.lockerFromMuseum = true; } show('locker', G.state !== 'museum'); break;
    case 'mus-prev': museumGo(-1); break;
    case 'mus-next': museumGo(1); break;
    case 'scores': show('scores', true); break;
    case 'medals': show('medals', true); break;
    case 'options': show('options', true); break;
    case 'help': show('help', true); break;
    case 'back': back(); break;
    case 'next': nextFromShop(); break;
    case 'replay': startReplay(); break;
    case 'continue': continueRun(); break;
    case 'done': toTitle(); break;
    case 'resume': resume(); break;
    case 'map': if (G.W && !G.W.isBoss && (G.state === 'play' || G.state === 'paused')) { if (G.state === 'play') pause(); show('map', true); } break;
    case 'quit': quitRun(); break;
    case 'ini-save': submitIni(); break;
    case 'camp': resume(); G.campPress = 2; break;
    case 'reload': location.reload(); break;
  }
}
function drillAct(a, el) {
  if (a === 'bore-go' || a === 'bore-watch') { if (G.state === 'title' || G.state === 'borend') { if (iniOpen) submitIni(); drill.start(a === 'bore-watch'); } }
  else if (a === 'bore-shop') drill.shop(); else if (a === 'bore-shut') drill.shut(); else if (a === 'bore-buy') drill.buy(el.dataset.k); else if (a === 'bore-pause') drill.pause(); else if (a === 'bore-hands' || a === 'bore-aiset') drill.hands(); else if (a === 'bore-end') drill.endNow();
  else if (a === 'bore-speed') { settings.aiSpeed = { 1: '2', 2: '4' }[settings.aiSpeed] || '1'; saveSettings(); applySettings(); drill.touch(); }
}
function pause() { if (G.state !== 'play' || G.mode === 'demo') return; G.state = 'paused'; G.paused = true; $('pause-sub').textContent = $('depth-name').textContent + ' · ' + $('level-name').textContent; $('pause-replay').classList.toggle('hidden', !G.clip); $('pause-again').classList.toggle('hidden', !G.run.cave); $('pause').querySelector('[data-act="quit"]').textContent = G.run.cave ? 'LEAVE THE CAVE' : 'QUIT TO TITLE'; $('pause').querySelector('[data-act="map"]').classList.toggle('hidden', !!G.W.isBoss); $('pause-camp').classList.toggle('hidden', !!(G.W.boss || G.W.hoard)); { const b = $('pause-ai'), r = G.run; b.classList.toggle('hidden', !!r.solo && !r.watch); b.innerHTML = r.watch && !r.hands ? 'TAKE OVER<small>You dig from here</small>' : `LET THE AI PLAY<small>${r.watch ? 'Hand the pick back' : 'Watch it dig on. This run stops counting for scores'}</small>`; } A.muffle(true); if (A.ctx) A.setLoop('flare', 0, 0, 0, 0); hub.pause(G.W); show('pause'); }
function resume() { if (G.state !== 'paused') return; G.state = 'play'; G.paused = false; I.hold(); A.muffle(false); for (const s of SCREENS) $(s).classList.add('hidden'); G.screen = null; document.body.classList.remove('paused'); touchUI(); }
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (G.state === 'play' && !(G.run && G.run.watch && !G.run.hands)) pause(); else if (G.state === 'cart' && !G.rideAI && !G.ridePaused) cartPause(true); else if (G.state === 'bore' && !G.screen && !drill.ai) drill.pause(); if (A.ctx) A.ctx.suspend(); }
  else if (A.ctx) A.ctx.resume();
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (b) { act(b.dataset.act, b); return; }
  const o = e.target.closest('[data-opt] button');
  if (o) { const k = o.parentElement.dataset.opt; settings[k] = o.dataset.v; o.blur(); saveSettings(); applySettings(); A.play('uimove', { vol: 0.5 }); if (k === 'quality') $('q-reload').classList.remove('hidden'); if (k === 'touch') touchUI(); return; }
  const bt = e.target.closest('[data-bet]'); if (bt) { placeBet(+bt.dataset.bet); return; }
  const jt = e.target.closest('[data-jt]'); if (jt) { jTab = jt.dataset.jt; drawJournal(); A.play('journal', { vol: 0.5 }); return; }
  const eqb = e.target.closest('[data-eq]'); if (eqb) { const [kind, key] = eqb.dataset.eq.split(':'); equip(kind, key); return; }
  const tb = e.target.closest('[data-tab]'); if (tb) { hsTab = tb.dataset.tab; drawScores(); return; }
  const hd = e.target.closest('[data-hd]'); if (hd) { hsDiff = hd.dataset.hd; drawScores(); return; }
  const ib = e.target.closest('[data-ini]'); if (ib) { const i = +ib.dataset.ini, d = +ib.dataset.d; ini[i] = String.fromCharCode(((ini[i].charCodeAt(0) - 65 + d + 26) % 26) + 65); iniPos = i; drawIni(); return; }
});
document.addEventListener('input', (e) => { const r = e.target.closest('[data-set]'); if (r) { settings[r.dataset.set] = +r.value; saveSettings(); applySettings(); } });
I.on('tap', (k) => { if (k === 'pause') { if (G.replay) endReplay(); else if (G.state === 'play') pause(); else if (G.state === 'paused') resume(); } if (k === 'map') { if (G.replay) endReplay(); else act('map'); } });
I.on('pause', (by) => { if (G.screen === 'builder') { if (by === 'pad') caves.act('cave-test'); else caves.leave(); return; } if (CAVE_SCREENS.includes(G.screen)) { caveBack(); return; } if (by === 'key' && performance.now() - iniKey < 30 && (G.state === 'cartend' || G.state === 'borend')) return; if (G.state === 'bore') { drill.pause(); return; } if (G.state === 'borend') { toTitle(); return; } if (G.state === 'cart') { cartPause(); return; } if (G.state === 'cartend') { if (G.run) act('cart-go'); else toTitle(); return; } if (G.state === 'basecamp') { toTitle(); return; } if (G.state === 'museum') { if (G.screen === 'locker') back(); else toTitle(); return; } if (G.replay) { endReplay(); return; } if (G.state === 'play') pause(); else if (G.state === 'paused' && G.screen === 'pause') resume(); else if (G.screen && !noBack()) back(); });
I.on('map', () => { if (G.state === 'play' && G.mode !== 'demo') act('map'); else if (G.screen === 'map') back(); });
for (const event of ['pointermove','focusin','wheel','scroll']) document.addEventListener(event, () => { if (G.state === 'title') G.idleT = 0; }, { passive: true, capture: true });
I.on('any', () => { G.idleT = 0; if (G.mode === 'demo') { endDemo(); return true; } });
const noBack = () => ['title', 'results', 'shop', 'report'].includes(G.screen) || (G.screen === 'racecard' && G.state !== 'title');   // (screens that must be answered)
I.on('back', () => { if (G.replay) { endReplay(); return; } if (G.screen === 'builder') { caves.leave(); return; } if (CAVE_SCREENS.includes(G.screen)) { caveBack(); return; } if (G.state === 'bore') { if (G.screen) drill.pause(); return; } if (G.state === 'borend') { toTitle(); return; } if (G.state === 'cartend') { if (G.run) act('cart-go'); else toTitle(); return; } if (G.state === 'cart' && G.ridePaused) { act('cart-out'); return; } if (G.screen && !noBack()) back(); });
// keyboard / pad menu navigation
function menuItems() { const scr = G.screen && $(G.screen); if (!scr) return []; return [...scr.querySelectorAll('.mbtn:not(.hidden):not([disabled]), .upg, .sec:not([disabled]), button.good:not([disabled]), .seg button, .opt input[type="range"], .mini:not([disabled]), .stone, .lock-it[data-eq], .jtabs button, .shelf .cv, #cavelist .bb')].filter((b) => b.offsetParent); }
let iniKey = -1e9;
const caveBack = () => { if (G.screen === 'cavecard') caves.act('cave-back'); else show('title'); };
I.on('key', (k, e) => {
  if (e && e.target && e.target.tagName === 'INPUT' && e.target.type !== 'range') return;   // (typing a name or a link)
  if (G.screen === 'builder' && G.state === 'title') { if (k !== 'Escape' && k !== 'KeyP') caves.key(k, e); return; }
  if (G.state === 'cart') { if (G.ridePaused) { if (k === 'Enter' || k === 'Space') cartPause(false); else if (k === 'Backspace') act('cart-out'); return; } const m = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyK: 'jump', KeyZ: 'jump', ArrowDown: 'duck', KeyS: 'duck' }[k]; if (m) cartIn(m); return; }
  if ((G.screen === 'results' || G.screen === 'cartend' || G.screen === 'borecard') && iniOpen) {
    if (k !== 'Escape') iniKey = performance.now(); if (performance.now() - iniAt < 350) return;   // (a key still being hammered from the game)
    if (e && /^Key[A-Z]$/.test(k)) { ini[iniPos] = k.slice(3); iniPos = Math.min(2, iniPos + 1); drawIni(); return; }
    if (k === 'ArrowUp' || k === 'ArrowDown') { const d = k === 'ArrowUp' ? 1 : -1; ini[iniPos] = String.fromCharCode(((ini[iniPos].charCodeAt(0) - 65 + d + 26) % 26) + 65); drawIni(); return; }
    if (k === 'ArrowLeft') { iniPos = Math.max(0, iniPos - 1); drawIni(); return; }
    if (k === 'ArrowRight') { iniPos = Math.min(2, iniPos + 1); drawIni(); return; }
    if (k === 'Enter' || k === 'Space') { submitIni(); return; }
    if (k === 'Backspace') { iniPos = Math.max(0, iniPos - 1); drawIni(); return; }
  }
  if (G.state === 'bore' && !G.screen) { if (k === 'KeyT') drill.hands(); else if (drill.ai && k === 'KeyG') drillAct('bore-speed'); return; }
  if (G.screen === 'boreshop' && (k === 'KeyE' || k === 'Backspace')) { drill.shut(); return; }
  if (G.run?.watch && G.state === 'play') {
    if (k === 'KeyT') act('ai-toggle');
    else if (k === 'KeyN' && G.ap) act('ai-skip');
    else if (k === 'KeyG' && G.ap) { settings.aiSpeed = { 1: '2', 2: '4' }[settings.aiSpeed] || '1'; saveSettings(); applySettings(); }
  }
  if (!G.screen || G.state === 'play') return;
  if (G.screen === 'locker' && k === 'Backspace') { back(); return; }
  if ((G.screen === 'museum' || G.screen === 'basecamp') && (hallKey(k))) return;
  if (G.screen === 'museum') { if (k === 'ArrowLeft' || k === 'KeyA') museumGo(-1); else if (k === 'ArrowRight' || k === 'KeyD') museumGo(1); else if (k === 'Escape' || k === 'Backspace' || k === 'Enter') toTitle(); return; }
  if (G.screen === 'basecamp') { if (k === 'ArrowLeft' || k === 'KeyA') campGo(-1); else if (k === 'ArrowRight' || k === 'KeyD') campGo(1); else if (k === 'Escape' || k === 'Backspace') toTitle(); else if (k === 'Enter' || k === 'Space') campBuild(); return; }
  if (G.screen === 'pan' && (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'KeyA' || k === 'KeyD')) { hub.panKey(k === 'ArrowLeft' || k === 'KeyA' ? -1 : 1); return; }
  if (G.screen === 'pan' && (k === 'Enter' || k === 'Space') && hub.panGrab()) return;
  const items = menuItems(); if (!items.length) return;
  let i = items.findIndex((b) => b.classList.contains('sel')); const was = i, up = k === 'ArrowUp', down = k === 'ArrowDown';
  if (i >= 0 && items[i].type === 'range' && (k === 'ArrowLeft' || k === 'ArrowRight')) { const r = items[i]; r.value = +r.value + (k === 'ArrowLeft' ? -5 : 5); r.dispatchEvent(new Event('input', { bubbles: true })); return; }
  if (k === 'ArrowDown' || k === 'ArrowRight') i = (i + 1) % items.length;
  else if (k === 'ArrowUp' || k === 'ArrowLeft') i = (i - 1 + items.length) % items.length;
  else if (k === 'Enter' || k === 'Space') { if (i >= 0) items[i].click(); return; }
  else return;
  // a long page of text is read a bit at a time, until the next button is close enough to step to
  { const c = items[i].closest('.card'); if (c && (up || down) && c.scrollHeight > c.clientHeight + 4) {
    const cr = c.getBoundingClientRect(), r = items[i].getBoundingClientRect(), wrap = items.length === 1 || (down ? i <= was : was >= 0 && i >= was);
    if (wrap ? (down ? c.scrollTop < c.scrollHeight - c.clientHeight - 4 : c.scrollTop > 4) : down ? r.top > cr.bottom + 160 : r.bottom < cr.top - 160) { c.scrollBy({ top: down ? 130 : -130 }); return; }
  } }
  items.forEach((b) => b.classList.remove('sel')); items[i].classList.add('sel'); items[i].scrollIntoView({ block: 'nearest' }); A.play('uimove', { vol: 0.35 });
});
// the camp and the museum: up and down choose among their buttons, ENTER or A presses the chosen one (or builds)
const hallItems = () => menuItems().filter((b) => !b.classList.contains('musarrow'));
function hallKey(k) {
  const it = hallItems(), i = it.findIndex((b) => b.classList.contains('sel'));
  if ((k === 'ArrowDown' || k === 'ArrowUp') && it.length) { const j = i < 0 ? (k === 'ArrowDown' ? 0 : it.length - 1) : (i + (k === 'ArrowDown' ? 1 : -1) + it.length) % it.length; it.forEach((b) => b.classList.remove('sel')); it[j].classList.add('sel'); it[j].scrollIntoView({ block: 'nearest' }); A.play('uimove', { vol: 0.35 }); return true; }
  if ((k === 'Enter' || k === 'Space') && i >= 0) { it[i].click(); return true; }
  return false;
}
I.on('confirm', () => { if (G.screen === 'builder' && G.state === 'title') { caves.key('Enter', null); return; } if (G.state === 'cart') { if (G.ridePaused) cartPause(false); else cartIn('jump'); return; } if (G.screen === 'pan' && hub.panGrab()) return; if (G.screen === 'basecamp' || G.screen === 'museum') { if (!hallKey('Enter') && G.screen === 'basecamp') campBuild(); return; } if (iniOpen && (G.screen === 'results' || G.screen === 'cartend' || G.screen === 'borecard')) { if (performance.now() - iniAt > 700) submitIni(); return; } const items = menuItems(); const s = items.find((b) => b.classList.contains('sel')); if (s) s.click(); });

// ------------------------------------------------------------------ the version 2 screens
// which level of a depth can be started: anything reached before, any mode of proof counts (older saves have best times)
function openTo(d) {
  if (d > reached) return -1;
  if (d < reached) return LEVELS;
  let l = reachedLv[d] || 0; for (const k in bests) { const m = /^\w+:(\d)\.(\d)$/.exec(k); if (m && +m[1] === d) l = Math.max(l, Math.min(LEVELS, +m[2] + 1)); }
  return l;
}
// ------------------------------------------------------------------ boot
async function boot() {
  await R.loadDigger();
  applySettings();
  checkUnlocks(true); applyLoadout();
  toTitle(); startScores(); sentCave();
  $('loading').style.opacity = 0; setTimeout(() => $('loading').remove(), 700);
  if (Q.has('test')) { const T2 = await import('./tests.js?v=28'); T2.run({ G, R, startCampaign, startEndless, toTitle, tick, makeWorld, step }); return; }
  if (Q.has('autoplay')) startCampaign(+(Q.get('depth') || 0), { mode: 'autoplay', auto: 'demo', level: +(Q.get('level') || 0) });
  if (Q.has('playthrough')) startCampaign(+(Q.get('depth') || 0), { mode: 'playthrough', auto: 'demo', level: +(Q.get('level') || 0) });
  requestAnimationFrame(raf);
}
// a link with a cave in it: shown at once when the game is at the title, otherwise as soon as it is
function sentCave() {
  const m = /[#&]cave=([^&]+)/.exec(location.hash); if (!m) return; if (G.state !== 'title') { G.cavePending = true; return; } G.cavePending = false;
  let t = m[1]; try { t = decodeURIComponent(t); } catch { /* as it is */ } const P = decode(t); history.replaceState(null, '', location.pathname + location.search);
  if (P) caves.sent(P); else { show('cavelist', true); caves.say('That link is broken: part of it was lost on the way. Ask for it again.'); }
}
addEventListener('hashchange', sentCave);
// test hooks: tick(n) runs n frames at dt (drawing the last), plus helpers to start things
Object.assign(window.__gd, {
  caves, drill, playCave, caveDone, sentCave,
  unlocks: () => unlocks, loadout, checkUnlocks, applyLoadout, equip,
  tick(n = 1, dt = 1 / 60, draw = true) { for (let i = 0; i < n; i++) { const d = draw || i === n - 1; if (!d) { const R0 = R.frame; R.frame = () => {}; drill.blind = true; tick(dt); drill.blind = false; R.frame = R0; } else tick(dt); } },
  startCampaign, startEndless, toTitle, startDemo, pause, resume, act, show,
  board, askIni, submitIni, quitRun, flushScores, startCart, cartIn, drive, hub, camp, openCamp, startRush, startRace, openRace, raceEnd, startDaily, levelDone, toStore, bank, store, supply, buySupply,
  auto(p = 'human') { if (G.run) { G.run.auto = p; G.ap = new Autopilot(p, 7); } },
});
Object.defineProperty(window.__gd, 'W', { get: () => G.W });
boot();

// A battle: compose a bar, see it exactly, ring it. Owns the plan, the preview, the playback and the two hands on them.
import * as S from './sim.js';
import { createPlanner } from './autopilot.js';
import { MUTES, ELITES } from './content.js';
import { createHelm, createHandles } from './handles.js';
import { createStaff } from './staff.js';
import { h, clamp, say, word, plural, cap } from './dom.js';
import { icon, vellum } from './ink.js';
import { settings, set as setSetting, isCalm, read, write } from './store.js';

const copy = (p) => ({ move: { ...p.move }, slots: p.slots.map((a) => (a ? { ...a } : null)) });
const SOURCE = { bite: 'a bite', ring: 'a ring of silence', echo: 'an echo of silence', line: 'a piercing line', lance: 'your own lance, thrown back', bump: 'striking a world', silence: 'the quiet', caesura: 'the Caesura', unsung: 'the Unsung' };

/** G: {stage, view, audio, ui, cinema, save(battle,plan), onEnd(state), onPause()} */
export function createBattleScreen(G) {
  const { stage, audio } = G, hands = createHandles(stage);
  let state = null, plan = S.emptyPlan(), sim = null, valid = null, helm = null, sel = 0, scrub = null, shown = null, shownKey = '', active = null, hintHelm = false;
  let playing = false, acc = 0, seen = 0, slow = 0, slowK = 1, rush = false, history = [], last = null, dirty = true, planner = null, thinking = false, listen = false, hoverId = null, pinned = null, dragPlan = null;
  let auto = null, ended = false, running = false, future = new Map(), revealT = 0, saveT = 0, lastBeat = 0, tut = null, note = '', noteT = 0, token = 0;
  let turnAt = 0, armed = 0, hold = 0, freeze = 0, before = null, meeting = false, turned = { yaw: 0, tilt: 0, zoom: 1 };

  const staff = createStaff({
    select: (i) => select(i), choose: (i, t) => choose(i, t), move: (a, b) => { push(); const q = plan.slots[a]; plan.slots[a] = plan.slots[b]; plan.slots[b] = q; sel = b; audio.ui('ink'); changed(); tut?.did('compose'); },
    scrub: (t) => setScrub(t), ring: () => askRing(), skip: () => askSkip(), undo: () => undo(), clear: () => clearPlan(), repeat: () => repeat(), suggest: () => suggest(), speed: () => speed(), hover: (id) => hover(id), ui: (n, o) => audio.ui(n, o), note: (t) => tell(t),
  });
  const card = h('div', { class: 'card', hidden: true }), cardIn = h('div', { class: 'cardin' }); card.append(cardIn); vellum(card, { corners: false, rough: 2.400, bleed: 7, seed: 12 });
  const kindle = h('div', { class: 'kindle' }), foes = h('div', { class: 'foes' }), title = h('h1', { class: 'where' }), ots = h('div', { class: 'ots', role: 'list', 'aria-label': 'Your overtones' });
  const pause = h('button', { class: 'plain pause', type: 'button', 'aria-label': 'Pause', title: 'Pause (Esc)', html: icon('pause'), onclick: (e) => { if (e.detail) pause.blur(); G.onPause(); } });
  const bossBar = h('div', { class: 'bossbar', hidden: true }), straighten = h('button', { class: 'straighten', type: 'button', hidden: true, onclick: (e) => { if (e.detail) straighten.blur(); straight(); } }, 'Straighten the sky');
  const head = h('header', { class: 'battlehead' }, pause, h('div', { class: 'names' }, title, foes), bossBar, kindle, ots);
  const el = h('div', { class: 'screen battle', id: 'battle' }, hands.svg, hands.tags, hands.floats, head, straighten, card, staff.el);

  // ------------------------------------------------------------------ beginning and ending
  function begin(battle, saved, opts = {}) {
    token++; state = battle; lastPlan = state.lastPlan ? copy(state.lastPlan) : S.emptyPlan(); plan = saved ? copy(saved) : S.emptyPlan(); history = []; last = null; scrub = null; playing = false; ended = false; auto = opts.auto || null; tut = opts.tutorial || null; sel = 0; active = null; pinned = hoverId = null; listen = thinking = false; planner = null; rush = false; note = ''; noteT = 0; acc = slow = hold = freeze = armed = 0; meeting = false; kKey = bKey = ''; turnAt = performance.now(); running = true;
    hands.clear(); hideCard(); stage.env.show({ arena: 1, star: 1, planets: 1, figures: 1, hatch: 1, rings: 1 });
    G.view.begin(state); title.textContent = state.meta.name; ots.replaceChildren(...G.ui.overtoneRow(state.loadout.overtones)); ots.hidden = !state.loadout.overtones.length;
    newBar(true); insets(); straight(); tut?.begin(api);
  }
  function end() { running = false; playing = false; hold = 0; straighten.hidden = true; token++; G.view.showPreview(null, plan); G.view.end(); hands.clear(); hideCard(); stage.setWaves([], 0); stage.rig.setInsets({ top: 0, right: 0, bottom: 0, left: 0 }); stage.rig.follow(null); stage.rig.pace = 5.5; stage.rig.setHome(107); staff.close(true); tut?.end(); tut = null; auto = null; planner = null; }
  // ------------------------------------------------------------------ the camera
  const upright = () => innerWidth / innerHeight < .8;
  /** How the sky is framed while you think: the whole arena, just filling the free part of the page. */
  function home() { stage.rig.setHome(upright() ? 104 : 101); }
  function still() { home(); stage.rig.follow(null); stage.rig.pace = 2.6; stage.rig.framing(0, 0, upright() ? 104 : 101); }
  /** While the bar plays, lean in on everything that is alive, and drift a little toward whatever happens next. */
  function lean() {
    if (isCalm() || rush) return; const yaw = stage.rig.now?.yaw || 0, fx = Math.sin(yaw), fz = Math.cos(yaw); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const P = [];
    const put = (x, z, r, tall = 0) => { for (const h of tall ? [0, tall] : [0]) { const px = x - fx * h, pz = z - fz * h; P.push([px, pz, r]); x0 = Math.min(x0, px - r); x1 = Math.max(x1, px + r); z0 = Math.min(z0, pz - r); z1 = Math.max(z1, pz + r); } };
    // Something tall reaches as far up the page as something flat further off, so its height is framed as distance.
    put(0, 0, state.star.r, 4); for (const q of [sim.shipPath[0], sim.shipPath[sim.shipPath.length - 1]]) put(q[0], q[1], 7, 6);
    for (const m of state.mutes) if (m.hp > 0) { const r = m.boss ? Math.max(m.r, 14) : m.r, q = sim.mutePaths[m.id]; for (const c of q ? [q[0], q[q.length - 1]] : [[m.x, m.z]]) put(c[0], c[1], r, m.boss ? 24 : r * 1.65 + 6); }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; let r = 0; for (const [x, z, k] of P) r = Math.max(r, Math.hypot(x - cx, z - cz) + k);
    stage.rig.pace = 1.7; stage.rig.framing(cx, cz, clamp(r + 6, 60, upright() ? 106 : 108), { tilt: stage.rig.baseTilt - (upright() ? 2 : 4) }); stage.rig.follow(focus, upright() ? .1 : .16);
  }
  /** Put the sky back the way the chart draws it. */
  function straight() { turned = { yaw: 0, tilt: 0, zoom: 1 }; stage.rig.reset(); if (playing) lean(); }
  const orbit = (a, b) => { turned.yaw += a; turned.tilt += b; stage.rig.orbit(a, b); }, zoom = (f) => { turned.zoom = clamp(turned.zoom * f, .4, 4); stage.rig.zoom(f); };
  const askew = () => Math.abs(Math.atan2(Math.sin(turned.yaw), Math.cos(turned.yaw))) > .1 || Math.abs(turned.tilt) > 7 || Math.abs(Math.log(turned.zoom)) > .14;
  const eye = { x: 0, z: 0 };
  function focus() {
    let w = .9, x = state.ship.x * .9, z = state.ship.z * .9; const t = state.barTick;
    for (const q of sim.hits) { const d = q.bt - t; if (d < -40 || d > 80) continue; const k = (q.chord > 1 ? 1.4 : .8) * (d < 0 ? 1 + d / 40 : 1 - d / 110); w += k; x += q.x * k; z += q.z * k; }
    for (const q of sim.harm) { const d = q.bt - t; if (d < -30 || d > 60) continue; w += 1; x += state.ship.x; z += state.ship.z; }
    eye.x = x / w; eye.z = z / w; return eye;
  }
  function insets() {
    const r = staff.sheet.getBoundingClientRect(), hd = head.getBoundingClientRect(), land = innerHeight < 500; if (!r.height) return; const les = el.querySelector('.lesson'), more = les && !les.hidden && getComputedStyle(les).position === 'relative' ? les.offsetHeight - 22 : 0;
    stage.rig.setInsets({ bottom: Math.max(0, innerHeight - r.top + more + (land ? 4 : 30)), top: bossBar.hidden ? (land ? 17 : hd.bottom * .72) : hd.bottom + (land ? -8 : 12), left: 0, right: 0 }); straighten.style.top = Math.round(hd.bottom + 4) + 'px'; staff.place();
  }
  function newBar(first) {
    playing = false; rush = false; hold = freeze = armed = 0; turnAt = performance.now(); last = state.lastPlan ? copy(lastPlan) : null; still(); helm = createHelm(state); sel = clamp(sel, 0, 3); if (!first) { plan = S.emptyPlan(); history = []; sel = 0; } scrub = null; revealT = 0;
    changed(true); G.save(state, plan); header(); if (auto) auto.t = 0;
    const threats = []; for (const m of state.mutes) if (m.hp > 0) for (const a of m.intent?.acts || []) threats.push(`${m.name || MUTES[m.type].name}, ${a.kind === 'ring' ? 'ring' : 'line'} on beat ${a.beat + 1}`);
    say(`Bar ${state.bar + 1}. Hull ${state.ship.hull}, breath ${state.ship.breath}. Star ${state.star.kindle} of ${state.star.need}. ${plural(state.mutes.filter((m) => m.hp > 0).length, 'Mute')}. ${threats.length ? threats.join('. ') + '.' : 'No rings or lines this bar.'}`);
    tut?.bar(state.bar); if (!auto && !(tut && !tut.done)) meet();
  }
  /** The first time one of a kind turns up, say what it is. Once, ever. */
  function meet() {
    const met = [read('met', [])].flat().filter((k) => typeof k === 'string'), m = state.mutes.find((q) => q.hp > 0 && !q.boss && !met.includes(q.type)); if (!m) return;
    write('met', [...met, m.type]); pinned = m.id; meeting = true; G.view.setHover(m.id); showCard(m.id); const d = S.describeMute(state, m.id); say(`Something new. ${d.name || MUTES[m.type].name}. ${MUTES[m.type].blurb} ${d.text}`);
  }
  function greeted() { if (!meeting) return; meeting = false; pinned = null; G.view.setHover(null); hideCard(); }
  let lastPlan = S.emptyPlan();
  function header() {
    const n = state.mutes.filter((m) => m.hp > 0).length, more = state.arrivals.length, next = more ? Math.min(...state.arrivals.map((a) => a.bar)) + 1 : 0, boss = state.mutes.find((m) => m.boss && m.hp > 0), P = S.PRESSURE_BAR + (state.star.sealed ? 4 : 0), others = n - (boss ? 1 : 0);
    const quiet = state.pressure ? `The quiet closes in: ${state.pressure} hull this bar` : state.bar === P - 1 ? 'The quiet is gathering. From next bar it takes hull' : '';
    foes.innerHTML = `Bar ${state.bar + 1}${boss && !others ? '' : `<span class="sep"></span>${cap(`${others ? word(others) : 'no'} ${boss ? 'more ' : ''}Mute${others === 1 ? '' : 's'}`)}`}${more ? `<span class="pc"><span class="sep"></span>${word(more)} more from bar ${next}</span>` : ''}${quiet ? `<span class="pc"><span class="sep"></span><b class="warn">${quiet}</b></span>` : ''}`;
    drawKindle(); drawBoss();
  }
  let kKey = '', bKey = '';
  function drawKindle() {
    const st = state.star, s = !playing && sim ? sim.summary : null, gain = s ? s.kindle : 0, cool = s ? s.cooled || 0 : 0, burst = !!s && (s.novas > 0 || sim.final.star.lit), to = s ? clamp(burst ? st.need : sim.final.star.kindle, 0, st.need) : st.kindle, key = [st.kindle, st.need, gain, cool, to, st.lit, st.sealed].join(); if (key === kKey) return; kKey = key;
    const lo = Math.min(st.kindle, to) / st.need, hi = Math.max(st.kindle, to) / st.need, arc = (x) => (x * 100).toFixed(1);
    const line = st.lit ? 'The star is lit' : burst ? (st.sealed ? 'it bursts this bar' : 'it wakes this bar') : gain && cool ? `+${gain} and −${cool} this bar` : gain ? `+${gain} this bar` : cool ? `−${cool} this bar` : st.sealed ? 'sealed star' : 'to rekindle';
    kindle.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="k0" cx="24" cy="24" r="20" pathLength="100"/><circle class="k2${to < st.kindle ? ' lost' : ''}" cx="24" cy="24" r="20" pathLength="100" stroke-dasharray="${arc(hi)} 100"/><circle class="k1" cx="24" cy="24" r="20" pathLength="100" stroke-dasharray="${arc(lo)} 100"/><g transform="translate(12.500 12.500) scale(.48)">${icon('star').replace(/<\/?svg[^>]*>/g, '')}</g></svg><span><b>${st.kindle}<small> of ${st.need}</small></b><em${cool > gain ? ' class="warn"' : ''}>${line}</em></span>`;
    kindle.setAttribute('aria-label', `Star kindled ${st.kindle} of ${st.need}${s && (gain || cool) ? `, ${line}` : ''}`);
  }
  /** What holds a boss together, piece by piece, with the beats each piece opens on. */
  function drawBoss(s = state) {
    const m = s.mutes.find((q) => q.boss && q.hp > 0); if (!m) { if (!bossBar.hidden) { bossBar.hidden = true; bKey = ''; insets(); } return; }
    const t = playing || scrub != null ? s.barTick : -1, parts = m.parts || [], open = parts.map((p) => t >= 0 && p.hp > 0 && p.open.some((v, i) => i % 2 === 0 && t >= v && t < p.open[i + 1])), rest = Math.max(0, m.hp - parts.reduce((a, p) => a + Math.max(0, p.hp), 0)), low = parts.map((p) => (playing || scrub != null ? p.hp : Math.max(0, future.get(p.id) ?? p.hp)));
    const key = [m.id, m.hp, rest, low, open, parts.map((p) => [p.id, p.hp, p.beats]), m.intent?.text].join('|'); if (key === bKey) return; const fresh = !bKey; bKey = key;
    bossBar.innerHTML = `<p class="bname">${m.name === title.textContent ? '' : m.name}<small>${m.hp} of ${m.hpMax}</small></p><div class="segs">${parts.map((p, i) => `<span class="seg${p.hp <= 0 ? ' gone' : open[i] ? ' open' : ''}" style="flex-grow:${p.hpMax}"><i style="width:${p.hp / p.hpMax * 100}%"></i><i class="keep" style="width:${low[i] / p.hpMax * 100}%"></i><em>${p.hp <= 0 ? 'unfolded' : `${p.needRest >= 0 ? `if you rest on <b>${p.needRest + 1}</b>` : p.needChord > 1 ? 'chords ' : ''}${p.needRest >= 0 ? '' : 'on' + (p.beats || []).map((b) => `<b>${b + 1}</b>`).join('')}`}</em></span>`).join('')}${rest ? `<span class="seg folded" style="flex-grow:${rest * .6}"><em>still folded</em></span>` : ''}</div>`;
    bossBar.setAttribute('role', 'group'); bossBar.setAttribute('aria-label', `${m.name}, ${m.hp} of ${m.hpMax}. ${m.intent?.text || ''}`); bossBar.hidden = false; if (fresh) insets();
  }

  // ------------------------------------------------------------------ composing
  const free = () => running && state && state.phase === 'plan' && !playing && !ended && !auto;
  function push() { history.push(copy(plan)); if (history.length > 60) history.shift(); }
  function undo() { if (!free() || !history.length) { audio.ui('no'); return; } stopThinking(); plan = history.pop(); audio.ui('undo'); changed(); }
  function clearPlan() { if (!free()) return; stopThinking(); push(); plan = S.emptyPlan(); audio.ui('clear'); changed(); say('Bar cleared.'); }
  function repeat() { if (!free() || !last) return; stopThinking(); push(); plan = copy(last); audio.ui('ink'); changed(); say('Last bar written again.'); }
  function speed() { setSetting('speed', settings.speed === 1 ? 2 : 1); audio.ui('toggle'); draw(); }
  function select(i) { if (!state) return; greeted(); sel = i; if (!playing) audio.ui('tick'); draw(); }
  function choose(i, type) {
    if (!free()) return; greeted(); stopThinking(); sel = i; const cur = plan.slots[i]; if ((cur ? cur.type : 'rest') === type && type !== 'lance' && type !== 'chime') { audio.ui(type, { slot: i }); return; }
    const next = copy(plan); next.slots[i] = type === 'rest' ? null : type === 'toll' ? { type } : cur?.type === type ? cur : place(type, i);
    const v = S.validatePlan(state, next); if (v.bad.includes(i)) { audio.ui('no'); staff.refuse(); tell(`${cap(type)} needs ${S.slotCost(state, next, i)} breath. You will have ${i ? v.breath[i - 1] : state.ship.breath} on beat ${i + 1}.`); return; }
    push(); plan = next; audio.ui(type, { slot: i }); changed();
    const way = document.documentElement.dataset.input, by = way === 'keys' ? 'Use the arrow keys' : way === 'pad' ? 'Use the right stick' : 'Drag in the sky', stuck = type === 'lance' && blockedLance(i);
    if (stuck) tell(`${cap(stuck.what)} is in the way. ${by} to aim past it, or move the ship.`, 5200); else if ((type === 'lance' || type === 'chime') && !settings.aimed) tell(type === 'lance' ? `${by} to aim it.` : `${by} to hang it somewhere else.`, 4200);
    say(`Beat ${i + 1}: ${type}. ${plain(sim)}`); tut?.did(type, i);
  }
  /** A new lance or chime starts where it does some good: try a few places in the true future and keep the best. */
  function place(type, i) {
    const base = copy(plan), worth = (a) => { base.slots[i] = a; const r = S.rollBar(state, base); return (r.stats.dealt - state.stats.dealt) * 2 + (r.stats.kills - state.stats.kills) * 5 + (r.stats.kindled - state.stats.kindled) * 1.200 - (r.stats.taken - state.stats.taken) * 5; };
    const path = sim.shipPath, o = path[Math.min(path.length - 1, i * 10)]; let best = null, bv = -1e9;
    if (type === 'lance') {
      const near = state.mutes.filter((m) => m.hp > 0).map((m) => { const p = m.parts ? m.parts.filter((q) => q.hp > 0).map((q) => ({ id: m.id, part: q.id, p: at(q.id, i, true) })) : [{ id: m.id, p: at(m.id, i) }]; return p; }).flat().filter((q) => q.p);
      // The best mark is one the string really reaches: try each in the true future, since a star or a world may stand between.
      for (const q of near) {
        const d = Math.hypot(q.p[0] - o[0], q.p[1] - o[1]), a = { type, angle: Math.atan2(q.p[1] - o[1], q.p[0] - o[0]), tx: q.p[0], tz: q.p[1], tid: q.id, part: q.part }; base.slots[i] = a; const r = S.simulateBar(state, base), hit = r.hits.find((x) => x.how === 'lance' && x.id === q.id && (!q.part || x.part === q.part) && Math.abs(x.bt - i * 60) < 3), s = r.summary;
        const v = s.dealt * 2 + s.kills * 5 + (s.kindleNet ?? s.kindle) * .6 - s.taken * 5 + (hit ? 14 + (hit.shut ? -8 : 0) + (hit.hp <= 0 ? 4 : 0) : 0) - d * .03; if (v > bv) { bv = v; best = a; }
      }
      return best || { type, angle: Math.atan2(-o[1], -o[0]), tx: 0, tz: 0 };
    }
    for (const r of [14, 24, 36]) for (let k = 0; k < 12; k++) { const t = k / 12 * Math.PI * 2, x = o[0] + Math.cos(t) * r, z = o[1] + Math.sin(t) * r; if (Math.hypot(x, z) > 92) continue; const a = { type, x, z }, v = worth(a) - Math.hypot(x, z) * .01 - r * .008; if (v > bv) { bv = v; best = a; } }
    return best || { type, x: o[0] * .7, z: o[1] * .7 };
  }
  /** If the lance on beat i was pointed at something and never gets there: where it stops, and what stopped it. */
  function blockedLance(i) {
    const a = plan.slots[i]; if (!sim || a?.type !== 'lance' || a.tid == null) return null; const e = sim.events.find((q) => q.t === 'lance' && Math.abs(q.bt - i * 60) < 3); if (!e || e.hits.some((q) => q.id === a.tid) || e.points.length < 2) return null;
    const [x, z] = e.points[1], [ox, oz] = e.points[0]; if (Math.hypot(x - ox, z - oz) > Math.hypot(a.tx - ox, a.tz - oz)) return null;
    const w = near(x, z), m = e.hits[0] && state.mutes.find((q) => q.id === e.hits[0].id); return { x, z, tx: a.tx, tz: a.tz, what: m ? m.name || `another ${MUTES[m.type].name}` : w || 'something' };
  }
  /** The name of the world or star at a place, if it is touching one. */
  function near(x, z, reach = 5) { let b = Math.hypot(x, z) - state.star.r < reach ? 'the star' : '', bd = b ? Math.hypot(x, z) - state.star.r : reach; for (const p of state.planets) { const d = Math.hypot(x - p.x, z - p.z) - p.r; if (d < bd) { bd = d; b = p.name || 'a world'; } } return b; }
  /** Where a Mute (or a part of one) will be on beat i, in the current preview. */
  function at(id, i, part) { const p = (part ? sim.partPaths : sim.mutePaths)[id]; return p ? p[Math.min(p.length - 1, i * 10)] : null; }
  /** Lances that were pointed at something keep pointing at it while you steer. */
  function track() {
    for (let i = 0; i < 4; i++) { const a = plan.slots[i]; if (a?.type !== 'lance' || a.tid == null) continue; sim = S.simulateBar(state, plan); const p = a.part ? at(a.part, i, true) : at(a.tid, i), o = sim.shipPath[Math.min(sim.shipPath.length - 1, i * 10)]; if (p && o) { a.tx = p[0]; a.tz = p[1]; a.angle = Math.atan2(p[1] - o[1], p[0] - o[0]); } }
    for (let i = 0; i < 4; i++) { const a = plan.slots[i]; if (a?.type !== 'lance' || a.tid != null || a.tx == null) continue; const pth = S.predictShip(state, plan.move), o = pth[i * 10]; a.angle = Math.atan2(a.tz - o[1], a.tx - o[0]); }
  }
  function changed(quiet) {
    track(); valid = S.validatePlan(state, plan); sim = S.simulateBar(state, plan); shownKey = ''; future.clear();
    for (const m of state.mutes) future.set(m.id, m.hp); for (const m of state.mutes) if (m.hp > 0) { const f = sim.final.mutes.find((q) => q.id === m.id); future.set(m.id, f ? Math.min(m.hp, f.hp) : 0); if (m.boss) { for (const p of m.parts) future.set(p.id, p.hp); for (const x of sim.hits) if (x.part && future.has(x.part)) future.set(x.part, Math.max(0, future.get(x.part) - x.dmg)); } }
    if (!quiet) greeted(); armed = 0; G.view.showPreview(sim, plan); if (scrub != null && scrub > sim.ticks) scrub = sim.ticks; draw(); if (!quiet) saveT = .5; tut?.changed(plan, sim);
  }
  function draw() {
    if (!state) return; staff.render({ state, plan, sim, valid, selected: auto ? -1 : sel, scrub, playing, canUndo: history.length > 0, last, thinking, speed: settings.speed, locked: !!auto });
    if (!playing) { staff.summary(note || rubric(), note ? 'note' : ''); drawKindle(); drawBoss(displayed()); } if (pinned != null || hoverId != null) showCard(pinned ?? hoverId);
  }
  function tell(t, ms = 3200) { note = t; noteT = ms / 1000; staff.summary(t, 'note'); say(t); }
  /** Who did what in a list of hits: your own sound, the star's nova, or the Mute to themselves. */
  function account(hits) {
    const o = { mine: 0, mineKills: 0, nova: 0, novaKills: 0, line: 0, lineKills: 0, crash: 0, crashKills: 0, crashed: [] };
    for (const x of hits) { if (x.shut || !(x.dmg > 0)) continue; const k = x.how === 'wave' || x.how === 'lance' ? 'mine' : x.how === 'nova' ? 'nova' : x.how === 'line' ? 'line' : 'crash'; o[k] += x.dmg; if (x.hp <= 0) o[k + 'Kills']++; if (k === 'crash') o.crashed.push(x); } return o;
  }
  /** What the Mute do to each other and to themselves, as one phrase. */
  function mishaps(a) {
    const out = [], kind = (x) => { const m = state.mutes.find((q) => q.id === x.id) || state.arrivals.find((q) => q.id === x.id); const n = m ? MUTES[m.type].name : 'Mute'; return (/^[AEIOU]/.test(n) ? 'an ' : 'a ') + n; }, into = a.crashed.filter((x) => x.dmg > 1), each = a.crashed.filter((x) => x.dmg <= 1);
    const fate = (l) => { const g = l.filter((x) => x.hp <= 0).length; return !g ? '' : l.length === 1 ? ' and is wrecked' : g === l.length ? ' and are wrecked' : `, and ${word(g)} ${g === 1 ? 'is' : 'are'} wrecked`; };
    if (into.length === 1) out.push(`${kind(into[0])} flies into ${near(into[0].x, into[0].z, 30) || 'a world'}${fate(into)}`); else if (into.length) out.push(`${word(into.length)} of them crash${fate(into)}`);
    if (each.length === 1) out.push(`${kind(each[0])} is hurt in a collision${fate(each)}`); else if (each.length === 2) out.push(`${kind(each[0])} and ${kind(each[1])} collide${fate(each)}`); else if (each.length) out.push(`they collide with each other${fate(each)}`);
    if (a.line) out.push(`a piercing line hits their own side for <b>${a.line}</b>${a.lineKills ? ` and unfolds ${word(a.lineKills)}` : ''}`); return out;
  }
  function bossHint(m) {
    const live = m.parts.filter((p) => p.hp > 0), p = live[0], b = [...new Set(live.flatMap((q) => q.beats || []))].sort().map((x) => x + 1), on = b.length ? `beat${b.length > 1 ? 's' : ''} ${b.length > 1 ? `${b.slice(0, -1).join(', ')} and ${b[b.length - 1]}` : b[0]}` : ''; if (!p || !on) return '';
    if (p.needRest >= 0) return `Rest on beat ${p.needRest + 1} and it opens right after. Land your rings then.`; if (p.needChord > 1) return `It only hears chords. It opens on ${on}: bring two rings together there.`;
    return `${live.length > 1 ? `Its ${/mask/i.test(p.name) ? 'masks' : 'leaves'} open` : 'It opens'} on ${on}. Land rings then.`;
  }
  /** What to do with an empty bar, in the words of whatever is in your hands. */
  const invite = () => ({ touch: 'Tap a beat and choose a sound. Drag the ship to steer.', keys: 'Choose a beat with 1 to 4, then a sound with T, L, C or R. W A S D steers.', pad: 'Left and right choose a beat, up and down its sound. The left stick steers.' }[document.documentElement.dataset.input] || 'Click a beat and choose a sound. Drag the ship to steer.');
  /** The bar in one plain sentence. */
  function rubric() {
    if (!valid.ok) return `<b class="warn">${valid.reasons[0]}</b>`;
    const s = sim.summary, empty = !plan.slots.some(Boolean), out = [], a = account(sim.hits), boss = state.mutes.find((m) => m.boss && m.hp > 0), stuck = blockedLance(sel);
    if (s.won) return `<b class="gold">${s.how === 'kindle' ? 'The star will wake.' : 'The sky will be clear.'}</b> Ring it.`;
    if (s.lost) return `<b class="warn">This bar ends the ship.</b> Look for another way.`;
    if (a.mine) out.push(`${empty ? 'your last ring is still travelling: it strikes' : 'you strike'} for <b>${a.mine}</b>${a.mineKills ? ` and unfold${empty ? 's' : ''} <b>${word(a.mineKills)}</b>` : ''}`);
    if (a.nova) out.push(`the star bursts its bindings for <b>${a.nova}</b>`); out.push(...mishaps(a));
    const cool = s.cooled || 0; if (s.kindle) out.push(`the star gains <b>${s.kindle}</b>${cool ? ` but is cooled by <b class="warn">${cool}</b>` : ''}`); else if (cool) out.push(`the star is <b class="warn">cooled by ${cool}</b>`);
    if (s.taken) { const from = [...new Set(sim.harm.map((x) => SOURCE[x.source] || x.source))].slice(0, 2).join(' and '); out.push(`<b class="warn">you lose ${s.taken} hull</b> to ${from}`); }
    const tail = stuck ? ` ${cap(stuck.what)} stands in the way of that lance.` : '';
    if (!out.length) return empty ? (boss && bossHint(boss)) || invite() : `Nothing lands this bar. ${tail.trim() || 'Move the ship, or change a beat.'}`;
    const up = (q) => (q.startsWith('<') ? q.replace(/(<b[^>]*>)(\w)/, (_, a, b) => a + b.toUpperCase()) : cap(q)), long = out.length > 2 || out.some((q) => / and |,/.test(q));
    return (long ? out.map(up).join('. ') : up(out.join(' and '))) + '.' + tail;
  }
  const plain = () => rubric().replace(/<[^>]+>/g, '');

  // ------------------------------------------------------------------ looking ahead
  function setScrub(t) { if (!state || playing) return; if (t != null) greeted(); listen = false; scrub = t == null ? null : clamp(t, 0, sim.ticks); if (scrub === 0) scrub = null; draw(); if (t) tut?.did('scrub', t); }
  function displayed() { if (scrub == null) return state; const k = Math.round(scrub); if (shownKey !== k) { shownKey = k; shown = S.stateAt(state, plan, k); } return shown; }
  function toggleListen() { if (!free()) return; if (listen) { listen = false; scrub = null; draw(); } else { listen = true; if (scrub == null || scrub >= sim.ticks - 2) scrub = 0; audio.hum(plan.slots); } }

  // ------------------------------------------------------------------ the suggestion
  function stopThinking() { planner = null; if (thinking) { thinking = false; } }
  function suggest() { if (!free()) return; if (thinking) { stopThinking(); draw(); return; } planner = createPlanner(state, { samples: 220 }); thinking = true; audio.ui('suggest'); draw(); }

  // ------------------------------------------------------------------ ringing
  // The Ring button and the Skip button are the same button, so neither answers in the first moment after they change places.
  const early = () => performance.now() - turnAt < 400;
  function askRing() {
    if (playing) return askSkip(); if (early() || !state || state.phase !== 'plan' || ended) return;
    if (!auto && valid?.ok && !plan.slots.some(Boolean) && Math.hypot(plan.move.x, plan.move.z) < .02 && sim.summary.taken > 0) {
      const n = performance.now(), ready = armed && n - armed > 450; armed = n;
      if (!ready) { audio.ui('no'); tell(`This bar is empty, and you lose ${sim.summary.taken} hull. Ring again to play it as it is.`, 4600); return; }
    }
    ring();
  }
  function askSkip() { if (!early()) skip(); }
  function ring() {
    if (!running || !state || playing || ended || state.phase !== 'plan') return; if (auto && !auto.go) return;
    if (!valid.ok) { audio.ui('no'); staff.refuse(); tell(valid.reasons[0]); return; }
    stopThinking(); staff.close(); note = ''; listen = false; scrub = null; lastPlan = copy(plan); playing = true; turnAt = performance.now(); before = { dealt: state.stats.dealt, kills: state.stats.kills, taken: state.stats.taken, kindle: state.star.kindle, chord: 0, name: '' }; hold = freeze = 0; meeting = false; acc = 0; seen = 0; active = null; hintHelm = false; hideCard(); pinned = hoverId = null; lit = false; G.view.setHover(null);
    audio.ui('ring'); buzz(14); staff.swing(true); G.view.showPreview(null, plan); S.commitPlan(state, plan); lean(); draw(); drawKindle(); staff.summary(''); tut?.did('ring');
  }
  function skip() { if (playing) { rush = true; audio.ui('skip'); } }
  function buzz(p) { if (settings.haptics && document.documentElement.dataset.input === 'touch') navigator.vibrate?.(p); }
  const beatRate = () => settings.speed * (auto?.rate || 1);
  function play(dt) {
    if (hold > 0) { if (rush || (hold -= dt) <= 0) { hold = 0; newBar(); } return; }
    if (freeze > 0 && !rush) { freeze -= dt; return; }
    slow = Math.max(0, slow - dt); const k = slow > 0 ? slowK : 1; acc += dt * 60 * k * beatRate(); if (rush) acc = 1e6; let n = 0;
    while (acc >= 1 && state.phase === 'play' && n < 400) { S.step(state); acc -= 1; n++; drain(); if (!rush && (freeze > 0 || slow > 0 && k === 1)) break; }
    if (state.phase !== 'play') { acc = 0; return finishBar(); }
  }
  function drain() { const E = state.events; for (; seen < E.length; seen++) heard(E[seen]); }
  function heard(e) {
    if (!rush || e.t === 'win' || e.t === 'lose' || e.t === 'ignite' || e.t === 'phase' || e.t === 'kill' || e.t === 'spawn') { G.view.event(e); if (e.t !== 'beat' && !(e.t === 'ignite' && !e.sealed && G.filmed())) audio.event(e); }
    switch (e.t) {
      case 'beat': if (!rush) audio.beat(e.n, beatRate()); lastBeat = e.n; staff.beatFlash(e.n); stage.env.star.beat(1); break;
      case 'toll': staff.swing(); buzz(10); staff.vitals(state.ship); break; case 'lance': case 'chime': staff.vitals(state.ship); break;
      case 'hit': {
        staff.landed(e.bt, e.chord, e.hp <= 0); if (e.shut || rush) { if (e.dmg) drawBoss(); break; } if (!e.dmg) { hands.float(e.x, e.z, 'dulled', 'plain'); break; }
        const sum = hands.strike(e.part || e.id, e.x, e.z, e.chord, e.dmg); if (state.mutes.some((m) => m.boss)) drawBoss(); if (e.chord < 2) break; stage.rig.punch(.022 * e.chord);
        if (e.chord > before.chord) { before.chord = e.chord; before.name = S.chordName(e.chord); }
        if (e.chord > 2) { // the moment all this is for: hold it, light it, lean toward it, and write it down
          if (!auto?.fast) { if (!isCalm()) freeze = .12; linger(e.chord > 3 ? .5 : .34, .3); } stage.env.shock(e.x, e.z, { power: 1 + .22 * e.chord, speed: 60, maxR: 14 + 8 * e.chord, trail: 1.3 });
          stage.pulse({ bloom: .24 * e.chord, shake: .11 * e.chord, chroma: .09 * e.chord }); stage.rig.punch(.034 * e.chord, { x: e.x, z: e.z }); staff.stamp(e.bt, `${cap(S.chordName(e.chord))} ${sum || e.dmg}`, 'c' + Math.min(5, e.chord)); buzz(18);
        } break;
      }
      case 'hurt': staff.vitals(state.ship); staff.hurt(); hands.float(state.ship.x, state.ship.z, `−${e.dmg}`, 'hurt'); if (!rush) stage.pulse({ shake: .28 + e.dmg * .1, chroma: .35, desat: .3 }); buzz([30, 30, 30]); say(`Hurt for ${e.dmg} by ${SOURCE[e.source] || e.source}.`, true); break;
      case 'kill': { const b = e.type && MUTES[e.type]; if (b?.boss) linger(.9, .25); header(); break; }
      case 'kindle': drawKindle(); break; case 'snuff': drawKindle(); hands.float(0, 0, 'cooled', 'hurt'); break;
      case 'ignite': if (e.sealed) { stage.env.shock(0, 0, { power: 2, speed: 58, maxR: 112 }); stage.pulse({ bloom: 1, shake: .4 }); say('A nova strikes the boss.'); } drawKindle(); break;
      case 'mend': staff.vitals(state.ship); hands.float(state.ship.x, state.ship.z, `+${e.n}`, 'mend'); break;
      case 'sheltered': hands.float(state.ship.x, state.ship.z, 'sheltered', 'mend'); break; case 'blocked': hands.float(state.ship.x, state.ship.z, 'answered', 'mend'); break;
      case 'held': hands.float(e.x ?? 0, e.z ?? -30, 'it opens', 'chord'); break; case 'refrain': hands.float(state.ship.x, state.ship.z, 'refrain, +2 breath', 'mend'); break; case 'vigil': hands.float(state.ship.x, state.ship.z, 'vigil kept', 'mend'); break; case 'lastLight': hands.float(state.ship.x, state.ship.z, 'last light', 'chord c5'); linger(.8, .25); break;
      case 'phase': header(); say(`${e.name || 'It'} unfolds.`); linger(.5, .3); break; case 'spawn': header(); break;
      case 'rest': case 'fizzle': staff.vitals(state.ship); break;
    }
  }
  function linger(t, k) { if (isCalm() || rush) return; slow = Math.max(slow, t); slowK = k; }
  function finishBar() {
    playing = false; staff.setHead(240);
    if (state.phase === 'plan') { drain(); if (rush || auto?.fast) { newBar(); return; } playing = true; hold = .95; staff.summary(tally(), 'tally'); header(); say(tally().replace(/<[^>]+>/g, '')); return; }
    if (ended) return; ended = true; tut?.over?.(); staff.render({ state, plan, sim, valid, selected: -1, scrub: null, playing: true, speed: settings.speed, last, locked: true }); staff.summary(state.phase === 'won' ? `<b class="gold">${state.how === 'kindle' ? 'The star is lit.' : 'The sky is clear.'}</b>` : `<b class="warn">The bell falls silent.</b>`); header(); G.onEnd(state);
  }

  /** The bar just played, in a line, before the next one is laid over it. */
  function tally() {
    const s = state.stats, d = s.dealt - before.dealt, k = s.kills - before.kills, st = state.star.kindle - before.kindle, l = s.taken - before.taken, out = [];
    if (before.chord > 2) out.push(`<b>${cap(before.name)}</b>`); if (d) out.push(`<b>${d}</b> struck`); if (k) out.push(`<b>${word(k)}</b> unfolded`); if (st) out.push(st > 0 ? `star <b>+${st}</b>` : `<b class="warn">star −${-st}</b>`); if (l) out.push(`<b class="warn">hull −${l}</b>`);
    return out.length ? cap(out.join('<span class="sep"></span>')) : 'Nothing landed.';
  }

  // ------------------------------------------------------------------ hands
  const D = () => (scrub == null ? state : shown || state);
  function grabAt(px, py, touch) {
    if (!free()) return 'orbit'; staff.close(); const s = hands.spots, R = touch ? 40 : 28, d = (p) => (p ? Math.hypot(p.x - px, p.y - py) : 1e9);
    if (s.aims[sel] && d(s.aims[sel]) < R) return 'aim'; for (let i = 0; i < 4; i++) if (d(s.aims[i]) < R && d(s.aims[i]) <= d(s.helm)) { sel = i; draw(); return 'aim'; }
    if (d(s.helm) < R + 6 || hands.onShip(px, py, touch ? 14 : 8) || (tut?.hint === 'helm' && d(s.ship) < 120)) return 'helm'; const a = plan.slots[sel]; return a && a.type !== 'toll' ? 'aim-new' : 'orbit';
  }
  // Taken by the rim, the ship keeps its distance from the finger instead of leaping under it.
  const slip = { x: 0, z: 0 };
  function startDrag(w, px, py) {
    slip.x = slip.z = 0; const s = hands.spots, g = w === 'helm' && (!s.helm || Math.hypot(s.helm.x - px, s.helm.y - py) > 46) && stage.pick(px, py); if (g) { const dx = g.x - state.ship.x, dz = g.z - state.ship.z, k = Math.min(1, 12 / (Math.hypot(dx, dz) || 1)); slip.x = dx * k; slip.z = dz * k; }
    greeted(); stopThinking(); if (note) { note = ''; noteT = 0; } dragPlan = copy(plan); push(); active = w; audio.ui('ink'); stage.canvas.classList.add('grabbing'); }
  function moveDrag(w, px, py) {
    const p = stage.pick(px, py); if (!p || !free()) return;
    if (w === 'helm') { const m = helm.solve(p.x - slip.x, p.z - slip.z); if (Math.abs(m.x - plan.move.x) + Math.abs(m.z - plan.move.z) < .002) return; plan.move = m; changed(); audio.ui('ink'); } else aimAt(p.x, p.z);
  }
  function aimAt(x, z) {
    const a = plan.slots[sel]; if (!a || a.type === 'toll') return; settings.aimed = true;
    if (a.type === 'lance') {
      let b = null, bd = 6.500; for (const m of state.mutes) if (m.hp > 0) for (const q of m.parts ? m.parts.filter((r) => r.hp > 0).map((r) => [at(r.id, sel, true), r.id]) : [[at(m.id, sel), 0], [[m.x, m.z], 0]]) if (q[0]) { const d = Math.hypot(q[0][0] - x, q[0][1] - z); if (d < bd) { bd = d; b = { tid: m.id, part: q[1] || undefined, p: q[0] }; } }
      const o = sim.shipPath[Math.min(sim.shipPath.length - 1, sel * 10)]; if (b) { if (a.tid !== b.tid || a.part !== b.part) audio.ui('tick'); a.tid = b.tid; a.part = b.part; a.tx = b.p[0]; a.tz = b.p[1]; } else { a.tid = a.part = undefined; a.tx = x; a.tz = z; } a.angle = Math.atan2(a.tz - o[1], a.tx - o[0]);
    } else { const o = sim.shipPath[Math.min(sim.shipPath.length - 1, sel * 10)]; let dx = x - o[0], dz = z - o[1]; const l = Math.hypot(dx, dz), k = l > S.CHIME_RANGE ? S.CHIME_RANGE / l : 1; x = o[0] + dx * k; z = o[1] + dz * k; const r = Math.hypot(x, z), q = r > 94 ? 94 / r : 1; a.x = x * q; a.z = z * q; }
    changed(); audio.ui('ink');
  }
  function endDrag(w, still) { active = null; stage.canvas.classList.remove('grabbing'); if (still) { if (dragPlan) { plan = dragPlan; history.pop(); changed(true); } } else { tut?.did(w === 'helm' ? 'steer' : 'aim'); say(plain()); saveT = .2; } dragPlan = null; }
  function cancelDrag() { active = null; stage.canvas.classList.remove('grabbing'); if (dragPlan) { plan = dragPlan; history.pop(); dragPlan = null; changed(true); } }
  function tapAt(px, py, touch, twice, what) {
    if (!state) return; if (what === 'aim') return; const hit = entityAt(px, py, touch ? 6 : 2); if (what === 'helm' && hit?.kind !== 'mute') return;
    if (what === 'aim-new' && free()) { const p = stage.pick(px, py); if (p) { push(); aimAt(p.x, p.z); tut?.did('aim'); } return; }
    if (hit) { const id = key(hit); pinned = pinned === id ? null : id; if (pinned != null) { showCard(pinned); audio.ui('page'); tut?.did('inspect'); } else hideCard(); return; }
    pinned = null; hideCard(); meeting = false; if (twice) straight();
  }
  const key = (e) => (e.kind === 'star' ? 'star' : e.kind === 'ship' ? 'ship' : e.id);
  function entityAt(px, py, extra = 2) {
    const v = G.view.pickEntity(px, py); if (v) return v; const p = stage.pick(px, py); if (!p) return null; let b = null, bd = 0;
    for (const m of D().mutes) if (m.hp > 0 && !m.boss) { const d = Math.hypot(m.x - p.x, m.z - p.z) - m.r - 1.5 - extra; if (d < bd) { bd = d; b = { kind: 'mute', id: m.id }; } } return b;
  }
  let hoverAtT = 0, lit = false;
  /** The ship's own ring brightens while the pointer is on it. */
  function glow(on) { if (on === lit) return; lit = on; G.view.setHover(on ? 'ship' : pinned ?? (typeof hoverId === 'number' ? hoverId : null)); }
  function hoverAt(px, py) {
    if (!state || playing) return; if (px < 0) { hover(null); glow(false); hintHelm = false; return; } const n = performance.now(); if (n - hoverAtT < 30) return; hoverAtT = n;
    if (free()) { const g = grabAtQuiet(px, py); stage.canvas.style.cursor = g === 'helm' || g === 'aim' ? 'grab' : g === 'aim-new' ? 'crosshair' : ''; hintHelm = g === 'helm'; if (g === 'helm' || g === 'aim') { hover(null); glow(hintHelm); return; } }
    glow(false);
    const e = entityAt(px, py); hover(e && e.kind !== 'ship' ? key(e) : null);
  }
  function grabAtQuiet(px, py) { const s = hands.spots, d = (p) => (p ? Math.hypot(p.x - px, p.y - py) : 1e9); if (s.aims.some((p) => d(p) < 26)) return 'aim'; if (d(s.helm) < 30 || hands.onShip(px, py)) return 'helm'; const a = plan.slots[sel]; return a && a.type !== 'toll' ? 'aim-new' : 'orbit'; }
  function hover(id) { if (id === hoverId) return; hoverId = id; G.view.setHover(typeof id === 'number' ? id : null); if (id != null && !playing) { showCard(pinned ?? id); audio.ui('hover'); } else if (pinned == null) hideCard(); }

  // ------------------------------------------------------------------ what is that?
  function showCard(id) {
    const s = D(); let html = '', o = null;
    if (id === 'star') { o = { x: 0, z: 0, r: s.star.r }; html = `<h2>${s.star.name || 'The star'}</h2><p>${s.star.sealed ? `It is bound shut. ${s.star.need} rings will burst the bindings and strike the thing that holds it.` : `Rings that reach it kindle it by one. At <b>${s.star.need}</b> it wakes and the battle is won.`}</p><p>A toll always kindles it. A gongstone can do it once a bar, and a chime once in its life. Rings of silence cool it by two.</p><p class="fine">Touching it costs ${s.dmg.bump} hull.</p>`; }
    else {
      const m = S.describeMute(s, id);
      if (m) {
        o = s.mutes.find((q) => q.id === id); const all = sim.hits.filter((x) => x.id === id && !x.shut && x.dmg > 0), a = account(all), mine = all.filter((x) => x.how === 'wave' || x.how === 'lance'), ch = mine.reduce((v, x) => Math.max(v, x.chord || 1), 1), dead = all.find((x) => x.hp <= 0), el = m.elite && ELITES[m.type], onBeat = (x) => `on beat ${Math.min(4, Math.floor(x.bt / 60) + 1)}`, idle = !plan.slots.some(Boolean);
        const say1 = []; if (a.mine) say1.push(`${idle ? 'A ring from last bar hits it' : 'This bar you hit it'} for ${a.mine}${ch > 1 ? `, with a ${S.chordName(ch)}` : ''}${dead && mine.includes(dead) ? `, and it unfolds ${onBeat(dead)}` : ''}.`); if (a.nova) say1.push(`The nova strikes it for ${a.nova}.`); if (a.line) say1.push(`One of their own lines goes through it for ${a.line}.`);
        for (const x of a.crashed.slice(0, 2)) { const w = x.dmg > 1 && near(x.x, x.z, 30); say1.push(w ? `It will hit ${w} ${onBeat(x)}, for ${x.dmg}${x.hp <= 0 ? ', and be wrecked' : ''}.` : `Another of them will run into it ${onBeat(x)}${x.hp <= 0 ? ' and wreck it' : ''}.`); }
        card.classList.toggle('meeting', meeting && id === pinned); html = `${meeting && id === pinned ? '<p class="meet">Something new</p>' : ''}<h2>${m.name || MUTES[m.type].name}</h2>${meeting && id === pinned ? `<p>${MUTES[m.type].blurb}</p>` : ''}<p class="hpline">${m.hp} of ${m.hpMax}${m.guarded ? ', <i>dulled by a shroud</i>' : ''}</p><p>${m.text}</p>${el && !m.text.includes(el.text) ? `<p>${el.text}</p>` : ''}${m.parts ? `<ul>${m.parts.map((p) => `<li${p.hp <= 0 ? ' class="gone"' : ''}>${p.name}: ${p.hp > 0 ? `${p.hp} of ${p.hpMax}, opens on beat ${p.beats.map((b) => b + 1).join(' and ') || 'none'}` : 'unfolded'}</li>`).join('')}</ul>` : ''}<p class="${a.mine || a.nova ? 'gold' : 'fine'}">${say1.join(' ') || 'Nothing reaches it this bar.'}</p><p class="tip">${MUTES[m.type].tip}</p>`;
      } else {
        const g = s.gongs.find((q) => q.id === id), p = s.planets.find((q) => q.id === id); o = g || p;
        if (g) html = `<h2>${g.kind === 'chime' ? 'Your chime' : 'Gongstone'}</h2><p>Any ring or lance that touches it makes it ring too.${g.kind === 'chime' ? ` It lasts ${plural(g.barsLeft, 'more bar')}.` : ''}</p><p>${g.kind === 'chime' ? (g.fedBar >= 0 ? '<b>It has fed the star already</b>, and cannot do it twice. It still rings the others.' : 'Once in its life it can feed the star.') : 'It can feed the star once a bar.'}</p><p class="fine">Silence stills it until the bar ends.</p>`;
        else if (p) html = `<h2>${p.name || 'A world'}</h2><p>${{ stone: 'A stone world.', gas: 'A great soft world.', ice: 'A world of ice.', mirror: 'A mirror-moon. Lances glance off it.' }[p.kind]} Rings cannot pass it, yours or theirs. Hide in its shade.</p><p class="fine">Touching it costs ${s.dmg.bump} hull.</p>`;
      }
    }
    if (!html) return hideCard(); if (cardIn._h !== html) { cardIn._h = html; cardIn.innerHTML = html; } card.hidden = false; card._o = o; seat();
  }
  function seat() {
    const o = card._o; if (!o || card.hidden) return; const w = card.offsetWidth, hh = card.offsetHeight, small = innerWidth < 700 || innerHeight < 500, p = stage.project(o.x, 4, o.z), top = head.getBoundingClientRect().bottom + 8, floor = staff.el.getBoundingClientRect().top - 14; let x, y;
    if (small && innerWidth < 700) { x = (innerWidth - w) / 2; y = p.y < innerHeight * .34 ? floor - hh : top; } else { x = p.x + 46 + w > innerWidth - 12 ? p.x - 46 - w : p.x + 46; y = clamp(p.y - hh * .4, Math.min(top, 60), Math.max(60, floor - hh)); if (small) y = clamp(p.y - hh / 2, 8, innerHeight - hh - 8); }
    card.style.transform = `translate(${Math.round(clamp(x, 10, innerWidth - w - 10))}px,${Math.round(y)}px)`;
  }
  function hideCard() { card.hidden = true; card._o = null; }
  function cycle(d) { const a = state.mutes.filter((m) => m.hp > 0).map((m) => m.id); if (!a.length) return; const i = a.indexOf(pinned); pinned = a[(i + d + a.length) % a.length]; G.view.setHover(pinned); showCard(pinned); audio.ui('page'); const m = S.describeMute(state, pinned); say(`${m.name}, ${m.hp} of ${m.hpMax}. ${m.text}`); }

  // ------------------------------------------------------------------ keys and pads
  function keyDown(k, e) {
    if (!state) return false; if (k === 'Escape') { if (staff.openAt >= 0) { staff.close(); return true; } if (pinned != null) { pinned = null; hideCard(); G.view.setHover(null); return true; } if (scrub != null) { setScrub(null); return true; } G.onPause(); return true; }
    if (k === 'p') { G.onPause(); return true; } if (k === 'f') { speed(); return true; } if (playing) { if (k === ' ' || k === 'Enter') { askSkip(); return true; } return false; }
    if (k === 'Enter') { askRing(); return true; } if (k === ' ') { toggleListen(); return true; } if (auto) return false;
    if (k >= '1' && k <= '4') { select(+k - 1); return true; }
    const T = { t: 'toll', l: 'lance', c: 'chime', r: 'rest', Backspace: 'rest', Delete: 'rest' }[k]; if (T) { choose(sel, T); return true; }
    if (k === 'z') { undo(); return true; } if (k === 'x') { clearPlan(); return true; } if (k === 'h') { suggest(); return true; } if (k === 'y') { repeat(); return true; } if (k === 'n') { cycle(e.shiftKey ? -1 : 1); return true; }
    if (k === ',' || k === '.') { setScrub(clamp((scrub || 0) + (k === '.' ? 10 : -10), 0, 240)); return true; }
    const a = plan.slots[sel], aim = a && a.type !== 'toll'; if (k === 'ArrowLeft' || k === 'ArrowRight') { if (aim && !e.shiftKey) return true; select((sel + (k === 'ArrowRight' ? 1 : 3)) % 4); return true; } if (k === 'ArrowUp' || k === 'ArrowDown') { if (aim) return true; const o = ['rest', 'toll', 'lance', 'chime'], c = o.indexOf(a ? a.type : 'rest'); choose(sel, o[(c + (k === 'ArrowUp' ? 1 : 3)) % 4]); return true; }
    return 'wasd'.includes(k);
  }
  let heldT = 0;
  function heldKeys(dt, held) {
    if (!free()) return; let x = (held.has('d') ? 1 : 0) - (held.has('a') ? 1 : 0), z = (held.has('s') ? 1 : 0) - (held.has('w') ? 1 : 0), did = false;
    if (x || z) { if (!heldT) { push(); audio.ui('ink'); } const k = dt * (heldT < .25 ? .9 : 1.700); let mx = plan.move.x + x * k, mz = plan.move.z + z * k; const l = Math.hypot(mx, mz); if (l > 1) { mx /= l; mz /= l; } plan.move = { x: mx, z: mz }; did = true; active = 'helm'; tut?.did('steer'); }
    const a = plan.slots[sel], ax = (held.has('ArrowRight') ? 1 : 0) - (held.has('ArrowLeft') ? 1 : 0), az = (held.has('ArrowDown') ? 1 : 0) - (held.has('ArrowUp') ? 1 : 0);
    if (a && a.type !== 'toll' && (ax || az) && !held.has('Shift')) {
      if (!heldT) push(); did = true; active = 'aim'; const fine = heldT < .3 ? .35 : 1;
      if (a.type === 'lance') { const o = sim.shipPath[Math.min(sim.shipPath.length - 1, sel * 10)], d = a.tx != null ? Math.hypot(a.tx - o[0], a.tz - o[1]) : 40; a.angle += (ax || az) * dt * 1.300 * fine; a.tid = a.part = undefined; a.tx = o[0] + Math.cos(a.angle) * d; a.tz = o[1] + Math.sin(a.angle) * d; } else { aimAt(a.x + ax * dt * 46 * fine, a.z + az * dt * 46 * fine); }
    }
    if (did) { heldT += dt; changed(); } else if (heldT) { heldT = 0; active = null; say(plain()); saveT = .2; }
  }
  function pad(n) {
    if (!state || document.querySelector('.modal:not([hidden])')) return false; if (n === 'start') { G.onPause(); return true; } if (playing) { if (n === 'a' || n === 'rt') askSkip(); return true; } const o = ['rest', 'toll', 'lance', 'chime'], c = o.indexOf(plan.slots[sel]?.type || 'rest');
    if (n === 'a' && plan.slots.every((q) => !q || q.type === 'rest') && Math.hypot(plan.move.x, plan.move.z) < .02) choose(sel, 'toll'); else if (n === 'rt' || n === 'a') askRing(); else if (n === 'left') select((sel + 3) % 4); else if (n === 'right') select((sel + 1) % 4); else if (n === 'up') choose(sel, o[(c + 1) % 4]); else if (n === 'down') choose(sel, o[(c + 3) % 4]);
    else if (n === 'b') undo(); else if (n === 'x') choose(sel, 'toll'); else if (n === 'y') suggest(); else if (n === 'lb') setScrub(clamp((scrub || 0) - 15, 0, 240)); else if (n === 'rb') setScrub(clamp((scrub || 0) + 15, 0, 240)); else if (n === 'lt') toggleListen(); else if (n === 'select') cycle(1); else if (n === 'rs') straight(); else return false; return true;
  }
  let stickOn = false;
  function sticks(lx, ly, rx, ry, dt) {
    if (!free() || document.querySelector('.modal:not([hidden])')) return; if (lx || ly) { if (!stickOn) { push(); stickOn = true; } const l = Math.hypot(lx, ly), k = l > 1 ? 1 / l : 1; plan.move = { x: lx * k, z: ly * k }; active = 'helm'; changed(); tut?.did('steer'); } else if (stickOn) { stickOn = false; active = null; }
    const a = plan.slots[sel]; if ((rx || ry) && a && a.type !== 'toll') { if (a.type === 'lance') { const o = sim.shipPath[Math.min(sim.shipPath.length - 1, sel * 10)]; a.tid = a.part = undefined; const g = Math.atan2(ry, rx); a.tx = o[0] + Math.cos(g) * 40; a.tz = o[1] + Math.sin(g) * 40; a.angle = g; changed(); } else aimAt(a.x + rx * dt * 50, a.z + ry * dt * 50); }
  }

  // ------------------------------------------------------------------ playing itself
  function autopilot(dt) {
    if (!auto || playing || ended || state.phase !== 'plan') return; auto.t = (auto.t || 0) + dt; const fast = auto.fast;
    if (!auto.bar || auto.bar !== token + ':' + state.bar) { auto.bar = token + ':' + state.bar; auto.step = 'think'; auto.t = 0; try { auto.p = createPlanner(state, { samples: auto.samples || 200 }); } catch (e) { console.error(e); auto.p = { work: () => true, best: S.emptyPlan() }; } }
    if (auto.step === 'think') { if (auto.p.work(fast ? 12 : 6) && (fast || auto.t > .7)) { auto.best = copy(auto.p.best); auto.i = -1; auto.step = 'write'; auto.t = 0; } return; }
    if (auto.step === 'write') { if (fast) { plan = copy(auto.best); changed(true); auto.step = 'go'; return; } if (auto.i < 0) { const k = clamp(auto.t / .5), q = k * k * (3 - 2 * k); plan.move = { x: auto.best.move.x * q, z: auto.best.move.z * q }; changed(true); if (k >= 1) { auto.i = 0; auto.t = 0; } return; } if (auto.t > .24) { auto.t = 0; if (auto.i > 3) { auto.step = 'go'; return; } const a = auto.best.slots[auto.i]; if (a) { plan.slots[auto.i] = { ...a }; audio.ui(a.type, { slot: auto.i }); changed(true); } auto.i++; } return; }
    if (auto.step === 'go' && (fast || auto.t > .9)) { auto.go = true; plan = copy(auto.best); changed(true); ring(); auto.go = false; }
  }

  // ------------------------------------------------------------------ every frame
  function update(dt, held) {
    if (!running || !state) return; if (noteT > 0 && (noteT -= dt) <= 0) { note = ''; if (!playing) draw(); }
    if (saveT > 0 && (saveT -= dt) <= 0 && state.phase === 'plan' && !auto?.demo) G.save(state, plan);
    if (!playing) { heldKeys(dt, held); if (planner && thinking) { if (planner.work(7)) { push(); plan = copy(planner.best); stopThinking(); audio.ui('ink'); changed(); say('A suggestion: ' + plain()); tut?.did('suggest'); } } if (listen) { scrub += dt * 60 * 1.500; if (scrub >= sim.ticks) { scrub = null; listen = false; } draw(); } autopilot(dt); }
    if (ended) { stage.setWaves([], 0); G.view.sync(state, 0, dt); frameAfter = null; hands.update({ drawn: true, state, show: false, tags: false }); return; }
    if (playing) play(dt); const live = playing || ended; const s = live ? state : displayed(), al = live && state.phase === 'play' ? clamp(acc) : 0;
    stage.setWaves(s.waves, s.tick + al); stage.env.sync(s); G.view.sync(s, al, dt); if (playing) staff.setHead(state.barTick + al);
    frameAfter = { s, live };
  }
  let frameAfter = null;
  /** After the camera has moved: pin the flat things to the solid ones. */
  function late() { if (!running || !frameAfter) return; const { s, live } = frameAfter; const tilt = askew() && !auto; if (straighten.hidden === tilt) straighten.hidden = !tilt; if (live && !rush && !bossBar.hidden) drawBoss(s); hands.update({ drawn: true, state: s, plan, sim, helm, selected: sel, active, hint: hintHelm ? 'helm' : tut?.hint, live, scrubbing: scrub != null, show: !live && !auto, tags: settings.marks, view: G.view, future: live ? null : scrub == null ? future : null, intents: !live && scrub == null, hover: pinned ?? hoverId }); if (!card.hidden) seat(); }

  const api = {
    el, staff, hands, begin, end, update, late, insets, home, ring, skip, orbit, zoom, askRing, askSkip, setScrub, choose, select, suggest, undo, tell,
    grabAt, startDrag, moveDrag, endDrag, cancelDrag, tapAt, hoverAt, key: keyDown, pad, sticks,
    setAuto(a) { auto = a; if (state && !playing) draw(); }, setTutorial(t) { tut = t; }, setPlan(p) { push(); plan = copy(p); changed(); },
    get state() { return state; }, get plan() { return hold > 0 ? S.emptyPlan() : plan; }, get sim() { return sim; }, get playing() { return playing; }, get running() { return running; }, get auto() { return auto; }, get selected() { return sel; }, get scrub() { return scrub; },
    get busy() { return playing || ended; }, get sel() { return sel; }, refreshOvertones() {}, /** The player has picked up something else to play with. */ handsChanged() { if (state && running && !playing) draw(); tut?.refresh?.(); },
  };
  return api;
}

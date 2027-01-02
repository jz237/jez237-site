// THE PAGE (first chime). A sheet of music as high as a house stands in the sun, and three of its notes are hollow. Whoever flies before it has a shadow on it, half as large again as the ship, and the shadow writes: a second and a bit within a pencilled ring, and that note is full, gets its stem and sounds. Three, and the page is read through once, and the bell wakes.
// Nothing here is shot at and nobody comes. For him who does not see it a paper bird flies past and does it (almost) with its own shadow; a hoop hangs in the air as wide as the ring on the page, with the light between them. After forty seconds the rings are wider, after eighty the note comes to the shadow, and after two minutes the bird writes it. (Until the pilot has tried anything here the clock goes slower.)
// What a site has to have: kind, busy, goal(), text(), hit(amount), update(dt), retry(), dispose(), and here bot(), because the autopilot only shoots at the plain kinds by itself (bot.js). bot() -> { goal, target?, look?, first?, only?, hold?, gentle?, peace? }
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../../core/noise.js';
import { siteKit, GOLD, WARM } from './kit.js'; import { none, SHUT, STAY } from './say.js';
import { pageInk, onPage, shadowOf, face, co, si, NOTES } from './page-ink.js';
const SHADOW = none('Shade the hollow notes'), v3 = (x, y, z) => new THREE.Vector3(x, y, z), TONE = [2 ** (3 / 12), 1, 2 ** (7 / 12)], RING = 7, WIDE = 11, NEED = 1.2, HELP = 40, MORE = 80, LAST = 120, IDLY = .6, FAR = [45, 38, 52, 32, 60, 27, 70, 22], SHOW = 9;
export const helpAt = [HELP, MORE];
export function createPage(G, D, c, i) {
  const K = siteKit(G), P = G.player, ink = pageInk(G); K.warm();
  // hollow note k: where its ring lies now, how full it is, for how long it has been a note, and the place in the air from where the ship's shadow falls into it
  const N = NOTES.map(([u, v], k) => ({ k, u, v, u0: u, v0: v, R: RING, fill: 0, hot: 0, age: -1, demo: 0, at: v3(), sky: v3(), n: 0 })), at = v3(0, 0, 0), A = v3(), B = v3(), S = v3(), plan = { goal: null, look: null, target: null, hold: true }, bird = { on: false, t: 0, pos: v3(), was: v3(), wait: 2.2, got: null, path: null, n: 0 };
  let near = 0, time = 0, on = false, done = 0, over = -1, loop = null, look = 0, tried = false, there = false, best = N[0], pulse = 0, gone = false, rung = 0, quietT = 0;
  const lit = p => (G.twists.current?.sun?.(p) ?? G.open.sunAt(p)) > .5, left = () => N.filter(q => q.age < 0);
  // where one has to be, so that the shadow lies on note q: the first place along the light that is open air in the sun
  function skies(q) { onPage(q.u, q.v, face(q.u), q.at); for (const d of FAR) { q.sky.copy(q.at).addScaledVector(G.open.sun, d); if (G.world.sd(q.sky.x, q.sky.y, q.sky.z) > 5 && lit(q.sky)) return; } q.sky.copy(q.at).addScaledVector(G.open.sun, FAR[0]); }
  const nearest = () => { let b = null, bd = 1e9; for (const q of N) { if (q.age >= 0) continue; const d = on ? Math.hypot(at.x - q.u, at.y - q.v) - q.fill * 20 : q.sky.distanceTo(P.pos); if (d < bd) { bd = d; b = q; } } return b; };
  for (const q of N) { q.sky.set(c.pos.x, c.pos.y + 30, c.pos.z + 20); onPage(q.u, q.v, face(q.u), q.at); }
  function hush() { loop?.stop?.(.3); loop = null; }
  function write(q) {
    q.age = 0; q.fill = 1; done++; G.places?.page?.fill?.(q.k, 1); c.charge = done / 3; G.props.setChime?.(i, { charge: c.charge }); G.audio.play('ink-note', { pos: q.at, gain: 1, rate: TONE[q.k] }); G.audio.play('page-done', { pos: q.at, gain: .4, rate: 1.2 }); G.strings?.sound?.([2, 1, 3][q.k], .45); D.addScore(400, q.at, 'Note'); P.refuel(20); K.warm();
    B.copy(q.at).addScaledVector(G.open.sun, 2); G.fx.burst?.(B, GOLD, 18, 7, { life: 1.1 }); if (done === 1) { G.words?.done?.('page'); } if (done === 3) { over = 0; hush(); }
  }
  // a paper bird goes by between the sun and the sheet, and its shadow runs over the hollow notes
  function show() {
    const L = left(); if (!L.length) return; const s = G.open.sun, w = 24, p = (u, v, d) => { onPage(u, v, face(u), A).addScaledVector(s, d); return [A.x, A.y, A.z]; }, way = [p(-44, L[0].v0 + 16, w + 14), p(-30, L[0].v0 + 5, w + 4)]; for (const q of L) way.push(p(q.u, q.v, w)); way.push(p(30, L[L.length - 1].v0 + 6, w + 4), p(46, 6, w + 22));
    bird.on = true; bird.t = 0; bird.n++; bird.got = G.places?.birds?.fly?.(way, SHOW) || null; if (!bird.got?.pos) { bird.got = null; bird.path = new THREE.CatmullRomCurve3(way.map(q => v3(...q)), false, 'centripetal'); } G.audio.play('string-birds', { pos: N[0].at, gain: .5 });
  }
  function fly(dt) {
    if (!bird.on) { ink.bird.z = damp(ink.bird.z, 0, 8, dt); for (const q of N) q.demo = Math.max(0, q.demo - dt * .35); return; } bird.t += dt; if (bird.t > SHOW + .5 || bird.got && bird.t > 1 && bird.got.on === false) { bird.on = false; bird.wait = 16; return; }
    if (bird.got) bird.pos.copy(bird.got.pos); else bird.path.getPoint(clamp(bird.t / SHOW), bird.pos); const f = shadowOf(bird.pos, G.open.sun, S); ink.bird.z = damp(ink.bird.z, f ? 1 : 0, 10, dt); if (f) { const x = S.x - bird.was.x, y = S.y - bird.was.y, l = Math.hypot(x, y); ink.bird.x = S.x; ink.bird.y = S.y; ink.bird.w = Math.sin(G.gfx.time * 3.1 * 2) * .9; if (l > .005 && l < 5) { ink.way.x = damp(ink.way.x, x / l, 6, dt); ink.way.y = damp(ink.way.y, y / l, 6, dt); const m = Math.hypot(ink.way.x, ink.way.y) || 1; ink.way.x /= m; ink.way.y /= m; } ink.way.z = 4.2; bird.was.copy(S); }
    for (const q of N) { const h = f && q.age < 0 && Math.hypot(S.x - q.u, S.y - q.v) < q.R * .8; if (h && q.demo < .02) G.audio.play('ink-note', { pos: q.at, gain: .3, rate: TONE[q.k] * 2 }); q.demo = clamp(q.demo + (h ? dt * .75 : -dt * .22), 0, .62); if (h && time > LAST && over < 0 && q.demo > .3) write(q); /* nobody is left standing before it for ever */ }
  }
  // Before the first note is written nobody who holds a light, or a shadow, may stand in the way here
  function calm(dt) { if (done || (quietT -= dt) > 0) return; quietT = .4; for (const e of G.enemies.list || []) if (e.alive && e.type === 'fermata' && e.pos.distanceToSquared(c.pos) < 16900 && (e.token || e.awake)) { G.enemies.rest?.(e); e.cool = Math.max(e.cool || 0, 2.5); } }
  function sheet(dt, k = 1) {
    for (const q of N) { ink.note[q.k].set(q.u, q.v, q.R, q.fill); ink.more[q.k].set(q.hot * k, q.age, q.demo, 0); } ink.ship(at, on, dt);
    // the pen is heard
    const v = on ? clamp(P.speed / 30) : 0; if (on && v > .03 && P.alive) { loop ||= G.audio.loop?.('shadow-drag', { pos: at, gain: .01 }); onPage(at.x, at.y, face(at.x), A); loop?.set?.({ pos: A, gain: .10 + .35 * v, rate: .8 + .5 * v }); } else if (loop) loop.set?.({ gain: 0 });
  }
  function cast() { const f = !gone && P.alive && G.open.night < .5 && shadowOf(P.pos, G.open.sun, at); on = f && at.z < 150 && lit(P.pos) && lit(onPage(at.x, at.y, face(at.x) + 1.2, A)); }
  // From behind and above the ship stands exactly before its own shadow when the sun is low. While it writes, the lens steps aside, as one does who looks over a writer's shoulder
  let aside = 0, way = 1;
  function shoulder(dt) {
    const k = clamp(P.chaseK || 0) * near * (over < 0 && P.alive && best && (on || best.sky.distanceTo(P.pos) < 30) ? 1 : 0), cam = G.gfx.camera; aside = damp(aside, k, 2.2, dt); if (aside < .01 || G.state !== 'play') return;
    if (aside < .1) { A.copy(P.right); way = G.world.sd(cam.position.x + A.x * 6, cam.position.y + A.y * 6, cam.position.z + A.z * 6) > 2 ? 1 : -1; } A.copy(P.right).multiplyScalar(5.2 * way).addScaledVector(P.up, 1.1); B.copy(cam.position).addScaledVector(A, aside); if (G.world.sd(B.x, B.y, B.z) > .8) cam.position.copy(B);
  }
  const site = {
    kind: 'page', get busy() { return over >= 0 || near > 0 && (done > 0 || on); }, get progress() { return (done + (best?.age < 0 ? best.fill : 0)) / 3; },
    notes: N, get on() { return on; }, get time() { return time; }, set time(v) { time = v; }, bird,
    goal() { return over >= 0 || !best ? c.pos : best.sky; }, text() { return 'Lay your shadow on the hollow notes'; },
    shot: () => c.state !== 'asleep' ? STAY : over >= 0 ? SHUT : SHADOW, instead: () => c.state === 'asleep' && over < 0 ? best?.sky || null : null, hit() { return 'nothing'; }, bot() { if (over >= 0) return { goal: P.pos, look: c.pos, hold: true }; plan.goal = best.sky; plan.look = best.at; return plan; },
    update(dt) {
      if (dt <= 0) return; const d = P.pos.distanceTo(c.pos); there = d < 125 && P.pos.y > 0 && G.open.skyAt(P.pos) > .5; /* not from the hall under it */ near = damp(near, there ? 1 : 0, 3, dt); if (near < .02) near = 0; if ((look -= dt) <= 0) { look = .5; for (const q of N) if (q.age < 0) skies(q); }
      cast(); tried ||= on || there && (G.twists.current?.fired ?? 9) < 1; if (there && over < 0) { const was = time; time += dt * (tried ? 1 : IDLY); if (was < LAST && time >= LAST) bird.wait = Math.min(bird.wait, 2); } const wide = lerp(RING, WIDE, smooth(HELP, HELP + 4, time)) + (G.input.touch?.active ? 1 : 0); if (there && !done && !bird.on) G.words?.say?.('page', { while: () => done === 0 && there }); /* asked again until it has been said here */ calm(dt);
      best = nearest() || best; let any = false; for (const q of N) {
        if (q.age >= 0) { q.age += dt; q.hot = damp(q.hot, 0, 2, dt); continue; } q.R = damp(q.R, wide, 2, dt);
        const x = at.x - q.u, y = at.y - q.v, l = Math.hypot(x, y), h = on && over < 0 && l < q.R; if (h && !any) { any = true; if (q.hot < .1) { G.audio.play('page-circle', { pos: q.at, gain: .7 }); } q.fill = Math.min(1, q.fill + dt / NEED); } else q.fill = Math.max(0, q.fill - dt * .30); q.hot = damp(q.hot, h ? 1 : 0, 9, dt);
        // the note comes to the shadow
        if (time > MORE && on && over < 0 && q === best && l > 1) { const m = Math.min(l, dt * 3) / l; q.u = clamp(q.u + x * m, -20, 20); q.v = clamp(q.v + y * m, -21, 14); onPage(q.u, q.v, face(q.u), q.at); }
        if (q.fill >= 1) write(q);
      }
      // the way there: a hoop in the air as wide as the ring on the sheet, and the light that joins them
      if (over < 0 && near) { const q = best, s = G.open.sun, k = near * (1 - q.hot) * clamp(.40 + .012 * time, .4, .8) * smooth(9, 26, q.sky.distanceTo(P.pos) + 12); pulse = (pulse + dt * .30) % 1; if (k > .02) { K.hoop(q.sky, s, q.R, .07, GOLD, k * .9, { turn: G.time * .12, ticks: 24 }); K.string(q.sky, q.at, .045, WARM, k * .42, { at: pulse, pk: .8 }); } }
      if ((!done || time > LAST) && near && (over < 0) && !bird.on && !any) { if ((bird.wait -= dt) <= 0 && (bird.n < 9 || time > LAST)) show(); } fly(dt); sheet(dt); shoulder(dt);
      if (over >= 0) { // it is read through once, from left to right, and then the bell takes it up
        over += dt; const m = clamp((over - .7) / 1.5), r = Math.floor(m * 3.001); if (over > .7 && rung < 3 && r >= rung) { const q = N[rung++]; G.audio.play('ink-note', { pos: q.at, gain: .8, rate: TONE[q.k] * 2 }); q.hot = 1; } ink.flash.set(lerp(-34, 40, clamp((over - .5) / 1.9)), over > .5 && over < 2.4 ? (G.save.settings.reducedFlash ? .5 : 1.3) : 0, 0, 0);
        if (over > 1.6) { A.lerpVectors(N[2].at, c.pos, smooth(1.6, 2.4, over)); K.string(N[2].at, A, .08, GOLD, .9, { swing: .15, waves: 3 }); } if (over > 2.4 && !gone) { ink.flash.y = 0; G.audio.play('cello-chord', { pos: c.pos, gain: .5 }); D.sing(i); if (c.state === 'singing') stay(); }
      }
    },
    // A relight keeps what is written
    retry() { near = 0; on = false; hush(); for (const q of N) if (q.age < 0) q.fill = 0; time = Math.min(time, LAST - 20); bird.on = false; bird.wait = 6; },
    dispose() { gone = true; hush(); K.drop(site); ink.dispose(); }
  };
  // What one has written stays, and one may go on writing, for nothing, as long as there is a sun
  function stay() { K.after(site, 1e9, (f, dt) => { if (gone) return; cast(); for (const q of N) { if (q.age >= 0) q.age += dt; q.hot = damp(q.hot, 0, 1.4, dt); } best = N[0]; fly(dt); sheet(dt); }); }
  skies(N[0]); return site;
}

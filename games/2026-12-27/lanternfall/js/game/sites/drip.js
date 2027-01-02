// Dripping chime: something drips, and it cannot sleep for it. Every drop is a ring that runs out from one place, and for as long as the ring is fresh one sees what stands there. Go to the middle of the rings, hold still for a second, and the tap squeaks shut. Three of them, one after the other.
// Whoever does not find it is told more by and by: the drops come faster, a thread of blue shows where they fall, and in the end the tap gives in by itself. A shot that finds the pipe makes it clang and shows it too.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../../core/noise.js';
import { siteKit, WHITE, UP } from './kit.js';
import { Body, perch, v3 } from './parlour-stand.js';
import { none, SHUT, STAY, PLAIN } from './say.js'; import { tapGeometry, PER, DROP, PARTS, STALK, WHEEL } from './drip-tap.js';
const V = v3(), W = v3(), A = v3(), S3 = v3(), Q = new THREE.Quaternion(), X = v3(1, 0, 0), BLUE = new THREE.Color(.18, .50, 1), PALE = new THREE.Color(.62, .82, 1), { sin, PI, min, max, floor } = Math;
const STILL = none('Hold still');
const EVERY = 2.6, HELP = 7, SELF = 12.4, NEAR = 5, HOLD = 1, SEEN = 1.5, NOTE = [0, 4, 7], MOUTH = 1.25;

export function createDrip(G, D, c, i, { level, rnd, threat }) {
  const K = siteKit(G), P = G.player, kk = G.weapons.kit, house = level.id === 'covered' && !level.spec.fathom, big = house ? 1.25 : 1; K.warm(); const body = Body.take(G, 'taps', tapGeometry, PARTS, [.25, .55, 1]);
  // in the Bath the tub stands under the chime, and no tap stands in it, nor behind the curtain
  const not = house ? [[-12, 0, 9.5], [0, 0, 9.5], [12, 0, 9.5], [23, 0, 6], [-26, 0, 13], [-24, 24, 11], [22, -25, 9]].map(([x, z, r]) => ({ pos: v3(c.pos.x + x, 0, c.pos.z + z), r })) : [], room = level.nodes[c.node], wide = room ? min(room.rad[0], room.rad[2]) : 30;
  const taps = perch(G, level, c.pos, 3, { r: 2 * big, near: house ? [18, 26] : [min(14, wide * .5), min(24, max(wide * .8, 15))], ys: [-7, -3, 2, 6], tall: 5 * big, not, spread: 2 }).map((o, k) => ({ ...o, k, show: 0, seen: 0, t: 0, hold: 0, shut: 0, done: false, turn: rnd() * 6, fall: -1, quat: new THREE.Quaternion().setFromAxisAngle(UP, o.yaw), mark: null }));
  // the farthest one is not the first
  taps.sort((a, b) => a.pos.distanceTo(c.pos) - b.pos.distanceTo(c.pos)); taps.forEach((o, k) => { o.k = k; });
  let now = 0, t = 0, inT = 0, dripT = 1.2, told = 0, gone = false, sung = false, over = -1, wait = 0, knows = 0;
  const from = (o, v, out) => out.copy(v).multiplyScalar(big).applyQuaternion(o.quat).add(o.pos), P0 = v3(0, MOUTH - .75, 0);
  for (const o of taps) { const b = o.k * PER; body.put(b, o.pos, o.quat, big); from(o, V.copy(STALK).setY(o.up ? 1.4 : .75), W); const l = o.up ? o.foot.y - W.y : W.y - o.foot.y; body.put(b + 2, W, o.up ? Q.setFromAxisAngle(X, PI).premultiply(o.quat) : o.quat, S3.set(big, max(1, l - 2.6 * big), big)); W.y += o.up ? l : -l; body.put(b + 3, W, o.up ? Q : o.quat, big); if (o.none) body.hide(b + 3); o.floor = o.up || o.none ? o.pos.y - 14 : o.foot.y + .8 * big; body.put(b + 4, V.copy(o.pos).setY(o.floor), o.quat, big); if (o.up || o.none) body.hide(b + 4); o.water = o.floor + .55 * big;
    o.mark = { pos: o.pos.clone().setY(o.pos.y + 1.6), radius: 2.1 * big, alive: true, kind: 'prop', site: null, says: () => found(o) ? STILL : PLAIN /* one that nobody has found yet gives no sign */, hit() { if (o.k > now) return 'absorb'; const said = found(o), first = o.clang === undefined && !o.done; if (t - (o.clang || -9) > .4) { o.clang = t; o.seen = SEEN; G.audio.play('drip-shut', { pos: o.pos, gain: .35, rate: 1.7 }); G.noise?.make('bell', o.pos, .05, 30); } return said ? 'nothing' : first ? 'worked' : 'absorb'; } }; G.targets.push(o.mark); }
  function drip(o) { o.fall = 0; o.seen = SEEN; from(o, P0, V); if (c.pos.distanceTo(P.pos) < 110) G.hear.ring(V, 22, 'blue', 14, 'drip'); G.audio.play('drip-drop', { pos: V, gain: 1, rate: [1, .92, 1.08][o.k] }); knows = 0; }
  function shut(o) { o.done = true; o.shut = .001; o.hold = HOLD; now++; wait = 1.7; inT = 0; G.peace.release(site); G.audio.play('drip-shut', { pos: o.pos, gain: 1 }); G.audio.play('echo-right', { pos: o.pos, gain: .6, rate: 2 ** (NOTE[o.k] / 12) }); G.fx.ring(o.pos, UP, PALE, 7, .8); D.addScore(400, o.pos); P.refuel(12); if (now === 1 && !level.spec.hush) D.muster(c.pos, c.r * .7, .9 * threat, true); if (now === 3) over = 0; }
  const found = o => o.k === now && !o.done && !sung && o.show > .5;
  const helped = () => smooth(HELP, HELP + 3, inT);
  function draw(dt) {
    const seen = body.show(c.pos, 46), time = G.gfx.time, eye = G.gfx.camera.position;
    for (const o of taps) {
      const b = o.k * PER, d = o.pos.distanceTo(P.pos), act = o.k === now && over < 0 && !sung; o.seen -= dt; if (o.k <= now && G.hear.reach(o.pos, 2)) o.seen = max(o.seen, SEEN); const want = o.done || o.k <= now && (o.seen > 0 || act && d < 10) ? 1 : 0; o.show = damp(o.show, want, want ? 9 : 3, dt); if (o.show < .01) o.show = 0; if (o.show > .996) o.show = 1; for (let j = 0; j < PER; j++) { body.s[b + j].x = o.show; body.s[b + j].y = act ? .10 * o.show : 0; }
      if (o.shut > 0) o.shut = min(1.4, o.shut + dt); const w = o.done ? smooth(0, 1.2, o.shut) : smooth(0, 1, o.hold / HOLD) * .25; body.put(b + 1, from(o, V.copy(WHEEL).setY(WHEEL.y - .22 * w), V), Q.setFromAxisAngle(UP, o.yaw + o.turn - w * 9), big);
      // the drop: it swells at the lip, lets go and falls
      const p = DROP + o.k; if (!act || wait > 0 && !o.t) body.hide(p); else { from(o, P0, V); if (o.fall >= 0) { o.fall += dt; const y = V.y - 7 * o.fall * o.fall; if (y < o.water) { o.fall = -1; if (!o.up) { G.fx.burst(W.copy(V).setY(o.water + .1), PALE, 7, 4, { life: .5 }); G.fx.ring(W, UP, BLUE, 3.4, .7); } body.hide(p); } else body.put(p, W.copy(V).setY(y), o.quat, S3.set(big * .95, big * 1.15, big * .95)); } else { const f = clamp(1 - dripT / 1.2); body.put(p, W.copy(V).setY(V.y + .25 * (1 - f)), o.quat, max(.02, f) * big); } body.s[p].x = 1; body.s[p].y = .6; }
      if (!act || !seen) continue; G.gfx.addLight(from(o, P0, V), BLUE, (10 + 90 * o.show) * (.6 + .4 * sin(time * 2)), 20);
      // help: a thread down the way the drops fall
      const h = helped(); if (h > 0) { W.copy(V).setY(o.water); K.string(V, W, .06, BLUE, 1.3 * h, { pk: 1.4, at: (time * .9) % 1 }); W.set(V.x, V.y + 4 + 3 * h, V.z); K.string(V, W, .05, BLUE, .9 * h); }
      const k = clamp(1 - (EV() - dripT) / 1.6); if (k > .02) { A.subVectors(eye, V).normalize(); K.hoop(V, A, 1 + 13 * (1 - k), .05, BLUE, 1.7 * k * k); K.hoop(V, A, .6 + 7 * (1 - k), .04, PALE, 1.2 * k * k); }
      if (d < 14) { A.subVectors(eye, o.pos).normalize(); V.y += .6; K.hoop(V, A, 2.6 * big, .055, PALE, .5 + 1.6 * smooth(12, 5, d), { fill: clamp(o.hold / HOLD), empty: .28, turn: PI / 2 }); }
    }
  }
  const EV = () => inT > HELP ? EVERY / 2 : EVERY;
  const site = {
    kind: 'drip', busy: false, progress: 0, taps, get now() { return now; },
    // where it comes from is known once the ring has reached the ship
    goal() { const o = taps[min(2, now)]; return knows || inT > 6 ? AIM.copy(o.pos) : AIM.copy(now ? taps[now - 1].pos : c.pos); },
    text: () => 'Hold still in the middle of the rings', shot: () => c.state !== 'asleep' ? STAY : over >= 0 ? SHUT : STILL, instead: () => c.state === 'asleep' && over < 0 && taps[now] && (knows || inT > 6) ? taps[now].pos : null, hit() { tell(); return 'nothing'; },
    update(dt) {
      if (dt <= 0) return; const d = P.pos.distanceTo(c.pos); if (d > 230) { body.mesh.visible = false; G.peace.release(site); return; } t += dt; const here = d < c.r + 16 && P.alive; if (here && d < c.r + 5 && t > .6) tell(); if (here && over < 0 && wait <= 0) inT += dt; site.busy = here && now > 0 && over < 0; wait -= dt;
      const o = taps[now]; if (o && over < 0) {
        if (wait <= 0) { o.t += dt; dripT -= dt; if (dripT <= 0) { dripT += EV(); drip(o); } } else dripT = .5; if (!knows && o.seen > 0 && G.hear.reach(P.pos, 1, 'drip')) knows = 1; if (now && !knows && o.t > 3) knows = 1;
        const q = o.pos.distanceTo(P.pos), r = (G.input.touch?.active ? 6.5 : NEAR) + (big - 1) * 3, slow = P.speed < 9; if (q < r + 5 && P.alive) G.peace.claim(site); else G.peace.release(site);
        o.hold = P.alive && q < r && o.t > .2 ? min(HOLD, o.hold + dt * (slow ? 1 : .6)) : max(0, o.hold - dt * 1.5); if (o.hold >= HOLD || inT > SELF) shut(o);
      }
      draw(dt); const p = min(3, now + clamp(o ? o.hold / HOLD : 0) * .5) / 3; site.progress = p; c.charge = p * .9; G.props.setChime?.(i, { charge: c.charge, state: 'asleep' }); if (over >= 0 && (over += dt) > 1.9 && !sung) sing();
    },
    retry() { }, bot() { const f = K.foe(28), g = site.goal(), o = taps[now], q = o ? o.pos.distanceTo(P.pos) : 0; return { goal: g, peace: !f || q < 9, only: !f || q < 14, gentle: q < 16, hold: q < 3 }; },
    dispose() { if (gone) return; gone = true; G.peace.release(site); K.drop(site); for (const o of taps) { o.mark.alive = false; const k = G.targets.indexOf(o.mark); if (k >= 0) G.targets.splice(k, 1); } body.give(); }
  }, AIM = v3();
  function tell() { if (told) return; told = 1; K.say('Something is dripping', 'Go to the middle of the rings and hold still.', 'info', 6.5); }
  function sing() { sung = true; site.progress = undefined; c.charge = 1; K.after(site, 3600, (f, dt) => { if (gone || dt <= 0) return; if (c.pos.distanceTo(G.gfx.camera.position) > 200) { body.mesh.visible = false; return; } draw(dt); }); D.sing(i, { still: true }); }
  draw(.016); return site;
}

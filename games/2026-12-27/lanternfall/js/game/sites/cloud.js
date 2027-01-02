// THE CAUGHT CLOUD (third chime). A cloud hangs before the sun, tied by a thread to one of the great pegs, and under it the bell stands in the shade and is cold. Fly through the loop and the thread is yours: sixty metres of it, and at the other end something as large as a house that would rather stay. It comes, slowly, and drags its shadow over the wood after it. When the bell has stood in the evening light for three seconds the thread lets go by itself.
// It may be pulled wherever one likes, over the relays of the sun too; whoever wants to be rid of it boosts until the thread slips off, and it stays where it is left.
// The slow help (slower until the pilot has been at the thread): after forty seconds the wind lifts the loop off its peg and moves the cloud on, two metres in a second, after eighty five.
// The cloud is G.open.clouds[0] = { x, z, rx, rz, y, th, hold }: hold > 0 and it stays where it is put. What it shades, picture and rule know from there.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../../core/noise.js';
import { siteKit, GOLD } from './kit.js';
import { bellSun } from './mended-sun.js';
import { edgeLine, cord } from './cloud-line.js';
import { cloudBody } from './cloud-body.js'; import { none, STAY } from './say.js';
const PULL = none('Pull the cloud away'), SUNLIGHT = none('Let the sun in');
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), LOOP = [-14, 38, -238], HOME = [-30, 33, -182], ROPE = 60, REACH = 6, PART = .7, HOLD = 3, HELP = [40, 80], PUSH = [2, 5], SUN = new THREE.Color(1, .74, .36), RAD = Math.PI / 180, UP = v3(0, 1, 0);
export function createCloud(G, D, c, i) {
  const K = siteKit(G), P = G.player, sun = bellSun(G, c), line = edgeLine(G), rope = cord(G), heap = cloudBody(G), kk = G.weapons.kit, A = v3(), B = v3(), T = v3(), S = v3(), plan = { goal: null, look: null, target: null, hold: false }; K.warm();
  const cl = { x: HOME[0], z: HOME[2], y: 60, vx: 0, vz: 0, rx: 38, rz: 34, th: 12 }, loop = v3(...LOOP), belly = v3(), face = v3(1, 0, .2).normalize(), goal = v3(), side = v3(0, 0, 1), tip = v3(0, -16, 0);
  let st = 'tied', time = 0, near = 0, tried = false, warm = 0, pull = 0, tear = 0, gone = false, sung = false, song = null, took = 0, sag = 3, flash = 0, there = 1;
  const height = () => HOME[1] + 80 * Math.tan(Math.max(G.open.hour, 2) * RAD);
  // The cloud is ours: said in every frame. No other may stand before the sun here meanwhile
  function hold(dt) {
    const L = G.open.clouds; if (!L?.length) return; cl.y = damp(cl.y, height(), 1.5, dt); const v = Math.hypot(cl.vx, cl.vz); Object.assign(L[0], { x: cl.x, z: cl.z, y: cl.y + .8 * Math.sin(G.time * .31), rx: cl.rx + v * .22, rz: cl.rz - v * .10, th: cl.th + v * .05, hold: 1 }); const o = L[0]; // where the thread is tied the cloud is drawn out, and that end goes ahead
    A.subVectors(loop, o).setY(0); const far = A.length() || 1; A.multiplyScalar(Math.min(1, 9 / far) * (.25 + .75 * pull)); tip.x = damp(tip.x, A.x, 2, dt); tip.z = damp(tip.z, A.z, 2, dt); tip.y = damp(tip.y, -14.5 - 3.5 * pull, 2, dt); belly.set(o.x + tip.x, o.y + tip.y, o.z + tip.z); heap.set(o, tip, there);
    if (!sung) for (let j = 1; j < L.length; j++) { const o = L[j]; if (o.y != null || o.hold > 0) continue; const dx = o.x - c.pos.x + G.open.sun.x / Math.max(.07, G.open.sun.y) * c.pos.y, dz = o.z - c.pos.z + G.open.sun.z / Math.max(.07, G.open.sun.y) * c.pos.y; if (dx * dx + dz * dz < 4900) o.x += dt * 9; }
  }
  function letGo(how) { st = how; tear = 0; pull = 0; song?.stop?.(.4); song = null; if (how === 'loose') { G.audio.play('cloud-free', { pos: loop, gain: .4, rate: 1.3 }); } }
  function take() {
    st = 'tow'; took++; tear = 0; G.audio.play('cloud-hook', { pos: loop, gain: 1 }); G.audio.play('string-birds', { pos: loop, gain: .3 }); G.fx.burst?.(loop, GOLD, 24, 8, { life: 1 }); K.warm(); kk.spark(kk.GLOW.star, loop, GOLD, 4, .4, 1); if (took === 1) { G.words?.done?.('cloud'); D.addScore(400, loop, 'Thread'); P.refuel(20); } song ||= G.audio.loop?.('cloud-pull', { pos: loop, gain: .01 }) || null;
  }
  // The thread between the ship and the cloud: slack it does nothing; tight it draws the cloud on, and the ship back
  function tow(dt) {
    loop.copy(P.pos).addScaledVector(P.up, .9).addScaledVector(P.fwd, -2.4); A.subVectors(loop, belly); const d = A.length() || 1, s = d - ROPE; A.multiplyScalar(1 / d); pull = damp(pull, clamp((s + 4) / 8), 5, dt); sag = damp(sag, clamp(-s * .35, 0, 12), 4, dt);
    if (s > -4) { P.slow = Math.min(P.slow ?? 1, lerp(1, .6, clamp((s + 4) / 5))); }
    if (s > 0) { const a = Math.min(26, s * 2.4) * G.pace.cruise; cl.vx += A.x * a * dt; cl.vz += A.z * a * dt; const out = P.vel.dot(A) - (cl.vx * A.x + cl.vz * A.z), hard = clamp((s - 3) / 9); if (out > 0) P.vel.addScaledVector(A, -out * Math.min(1, dt * 5 * hard)); }
    // boost, and it slips off
    tear = P.boosting && s > 2 && !G.demo ? tear + dt : Math.max(0, tear - dt); if (tear > 1.1 || !P.alive) letGo('loose'); song?.set?.({ pos: loop, gain: .08 + .55 * pull, rate: .75 + .35 * pull + .2 * clamp(tear) });
  }
  function wind(dt) {
    if (time < HELP[0] || sung) return; if (st === 'tied') { letGo('loose'); G.audio.play('cloud-hook', { pos: loop, gain: .6, rate: .8 }); }
    const w = lerp(PUSH[0], PUSH[1], smooth(HELP[1] - 2, HELP[1] + 2, time)); away(T); const f = Math.max(0, w - (cl.vx * T.x + cl.vz * T.z)); cl.vx += T.x * f * dt * 1.6; cl.vz += T.z * f * dt * 1.6;
  }
  // over the ground, from the line between bell and sun to where the cloud is already off it: the shortest way out. Where it stands right before the sun, west
  function away(out) { const s = G.open.sun, h = cl.y - c.pos.y, y = Math.max(s.y, .07); out.set(cl.x - c.pos.x - s.x / y * h, 0, cl.z - c.pos.z - s.z / y * h); if (out.lengthSq() < 9) out.set(-1, 0, .1); return out.normalize(); }
  // Where to pull: a rope's length and a little more before the cloud, on that side on which it is soonest off the bell, where the ship has room and is not blown back at the end of the country. Looked for once a second
  let way = -1, wayT = 0; const rim = G.level.open?.edge?.out, WAYS = 16;
  function lead(out) {
    const y = clamp(belly.y - 4, 40, 62), at = k => out.set(belly.x + Math.cos(k / WAYS * 6.2832) * (ROPE + 9), y, belly.z + Math.sin(k / WAYS * 6.2832) * (ROPE + 9)); if (way >= 0 && G.time < wayT) return at(way); wayT = G.time + 1; let best = -1e9, pick = 0; away(T); const s = G.open.sun, h = (cl.y - c.pos.y) / Math.max(s.y, .07), off = Math.hypot(cl.x - c.pos.x - s.x * h, cl.z - c.pos.z - s.z * h);
    for (let k = 0; k < WAYS; k++) { at(k); let q = (out.x - belly.x) / ROPE * T.x + (out.z - belly.z) / ROPE * T.z; q *= Math.min(1.5, off / 12); const e = rim ? rim(out.x, out.z) : -99; if (e > -22) q -= 1 + (e + 22) * .06; const w = G.world.sd(out.x, out.y, out.z); if (w < 7) q -= .5 + (7 - w) * .15; if (!G.world.clear(P.pos, out, 2.5)) q -= .8; if (k === way) q += .35; if (q > best) { best = q; pick = k; } } way = pick; return at(way);
  }
  function drift(dt) { const drag = st === 'tow' ? .55 : .42, q = Math.exp(-drag * dt); cl.vx *= q; cl.vz *= q; { const v = Math.hypot(cl.vx, cl.vz), top = 12.5 * G.pace.cruise; if (v > top) { const f = 1 + (top / v - 1) * Math.min(1, dt * 4); cl.vx *= f; cl.vz *= f; } } cl.x += cl.vx * dt; cl.z += cl.vz * dt; // it does not leave the country
    if (!sung) { cl.x = clamp(cl.x, -235, 235); cl.z = clamp(cl.z, -300, 40); } }
  // hanging free, the loop swings under the cloud, where one can come at it
  function hang(dt) { const s = G.time * .7; T.set(belly.x + 3 * Math.sin(s) - cl.vx * .5, Math.max(20, belly.y - 17), belly.z + 2.4 * Math.cos(s * .8) - cl.vz * .5); for (let n = 0; n < 6 && G.world.sd(T.x, T.y, T.z) < 5; n++) T.y += 4; loop.x = damp(loop.x, T.x, 1.6, dt); loop.y = damp(loop.y, T.y, 1.6, dt); loop.z = damp(loop.z, T.z, 1.6, dt); sag = damp(sag, 1, 2, dt); }
  function show(dt) {
    const mine = st === 'tow'; if (!mine) { B.subVectors(P.pos, loop).setY(0); if (B.lengthSq() > 1) { B.normalize(); face.lerp(B, Math.min(1, dt * 1.5)).normalize(); } } else face.copy(P.fwd); side.subVectors(loop, belly).cross(UP).normalize(); flash = Math.max(0, flash - dt);
    const wait = !mine && !sung ? near : 0, beat = .5 + .5 * Math.sin(G.time * 2.4); rope.set(belly, loop, sag, pull + tear * .6, face, mine ? .5 : 3.1, wait * (.35 + .35 * beat) + pull * .35 + flash, side); if (P.pos.distanceToSquared(loop) > 6e4) rope.hide(); if (wait > .02) { K.hoop(A.copy(loop).setY(loop.y - 3.1), face, 4.5 + .4 * beat, .06, GOLD, wait * .55, { ticks: 16, turn: G.time * .3 }); kk.glow.put(kk.GLOW.soft, A, A, 9, SUN, wait * .22); }
    line.set(G.open.clouds[0] || cl, near * (.35 + .65 * clamp(Math.hypot(cl.vx, cl.vz) / 5)) * (1 - G.open.night), dt);
  }
  const state = () => { c.charge = sung ? 1 : clamp(sun.part * .45 + .55 * warm / HOLD); G.props.setChime?.(i, { charge: c.charge }); };
  function sing() {
    if (sung) return; sung = true; state(); D.sing(i); if (c.state !== 'singing') { sung = false; return; } if (st === 'tow') G.audio.play('cloud-free', { pos: belly, gain: 1 }); song?.stop?.(.5); song = null; st = 'free'; flash = 1; B.copy(loop);
    // it is let go: the thread runs up into it, and it goes on with the wind, over the country and out of it
    const t0 = { t: 0 }; K.after(site, 1e9, (f, dt) => { if (gone) return; t0.t += dt; if (t0.t > 110) { rope.hide(); line.set(cl, 0, 1); heap.hide(); there = 0; return; } there = 1 - smooth(70, 108, t0.t); cl.vx += (3.0 - cl.vx) * dt * .12 - (t0.t < 12 ? dt * 1.2 : 0); cl.vz += (4.2 - cl.vz) * dt * .15; drift(dt); hold(dt); near = damp(near, 0, .5, dt); loop.lerpVectors(B, belly, smooth(0, 5, t0.t)); loop.y += Math.sin(clamp(t0.t / 5) * Math.PI) * 6; pull = 0; if (t0.t < 5) show(dt); else { rope.hide(); line.set(cl, 0, dt); } });
  }
  const site = {
    kind: 'cloud', get busy() { return st === 'tow' || took > 0 && (near > .5 || warm > 0); }, get progress() { return c.charge; }, cloud: cl, loop, belly, get state() { return st; }, get lit() { return sun.part; }, get warm() { return warm; }, get time() { return time; }, set time(v) { time = v; }, get pull() { return pull; },
    goal() {
      if (warm > .2 && st !== 'tow') return c.pos; if (st !== 'tow') return goal.copy(loop).setY(loop.y - (st === 'tied' ? 2 : 3)); // a good way to pull it: a rope's length before the cloud, always
      return lead(goal);
    },
    text() { return st === 'tow' ? 'Now pull the cloud away from the bell' : warm > .2 ? 'Let the sun lie on the bell' : 'Take the cloud by its thread and pull it off the bell'; }, shot: () => c.state !== 'asleep' ? STAY : warm > .2 && st !== 'tow' ? SUNLIGHT : PULL, instead: () => c.state !== 'asleep' || sung || st === 'tow' || warm > .2 ? null : loop, hit() { return 'nothing'; },
    bot() { plan.goal = site.goal(); plan.look = st === 'tow' ? plan.goal : loop; plan.hold = st !== 'tow'; return plan; },
    update(dt) {
      if (dt <= 0) return; const d = P.pos.distanceTo(c.pos), here = d < 120 || st === 'tow'; near = damp(near, here ? 1 : 0, 2.5, dt); if (near < .02) near = 0; tried ||= took > 0 || P.pos.distanceTo(loop) < 18; if (here) time += dt * (tried ? 1 : .6); if (here && !took && G.open.skyAt(P.pos) > .5) G.words?.say?.('cloud', { while: () => !took && P.pos.distanceTo(c.pos) < 120 && G.open.skyAt(P.pos) > .5 });
      const wide = REACH + (G.input.touch?.active ? 1.5 : 0); if (st !== 'tow' && P.alive) { A.copy(loop).setY(loop.y - 3.1); if (A.distanceTo(P.pos) < wide && warm < .3) take(); }
      if (st === 'tow') tow(dt); else { pull = damp(pull, st === 'tied' && time > HELP[0] - 6 ? .5 : 0, 2, dt); if (st === 'tied') { loop.set(...LOOP); sag = damp(sag, 3, 2, dt); } } wind(dt); drift(dt); hold(dt); if (st === 'loose') hang(dt); const was = sun.part; sun.update();
      if (sun.part >= PART) { warm = Math.min(HOLD, warm + dt); sun.thaw(dt, warm / HOLD); } else warm = Math.max(0, warm - dt * .5); if (was < PART && sun.part >= PART) G.audio.play('sun-in', { pos: c.pos, gain: .7 }); state(); show(dt); if (warm >= HOLD) sing();
    },
    // A relight keeps the cloud where it is
    retry() { if (st === 'tow') letGo('loose'); near = 0; cl.vx = cl.vz = 0; time = Math.min(time, HELP[1]); },
    dispose() { gone = true; song?.stop?.(); song = null; K.drop(site); line.dispose(); rope.dispose(); heap.dispose(); const o = G.open.clouds?.[0]; if (o) { o.hold = 0; delete o.y; } }
  };
  cl.y = height(); hold(1); return site;
}

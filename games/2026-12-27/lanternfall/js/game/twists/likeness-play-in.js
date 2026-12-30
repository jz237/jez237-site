// A part of likeness-play.js: going in. Hold still inside a small room you have been in: a ring closes, its walls close over you and grow, and you are in the great one, with the same view before you.
// How it is done: seen from the right place the small room looks exactly like the great one. So once the card has closed over the ship, the ship already flies in the great room, and what grows round it is the small one, until it lies on the rock and flakes off it.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp } from '../../core/noise.js'; import { reducedMotion } from '../../ui/dom.js'; import { outside } from '../../world/zones.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = V(), B = V(), B2 = V(), Q = new THREE.Quaternion(), GOLD = new THREE.Color(1, .74, .36), LAMP = new THREE.Color(1, .88, .70), ease = t => t * t * (3 - 2 * t);
const RING = .9, SHUT = .62, GROW = 1.18, FLAKE = .75, AGAIN = 6, WHO = 'a small room';
export function createIn(G, L, K) {
  let level = null, state = 'none', t = 0, wait = 0, room = null, saidT = 0, notT = 0, snd = null, flash = 0; const eye = V(), goal = V(), fix = V(), was = new THREE.Quaternion(), lamp = V();
  const zone = n => level.zones.find(q => q.id === n.id) || { pos: n.pos, rad: n.rad, r: n.r }, push = () => { const w = G.want; return !!w && (Math.abs(w.x || 0) + Math.abs(w.y || 0) + Math.abs(w.z || 0) > .22 || !!w.boost); };
  // The gate parts the hollow in two: nobody walks through it on the table either
  const open = r => ['fall', 'done'].includes(G.director.phase) || !['warden', 'exit'].includes(r.node.role) && !(G.director.phase === 'warden');
  function which(p) { if (p.distanceTo(L.pos) > 40) return null; L.toGreat(p, A); for (const r of L.rooms) if (outside(zone(r.node), A.x, A.y, A.z) < -3) return r; return null; }
  // Room for a ship: free of rock and of everything that stands about, and a good way from bells
  function fit(p) { if (G.world.sd(p.x, p.y, p.z) < 5.5) return false; for (const c of G.director.chimes) { const q = G.props.chimeTargets?.[c.i ?? G.director.chimes.indexOf(c)]?.pos || c.pos; if (q.distanceTo(p) < 13 || c.pos.distanceTo(p) < 13) return false; } if (level.warden && G.director.phase !== 'fall' && Math.hypot(p.x - level.warden.pos[0], p.y - level.warden.pos[1], p.z - level.warden.pos[2]) < 14) return false; B.copy(p); G.solid(B, 4.2, A.set(0, 0, 0)); return B.distanceToSquared(p) < 1e-4; }
  function place(r, from, out) {
    const n = r.node, c = zone(n), to = V(), best = V(); let bk = 1e9; const good = q => outside(c, q.x, q.y, q.z) < -5 && fit(q);
    B2.set(P().fwd.x, 0, P().fwd.z).normalize(); for (const [dy, back] of [[-10, 16], [-13, 9], [-6, 18], [-8, 8], [-12, 0], [-3, 14], [-6, 5], [2, 12]]) { to.copy(from).addScaledVector(B2, -back); to.y += dy; if (good(to) && G.world.clear(from, to, 1.5)) return out.copy(to); } // down and back: seen from inside, the walls climb and draw away
    for (const [dy, m] of [[-8, 1], [-5, 1], [-11, .8], [-2, 1], [-8, .6], [-14, .6], [0, .6], [5, .5], [-6, .3], [0, .2], [8, .2]]) { to.set(n.pos[0] + (from.x - n.pos[0]) * m, Math.min(from.y, n.pos[1] + n.rad[1] * .7) + dy, n.pos[2] + (from.z - n.pos[2]) * m); if (good(to)) return out.copy(to); }
    for (let i = 0; i < 240; i++) { const a = i * 2.39996, h = ((i * .618) % 1) * 1.5 - .75, k = .2 + .7 * ((i * .377) % 1); to.set(n.pos[0] + Math.cos(a) * k * n.rad[0], n.pos[1] + h * n.rad[1], n.pos[2] + Math.sin(a) * k * n.rad[2]); const d = to.distanceTo(from); if (d < bk && good(to)) { bk = d; best.copy(to); } } return bk < 1e8 ? out.copy(best) : null;
  }
  const P = () => G.player; const put = (p, q) => { const P = G.player; P.place(p, A.set(0, 0, -1).applyQuaternion(q)); P.quat.copy(q); P.axes(); }, soft = () => reducedMotion.matches || G.player.chase || G.player.chaseK > .05;
  function stop(back) { snd?.stop?.(.25); snd = null; state = back ? 'open' : 'none'; if (!back) { L.roof = 0; L.turn = null; } G.peace.release(WHO); }
  return {
    get state() { return state; }, get room() { return room; }, place, which,
    load(l) { level = l; state = 'none'; t = 0; wait = 2; room = null; saidT = notT = 0; },
    update(dt) {
      if (!level) return; const P = G.player; wait -= dt; saidT -= dt; notT -= dt; if (state === 'none' || state === 'ring') {
        const r = P.alive && G.state === 'play' && !G.demo ? which(P.pos) : null; if (r !== room) { room = r; t = 0; if (!r) G.peace.release(WHO); } if (!r) { state = 'none'; return; }
        if (!r.been) { if (notT < 0 && P.speed < 12) { notT = 25; K.say('You have not been there yet', '', 'info', 3); } return; } if (!open(r)) return; const mine = G.peace.claim(WHO, 2); if (!mine || wait > 0) { t = 0; return; } if (saidT < 0 && P.speed < 16) { saidT = 90; K.say('Hold still to go in', '', 'info', 3.5); }
        const still = P.speed < 8 && !push(); t = clamp(t + (still ? dt : -dt * 2), 0, RING); state = t > 0 ? 'ring' : 'none'; if (t > 0) { const k = t / RING; A.copy(P.pos).addScaledVector(P.fwd, 5); B.copy(P.fwd).negate(); K.hoop(A, B, 3.1 - 1.3 * k, .035 + .03 * k, GOLD, 1.0 + 2.2 * k, { fill: k, turn: -Math.PI / 2, empty: .10 }); }
        if (t >= RING) { const g = place(r, L.toGreat(P.pos, V()), goal); if (!g) { wait = AGAIN; t = 0; return; } eye.copy(P.pos); was.copy(P.quat); t = 0; if (soft()) { state = 'fade'; } else state = 'shut'; snd = G.audio.play('go-in', { gain: .9 }); }
        return;
      }
      // ---- a push before the end, and nothing has happened
      if (state === 'shut' || state === 'fade') { P.vel.multiplyScalar(Math.exp(-6 * dt)); if (!P.alive || push() || P.pos.distanceToSquared(eye) > 9 /* a tug of the hand is a push too */) { wait = 1.2; stop(true); return; } }
      if (state === 'fade') { t += dt; const p = G.gfx.post; p.fade = Math.max(p.fade, ease(clamp(t / 1.5))); if (t >= 1.8) { p.fade = 1; put(goal, P.quat); G.gfx.cut(); arrive(); state = 'none'; L.turn = null; L.roof = 0; } return; }
      if (state === 'shut') { t += dt; L.roof = ease(clamp(t / SHUT)); glow(dt, L.roof); if (t >= SHUT) { t = 0; state = 'grow'; L.roof = 1; eye.copy(P.pos); // seen from here the small room about the fixed point is the great one about the ship
        place(room, L.toGreat(P.pos, V()), goal) || L.toGreat(P.pos, goal); fix.copy(goal).add(L.pos).sub(eye).divideScalar(1 - L.scale); L.turn = { k: L.scale, at: V(), gone: 0 }; put(goal, P.quat); G.gfx.cut(); turn(0); } return; }
      if (state === 'grow') { P.invuln = Math.max(P.invuln, .3); P.vel.set(0, 0, 0); P.pos.copy(goal); if (push()) { state = 'back'; return; } t += dt; turn(clamp(t / GROW)); glow(dt, 1); if (t >= GROW) { t = 0; state = 'flake'; arrive(); } return; }
      if (state === 'back') { P.vel.set(0, 0, 0); P.pos.copy(goal); P.invuln = Math.max(P.invuln, .3); t -= dt * 5; if (t > 0) { turn(clamp(t / GROW)); glow(dt, 1); return; } put(eye, P.quat); G.gfx.cut(); L.turn = null; L.roof = 1; wait = 1.2; stop(true); return; }
      if (state === 'open') { L.roof = Math.max(0, L.roof - dt / .3); if (L.roof <= 0) { state = 'none'; t = 0; } return; }
      if (state === 'flake') { t += dt; turn(1); L.turn.gone = clamp(t / FLAKE); glow(dt, 1 - t / FLAKE); if (t >= FLAKE) { state = 'none'; L.turn = null; L.roof = 0; t = 0; } }
    },
    reset() { stop(false); level = null; room = null; t = 0; }
  };
  function turn(k) { const T = L.turn, s = L.scale * Math.pow(.985 / L.scale, ease(k)); T.k = s; T.at.copy(fix).multiplyScalar(1 - s); }
  // under the shut card it is not dark: what lay on the table goes on shining through it for a while
  function glow(dt, k) { const P = G.player, s = L.turn ? L.turn.k / L.scale : 1; lamp.copy(P.pos).addScaledVector(P.up, 1.2 * s).addScaledVector(P.fwd, -.5 * s); G.gfx.addLight(lamp, LAMP, 46 * k * Math.pow(s, 1.7), 9 * s); }
  function arrive() { const P = G.player; wait = AGAIN; P.invuln = Math.max(P.invuln, 1.2); P.vel.set(0, 0, 0); G.peace.release(WHO); G.events.emit('went-in', { id: room?.id }); room = null; }
}

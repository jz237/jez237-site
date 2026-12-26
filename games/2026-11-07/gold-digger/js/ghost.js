// The Daily Dig's ghost: somebody to race. Until you have a score of your own for the day it is the foreman, who digs the
// same level beside you, step for step (a second world with the autopilot in it). After that it is your own best run.
// Nothing here touches your world: the ghost is drawn, never met.
import * as THREE from '../vendor/three.module.min.js';
import { makeWorld, step, drainEvents } from './sim.js?v=22';
import { Autopilot } from './ai.js?v=22';
import { T, PHYS } from './config.js?v=22';
import { Digger, cloneBody } from './digger.js?v=22';
import * as MD from './models.js?v=22';

const EVERY = 15, MAX = 6000 * 4;                          // one sample every 15 steps (8 a second), at most 12.5 minutes
const COL = { me: 0x59d8ff, foreman: 0xffb347 };

export class Ghost {
  // saved: { d: [x, y, flags, score, ...], end } or null; opts: what makeWorld was given
  constructor(saved, opts, seed) {
    this.rec = []; this.n = 0; this.who = saved ? 'me' : 'foreman'; this.S = { x: 0, y: 0, z: -0.34, face: 1, vx: 0, vy: 0, pickF: -1, throwF: -1, aim: 0, dead: false }; this.score = 0; this.done = null; this.pickT = 0;
    if (saved) this.d = saved.d, this.end = saved.end; else { this.W = makeWorld(opts); this.ap = new Autopilot('demo', seed & 0xffff); }
  }
  // once for every step of your own world: write down what you do, and move the ghost on
  step(W) {
    const P = W.players[0];
    if (this.n % EVERY === 0 && this.rec.length < MAX) this.rec.push(Math.round(P.x * 32), Math.round(P.y * 32), (P.face > 0 ? 1 : 0) | (P.ground ? 2 : 0) | (P.state === 'climb' ? 4 : 0) | (P.inWater ? 8 : 0) | (P.pickT > 0 ? 16 : 0) | (P.inCage ? 32 : 0) | (P.dead ? 64 : 0), W.score);
    this.n++;
    if (this.W && !this.done) { const g = this.W; g.players[0].input = this.ap.control(g); step(g); drainEvents(g); this.score = g.score; if (g.over) this.done = 'over'; else if (g.clear) this.done = 'clear'; }
    if (this.d && !this.done && Math.floor(this.n / EVERY) * 4 >= this.d.length - 4) { this.done = this.end; this.score = this.d[this.d.length - 1]; }
  }
  save(W) { return { d: [...this.rec, Math.round(W.players[0].x * 32), Math.round(W.players[0].y * 32), 3, W.score], end: W.over ? 'over' : 'clear' }; }
  pose(M, dt) {
    const S = this.S;
    if (this.W) { const P = this.W.players[0]; Object.assign(S, { x: P.x, y: P.y, face: P.face, vx: P.vx, vy: P.vy, ground: !!P.ground, climb: P.state === 'climb', swim: !!P.inWater, dead: !!P.dead, cage: !!P.inCage, aim: P.pickAim || 0, pickF: P.pickT > 0 ? 1 - P.pickT / PHYS.pickT : -1, throwF: P.throwT > 0 ? 1 - P.throwT / PHYS.throwT : -1 }); }
    else {
      const d = this.d, f = this.n / EVERY, last = d.length / 4 - 2, i = Math.min(last, Math.floor(f)) * 4, k = Math.min(1, f - i / 4), x0 = d[i] / 32, y0 = d[i + 1] / 32, x1 = d[i + 4] / 32, y1 = d[i + 5] / 32, jump = Math.abs(x1 - x0) + Math.abs(y1 - y0) > 4, F = d[i + 2], q = 120 / EVERY;
      Object.assign(S, { x: jump ? x0 : x0 + (x1 - x0) * k, y: jump ? y0 : y0 + (y1 - y0) * k, vx: jump || k >= 1 ? 0 : (x1 - x0) * q, vy: jump || k >= 1 ? 0 : (y1 - y0) * q, face: F & 1 ? 1 : -1, ground: !!(F & 2), climb: !!(F & 4), swim: !!(F & 8), cage: !!(F & 32), dead: !!(F & 64) });
      if (!this.done) this.score = d[i + 3];
      if (F & 16 && this.pickT <= 0) this.pickT = PHYS.pickT; if (this.pickT > 0) { this.pickT -= dt; S.pickF = this.pickT > 0 ? 1 - this.pickT / PHYS.pickT : -1; } else S.pickF = -1;
    }
    const tx = Math.floor(S.x), ty = Math.floor(S.y + 0.9); S.rope = M.tiles[ty * M.w + tx] === T.ROPE; S.ladderX = tx + 0.5; S.z = S.climb ? 0 : -0.34;
    return S;
  }
}

// ------------------------------------------------------------------ the drawing: a digger made of lamplight, bright at the edges
function body(R) {
  if (R.ghost || !R.digProto) return R.ghost;
  const mat = new THREE.MeshPhongMaterial({ color: 0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), uC = { value: new THREE.Color(COL.me) }, uA = { value: 0 };
  mat.onBeforeCompile = (s) => { s.uniforms.uC = uC; s.uniforms.uA = uA; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 uC; uniform float uA;\nvoid main() {').replace('#include <opaque_fragment>', 'float rim = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 1.7); gl_FragColor = vec4(uC * (0.1 + rim * 1.25) * uA, 1.0);'); };
  const dig = new Digger(R.digGltf, MD.minerGear(), null, cloneBody(R.digProto));
  dig.root.traverse((o) => { if (o.isMesh) { o.material = mat; o.castShadow = o.receiveShadow = false; o.renderOrder = 6; } if (o.isLight || o.isSprite) o.visible = false; });
  R.scene.add(dig.root); return (R.ghost = { dig, uC, uA });
}
export function hideGhost(R) { if (R.ghost) R.ghost.dig.root.visible = false; }
export function drawGhost(R, G, W, dt, t) {
  const b = body(R); if (!b) return; const S = G.pose(W.M, dt), P = W.players[0], near = Math.hypot(S.x - P.x, S.y - P.y);
  G.fade = Math.max(0, Math.min(1, (G.fade || 0) + (G.done || S.cage && P.inCage ? -dt * 0.8 : dt * 1.5))); b.dig.root.visible = G.fade > 0.01; if (!b.dig.root.visible) return;
  b.uC.value.set(COL[G.who]); b.uA.value = G.fade * (0.34 + 0.4 * Math.min(1, near / 2.5)) * (0.9 + Math.sin(t * 5) * 0.1);
  b.dig.update(dt, S); b.dig.root.traverse((o) => { if (o.isLight) o.visible = false; });
  if (R.fx && near < 16 && Math.random() < dt * 7) R.fx.glint(S.x + (Math.random() - 0.5) * 0.5, S.y + Math.random() * 1.5, 0.1, 0.4, G.who === 'me' ? [0.3, 1, 1.4] : [1.4, 0.8, 0.25]);
}

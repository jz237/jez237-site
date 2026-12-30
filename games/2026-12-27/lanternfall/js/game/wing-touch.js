// What a wing tip can touch on the way home, and how each thing answers: strings sound, firs let their fireflies go, the page plays, water rings, dust smokes up in the light of the lantern. Used by wing.js.
// Fourteen in all, each once: 200 points and one more small light far out on the plain. It draws nothing of its own.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp } from '../core/noise.js';
import * as M from '../world/land/string-map.js';
const V = new THREE.Vector3(), W = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0), UP = new THREE.Vector3(0, 1, 0), DUST = [.62, .52, .40], GOLDEN = new THREE.Color(1, .66, .26), FIRE = new THREE.Color(.72, 1, .34), PAPER = new THREE.Color(1, .88, .62), WET = new THREE.Color(.45, .62, 1);
const PAGE = { c: [94, 29, 168], w: 26, h: 28, a: 22 * Math.PI / 180 }, MOST = { string: 4, tree: 4, page: 1, cup: 1, wood: 2, dust: 2 }; export const ALL = 14;
const LINE = [0, 1, 2, 3].map(i => [M.string(i, 0), M.string(i, 1)]); // both ends of each string
export function createTouch(G) {
  const T = { n: 0, last: null, wait: 0, trail: 0 }, had = {}, rung = [0, 0, 0, 0], where = new THREE.Vector3(); let page = 0;
  T.reset = () => { T.n = 0; T.last = null; T.wait = T.trail = 0; page = 0; rung.fill(0); for (const k in MOST) had[k] = 0; };
  const quiet = () => G.save.settings.reducedFlash, play = (n, p, gain = 1, rate = 1) => G.audio.play(n, { pos: p, gain, rate });
  function count(kind, p) { had[kind]++; T.n++; T.last = kind; where.copy(p); G.director.addScore(200, p); G.events.emit('wing-touch', { kind, n: T.n, of: ALL }); }
  const free = k => had[k] < MOST[k];
  const ANSWER = {
    tree(p) { G.fx.burst(p, FIRE, quiet() ? 14 : 34, 9, { size: .09, life: 2.6 }); G.fx.burst(W.copy(p).setY(p.y + 3), GOLDEN, 10, 5, { size: .07, life: 3.2 }); play('echo-right', p, .55, 2 ** ([-9, -5, -2, 3][had.tree % 4] / 12)); play('string-birds', p, .4, 1.3); },
    page(p) { page = 1; G.fx.burst(p, PAPER, 18, 7, { size: .06, life: 1.6 }); play('ink-note', p, .9, 1); },
    cup(p) { for (const k of [1, .6]) G.fx.ring(p, UP, WET, 22 * k, 1.8); play('wood-ring', p, .9, 1.5); },
    wood(p) { G.fx.dust(p, UP, 2.6, 4, DUST); play('wood-ring', p, 1, [.75, 1][had.wood % 2]); },
    dust(p) { G.fx.dust(p, UP, 4.4, 6, DUST); play('dust-fall', p, .8, 1); }
  };
  const answer = (kind, p) => { ANSWER[kind](p); count(kind, p); T.wait = 1.1; };
  // the one string that comes nearest to p, and how far it is
  function string(p, i) { const a = LINE[i][0], b = LINE[i][1], t = clamp((p.z - a[2]) / (b[2] - a[2])); return Math.hypot(p.x - a[0] - (b[0] - a[0]) * t, p.y - a[1] - (b[1] - a[1]) * t, Math.max(0, p.z - a[2])); }
  const ring = (i, k, p) => { rung[i] = 2.5; G.strings?.sound?.(i, k); G.strings?.light?.(i, .9 * k); glow[i] = k; if (p) { G.fx.burst(p, GOLDEN, quiet() ? 5 : 12, 6, { size: .05, life: .9 }); if (free('string') && !(sang & 1 << i)) { sang |= 1 << i; count('string', p); } } };
  let sang = 0; const glow = [0, 0, 0, 0]; T.ring = (i, k) => ring(i, k, null);
  // low: the tip that hangs down, high: the one that stands up, k how far she leans 0..1. -> metres the tip still has to go down (above 0) or up (below 0) to reach something
  T.step = (low, high, k, dt) => {
    T.wait -= dt; for (let i = 0; i < 4; i++) { rung[i] -= dt; if (glow[i] > 0) { glow[i] = Math.max(0, glow[i] - dt * .4); G.strings?.light?.(i, .9 * glow[i]); } } if (page > 0 && page < 4) { const q = Math.floor(page); page += dt * 2.4; if (Math.floor(page) > q) { const H = G.places?.page; if (H?.note && q <= (H.notes ?? 3)) H.note(q - 1, V); else V.set(...PAGE.c); G.fx.burst(V, PAPER, quiet() ? 6 : 16, 5, { size: .08, life: 1.4 }); G.fx.flash(V, GOLDEN, 320, 40, 1.2); play('ink-note', V, .7, 2 ** ([4, 7, 12][q - 1] / 12)); } }
    if (k < .35) { T.trail = 0; return 0; } let want = 0;
    for (let i = 0; i < 4; i++) { if (rung[i] > 0) continue; const a = string(high, i), b = string(low, i), d = Math.min(a, b); if (d < 9) ring(i, 1, a < b ? high : low); else if (a < 34 && !want) want = -Math.min(12, a - 6); } if (want) return want;
    const t = G.places?.grove?.trees; let near = 99; if (t && free('tree')) for (let i = 0; i < t.length; i++) { const q = t[i], d = Math.hypot(low.x - q[0], low.z - q[1]); if (d > 12) continue; const over = low.y - (q[2] > 8 ? q[3] + q[2] : q[3] + 20); if (over < 3) { if (T.wait <= 0) answer('tree', W.set(low.x, Math.min(low.y, low.y - over), low.z)); near = 0; } else near = Math.min(near, over); }
    if (free('page')) { V.set(low.x - PAGE.c[0], low.y - PAGE.c[1], low.z - PAGE.c[2]); const c = Math.cos(PAGE.a), s = Math.sin(PAGE.a), u = V.x * c - V.z * s, n = V.x * s + V.z * c, d = Math.hypot(Math.max(0, Math.abs(u) - PAGE.w), Math.max(0, Math.abs(V.y) - PAGE.h), n); if (d < 12 && T.wait <= 0) answer('page', W.copy(low)); else if (Math.hypot(Math.max(0, Math.abs(u) - PAGE.w), n) < 20) near = Math.min(near, low.y - PAGE.c[1] - PAGE.h + 4); }
    const h = G.world.raycast(low, DOWN, 60, 0), y = low.y - h, cup = Math.hypot(low.x + M.CUP.x, low.z - M.CUP.z) < M.CUP.r - 3; if (h >= 0) { near = Math.min(near, h); if (h < 4) { V.set(low.x, y + .4, low.z); const kind = cup ? 'cup' : M.body(low.x, low.z) > 2 ? 'wood' : 'dust'; if (T.wait <= 0 && free(kind)) answer(kind, V); else if (kind !== 'cup' && (T.trail += dt) > .09) { T.trail = 0; G.fx.dust(V, UP, 2.2, 1, DUST); } } }
    return near < 60 ? Math.max(0, near - 1.5) : 0;
  };
  const reset0 = T.reset; T.reset = () => { reset0(); sang = 0; for (let i = 0; i < 4; i++) { if (glow[i] > 0) G.strings?.light?.(i, 0); glow[i] = 0; } }; T.reset(); return T;
}

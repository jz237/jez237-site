// The choir of 1.5: the RAGPICKER, a captain on one great wheel. It wears what you broke.
// Every machine you break leaves a heap on the floor (every fifth mote too). When five lie about and one chime sings it comes, rolls from heap to heap and hangs the pieces on: the real bodies of those machines, each with its trade.
// Fly over a heap and it is yours, shoot it and it is dust: so you decide what it will wear. Break a piece off it and it stops everything to pick it up again, with its back open.
// Never dealt: it comes when a hollow's spec says captain: 'ragpicker'. C.rags holds all of it. Over a night the heaps are kept in G.run.heaps, plain data: [{ type }].
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { HEAP } from './signs-choir.js'; import { FIRE, SHUT, PLAIN } from './signs-say.js';
import { BEND, HIP, HOOKS, TIP, WHEEL } from './enemy-models-k.js';
import { TYPES as ALL } from './enemy-minds.js'; // every kind there is, once enemies.js has put them together
import { sheet, sheets } from './enemy-minds-j-cloth.js';
import { coats } from './enemy-minds-i-coat.js';
import { showCoat } from './enemy-minds-i.js';
import { freeStand } from './sites/kit2.js';
const vec = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = vec(), W = vec(), N = vec(), D = vec(), H = vec(), A = vec(), B = vec(), X = vec(), Y = vec(), Z = vec(), Q = new THREE.Quaternion(), M4 = new THREE.Matrix4(), UP = vec(0, 1, 0), DOWN = vec(0, -1, 0), TAU = Math.PI * 2;
const AMBER = new THREE.Color(1, .66, .30), GOLD = new THREE.Color(1, .78, .40), HOT = new THREE.Color(1, .36, .14), SEA = new THREE.Color(.34, .84, 1), LIT = new THREE.Color(1, .78, .40);
// His lantern is amber where the stone is grey or cold, and a cold sea light where everything is amber already: an amber man in an amber haze is nobody. Which it is, the hollow's own light says
function lampOf(C, level) { const g = level?.palette?.glow || [1, 1, 1], warm = level?.id !== 'covered' && g[0] > g[2] * 1.4, c = warm ? SEA : AMBER; TYPES.ragpicker.col?.copy(c); C.art.kinds.ragpicker?.solid?.material.uniforms.uAcc?.value.copy(c); WORN.tint.copy(c); LIT.copy(c).lerp(WHITE, .35); }
const WHITE = new THREE.Color(1, 1, 1);
const go = (e, s) => { e.state = s; e.t = 0; e.n = 0; }, mode = (e, m) => { e.mode = m; e.mt = 0; };
const once = new Set(), teach = (C, id, text, sub) => { if (once.has(id) || C.G.demo || C.G.state !== 'play') return; once.add(id); C.G.events.emit('toast', { text, sub, tone: 'info', time: 5 }); };
const cruise = C => C.G.pace?.cruise ?? 1;

// ---- what each of them was good for ----
const TRADE = {}; for (const [k, l] of Object.entries({ lance: 'shrike stalk twin fulgur harker weaver', hoop: 'cantor chorister canticle toller winder', mines: 'thurible sower reliquary swell gleaner', plate: 'gong mirror lithic watcher turncoat' })) for (const t of l.split(' ')) TRADE[t] = k;
export const tradeOf = type => TRADE[type] || 'swarm';
const MOST = 12, FIFTH = 5, WANTED = 5, HP = 95, PLATE = 130, HELP = 90 /* seconds of a fight after which it no longer stoops for anything */, GAP = [4.6, 3.5, 2.9] /* on paper 2.9, 2.2, 1.6: a ship that only sat there lost its hull four times as fast as to the Bellwether */, MILD = 2.1 /* and as many times longer for a ship that has not struck him these nine seconds: who leaves him alone he only warns */, TAKES = 34 /* what all his clothes together take in a second at the full. Beyond it a quarter */, HELD = 1.5 /* when one is torn off he holds the others close for so long */, UNDER = [1, .35, .20, .15, .12] /* and what gets through to himself under so many of them */, BARE = 32 /* hull a second he himself takes with nothing on, at the full */, BOW = .24 /* of his hull, at most, for one stooping */, KIDS = 3, NOBODY = new Set(['ragpicker', 'bellwether']);
const LEGS = 2.36; // from its middle to the floor, for a body of size 1

export const TYPES = {
  ragpicker: { size: 1.9, r: 1.9, hp: 400 /* 170 on paper: the autopilot had it in two to twenty seconds */, speed: 14, acc: 24, turn: 3, mass: 7, wake: 400, score: 1200, cost: 6, token: 1.5, cool: 2.2, color: [1, .66, .30], cap: 3, pitch: .6, lamp: 6, heat: .2, spawn: raise, struck: hitRag, kill: undone, drops: gifts, patrol(e) { e.awake = true; e.aware = 1; e.lost = 4; go(e, 'hunt'); return true; }, pose: poseRag, glow: glowRag },
  'ragpicker-heap': { size: 1.25, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [1, .62, .26], cap: 14 }, 'ragpicker-bell': { size: .9, r: 1, hp: 1, score: 0, cost: 99, part: true, color: [1, .70, .32], cap: 2 }
};
const body = (type, seed, scale) => ({ type, seed, scale, elite: false, pos: vec(), quat: new THREE.Quaternion(), vel: vec(), pop: 1, a: { open: 0, charge: 0, spin: seed * 6, clock: seed * 30, flash: 0, crack: 0, swx: 0, swz: 0, apart: 0, form: 1, dim: 0 } });
const pull = (L, o) => { const i = L.indexOf(o); if (i >= 0) L.splice(i, 1); };
const colOf = type => new THREE.Color(...(ALL[type]?.color || TYPES['ragpicker-heap'].color));

// ================================================================ heaps
// The nearest floor under a place, or the nearest rock at all where there is none
function floorUnder(C, p, out) {
  const G = C.G, w = G.world, L = G.level.liquid; let h = w.raycast(p, DOWN, 90); const q = G.weapons.kit.props(p, DOWN, h < 0 ? 60 : h, .3, 1.1).d; if (q > 0 && (h < 0 || q < h)) h = q;
  if (h >= 0) out.copy(p).addScaledVector(DOWN, h); else { out.copy(p); let best = 60; for (let i = 0; i < 6; i++) { V.set(Math.cos(i * 1.05), -.5, Math.sin(i * 1.05)).normalize(); const t = w.raycast(p, V, best); if (t >= 0 && t < best) { best = t; out.copy(p).addScaledVector(V, t - .4); } } } if (L && out.y < L.y) out.y = L.y + .1; return out;
}
export function addHeap(C, type, at, { wanted = false, wait = 0, quiet = false } = {}) {
  const K = C.rags, G = C.G; if (!C.art.kinds[type] || !ALL[type]) type = 'mote'; while (K.heaps.length >= MOST) loseHeap(C, K.heaps.find(h => !h.wanted) || K.heaps[0]);
  const h = { type, trade: tradeOf(type), pos: floorUnder(C, at, vec()), age: -wait, wanted, bad: 0, col: colOf(type), body: body('ragpicker-heap', C.rnd(), TYPES['ragpicker-heap'].size * (.88 + .24 * C.rnd())), target: null, land: false };
  h.body.pos.copy(h.pos); h.body.quat.setFromAxisAngle(UP, C.rnd() * TAU); h.body.pop = .01; h.target = { pos: h.pos.clone().addScaledVector(UP, .6), radius: 1.25, alive: true, kind: 'prop', name: 'heap', says: () => h.age < .2 ? PLAIN : HEAP, hit: () => { if (h.age < .2) return 'absorb'; dust(C, h); G.player.refuel(5); G.audio.play('heap-take', { gain: .5 }); return 'worked'; } }; /* shot or taken, the light is yours */ G.targets.push(h.target); K.heaps.push(h); if (!quiet) note(C); return h;
}
function loseHeap(C, h) { pull(C.rags.heaps, h); h.target.alive = false; pull(C.G.targets, h.target); h.gone = true; note(C); }
// What a night remembers: only the kinds, in the order they fell
function note(C) { const G = C.G; if (G.mode === 'night' && G.run && C.rags.keep) G.run.heaps = C.rags.heaps.map(h => ({ type: h.type })); }
function dust(C, h) { const G = C.G; loseHeap(C, h); G.fx.shards(h.target.pos, 10, h.col, 9); G.fx.smoke?.(h.target.pos, V.set(0, 1.4, 0), 1.6, 1.3, GREY); G.audio.play('shatter', { pos: h.pos, gain: .5, rate: 1.35 }); }
const CHEST = [0, .75, .1], SACK = [0, .34, -2.0], PALM = [-.72, -.30, 1.25];
const GREY = new THREE.Color(.30, .27, .24);
function takeHeap(C, h) { const G = C.G, P = G.player; loseHeap(C, h); P.refuel(5); G.weapons.pop?.(h.target.pos, h.col, 2.8, .9); G.fx.sparks(h.target.pos, V.subVectors(P.pos, h.target.pos).normalize(), 14, { color: h.col, speed: 20, spread: .5, life: .5, size: .05 }); G.audio.play('heap-take', { gain: .8 }); G.audio.play('pickup', { gain: .55, rate: .72 }); }
// Over it: near it, or straight above with nothing between
const over = (P, h) => { const x = P.pos.x - h.pos.x, y = P.pos.y - h.pos.y, z = P.pos.z - h.pos.z, r = Math.hypot(x, z); return x * x + y * y + z * z < 36 || r < 4.5 && y > -1 && y < 13; };
function stepHeaps(C, dt) {
  const K = C.rags, G = C.G, P = G.player, live = G.state === 'play' && P.alive && P.control !== false; for (let i = K.heaps.length - 1; i >= 0; i--) {
    const h = K.heaps[i]; h.age += dt; if (h.age < 0) continue; const b = h.body, d = h.pos.distanceTo(P.pos); if (!h.land) { h.land = true; if (d < 90) { G.fx.shards(h.target.pos, 5, h.col, 6); G.audio.play('rag-drop', { pos: h.pos, gain: .6 }); G.audio.play('button-rattle', { pos: h.pos, gain: .35, rate: .8 }); } if (d < 60) teach(C, 'heap', 'Something is left of it', 'Fly over it to take it, or somebody else will.'); }
    b.pop = damp(b.pop, 1, 6, dt); b.a.clock += dt; if (live && h.age > .7 && over(P, h) && !(K.e?.mode === 'stoop' && K.e.goal === h && K.e.mt > K.e.dur * .36)) { takeHeap(C, h); continue; } if (d > 210) continue; C.art.body(b);
    // seen across a room: a small star of its own colour, going slowly round to bright and back
    const k = .5 + .5 * Math.sin(C.time * 1.7 + b.seed * 20); H.copy(h.pos).addScaledVector(UP, 1.9 + .2 * k); C.art.glint(H, 1.5 + 1.4 * smooth(12, 80, d) + .4 * k, h.col, (.55 + .75 * k) * smooth(210, 150, d), 3, 0, .4, b.seed); if (d < 70) G.gfx.addLight(H, h.col, 16 + 9 * k, 9);
  }
}

// ================================================================ what it wears
export function wear(e, C, type, from) {
  const K = C.art.kinds[type], trade = tradeOf(type), plate = trade === 'plate', free = [0, 1, 2, 3].filter(i => !e.pieces.some(p => p.slot === i)), slot = free[0] ?? 0, size = ALL[type].size, lim = (plate ? [3.5, 3.5, 3.5, 3.5] : [2.9, 2.9, 3.1, 2.3])[slot];
  const b = body(type, C.rnd(), Math.min(size * .75, lim / K.r)), R = K.r * b.scale, p = { type, trade, slot, body: b, R, hp: plate ? PLATE : HP, max: plate ? PLATE : HP, cd: 0, aim: vec(0, 0, 1), k: 0, act: 0, sw: 0, swv: 0, yaw: null, col: colOf(type), last: vec(), target: null };
  C.art.ready([type]); b.pos.copy(from); p.last.copy(from); b.quat.copy(e.quat); b.pop = .25; b.a.flash = .6; p.target = { pos: b.pos, vel: b.vel, radius: clamp(R * (plate ? .72 : .52), 1.15, 2.6), alive: true, kind: 'rag-piece', name: 'ragpicker', owner: e, says: () => C.time < e.heldT ? SHUT : FIRE, weak: true, hpMax: p.max, get hp() { return p.hp; }, hit: (n, pt, dir) => hitPiece(e, C, p, n, pt, dir), push() { } };
  C.G.targets.push(p.target); e.pieces.push(p); C.snd('rag-wear', e, 1, plate ? .8 : 1.05); C.G.fx.sparks(from, UP, 12, { color: p.col, speed: 9, spread: 1, life: .5, size: .05 }); return p;
}
const gap = (e, C) => GAP[C.diff] * (C.time - e.hurtAt > 9 ? MILD : 1);
// So much of a blow counts: `rate` hull a second at the full and a quarter beyond, so that no single great burst has him
function soaked(e, C, n, rate, top, a, at) { e[a] = Math.min(top, e[a] + Math.max(0, C.time - e[at]) * rate); e[at] = C.time; const full = Math.min(n, Math.max(0, e[a])); e[a] -= full; return full + (n - full) * .25; }
function dropPiece(e, C, p) { pull(e.pieces, p); e.rolling = 0; p.target.alive = false; pull(C.G.targets, p.target); if (e.busy === p) { e.busy = null; C.release(e); go(e, 'hunt'); e.cool = Math.max(e.cool, 1); } }
function hitPiece(e, C, p, n, pt, dir) {
  if (!e.alive || !(n > 0)) return 'absorb'; const G = C.G, b = p.body; e.met = true; e.hurtAt = C.time; if (e.pieces.length) e.angry = true; let turned = false; if (p.trade === 'plate' && dir) { V.set(0, 0, 1).applyQuaternion(b.quat); if (-V.dot(dir) > .3) n *= .6; } n *= 1 + 1.5 * worn(e); if (C.time < e.heldT) { n *= .2; turned = true; } n = soaked(e, C, n, TAKES * (1 + worn(e)), 44, 'cloth', 'clothAt'); p.hp -= n; b.a.flash = Math.min(1, b.a.flash + .25 + n / p.max * 1.4); if (turned && C.time > e.hitSnd) { e.hitSnd = C.time + .08; C.snd('gong-block', e, .5, 1.2); }
  if (p.hp > 0) return turned ? 'armor' : 'hurt'; dropPiece(e, C, p); K_off(e, C, p); return 'dead';
}
// Off it comes: the body falls, and lies there as a heap again, and that it cannot bear
function K_off(e, C, p) {
  const G = C.G, K = C.rags; G.fx.shards(p.body.pos, 18, p.col, 15); G.fx.flash(p.body.pos, p.col, 80, 18, .25); G.audio.play('shatter', { pos: p.body.pos, gain: .9, rate: .85 }); e.a.flash = .5; e.heldT = C.time + HELD; e.vel.addScaledVector(e.fwd, -5); K.falls.push({ body: p.body, t: 0, vel: vec((C.rnd() - .5) * 6, 5, (C.rnd() - .5) * 6), ax: vec(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).normalize() });
  if (e.fight > HELP) return; const h = addHeap(C, p.type, p.body.pos, { wanted: true, wait: .7, quiet: true }); e.goal = h; if (e.mode !== 'stoop') { C.release(e); e.busy = null; go(e, 'hunt'); mode(e, 'fetch'); }
}
// Where a hook is just now, in the world: the same bend the shader makes
function hook(e, o, out) { const a = BEND * e.a.open, y = o[1] - HIP[1], z = o[2] - HIP[2], c = Math.cos(a), s = Math.sin(a); return out.set(o[0], HIP[1] + y * c - z * s, HIP[2] + y * s + z * c).multiplyScalar(e.scale).applyQuaternion(e.quat).add(e.pos); }
// A turning that looks along `dir` with `up` above
function face(q, dir, up) { Z.copy(dir).normalize(); X.crossVectors(up, Z); if (X.lengthSq() < 1e-3) X.set(1, 0, 0).applyQuaternion(q); X.normalize(); Y.crossVectors(Z, X); return q.setFromRotationMatrix(M4.makeBasis(X, Y, Z)); }
const QT = new THREE.Quaternion();
function carry(e, C, dt) {
  e.clap = damp(e.clap, e.busy?.trade === 'plate' ? 1 : 0, 8, dt);
  const P = C.P; let plates = 0, np = 0; for (const p of e.pieces) if (p.trade === 'plate') np++; for (const p of e.pieces) {
    const b = p.body, a = b.a, busy = e.busy === p, o = HOOKS[p.slot], shy = e.mode === 'fight' && e.see; a.clock += dt; a.flash = Math.max(.08, a.flash * Math.exp(-10 * dt)); a.crack = damp(a.crack, clamp(1 - p.hp / p.max) * .95, 8, dt); b.pop = damp(b.pop, 1, 4, dt); p.k = damp(p.k, busy ? p.act : 0, 12, dt); a.charge = p.k; a.spin += dt * (.5 + 4 * p.k); if (p.cd > 0) p.cd -= dt;
    if (p.trade === 'plate') { // it swings the shield round itself to where you are, as fast as it can, which is not very
      const want = Math.atan2(P.pos.x - e.pos.x, P.pos.z - e.pos.z) + (plates++ - (np - 1) / 2) * (.95 - .55 * e.clap); if (p.yaw === null) p.yaw = Math.atan2(b.pos.x - e.pos.x, b.pos.z - e.pos.z); let d = want - p.yaw; d -= Math.round(d / TAU) * TAU; const m = (e.mode === 'fight' ? 50 : 20) * Math.PI / 180 * dt * cruise(C); p.yaw += clamp(d, -m, m); const tilt = clamp((P.pos.y - e.pos.y) / Math.max(8, e.d), -.7, .7); D.set(Math.sin(p.yaw), tilt, Math.cos(p.yaw)).normalize(); hook(e, CHEST, H); H.addScaledVector(D, e.scale * 1.25 + p.R * .42); H.y -= e.a.open * 1.2; face(QT, D, UP); a.open = 0;
    } else {
      hook(e, o, H); const side = p.slot === 0 ? 1 : p.slot === 1 ? -1 : 0; V.set(side, 0, 0).applyQuaternion(e.quat); if (p.slot < 2) { H.addScaledVector(V, p.R * .22); H.y -= p.R * (p.trade === 'hoop' || p.trade === 'mines' ? .42 : .12); } else if (p.slot === 2) H.addScaledVector(e.fwd, -p.R * .28); else H.y += p.R * .34 * (1 - e.a.open * .6);
      if (p.trade === 'lance') { V.copy(e.fwd).applyAxisAngle(UP, side * -.32); V.y += .28; if (shy) V.lerp(e.dir, .75); face(QT, busy && p.act > .02 ? p.aim : V, UP); }
      else if (p.trade === 'hoop') { V.set(side * .35, -1, .15).applyQuaternion(e.quat); if (busy) V.lerp(p.aim, smooth(0, .4, p.act)); face(QT, V, Math.abs(V.y) > .8 * V.length() ? e.fwd : UP); a.open = damp(a.open, busy ? p.act : .08, 9, dt); }
      else if (p.trade === 'mines') { QT.copy(e.quat); }
      else { V.copy(e.fwd).applyAxisAngle(UP, side * -.6); V.y += p.slot === 3 ? .5 : .1; face(QT, V, UP); if (busy) { H.x += (C.rnd() - .5) * .22 * p.act; H.y += (C.rnd() - .5) * .22 * p.act; } a.open = damp(a.open, busy ? .6 : .05, 8, dt); }
    }
    b.quat.slerp(QT, 1 - Math.exp(-(busy ? 9 : 5) * dt)).normalize(); const f = b.pop > .9 ? 1 : 1 - Math.exp(-14 * dt); p.last.copy(b.pos); b.pos.lerp(H, f); if (dt > 0) { N.subVectors(b.pos, p.last).divideScalar(dt); b.vel.lerp(N, .3).clampLength(0, 30); }
    if (p.trade === 'mines') { const g = 13 / 3; p.swv += (-g * Math.sin(p.sw) + (busy ? -26 * (p.act < .7 ? 1 : -2.4) * p.act : 0) - e.vel.dot(e.fwd) * .05) * dt; p.swv *= Math.exp(-.9 * dt); p.sw = clamp(p.sw + p.swv * dt, -.9, .9); a.swx = p.sw; }
    C.art.body(b); if (p.type === 'turncoat') showCoat(C.G, b, 1, WORN); const far = e.d; if (far < 100) C.G.gfx.addLight(b.pos, p.col, 8 + 60 * p.k, 8 + 7 * p.k);
  }
}

const WORN = { arms: .5, wide: .5, bare: false, vel: vec(), tint: AMBER.clone(), dyed: 0, proof: 0, flash: 0, gone: 0 };

// ================================================================ the ragpicker
function raise(e, C) { e.mode = 'dress'; e.mt = 0; e.pieces = []; e.goal = null; e.stoops = 0; e.fight = 0; e.dressT = 0; e.busy = null; e.dur = 2.5; e.met = e.angry = false; e.turnI = 0; e.floor = 99; e.floorT = 0; e.farT = 0; e.hand = 0; e.loop = null; e.swv = 0; e.bent = 0; e.hurtAt = -99; e.soak = 60; e.soakAt = 0; e.cloth = 50; e.clothAt = 0; e.heldT = -1; e.clap = 0; e.stooped = () => stooped(e); e.through = () => through(e); e.ram = vec(); e.limit = C.rags?.limit ?? 4; e.lampAt = vec(); e.wheel = 0; }
// The slow help: after a minute and a half he mends nothing any more, and in the next three quarters of one his clothes wear through
const worn = e => clamp((e.fight - HELP) / 45);
const through = e => { const n = e.pieces.length; return n ? lerp(UNDER[Math.min(4, n)], 1, worn(e)) : 1; }, stooped = e => e.mode === 'stoop' && e.a.open > .35 && e.bent < e.hpMax * BOW;
function hitRag(e, C, { dir, amount }) { // bent it takes double, but no more than a quarter of itself at one stooping: then it has had enough and comes up
  e.met = true; e.angry = true; e.hurtAt = C.time; if (stooped(e)) { const m = dir.y > .55 ? 1 : 2, n = Math.min(amount * m, e.hpMax * BOW - e.bent + 1); e.bent += n; if (e.bent >= e.hpMax * BOW) { e.mt = Math.max(e.mt, e.dur * .72); C.snd('gong-block', e, .7, .7); } return { mul: n / amount }; } const k = through(e); return { mul: soaked(e, C, amount * k, BARE * k, 44, 'soak', 'soakAt') / amount, armour: k < .5 }; }
function hush(e) { e.loop?.stop?.(.4); e.loop = null; }
function undone(e, C) {
  const K = C.rags, G = C.G; hush(e); for (const p of e.pieces.slice()) { dropPiece(e, C, p); K.falls.push({ body: p.body, t: -.15 * p.slot, vel: vec(0, 4, 0).addScaledVector(V.subVectors(p.body.pos, e.pos).normalize(), 7), ax: vec(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).normalize() }); }
  K.e = null; K.done = true; K.due = false; for (const h of K.heaps.slice()) dust(C, h); K.keep = false; if (G.mode === 'night' && G.run) G.run.heaps = []; C.snd('rag-open', e, 1); G.gfx.wave?.(e.pos, e.col, { speed: 40, life: 2.2, strength: G.save.settings.reducedFlash ? .5 : 1.2, wide: 4 });
  K.bell = { body: body('ragpicker-bell', .4, TYPES['ragpicker-bell'].size), vel: vec((C.rnd() - .5) * 9, 5, (C.rnd() - .5) * 9), t: 0, ring: 0 }; K.bell.body.pos.copy(e.pos);
}
function gifts(e, C) { const D0 = C.G.pickups.drop, toss = (k, s) => D0?.(k, e.pos.clone(), vec(C.rnd() - .5, C.rnd() * .7, C.rnd() - .5).multiplyScalar(s)); for (let i = 0; i < 6; i++) toss('shard', 13); toss('light', 8); toss('nova', 8); return false; }
const canDress = (e, C) => e.pieces.length < e.limit && e.fight < HELP;
// The next heap: the nearest, by the way it would have to roll
function choose(e, C) { let b = null, bs = 1e9; for (const h of C.rags.heaps) { if (h.bad > 1) continue; const s = h.pos.distanceTo(e.pos) * (C.G.world.clear(e.pos, h.target.pos, .3) ? 1 : 1.6) + h.bad * 60; if (s < bs) { bs = s; b = h; } } return b; }
function stand(e, C, dt) { const w = C.G.world, legs = LEGS * e.scale; if ((e.floorT -= dt) <= 0) { e.floorT = .15; const h = w.raycast(e.pos, DOWN, 16); e.floor = h < 0 ? 99 : h; } else e.floor += e.vel.y * dt; if (e.floor < legs + 9) e.want.y += clamp((legs - e.floor) * 2.6, -9, 9); }
// Rolls to a heap. True when it is there
function rollTo(e, C, h, sp) { const lift = Math.min(LEGS * e.scale, 4.6); H.copy(h.pos).addScaledVector(UP, lift); if (C.G.world.sd(H.x, H.y, H.z) < 1.2) H.copy(h.pos).addScaledVector(UP, lift * .6); C.go(e, H, sp); const x = e.pos.x - h.pos.x, z = e.pos.z - h.pos.z, y = e.pos.y - h.pos.y; D.copy(e.want); return x * x + z * z < 10 && Math.abs(y) < lift + 3 || e.pos.distanceToSquared(H) < 7; }
const lively = C => { const p = C.G.director.phase; return p === 'chimes' || p === 'gate'; };
function ragMind(e, C, dt) {
  const G = C.G, P = C.P, sp = e.T.speed * cruise(C); if (e.state === 'cover' || e.state === 'notice') go(e, 'hunt'); if (dt > 0) e.mt += dt; if (!lively(C)) { C.kill(e, null, 'self', true); return; } const near = e.d < 60 && e.see;
  if (e.mode === 'fight' && P.alive) e.fight += dt; e.hand = 0; e.open = .06; D.copy(e.vel);
  if (e.mode === 'dress') {
    e.dressT += dt; if (e.goal?.gone || !e.goal) { const was = e.goal; e.goal = canDress(e, C) ? choose(e, C) : null; if (was?.gone && near && was.pos.distanceTo(e.pos) < 26) { mode(e, 'empty'); return; } }
    if (e.sack?.length && e.pieces.length < e.limit && (!e.goal || e.sack.own)) { stoop(e, C, null); return; } if (!e.goal || e.angry && e.pieces.length || e.dressT > (e.pieces.length > 1 ? 42 : 70)) { startFight(e, C); } else if (rollTo(e, C, e.goal, sp)) { stoop(e, C, e.goal); return; } else if (e.mt > 13 + H.copy(e.goal.pos).distanceTo(e.pos) * .04) { e.goal.bad++; e.goal = null; e.mt = 0; }
  } else if (e.mode === 'fetch') { // what was broken off it lies there. Nothing else matters
    if (!e.goal || e.goal.gone) { mode(e, 'empty'); C.snd('rag-hand', e, .8); C.snd('watcher-still', e, .3, .7); return; } if (rollTo(e, C, e.goal, sp * 1.45)) { if (e.goal.age > .15) { stoop(e, C, e.goal); return; } } else if (e.mt > 7) { e.goal.wanted = false; e.goal.bad++; e.goal = null; startFight(e, C); }
  } else if (e.mode === 'stoop') { stooping(e, C, dt); return; }
  else if (e.mode === 'empty') { e.want.set(0, 0, 0); e.hand = 1; e.open = .34; stand(e, C, dt); e.goal = null; if (e.mt > 2) { if (e.angry || e.fight > 0) startFight(e, C); else mode(e, 'dress'); } return; }
  else { fight(e, C, dt, sp); if (e.state !== 'hunt') return; }
  stand(e, C, dt); D.y *= .1; if (D.lengthSq() > .02) C.look(e, D, .9);
}
function startFight(e, C) { mode(e, 'fight'); e.goal = null; go(e, 'hunt'); e.cool = Math.max(e.cool, e.fight > 0 ? .6 : 1.4); }
function stoop(e, C, h) { mode(e, 'stoop'); const first = e.fight <= 0 && !e.angry; e.goal = h; e.had = false; e.bent = 0; e.dur = (first ? 2.5 : 2 + .3 * Math.min(4, e.stoops)) * [1.2, 1, 1][C.diff]; if (!first) e.stoops++; if (e.d < 55 && e.see) teach(C, 'stoop', 'It is bent over', 'Shoot its back.'); C.snd('swing-creak', e, .5, .7); }
function stooping(e, C, dt) {
  const k = clamp(e.mt / e.dur), h = e.goal; e.want.set(0, 0, 0); e.vel.multiplyScalar(Math.exp(-5 * dt)); e.open = smooth(0, .24, k) * smooth(1, .72, k); e.charge = 0; e.hand = smooth(.1, .3, k) * smooth(.62, .45, k); stand(e, C, dt); if (h) { D.subVectors(h.pos, e.pos).setY(0); if (D.lengthSq() > .3) C.look(e, D, .8); }
  if (!e.had && k > .46) { e.had = true; if (h && h.gone) { mode(e, 'empty'); C.snd('rag-hand', e, .8); return; } const type = h ? h.type : e.sack.shift(); handAt(e, A); if (h) loseHeap(C, h); if (e.pieces.length < e.limit) wear(e, C, type, A); }
  if (k >= 1) { e.goal = null; if (e.pieces.length >= e.limit || e.angry || e.fight > 0 || !(choose(e, C) || e.sack?.length)) startFight(e, C); else mode(e, 'dress'); }
}
function handAt(e, out) { return hook(e, PALM, out); }
// Turned half towards you, as a rider on one wheel stands: straight on, a wheel is only a stick
const askew = e => { V.copy(e.dir).cross(UP).normalize(); return D.copy(e.dir).setY(e.dir.y * .15).addScaledVector(V, (e.lat || 1) * .75); };
function fight(e, C, dt, sp) {
  const G = C.G, P = C.P, w = G.world;
  if (e.state === 'wind') { attack(e, C, dt); return; } if (e.state === 'act' && e.rolling > 0) { e.rolling -= dt; e.boostAcc = 3; e.want.copy(e.ram).multiplyScalar(27 * cruise(C)); stand(e, C, dt); C.look(e, e.ram, 2); if (!e.struckYou && e.d < e.r + P.radius + 1.6 && P.alive) { e.struckYou = true; P.hurt(14, e.pos, 'ram'); P.vel.addScaledVector(e.ram, 16); } if (e.rolling <= 0 || e.bump > 5) { e.rolling = 0; e.busy = null; C.rest(e); e.cool = gap(e, C) * 1.3; } return; } if (e.state === 'act') { e.want.multiplyScalar(0); C.look(e, askew(e), 1.2); stand(e, C, dt); if (e.t > .35) { e.busy = null; C.rest(e); e.cool = gap(e, C) * (.9 + .2 * C.rnd()); } return; } if (e.state === 'rest') { e.busy = null; if (e.t > .5) go(e, 'hunt'); }
  // it has lost you: back to dressing. It stands naked: back to dressing
  if (canDress(e, C) && (e.lost > 5 || !e.pieces.length)) { const h = choose(e, C); if (h) { e.angry = false; e.goal = h; mode(e, 'dress'); e.dressT = 0; return; } }
  const polite = C.time - e.hurtAt > 8 && busy(C) /* while a chime is waking it stands off, unless you strike it */, naked = !e.pieces.length || polite; if (!e.see && e.lost > 1 || e.d > (polite ? 70 : 48)) { C.go(e, P.pos, sp * (e.d > 90 ? 1.5 : 1)); e.farT += dt; } else { e.farT = 0; e.turnT -= dt; if (e.turnT <= 0) { e.turnT = 3 + C.rnd() * 3; e.lat = C.rnd() < .5 ? -1 : 1; } V.copy(e.dir).cross(UP).normalize(); const mid = polite ? 46 : naked ? 36 : 24, k = clamp((e.d - mid) / 8, -1, 1); e.want.copy(V).multiplyScalar(e.lat * sp * .42).addScaledVector(e.dir, k * sp * .75); e.want.y *= .5; D.copy(e.dir).multiplyScalar(5).addScaledVector(V, e.lat * 8); /* it rides round you, side on, with the whole wheel to be seen */ }
  if (!naked && e.see && e.d < 72 && e.cool <= 0) { const p = nextPiece(e, C); if (p && C.mayStrike(e, true)) { e.busy = p; p.act = 0; p.aim.copy(e.dir); go(e, 'wind'); C.snd('enemy-charge', e, .7, { lance: 1.35, hoop: .8, mines: .6, swarm: 1.8, plate: .5 }[p.trade]); } }
}
function nextPiece(e, C) { const n = e.pieces.length; for (let i = 1; i <= n; i++) { const j = (e.turnI + i) % n, p = e.pieces[j]; if (p.trade === 'plate' || p.cd > 0 || p.trade === 'swarm' && C.rags.kids.filter(m => m.alive).length >= KIDS) continue; e.turnI = j; return p; } return e.pieces.length && e.pieces.every(p => p.trade === 'plate') ? e.pieces[0] : null; } // with nothing on it but plates it rolls at you behind them
const LONG = { plate: 1.2, lance: 1.1, hoop: .9, mines: 1, swarm: .9 }, SHOT = { speed: 16, damage: 14, size: 1.5, life: 5, kind: 'hoop', homing: 0, grow: 3.4 }, POT = { speed: 20, damage: 14, size: 1.25, life: 11, kind: 'mine', homing: 0 };
function attack(e, C, dt) {
  const G = C.G, P = C.P, p = e.busy; e.want.copy(e.dir).multiplyScalar(-1.2); stand(e, C, dt); C.look(e, askew(e), 1.4); if (!p || !p.target.alive) { C.release(e); e.busy = null; go(e, 'hunt'); return; } if (!e.see && e.lost > .7) { C.rest(e); e.busy = null; return; }
  const L = LONG[p.trade] * C.windK, k = clamp(e.t / L), b = p.body; p.act = Math.max(.03, k); e.charge = k * .8;
  if (p.trade === 'plate') { C.art.glint(b.pos, 3.6, p.col, 1.5 * k, 2, k, .7, b.seed); if (e.n < 3 && e.t > e.n * .4) { e.n++; C.snd('gong-block', e, .5, .7 + .12 * e.n); } if (k < .75) e.ram.copy(e.dir); if (k >= 1) { go(e, 'act'); e.rolling = 1.1; e.struckYou = false; C.snd('tether-yank', e, .9, .6); } return; }
  if (p.trade === 'lance') { // the piece levels itself at you, and a line is drawn. Its last third stands still
    if (k < .7) { C.aim(e, 160, A, .3); V.subVectors(P.pos, b.pos).normalize(); A.subVectors(A, e.dir).add(V).normalize(); p.aim.lerp(A, 1 - Math.exp(-7 * dt)).normalize(); } else if (!e.n) { e.n = 1; C.snd('lock', e, .6, 1.1); } W.copy(b.pos).addScaledVector(p.aim, p.R * .6); const far = C.reach(W, p.aim); H.copy(W).addScaledVector(p.aim, Math.min(far, 120)); LINE.seed = k > .7 ? 1 : .3; C.art.thread(W, H, .07 + .10 * k, HOT, .5 + 1.9 * k, 1, LINE); C.art.glint(W, 2.4 + k, HOT, 1.2 * k, 2, k, .4, b.seed);
    if (k >= 1) { e.aim.copy(p.aim); C.lance(e, W.clone(), H.copy(W).addScaledVector(p.aim, far).clone(), far); e.vel.addScaledVector(e.aim, 17); b.a.flash = .5; e.busy = p; p.act = 0; e.cool = gap(e, C) * (.9 + .2 * C.rnd()); } return; }
  if (p.trade === 'hoop') { C.aim(e, 26, A, 0); V.subVectors(P.pos, b.pos).normalize(); p.aim.lerp(V, .5).lerp(A, .3).normalize(); W.copy(b.pos).addScaledVector(p.aim, p.R * .55); C.art.glint(W, 4.2, p.col, 1.5 * k, 2, k, .5, b.seed); if (k >= 1) { C.shoot(e, W, p.aim, SHOT); C.snd('chorister-sing', e, .8, .9); b.a.flash = .5; p.act = 0; go(e, 'act'); C.G.fx.ring?.(W, p.aim, HOT, 4, .35); } return; }
  if (p.trade === 'mines') { C.art.glint(W.copy(b.pos), 3.4, p.col, 1.3 * k, 2, k, .5, b.seed); if (k >= 1) { for (let i = 0; i < 3; i++) { A.copy(P.pos).addScaledVector(P.vel, .75).addScaledVector(P.fwd, 7).addScaledVector(P.right, (i - 1) * 9).addScaledVector(P.up, i === 1 ? 4 : -1).sub(b.pos); const d = A.length(); A.divideScalar(d || 1); A.y += .12; POT.speed = clamp(d * 1.3, 12, 46); C.shoot(e, b.pos, A.normalize(), POT); } C.snd('enemy-mine', e, .9, .8); p.act = 0; go(e, 'act'); } return; }
  C.art.glint(b.pos, 3, p.col, 1.2 * k, 2, k, .5, b.seed); if (e.n < 3 && e.t > e.n * .28) { e.n++; C.snd('button-rattle', e, .6, 1 + .1 * e.n); }
  if (k >= 1) { const K = C.rags; let n = KIDS - K.kids.filter(m => m.alive).length; for (; n > 0; n--) { const m = C.spawn('mote', V.copy(b.pos).addScaledVector(e.dir, p.R + 1 + n).clone(), { awake: true }); if (m) { m.kid = true; K.kids.push(m); m.cool = 1.4 + C.rnd(); } } K.kids = K.kids.filter(m => m.alive); p.cd = 9; p.act = 0; go(e, 'act'); C.G.fx.burst(b.pos, p.col, 12, 9); }
}
const LINE = { seed: .4 };
function poseRag(e, C, dt) {
  const a = e.a; if (dt <= 0) return; a.flash = Math.max(a.flash, .10); /* a thin edge of light, so that he stands clear of any haze */ D.set(0, 0, 1).applyQuaternion(e.quat); const v = Math.hypot(e.vel.x, e.vel.z) * (e.vel.dot(D) < -1 ? -1 : 1); e.wheel = damp(e.wheel, v, 6, dt); a.spin += dt * (e.wheel / (WHEEL * e.scale) - .5 - a.charge * 1.5); a.charge = Math.max(a.charge, damp(a.charge, e.hand * .5, 8, dt));
  N.subVectors(e.vel, e.lastVel).divideScalar(dt).clampLength(0, 40); e.swv += (-9 * Math.sin(a.swx + BEND * a.open) - N.dot(D) * .25 + Math.sin(a.spin * 2) * Math.abs(e.wheel) * .12) * dt; e.swv *= Math.exp(-1.1 * dt); a.swx = clamp(a.swx + e.swv * dt, -1.9, .9);
  const G = C.G, s = Math.abs(e.wheel); if (s > .4 || e.mode !== 'fight') { if (!e.loop && G.state === 'play') e.loop = G.audio.loop?.('rag-wheel', { pos: e.pos, gain: .01 }); } e.loop?.set?.({ pos: e.pos, gain: clamp(s / 14) * .8, rate: .8 + clamp(s / 20) * .4 });
  if (s > 5 && e.floor < LEGS * e.scale + 1.6 && e.d < 80 && (e.dustT = (e.dustT || 0) - dt) <= 0) { e.dustT = .16; G.fx.dust?.(V.copy(e.pos).addScaledVector(UP, -LEGS * e.scale * .95), UP, 1.1, .8, 1); }
}
function glowRag(e, C, dt, far) {
  if (C.rags) carry(e, C, dt); const G = C.G, a = e.a; hook(e, TIP, H); V.set(0, -.62 * Math.cos(a.swx), -.62 * Math.sin(a.swx)); { const t = BEND * a.open, y = V.y, z = V.z; V.y = y * Math.cos(t) - z * Math.sin(t); V.z = y * Math.sin(t) + z * Math.cos(t); } e.lampAt.copy(V.multiplyScalar(e.scale).applyQuaternion(e.quat)).add(H); const dimK = e.snuffed > C.time ? .12 : 1;
  G.gfx.addLight(e.lampAt, e.col, (30 + 5 * Math.sin(C.time * 9 + e.seed * 7)) * dimK * a.form, 12); if (far < 90) { /* two lamps behind him, from where you look: an edge on him and on all he wears */ D.subVectors(e.pos, G.gfx.camera.position).normalize(); X.crossVectors(D, UP).normalize(); for (const s of [1, -1]) G.gfx.addLight(V.copy(e.pos).addScaledVector(D, 2.6 * e.scale).addScaledVector(X, s * 2.4 * e.scale).addScaledVector(UP, 1.6 * e.scale), e.col, 150 * dimK * a.form, 9 * e.scale / 1.9 + 3); } C.art.glint(e.lampAt, 2.0 * (1 + 1.6 * smooth(26, 100, far)), e.col, 1.7 * dimK * a.form, 0, 0, .5, e.seed); C.art.glint(e.lampAt, .8, LIT, 2.4 * dimK * a.form, 0, 0, .1, e.seed);
  if (a.open > .15) { hook(e, SACK, W); C.art.glint(W, 3.2 + 1.8 * a.open, GOLD, 1.7 * a.open, 0, 0, .8, e.seed); C.art.glint(W, 4.6, GOLD, .8 * a.open, 2, (C.time * .8) % 1, .8, e.seed); G.gfx.addLight(W, GOLD, 90 * a.open, 17); } return false;
}

// ================================================================ how it comes
const busy = C => { for (const c of C.G.director.chimes) if (c.state === 'waking') return true; return false; };
// Out of the ship's sight at H, d metres off. The sight map is coarse, and in a small open hollow it calls every room seen: after three vain looks rock between them is enough, after six the ship's back
const unseen = (C, H, d) => { const G = C.G, w = G.world, P = G.player, k = C.rags.tries; if (d >= 235 || w.sees?.(H, 8) === false) return true; if (k < 3) return false; W.subVectors(H, P.pos).divideScalar(Math.max(d, .1)); const t = w.raycast(P.pos, W, d); return t >= 0 && t < d - 9 || k >= 6 && W.dot(P.fwd) < -.25; };
// By the way furthest from the ship, where the ship cannot see it
function entry(C, near = C.rags.tries < 3 ? 60 : 44, far = 1e9) {
  const G = C.G, w = G.world, P = G.player.pos; w.look?.(G.gfx.camera.position); let best = null, bs = -1; for (const n of G.level.nodeList) { if (n.role === 'warden' || n.role === 'exit' || n.role === 'cache') continue; H.set(n.pos[0], n.pos[1], n.pos[2]); const d = H.distanceTo(P); if (d < near || d > far || d < bs || w.sd(H.x, H.y, H.z) < 3.6 || !unseen(C, H, d)) continue; let r = null; if (C.open) { r = w.route(H, P, C.open); if (!r || r.length < 1) continue; } bs = d; best = n; } C.rags.tries = best ? C.rags.tries : C.rags.tries + 1; return best ? vec(...best.pos) : null;
}
// Heaps carried in from earlier in the night lie about the first rooms, as if they had been swept there
function strew(C, L) { const G = C.G, rooms = G.level.nodeList.filter(n => !['warden', 'exit', 'cache', 'start'].includes(n.role)); if (!rooms.length) return; L.slice(-MOST).forEach((o, i) => { const n = rooms[(i * 3 + 1) % rooms.length], q = G.world.freeSpot(V.set(...n.pos), n.r * .7, 4); addHeap(C, o.type, q, { quiet: true }); }); }
const COVER = { a: vec(), b: vec(), c: vec(), d: vec(), m: vec(), k: .42, seed: .3, fold: .30, sag: 0, wave: .02, col: new THREE.Color(1, .80, .52), stain: 0, gone: 0 };
function cloth(C, dt) { // the stand in the hall, among other covered things. When its time has come the cloth goes up a little, and slides off
  const K = C.rags, S = K.cloth, s = S.s; if (!S.off && C.G.player.pos.distanceTo(S.pos) > 170) return; if (S.off) S.t += dt; const t = S.t, up = smooth(0, .7, t) * 1.5, side = Math.max(0, t - .7), fall = 7.5 * side * side, r = lerp(2.0, 3.0, smooth(.6, 1.4, t)); const low = Math.max(.15, .25 + up - fall), top = Math.max(.5, 9.6 + up * .8 - fall * 1.7);
  s.four.forEach((q, i) => { const a = S.yaw + (i + .5) * TAU / 4; q.set(S.pos.x + Math.cos(a) * r + side * 3 * S.dir.x, S.pos.y + low, S.pos.z + Math.sin(a) * r + side * 3 * S.dir.z); }); s.m.set(S.pos.x + side * 2.2 * S.dir.x, S.pos.y + top, S.pos.z + side * 2.2 * S.dir.z); s.wave = .02 + .10 * smooth(0, .8, t); if (t > 2.4) s.gone = clamp((t - 2.4) / 1.2); if (t > 3.6) { K.cloth = null; return; } sheet(C.G, s);
}
function unveil(C) { const S = C.rags.cloth; if (!S || S.off) return; S.off = true; S.t = 0; C.G.audio.play('drape-cover', { pos: S.pos, gain: 1, rate: .85 }); C.G.audio.play('sheet-stir', { pos: S.pos, gain: .8 }); }
function arrive(C, at) {
  const K = C.rags, G = C.G, e = C.spawn('ragpicker', at, { awake: true }); if (!e) return false; e.pos.copy(at); if (K.cloth?.off) e.a.form = 1; K.due = false; K.e = e; K.n = 3; e.state = 'hunt'; e.t = 0; e.lost = 0; e.limit = K.limit; if (K.own) { e.sack = ['mote', 'cantor'].slice(0, K.limit); e.sack.own = true; }
  G.events.emit('room', { id: '', name: 'The Ragpicker' }); teach(C, 'ragpicker', 'The Ragpicker is here', 'It wears what you broke. Get to the heaps first.'); return true;
}
const captain = {
  load(C, level) {
    const G = C.G, S = level?.spec || {}, due = S.captain === 'ragpicker', N0 = G.mode === 'night' ? S.night : null, K = C.rags = { due, keep: due || !!N0 && N0.steps === 4 && N0.step < 2, limit: S.fathom && S.fathom <= 2 ? 2 : 4, e: null, heaps: [], falls: [], kids: [], bell: null, motes: 0, t: -1, n: 0, wait: 4, calm: 0, at: null, done: false, own: false, cloth: null, tries: 0 };
    if (!C.ragEar) { C.ragEar = true; G.events.on('enemy-dead', ev => fallen(C, ev)); }
    lampOf(C, level); if (!K.keep) return; C.art.ready?.(['ragpicker']); const held = N0 ? G.run.heaps || G.run.carry?.heaps /* a night taken up again at a door */ : null; if (held?.length) { C.art.ready?.([...new Set(held.map(h => h.type))].filter(t => C.art.kinds[t])); strew(C, held); }
    if (due && level.id === 'covered') { const s = freeStand(G, level, 'hall', 3, { lane: 6, tall: 10, solid: false }); if (s) K.cloth = { pos: s.pos.clone(), yaw: s.yaw, dir: vec(Math.sin(s.yaw + 1.3), 0, Math.cos(s.yaw + 1.3)), off: false, t: 0, s: { ...COVER, a: vec(), b: vec(), c: vec(), d: vec(), m: vec() } }; const c = K.cloth?.s; if (c) c.four = [c.a, c.b, c.c, c.d]; }
  },
  clear(C) { const K = C.rags; if (!K) return; const T = C.G.targets; for (const h of K.heaps) { h.target.alive = false; h.gone = true; pull(T, h.target); } if (K.e) { hush(K.e); for (const p of K.e.pieces) { p.target.alive = false; pull(T, p.target); } K.e.pieces.length = 0; } K.e = null; K.heaps.length = K.falls.length = K.kids.length = 0; K.bell = K.cloth = null; sheets(C.G).clear(); },
  update(C, dt) {
    const K = C.rags, G = C.G, D0 = G.director; if (!K) return; if (K.heaps.length) stepHeaps(C, dt); if (K.falls.length) stepFalls(C, dt); if (K.bell) stepBell(C, dt); if (K.cloth) cloth(C, dt); if (K.e && !K.e.alive) K.e = null; sheets(G).flush(); coats(G).flush();
    if (!K.due || dt <= 0 || D0.phase !== 'chimes' && D0.phase !== 'gate') return; const quiet = G.state === 'play' && G.player.alive && !G.arrive.waiting && !busy(C) && !D0.still; K.calm = quiet ? K.calm + dt : 0;
    if (K.t < 0) { // one chime has sung and five heaps lie about: or two have, and it brings something of its own
      let n = 0; for (const c of D0.chimes) if (c.state === 'singing') n++; const ready = n > 0 && K.heaps.length >= WANTED || n > 1; if (!ready || K.calm < 5 || C.list.length > 50 || G.player.invuln > 0 || (K.wait -= dt) > 0) return; K.wait = 2.5; K.at = K.cloth ? K.cloth.pos.clone().addScaledVector(UP, LEGS * 1.9 + .2) : entry(C); if (K.at) { K.t = 0; K.n = 0; K.own = K.heaps.length < WANTED; } return; }
    if (!quiet && K.n < 2) { K.t = -1; K.wait = 5; return; } K.t += dt;
    if (K.n < 2 && K.t > K.n * 1.6) { K.n++; G.audio.play('rag-bell', { gain: .9, rate: K.n === 1 ? 1 : .93 }); G.noise?.make?.('bell', K.at, .5, 60); G.gfx.wave?.(K.at, TYPES.ragpicker.col, { speed: 60, life: 3, strength: G.save.settings.reducedFlash ? .4 : 1, wide: 5 }); if (K.n === 2) unveil(C); }
    if (K.t > (K.cloth?.off ? 2.2 : 3.4)) { if (!K.cloth?.off) { G.world.look?.(G.gfx.camera.position); const far = H.copy(K.at).distanceTo(G.player.pos); if (far < 40 || !unseen(C, H, far)) { const q = entry(C); if (!q) { K.t = -1; K.n = 0; K.wait = 4; return; } K.at = q; } } if (!arrive(C, K.at)) { K.t = -1; K.wait = 4; } }
  }
};
function fallen(C, { enemy: e, score, type }) { const K = C.rags; if (!K?.keep || K.done || !(score > 0) || !e || NOBODY.has(type) || e.kid || e.fixed || C.G.director.atDoors || !lively(C)) return; if (type === 'mote' && ++K.motes % FIFTH) return; addHeap(C, type, e.pos, { wait: .9 }); }
function stepFalls(C, dt) { const L = C.rags.falls, w = C.G.world; for (let i = L.length - 1; i >= 0; i--) { const f = L[i], b = f.body; f.t += dt; if (f.t > 0) { f.vel.y -= 17 * dt; b.pos.addScaledVector(f.vel, dt); if (w.collide(b.pos, .8, N) > 0) { const into = f.vel.dot(N); if (into < 0) f.vel.addScaledVector(N, -into * 1.4); f.t = Math.max(f.t, .5); } b.quat.premultiply(Q.setFromAxisAngle(f.ax, 4 * dt)); b.a.crack = 1; b.a.dim = clamp(f.t); b.a.apart = clamp((f.t - .45) / .8); b.vel.copy(f.vel); } b.a.clock += dt; if (b.a.apart >= 1) { L.splice(i, 1); continue; } C.art.body(b); } }
function stepBell(C, dt) { const B0 = C.rags.bell, b = B0.body, w = C.G.world; B0.t += dt; B0.vel.y -= 16 * dt; b.pos.addScaledVector(B0.vel, dt); if (w.collide(b.pos, .5, N) > 0) { const into = B0.vel.dot(N); if (into < 0) { B0.vel.addScaledVector(N, -into * 1.35); if (into < -2.5 && B0.ring < 4) { B0.ring++; C.G.audio.play('rag-bell', { pos: b.pos, gain: .5 / B0.ring, rate: 1.1 + .08 * B0.ring }); } } B0.vel.multiplyScalar(Math.exp(-.5 * dt)); } V.crossVectors(UP, B0.vel); const s = V.length(); if (s > .2) b.quat.premultiply(Q.setFromAxisAngle(V.divideScalar(s), s / .5 * dt * .6)); b.a.dim = clamp((B0.t - 4) / 1.5); b.pop = 1 - .9 * clamp((B0.t - 5) / 1); if (B0.t > 6) { C.rags.bell = null; return; } C.art.body(b); }
export const MINDS = { ragpicker: ragMind };
export const systems = [captain];

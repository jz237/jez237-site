// Everything that flashes, burns, sparks, splashes or drifts. Other modules ask for an effect; this file mixes it from the pools in
// particles.js (graphics-card particles), fireball.js (raymarched blasts), lines.js (beams, lightning, ribbons, sprites), chunks.js (rock, glass) and motes.js (the air).
import * as THREE from '../../vendor/three.module.min.js';
import { LOOK } from '../world/deep/index.js';
import { Particles, bakeNoise, KIND } from './particles.js'; import { fireballPool } from './fireball.js'; import { boltPool, spritePool, Ribbons, SPRITE } from './lines.js'; import { rockChunks, glassChunks } from './chunks.js'; import { Motes, AIR } from './motes.js';
const rnd = Math.random, V = new THREE.Vector3(), V2 = new THREE.Vector3(), V3 = new THREE.Vector3(), N = new THREE.Vector3(), N2 = new THREE.Vector3(), D = new THREE.Vector3(), DR = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), C = new THREE.Color(), C2 = new THREE.Color(), NONE = {};
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export function createFx(G) {
  const gfx = G.gfx, noise = bakeNoise(gfx.renderer, 64);
  const wells = { uWell: { value: Array.from({ length: 3 }, () => new THREE.Vector4()) }, uWellAx: { value: Array.from({ length: 3 }, () => new THREE.Vector4(0, 1, 0, 0)) } };
  const parts = new Particles(gfx, noise, wells), balls = fireballPool(gfx, noise), bolts = boltPool(gfx, noise), sprites = spritePool(gfx, noise), ribbons = new Ribbons(gfx, noise), motes = new Motes(gfx, noise, wells);
  const rocks = rockChunks(gfx, 160, (p, n, size, v) => { if (size > .3 && rnd() < .5) dust(p, n, size * 1.6, .7, 1); }), glass = glassChunks(gfx, 220);
  const pools = [balls, bolts, sprites], warmers = [balls, bolts, sprites, ribbons, rocks, glass, parts];
  let level = null, liquid = null, wasUnder = false; const rockCol = new THREE.Color(.3, .3, .3);
  // ---- helpers ----
  const rgb = (c, o = C) => c == null ? null : c.isColor || c.r !== undefined ? o.setRGB(c.r, c.g, c.b) : Array.isArray(c) ? o.setRGB(c[0], c[1], c[2]) : o.set(c);
  // Colours arrive as plain 0..1 hues; brings one up to the wanted peak brightness unless the caller already made it bright
  const lift = (c, peak) => { const m = Math.max(c.r, c.g, c.b, 1e-4); return m > 2 ? c : c.multiplyScalar(peak / Math.max(m, .2)); };
  const density = () => gfx.q.particles <= 64 ? .45 : gfx.q.particles <= 128 ? .75 : gfx.q.particles <= 192 ? 1 : 1.35;
  const count = n => { n *= density(); return Math.floor(n) + (rnd() < n % 1 ? 1 : 0); };
  const wet = p => !!liquid && liquid.kind === 'water' && p.y < liquid.y;
  const ball = (o, r = 1) => { do o.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); while (o.lengthSq() > 1 || o.lengthSq() < .001); return o.multiplyScalar(r); };
  const frame = n => { X.crossVectors(Math.abs(n.y) < .95 ? UP : V3.set(1, 0, 0), n).normalize(); Y.crossVectors(n, X); };
  // A direction inside a cone round n (frame(n) first). spread 0 = a line, 1 = a half sphere
  const cone = (n, spread, o) => { const a = rnd() * 6.283, z = 1 - rnd() * spread * (spread > 1 ? 1 : .98), s = Math.sqrt(Math.max(0, 1 - z * z)); return o.copy(n).multiplyScalar(z).addScaledVector(X, Math.cos(a) * s).addScaledVector(Y, Math.sin(a) * s); };
  const calm = () => !!G.save.settings.reducedFlash; // the player asked for gentler flashes
  const now = () => gfx.time, near = (p, d) => p.distanceToSquared(gfx.camera.position) < d * d;
  const sprite = (kind, p, size, c, life, extra = 0, n = null) => { const t = now(), i = sprites.take(t, t + life), d = sprites.data; d[i] = p.x; d[i + 1] = p.y; d[i + 2] = p.z; d[i + 3] = size; d[i + 4] = c.r; d[i + 5] = c.g; d[i + 6] = c.b; d[i + 7] = kind; d[i + 8] = t; d[i + 9] = life; d[i + 10] = rnd(); d[i + 11] = extra; d[i + 12] = n ? n.x : 0; d[i + 13] = n ? n.y : 0; d[i + 14] = n ? n.z : 0; return i; };
  const fireball = (x, y, z, radius, c, heat, soot, life, delay = 0) => { const t = now() + delay, i = balls.take(now(), t + life * 3.4), d = balls.data; d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = radius; d[i + 4] = c.r; d[i + 5] = c.g; d[i + 6] = c.b; d[i + 7] = heat; d[i + 8] = t; d[i + 9] = life; d[i + 10] = rnd(); d[i + 11] = soot; };
  // ---- fading lights ----
  const L = Array.from({ length: 48 }, () => ({ p: new THREE.Vector3(), c: new THREE.Color(), i: 0, r: 0, t: 1, life: 1, shadow: false, on: false }));
  function flash(pos, color, intensity = 160, radius = 18, life = .25, shadow = false) { let b = null, w = 1e9; for (const l of L) { if (!l.on) { b = l; break; } const k = l.i * (1 - l.t); if (k < w) { w = k; b = l; } } b.on = true; b.p.copy(pos); rgb(color, b.c); const m = Math.max(b.c.r, b.c.g, b.c.b, 1e-4); b.c.multiplyScalar(1 / m); b.i = (intensity > 600 ? 600 + (intensity - 600) * .35 : intensity) * (calm() ? .45 : 1); b.r = Math.min(radius, 95); b.t = 0; b.life = Math.max(.02, life); b.shadow = shadow; }
  // ---- particle recipes ----
  function sparks(pos, dir, n = 12, o = NONE) {
    if (!near(pos, 190)) return; rgb(o.color ?? [1, .56, .2], C2); lift(C2, 30); const sp = o.speed ?? 18, life = o.life ?? .7, size = o.size ?? .05, spread = o.spread ?? .5, k = KIND[o.kind] ?? 0, omni = !dir || dir.lengthSq() < 1e-6; if (!omni) { N.copy(dir).normalize(); frame(N); } n = count(n);
    for (let i = 0; i < n; i++) { if (omni) ball(D).normalize(); else cone(N, spread, D); const v = sp * (.25 + rnd() * rnd() * 1.1), f = .55 + rnd() * .75; parts.emit(k, pos.x, pos.y, pos.z, D.x * v, D.y * v, D.z * v, C2.r * f, C2.g * f, C2.b * f, life * (.35 + rnd() * .95), size * (.6 + rnd() * .8), o.grav ?? 1); }
  }
  function burst(pos, color, n = 24, speed = 9, o = NONE) {
    if (!near(pos, 190)) return; rgb(color ?? [1, .7, .3], C2); lift(C2, 7); n = count(n); const life = o.life ?? 1.1, size = Math.min(.15, o.size ?? .06), only = KIND[o.kind];
    for (let i = 0; i < n; i++) { ball(D); const k = only ?? (i % 3 ? 1 : 3), v = speed * (.5 + .8 * rnd()); parts.emit(k, pos.x + D.x * (o.radius ?? .3), pos.y + D.y * (o.radius ?? .3), pos.z + D.z * (o.radius ?? .3), D.x * v, D.y * v, D.z * v, C2.r, C2.g, C2.b, life * (.5 + rnd()), size * (.6 + .8 * rnd()), o.grav ?? 1); }
  }
  function bubbles(pos, n = 10, spread = .6, size = .08, speed = 2) { n = count(n); const P = level?.palette.glow2 || [.5, 1, .9]; for (let i = 0; i < n; i++) { ball(D); const s = size * (.4 + 1.5 * rnd() * rnd()); parts.emit(4, pos.x + D.x * spread, pos.y + D.y * spread, pos.z + D.z * spread, D.x * speed, D.y * speed + rnd() * 1.5, D.z * speed, P[0] * .5, P[1] * .5, P[2] * .5, 1.4 + rnd() * 3.4, s, .6 + s * 3); } }
  function smoke(pos, vel, size = 1.4, life = 2, color) { if (wet(pos)) return bubbles(pos, 3 + size * 2, size * .5, .05 + size * .03, 1.2); if (!near(pos, 170)) return; rgb(color ?? [.16, .15, .15], C2); ball(D, size * .25); parts.emit(2, pos.x + D.x, pos.y + D.y, pos.z + D.z, (vel?.x || 0) + D.x, (vel?.y || 0) + D.y, (vel?.z || 0) + D.z, C2.r, C2.g, C2.b, life * (.8 + .4 * rnd()), size * (.8 + .4 * rnd())); }
  function dust(pos, n, size, amount = 1, times = 2, c = rockCol) { if (wet(pos)) return bubbles(pos, times * 3, size * .4, .05, 1); for (let i = 0; i < times; i++) { ball(D, .5).add(n); const v = 2 + size * 1.5; parts.emit(7, pos.x + n.x * size * .25, pos.y + n.y * size * .25, pos.z + n.z * size * .25, D.x * v, D.y * v, D.z * v, c.r * amount, c.g * amount, c.b * amount, .9 + rnd() * 1.1 + size * .15, size * (.7 + .6 * rnd())); } }
  function debris(pos, n = 8, speed = 12, color = null, dir = null) {
    if (!near(pos, 150)) return; const c = rgb(color ?? [1, .34, .07], C2), m = Math.max(c.r, c.g, c.b, 1e-4), t = now(); n = count(n); if (color === false) c.setRGB(0, 0, 0); else c.multiplyScalar(1 / m); if (dir) frame(DR.copy(dir).normalize());
    for (let i = 0; i < n; i++) { if (dir) cone(DR, .85, D); else ball(D).normalize(); const v = speed * (.35 + .9 * rnd()), s = .14 + rnd() * rnd() * .62 + Math.min(.35, speed * .008) * rnd(); rocks.add(pos.x + D.x * .4, pos.y + D.y * .4, pos.z + D.z * .4, D.x * v, D.y * v + speed * .12, D.z * v, s, 3.5 + rnd() * 4, c.r, c.g, c.b, t - rnd() * .5); }
  }
  function shards(pos, n = 12, color = [.7, .85, 1], speed = 12, dir = null) {
    if (!near(pos, 130)) return; const c = rgb(color, C2), m = Math.max(c.r, c.g, c.b, 1e-4), t = now(); c.multiplyScalar(1 / m); n = count(n); if (dir) frame(DR.copy(dir).normalize());
    for (let i = 0; i < n; i++) { if (dir) cone(DR, .9, D); else ball(D).normalize(); const v = speed * (.3 + rnd()); glass.add(pos.x + D.x * .3, pos.y + D.y * .3, pos.z + D.z * .3, D.x * v, D.y * v + 1.5, D.z * v, .20 + rnd() * rnd() * .8 + Math.min(.3, speed * .008), 1.8 + rnd() * 2.6, c.r, c.g, c.b, t); }
  }
  function ring(pos, normal, color, size = 6, life = .5) { rgb(color ?? [1, .8, .5], C2); lift(C2, 6); sprite(1, pos, size, C2, life, 0, normal ? N2.copy(normal).normalize() : null); }
  function splash(pos, power = .5, melt = liquid?.kind === 'melt') {
    if (!liquid) return; V.set(pos.x, liquid.y + .06, pos.z); C.setRGB(...(melt ? [9, 2.6, .4] : liquid.glow)); const big = .6 + power * 3.4; sprite(3, V, big * 2.6, melt ? C.multiplyScalar(.8) : C, 1.1 + power, 0, UP); if (melt) flash(V, [1, .35, .06], 60 + 200 * power, 8 + 12 * power, .4);
    const n = count(14 + 80 * power); for (let i = 0; i < n; i++) { const a = rnd() * 6.283, u = .15 + rnd() * .5, v = (3 + 11 * power) * (.4 + .8 * rnd()); parts.emit(melt ? 0 : 5, pos.x + Math.cos(a) * big * .25, liquid.y + .15, pos.z + Math.sin(a) * big * .25, Math.cos(a) * v * u, v, Math.sin(a) * v * u, melt ? 14 : .5, melt ? 4 : .8, melt ? .6 : .85, .8 + rnd() * 1.1, .016 + .04 * rnd() * rnd() * (1 + power)); }
    C.setRGB(.75, .85, .88); if (!melt) for (let i = 0; i < 1 + power * 4; i++) { ball(D, big * .4); parts.emit(7, pos.x + D.x, liquid.y + .5, pos.z + D.z, D.x, 2 + power * 5 * rnd(), D.z, .7, .82, .85, .8 + rnd(), big * .55); }
  }
  // ---- what a shot does to a surface ----
  function impact(pos, normal, kind = 'rock', power = .4) {
    if (!near(pos, 200)) return; const p = clamp(power, .05, 1.5), n = V.copy(normal).normalize(), at = X.copy(pos).addScaledVector(n, .12); const px = at.x, py = at.y, pz = at.z; V2.set(px, py, pz); const under = wet(V2), glow = level?.palette;
    if (kind === 'liquid') { V3.set(px, py, pz); splash(V3, p); return; }
    if (kind === 'glass') { sprite(0, V2, .9 + 2.6 * p, C.setRGB(7, 9, 13), .14 + .08 * p); flash(V2, [.65, .82, 1], 40 + 150 * p, 8 + 9 * p, .16); shards(V2, 6 + 16 * p, [.72, .86, 1], 6 + 9 * p, n); sparks(V2, n, 7 + 16 * p, { kind: 'glint', color: [.7, .88, 1], speed: 7 + 9 * p, spread: .9, life: .9, size: .035 }); ring(V2, n, [.6, .8, 1], .8 + 2.2 * p, .28); return; }
    if (kind === 'metal') { sprite(0, V2, .8 + 2.2 * p, C.setRGB(15, 11, 6), .11 + .06 * p); flash(V2, [1, .78, .45], 50 + 170 * p, 8 + 9 * p, .14); sparks(V2, n, 12 + 34 * p, { color: [1, .74, .38], speed: 16 + 24 * p, spread: .75, life: .6, size: .05 }); if (p > .5) ring(V2, n, [1, .8, .5], 1 + 1.8 * p, .22); return; }
    if (kind === 'flesh') { rgb(glow?.glow2 ?? [.4, 1, .7], C2); const r = C2.r, g = C2.g, b = C2.b; flash(V2, C2, 30 + 90 * p, 7 + 7 * p, .22); frame(n); for (let i = count(9 + 26 * p); i > 0; i--) { cone(n, .95, D); const v = (3 + 9 * p) * (.3 + rnd()); parts.emit(i % 2 ? 1 : 5, px, py, pz, D.x * v, D.y * v, D.z * v, r * 5, g * 5, b * 5, .5 + rnd() * .9, .05 + .06 * rnd()); } C.setRGB(.2 + r * .5, .2 + g * .5, .2 + b * .5); dust(V2, n, .7 + 1.2 * p, 1, 2, C); return; }
    // rock
    sprite(5, V2.addScaledVector(n, .02), .6 + 1.5 * p, C.setRGB(11, 4.2, 1), 2.2 + 1.6 * p, 0, n); V2.set(px, py, pz); sprite(2, V2, .8 + 1.8 * p, C.setRGB(8, 4.2, 1.6), .1 + .05 * p); flash(V2, [1, .55, .22], 24 + 130 * p, 7 + 9 * p, .16); if (under) { bubbles(V2, 5 + 12 * p, .4 + p, .05, 3); sparks(V2, n, 4 + 8 * p, { speed: 9, spread: .8, life: .3 }); return; }
    sparks(V2, n, 7 + 26 * p, { color: [1, .52, .17], speed: 11 + 20 * p, spread: .8, life: .8, size: .048 }); dust(V2, n, .8 + 1.9 * p, .9, p > .3 ? 3 : 1); if (p > .25) debris(V2, 1 + 4 * p, 6 + 9 * p, null, n);
  }
  // ---- burning bits that arc out and leave a ribbon behind ----
  const comets = Array.from({ length: 28 }, () => ({ on: false, p: new THREE.Vector3(), v: new THREE.Vector3(), t: 0, life: 1, h: null, r: 1, g: 1, b: 1 }));
  function comet(pos, vel, c, width, life) { const k = comets.find(q => !q.on); if (!k) return; const h = ribbons.open(c.r, c.g, c.b, width, 3.5 + vel.length() * .22, .5); if (!h) return; k.on = true; k.p.copy(pos); k.v.copy(vel); k.t = 0; k.life = life; k.h = h; k.r = c.r; k.g = c.g; k.b = c.b; }
  // ---- the big one ----
  function explode(pos, o = NONE) {
    const s = clamp(o.size ?? 6, .8, 40), R = s * .6, P = V.copy(pos).clone(), W = G.world, d = W.field ? W.sd(P.x, P.y, P.z) : 99, n = new THREE.Vector3(0, 1, 0); if (d < R * 1.4) W.normal(P, n); if (d < R * .4) P.addScaledVector(n, Math.min(R * .4 - d, R * .5));
    const col = (rgb(o.color ?? [1, .42, .10], new THREE.Color())), m = Math.max(col.r, col.g, col.b, 1e-4); col.multiplyScalar(1 / m); const heat = clamp(o.heat ?? (col.r >= col.b ? 1 : .1), 0, 1), cold = 1 - heat, under = wet(P), soot = clamp((o.smoke === true ? 1 : o.smoke === false ? 0 : o.smoke ?? heat) * (under ? .3 : 1), 0, 1.5), far = !near(P, 170), white = C2.copy(col).lerp(C.setRGB(1, 1, 1), .55).clone(), grazing = d < R * 1.1;
    // light: a white crack, then the slower glow of the fire
    const li = o.light === false ? 0 : o.light > 10 ? o.light : (o.light === true ? 1 : o.light ?? 1) * 64 * Math.pow(s, .74); /* above 10 it is an intensity, below a multiplier */ if (li) { flash(P, white, li * 2, 12 + s * 2.8, .10 + s * .004, s >= 9); flash(P, col, li * (heat > .5 ? 1 : .8), Math.min(90, 14 + s * 3), .55 + s * .035 + heat * .2, s >= 9); }
    if (o.shock !== false && s >= 2.5) gfx.shock(P, s * 3, (.016 + .0016 * s) * (typeof o.shock === 'number' ? o.shock : 1), .38 + s * .016);
    sprite(0, P, R * (heat > .5 ? 2.2 : 2.8) + 1, C.copy(col).lerp(white, heat > .5 ? .9 : .55).multiplyScalar((heat > .5 ? 14 : 9) * (calm() ? .3 : 1)), .10 + s * .004); if (s >= 3 && (grazing || heat < .5)) { C.copy(col).lerp(white, .15).multiplyScalar(heat > .5 ? 4 : 2.2); sprite(1, grazing ? V2.copy(P).addScaledVector(n, -Math.max(0, Math.min(d, R) - .6)) : P, s * (heat > .5 ? 1.25 : 1.5), C, .34 + s * .018, heat > .5 ? 1 : 0, grazing ? n : null); }
    // fire: one main body, and for the big ones a few late blooms that break up its outline
    const T = (.42 + s * .030) * (under ? .7 : 1); fireball(P.x, P.y, P.z, R, col, heat, soot, T); if (s >= 7 && !far && gfx.q.particles > 64) for (let i = 0, k = s > 15 ? 3 : 2; i < k; i++) { ball(D).normalize().addScaledVector(n, grazing ? .8 : 0).multiplyScalar(R * (.55 + .3 * rnd())); if (W.field && W.sd(P.x + D.x, P.y + D.y, P.z + D.z) < 1) continue; fireball(P.x + D.x, P.y + D.y, P.z + D.z, R * (.36 + .22 * rnd()), col, heat, soot, T * (.7 + .3 * rnd()), .05 + .07 * i + rnd() * .05); }
    parts.push(P, s * 1.5, 6 + s * 1.1); motes.shove(P, s * 1.15);
    if (!far) {
      const sp = 9 + s * 2.1, dir = grazing ? n : null;
      if (under) { bubbles(P, 26 + s * 7, R * .7, .06 + s * .010, 4 + s * .5); if (liquid.y - P.y < s * 1.6) { V2.set(P.x, liquid.y, P.z); splash(V2, clamp(s / 14, .3, 1.4)); } }
      if (heat > .3) {
        sparks(P, dir, (14 + s * 6) * heat, { color: C.copy(col).lerp(white, .25), speed: sp * 1.25, spread: 1.1, life: .75 + s * .03, size: .045 + s * .0016 }); C2.copy(col).multiplyScalar(9 + s * .15);
        for (let i = count((6 + s * 3.4) * heat); i > 0; i--) { ball(D); const v = sp * .55, f = .5 + rnd(); parts.emit(1, P.x + D.x * R * .5, P.y + D.y * R * .5, P.z + D.z * R * .5, D.x * v, D.y * v + 2, D.z * v, C2.r * f, C2.g * f, C2.b * f, 1.3 + rnd() * 2.6 + s * .04, .045 + rnd() * .05 + s * .0015); }
        if (s >= 4 && !under) for (let i = Math.min(8, count(1.5 + s * .38)); i > 0; i--) { ball(D).normalize(); if (grazing) D.addScaledVector(n, .9).normalize(); C.copy(col).multiplyScalar(1.7); comet(P, V3.copy(D).multiplyScalar(sp * (.75 + .6 * rnd())), C, .10 + s * .010, .7 + rnd() * .7 + s * .02); }
      }
      if (cold > .3) {
        shards(P, (o.shards ?? 9 + s * 3) * cold, C.copy(col).lerp(white, .5).clone(), sp * .85, dir); C2.copy(col).lerp(white, .15).multiplyScalar(6);
        for (let i = count((16 + s * 6) * cold); i > 0; i--) { ball(D); const v = sp * 1.1; parts.emit(3, P.x + D.x * R * .3, P.y + D.y * R * .3, P.z + D.z * R * .3, D.x * v, D.y * v, D.z * v, C2.r, C2.g, C2.b, .7 + rnd() * 1.7 + s * .03, .022 + rnd() * rnd() * .06 + s * .0012); }
        sparks(P, dir, (8 + s * 3) * cold, { color: white, speed: sp * 1.7, spread: 1.1, life: .4, size: .03 + s * .001 }); if (s >= 2.5) for (let i = Math.min(5, 2 + Math.round(s * .2)); i > 0; i--) { ball(D).normalize().multiplyScalar(R * (1.2 + rnd() * .9)); V2.copy(P).add(D); arc(P, V2, col, .05 + s * .006, .14 + rnd() * .16, false); }
      }
      const db = o.debris === false ? 0 : typeof o.debris === 'number' ? o.debris : o.debris || s >= 3.5 && heat > .5 && d < R * 2.4 ? 2 + s * .9 : 0; if (db) debris(P, db, sp * .85, heat > .5 ? col : false, dir);
      if (soot > .15 && !under) { const k = Math.min(16, count(2 + s * .62 * soot)); for (let i = 0; i < k; i++) { ball(D); const v = 1.5 + s * .28, g = .10 + rnd() * .07; parts.emit(2, P.x + D.x * R * .7, P.y + D.y * R * .7, P.z + D.z * R * .7, D.x * v, D.y * v + .8, D.z * v, g * 1.1 + rockCol.r * .10, g + rockCol.g * .10, g * .95 + rockCol.b * .10, 2 + rnd() * 1.8 + s * .10, R * (.55 + .45 * rnd())); } }
      if (grazing && !under) dust(V2.copy(P).addScaledVector(n, -d * .6), n, R * (heat > .5 ? .9 : .5), .9, (heat > .5 ? 2 : 1) + Math.round(s * .25 * heat));
    }
    if (o.carve) W.carve(pos, clamp(typeof o.carve === 'number' ? o.carve : s * .42, 1.5, 12), { heat });
    if (o.shake !== false && G.state === 'play' && G.player.alive) { const k = 1 - P.distanceTo(G.player.pos) / (s * 4 + 6); if (k > 0) G.player.shake(k * k * clamp(s / 14, .08, .85)); }
  }
  // ---- lines ----
  function bolt(a, b, k, c, width, life, u0, len) { const t = now(), i = bolts.take(t, t + life), d = bolts.data; d[i] = a.x; d[i + 1] = a.y; d[i + 2] = a.z; d[i + 3] = width; d[i + 4] = b.x; d[i + 5] = b.y; d[i + 6] = b.z; d[i + 7] = k; d[i + 8] = c.r; d[i + 9] = c.g; d[i + 10] = c.b; d[i + 12] = t; d[i + 13] = life; d[i + 14] = u0; d[i + 15] = len; return i + 11; }
  function line(a, b, c, life, power) { const l = a.distanceTo(b), k = Math.min(5, 1 + Math.floor(l / 14)); for (let i = 0; i < k; i++) { V3.lerpVectors(a, b, (i + .5) / k); if (life < .08) gfx.addLight(V3, C2.copy(c).multiplyScalar(1 / Math.max(c.r, c.g, c.b, 1e-4)), power, 15); else flash(V3, c, power, 15, life); } }
  function beam(a, b, color, width = .3, life = .2) { const c = rgb(color ?? [1, .8, .5], C); bolts.data[bolt(a, b, 0, c, width, Math.max(life, .025), 0, 0)] = rnd(); line(a, b, c, life, 50 + 160 * Math.min(1, width)); }
  function arc(a, b, color, width = .14, life = .22, light = true) {
    const c = rgb(color ?? [.6, .75, 1], C), seed = rnd(), l = a.distanceTo(b); life = Math.max(life, .03); bolts.data[bolt(a, b, 1, c, width, life, 0, 0)] = seed; const k = Math.min(5, count(1 + l * .14)); for (let i = 0; i < k; i++) bolts.data[bolt(a, b, 2, c, width, life * (.6 + .4 * rnd()), .12 + .76 * rnd(), .10 + .20 * rnd())] = seed; if (light) line(a, b, c, life, 70);
  }
  function trail(color, width = .3, length = 14, fade = .45) { const c = lift(rgb(color ?? [1, .7, .3], C), 3.2), h = ribbons.open(c.r, c.g, c.b, width, Math.max(1, length), fade); return { push(p) { ribbons.push(h, p.x, p.y, p.z); }, end() { ribbons.end(h); } }; }
  function muzzle(pos, dir, color, size = .8) { const c = rgb(color ?? [1, .8, .5], C); lift(c, 10); sprite(0, pos, size * 1.5, c, .07); sprite(2, pos, size, c, .06); flash(pos, c, 90 * size, 12, .07); sparks(pos, dir, 3 + size * 3, { color: C.clone(), speed: 22, spread: .18, life: .18, size: .03 }); }
  // ---- gravity well: a disc of falling light round a point. Call once; the handle moves or ends it. Pair with gfx.lens(pos, radius) every frame ----
  const swirls = [];
  function swirl(pos, radius = 3, life = 3, o = NONE) {
    let w = swirls.find(q => q.p.distanceTo(pos) < radius * .8 && q.t < q.life - .2); if (w) { w.p.copy(pos); w.r = radius; w.life = Math.max(w.life, w.t + life); w.sync(); return w; } if (swirls.length >= 3) { swirls[0].t = swirls[0].life; retire(0); }
    const c = rgb(o.color ?? [1, .58, .22], new THREE.Color()); c.multiplyScalar(1 / Math.max(c.r, c.g, c.b, 1e-4)); const ax = o.axis ? new THREE.Vector3().copy(o.axis).normalize() : new THREE.Vector3(.35, .9, .25).normalize();
    w = { p: new THREE.Vector3().copy(pos), r: radius, t: 0, life, c, ax, i: sprite(4, pos, radius * 3.4, c, life, 0, ax), acc: 0, set(p, r) { this.p.copy(p); if (r) this.r = r; }, end() { this.life = Math.min(this.life, this.t + .25); this.sync(); }, sync() { sprites.data[this.i + 9] = this.life; sprites.end[this.i / sprites.stride] = sprites.data[this.i + 8] + this.life; sprites.buf.needsUpdate = true; } }; swirls.push(w); return w;
  }
  function retire(i) { const w = swirls[i]; w.end(); swirls.splice(i, 1); }
  function updateSwirls(dt) {
    for (let i = swirls.length - 1; i >= 0; i--) { const w = swirls[i]; w.t += dt; if (w.t >= w.life) swirls.splice(i, 1); }
    for (let i = 0; i < 3; i++) { const w = swirls[i], a = wells.uWell.value[i], b = wells.uWellAx.value[i]; if (!w) { a.w = 0; b.w = 0; continue; } const k = Math.min(1, w.t * 4, (w.life - w.t) * 5); a.set(w.p.x, w.p.y, w.p.z, w.r); b.set(w.ax.x, w.ax.y, w.ax.z, k);
      const d = sprites.data; d[w.i] = w.p.x; d[w.i + 1] = w.p.y; d[w.i + 2] = w.p.z; d[w.i + 3] = w.r * 3.4; sprites.buf.needsUpdate = true; gfx.addLight(V.copy(w.p).addScaledVector(w.ax, w.r * 1.3), w.c, 11 * w.r * k, 9 + w.r * 6); gfx.addLight(V.copy(w.p).addScaledVector(w.ax, -w.r * 1.3), w.c, 11 * w.r * k, 9 + w.r * 6);
      if (w.t < w.life - .5) { w.acc += dt * 620 * density(); X.crossVectors(Math.abs(w.ax.y) < .95 ? UP : V3.set(1, 0, 0), w.ax).normalize(); Y.crossVectors(w.ax, X); while (w.acc > 1) { w.acc--; const an = rnd() * 6.283, r = w.r * (1.8 + 4.2 * Math.sqrt(rnd())), cx = Math.cos(an), sy = Math.sin(an), h = (rnd() - .5) * w.r * (rnd() < .3 ? 3 : .5), v = w.r * 4 / Math.sqrt(r / w.r), hot = (3 + 18 * rnd() * rnd()) * Math.min(1, 2.4 * w.r / r); D.copy(X).multiplyScalar(cx).addScaledVector(Y, sy); V2.copy(Y).multiplyScalar(cx).addScaledVector(X, -sy); parts.emit(6, w.p.x + D.x * r + w.ax.x * h, w.p.y + D.y * r + w.ax.y * h, w.p.z + D.z * r + w.ax.z * h, V2.x * v, V2.y * v, V2.z * v, w.c.r * hot, w.c.g * hot, w.c.b * hot, .9 + rnd() * 1.5, .016 + .022 * rnd() * rnd()); } }
    }
  }
  // ---- the frame ----

  gfx.preRender.push(dt => { parts.draw(); motes.draw(dt); bolts.mesh.material.uniforms.uPx.value = ribbons.mesh.material.uniforms.uPx.value = parts.S.uPx.value; });
  const dropAt = new THREE.Vector3(), drop = (x, y, z, size) => splash(dropAt.set(x, y, z), Math.min(.5, size * .5));
  function ambient(o = NONE) { const base = AIR[o.level] || AIR[level?.id] || LOOK[level?.sculpt]?.motes || AIR.geode; motes.set({ ...base, ...o }); motes.mesh.visible = o.off !== true; }
  return {
    impact, explode, sparks, burst, smoke, debris, shards, flash, beam, arc, ring, trail, ambient, swirl, muzzle, splash, bubbles, dust: (p, n, size = 1.5, times = 2, c) => dust(p, n, size, 1, times, c ? rgb(c, new THREE.Color()) : rockCol), particles: parts, motes,
    load(l) {
      level = l; liquid = l.liquid; const P = l.palette, u = rocks.mesh.material.uniforms, a = P.rockA, b = P.rockB; u.uRock.value.setRGB((a[0] + b[0]) * .5, (a[1] + b[1]) * .5, (a[2] + b[2]) * .5); u.uCutC.value.setRGB(...P.cut); rockCol.setRGB(.12 + b[0] * .9, .12 + b[1] * .9, .12 + b[2] * .9); wasUnder = false; ambient(); for (const w of warmers) w.warm = 2;
      balls.mesh.material.uniforms.uSteps.value = { 64: 12, 128: 18, 192: 24, 256: 34 }[gfx.q.particles] || 20;
    },
    update(dt) {
      const t = now(); parts.acc += dt; for (const p of pools) p.update(t); const uS = balls.mesh.material.uniforms.uSteps; uS.value = { 64: 12, 128: 18, 192: 24, 256: 34 }[gfx.q.particles] || 20;
      for (const l of L) { if (!l.on) continue; const k = 1 - l.t; if (l.t >= 1) { l.on = false; continue; } gfx.addLight(l.p, l.c, l.i * k * k * k, l.r, l.shadow); l.t += dt / l.life; }
      if (level && dt > 0) for (const c of comets) { if (!c.on) continue; c.t += dt; c.v.y -= 9 * dt; c.v.multiplyScalar(Math.exp(-.55 * dt)); c.p.addScaledVector(c.v, dt); const s = G.world.sd(c.p.x, c.p.y, c.p.z); if (s < .2) { G.world.normal(c.p, N); c.p.addScaledVector(N, .2 - s); const v = c.v.dot(N); if (v < 0) { c.v.addScaledVector(N, -v * 1.45).multiplyScalar(.7); if (v < -6) sparks(c.p, N, 5, { color: C.setRGB(c.r, c.g, c.b), speed: -v * .5, spread: .9, life: .35, size: .03 }); } } ribbons.push(c.h, c.p.x, c.p.y, c.p.z); if (rnd() < dt * 26 * density()) parts.emit(1, c.p.x, c.p.y, c.p.z, c.v.x * .2, c.v.y * .2, c.v.z * .2, c.r, c.g, c.b, .5 + rnd() * .8, .04); if (c.t > c.life || wet(c.p) || liquid && c.p.y < liquid.y) { if (liquid && c.p.y < liquid.y) splash(c.p, .1); ribbons.end(c.h); c.on = false; c.h = null; } }
      updateSwirls(dt); ribbons.update(dt); if (level) { rocks.update(dt, G.world, liquid, drop); glass.update(dt, G.world, liquid, drop); }
      const P = G.player; if (liquid?.kind === 'water' && P) { const under = P.pos.y < liquid.y; if (under !== wasUnder && P.speed > 4) splash(P.pos, clamp(P.speed / 45, .15, 1)); wasUnder = under; if (under && rnd() < dt * (2 + P.speed * .5)) bubbles(V2.copy(P.pos).addScaledVector(P.fwd, 5 + rnd() * 9), 2, 5, .05, .5); }
    },
    reset() { level = liquid = null; for (const p of pools) p.clear(); ribbons.clear(); rocks.clear(); glass.clear(); parts.clear(); motes.clear(); for (const l of L) l.on = false; for (const c of comets) { c.on = false; c.h = null; } swirls.length = 0; for (const a of wells.uWell.value) a.w = 0; for (const a of wells.uWellAx.value) a.w = 0; }
  };
}

// Draws everything in W.things (things.js): views, lights, idle life and the effects of what happens to them, plus the
// pit canary, the power-up glow round the digger, and small portraits of critters, minerals and fish for the journal.
import * as WV from './winterview.js?v=25';
import * as THREE from '../vendor/three.module.min.js';
import * as M2 from './models2.js?v=25';
import * as MD from './models.js?v=25';
import { cupPose } from './cups.js?v=25';
import { zipAt } from './zip.js?v=25';
import { CALM } from './fx.js?v=25';
import { BUFFS, CRITTERS, MINERALS, FISH, FOLK, TRADES } from './content.js?v=25';

const obj3 = () => ({ group: new THREE.Group() });
const FARX = 24, FARY = 16;                       // further from the camera than this a thing is not drawn (never on screen)
const rgb = (hex, k = 1) => { const c = new THREE.Color(hex); return [c.r * k, c.g * k, c.b * k]; };
const obj = (x) => (x && x.group) ? x.group : x;
const CHIMC = M2.CHIME_COL.map((c) => rgb(c));
const BUFC = Object.fromEntries(Object.entries(BUFFS).map(([k, b]) => [k, rgb(b.hex)]));
const MINC = MINERALS.map((m) => rgb(m[2]));

const BUILD = {
  crate: (t) => MD.crate(t.v % 3), barrel: (t) => MD.barrel(t.v % 2), urn: (t) => MD.urn(t.v % 3),
  lamp: () => M2.lampPost(), critter: (t) => M2.critter(t.sp), rat: () => M2.packRat(), chimes: () => M2.chimes(), chute: () => M2.chute(), shrine: () => M2.shrine(),
  trader: (t) => { const m = M2.trader(); m.wares = t.wares.map((w) => { const g = new THREE.Group(), i = obj(M2.ware(w.k)); g.add(i); g.position.set(w.x - t.x, 0.9, 0.08); m.group.add(g); return g; }); return m; },
  sign: (t) => M2.signpost(t.dir), cart: () => MD.cart(), geode: (t) => M2.geodeShut(MINERALS[t.sp][2], t.v), buff: (t) => M2.buffOrb(t.b, BUFFS[t.b].hex), bounce: () => M2.bounceCap(), wisp: () => M2.wisp(),
  miner: (t, R) => { const d = R.miner(t.who); d.root.visible = true; return { group: d.root, dig: d }; }, bell: () => M2.bellPost(), mimic: () => M2.mimic(), dog: (t) => M2.mineDog(t.coat), sniff: () => obj3(), gift: (q) => ({ group: WV.gift(q.hue) }), snowman: () => WV.snowman(), xtree: () => WV.greatTree(), idol: () => M2.idol(), boulder: () => M2.boulder(), drill: () => M2.steamDrill(), spider: (t) => M2.spider(SPC[t.b]),
  cups: () => M2.cupTable(),
  zip: (t) => M2.zipLine(Array.from({ length: 13 }, (_, i) => { const [x, y] = zipAt(t, i / 12); return [x - t.x, y - t.y, 0]; }), t.bx - t.x, t.by - t.y),
  rod: () => { const m = M2.rodStand(); m.bob = M2.bobber(); m.group.add(m.bob); return m; }, tnt: () => M2.tnt(),
};
const SPC = [0xffa040, 0x3dffb0, 0xd07aff, 0x5ac8ff, 0xff5a28];
const Z = { cups: -0.85, gift: 0.1, snowman: -0.15, xtree: -1.0, idol: -0.45, boulder: 0.05, dog: 0.3, sniff: 0.1, drill: 0, mimic: 0.1, spider: 0.15, bell: -0.6, lamp: -0.75, chimes: -0.55, chute: -0.75, shrine: -1.0, trader: -0.75, sign: -0.7, rod: -0.3, crate: -0.15, barrel: -0.15, urn: -0.15, cart: 0, geode: 0.05, critter: 0.35, rat: 0.25, buff: 0.2, bounce: 0, wisp: 0.5, tnt: 0 };

// creatures you meet all of a sudden: their models are made while the level loads
export function prebuild(W) { for (const q of W.things || []) if (q.k === 'mimic' || q.k === 'spider' || q.k === 'drill' || q.k === 'dog' || q.k === 'cups' || q.k === 'idol' || q.k === 'snowman' || q.k === 'xtree' || q.k === 'gift') { BUILD[q.k](q); if (q.k === 'idol') BUILD.boulder(q); } }

export class ThingViews {
  constructor(R) { this.R = R; this.canary = null; this.cy = null; }
  reset() { this.canary = null; this.cy = null; this.glowT = 0; }

  sync(W, dt, view) {
    const R = this.R, fx = R.fx, t = R.time, cx = R.cam.x, cy = R.cam.y, P = W.players[0], calm = CALM.on;
    // moon dust: slow silver motes rising everywhere
    if (P.moon && Math.random() < dt * (calm ? 8 : 26)) fx.glint(cx + (Math.random() - 0.5) * 22, cy + (Math.random() - 0.5) * 13, 0.3 + Math.random(), 0.45 + Math.random() * 0.55, [0.75, 1.0, 1.7]);
    for (const q of W.things || []) {
      if (q.k === 'zip' ? cx < Math.min(q.x, q.bx) - FARX || cx > Math.max(q.x, q.bx) + FARX || cy < q.by - FARY || cy > q.y + FARY : q.st === 'gone' || Math.abs(q.x - cx) > FARX || Math.abs(q.y - cy) > FARY) continue;
      const v = view('q' + q.id, () => ({ m: BUILD[q.k](q, R) })), m = v.m, g = v.root;
      g.position.set(q.x, q.y, Z[q.k] || 0);
      switch (q.k) {
        case 'crate': case 'barrel': case 'urn': g.rotation.y = (q.v - 2.5) * 0.22; if (q.fall) g.rotation.z = Math.sin(q.y * 3) * 0.15; else g.rotation.z = 0; break;
        case 'lamp': {
          for (const o of m.lit) o.visible = q.lit; if (m.dark) m.dark.visible = !q.lit;
          m.lan.rotation.z = Math.sin(t * 1.3 + q.id) * 0.05 + (v.swing || 0) * Math.sin(t * 7); v.swing = Math.max(0, (v.swing || 0) - dt * 0.35);
          if (q.lit && !v.was) { v.swing = 0.35; } v.was = q.lit;
          if (q.lit && Math.random() < dt * 0.8) fx.glint(q.x + 0.36 + (Math.random() - 0.5) * 0.3, q.y + 1.5, 0, 0.3, [1, 0.75, 0.4]);
          break;
        }
        case 'critter': this.critter(q, v, dt, t); break;
        case 'gift': g.position.y = q.y + Math.abs(Math.sin(t * 2.2 + q.id)) * 0.05; g.rotation.y = 0.45 + Math.sin(t * 0.8 + q.id) * 0.25; if (Math.random() < dt * 2) fx.glint(q.x + (Math.random() - 0.5) * 0.6, q.y + Math.random() * 0.7, 0.4, 0.5, [1.6, 1.4, 0.9]); break;
        case 'snowman': {
          let yaw = q.face > 0 ? -0.35 : Math.PI + 0.35; v.yaw = v.yaw ?? yaw; v.yaw += (yaw - v.yaw) * Math.min(1, dt * 7); g.rotation.y = v.yaw; const w = q.st === 'wind' ? Math.min(1, q.t / 0.45) : 0, th = Math.max(0, 1 - q.t * 4) * (q.st === 'idle' && q.cd > 0.5 ? 1 : 0), hk = (q.hurtT || 0) * 4;
          m.armR.rotation.z = Math.sin(t * 1.6 + q.id) * 0.08 + w * 1.9 - th * 0.9; m.armL.rotation.z = Math.sin(t * 1.3 + q.id) * 0.1; m.top.rotation.z = w * 0.16 - th * 0.22 + Math.sin(t * 40) * hk * 0.12; m.head.rotation.y = Math.sin(t * 0.9 + q.id) * 0.2; m.head.rotation.z = w * 0.2; break;
        }
        case 'xtree': { const lit = q.st === 'lit'; m.lights.visible = lit; m.dark.visible = !lit; if (lit) { if (Math.random() < dt * 12) { const h = Math.random(); fx.glint(q.x + (Math.random() - 0.5) * 2.8 * (1 - h), q.y + 0.8 + h * 3.6, 0.3, 0.7, [[1.8, 0.5, 0.3], [1.8, 1.4, 0.5], [0.4, 1.4, 1.8], [0.6, 1.8, 0.7]][Math.floor(Math.random() * 4)]); } } break; }
        case 'cups': {
          for (let i = 0; i < 3; i++) { const [x, z, up] = cupPose(q, i); const hot = q.st === 'pick' && W.prompt && W.prompt.k === 'cup' && W.prompt.i === q.at[i]; m.cups[i].position.set(x, M2.CUP_Y + up + (hot ? 0.03 + Math.abs(Math.sin(t * 7)) * 0.05 : 0), z); m.cups[i].rotation.x = -up * 1.1; if (i === q.ball) { m.nug.position.set(x, M2.CUP_Y + 0.07, z); m.nug.visible = up > 0.02; } }
          const busy = q.st === 'mix', won = q.st === 'reveal' && q.guess === q.ball, lost = (q.st === 'reveal' && !won) || (q.st === 'done' && !q.all); m.body.position.y = Math.abs(Math.sin(t * (busy ? 15 : lost ? 11 : 2.4))) * (busy ? 0.03 : lost ? 0.05 : 0.012); m.rat.rotation.y = -Math.PI / 2 + (busy ? Math.sin(t * 11) * 0.3 : Math.max(-0.7, Math.min(0.7, (q.x - P.x) * 0.25))); m.body.rotation.z = q.st === 'done' && q.all ? -0.22 : 0; break;
        }
        case 'zip': { const on = P.zip && P.zip.id === q.id; v.u = on ? P.zip.u : Math.max(0, (v.u ?? 0) - dt * 0.35); const [x, y] = zipAt(q, v.u); m.car.position.set(x - q.x, y - q.y, 0); m.car.rotation.z = on ? 0.12 * -q.dir : 0; if (on && Math.random() < dt * 30) fx.sparks(x, y, 0.05, { n: 1, speed: 2.5, dir: Math.PI * (q.dir > 0 ? 1 : 0), cone: 0.8 }); break; }
        case 'idol': m.gold.visible = q.st === 'idle'; if (q.st === 'idle') { m.gold.rotation.y = Math.sin(t * 0.6) * 0.25; if (Math.random() < dt * 5) fx.glint(q.x + (Math.random() - 0.5) * 0.4, q.y + 1.1 + Math.random() * 0.6, 0, 0.6, [1.8, 1.4, 0.5]); } break;
        case 'boulder': {
          g.visible = q.st !== 'warn'; m.ball.rotation.z = q.ang; if (q.st === 'warn') { if (Math.random() < dt * 40) fx.debris(q.x + (Math.random() - 0.5) * 1.6, q.y0 - 0.1, 0.2, { n: 1, speed: 1.2, size: 0.1 }); if (Math.random() < dt * 16) fx.dust(q.x + (Math.random() - 0.5) * 1.5, q.y0 - 0.2, 0.2, { n: 1, s0: 0.3, s1: 1.2, life: 1, a: 0.5, up: -2 }); R.shake(0.07); }
          else { const near = Math.max(0, 1 - Math.hypot(q.x - P.x, q.y - P.y) / 12); if (q.gnd) { R.shake(0.09 * near); if (Math.random() < dt * 26) fx.dust(q.x - q.dir * 0.5, q.y + 0.1, 0.4, { n: 1, s0: 0.3, s1: 1.3, life: 0.9, a: 0.4 }); if (Math.random() < dt * 12) fx.debris(q.x, q.y + 0.1, 0.5, { n: 1, speed: 3, size: 0.07 }); } }
          break;
        }
        case 'sniff': if (P.up.canary && Math.random() < dt * 0.8) fx.glint(q.x, q.y + 0.1, 0.4, 0.3, [1.2, 1, 0.5]); break;
        case 'dog': {
          const pk = q.st === 'pack', cage = q.st === 'cage' || q.st === 'lift', cl = pk && P.state === 'climb', sp = Math.hypot(q.vx, q.vy), air = q.md === 3 && !pk && !cage && Math.abs(q.vy) > 0.6; v.idle = sp > 0.4 || pk ? 0 : (v.idle || 0) + dt;
          const st = q.st === 'dig' ? 'dig' : pk ? 'pack' : cage ? 'sit' : sp > 0.4 ? 'run' : v.idle > 1.6 && !q.grr ? 'sit' : 'stand', yaw = pk ? (cl ? -0.75 : q.face > 0 ? -0.35 : Math.PI + 0.35) : q.face > 0 ? (st === 'sit' ? -0.55 : -0.12) : Math.PI + (st === 'sit' ? 0.55 : 0.12);
          if (v.yaw === undefined) v.yaw = yaw; let dy = yaw - v.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2; v.yaw += dy * Math.min(1, dt * 13); g.rotation.y = v.yaw;
          v.z = (v.z ?? 0.3) + ((cl ? 0.42 : pk ? -0.08 : cage ? 0.25 : 0.34) - (v.z ?? 0.3)) * Math.min(1, dt * 10); g.position.z = v.z; if (pk) g.position.y -= 0.12; else if (!air && !cage && R.cave) { const gy = R.cave.groundY(q.x, q.y + 0.4, 0.3, 0.6), w = gy === null ? 0 : Math.max(-0.16, Math.min(0.05, gy - q.y)); v.fy = (v.fy || 0) + (w - (v.fy || 0)) * Math.min(1, dt * 14); g.position.y += v.fy; }
          v.bark = Math.max(0, (v.bark || 0) - dt); if (v.happy) v.happy = Math.max(0, v.happy - dt); g.scale.setScalar(1.12);
          M2.poseDog(m, v, dt, t, st, sp, { air, quiet: !!q.has, bark: v.bark > 0 && Math.sin(t * 30) > -0.2, grr: q.grr > 0, glad: v.happy ? 1 : q.pet ? 0.65 : 0.4 }); if (v.happy && st !== 'run') m.body.position.y += Math.abs(Math.sin(t * 11)) * 0.07;
          if (sp > 6 && Math.random() < dt * 8) fx.dust(q.x - q.face * 0.3, q.y + 0.04, 0.3, { n: 1, s0: 0.08, s1: 0.4, life: 0.5, a: 0.22, up: 0.2 });
          break;
        }
        case 'drill': {
          const on = q.st === 'ride'; if (!v.set) { v.set = true; v.yaw = q.dir > 0 ? 0 : Math.PI; } v.yaw += ((q.dir > 0 ? 0 : Math.PI) - v.yaw) * Math.min(1, dt * 11); g.rotation.y = v.yaw;
          v.sp = (v.sp || 0) + ((on ? 15 : 0) - (v.sp || 0)) * Math.min(1, dt * 3); m.bit.rotation.x += dt * v.sp; const f = Math.max(0, q.fuel / 13); m.needle.rotation.z = 2.2 - f * 4.4 + (on ? Math.sin(t * 40) * 0.05 : 0);
          const sl = q.f && on ? ((q.f[Math.floor(q.x + q.dir)] ?? 0) - (q.f[Math.floor(q.x)] ?? 0)) : 0; v.tilt = (v.tilt || 0) + (Math.max(-1, Math.min(1, q.f?.[Math.floor(q.x + q.dir)] === undefined ? 0 : sl)) * 0.34 - (v.tilt || 0)) * Math.min(1, dt * 8); g.rotation.z = v.tilt * q.dir + (on ? Math.sin(t * 61) * 0.008 : 0); g.position.y += on ? Math.abs(Math.sin(t * 47)) * 0.018 : 0;
          if (on) { if (Math.random() < dt * (q.fuel < 3 ? 9 : 20)) fx.dust(q.x + q.dir * 0.88, q.y + 1.85, -0.1, { n: 1, s0: 0.2, s1: 1.1, life: 1.1, a: 0.4, up: 1.6 }); if (q.hard > 0) { if (Math.random() < dt * 30) fx.debris(q.x + q.dir * 1.7, q.y + 0.4 + Math.random() * 1.1, 0.4, { n: 1, speed: 4, size: 0.1 }); if (Math.random() < dt * 14) fx.sparks(q.x + q.dir * 1.8, q.y + 0.9, 0.5, { n: 2, speed: 5 }); R.shake(0.05); } }
          else if (q.st === 'idle' && q.fuel > 0 && Math.random() < dt * 1.4) fx.dust(q.x + q.dir * 0.88, q.y + 1.85, -0.1, { n: 1, s0: 0.12, s1: 0.6, life: 1.6, a: 0.22, up: 0.7 });
          break;
        }
        case 'mimic': {
          // asleep it is a chest, only now and then the lid lifts a crack and something looks out
          const awake = q.st !== 'idle', peek = !awake && Math.sin(t * 0.9 + q.id * 1.7) > 0.93 ? 0.16 : 0, chew = q.st === 'hunt' ? 0.5 + Math.abs(Math.sin(t * 11)) * 0.55 : q.st === 'wake' ? 1.25 : peek; v.lid = (v.lid || 0) + (chew - (v.lid || 0)) * Math.min(1, dt * (awake ? 20 : 7));
          m.lid.rotation.x = -v.lid; m.up.visible = v.lid > 0.05; m.low.visible = m.tongue.visible = awake; m.tongue.rotation.x = Math.sin(t * 9) * 0.1; m.tongue.scale.setScalar(awake ? 1 : 0.01);
          const want = awake ? (q.dir > 0 ? 0.75 : -0.75) : 0; g.rotation.y += (want - g.rotation.y) * Math.min(1, dt * 12); const st2 = q.air ? 1.1 : 1 - Math.max(0, 0.16 - (q.hop > 0.26 ? 0 : 0.12)) * (awake ? 1 : 0); g.scale.set(1.12 / Math.sqrt(st2), 1.12 * st2, 1.12); g.rotation.z = q.st === 'wake' ? Math.sin(t * 50) * 0.06 : q.stun > 0 ? 0.25 * -q.dir : 0;
          break;
        }
        case 'spider': {
          const h = q.top - q.y - 0.6, up = q.st === 'up', tw = q.st === 'warn', sw = up ? 0 : Math.sin(t * 2.6 + q.id) * Math.min(0.09, h * 0.02); g.rotation.z = sw; m.line.position.y = 0.6; m.line.scale.y = Math.max(0.01, h); m.line.visible = h > 0.05;
          const cu = up || tw ? 0.5 : q.st === 'drop' ? -0.35 : 0.05; v.cu = (v.cu ?? 0.5) + (cu - (v.cu ?? 0.5)) * Math.min(1, dt * 12); m.legs.forEach((l, i) => { const s = i % 2 ? 1 : -1; l.rotation.z = s * (v.cu * -1.5 + Math.sin(t * (q.st === 'climb' ? 15 : tw ? 40 : 2.2) + i * 1.9) * (q.st === 'climb' ? 0.25 : 0.05)); }); m.sp.rotation.y = Math.sin(t * 0.7 + q.id) * 0.35; const k = 1.15 + (tw ? Math.sin(t * 38) * 0.03 : 0); m.sp.scale.setScalar(k); if (tw && Math.random() < dt * 22) fx.dust(q.x + (Math.random() - 0.5) * 0.6, q.y - 0.2, 0.3, { n: 1, s0: 0.05, s1: 0.25, life: 0.7, a: 0.5, up: -1.6 });
          break;
        }
        case 'rat': {
          const run = q.st === 'run' && !(q.stun > 0);
          g.rotation.y += ((q.dir > 0 ? 0 : Math.PI) - g.rotation.y) * Math.min(1, dt * 14);
          v.ph = (v.ph || 0) + dt * (run ? 17 : 0);
          m.body.position.y = run ? Math.abs(Math.sin(v.ph)) * 0.05 : Math.sin(t * 5) * 0.006; m.body.rotation.z = run ? Math.sin(v.ph) * 0.07 : q.stun > 0 ? 0.12 : 0;
          m.legs.forEach((l, i) => { l.rotation.z = run ? Math.sin(v.ph + (i % 3 ? Math.PI : 0)) * 0.8 : 0; });
          if (run && Math.random() < dt * 9) fx.dust(q.x - q.dir * 0.3, q.y + 0.05, 0.3, { n: 1, s0: 0.1, s1: 0.5, life: 0.6, a: 0.25, up: 0.2 });
          if (Math.random() < dt * 2) fx.glint(q.x - q.dir * 0.25, q.y + 0.9, 0.5, 0.45);
          break;
        }
        case 'chimes': {
          for (let i = 0; i < 3; i++) {
            const on = q.lit === i ? 1 : q.st === 'done' ? 0.55 + Math.sin(t * 2 + i * 2) * 0.2 : 0;
            v.h = v.h || [0, 0, 0]; v.h[i] += (on - v.h[i]) * Math.min(1, dt * (on > v.h[i] ? 22 : 6));
            m.halo[i].scale.setScalar(0.96 + v.h[i] * 0.2); m.halo[i].visible = v.h[i] > 0.03; m.c[i].position.y = 0.24 + v.h[i] * 0.03 * (q.st === 'done' ? 0 : 1);
            if (v.h[i] > 0.4 && Math.random() < dt * 8) fx.glint(q.xs[i] + (Math.random() - 0.5) * 0.5, q.y + 0.5 + Math.random(), 0, 0.5, CHIMC[i].map((c) => c * 1.6));
          }
          g.position.x = q.x + (q.st === 'wrong' ? Math.sin(t * 50) * 0.03 : 0);
          break;
        }
        case 'chute': m.lever.rotation.z = q.st === 'idle' ? 0.55 : m.lever.rotation.z + (-0.65 - m.lever.rotation.z) * Math.min(1, dt * 9); if (q.st === 'pour') { g.position.x = q.x + Math.sin(t * 40) * 0.012; if (Math.random() < dt * 14) fx.dust(q.x + 0.5, q.y + 1.9, -0.2, { n: 1, s0: 0.2, s1: 0.8, life: 1, vy: -0.8, a: 0.35 }); } break;
        case 'shrine': if (m.flame) m.flame.scale.set(1, 1 + Math.sin(t * 11) * 0.006, 1); if (Math.random() < dt * (q.n < 3 ? 2.2 : 0.5)) fx.glint(q.x + (Math.random() - 0.5) * 1.1, q.y + 0.8 + Math.random() * 1.5, -0.5, 0.45, [0.45, 1, 0.9]); break;
        case 'trader': {
          const near = Math.abs(P.x - q.x) < 4 && Math.abs(P.y - q.y) < 2, look = near ? Math.max(-0.6, Math.min(0.6, (P.x - q.x) * 0.35)) : Math.sin(t * 0.5) * 0.4;
          m.head.rotation.y += (look - m.head.rotation.y) * Math.min(1, dt * 5); m.head.position.y = 1.05 + Math.sin(t * 2.1) * 0.012; m.mole.scale.y = 1 + Math.sin(t * 2.1) * 0.012;
          v.wave = Math.max(0, (v.wave || 0) - dt); if (near && !v.near) v.wave = 1.6; v.near = near;
          m.armR.rotation.x = v.wave > 0 ? -1.5 : 0; m.armR.rotation.z = v.wave > 0 ? Math.sin(t * 13) * 0.35 : 0;
          q.wares.forEach((w, i) => { m.wares[i].visible = !w.sold; m.wares[i].rotation.y = t * 0.7 + i; const hot = W.prompt && W.prompt.k === 'ware' && W.prompt.i === i; m.wares[i].position.y += ((hot ? 1.06 : 0.9) - m.wares[i].position.y) * Math.min(1, dt * 9); });
          break;
        }
        case 'cart': g.rotation.y = q.dir > 0 ? 0 : Math.PI; g.position.y = q.y + (q.st === 'roll' ? Math.abs(Math.sin(t * 24)) * 0.03 : 0); g.rotation.z = q.st === 'spent' ? -0.32 : 0; if (q.st === 'spent') g.position.y += 0.1; if (q.st === 'roll' && Math.random() < dt * 30) fx.sparks(q.x - q.dir * 0.4, q.y + 0.08, 0.4, { n: 1, speed: 3, dir: q.dir > 0 ? 2.6 : 0.5, cone: 0.8, life: 0.3, s: 0.08 }); break;
        case 'geode': g.rotation.y = q.v * 1.3; if (Math.random() < dt * 1.3) fx.glint(q.x + (Math.random() - 0.5) * 0.5, q.y + 0.3 + Math.random() * 0.4, 0.4, 0.5, MINC[q.sp].map((c) => c * 1.5 + 0.2)); break;
        case 'buff': m.ring.rotation.y = t * 1.6; m.ring.rotation.x = Math.sin(t * 0.9) * 0.4; m.sym.rotation.y = t * 1.1; g.position.y = q.y + 0.25 + Math.sin(t * 2.2 + q.id) * 0.1; if (Math.random() < dt * 5) fx.glint(q.x + (Math.random() - 0.5) * 0.7, g.position.y + (Math.random() - 0.5) * 0.7, 0.4, 0.5, BUFC[q.b].map((c) => c * 1.5)); break;
        case 'bounce': { const s = q.sq > 0 ? Math.sin(q.sq * 14) * q.sq * 0.35 : 0; m.cap.scale.set(1 - s * 0.5, 1 + s, 1 - s * 0.5); break; }
        case 'wisp': g.scale.setScalar(1 + Math.sin(t * 6) * 0.08); if (!calm && Math.random() < dt * 14) fx.glint(q.x + (Math.random() - 0.5) * 0.3, q.y + (Math.random() - 0.5) * 0.3, 0.5, 0.4, [0.5, 0.9, 1.4]); break;
        case 'miner': {
          const wait = q.st === 'wait', lift = q.st === 'lift', climb = q.md === 1 && !lift, tx = Math.floor(q.x), T1 = W.M.tiles[Math.floor(q.y + 0.9) * W.M.w + tx];
          if (v.lvy === undefined) v.lvy = 0;
          m.dig.update(dt, { x: q.x, y: q.y, z: lift ? -0.12 : climb ? undefined : -0.32, yaw: wait && Math.abs(P.x - q.x) > 9 ? -0.6 : undefined, face: q.face, vx: q.vx, vy: q.vy, ground: q.md === 0 || wait || lift, climb, rope: T1 === 7, swim: q.md === 2 && !lift, dead: false, cage: lift,
            pickF: q.hit > 0 ? 1 - q.hit / 0.34 : -1, aim: 0, throwF: wait && (t % 5 < 0.9) && Math.abs(P.x - q.x) < 9 ? (t % 5) / 0.9 : -1, hurt: false, ladderX: tx + 0.5 });
          if (wait && Math.random() < dt * 1.5) fx.glint(q.x + (Math.random() - 0.5) * 0.8, q.y + 1.9 + Math.random() * 0.4, 0.4, 0.4, rgb(TRADES[FOLK[q.who][1]].col, 1.4));
          if (q.st === 'follow' && W.mate === 'fiddle' && Math.random() < dt * 1.6) fx.glint(q.x + (Math.random() - 0.5), q.y + 1.6 + Math.random() * 0.6, 0.4, 0.55, [0.6, 1.2, 1.7]);
          break;
        }
        case 'bell': {
          const k = q.st === 'run' ? 0.12 + q.sw * 0.6 : q.sw * 0.7; m.bell.rotation.z = Math.sin(t * 9) * k; m.clap.rotation.z = -Math.sin(t * 9 + 0.6) * k * 1.3;
          if (q.st === 'idle' && Math.random() < dt * 1.6) fx.glint(q.x + (Math.random() - 0.5) * 0.5, q.y + 1.6 + (Math.random() - 0.5) * 0.4, 0, 0.5, [1.5, 1.2, 0.5]);
          if (q.st === 'run') for (const l of W.loot) if (l.bell === q.id && !l.got && Math.random() < dt * 5) fx.glint(l.x + (Math.random() - 0.5) * 0.3, l.y + 0.3 + Math.random() * 0.5, 0.5, 0.7, [1.7, 1.3, 0.5]);
          break;
        }
        case 'rod': {
          g.rotation.y = q.side > 0 ? 0 : Math.PI; const out = q.st !== 'idle', dip = q.st === 'bite' ? -0.22 + Math.sin(t * 28) * 0.07 : Math.sin(t * 2.2) * 0.03;
          m.bob.visible = out; m.bob.position.set(Math.abs(q.wx - q.x), -0.12 + dip, 0); m.rod.rotation.z = q.st === 'bite' ? -0.18 + Math.sin(t * 30) * 0.05 : out ? -0.05 : 0;
          if (q.st === 'bite' && Math.random() < dt * 14) fx.splash(q.wx, q.y - 0.1, 0, 0.12);
          break;
        }
        case 'tnt': { const k = q.st === 'lit' ? 1 + Math.abs(Math.sin(t * 16)) * 0.09 : 1; g.scale.set(k, 1, k); if (q.st === 'lit' && Math.random() < dt * 60) fx.sparks(q.x + 0.12, q.y + 1.03, 0.1, { n: 2, speed: 2.6, life: 0.35, s: 0.1, grav: 3 }); break; }
      }
    }
    this.canaryFrame(W, P, dt, t, view);
    // the glow of whatever power is running
    const keys = P.buffs ? Object.keys(P.buffs) : [];
    if (keys.length && !P.dead && Math.random() < dt * 16 * (calm ? 0.4 : 1)) {
      const c = BUFC[keys[Math.floor(Math.random() * keys.length)]], a = t * 5 + Math.random();
      fx.glint(P.x + Math.cos(a) * 0.55, P.y + 0.2 + Math.random() * 1.5, Math.sin(a) * 0.5 + 0.3, 0.42, c.map((x) => x * 1.6 + 0.1));
    }
    if (P.buffs && P.buffs.ember && !calm && Math.random() < dt * 14) fx.fire(P.x - P.face * 0.1, P.y + 1.75, 0.1, { n: 1, s: 0.22, life: 0.4, sp: 0.15 });
  }

  critter(q, v, dt, t) {
    const m = v.m, g = v.root, fx = this.R.fx, moving = v.lx !== undefined && Math.abs(q.x - v.lx) > 1e-4; v.lx = q.x;
    let dy = (q.dir > 0 ? 0 : Math.PI) - g.rotation.y; g.rotation.y += dy * Math.min(1, dt * 12);
    v.ph = (v.ph || q.id) + dt * (moving ? 15 : 2);
    if (q.mv === 'flutter') { const f = Math.sin(t * 24 + q.id) * 0.95; m.wL.rotation.x = f; m.wR.rotation.x = -f; g.position.y = q.y + Math.sin(t * 24 + q.id) * 0.02; g.scale.setScalar(1.15); if (q.sp === 5 || q.sp === 13) { if (Math.random() < dt * 6) fx.glint(q.x, q.y, 0.4, 0.4, q.sp === 5 ? [0.9, 1.5, 0.4] : [1.6, 0.7, 0.2]); } }
    else if (q.mv === 'hop') { const h = moving ? Math.abs(Math.sin(v.ph * 0.55)) : 0; g.position.y = q.y + h * 0.42; g.rotation.z = moving ? Math.cos(v.ph * 0.55) * 0.25 : 0; g.scale.set(1.1, 1.1 * (moving ? 1 : 1 + Math.sin(t * 4 + q.id) * 0.04), 1.1); }
    else { g.scale.setScalar(q.mv === 'crawl' ? 0.95 : 1); m.legs.forEach((l, i) => { l.rotation.y = moving ? Math.sin(v.ph + i * 2.1) * 0.55 : 0; }); if (m.body) m.body.position.y = moving ? Math.abs(Math.sin(v.ph)) * 0.015 : 0; if (m.body) m.body.rotation.y = moving && q.mv === 'crawl' ? Math.sin(v.ph * 0.4) * 0.12 : 0; }
    if (q.scare && !v.sc) fx.dust(q.x, q.y + 0.1, 0.3, { n: 2, s0: 0.1, s1: 0.5, life: 0.6, a: 0.3 });
    v.sc = q.scare;
    if (Math.random() < dt * 0.9) fx.glint(q.x, q.y + 0.3, 0.5, 0.35, rgb(CRITTERS[q.sp][3], 1.4));
  }

  canaryFrame(W, P, dt, t, view) {
    if (!P.up || !P.up.canary || P.dead) return;
    const v = view('canary', () => ({ m: M2.canary() })), c = this.cy || (this.cy = { x: P.x, y: P.y + 3, chirp: 0 });
    const on = W.canary && !W.isBoss, far = on ? Math.min(1.7, W.canary.d * 0.4) : 0, a = on ? Math.atan2(W.canary.y + 1 - P.y - 1.6, W.canary.x - P.x) : 0;
    const tx = P.x - P.face * 0.55 * (on ? 0 : 1) + Math.cos(a) * far, ty = P.y + 2.05 + Math.sin(a) * far * 0.6 + Math.sin(t * 2.6) * 0.1;
    c.x += (tx - c.x) * Math.min(1, dt * 4); c.y += (ty - c.y) * Math.min(1, dt * 4);
    v.root.position.set(c.x, c.y, 0.55); v.root.rotation.y = (on ? Math.cos(a) >= 0 : P.face > 0) ? 0 : Math.PI;
    const f = Math.sin(t * 30) * 0.9; v.m.wL.rotation.x = f; v.m.wR.rotation.x = -f;
  }

  lights(W, cand) {
    const t = this.R.time, cx = this.R.cam.x, cy = this.R.cam.y;
    for (const q of W.things || []) {
      if (q.st === 'gone' || Math.abs(q.x - cx) > 20 || Math.abs(q.y - cy) > 13) continue;
      const L = (x, y, z, col, int, range, pri) => cand.push({ key: 'q' + q.id, x, y, z, col, int, range, pri });
      if (q.k === 'lamp' && q.lit) L(q.x + 0.36, q.y + 1.5, -0.2, [1, 0.62, 0.28], 9 * (0.93 + Math.sin(t * 7 + q.id) * 0.05), 7.5, 4);
      else if (q.k === 'miner') L(q.x + q.face * 0.3, q.y + 1.0, 0.5, [1, 0.66, 0.32], 5 + Math.sin(t * 8 + q.id) * 0.3, 6, 5);
      else if (q.k === 'trader') L(q.x, q.y + 1.75, 0.7, [1, 0.7, 0.4], 4.2, 6, 4.5);
      else if (q.k === 'shrine') L(q.x, q.y + 1.5, 0.1, [0.75, 0.85, 0.6], 5.5 + Math.sin(t * 9) * 0.4, 6, 3.5);
      else if (q.k === 'chimes') { if (q.lit >= 0) L(q.xs[q.lit], q.y + 1, 0.4, CHIMC[q.lit], 13, 7, 9); }
      else if (q.k === 'wisp') L(q.x, q.y, 0.4, [0.45, 0.8, 1], 9, 7, 7);
      else if (q.k === 'buff') L(q.x, q.y + 0.3, 0.4, BUFC[q.b], 4.5, 4.5, 3);
      else if (q.k === 'tnt' && q.st === 'lit') L(q.x, q.y + 1, 0.5, [1, 0.5, 0.2], 7 * (0.6 + Math.abs(Math.sin(t * 16)) * 0.5), 5, 8);
    }
  }

  event(e, W) {
    const R = this.R, fx = R.fx, z = 0.3, burst = (n, col, s = 0.8, r = 0.9) => { for (let i = 0; i < n; i++) fx.glint(e.x + (Math.random() - 0.5) * r * 1.4, e.y + (Math.random() - 0.3) * r, z + 0.5, s * (0.6 + Math.random() * 0.6), col); };
    switch (e.k) {
      case 'smash': if (e.what === 'urn') { fx.debris(e.x, e.y, 0, { n: 9, speed: 3.6, size: 0.1 }); fx.dust(e.x, e.y, 0, { n: 4, s0: 0.3, s1: 1.2, life: 1.4, a: 0.4 }); } else { fx.debris(e.x, e.y, 0, { n: 12, speed: 4.2, size: 0.14 }); fx.dust(e.x, e.y, 0, { n: 6, s0: 0.35, s1: 1.4, life: 1.6, a: 0.42, col: [0.72, 0.55, 0.36] }); } fx.sparks(e.x, e.y, z, { n: 5, speed: 3, s: 0.08 }); R.kick(0.12); break;
      case 'mineral': { const c = MINC[e.id].map((x) => x * 1.6 + 0.25); burst(16, c, 1.0, 1.2); fx.debris(e.x, e.y, 0, { n: 8, speed: 4, size: 0.12 }); R.flash(e.x, e.y + 0.5, 1, 9, MINERALS[e.id][2], 0.9, 9); R.shake(0.15); break; }
      case 'geodehit': fx.sparks(e.x, e.y, z + 0.3, { n: 9, speed: 4.5, r: 0.8, g: 0.8, b: 1 }); fx.debris(e.x, e.y, z, { n: 3, speed: 2.6, size: 0.07 }); R.kick(0.08); break;
      case 'minerjoin': case 'rescued': { const c = rgb(TRADES[FOLK[e.who][1]].col, 1.6); burst(20, c, 1.1, 1.6); R.flash(e.x, e.y, 1, 12, 0xffd090, 1.2, 10); fx.ring(e.x, e.y, 0.2, 2, 0xffe0a0); break; }
      case 'minerhelp': burst(8, rgb(TRADES[FOLK[e.who][1]].col, 1.6), 0.8, 0.9); break;
      case 'minerhop': fx.dust(e.x, e.y, z, { n: 6, s0: 0.3, s1: 1.2, life: 1, a: 0.4 }); break;
      case 'bellring': fx.ring(e.x, e.y, 0.1, 3.2, 0xffd070); burst(16, [1.6, 1.25, 0.5], 1, 1.4); R.flash(e.x, e.y, 1, 14, 0xffd080, 1.2, 12); R.kick(0.12); break;
      case 'bellwon': burst(30, [1.7, 1.3, 0.5], 1.3, 2.4); R.flash(e.x, e.y, 1.2, 18, 0xffd080, 1.6, 14); fx.ring(e.x, e.y, 0.2, 3.5, 0xffe0a0); break;
      case 'gilt': burst(30, [1.8, 1.3, 0.4], 1.3, 2); fx.debris(e.x, e.y, z, { gold: true, n: 16, speed: 6, size: 0.1 }); R.flash(e.x, e.y, 1, 16, 0xffc050, 1.2, 12); R.shake(0.2); break;
      case 'hookfire': fx.dust(e.x, e.y, z, { n: 3, s0: 0.1, s1: 0.5, life: 0.4, a: 0.35 }); break;
      case 'hookbite': burst(9, [1.8, 1.3, 0.6], 0.5, 0.7); fx.debris(e.x, e.y, z, { n: 7, speed: 2.6, size: 0.08 }); fx.dust(e.x, e.y, z, { n: 5, s0: 0.2, s1: 0.9, life: 0.8, a: 0.45 }); R.shake(0.1); break;
      case 'gift': burst(16, [[1.8, 0.5, 0.4], [0.5, 1.8, 0.8], [0.5, 0.9, 1.8], [1.5, 0.6, 1.8]][e.hue], 1, 1.2); fx.debris(e.x, e.y, z, { n: 8, speed: 3.5, size: 0.07 }); R.flash(e.x, e.y, 1, 9, 0xffe0a0, 0.8, 6); break;
      case 'giftall': burst(40, [1.8, 1.4, 0.5], 1.6, 2.4); break;
      case 'snowthrow': fx.dust(e.x, e.y, z, { n: 3, s0: 0.1, s1: 0.4, life: 0.5, a: 0.5, col: [0.9, 0.95, 1] }); break;
      case 'snowhit': case 'snowland': fx.dust(e.x, e.y, z, { n: 9, s0: 0.12, s1: 0.8, life: 0.8, a: 0.7, col: [0.9, 0.95, 1] }); burst(8, [0.9, 1.1, 1.4], 0.6, 0.8); if (e.k === 'snowhit') R.shake(0.22); break;
      case 'snowmanhit': fx.dust(e.x, e.y, z, { n: 10, s0: 0.15, s1: 0.8, life: 0.8, a: 0.7, col: [0.9, 0.95, 1] }); break;
      case 'snowmandie': fx.dust(e.x, e.y, z, { n: 26, s0: 0.25, s1: 1.7, life: 1.4, a: 0.7, col: [0.9, 0.95, 1] }); burst(18, [0.9, 1.1, 1.4], 1, 1.4); fx.debris(e.x, e.y, z, { n: 12, speed: 4, size: 0.14 }); R.shake(0.2); break;
      case 'icecrack': if (R.winter) R.winter.crack(e.x0, e.y); for (let k = 0; k < e.w; k++) { fx.debris(e.x0 + k + 0.5, e.y + 0.1, z, { n: 4, speed: 2.5, size: 0.1 }); fx.glint(e.x0 + k + Math.random(), e.y + 0.2, 0.4, 0.8, [0.7, 1.2, 1.8]); } break;
      case 'treelit': R.flash(e.x, e.y, 1.6, 30, 0xffd890, 2.4, 18); R.shake(0.3); for (let k = 0; k < 70; k++) fx.glint(e.x + (Math.random() - 0.5) * 6, e.y + Math.random() * 4 - 1, 0.4, 1 + Math.random() * 1.6, [[1.8, 0.5, 0.3], [1.8, 1.4, 0.5], [0.4, 1.4, 1.8], [0.6, 1.8, 0.7]][k % 4]); break;
      case 'cupwin': burst(12 + e.n * 8, [1.8, 1.4, 0.5], 0.8, 1.2); fx.debris(e.x, e.y, z, { gold: true, n: 6 + e.n * 5, speed: 3.6, size: 0.08 }); R.flash(e.x, e.y, 1, 9, 0xffd070, 0.8, 7); break;
      case 'cupall': burst(34, [1.8, 1.4, 0.5], 1.5, 2.2); R.flash(e.x, e.y, 1.2, 16, 0xffd070, 1.4, 11); break;
      case 'idol': burst(26, [1.8, 1.4, 0.5], 1.2, 1.4); R.flash(e.x, e.y, 1, 14, 0xffd070, 1.2, 10); R.shake(0.35); break;
      case 'boulderdrop': fx.dust(e.x, e.y, z, { n: 14, s0: 0.5, s1: 2.4, life: 1.4, a: 0.55 }); fx.debris(e.x, e.y, z, { n: 16, speed: 4, size: 0.16 }); R.shake(0.4); break;
      case 'boulderland': fx.dust(e.x, e.y + 0.1, z, { n: 12, s0: 0.4, s1: 2.2, life: 1.1, a: 0.5 }); R.shake(Math.min(0.6, e.v * 0.045)); break;
      case 'boulderhit': fx.debris(e.x, e.y, z, { n: 14, speed: 5, size: 0.15 }); fx.dust(e.x, e.y, z, { n: 8, s0: 0.4, s1: 1.8, life: 1.1, a: 0.5 }); R.shake(0.4); break;
      case 'boulderend': fx.debris(e.x, e.y, z, { n: 34, speed: 7, size: 0.24 }); fx.dust(e.x, e.y, z, { n: 16, s0: 0.6, s1: 3, life: 1.8, a: 0.6 }); if (e.clean) burst(20, [1.8, 1.4, 0.5], 1.2, 2); R.shake(0.45); break;
      case 'dogfind': case 'doggrowl': case 'dogfound': case 'dogpet': case 'dogbark': {
        const D = (W.things || []).find((q) => q.k === 'dog'), dv = D && R.views && R.views.get && R.views.get('q' + D.id); if (dv) { dv.bark = e.k === 'dogpet' ? 0 : 0.5; if (e.k === 'dogpet' || e.k === 'dogfound') dv.happy = e.k === 'dogpet' ? 3 : 1.4; }
        if (e.k === 'dogpet') for (let i = 0; i < 9; i++) fx.glint(e.x + (Math.random() - 0.5) * 0.9, e.y + Math.random() * 0.7, 0.8, 0.8, [1.8, 0.5, 0.75]); if (e.k === 'dogfound') { burst(16, [1.7, 1.3, 0.5], 1, 1.2); fx.debris(e.x, e.y - 0.4, z, { n: 12, speed: 4, size: 0.1 }); R.flash(e.x, e.y, 1, 9, 0xffd080, 0.8, 8); } break;
      }
      case 'dogdig': fx.debris(e.x, e.y + 0.05, z, { n: 4, speed: 3.4, size: 0.07 }); fx.dust(e.x, e.y + 0.05, z, { n: 3, s0: 0.15, s1: 0.7, life: 0.8, a: 0.4 }); break;
      case 'doghop': fx.dust(e.x, e.y, z, { n: 3, s0: 0.15, s1: 0.6, life: 0.6, a: 0.25 }); break;
      case 'drillgo': fx.dust(e.x, e.y, z, { n: 12, s0: 0.4, s1: 2, life: 1.5, a: 0.5 }); R.kick(0.18); break;
      case 'drilloff': fx.dust(e.x, e.y, z, { n: 10, s0: 0.3, s1: 1.7, life: 1.4, a: 0.45 }); break;
      case 'drillstop': fx.sparks(e.x, e.y, z + 0.4, { n: 18, speed: 6 }); R.kick(0.2); break;
      case 'drillland': fx.dust(e.x, e.y, z, { n: 12, s0: 0.4, s1: 2, life: 1.2, a: 0.5 }); R.shake(0.3); break;
      case 'mimicwake': burst(8, [1.7, 1.2, 0.3], 0.8, 0.8); fx.dust(e.x, e.y - 0.4, z, { n: 7, s0: 0.3, s1: 1.3, life: 0.9, a: 0.45 }); R.kick(0.14); break;
      case 'mimichop': fx.dust(e.x, e.y, z, { n: 3, s0: 0.2, s1: 0.8, life: 0.7, a: 0.35 }); R.kick(0.04); break;
      case 'mimichit': fx.debris(e.x, e.y, z, { n: 6, speed: 4, size: 0.09 }); fx.sparks(e.x, e.y, z + 0.3, { n: 6, speed: 4 }); R.kick(0.1); break;
      case 'mimicdead': fx.debris(e.x, e.y, z, { n: 18, speed: 5.5, size: 0.14 }); burst(24, [1.8, 1.3, 0.4], 1.2, 1.8); fx.dust(e.x, e.y, z, { n: 8, s0: 0.4, s1: 1.8, life: 1.3, a: 0.5 }); R.flash(e.x, e.y, 1, 14, 0xffc050, 1, 11); R.shake(0.22); break;
      case 'spiderhit': fx.debris(e.x, e.y, z, { n: 4, speed: 3, size: 0.05 }); fx.sparks(e.x, e.y, z + 0.3, { n: 5, speed: 3, r: 0.6, g: 1, b: 0.8 }); break;
      case 'spiderdead': burst(14, rgb(SPC[Math.min(4, W.biome || 0)], 1.6), 0.9, 1.2); fx.dust(e.x, e.y, z, { n: 7, s0: 0.2, s1: 1.1, life: 1, a: 0.45 }); R.kick(0.1); break;
      case 'tntlit': fx.sparks(e.x, e.y + 0.4, z, { n: 14, speed: 4 }); break;
      case 'chime': burst(6, CHIMC[e.i].map((c) => c * 1.7), 0.9, 0.8); fx.ring(e.x, e.y, 0.2, 1.1, M2.CHIME_COL[e.i]); break;
      case 'chimedone': burst(24, [1.4, 1.2, 0.7], 1.1, 3); R.flash(e.x, e.y + 0.6, 1.2, 16, 0xffe0a0, 1.4, 12); fx.ring(e.x, e.y, 0.2, 3.5, 0xffe0a0); break;
      case 'chimebad': fx.dust(e.x, e.y - 0.6, 0, { n: 5, s0: 0.3, s1: 1.2, life: 1.2, a: 0.35 }); R.shake(0.2); break;
      case 'rathit': fx.debris(e.x, e.y, z, { gold: true, n: 6, speed: 4, size: 0.08 }); burst(5, [1.4, 1.1, 0.5]); break;
      case 'ratrobbed': case 'ratgone': fx.dust(e.x, e.y, z, { n: 9, s0: 0.4, s1: 1.6, life: 1.5, a: 0.5 }); if (e.k === 'ratrobbed') burst(14, [1.5, 1.2, 0.5], 1, 1.4); break;
      case 'lever': fx.dust(e.x, e.y, 0, { n: 3, s0: 0.15, s1: 0.6, life: 0.9, a: 0.3 }); R.kick(0.1); break;
      case 'cartcrash': fx.debris(e.x, e.y, z, { gold: true, n: 14, speed: 6, size: 0.1 }); fx.debris(e.x, e.y, z, { n: 10, speed: 5 }); fx.sparks(e.x, e.y, z, { n: 18, speed: 7 }); fx.dust(e.x, e.y, z, { n: 8 }); R.shake(0.45); break;
      case 'cast': case 'nobite': fx.splash(e.x, e.y - 0.1, 0, 0.15); break;
      case 'bite': fx.splash(e.x, e.y - 0.1, 0, 0.45); break;
      case 'fish': fx.splash(e.x, e.y - 0.2, 0, 0.9); burst(8, rgb(FISH[e.id][2], 1.6)); break;
      case 'shrine': burst(22, [0.6, 1.6, 1.4], 1.1, 1.8); R.flash(e.x, e.y + 0.4, 1.2, 14, 0x7affe0, 1.3, 11); fx.ring(e.x, e.y, 0.1, 2.4, 0x7affe0); break;
      case 'bought': burst(8, [1.4, 1.1, 0.5]); break;
      case 'stew': burst(8, [1.4, 0.8, 0.4]); for (let i = 0; i < 4; i++) fx.dust(e.x, e.y + 0.3, 0, { n: 1, s0: 0.2, s1: 1, life: 1.8, vy: 1.2, a: 0.3, col: [0.9, 0.9, 0.9] }); break;
      case 'buff': burst(16, BUFC[e.b].map((c) => c * 1.7 + 0.1), 1, 1.3); R.flash(e.x, e.y, 1.2, 10, BUFFS[e.b].hex, 0.9, 9); fx.ring(e.x, e.y, 0.3, 1.8, BUFFS[e.b].hex); break;
      case 'lamplit': burst(8, [1.5, 1, 0.45], 0.9, 0.7); fx.sparks(e.x + 0.36, e.y, 0, { n: 8, speed: 2.4, grav: 2, s: 0.08 }); R.flash(e.x + 0.3, e.y, 0.6, 9, 0xffa850, 0.6, 8); break;
      case 'alllamps': burst(26, [1.5, 1.1, 0.5], 1.2, 3.5); R.flash(e.x, e.y, 1.5, 18, 0xffc070, 1.8, 16); break;
      case 'critter': burst(12, rgb(CRITTERS[e.id][3], 1.7), 0.9, 1); break;
      case 'bounce': fx.dust(e.x, e.y, 0.2, { n: 5, s0: 0.2, s1: 0.9, life: 0.9, a: 0.35, col: [1, 0.7, 0.6] }); fx.ring(e.x, e.y + 0.1, 0.2, 1.3, 0xff9a80, false); break;
      case 'wisp': burst(10, [0.6, 1.2, 1.7]); break;
      case 'wispdone': burst(26, [0.6, 1.3, 1.8], 1.1, 2); R.flash(e.x, e.y, 1, 12, 0x7ad8ff, 1.2, 10); break;
      case 'tremor': R.shake(0.8); for (let i = 0; i < 9; i++) fx.dust(e.x + (Math.random() - 0.5) * 14, e.y + 3.5 + Math.random() * 2, z, { n: 1, s0: 0.2, s1: 1, life: 1.8, vy: -2, a: 0.4, grav: 3 }); break;
      case 'chirp': if (this.cy) for (let i = 0; i < 3; i++) fx.glint(this.cy.x + (Math.random() - 0.5) * 0.3, this.cy.y + 0.25, 0.7, 0.45, [1.6, 1.4, 0.5]); break;
      case 'sweep': R.flashScreen.set(1, 0.8, 0.4, CALM.on ? 0.06 : 0.14); break;
    }
  }
}

// ------------------------------------------------------------------ portraits for the journal and the store
// One at a time into a small target, on the renderer's own context, cached as data URLs. A locked one is a silhouette.
export class Portraits {
  constructor(renderer, R) { this.r = renderer; this.R = R; this.cache = new Map(); this.q = []; }
  make(kind, id) {
    const o = kind === 'critter' ? M2.critter(id) : kind === 'mineral' ? M2.mineral(id) : kind === 'fish' ? M2.fish(id) : kind === 'relic' ? MD.relic(id) : kind === 'ware' ? M2.ware(id) : kind === 'buff' ? M2.buffOrb(id, BUFFS[id].hex) : kind === 'geode' ? M2.geodeShut(id, 1) : M2.canary();
    if (kind === 'critter' && CRITTERS[id][2] === 'flutter') { o.wL.rotation.x = 0.55; o.wR.rotation.x = -0.55; const t = new THREE.Group(); t.add(o.group); t.rotation.set(0.75, 0, 0); const u = new THREE.Group(); u.add(t); return u; }
    if (kind === 'critter' && [7, 10, 12].includes(id)) { const t = new THREE.Group(); t.add(o.group); t.rotation.set(0.95, 0, 0); const u = new THREE.Group(); u.add(t); return u; }
    return obj(o);
  }
  get(kind, id, locked) {
    const key = `${kind}:${id}:${locked ? 1 : 0}`;
    if (this.cache.has(key)) return this.cache.get(key);
    let url = ''; try { url = this.shoot(kind, id, locked); } catch (e) { console.warn('portrait', key, e); }
    this.cache.set(key, url); return url;
  }
  rig() {
    const N = 176, r = this.r;
    if (!this.scene) {
      this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(26, 1, 0.05, 30);
      const k = new THREE.DirectionalLight(0xfff0d8, 3.4); k.position.set(2, 3, 4); const b = new THREE.DirectionalLight(0x7ab0ff, 2.6); b.position.set(-3, 1.5, -3); this.scene.add(k, b, new THREE.HemisphereLight(0x9a8a78, 0x2a221a, 1.7));
      this.rt = new THREE.WebGLRenderTarget(N, N, { samples: 4, type: THREE.HalfFloatType }); this.buf = new Uint16Array(N * N * 4);
      this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = N; this.dark = new THREE.MeshBasicMaterial({ color: 0x54422e });
      if (r.parent) this.scene.environment = r.parent.environment || null;
    }
  }
  // a miner's head and shoulders: borrow their body for a moment, then put it back where it was
  face(id, locked) {
    const d = this.R.miner(id), par = d.root.parent, p = d.root.position.clone(), q = d.root.quaternion.clone(), yaw = d.yaw, z = d.z, vis = d.root.visible; if (!d.body) return ''; d.root.visible = true;
    this.rig(); d.yaw = 0; for (let i = 0; i < 3; i++) d.update(0.05, { x: 0, y: 0, z: 0, yaw: 0, face: 1, vx: 0, vy: 0, ground: true, pickF: -1, throwF: -1, aim: 0 });
    const holder = new THREE.Group(); holder.add(d.root); holder.rotation.y = -0.95; this.scene.add(holder); const y = 1.52 * d.root.scale.x; this.cam.position.set(0, y + 0.06, 1.75); this.cam.lookAt(0, y, 0);
    const url = this.snap(locked); this.scene.remove(holder); d.yaw = yaw; d.z = z; d.root.visible = vis; d.root.position.copy(p); d.root.quaternion.copy(q); if (par) par.add(d.root); else holder.remove(d.root); return url;
  }
  shoot(kind, id, locked) {
    if (kind === 'miner') return this.face(id, locked);
    this.rig();
    const o = this.make(kind, id), bb = new THREE.Box3().setFromObject(o), c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3());
    const holder = new THREE.Group(); o.position.sub(c); holder.add(o); holder.rotation.y = kind === 'mineral' || kind === 'relic' || kind === 'ware' ? -0.35 : kind === 'critter' && /scuttle|crawl/.test(CRITTERS[id][2]) ? -0.9 : -0.55; this.scene.add(holder);
    const d = Math.max(Math.hypot(s.x, s.z) * 0.86, s.y, 0.12) * 0.5 / Math.tan(THREE.MathUtils.degToRad(13)) * 1.22; this.cam.position.set(0, d * 0.22, d); this.cam.lookAt(0, 0, 0);
    const url = this.snap(locked); this.scene.remove(holder); return url;
  }
  snap(locked) {
    const N = 176, r = this.r;
    this.scene.overrideMaterial = locked ? this.dark : null;
    const old = r.getRenderTarget(), col = r.getClearColor(new THREE.Color()), al = r.getClearAlpha(), au = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    r.setRenderTarget(this.rt); r.setClearColor(0x000000, 0); r.clear(); r.render(this.scene, this.cam);
    r.readRenderTargetPixels(this.rt, 0, 0, N, N, this.buf);
    r.setRenderTarget(old); r.setClearColor(col, al); r.shadowMap.autoUpdate = au;
    const img = new ImageData(N, N), D = img.data, H = THREE.DataUtils.fromHalfFloat, tm = (v) => { v = Math.max(0, v); v = v * (2.51 * v + 0.03) / (v * (2.43 * v + 0.59) + 0.14); return Math.pow(Math.min(1, v), 1 / 2.2) * 255; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = ((N - 1 - y) * N + x) * 4, b = (y * N + x) * 4, A = Math.min(1, H(this.buf[a + 3])); D[b] = tm(H(this.buf[a])); D[b + 1] = tm(H(this.buf[a + 1])); D[b + 2] = tm(H(this.buf[a + 2])); D[b + 3] = A * 255; }
    this.cv.getContext('2d').putImageData(img, 0, 0);
    return this.cv.toDataURL('image/png');
  }
}

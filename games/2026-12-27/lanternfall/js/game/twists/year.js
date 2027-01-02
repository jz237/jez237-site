// The Almanac: each room has its own time of year. A vane on a post shows it; one hit turns it a quarter, and a ring of change runs out through the room. year-engine.js does the turning, year-vane.js the vanes, season-growth.js what grows. Here: where the vanes hang, and what a season does for you and against you.
// Winter slows the machines and their shots, and your boost. Spring brings light back, and their wards. Summer whets the lamp weapons, and shortens their wind-ups. Autumn dulls their eyes, and its wind takes hold of everything that flies.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, rng, smooth } from '../../core/noise.js';
import { outside } from '../../world/zones.js';
import { yearEngine } from './year-engine.js'; import { seat, TINT } from './year-vane.js';
const V = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3(), T = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), WARM = new THREE.Color(1, .72, .30);
const REST = 5, SLOW = .2, BOOST = .3, BUD = 12, BUDS = 3, GALE = 8, LAMP = new Set(['prism', 'auger', 'arc', 'tidebow', 'halo', 'kindle', 'chorus', 'drawstring', 'parasol', 'burningglass', 'elsewhere']);
const COLD = [40, 32], vec = a => new THREE.Vector3(a[0], a[1], a[2]);
// A light bud: seven petals round a small flame. They open as it ripens
function budMesh(gfx) {
  const p = [], n = [], u = [], k = [], ix = []; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), rows = 5; for (let j = 0; j <= rows; j++) for (const e of [-1, 0, 1]) { p.push(e, j / rows, 0); n.push(c, .3, s); u.push(e * .5 + .5, j / rows); k.push(c, s, i / 7, 0); } const o = i * (rows + 1) * 3; for (let j = 0; j < rows; j++) for (let e = 0; e < 2; e++) { const q = o + j * 3 + e; ix.push(q, q + 1, q + 4, q, q + 4, q + 3); } }
  const b = new THREE.IcosahedronGeometry(1, 1), P = b.attributes.position.array, o = p.length / 3; for (let i = 0; i < P.length / 3; i++) { p.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); n.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); u.push(0, 0); k.push(0, 0, 0, 1); ix.push(o + i); }
  const g = new THREE.BufferGeometry(); for (const [name, a, c] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['aK', k, 4]]) g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(a), c)); g.setIndex(ix); const I = new THREE.InstancedBufferAttribute(new Float32Array(BUDS * 4), 4); I.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aI', I);
  const mat = gfx.gMaterial({ name: 'year-bud', side: THREE.DoubleSide, attributes: 'in vec4 aK,aI;', varyings: 'vec4 vK; vec2 vI;', // aI.x: ripeness 0..1
    vertex: 'vK=aK;vI=aI.xy;float r=aI.x,o=smoothstep(.72,1.,r);if(aK.w<.5){float t=position.y,bow=sin(t*2.9)*(.20+.10*r)+t*t*(1.3*o-.16);float w=sin(pow(t,.8)*3.0)*.17+.012;vec3 d=vec3(aK.x,0.,aK.y),s=vec3(-aK.y,0.,aK.x);pos=d*(bow+.02-abs(position.x)*.03)+s*position.x*w*(1.+o*.6)+vec3(0.,t*(1.-.45*o)-.1,0.);nrm=normalize(d+vec3(0.,.6*t+o,0.));}else pos=position*vec3(.13,.19,.13)*(.4+.9*r)+vec3(0.,.34,0.);',
    surface: 'if(vK.w<.5){s.albedo=mix(vec3(.30,.48,.14),mix(vec3(.94,.52,.68),vec3(.97,.84,.86),vUv.y),smoothstep(.02,.35,vUv.y));s.rough=.5;s.sss=1.;float th=1.-abs(vUv.x-.5)*1.4;s.emissive+=vec3(1.,.52,.20)*vI.x*vI.x*(.9*th*smoothstep(1.05,.2,vUv.y)+.12)*(1.+.4*uBeat);}else{s.albedo=vec3(.3);s.emissive+=vec3(1.,.66,.26)*(.5+7.*vI.x);}' });
  const m = new THREE.InstancedMesh(g, mat, BUDS); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; m.userData.keep = true; gfx.gScene.add(m); return { m, I };
}
export function createYear(G) {
  const gfx = G.gfx, E = yearEngine(G); let level = null, lines = [], boostWas = 1, buds = [], budT = 4, mesh = null, dmg0 = null, dmg1 = null, bendOn = false, gust = 0, rnd = Math.random; const at = { k: -1 };
  const seen = () => G.save.progress.seen, teach = (k, text, sub) => { const s = seen(); if (!s || G.demo || (s[k] || 0) >= 1) return; s[k] = 1; G.events.emit('toast', { text, sub, tone: 'info', time: 6 }); };
  // the season of a place that has settled in (or has more than half turned), or -1 in the passages
  const seasonAt = p => { for (const R of E.rooms) if (outside(R.z, p.x, p.y, p.z) < 0) return R.q.t < 1 && R.q.t < .5 ? R.q.from : R.q.k; return -1; };
  const rests = v => G.time - v.last < REST || v.zone.q.t < 1;
  function strike(v, p) {
    const R = v.zone, now = G.time; if (rests(v)) { G.audio.play('armor', { pos: v.pos, gain: .4, rate: 1.5 }); return 'absorb'; } v.last = now; v.struck = 1; G.audio.play('year-vane', { pos: v.pos }); G.fx.sparks(p || v.pos, v.dir, 12, { color: TINT[(R.q.k + 1) % 4], speed: 9, life: .6 }); E.turn(R.z, null, { from: v.pos }); return 'worked';
  }
  function hangAll() {
    const keep = [...level.chimes.map(c => [vec(c.pos), 12]), ...level.wells.map(w => [vec(w.pos), 10]), ...level.caches.map(c => [vec(c.pos), 7]), [vec(level.start.pos), 14], ...[level.gate, level.exitGate].filter(Boolean).map(g => [vec(g.pos), 13])], L = level.edges.flatMap(e => e.pts.slice(1).map((q, i) => [vec(e.pts[i]), vec(q)]));
    for (const R of E.rooms) { if (['start', 'well', 'cache', 'warden'].includes(R.z.role)) continue; /* the Old Year hangs his own, and no other warden wants a post in his way */ const s = seat(G, level, R.z, L, keep, rnd); if (!s) { if (R.z.role !== 'exit') console.info('year: no place for a vane in ' + R.id); continue; } R.vane = E.hang(R, { pos: s.pos, foot: s.foot, dir: s.dir, onHit: strike, rests }); keep.push([s.pos, 8]); }
  }
  // The ring wind of autumn: round the middle of the room, strongest half way out
  function wind(p, out) { for (const R of E.rooms) { if (R.q.k !== 3 && !(R.q.t < 1 && R.q.from === 3)) continue; const z = R.z, d = outside(z, p.x, p.y, p.z); if (d > 0) continue; const x = p.x - z.pos[0], y = p.z - z.pos[2], l = Math.hypot(x, y); if (l < .5) return 0; const k = smooth(2, z.r * .4, l) * smooth(0, -6, d) * (R.q.k === 3 ? R.q.t : 1 - R.q.t); out.set(-y / l, .06, x / l); return k * GALE * (1 + .25 * gust); } return 0; }
  function bend(b, dt, slow) { const w = wind(b.pos, T); if (!w) return; if (slow) b.vel.addScaledVector(T, w * .9 * dt); else b.dir.addScaledVector(T, w * 3.2 * dt / Math.max(40, b.speed)).normalize(); }
  // ---- light buds ----
  function sprout() {
    const P = G.player.pos, R = E.room(G.rooms.here); if (!R || R.q.k !== 1 || R.q.t < 1) return; const o = growthOf(R); if (!o?.n) return; let best = -1, bs = 1e9; for (let i = 0; i < 26; i++) { const j = Math.floor(rnd() * o.n), x = o.b[j * 5], y = o.b[j * 5 + 1], z = o.b[j * 5 + 2]; V.set(x, y, z); G.world.normal(V, N); W.copy(V).addScaledVector(N, 2.6); const d = W.distanceTo(P); if (d < 9 || d > 52 || G.world.air(W.x, W.y, W.z) < 1.7) continue; const s = Math.abs(d - 20) + (G.world.clear(P, W, .5, true) ? 0 : 25) + (V.sub(P).normalize().dot(G.player.fwd) > 0 ? 0 : 12); if (s < bs) { bs = s; best = j; } } if (best < 0) return;
    V.set(o.b[best * 5], o.b[best * 5 + 1], o.b[best * 5 + 2]); G.world.normal(V, N); const b = { p: V.clone().addScaledVector(N, .15), n: N.clone().lerp(UP, .2).normalize(), t: 0, i: R.i, drop: null, m: new THREE.Matrix4(), tip: null }; Q.setFromUnitVectors(UP, b.n); b.m.compose(b.p, Q, S.set(1.9, 1.9, 1.9)); b.tip = b.p.clone().addScaledVector(b.n, 1.5); buds.push(b); teach('year-bud', 'A light bud is opening', 'Spring gives light back. Fly to the bud and take what it lets go.');
  }
  const growthOf = R => E.growth.rooms.find(o => o.i === R.i);
  function grow(dt) {
    for (let i = buds.length - 1; i >= 0; i--) { const b = buds[i]; b.t += dt; if (b.t > 3 && !b.drop && !b.gone) { b.drop = G.pickups.drop('light', b.tip.clone().addScaledVector(b.n, .5), b.n.clone().multiplyScalar(2.2)); b.gone = true; G.audio.play('season-spring', { pos: b.tip, gain: .35, rate: 1.6 }); G.fx.burst(b.tip, TINT[1], 14, 5, { life: 1.4 }); G.weapons.pop?.(b.tip, WARM, 2.6, .8); } if (b.gone && (!G.pickups.list.includes(b.drop) || b.t > 40)) { b.out = (b.out || 0) + dt; if (b.out > 1.2) buds.splice(i, 1); } if (b.t < 40) { const k = Math.min(1, b.t / 3) * (b.gone ? .35 : 1); gfx.addLight(b.tip, WARM, 34 * k, 10); } }
  }
  gfx.preRender.push(() => { if (!mesh) return; const m = mesh.m; if (G.level !== level || !buds.length) { m.count = 0; m.visible = false; return; } let n = 0; for (const b of buds) { if (n >= BUDS) break; const k = Math.min(1, b.t / 3), z = b.out ? Math.max(.01, 1 - b.out / 1.2) : 1; M.copy(b.m).scale(S.set(z, z, z)); m.setMatrixAt(n, M); mesh.I.setXYZW(n, b.gone ? 1 : k * .93, 0, 0, 0); n++; } m.count = n; m.visible = n > 0; m.instanceMatrix.needsUpdate = mesh.I.needsUpdate = true; });
  // ---- for you and against you ---- whatever others move is only given or taken back a little, so nothing has to be undone
  function machines(dt) {
    const k0 = at.k, C = G.enemies; for (const e of C.list) {
      if (!e.alive) continue; const k = e.pos === undefined ? -1 : seasonAt(e.pos); if (k < 0) continue;
      if (k === 0) { if (!e.friend) e.pos.addScaledVector(e.vel, -SLOW * dt); }
      else if (k === 1) { if (e.ward > 0 && e.ward < e.wardMax) e.ward = Math.min(e.wardMax, e.ward + 14 * dt); if (e.noWard > C.time + .5) e.noWard = C.time + .5; }
      else if (k === 2) { if (e.state === 'wind' && !e.friend) e.t += dt * .11; }
      else { if (!e.awake && e.T && e.d > e.T.wake * .5) e.aware = Math.min(e.aware, .05); const w = wind(e.pos, T); if (w && !e.held) e.vel.addScaledVector(T, w * 1.1 * dt / (e.T?.mass || 1)); }
    }
    const L = G.weapons.shots, n = G.weapons.shotCount(); for (let i = 0; i < n; i++) { const s = L[i]; if (s.friend) continue; const k = seasonAt(s.pos); if (k === 0) s.pos.addScaledVector(s.vel, -SLOW * dt); else if (k === 3 && s.kind !== 2) { const w = wind(s.pos, T); if (w) s.vel.addScaledVector(T, w * 1.2 * dt); } }
  }
  function ship(dt) {
    const P = G.player, k = at.k = seasonAt(P.pos), up = P.boost - boostWas; if (!P.alive) return; if (k === 0 && !P.boosting && up > 0 && up <= dt / 4.2 * 1.05) P.boost -= up * BOOST; boostWas = P.boost;
    if (k === 1 && P.light < (G.mods.has('patient') ? P.lightMax : P.lightMax * .6)) P.refuel(5 * G.mods.get('regen') * dt);
    if (k === 3 && !G.ride?.on) { const w = wind(P.pos, T); if (w) P.vel.addScaledVector(T, w * 2.35 * dt * .85 * (1 + .6 * (G.weapons.sail || 0)) /* an open Parasol is a sail */); }
    if (k === 1 && G.state === 'play') { if ((budT -= dt) <= 0) { budT = BUD; if (buds.length < BUDS && G.director.phase !== 'fall') sprout(); } } else budT = Math.min(BUD, Math.max(budT, 3));
  }
  return {
    get vanes() { return E.vanes.list; }, get buds() { return buds; }, engine: E, seasonAt, wind,
    load(l) {
      level = l; rnd = rng((l.seed ^ 0x7ea2) >>> 0); E.load(l); mesh ||= budMesh(gfx); hangAll(); buds = []; budT = 4; boostWas = 1;
      // the lamp weapons are ground sharper by the sun: asked for at every strike, so the bench and the boons may count as they like
      dmg0 = G.mods.dmg; dmg1 = kind => dmg0(kind) * (at.k === 2 && LAMP.has(String(kind || '').split('-')[0]) ? 1.25 : 1); G.mods.dmg = dmg1; if (!G.weapons.bend) { G.weapons.bend = bend; bendOn = true; }
    },
    update(dt) { if (!level) return; E.update(dt); if (dt <= 0) return; gust = damp(gust, Math.sin(G.time * .7) * Math.sin(G.time * .31), 2, dt); ship(dt); machines(dt); grow(dt); if (G.rooms.here && G.time > 12 && E.vanes.list.some(v => v.zone.z === G.rooms.here && v.pos.distanceTo(G.player.pos) < 45)) teach('year', 'This room keeps a season', 'Shoot the vane on its post and the next one comes in.'); },
    reset() { if (dmg0 && G.mods.dmg === dmg1) G.mods.dmg = dmg0; dmg0 = dmg1 = null; if (bendOn && G.weapons?.bend === bend) G.weapons.bend = null; bendOn = false; buds = []; if (mesh) { mesh.m.count = 0; mesh.m.visible = false; } level = null; at.k = -1; E.reset(); }
  };
}

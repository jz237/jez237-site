// Open ground: hands the sky, the sun, the clouds and the far land to the renderer, moves the day on, and says kindly where the country ends. Wakes only for a hollow with `land`.
//   on · land.at(x, z): height of the far ground · sun: unit vector toward it · hour: its height in degrees · setHour(deg) · setStep(i, seconds): cross over to hour i of the land · night 0..1
//   sunAt(pos) 0..1, the same answer the picture gives · skyAt(pos) 0..1 · cloudAt(pos) 0..1 (1: no cloud) · clouds[i] = { x, z, rx, rz, vx, vz, hold } · edge 0..1: how much the round wind has hold of the ship · out(pos): metres to the end of the country, below 0 inside
import * as THREE from '../../vendor/three.module.min.js';
import { openPasses } from '../render/outdoors.js'; import { FN, DEG, sunDir } from '../world/land.js'; import { hourAt } from '../world/land/hours.js'; import { clamp, smooth } from '../core/noise.js';
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
export function createOpen(G) {
  const gfx = G.gfx; let P = null, level = null, def = null, far = [], tex = [], light = null, told = 0, k = 0, side = 1, was = null, base = null, lit = 99, cross = null, stats = {}; const T = {};
  const O = {
    get on() { return !!level; }, get land() { return G.world.land; }, get edge() { return k; }, get passes() { return P; }, get hour() { return T.e ?? 90; }, get night() { return smooth(1, -3, T.e ?? 90); }, get stats() { return stats; }, sun: new THREE.Vector3(0, 1, 0), far, clouds: [], air: T,
    load(l) {
      if (!l.land || !G.world.opened) return; level = l; def = l.open; P ||= openPasses(gfx); const m = G.world.opened, U = P.U; light = m.light; told = 0; k = 0; cross = null;
      const h = new Uint16Array(FN * FN * 4), H = THREE.DataUtils.toHalfFloat; for (let i = 0; i < h.length; i++) h[i] = H(m.grid[i]); const a = new THREE.DataTexture(h, FN, FN, THREE.RGBAFormat, THREE.HalfFloatType); a.minFilter = a.magFilter = THREE.LinearFilter; a.needsUpdate = true; U.tFarG.value = a;
      const b = new THREE.Data3DTexture(light.d, ...light.n); b.format = THREE.RGBAFormat; b.type = THREE.UnsignedByteType; b.minFilter = b.magFilter = THREE.LinearFilter; b.needsUpdate = true; U.tSky.value = b; U.uSkyN.value.set(...light.n, light.s); tex = [a, b]; U.uWorld.value.set(...(def.world || [-.74, .36, -.62])).normalize(); let tris = 0;
      for (const f of m.far) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(f.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(f.nor, 4, true)); g.setAttribute('aData', new THREE.BufferAttribute(f.dat, 4, true)); g.setIndex(new THREE.BufferAttribute(f.ind, 1)); g.computeBoundingSphere(); tris += f.ind.length / 3; const o = new THREE.Mesh(g, gfx.terrainMaterial); o.name = 'far ground'; o.matrixAutoUpdate = false; gfx.gScene.add(o); far.push(o); }
      stats = { farTriangles: tris, times: m.times, voxels: l.n[0] * l.n[1] * l.n[2], light: light.d.length, grid: h.length * 2 };
      O.clouds.length = 0; for (const c of def.clouds || []) O.clouds.push({ x: c[0], z: c[1], rx: c[2], rz: c[3], vx: 3.2, vz: 1.6, hold: 0 });
      was = gfx.other; gfx.other = new Map([...(was || []), [gfx.P.light, P.light], [gfx.P.vol, P.vol]]); gfx.camera.far = 5200; gfx.camera.updateProjectionMatrix(); base = gfx.staticData ? gfx.staticData.slice() : null; lit = 99; O.setHour(def.steps?.[0] ?? 14);
    },
    setHour(e) {
      if (!P) return; hourAt(e, T); const U = P.U, n = O.night; U.uTop.value.set(...T.top); U.uBelt.value.set(...T.belt); U.uRim.value.set(...T.rim); U.uRimS.value.set(...T.rimS); U.uAirK.value.set(T.stars, G.save.settings.reducedFlash ? 0 : 1, n > .5 ? 1 : 0, 1 - n); U.uAmbK.value = T.amb; U.uDustK.value = T.dust;
      // when the sun is gone the pale world lights the land, from its own side and more weakly; between the two there is a moment with neither
      const s = n > .5 ? U.uWorld.value.toArray() : sunDir(def.az, Math.max(e, .4)); O.sun.set(...s); U.uSunD.value.copy(O.sun); const dim = n > .5 ? smooth(.5, 1, n) : 1 - smooth(0, .5, n); U.uSunC.value.set(...T.sunC).multiplyScalar(dim); U.uSunE.value.set(clamp(e, 0, DEG) / DEG, .55 / DEG, Math.tan(e * Math.PI / 180), 0); U.uCloudD.value = Math.min(1000, 165 / Math.max(.05, O.sun.y));
      if (Math.abs(lit - e) > 1.6 || (lit > 0) !== (e > 0)) { lit = e; warmth(); }
    },
    setStep(i, seconds = 12) { const to = def?.steps?.[i]; if (to == null) return; if (!seconds) { cross = null; O.setHour(to); } else cross = { from: T.e, to, t: 0, s: seconds }; },
    update(dt) {
      if (!level) return; if (cross) { cross.t = Math.min(1, cross.t + dt / cross.s); O.setHour(cross.from + (cross.to - cross.from) * smooth(0, 1, cross.t)); if (cross.t >= 1) cross = null; }
      const C = P.U.uCloud.value; for (let i = 0; i < 6; i++) { const c = O.clouds[i]; if (!c) { C[i].set(0, 0, 0, 1); continue; } if (c.hold <= 0) { c.x += c.vx * dt; c.z += c.vz * dt; const r = 430; if (c.x > r) c.x -= 2 * r; if (c.z > r) c.z -= 2 * r; if (c.x < -r) c.x += 2 * r; if (c.z < -r) c.z += 2 * r; } C[i].set(c.x, c.z, c.rx, c.rz); }
      P.U.uLampOut.value += (1 - .72 * O.sunAt(G.player.pos) * (1 - O.night) - P.U.uLampOut.value) * Math.min(1, dt * 2.5); roundWind(dt); casts();
    },
    out: p => def ? def.edge.out(p.x, p.z) : -99,
    skyAt: p => cell(p, 3) / 255,
    cloudAt(p) { let v = 1; const s = O.sun, y = Math.max(s.y, .07), x = p.x - s.x / y * p.y, z = p.z - s.z / y * p.y; for (const c of O.clouds) { const a = (x - c.x) / c.rx, b = (z - c.z) / c.rz, r = a * a + b * b; if (r < 2) v *= 1 - .9 * smooth(1.25, .75, r); } return v; },
    // Along the ray to the sun through the rock, blast holes and all; outside the volume the far grid knows
    sunAt(p) { if (!level || O.night > .5) return 0; const F = G.world.field, s = O.sun, tan = s.y / Math.hypot(s.x, s.z), h = F.hi, o = F.o; let t = 1.5; for (let i = 0; i < 60; i++) { const x = p.x + s.x * t, y = p.y + s.y * t, z = p.z + s.z * t; if (y > h[1] || x < o[0] || z < o[2] || x > h[0] || z > h[2]) return tan > F.land.low(x, y, z) ? O.cloudAt(p) : 0; const d = F.sample(x, y, z); if (d < 0) return 0; t += Math.max(.8, d); } return O.cloudAt(p); },
    reset() { if (!level) return; level = null; for (const o of far) { o.removeFromParent(); o.geometry.dispose(); } far.length = 0; for (const t of tex) t.dispose(); tex = []; gfx.other = was; was = null; gfx.camera.far = 700; gfx.camera.updateProjectionMatrix(); light = base = null; k = 0; cross = null; O.clouds.length = 0; T.e = undefined; }
  };
  const cell = (p, c) => { if (!light) return 0; const o = level.origin, n = light.n, i = Math.round((p.x - o[0]) / light.s), j = Math.round((p.y - o[1]) / light.s), l = Math.round((p.z - o[2]) / light.s); if (i < 0 || l < 0 || i >= n[0] || l >= n[2] || j >= n[1]) return c === 3 ? 255 : 0; return light.d[4 * (i + n[0] * (Math.max(0, j) + n[1] * l)) + c]; };
  // The end of the country: a wind that goes round it. It takes the nose and the way of the ship together, first along the edge and then home. It never stops the ship and never fights the hand: a pilot who holds against it flies along the edge
  function roundWind(dt) {
    const p = G.player.pos, v = G.player.vel, o = def.edge.out, d = o(p.x, p.z); k = smooth(0, 40, d); const gust = smooth(-34, 14, d); P.U.uGust.value.w = gust; if (gust > 0) { const gx = o(p.x + 4, p.z) - o(p.x - 4, p.z), gz = o(p.x, p.z + 4) - o(p.x, p.z - 4), l = Math.hypot(gx, gz) || 1; P.U.uGust.value.x = -gz / l * side; P.U.uGust.value.y = gx / l * side; } if (k > 0 && G.state === 'play') {
      let ux = o(p.x + 4, p.z) - o(p.x - 4, p.z), uz = o(p.x, p.z + 4) - o(p.x, p.z - 4); const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l; const cr = ux * v.z - uz * v.x; if (Math.abs(cr) > 2) side = cr > 0 ? 1 : -1; const tx = -uz * side, tz = ux * side, wx = tx * (1 - k) - ux * (.35 + k), wz = tz * (1 - k) - uz * (.35 + k), F = G.player.fwd, out = F.x * ux + F.z * uz, flat = Math.hypot(F.x, F.z);
      if (flat > .15 && out > -.35) { let e = Math.atan2(-wx, -wz) - Math.atan2(-F.x, -F.z); e = Math.atan2(Math.sin(e), Math.cos(e)); G.player.quat.premultiply(Q.setFromAxisAngle(UP, clamp(e * 1.6, -1.5, 1.5) * k * dt)); G.player.axes(); v.applyQuaternion(Q); }
      const vo = v.x * ux + v.z * uz; if (vo > 0) { const c = Math.min(vo, (vo * 6 + 95) * k * k * dt); v.x -= ux * c; v.z -= uz * c; } v.x += tx * 9 * k * dt; v.z += tz * 9 * k * dt; if (k > .12 && !(told & 1)) { told |= 1; G.events.emit('toast', { text: 'The wind goes round this country. It will bring you back.', sub: 'The round wind', tone: 'info' }); }
    }
    const top = smooth(...def.edge.roof, p.y); if (top > 0 && G.state === 'play') { if (v.y > 0) v.y -= v.y * Math.min(1, dt * 9 * top); v.y -= top * 16 * dt; if (top > .3 && !(told & 2)) { told |= 2; G.events.emit('toast', { text: 'The air is too thin to carry you any higher.', sub: 'The top of the sky', tone: 'info' }); } }
  }
  // Sunlit ground gives its colour to the bounced light. Asked again whenever the sun has moved by two degrees
  function warmth() { const D = gfx.staticData; if (!D || !base) return; const n = gfx.giN, S = gfx.giSize, o = level.origin, c = P.U.uSunC.value.toArray(), a = def.albedo || level.palette.cover, F = G.world.field, e = P.U.uSunE.value.x * 255, night = O.night > .5; for (let z = 0, q = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++, q += 4) { V.set(o[0] + (x + .5) * S, o[1] + (y + .5) * S, o[2] + (z + .5) * S); D[q] = base[q]; D[q + 1] = base[q + 1]; D[q + 2] = base[q + 2]; D[q + 3] = Math.max(base[q + 3], Math.min(1, cell(V, 3) / 80)); if (Math.abs(F.sample(V.x, V.y, V.z)) > S * .8) continue; const u = night ? cell(V, 3) / 255 : e > cell(V, 0) && !(e > cell(V, 1) && e < cell(V, 2)) ? 1 : 0; if (u > .02) for (let i = 0; i < 3; i++) D[q + i] += c[i] * a[i] * u * .040; } gfx.staticDirty = true; }
  // What flies throws a long shadow: the ship, and the nearest of whatever else is about
  const near = []; function casts() { const C = P.U.uCast.value, p = G.player.pos; C[0].set(p.x, p.y, p.z, 1.5); near.length = 0; for (const t of G.targets) { if (!t.alive || t.kind === 'crystal' || t.kind === 'prop') continue; const d = t.pos.distanceToSquared(p); if (d < 67600) near.push([d, t]); } near.sort((a, b) => a[0] - b[0]); for (let i = 1; i < 12; i++) { const t = near[i - 1]?.[1]; if (t) C[i].set(t.pos.x, t.pos.y, t.pos.z, Math.min(t.radius * .8, 9)); else C[i].w = 0; } }
  return O;
}

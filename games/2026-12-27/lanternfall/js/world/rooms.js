// What a room with a character does while you fly: its air closes round you over a second, its lights burn, its shafts of light stand where they were put, and it is named once.
// (The stone, the colours of the rock and the haze seen from outside are in worker.js, terrain.js and gfx.fillRooms; growth is in props-scatter.js.)
import * as THREE from '../../vendor/three.module.min.js';
import { locate, outside } from './zones.js'; import { clamp, rng } from '../core/noise.js';
const V = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, -1, 0), MAX = 24;
export function createRooms(G) {
  const gfx = G.gfx, at = { i: 0, w: 0 }, now = new Float32Array(16), want = new Float32Array(16), lamps = [], shafts = [], seen = new Set(); let level = null, airs = null, base = null, here = null, motes = null, moteK = 1, mesh = null, sA, sB, dusk = 0, flare = 0;
  // 0-2 fog, 3 fog density, 4-6 ambient, 7-9 lift, 10 exposure, 11-13 colour of the water, 14 how thick it is, 15 day: how much the shots and thin lines need a dark edge
  const airOf = (P, a = {}, L = null) => { const t = a.tint || [1, 1, 1], l = a.lift || P.lift || [1, 1, 1]; return new Float32Array([...(a.fog || P.fog), a.fogDensity ?? P.fogDensity, ...(a.amb || P.amb), l[0] * t[0], l[1] * t[1], l[2] * t[2], a.exposure ?? P.exposure ?? 1, ...(a.water || L?.color || [0, 0, 0]), a.murk ?? .03, a.day ?? P.day ?? 0]); };
  function build() {
    const g = new THREE.CylinderGeometry(1, 1, 1, 28, 6, true); g.translate(0, .5, 0); g.setAttribute('aS', sA = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4)); g.setAttribute('aC', sB = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4));
    // aS: radius where it starts, radius where it lands, length, brightness. aC: colour, softness
    const m = gfx.fxMaterial({ name: 'room-shaft', attributes: 'in vec4 aS,aC;', varyings: 'vec4 vS;vec4 vC;float vH;vec3 vAx;', vertex: 'float h=position.y,R=mix(aS.x,aS.y,h);pos=vec3(position.x*R,h*aS.z,position.z*R);nrm=normalize(vec3(position.x,(aS.x-aS.y)/aS.z,position.z));vS=aS;vC=aC;vH=h;vAx=normalize(M[1].xyz);',
      fragment: /* glsl */`
vec3 q=V-vAx*dot(V,vAx);float across=abs(dot(normalize(vNrm-vAx*dot(vNrm,vAx)),q/max(length(q),.02)));float e=pow(across,mix(1.2,5.,vC.a))*smoothstep(0.,.25,length(q));
float a=atan(vObj.z,vObj.x);float ray=.45+.55*smoothstep(.25,.8,vnoise(vec3(cos(a)*2.6+vSeed*9.,sin(a)*2.6,uTime*.06)));float dust=.55+.9*vnoise(vPos*.16-vec3(0.,uTime*.12,0.))*vnoise(vPos*.6+uTime*.1);
float w=smoothstep(0.,.03,vH)*pow(1.-vH*.86,1.4);c=vec4(vC.rgb*e*ray*dust*w*vS.w*soft(4.)*smoothstep(1.,9.,vDepth)*exp(-vDepth*.006),0.);` });
    mesh = new THREE.InstancedMesh(g, m, MAX); mesh.frustumCulled = false; mesh.count = 0; mesh.visible = false; mesh.renderOrder = 1; gfx.fScene.add(mesh);
  }
  const place = (z, p = [0, 0, 0], out = new THREE.Vector3()) => out.set(z.pos[0] + p[0] * z.rad[0], z.pos[1] + p[1] * z.rad[1], z.pos[2] + p[2] * z.rad[2]);
  // Steady colour poured into the bounce volume round a point, never into rock
  function pour(p, c, amount, r, rnd) { const n = Math.max(1, Math.min(14, Math.round(r / 2.2))), L = []; for (let i = 0; i < n * 3 && L.length < n; i++) { const d = rnd.dir(), q = r * Math.cbrt(rnd()) * (i ? 1 : 0), v = new THREE.Vector3(p.x + d[0] * q, p.y + d[1] * q, p.z + d[2] * q); if (G.world.sd(v.x, v.y, v.z) > 1) L.push(v); } for (const v of L) gfx.addGlow(v, c, amount / L.length); }
  function lights(z) {
    const rnd = rng(level.seed + z.i * 71); for (const l of z.light) {
      const c = new THREE.Color(...(l.color || z.look?.glow || level.palette.glow)), p = place(z, l.at), k = l.power ?? 1;
      if (l.kind === 'fill' || !l.kind) { pour(p, c, k * 1.2, l.r ?? z.r * .6, rnd); continue; }
      if (l.kind === 'lamp') { lamps.push({ p, c, k: k * 260, r: l.r ?? 40, shadow: !!l.shadow, beat: l.beat || 0, flicker: l.flicker || 0, ph: rnd() * 9 }); pour(p, c, k * .35, 5, rnd); continue; }
      // a shaft starts at the rock behind its place and runs until it meets rock again
      if (shafts.length >= MAX) continue; const d = new THREE.Vector3(...(l.dir || [0, -1, 0])).normalize(); if (l.from !== 'here') { V.copy(d).negate(); let b = G.world.raycast(p, V, 120); if (b < 0) b = 0; p.addScaledVector(V, Math.max(0, b - .5)); } let len = G.world.raycast(V.copy(p).addScaledVector(d, 2.5), d, l.long || 150); len = (len < 0 ? l.long || 60 : len) + 4; const r0 = l.wide ?? 4, r1 = r0 + len * (l.spread ?? .12), end = p.clone().addScaledVector(d, Math.max(2, len - 5));
      M.compose(p, Q.setFromUnitVectors(UP.set(0, 1, 0), d), S.set(1, 1, 1)); const i = shafts.length; mesh.setMatrixAt(i, M); sA.setXYZW(i, r0, r1, len, k * .30 * (l.ray ?? 1)); sB.setXYZW(i, c.r, c.g, c.b, clamp(l.soft ?? .5)); shafts.push({ a: p.clone(), dir: d.clone(), len, r0, r1, zone: z });
      lamps.push({ p: end.clone().addScaledVector(d, -Math.min(5, len * .2)), c, k: k * 230, r: l.r ?? 14 + r1 * 2.4, shadow: false, beat: l.beat || 0, flicker: l.flicker || 0, ph: rnd() * 9 }); pour(end, c, k * .9, r1 + 2, rnd); pour(p, c, k * .25, 2, rnd);
    }
  }
  // Every drawn frame, title screen included: the air where the camera is
  gfx.preRender.push(dt => {
    const L = gfx.level; if (!L?.zones?.length) return; if (airs !== L) { airs = L; base = airOf(L.palette, {}, L.liquid); for (const z of L.zones) z.airV = z.air ? airOf(L.palette, z.air, L.liquid) : base; now[3] = -1; }
    const c = gfx.camera.position, q = locate(L.zones, c.x, c.y, c.z, at), a = L.zones[q.i].airV, k = now[3] < 0 || gfx.reset ? 1 : 1 - Math.exp(-3.2 * dt); let still = true;
    for (let i = 0; i < 16; i++) { want[i] = base[i] + (a[i] - base[i]) * q.w; if (Math.abs(want[i] - now[i]) > 1e-6) still = false; now[i] += (want[i] - now[i]) * k; }
    const night = gfx.dusk || 0, bolt = gfx.flare || 0; /* 0..1: lightning far off, for one breath (twists/storm.js) */ if (!still || night !== dusk || bolt !== flare) { dusk = night; flare = bolt; const U = gfx.U, n = dusk, d = (1 - .78 * n) * (1 + 3.5 * flare), e = 1 + .42 * flare, f = 1 + 1.6 * flare; U.uFog.value.set((now[0] + (.010 - now[0]) * n) * f, (now[1] + (.021 - now[1]) * n) * f, (now[2] + (.033 - now[2]) * n) * f); U.uFogD.value = now[3] * (1 - .5 * n); U.uAmb.value.set(now[4] * d, now[5] * d, now[6] * d); gfx.P.final.uniforms.uLift.value.set(now[7] * e, now[8] * e, now[9] * (e + .10 * flare)); gfx.roomExpo = now[10]; U.uDay.value = now[15] < .01 ? 0 : now[15]; if (L.liquid?.kind === 'water') { U.uLiqCol.value.set(now[11], now[12], now[13]); U.uMurk.value = now[14]; } }
    if (level !== L) return; const t = gfx.time, U = gfx.U; for (let i = 0; i < lamps.length; i++) { const l = lamps[i], d = l.p.distanceTo(c); if (d > 150 + l.r) continue; gfx.addLight(l.p, l.c, l.k * clamp((150 + l.r - d) / 50) * (1 + l.beat * (U.uBeat.value - .3)) * (1 - l.flicker * (.5 + .5 * Math.sin(t * 11 + l.ph) * Math.sin(t * 6.3 + l.ph * 2))), l.r, l.shadow && d < 90); }
  });
  return {
    // shafts: the beams of daylight as they stand, for whoever wants to catch one: from a along dir for len metres, r0 wide where it starts and r1 where it lands, zone: whose room
    shafts,
    // the room the ship is in, or null in the passages
    get here() { return here; }, get name() { return here?.name || ''; }, seen, lamps,
    nameOf(id) { const z = level?.zones.find(q => q.id === id); return z?.name || ''; },
    load(l) { level = l; airs = null; if (!l.zones?.length) return; if (!mesh && l.zones.some(z => z.light?.some(q => q.kind === 'shaft'))) build(); for (const z of l.zones) if (z.light) lights(z); if (mesh) { mesh.count = shafts.length; mesh.visible = shafts.length > 0; mesh.instanceMatrix.needsUpdate = sA.needsUpdate = sB.needsUpdate = true; } },
    update(dt) {
      if (!level?.zones?.length) return; const p = G.player.pos; if (!here || outside(here, p.x, p.y, p.z) > 5) { here = null; for (const z of level.zones) if (!z.between && outside(z, p.x, p.y, p.z) < -3) { here = z; break; } if (here && !seen.has(here.id)) { seen.add(here.id); if (here.name) G.events.emit('room', { id: here.id, name: here.name }); } }
      // the specks in the air change hands between two rooms: the old ones fade, then the new ones drift in
      const m = here ? here.motes : level.spec.evening?.motes || (level.zones.some(z => z.motes) ? null : motes), u = G.fx.motes?.mat.uniforms.uGain; if (!u) return; if (m !== motes) { moteK = Math.max(0, moteK - dt * 2.2); if (moteK <= 0) { motes = m; G.fx.ambient(m || {}); } u.value = moteK * (G.fx.motes.air.gain ?? 1); } else if (moteK < 1) { moteK = Math.min(1, moteK + dt * 1.6); u.value = moteK * (G.fx.motes.air.gain ?? 1); }
    },
    reset() { level = here = motes = null; moteK = 1; lamps.length = shafts.length = 0; seen.clear(); if (mesh) { mesh.count = 0; mesh.visible = false; } }
  };
}

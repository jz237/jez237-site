// The classics: the museum at night. While a marble rolls, only the light in the glass cases breathes. When it comes home the
// room wakes up: a lamp opens over the goal, light runs back up the walls to the start, gold leaf rises from the table and
// goes round the marble, and one after another the sister boards light up in their cases. No real lamps: see classic/lights.mjs.
import { THREE, quality } from '../../view/kit.mjs'; import { PALETTES } from '../classic/palettes.mjs'; import { palette } from '../classic/tiles.mjs'; import { lights, KINDS, EDGE } from '../classic/lights.mjs'; import { smooth, clamp } from '../../sim/math.mjs';
import { abs, dot, normalView, positionViewDirection, cameraViewMatrix, color, cos, float, hash, instanceIndex, mix, normalize, positionGeometry, sin, smoothstep, uniform, uv, varying, vec3, vec4 } from 'three/tsl'; import { TAU } from './parts.mjs';
const LEAVES = 360, RAD = Math.PI / 180, still = () => typeof document !== 'undefined' && document.documentElement.classList.contains('calm');
/** Gold leaf, moved by the graphics card alone: from the table up into a slow ring round `mid`, then on into the dark. */
function leafage(kit, course, L, C, t, mid) {
  const h = (k) => hash(instanceIndex.add(k * 1709 + 31)), T = t.sub(0.5).sub(h(0).mul(1.5)), u = smoothstep(0, 2.1, T), late = smoothstep(2.6, 5.4, T), a = h(1).mul(TAU).add(T.max(0).mul(h(2).mul(0.5).add(0.95))), low = Math.max(course.baseY ?? 0, L.goal.y - 9);
  const r = mix(h(3).mul(9).add(4), h(4).mul(h(4)).mul(2.6).add(1.7), u).add(late.mul(2.2)), y = mix(float(low + 0.1), mid.y.add(h(5).mul(4).sub(0.7)), u).add(sin(T.mul(1.7).add(h(6).mul(TAU))).mul(0.25)).add(late.mul(late).mul(5)), at = vec3(mid.x.add(cos(a).mul(r)), y, mid.z.add(sin(a).mul(r)));
  const spin = T.mul(h(7).mul(3).add(2)).add(h(8).mul(TAU)), nod = T.mul(1.3).add(h(9).mul(TAU)), size = smoothstep(0, 0.35, T).mul(smoothstep(5.4, 4, T)).mul(h(10).mul(0.13).add(0.09));
  const e1 = vec3(cos(spin), 0, sin(spin)), e2 = vec3(sin(spin).negate().mul(cos(nod)), sin(nod), cos(spin).mul(cos(nod))), g = positionGeometry, q = new THREE.CircleGeometry(1, 5), n = vec3(e1.y.mul(e2.z).sub(e1.z.mul(e2.y)), e1.z.mul(e2.x).sub(e1.x.mul(e2.z)), e1.x.mul(e2.y).sub(e1.y.mul(e2.x)));
  const gold = mix(color(C.metal), color(0xf2b23c), h(11).mul(0.5).add(0.5)), glint = sin(spin.mul(2)).mul(0.5).add(0.5).pow(6), m = kit.mat({ color: varying(gold), metal: 0.85, rough: 0.3, side: THREE.DoubleSide, xray: false, emissive: varying(gold.mul(glint.mul(0.9).add(0.22))), normal: normalize(varying(cameraViewMatrix.mul(vec4(n, 0)).xyz)) });
  m.positionNode = at.add(e1.mul(g.x).mul(size)).add(e2.mul(g.y).mul(size.mul(0.7))); const o = new THREE.InstancedMesh(q, m, LEAVES); o.frustumCulled = o.castShadow = o.receiveShadow = false; o.visible = false; kit.disposables.push(o, q); return o;
}
/** The lamp over the goal, seen in the dust. */
function shaft(kit, L, C) {
  const H = 15, g = new THREE.CylinderGeometry(0.5, 3.4, H, 40, 1, true), m = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide }); m.colorNode = color(C.spot).mul(uv().y.oneMinus().mul(uv().y).mul(4).pow(0.8)).mul(abs(dot(normalView, positionViewDirection)).pow(2)).mul(L.pool).mul(0.13);
  const o = new THREE.Mesh(g, m); o.position.set(L.goal.x, L.goal.y + H / 2 - 0.2, L.goal.z); o.renderOrder = 6; o.visible = false; kit.disposables.push(g, m); return o;
}
const CAM = new THREE.PerspectiveCamera(24, 1, 1, 900), AT = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Vector3();
/** Where to see it all from: the goal, a good part of the board and as many lit cases as will go into the part of the picture that the certificate leaves free. */
export function vantage(L, course, rig, W = innerWidth, H = innerHeight) {
  const tall = W < H, strip = clamp((H - 765) / H, 0.1, 0.5), free = tall ? [0.12, 0.88, 0.005, strip] /* the certificate is some 750 pixels tall: on a phone only a strip above it is free */ : [0.04, 0.96 - Math.min(0.42, 440 / W), 0.05, 0.93], ox = tall ? 0 : -Math.min(0.2, 200 / W), oy = tall ? (W < 600 ? 0.37 : 0.28) : 0; // as aimOffset() in main.mjs and the sheet in style.css have it
  const { min: lo, max: hi } = course.bounds, floor = course.baseY ?? 0, base = rig.baseYaw, fit = tall ? clamp(H / W, 1, 2) ** 0.75 : 1, far = Math.max(40, (course.camera?.dist ?? 40)) * 1.6 * fit, G = L.goal, B = course.path; let best = null, most = -1e9; CAM.aspect = W / H; CAM.updateProjectionMatrix();
  const seen = (x, y, z) => { P.set(x, y, z).project(CAM); if (P.z > 1) return false; const u = 0.5 + P.x / 2 + ox, v = 0.5 - P.y / 2 - oy; return u > free[0] && u < free[1] && v > free[2] && v < free[3]; };
  const whole = (x, c, z) => (strip < 0.2 && tall ? seen(x, c + 17, z) : seen(x, c + 8, z) && seen(x, c + 32, z)); // in a strip there is only room for the middle of one
  const clear = (x, y, z) => { const E = CAM.position, k = (E.y - floor) / (E.y - y), a = E.x + (x - E.x) * k, b = E.z + (z - E.z) * k; return !(a > lo[0] - EDGE && a < hi[0] + EDGE && b > lo[2] - EDGE && b < hi[2] + EDGE) && (!rig.sees || rig.sees(E, Q.set(x, y, z), 60)); }; // over the edge of the table, and past the board
  for (let turn = -80; turn <= 80; turn += tall ? 10 : 8) for (const pitch of tall ? [5, 6.5, 8, 9.5, 11, 14] : [8, 11, 14, 18]) for (const up of tall ? [0, 5, 10, 16, 22, 29] : [1, 5, 9, 12, 15]) for (const back of tall ? [1] : [1, 1.25]) {
    const yaw = base + turn, y = yaw * RAD, p = pitch * RAD, d = far * back; AT.set(G.x, G.y + up, G.z); CAM.position.set(AT.x + Math.sin(y) * Math.cos(p) * d, AT.y + Math.sin(p) * d, AT.z + Math.cos(y) * Math.cos(p) * d); CAM.lookAt(AT); CAM.updateMatrixWorld();
    const there = seen(G.x, G.y + 1.5, G.z); if (tall ? false : !seen(G.x, G.y + 0.5, G.z) || !seen(G.x, G.y + 4, G.z)) continue; let cases = 0; for (const [x, c, z] of L.cases) if (whole(x, c, z)) cases++; let road = 0; for (const w of B) if (seen(w.p[0], w.p[1], w.p[2])) road++;
    const worth = (n) => Math.min(n, 3) * (tall ? 6 : 3) + Math.min(0.55, road / B.length) * 5 - Math.abs(turn) * 0.012 - back + (tall && there ? 2 : 0); if (worth(cases) <= most) continue; if (!tall && rig.sees && !(rig.sees(CAM.position, P.set(G.x, G.y + 1.2, G.z)) && rig.sees(CAM.position, P.set(G.x, G.y + 3, G.z)))) continue; if (cases) { cases = 0; for (const [x, c, z] of L.cases) if (whole(x, c, z) && clear(x, c + (tall ? 15 : 12), z) && clear(x, c + 24, z)) cases++; } const s = worth(cases) - (tall && there && rig.sees && !rig.sees(CAM.position, P.set(G.x, G.y + 2, G.z)) ? 2 : 0); /* a goal behind a wall is not in the picture */ if (s <= most) continue;
    most = s; best = { at: [AT.x, AT.y, AT.z], yaw, pitch, dist: d, cases, road: road / B.length };
  }
  return best;
}
export function museum(course, kit) {
  const C = palette(course), L = lights(kit, course), G = new THREE.Group(), clock = uniform(-1), mid = uniform(new THREE.Vector3()), leaves = leafage(kit, course, L, C, clock, mid), lamp = shaft(kit, L, C), names = Object.keys(PALETTES).filter((k) => k !== course.palette), A = L.lamp.array; G.add(leaves, lamp); let calm = false;
  const rest = (time, stage) => { L.pool.value = L.run.value = L.stay.value = L.tide.value = 0; L.band.value = 2; clock.value = -1; leaves.visible = lamp.visible = false; for (let k = 0; k < KINDS; k++) A[k] = (stage.won?.includes(names[k]) ? 0.5 : 0.1) + 0.05 * Math.sin(time * 0.55 + k * 1.3); };
  return { object: G, lights: L, finish({ info, stage }) { calm = still(); const m = info.find((i) => i.home) || info[0]; mid.value.set(m.pos[0], m.pos[1], m.pos[2]); stage.rig.gala = vantage(L, course, stage.rig); }, update(dt, { time, stage }, t) {
    if (t < 0) { rest(time, stage); return; } clock.value = t; lamp.visible = true; leaves.visible = !calm; leaves.count = quality.level > 1 ? LEAVES : 200;
    L.pool.value = smooth(t / 0.5) * (1 + 0.05 * Math.sin(time * 1.1)); L.wide.value = 1.5 + 5.5 * smooth(t / 0.9); L.tide.value = smooth((t - 3.9) / 2.6);
    if (calm) { const k = smooth((t - 0.3) / 1.9); L.band.value = -0.2; L.stay.value = 0.2 * k; L.run.value = 0; } else { L.band.value = 1.05 - 1.15 * clamp((t - 0.3) / 1.9); L.run.value = 1.1 * smooth((t - 0.2) / 0.3); L.stay.value = 0.2; }
    for (let k = 0; k < KINDS; k++) { const low = stage.won?.includes(names[k]) ? 0.5 : 0.1, on = smooth((t - (calm ? 1.2 : 1.2 + k * 0.42)) / (calm ? 2 : 0.6)), flare = calm ? 0 : Math.exp(-(((t - 1.75 - k * 0.42) / 0.3) ** 2)) * 0.5; A[k] = low + (0.95 - low) * on + flare + 0.05 * Math.sin(time * 0.55 + k * 1.3); }
  } };
}

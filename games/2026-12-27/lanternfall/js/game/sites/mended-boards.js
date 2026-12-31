// What falls when the mended side gives way: a dozen boards with torn ends, and three pegs. One draw. They are thrown into the hall by nothing but the light behind them, turn over slowly in it, strike the floor and stay where they fall.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, hash3 } from '../../core/noise.js';
import { inWall } from './mended-light.js';
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = new THREE.Quaternion(), M = new THREE.Matrix4(), S = v3(1, 1, 1), A = v3(), W = v3(), UP = v3(0, 1, 0), TAU = Math.PI * 2, BOARDS = 12;
// aK: which of the two shapes a corner belongs to; colour: (raw break, end of the peg, -)
function shapes() {
  const p = [], c = [], kind = [], uv = [], tri = (k, A, B, C, col, U = [[0, 0], [0, 0], [0, 0]]) => { for (const [i, q] of [A, B, C].entries()) { p.push(...q); c.push(...col); kind.push(k); uv.push(...U[i]); } }, quad = (k, a, b, d, e, col, ua) => { tri(k, a, b, d, col, ua && [ua[0], ua[1], ua[2]]); tri(k, a, d, e, col, ua && [ua[0], ua[2], ua[3]]); };
  // a board, 1.46 wide, 1 long and .5 thick, its ends torn along the grain: every strip of it breaks somewhere else
  const n = 9, X = i => (i / n - .5) * 1.46, tear = (i, e) => e * (.5 - .13 * hash3(i, e + 3, 1) ** 1.6), T = .24; for (let i = 0; i < n; i++) { const x0 = X(i), x1 = X(i + 1), a = tear(i, -1), b = tear(i, 1), h = .03 * (hash3(i, 5, 2) - .5), z0 = -T + (i === 0 ? .05 : 0), z = T + h; quad(0, [x0, a, z], [x1, a, z], [x1, b, z], [x0, b, z], [0, 0, 0]); quad(0, [x1, a, -T], [x0, a, z0], [x0, b, z0], [x1, b, -T], [.25, 0, 0]); quad(0, [x0, b, z], [x1, b, z], [x1, b - .02, -T], [x0, b - .02, -T], [1, 0, 0]); quad(0, [x1, a, z], [x0, a, z], [x0, a + .02, -T], [x1, a + .02, -T], [1, 0, 0]); if (i) { const a2 = tear(i - 1, -1), b2 = tear(i - 1, 1); quad(0, [x0, b2, -T], [x0, b2, T], [x0, b, T], [x0, b, -T], [1, 0, 0]); quad(0, [x0, a, -T], [x0, a, T], [x0, a2, T], [x0, a2, -T], [1, 0, 0]); } }
  for (const e of [-1, 1]) { const x = e * .73, i = e < 0 ? 0 : n - 1, a = tear(i, -1), b = tear(i, 1), L = [[x, a, -T * e], [x, a, T * e], [x, b, T * e], [x, b, -T * e]]; quad(0, ...L, [.4, 0, 0]); }
  // a soundpost: turned, with a worn collar, its foot broken off. It lies along y
  const prof = [[0, -2.6], [.42, -2.55], [.60, -2.2], [.66, -1.5], [.70, .2], [.84, .5], [1.18, .62], [1.34, .9], [1.36, 1.35], [1.22, 1.75], [.86, 1.98], [0, 2.04]], m = 14; for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < m; i++) { const P = (q, t) => { const a = t / m * TAU, r = prof[q][0], y = prof[q][1] + (q < 3 ? .5 * hash3(t % m, 7, 3) : 0); return [Math.cos(a) * r, y, -Math.sin(a) * r]; }; quad(1, P(j, i), P(j, i + 1), P(j + 1, i + 1), P(j + 1, i), [j < 2 ? 1 : 0, 1, 0]); }
  const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', p, 3], ['color', c, 3], ['aK', kind, 1], ['uv', uv, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.computeVertexNormals(); return g;
}
const SURF = /* glsl */`vec3 q=vObj*vS+vSeed2*17.; float lng=vK>.5?q.y*.35:q.y*.22,gr=vnoise(vec3(q.x*7.,lng*1.2,q.z*7.)),yr=.5+.5*sin(q.x*13.+4.*vnoise(vec3(q.x*.8,lng,1.))+q.z*3.),fine=vnoise(vec3(q.x*31.,q.y*1.6,q.z*31.)); float br=vCol.r;
vec3 pale=mix(vec3(.60,.43,.25),vec3(.37,.22,.11),yr*.6+fine*.35),old=mix(vec3(.24,.105,.045),vec3(.11,.042,.02),gr); s.albedo=mix(old,pale,max(br,smoothstep(.62,.78,gr+.2*fine)*.55)); if(vCol.g>.5){float wax=smoothstep(.45,1.0,vObj.y);s.albedo=mix(mix(vec3(.44,.28,.14),vec3(.24,.12,.05),yr),vec3(.40,.17,.045),wax);s.sss=wax*.7;s.rough=mix(.6,.32,wax);s.emissive+=vec3(1.,.42,.10)*wax*uHeat*.5;}else{s.rough=mix(.42,.85,br);s.sss=.15;}
s.normal=normalize(s.normal+(vec3(fine,gr,yr)-.5)*.22);`;
let kit = null;
function build(gfx) {
  const heat = { value: 0 }, g = shapes(), n = BOARDS + 3, which = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('iK', which);
  const m = new THREE.InstancedMesh(g, gfx.gMaterial({ name: 'mended-boards', defines: { HAS_COLOR: 1 }, attributes: 'in float aK;in vec4 iK;', varyings: 'float vK;float vSeed2;vec3 vS;', uniforms: { uHeat: heat }, uniformsGLSL: 'uniform float uHeat;', vertex: 'vK=aK;vSeed2=iK.y;vS=vec3(length(M[0].xyz),length(M[1].xyz),length(M[2].xyz));if(abs(aK-iK.x)>.5)pos=vec3(0.);', surface: SURF }), n); m.frustumCulled = false; m.name = 'boards of the mended side'; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return { mesh: m, which, heat };
}
export const TRIS = () => kit ? kit.mesh.geometry.attributes.position.count / 3 : 0;
export function boards(G) {
  const gfx = G.gfx, w = G.world; kit ||= build(gfx); const { mesh, which, heat } = kit, n = BOARDS + 3, L = []; gfx.gScene.add(mesh); mesh.count = n;
  for (let i = 0; i < n; i++) { const peg = i >= BOARDS, col = i % 8, r = k => hash3(i, k, 11); const b = { peg, on: false, rest: false, p: v3(), v: v3(), q: new THREE.Quaternion(), ax: v3(1, 0, 0), spin: 0, s: v3(1, 1, 1), floor: -70, t: 0, wait: 0, col, r }; L.push(b); which.setXYZW(i, peg ? 1 : 0, r(1), 0, 0); } which.needsUpdate = true;
  const face = (() => { const a = inWall(1, 0, 0, v3()).sub(inWall(0, 0, 0, v3())), nn = inWall(0, 0, 1, v3()).sub(inWall(0, 0, 0, v3())); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(a, UP, v3().crossVectors(a, UP))); })(), out = new THREE.Quaternion().setFromUnitVectors(UP, inWall(0, 0, 1, v3()).sub(inWall(0, 0, 0, v3())).normalize());
  function put(i) { const b = L[i]; if (b.on) M.compose(b.p, b.q, b.s); else M.makeScale(0, 0, 0); mesh.setMatrixAt(i, M); mesh.instanceMatrix.needsUpdate = true; }
  function floorAt(b) { const h = w.raycast(b.p, A.set(0, -1, 0), 60); b.floor = h < 0 ? b.p.y - 40 : b.p.y - h; }
  const api = {
    // peg i jumps out of its hole, end first
    peg(i, k = 1) { const b = L[BOARDS + i]; if (b.on) return; b.on = true; b.rest = false; inWall([-4.3, 4.3, 0][i], [4, 4, -4.3][i], 1.6, b.p); inWall(0, 0, 1, b.v).sub(inWall(0, 0, 0, A)).multiplyScalar((9 + 3 * b.r(2)) * k); b.v.y += 3.5; b.q.copy(out); b.ax.set(b.r(3) - .5, b.r(4) - .5, b.r(5) - .5).normalize(); b.spin = 2.2 + 2 * b.r(6); b.t = 0; b.wait = 0; floorAt(b); mesh.visible = true; },
    // the whole of it goes, from the middle outward
    fall() { for (let i = 0; i < BOARDS; i++) { const b = L[i], u = -5.25 + 1.5 * b.col, two = i >= 8 || [1, 3, 4, 6].includes(b.col), up = i >= 8, cols = [1, 3, 4, 6], x = up ? -5.25 + 1.5 * cols[i - 8] : u, cut = -1.5 + 4 * hash3(cols.indexOf(up ? cols[i - 8] : b.col), 4, 4), lo = up ? cut : -6.4, hi = !up && two ? cut : 6.4; b.on = true; b.rest = false; b.s.set(1, hi - lo, 1); inWall(x, (lo + hi) / 2, .7, b.p); inWall(0, 0, 1, b.v).sub(inWall(0, 0, 0, A)).multiplyScalar(4.5 + 5 * b.r(2)); inWall(1, 0, 0, A).sub(inWall(0, 0, 0, v3())); b.v.addScaledVector(A, (x / 6) * 2.4 + (b.r(7) - .5) * 1.4); b.v.y += 1.2 * b.r(8); b.q.copy(face); b.ax.copy(A).addScaledVector(UP, (b.r(3) - .5) * .6).normalize(); b.spin = (.5 + 1.1 * b.r(4)) * (b.r(5) < .3 ? -1 : 1); b.wait = Math.abs(x) * .05 + .12 * b.r(6); b.t = 0; put(i); } mesh.visible = true; },
    update(dt, thud) { let live = false; for (let i = 0; i < n; i++) { const b = L[i]; if (!b.on || b.rest) continue; live = true; if ((b.wait -= dt) > 0) continue; b.t += dt; b.v.y -= 7.5 * dt; b.p.addScaledVector(b.v, dt); b.q.premultiply(Q.setFromAxisAngle(b.ax, b.spin * dt)); if ((b.look = (b.look || 0) - dt) <= 0) { b.look = .3; floorAt(b); }
      // how low it reaches as it lies now
      A.set(0, b.s.y * (b.peg ? 1.6 : .5), 0).applyQuaternion(b.q); const low = Math.abs(A.y) + .3; if (b.p.y - low < b.floor && b.v.y < 0) { const hard = -b.v.y; b.p.y = b.floor + low; if (hard > 2.5) { thud?.(b, hard); b.v.y *= -.22; b.v.x *= .5; b.v.z *= .5; } else b.v.set(b.v.x * .6, 0, b.v.z * .6); // it lies down flat, along the floor
        const want = W; if (b.peg) { want.set(0, 1, 0).applyQuaternion(b.q); want.y = 0; if (want.lengthSq() < .01) want.x = 1; want.normalize(); Q.setFromUnitVectors(A.set(0, 1, 0).applyQuaternion(b.q), want); } else { A.applyQuaternion(b.q); want.set(0, A.y < 0 ? -1 : 1, 0); Q.setFromUnitVectors(A, want); } b.q.premultiply(M4q(Q, clamp(dt * 7))); b.spin *= .5; b.down = (b.down || 0) + dt; if (b.down > 1.6) { b.rest = true; } }
      put(i); } return live; },
    get live() { return L.some(b => b.on && !b.rest); }, heat, dispose() { mesh.removeFromParent(); }
  };
  for (let i = 0; i < n; i++) put(i); mesh.visible = false; return api;
}
const I = new THREE.Quaternion(), M4q = (q, k) => I.identity().slerp(q, k);

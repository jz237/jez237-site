// SILHOUETTE (heavy, key 8): nail its shadow to the wall, and strike the shadow.
// A black nail goes through a machine and on into the rock behind it. There the machine's outline stays for 14 s, black in a patch of pale light, and turns as the machine turns.
// What strikes the shadow strikes the machine, harder and past its armour, wherever it has got to. Break the rock under it and it tears loose.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { FIRE } from './signs.js';
import { build, flat, MIX } from './weapons.js'; // only used inside functions: weapons.js is still loading while this file is read
import { GLYPH } from '../ui/lore.js';
const TAU = Math.PI * 2, H = Math.PI / 2, rnd = Math.random, v3 = () => new THREE.Vector3(), col = (r, g, b) => new THREE.Color(r, g, b), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), FWD = new THREE.Vector3(0, 0, -1);
const V = v3(), A = v3(), B = v3(), C = v3(), D = v3(), E = v3(), N = v3(), M = v3(), U = v3(), W2 = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), INK = col(.10, .10, .16);
const SPEED = 140, RANGE = 90, WALL = 90, STAY = 14, MANY = 4, PAY = 1.6, SHIELD = 1.05, LORD = 1.25, TEAR = 90, HIT = 12, SMALL = 2.5, LARGE = 8, WIDER = 1.2;

// A wall within 40 m behind it, seen from the ship
const walled = (t, P) => { const w = P.G.world; V.subVectors(t.pos, P.pos).normalize(); const h = w.raycast(t.pos, V, 40, 0); return h > 0; };
export const heavies = [{ id: 'silhouette', name: 'Silhouette', short: 'SHD', color: col(.80, .82, 1), start: 3, max: 6, wait: .5, bot: (t, d, near, P) => d < 60 && !/^(chime|crystal|mine)$|^prop/.test(t.kind || '') && (t.boss || t.hp > 30) && walled(t, P) ? 1 : 0 }];

const cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), torus = (r, w, a = 6, b = 28, arc = TAU) => new THREE.TorusGeometry(r, w, a, b, arc);
// A nail out of an old beam: square, hammered, its head bent a little. It flies along -z
const NAIL = (k = 1, glow = MIX.glint) => [[flat(cyl(.050 * k, .085 * k, 1.30, 4)), MIX.dark, [0, 0, .10], [H, .785, 0]], [flat(new THREE.ConeGeometry(.052 * k, .34, 4)), MIX.steel, [0, 0, -.71], [-H, .785, 0]], [flat(cyl(.19 * k, .13 * k, .075, 7)), MIX.steel, [0, .008, .78], [H + .07, 0, 0]], [flat(cyl(.13 * k, .17 * k, .05, 7)), MIX.dark, [0, .010, .835], [H + .07, 0, 0]], [torus(.092 * k, .014 * k, 4, 4), glow, [0, 0, .40]], [torus(.080 * k, .012 * k, 4, 4), glow, [0, 0, .22]]];
// A small winged thing cut from black sheet: the shadow of the relic
const cut = () => { const s = new THREE.Shape(); s.moveTo(0, .46); for (const [a, b, c, d, e, f] of [[.06, .34, .12, .26, .20, .22], [.34, .34, .50, .30, .56, .10], [.46, .10, .38, .02, .30, -.04], [.22, -.12, .16, -.26, .05, -.48], [0, -.40, 0, -.40, -.05, -.48], [-.16, -.26, -.22, -.12, -.30, -.04], [-.38, .02, -.46, .10, -.56, .10], [-.50, .30, -.34, .34, -.20, .22], [-.12, .26, -.06, .34, 0, .46]]) s.bezierCurveTo(a, b, c, d, e, f); const g = new THREE.ExtrudeGeometry(s, { depth: .05, bevelEnabled: false, curveSegments: 6 }); return flat(g); };
export const relics = {
  // a black nail through a cut-out shadow, on a pale disc
  silhouette: () => build([[cyl(.70, .70, .03, 34), [.55, 0, 0], [0, 0, -.06], [H, 0, 0]], [torus(.72, .035, 6, 40), MIX.steel, [0, 0, -.05]], [torus(.78, .012, 5, 40), MIX.glow, [0, 0, -.05]], [cut(), MIX.dark, [0, 0, 0], [0, 0, .16], 1.02], [cut(), MIX.dark, [0, 0, -.16], [0, 0, .16], 1.02], ...NAIL(1.0, MIX.brass).map(([g, m, p, r]) => { g.rotateZ(0); return [g, m, [p[0], p[1] + .02, p[2] * .9 + .36], r]; })])
};

// ---------------------------------------------------------------- the outlines
// Cut from the machine itself: its body, flattened along one of three ways, once, the first time it is wanted. A warden is drawn from its sign in the songbook
const CELL = 128, COLS = 8, ROWS = 4;
function atlas(G) {
  const can = document.createElement('canvas'); can.width = CELL * COLS; can.height = CELL * ROWS; const c = can.getContext('2d', { willReadFrequently: false }), tex = new THREE.CanvasTexture(can); tex.flipY = false; tex.generateMipmaps = false; tex.minFilter = tex.magFilter = THREE.LinearFilter; tex.colorSpace = THREE.NoColorSpace; const have = new Map(); let clock = 0;
  const cell = key => { let q = have.get(key); if (q) { q.t = ++clock; return q; } let i = have.size; if (i >= COLS * ROWS) { let old = null, k = null; for (const [n, e] of have) if (!old || e.t < old.t) { old = e; k = n; } have.delete(k); i = old.i; } have.set(key, q = { i, t: ++clock, fresh: true }); return q; };
  const begin = i => { c.setTransform(1, 0, 0, 1, 0, 0); const x = i % COLS * CELL, y = Math.floor(i / COLS) * CELL; c.save(); c.beginPath(); c.rect(x, y, CELL, CELL); c.clip(); c.clearRect(x, y, CELL, CELL); c.translate(x + CELL / 2, y + CELL / 2); c.fillStyle = c.strokeStyle = '#fff'; c.lineJoin = c.lineCap = 'round'; }, end = () => { c.restore(); tex.needsUpdate = true; };
  // view: 0 from the front, 1 from the side, 2 from above. Its cell, drawn if it is not there yet
  const machine = (type, view) => {
    const q = cell(type + view); if (!q.fresh) return q.i; q.fresh = false; const g = G.enemies.art.kinds[type]?.solid?.geometry, clear = G.enemies.art.kinds[type]?.clear?.geometry; if (!g) return blob(q); const a = [[0, 1], [2, 1], [0, 2]][view]; let R = 1e-3; const far = geo => { const p = geo.attributes.position.array; for (let i = 0; i < p.length; i += 3) R = Math.max(R, Math.abs(p[i + a[0]]), Math.abs(p[i + a[1]])); }; far(g); const s = CELL * .46 / R; begin(q.i); c.lineWidth = 1.6; c.beginPath();
    const lay = geo => { const p = geo.attributes.position.array, I = geo.index?.array, n = I ? I.length : p.length / 3, at = k => (I ? I[k] : k) * 3; for (let k = 0; k + 2 < n; k += 3) { const i = at(k), j = at(k + 1), l = at(k + 2), x = p[i + a[0]] * s, y = -p[i + a[1]] * s, x1 = p[j + a[0]] * s, y1 = -p[j + a[1]] * s, x2 = p[l + a[0]] * s, y2 = -p[l + a[1]] * s, w = (x1 - x) * (y2 - y) - (x2 - x) * (y1 - y); if (Math.abs(w) < .15) continue; c.moveTo(x, y); if (w > 0) { c.lineTo(x1, y1); c.lineTo(x2, y2); } else { c.lineTo(x2, y2); c.lineTo(x1, y1); } c.closePath(); } }; lay(g); if (clear && clear.attributes.position.count < 6000) lay(clear); c.fill(); c.stroke(); end(); return q.i;
  };
  const blob = q => { begin(q.i); c.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = CELL * (.34 + .05 * Math.sin(a * 3 + 1) + .03 * Math.sin(a * 7)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); end(); return q.i; };
  const lord = kind => { const q = cell('w-' + kind); if (!q.fresh) return q.i; q.fresh = false; const d = GLYPH['w-' + kind]; if (!d) return blob(q); begin(q.i); c.scale(CELL / 25, CELL / 25); c.translate(-12, -12); const p = new Path2D(d); c.fill(p); c.lineWidth = 2; c.stroke(p); end(); return q.i; };
  return { tex, machine, lord };
}

// All shadows in one draw. Each is a ball round its place on the wall, seen from inside, that works out for every pixel which piece of rock it covers: so the shadow lies on the real rock, over every edge
function decals(kit, tex) {
  const mat = kit.gfx.fxMaterial({
    name: 'silhouette', side: THREE.BackSide, depthTest: false, uniformsGLSL: 'uniform sampler2D tCut;', uniforms: { tCut: { value: tex } }, attributes: 'in vec4 iA,iB,iC,iD,iE;', varyings: 'vec4 vA;vec4 vB;vec4 vM;vec4 vK;vec4 vN;', // iA place and size, iB the way of the light and the cell, iC metres to cell, iD alive, age, blow, promise, iE the wall and a seed
    vertex: 'pos=iA.xyz+position*iA.w*1.28;nrm=position;M=mat4(1.);vA=iA;vB=iB;vM=iC;vK=iD;vN=iE;',
    head: 'float cut(vec2 q,float i){if(max(abs(q.x),abs(q.y))>.98)return 0.;vec2 c=vec2(mod(i,8.),floor(i/8.));return texture(tCut,(c+clamp(q*vec2(.5,-.5)+.5,.012,.988))/vec2(8.,4.)).a;}',
    fragment: /* glsl */`float sd=sceneDist(suv);vec3 w=uEye-V*sd,p=w-vA.xyz;float R=vA.w,h=dot(p,vN.xyz);if(sd>900.||dot(p,p)>R*R*1.64)discard;vec3 d=vB.xyz;vec3 q=p-d*dot(p,d);vec3 u=normalize(cross(d,abs(d.y)<.95?vec3(0.,1.,0.):vec3(1.,0.,0.))),v=cross(u,d);vec2 a=vec2(dot(q,u),dot(q,v));
float k=vK.x,age=vK.y,hit=vK.z,pre=vK.w,r=length(a)/R,an=atan(a.y,a.x);float fray=.93+.05*sin(an*5.+vN.w*9.+uTime*.7)+.10*(vnoise(vec3(a*1.1,vN.w*7.+uTime*.25))-.5);float open=smoothstep(0.,.5,age);float disc=smoothstep(fray,fray-.12,r/max(open,.01))*smoothstep(R*.95,R*.45,abs(h));
vec2 g=a+(vec2(vnoise(vec3(a*1.3,uTime*1.6+vN.w)),vnoise(vec3(a*1.3+9.,uTime*1.6-vN.w)))-.5)*(.10+.5*hit)*R*.16;vec2 c0=vec2(dot(g,vM.xy),dot(g,vM.zw));float e=.022+.02*hit;float s=cut(c0,vB.w)*2.+cut(c0+vec2(e,0.),vB.w)+cut(c0-vec2(e,0.),vB.w)+cut(c0+vec2(0.,e),vB.w)+cut(c0-vec2(0.,e),vB.w);s/=6.;float body=smoothstep(.30,.62,s),line=smoothstep(.10,.34,s)*(1.-smoothstep(.45,.75,s));
vec3 C=vCol0;vec3 base=sceneAt(suv);float lum=dot(base,vec3(.3,.6,.1));vec3 pale=C*(.20+.10*vnoise(w*2.)+.85*lum)+base*.55;pale*=1.+.35*smoothstep(.55,.95,r)+1.8*hit;float ring=exp(-pow((r-fray+.09)/.035,2.));
c.rgb=mix(pale+C*ring*.35,vec3(.004,.004,.008)+C*(line*(.35+2.2*hit)+hit*.18*vnoise(vec3(a*3.,uTime*9.))),body);c.a=1.;c*=disc*k*mix(.90,1.,body);
float dash=step(.35,fract(an*2.546+uTime*.15));vec4 promise=vec4((C*(exp(-pow((r-.93)/.022,2.))*dash*.75+line*.55))*k,.0)+vec4(vec3(0.),body*.55*k);c=mix(c,promise*smoothstep(R*.95,R*.45,abs(h)),pre);c*=smoothstep(2.,6.,sd);`.replace('vCol0', 'vec3(.80,.84,1.)')
  }), p = kit.pool(new kit.Pool(kit.G, new THREE.IcosahedronGeometry(1, 1), mat, MANY + 2, [['iA', 4], ['iB', 4], ['iC', 4], ['iD', 4], ['iE', 4]], kit.gfx.fScene, -1));
  p.put = (o, R, d, cell, m, k, age, hit, pre, n, seed) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [a, b, e, f, g] = p.d; a[i] = o.x; a[i + 1] = o.y; a[i + 2] = o.z; a[i + 3] = R; b[i] = d.x; b[i + 1] = d.y; b[i + 2] = d.z; b[i + 3] = cell; for (let j = 0; j < 4; j++) e[i + j] = m[j]; f[i] = k; f[i + 1] = age; f[i + 2] = hit; f[i + 3] = pre; g[i] = n.x; g[i + 1] = n.y; g[i + 2] = n.z; g[i + 3] = seed; }; return p;
}

export function create(kit) {
  const { G, P, W, gfx, AIM, GLOW, glow, spark, strike } = kit, world = G.world, def = kit.def('silhouette'), SC = def.color, art = atlas(G), decal = decals(kit, art.tex), mNail = kit.model(build(NAIL()), 20);
  kit.hint('silhouette', 'Silhouette', 'Shoot a machine with a wall behind it. Then hit the shadow.');
  const snd = (n, o) => G.audio.play(n, o), owner = t => t && t.alive && !t.friend && !t.ghost && (t.boss || t.T && typeof t.a === 'object');
  const nails = Array.from({ length: 6 }, () => ({ on: false, pos: v3(), dir: v3(), from: v3(), wall: v3(), n: v3(), t: null, run: 0, back: 0, R: 3, free: false }));
  let frame = 0, want = null, wantR = 0; const wantAt = v3(), wantN = v3(), wantD = v3();
  const shades = Array.from({ length: MANY }, (_, i) => { const s = { i, on: false, t: null, c: v3(), n: v3(), d: v3(), R: 3, age: 0, end: 0, hit: 0, seed: 0, hp: 0, view: 0, kind: '', blow: -1, by: '', m: new Float32Array(4), tg: null }; s.tg = { pos: v3(), radius: 3, alive: false, kind: 'prop-shade', says: q => tells(s, q.kind), shade: s, hit: (n, p, d, k) => blow(s, n, p, k) }; return s; });

  // What strikes the shadow. One blow counts once for each machine, however many of its shadows it covers, and a blast that has struck the machine itself only adds what is missing
  function blow(s, n, p, kind) {
    const t = s.t; if (!s.on || !owner(t) || !(n > 0)) return 'absorb'; const bolt = kind === 'pulse'; if (!bolt) { for (const o of shades) if (o.on && o.t === t && o.blow === frame && o.by === kind) return 'absorb'; } s.blow = frame; s.by = kind; let k = t.boss ? LORD : /^(mirror|lithic)$/.test(t.type) ? SHIELD : PAY; /* their shield is worth nothing here, and that is most of what they get */ if (!bolt && t.hp < s.hp - .01) k -= 1; if (k <= 0) return 'absorb';
    if (t.boss) { D.copy(s.d); B.copy(t.pos).addScaledVector(D, -t.radius * .8); } else side(t, D); if (!t.boss) B.copy(t.pos).addScaledVector(D, -t.radius * .8); const calm = kit.calm(); s.hit = Math.min(1, s.hit + .28 + n * .012); const r = t.hit(n * k, B, D, kind) || 'hurt'; if (kind !== 'lens' && G.time > (s.snd || 0)) { s.snd = G.time + .11; snd('shade-strike', { pos: s.c, gain: .55, rate: .92 + rnd() * .2 }); spark(GLOW.star, B, SC, 1.4 + t.radius * .5, .14, .9 * calm); G.fx.sparks(p || s.c, s.n, 3, { color: SC, speed: 8, spread: 1, life: .4, size: .04 }); }
    if (r === 'dead' || !t.alive) loose(s, 1); return r === 'armor' || r === 'absorb' ? r : r;
  }
  // What its owner says, asked from where the blow lands. The Gardener may be struck from any side here, and no shield of the Mirror or the Lithic counts
  const SD = v3(), tells = (s, kind) => { const t = s.t; return !t || (t.boss ? s.kind === 'gardener' : /^(mirror|lithic)$/.test(t.type)) ? FIRE : G.signs.of(t, kind, t.boss ? s.d : side(t, SD)); };
  const side = (t, o) => { if (t.fwd) o.crossVectors(t.fwd, Math.abs(t.fwd.y) < .9 ? Y : X).normalize().addScaledVector(t.fwd, .10).normalize(); else o.set(1, 0, 0); return o; }; // from the side, a hair from behind: no shield stands there
  // how: 0 it fades, 1 its owner has fallen, 2 torn
  function loose(s, how) { if (!s.on || s.end) return; s.end = 1e-3; s.how = how; s.tg.alive = false; const i = G.targets.indexOf(s.tg); if (i >= 0) G.targets.splice(i, 1); }
  G.events.on('carve', ({ op }) => { if (!op || op.fill || op.a || !(op.r >= 2)) return; for (const s of shades) { if (!s.on || s.end || s.age < .15 || Math.hypot(op.x - s.c.x, op.y - s.c.y, op.z - s.c.z) > s.R + op.r * .4) continue; const t = s.t; loose(s, 2); if (!owner(t)) continue; side(t, D); B.copy(t.pos).addScaledVector(D, -t.radius * .8); strike(t, TEAR, B, t.boss ? s.d : D, 'shade'); snd('string-cut', { pos: s.c, gain: .9, rate: .6 }); snd('shade-strike', { pos: t.pos, gain: 1, rate: .7 }); spark(GLOW.star, t.pos, SC, 3 + t.radius, .25, 1.2); G.fx.sparks(t.pos, null, 16, { color: SC, speed: 16, spread: 1, life: .6, size: .05 }); } });
  // Where the shadow of t would lie: the wall behind it, seen from the ship. Null without one
  function cast(t, c, n, d) { d.subVectors(t.pos, P.pos); const L = d.length() || 1; d.divideScalar(L); if (L > RANGE + 5) return 0; const h = world.raycast(t.pos, d, WALL, 0); if (h < 0) return 0; c.copy(t.pos).addScaledVector(d, h); world.normal(c, n); return clamp(t.radius * WIDER * (L + h) / L, SMALL, LARGE); }
  function pin(t, c, n, d, R) {
    let s = shades.find(q => !q.on); if (!s) { s = shades.reduce((a, b) => a.age > b.age ? a : b); s.on = false; const i = G.targets.indexOf(s.tg); if (i >= 0) G.targets.splice(i, 1); } s.on = true; s.end = 0; s.age = 0; s.hit = .8; s.t = t; s.c.copy(c); s.n.copy(n); s.d.copy(d); s.R = R; s.seed = rnd() * 9; s.hp = t.hp; s.blow = -1; s.view = -1; s.kind = t.boss ? G.wardens?.kind || G.level.warden?.kind || '' : t.type;
    // a flat thing on a wall, for a world where every target is a ball: so the cap of a great ball that lies in the rock
    const h = Math.min(1.1, R * .35), S = (R * R * .86 + h * h) / (2 * h); s.tg.radius = S; s.tg.pos.copy(c).addScaledVector(n, h - S); s.tg.alive = true; G.targets.push(s.tg);
    snd('shade-nail', { pos: c, gain: 1 }); G.fx.dust?.(c, n, 1.2, 2); spark(GLOW.ring, M.copy(c).addScaledVector(n, .3), SC, R * 1.1, .4, .6 * kit.calm()); G.fx.sparks(c, n, 8, { color: SC, speed: 10, spread: .8, life: .5, size: .04 });
  }
  // How the outline lies on the wall: the machine's own axes, seen along the light. The view that shows most of it is the one that is used
  function lay(t, d, R, out, view) {
    if (t.boss || !t.quat || !G.enemies.art.kinds[t.type]) { const k = 1 / (R * .84); out[0] = k; out[1] = 0; out[2] = 0; out[3] = k; return -1; }
    B.copy(d).applyQuaternion(Q.copy(t.quat).invert()); const x = Math.abs(B.x), y = Math.abs(B.y), z = Math.abs(B.z), best = z >= x && z >= y ? 0 : x >= y ? 1 : 2, now = [z, x, y]; if (view < 0 || now[best] > now[view] + .16) view = best;
    A.copy(view === 1 ? Z1 : X).applyQuaternion(t.quat); C.copy(view === 2 ? Z1 : Y).applyQuaternion(t.quat); U.crossVectors(d, Math.abs(d.y) < .95 ? Y : X).normalize(); W2.crossVectors(U, d); const a = A.dot(U), b = A.dot(W2), c = C.dot(U), e = C.dot(W2); let det = a * e - b * c; if (Math.abs(det) < .28) det = det < 0 ? -.28 : .28; const k = 1 / (det * R * .84); out[0] = e * k; out[1] = -c * k; out[2] = -b * k; out[3] = a * k; return view;
  }
  const Z1 = new THREE.Vector3(0, 0, 1), pre = new Float32Array(4); let preView = -1;

  function stepNail(q, dt) {
    Q.setFromUnitVectors(FWD, q.dir); if (q.back) { q.back += dt; const k = clamp(q.back / .5); muzzle(A); B.lerpVectors(q.pos, A, k * k); Q.multiply(Q2.setFromAxisAngle(X, k * 14)); mNail.put(B, Q, 1.1, SC, .8); if (k >= 1) { q.on = false; def.ammo = Math.min(kit.room(def), def.ammo + 1); snd('switch', { gain: .5, rate: 1.4 }); } return; }
    if (dt > 0) {
      let step = SPEED * dt; q.run += step; if (!q.t) { // still before the machine
        const { t, d } = kit.sweep(q.pos, q.dir, step, .55); let L = d; const r = world.raycast(q.pos, q.dir, L, .05), p = kit.props(q.pos, q.dir, r >= 0 ? r : L, .2, 1.6); if (r >= 0 || p.d >= 0) { L = p.d >= 0 ? p.d : r; q.pos.addScaledVector(q.dir, L); if (p.d < 0) world.normal(q.pos, N); else N.copy(p.n); kit.hitRock(q.pos, N, .5, p.d >= 0 ? 'metal' : 'rock', q.dir); snd('shade-nail', { pos: q.pos, gain: .6, rate: 1.2 }); q.stuck = 1e-3; q.t = NONE; q.free = true; return; }
        if (t) {
          q.pos.addScaledVector(q.dir, L); const s = G.director.stats; if (s) s.hits++; if (!owner(t)) { strike(t, HIT, q.pos, q.dir, 'silhouette'); q.on = false; return; } const R = cast(t, q.wall, q.n, C); q.run = 0; const hp = t.hp, res = strike(t, HIT * (t.boss ? .6 : 1), q.pos, q.dir, 'silhouette'); if (!kit.refused(q.pos, N.copy(q.dir).negate(), q.dir)) { spark(GLOW.star, q.pos, SC, 2.4, .16, 1); G.fx.sparks(q.pos, N, 9, { color: SC, speed: 14, spread: .8, life: .5, size: .05 }); }
          if (!R || t.boss && res === 'absorb' && t.hp >= hp) { q.back = 1e-3; snd('empty', { pos: q.pos, gain: .5, rate: .8 }); return; } q.t = t; q.R = R; q.dir.copy(C); q.pos.copy(t.pos);
        } else q.pos.addScaledVector(q.dir, step); if (q.run > RANGE && !q.t) { q.on = false; return; }
      } else { const L = q.pos.distanceTo(q.wall); if (L <= step) { q.pos.copy(q.wall); q.on = false; if (owner(q.t)) pin(q.t, q.wall, q.n, q.dir, q.R); q.t = null; return; } q.pos.addScaledVector(q.dir, step); }
    }
    Q.setFromUnitVectors(FWD, q.dir); mNail.put(q.pos, Q, 1.25, SC, 1.2); A.copy(q.pos).addScaledVector(q.dir, -5.5); glow.put(GLOW.bolt, A, q.pos, .30, SC, .55); gfx.addLight(q.pos, SC, 18, 11);
  }
  const NONE = { alive: false };
  function stepShade(s, dt) {
    s.age += dt; s.hit = damp(s.hit, 0, 5, dt); const t = s.t; if (!s.end && !owner(t)) loose(s, 1); if (!s.end && s.age > STAY) loose(s, 0); let k = 1, R = s.R; if (s.end) { s.end += dt; const u = s.end / (s.how === 2 ? .35 : .7); if (u >= 1) { s.on = false; s.t = null; return; } k = 1 - u; if (s.how) s.hit = Math.max(s.hit, 1 - u); } else { s.hp = t.hp; const left = STAY - s.age; if (left < 3) k = .62 + .38 * Math.sin(left * left * 5 + 1); }
    if (t) s.view = lay(t, s.d, R, s.m, s.view); const cell = t && s.view < 0 && t.boss ? art.lord(s.kind) : art.machine(s.kind, Math.max(0, s.view)); decal.put(s.c, R, s.d, cell, s.m, k, s.age, s.hit * kit.calm(), 0, s.n, s.seed); gfx.addLight(M.copy(s.c).addScaledVector(s.n, 2.2), SC, (16 + 40 * s.hit * kit.calm()) * k, 9 + R);
    if (!s.end || s.how !== 2) { Q.setFromUnitVectors(FWD, s.d); mNail.put(M.copy(s.c).addScaledVector(s.d, -.45), Q, 1.25 * (s.end ? k : 1), SC, .5 + s.hit); }
  }
  const muzzle = o => o.copy(P.pos).addScaledVector(P.right, -.92).addScaledVector(P.up, -.36).addScaledVector(P.fwd, 1.5);
  // A strip of nails along the left side, one missing for each that is out
  function dress() {
    if (W.currentAlt() !== def) return; const n = Math.min(6, def.ammo), ck = P.chaseK || 0, s = lerp(.20, .62, ck); for (let i = 0; i < n; i++) { M.copy(P.pos).addScaledVector(P.right, lerp(-.99 + i * .062, -1.55 + i * .30, ck)).addScaledVector(P.up, lerp(-.485 - i * .004, .55 + i * .10, ck)).addScaledVector(P.fwd, lerp(1.42, -.6, ck)); Q.copy(P.quat).multiply(Q2.setFromAxisAngle(X, .10)); mNail.put(M, Q, s, SC, .5); }
  }

  return { silhouette: {
    fire() { const q = nails.find(q => !q.on) || nails[0], s = G.director.stats; if (s) s.shots++; q.on = true; q.t = null; q.run = 0; q.back = 0; q.stuck = 0; q.free = false; muzzle(q.pos); if (world.sd(q.pos.x, q.pos.y, q.pos.z) < .1) q.pos.copy(P.pos); q.dir.subVectors(AIM, q.pos).normalize(); snd('sling-throw', { gain: .6, rate: 1.7 }); P.recoil = Math.min(1, P.recoil + .4); P.kick.addScaledVector(P.fwd, -.06); spark(GLOW.star, M.set(-.92, -.36, 1.7), SC, .5, .08, .5, true); return true; },
    step(dt) {
      frame++; if (dt > 0) for (const s of shades) if (s.on && !s.end && G.targets.indexOf(s.tg) < 0) s.on = false; for (const q of nails) if (q.on) { if (q.stuck) { q.stuck += dt; if (q.stuck > 5) { q.on = false; continue; } Q.setFromUnitVectors(FWD, q.dir); mNail.put(M.copy(q.pos).addScaledVector(q.dir, -.4), Q, 1.25 * clamp((5 - q.stuck) * 3), SC, .3); } else stepNail(q, dt); } for (const s of shades) if (s.on) stepShade(s, dt);
      want = null; if (W.currentAlt() === def && def.ammo > 0 && P.alive && G.state === 'play' && !G.demo) { const t = W.aimTarget; if (owner(t) && (wantR = cast(t, wantAt, wantN, wantD))) { want = t; preView = lay(t, wantD, wantR, pre, preView); if (t.boss && !art.kindReady) art.kindReady = true; decal.put(wantAt, wantR, wantD, preView < 0 && t.boss ? art.lord(G.wardens?.kind || G.level.warden?.kind || '') : art.machine(t.type, Math.max(0, preView)), pre, .9, 9, 0, 1, wantN, 1); } } dress();
    },
    reticle(pen) { // the four sides of a nail; with a machine in the sights the size of its shadow on the wall, or a stroke through it where no wall is
      const { x, y, K, c } = pen, g = pen.gap + 13 * K, up = 9 * K; for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { const w = 2.3 * K; c.beginPath(); c.moveTo(x + a * g, y + b * g); c.lineTo(x + a * (g + up) + b * w, y + b * (g + up) - a * w); c.lineTo(x + a * (g + up) - b * w, y + b * (g + up) + a * w); c.closePath(); c.fillStyle = 'rgba(10,9,16,.92)'; c.fill(); pen.stroke(pen.color, 1.2, want ? 1 : .6); }
      const n = shades.reduce((q, s) => q + (s.on && !s.end ? 1 : 0), 0); for (let i = 0; i < n; i++) { const px = x + (i - (n - 1) / 2) * 9 * K, py = y + g + up + 9 * K; pen.arc(px, py, 3 * K, 0, TAU); c.fillStyle = 'rgba(10,9,16,.95)'; c.fill(); pen.stroke(pen.color, 1.4, .95); }
      const t = W.aimTarget; if (!want && def.ammo > 0 && owner(t)) { const s = 4.5 * K, py = y - g - up - 8 * K; pen.arc(x, py, s, 0, TAU); pen.stroke(pen.color, 1.2, .6); pen.seg(x - s, py + s, x + s, py - s); pen.stroke(pen.color, 1.4, .8); }
    },
    clear() { for (const q of nails) { q.on = false; q.t = null; } for (const s of shades) { if (s.on) { const i = G.targets.indexOf(s.tg); if (i >= 0) G.targets.splice(i, 1); } s.on = false; s.t = null; s.tg.alive = false; } want = null; },
    get tell() { return { shades: shades.filter(s => s.on && !s.end), nails: nails.filter(q => q.on), want, R: wantR }; }
  } };
}

// ELSEWHERE (lamp, key 4): hold it, and the choir hunts a voice where you look. It is a second lantern made of nothing but lines, and it says "here".
// What fools them is in enemies.js: G.enemies.lure = e => a stand-in (standIn() in friend.js) or null, asked for each machine and each frame (arms-night-voice-lure.js lets several ask).
// While it gives one the machine is `lured`: its shots strike its own kind, three times as hard (a lance 1.6 times), and lean to the nearest. Wardens know your voice and are not fooled.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { fair } from './signs.js';
import { build, flat, MIX } from './weapons.js'; // only used inside functions: weapons.js is still loading while this file is read
import { standIn } from './friend.js';
import { fools } from './arms-night-voice-lure.js';
const TAU = Math.PI * 2, H = Math.PI / 2, rnd = Math.random, v3 = () => new THREE.Vector3(), col = (r, g, b) => new THREE.Color(r, g, b), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0);
const A = v3(), B = v3(), C = v3(), D = v3(), E = v3(), M = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), HEARTH = col(1, .80, .46);
const NEAR = 12, FAR = 55, OFF = 2.5, RUN = 40, HEAR = 60, KNOWS = 14, AFTER = .8, STARTLE = 1.5, STRUCK = 1.6, LINE = 3, GLYPH = [[-.75, -.8, -.95, 1, .95, 1, .75, -.8, -.75, -.8], [-1.05, -.8, 0, -1.65, 1.05, -.8]];

export const lamps = [{ id: 'elsewhere', name: 'Elsewhere', short: 'ELS', color: col(.62, 1, .72), cost: 9, bot: (t, d, near, P) => P.light > 40 && !t.boss && (near >= 3 || near >= 2 && P.hull < 40) ? 4 : 0 }];
const cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), torus = (r, w, a = 6, b = 28, arc = TAU) => new THREE.TorusGeometry(r, w, a, b, arc);
const lantern = () => [[flat(new THREE.OctahedronGeometry(.20, 1)), MIX.glow, [0, -.04, 0], [0, 0, 0], [.8, 1.35, .8]], ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * TAU / 6; return [cyl(.018, .018, .86, 5), MIX.brass, [Math.cos(a) * .34, 0, Math.sin(a) * .34]]; }), ...[-.43, .43].map(y => [torus(.34, .032, 6, 6), MIX.brass, [0, y, 0], [H, 0, 0]]), [torus(.40, .024, 5, 6), MIX.glint, [0, -.52, 0], [H, 0, 0]], ...[0, 1, 2, 3, 4, 5].map(i => { const a = i * TAU / 6, q = new THREE.Quaternion().setFromUnitVectors(Y, new THREE.Vector3(-Math.cos(a) * .34, .36, -Math.sin(a) * .34).normalize()), e = new THREE.Euler().setFromQuaternion(q); return [cyl(.016, .016, .50, 5), MIX.brass, [Math.cos(a) * .17, .61, Math.sin(a) * .17], [e.x, e.y, e.z]]; }), [torus(.10, .022, 5, 14), MIX.brass, [0, .90, 0]]];
export const relics = {
  // a lantern made of lines, and the rings its voice sends out
  elsewhere: () => build([...lantern(), ...[.60, .80, 1.00].flatMap((r, i) => [[torus(r, .016 + .004 * i, 5, 40, 1.5), i === 1 ? MIX.glint : MIX.glow, [0, 0, 0], [0, 0, -.75]], [torus(r, .016 + .004 * i, 5, 40, 1.5), i === 1 ? MIX.glint : MIX.glow, [0, 0, 0], [0, 0, Math.PI - .75]]])])
};
// A tuning fork in its little socket
const fork = () => build([...[-1, 1].map(s => [cyl(.040, .046, 1.0, 8), MIX.brass, [s * .15, .62, 0]]), [torus(.15, .044, 7, 14, Math.PI), MIX.brass, [0, .13, 0], [0, 0, Math.PI]], [cyl(.044, .036, .34, 8), MIX.brass, [0, -.17, 0]], [cyl(.12, .16, .14, 10), MIX.steel, [0, -.38, 0]], [torus(.13, .020, 5, 18), MIX.glow, [0, -.31, 0], [H, 0, 0]], ...[-1, 1].map(s => [flat(new THREE.IcosahedronGeometry(.052, 1)), MIX.glow, [s * .15, 1.14, 0]])]);

// Lines of light that keep their width however far off they are. Vertex: this end, `normal` the other end, uv the side and which end, colour: what it is a part of (0 the frame, 1 the flame, 2 a ring of sound)
function wires(kit) {
  const P = [], N = [], UV = [], K = [], I = [], seg = (a, b, k, ph = 0) => { const o = P.length / 3; for (const [p, q, e] of [[a, b, 0], [b, a, 1]]) for (const s of [-1, 1]) { P.push(...p); N.push(...q); UV.push(e ? -s : s, e); K.push(k, ph, 0); } I.push(o, o + 1, o + 3, o, o + 3, o + 2); }, hex = (r, y, i, n = 6, t = 0) => { const a = i / n * TAU + t; return [Math.cos(a) * r, y, Math.sin(a) * r]; };
  for (let i = 0; i < 6; i++) { seg(hex(.50, -.62, i), hex(.50, -.62, i + 1), 0, .9); seg(hex(.50, .46, i), hex(.50, .46, i + 1), 0, .9); seg(hex(.62, .40, i), hex(.62, .40, i + 1), 0, .4); seg(hex(.60, -.76, i), hex(.60, -.76, i + 1), 0, .6); seg(hex(.50, -.62, i), hex(.50, .46, i), 0, 1); seg(hex(.62, .40, i), [0, 1.02, 0], 0, .8); seg(hex(.50, -.62, i), hex(.60, -.76, i), 0, .5); seg(hex(.50, .10, i), hex(.50, .46, i + 1), 0, .22); seg(hex(.50, .46, i), hex(.50, .10, i + 1), 0, .22); seg(hex(.50, .10, i), hex(.50, .10, i + 1), 0, .35); }
  for (let i = 0; i < 12; i++) { const c = (j, r) => [Math.cos(j / 12 * TAU) * r, 1.17 + Math.sin(j / 12 * TAU) * r, 0]; seg(c(i, .15), c(i + 1, .15), 0, .9); }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const w = .19 - j * .055, a = hex(w, -.16 + j * .02, i, 4, j * .5); seg(a, [0, .30 - j * .10, 0], 1, 1); seg(a, [0, -.42 + j * .08, 0], 1, 1); seg(a, hex(w, -.16 + j * .02, i + 1, 4, j * .5), 1, .7); }
  for (let j = 0; j < 4; j++) for (let i = 0; i < 40; i++) seg([Math.cos(i / 40 * TAU), 0, Math.sin(i / 40 * TAU)], [Math.cos((i + 1) / 40 * TAU), 0, Math.sin((i + 1) / 40 * TAU)], 2, j / 4);
  const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', P, 3], ['normal', N, 3], ['color', K, 3], ['uv', UV, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.setIndex(I);
  const mat = kit.gfx.fxMaterial({
    name: 'elsewhere', ink: .6, depthTest: false, head: kit.HEAD, defines: { HAS_COLOR: 1 }, attributes: 'in vec4 iA,iB,iC;', varyings: 'vec4 vL;vec4 vC;', // iA place and size, iB turn, how far it is there, voice, seed
    vertexHead: /* glsl */`vec3 fr(vec3 p,float k){float ph=vCol.y;if(k>1.5){float t=fract(uTime*.42+ph);return vec3(p.x*(1.0+t*4.2),-.08+.22*sin(atan(p.z,p.x)*3.+uTime*2.+ph*9.)*t,p.z*(1.0+t*4.2));}
 if(k>.5){float f=vnoise(vec3(uTime*7.,ph,iB.w*9.));p.xz*=.85+.5*iB.z*f;p.y=p.y*(1.+.45*iB.z*f)+.03*sin(uTime*11.+p.x*9.);}
 float sc=mix(vnoise(vec3(p.y*3.,uTime*2.4,iB.w*7.))-.5,0.,.2);p.x+=sc*.05*(1.-iB.y)*8.;float c=cos(iB.x),s=sin(iB.x);p.xz=mat2(c,-s,s,c)*p.xz;return p;}`,
    vertex: /* glsl */`{float k=vCol.x;float e=uv.y;vec3 a=iA.xyz+fr(position,k)*iA.w,b=iA.xyz+fr(normal,k)*iA.w,d=e<.5?b-a:a-b,v=uEye-a;vec3 sd=normalize(cross(d,v)+1e-6);float L=length(v);float w=max((k>1.5?.030:.040)*iA.w,L*.0030);pos=a+sd*uv.x*w*1.9;nrm=v/L;vL=vec4(uv.x*1.9,k,k>1.5?fract(uTime*.42+vCol.y):vCol.y,position.y);vC=iC;vC.a*=k>1.5?1.:smoothstep(0.,1.,iB.y*1.6-abs(position.y)*.6);vSeed=iB.z;}`,
    fragment: /* glsl */`float y=abs(vL.x)/1.9,core=smoothstep(.62,.18,y),k=vC.a;vec3 C=vC.rgb;vec3 c0;if(vL.y>1.5){float f=1.-vL.z;c0=C*(core*.9+.25*(1.-y))*f*f*smoothstep(0.,.12,vL.z)*.9*(.35+.65*vSeed);}else if(vL.y>.5)c0=mix(vec3(1.,.78,.40),vec3(1.),.35)*(core*1.7+.4*(1.-y))*(.7+.8*vSeed);
else c0=mix(C,vec3(1.),.42*core)*(core*1.35+.34*(1.-y)*(1.-y))*(.35+.65*vL.z)*(.86+.14*sin(vL.w*9.-uTime*5.));
c.rgb=c0*k*mix(.42,1.,soft(.3))*smoothstep(1.,3.,vDepth)*exp(-vDepth*uFogD*.25)*(vL.y>1.5?2.6:vL.y>.5?8.:6.);c.a=vL.y>1.5?0.:.62*k*smoothstep(1.,.45,y)*(.35+.65*vL.z);`
  }), p = kit.pool(new kit.Pool(kit.G, g, mat, 3, [['iA', 4], ['iB', 4], ['iC', 4]], kit.gfx.fScene, 7));
  p.put = (o, s, turn, there, voice, seed, c, k) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [a, b, e] = p.d; a[i] = o.x; a[i + 1] = o.y; a[i + 2] = o.z; a[i + 3] = s; b[i] = turn; b[i + 1] = there; b[i + 2] = voice; b[i + 3] = seed; e[i] = c.r; e[i + 1] = c.g; e[i + 2] = c.b; e[i + 3] = k; }; return p;
}

export function create(kit) {
  const { G, P, W, gfx, GLOW, glow, spark, strike } = kit, world = G.world, def = kit.def('elsewhere'), EC = def.color, wire = wires(kit), mFork = kit.model(fork(), 2), lure = fools(G);
  kit.hint('elsewhere', 'Elsewhere', 'Hold it, and they hunt a voice where you look.');
  const snd = (n, o) => G.audio.play(n, o), foe = t => t.alive && !t.friend && !t.ghost && (t.boss || t.T);
  let on = false, after = 0, there = 0, age = 0, say = 0, voice = .5, loud = 0, cur = 0, loop = null, n = 0, far = 30, tremble = 0, seed = 0; const goal = v3(), was = v3(), threads = Array.from({ length: 12 }, () => ({ e: null, t: 9 })); let threadI = 0;
  // What they believe is the ship. Whatever would have hurt it there strikes one of theirs instead: the first one near a lance's way, or whoever is close to it
  const ghost = standIn({ radius: 1.7, hurt(amount, from) {
    if (!(amount > 0) || !from?.isVector3) return; A.subVectors(ghost.pos, from); const L = A.length() || 1; A.divideScalar(L); let best = null, bd = 1e9; for (const t of G.targets) { if (!foe(t) || t.boss || t.pos === from || !fair(t)) continue; C.subVectors(t.pos, from); const b = C.dot(A); if (b < 1 || b > L + 40) continue; const off = Math.sqrt(Math.max(0, C.lengthSq() - b * b)) - t.radius; if (off < LINE && b < bd) { bd = b; best = t; } }
    if (!best) return; C.copy(best.pos).addScaledVector(A, -best.radius * .8); strike(best, amount * STRUCK, C, A, 'kin'); spark(GLOW.star, C, EC, 2.6, .18, 1); } });
  // Asked for each machine: near the ship it sees the lantern itself, and after a loud noise from there it looks round
  const ask = e => {
    const d = e.pos.distanceTo(P.pos), had = e.fooled === seed; if (d < KNOWS + (had ? 0 : 3) || loud > 0 && d < 40 || e.pos.distanceTo(ghost.pos) > HEAR + (had ? 6 : 0)) { e.fooled = 0; return null; }
    if (!had) { if (!on) return null; e.fooled = seed; e.seeT = 0; const q = threads[threadI++ % threads.length]; q.e = e; q.t = 0; } return ghost;
  };
  const hear = e => { if ((e.kind === 'heavy' || e.kind === 'boost' || e.kind === 'comet') && e.pos.distanceToSquared(P.pos) < 144) loud = STARTLE; };
  // Where it stands: on the sight line, as far as the machine nearest the line, or 2.5 m before the rock
  function find(o) {
    if (G.demo) { o.set(0, 0, 0); let k = 0; for (const e of G.enemies.list) if (e.awake && !e.friend && e.pos.distanceToSquared(P.pos) < 2500 && e.pos.distanceToSquared(P.pos) > 200) { o.add(e.pos); k++; } if (k) { o.divideScalar(k); if (world.sd(o.x, o.y, o.z) > OFF && world.clear(P.pos, o, .2)) return o; } }
    let h = world.raycast(P.pos, P.fwd, FAR + OFF, .3); if (h < 0) h = FAR + OFF; const q = kit.props(P.pos, P.fwd, h, .8, 2.5); if (q.d >= 0) h = Math.min(h, q.d); let want = Math.min(36, h - OFF), ba = .11; for (const t of G.enemies.list) { if (!t.alive || t.friend || t.ghost) continue; A.subVectors(t.pos, P.pos); const L = A.length(); if (L > FAR || L < NEAR || L > h) continue; const an = Math.acos(clamp(A.dot(P.fwd) / L, -1, 1)); if (an < ba) { ba = an; want = Math.min(want, L + t.radius + 1); } }
    far = damp(far, Math.max(want, Math.min(NEAR, h - OFF), 3), 5, G.dt || .016); return o.copy(P.pos).addScaledVector(P.fwd, Math.min(far, Math.max(3, h - OFF)));
  }
  function start() { on = true; after = 0; age = 0; say = 0; seed = 1 + (seed % 9999); far = 30; for (let i = 0; i < 12; i++) find(goal); find(goal); far = goal.distanceTo(P.pos); ghost.pos.copy(goal); was.copy(goal); cur = G.noise.n; loud = 0; ghost.alive = true; ghost.invuln = 0; snd('kinsong-join', { pos: ghost.pos, gain: .7, rate: 1.45 }); snd('kinsong-join', { gain: .16, rate: 1.45 }); spark(GLOW.ring, ghost.pos, EC, 5, .5, 1); G.fx.flash?.(ghost.pos, EC, 60 * kit.calm(), 16, .3); }
  // Gone: for a moment they still look at the empty place, and strike no more; then they turn round
  function stop() { if (!on) return; on = false; after = AFTER; ghost.invuln = 9; snd('kinsong-part', { pos: ghost.pos, gain: .5, rate: 1.5 }); G.fx.burst?.(ghost.pos, EC, 18, 5, { life: .8 }); loop?.stop?.(.25); loop = null; }
  function lost() { lure.off(ask); after = 0; n = 0; for (const e of G.enemies?.list || []) if (e.fooled) { e.fooled = 0; e.seeT = 0; e.lost = 0; if (e.lured === ghost) e.lured = null; } }

  return { elsewhere: {
    fire(dt, ticked) { if (ticked) { const s = G.director.stats; if (s) s.shots--; } if (!on) start(); }, release() { stop(); }, cancel() { stop(); },
    step(dt) {
      loud = Math.max(0, loud - dt); there = damp(there, on ? 1 : 0, on ? 9 : 14, dt); tremble = damp(tremble, on ? 1 : 0, 8, dt);
      if (on) {
        age += dt; cur = G.noise.read(cur, hear); if (dt > 0) { find(goal); D.subVectors(goal, ghost.pos); const L = D.length(), s = Math.min(L, RUN * G.pace.cruise * dt); if (L > 1e-3) ghost.pos.addScaledVector(D, s / L); world.collide(ghost.pos, 1.2, A); ghost.vel.subVectors(ghost.pos, was).divideScalar(dt).clampLength(0, 40); was.copy(ghost.pos); ghost.speed = ghost.vel.length(); ghost.fwd.copy(P.fwd); ghost.right.copy(P.right); ghost.up.copy(P.up); ghost.quat.copy(P.quat); }
        if ((say -= dt) <= 0) { say = .5; voice = 1; G.noise.make('voice', ghost.pos); } lure.on(ask); if (!loop) loop = G.audio.loop?.('voice-loop', { pos: ghost.pos, gain: .9 }) || null; else loop.set?.({ pos: ghost.pos, gain: .9 });
      } else if (after > 0) { lure.on(ask); if ((after -= dt) <= 0) lost(); }
      voice = damp(voice, .25, 5, dt); n = 0; if (on) for (const e of G.enemies.list) if (e.alive && e.lured === ghost) { n++; glow.put(GLOW.soft, A.copy(e.pos).addScaledVector(Y, e.r + .9), A, .55, EC, 1.1); }
      if (there > .02) { const d = ghost.pos.distanceTo(P.pos), s = (1.7 + d * .085) * (.7 + .3 * there); wire.put(ghost.pos, s, gfx.time * .5, there, voice, seed % 7, EC, there * (.9 + .35 * voice)); glow.put(GLOW.soft, A.copy(ghost.pos).addScaledVector(Y, -.1 * s), A, s * .85, HEARTH, 5 * there * (.6 + .5 * voice)); gfx.addLight(ghost.pos, HEARTH, 34 * there * (.75 + .3 * voice), 14); }
      for (const q of threads) { if (q.t >= .3) { q.e = null; continue; } q.t += dt; if (!q.e?.alive) continue; const k = Math.sin(clamp(q.t / .3) * Math.PI); B.lerpVectors(q.e.pos, ghost.pos, clamp(q.t / .16)); glow.put(GLOW.bolt, q.e.pos, B, .15, EC, .8 * k); }
      if (W.current() === def || there > .05) { const ck = P.chaseK || 0, q = gfx.time, s = lerp(.115, .52, ck); M.copy(P.pos).addScaledVector(P.right, lerp(.60, .0, ck)).addScaledVector(P.up, lerp(-.60, .55, ck)).addScaledVector(P.fwd, lerp(1.60, -1.5, ck)); Q.copy(P.quat).multiply(Q2.setFromAxisAngle(X, lerp(-.1, -.5, ck) + tremble * .05 * Math.sin(q * 157))).multiply(Q2.setFromAxisAngle(Y, .5 + tremble * .07 * Math.sin(q * 131))); mFork.put(M, Q, s, EC, .5 + 1.4 * tremble * (.6 + .4 * voice)); }
    },
    reticle(pen) { // the little lantern as an outline, a tick over everyone who believes it, and as many small ones under the sights
      const { x, y, K } = pen; if (on) { const o = pen.toScreen(M.copy(ghost.pos), pen.lp ||= {}); if (o.z > 1) { const r = clamp(1500 * K / Math.max(12, o.z), 26 * K, 70 * K); for (let i = 0; i < 4; i++) { const w = i * H + H / 2, q = .30; pen.arc(o.x, o.y, r, w - q, w + q); pen.stroke(pen.color, 1.7, .9); } } }
      const s = 11 * K, a = .65; if (!on) { for (const q of GLYPH) for (let i = 0; i + 3 < q.length; i += 2) { pen.seg(x + q[i] * s, y + q[i + 1] * s, x + q[i + 2] * s, y + q[i + 3] * s); pen.stroke(pen.color, 1.5, a); } pen.arc(x, y - 1.92 * s, .24 * s, 0, TAU); pen.stroke(pen.color, 1.3, a); return true; }
      for (const e of G.enemies.list) { if (!e.alive || e.lured !== ghost) continue; const o = pen.toScreen(M.copy(e.pos).addScaledVector(P.up, e.r + 1.2), pen.lp ||= {}); if (o.z < 1) continue; const t = 6.5 * K; pen.seg(o.x - t, o.y - t * .2, o.x - t * .25, o.y + t * .55); pen.stroke('#8dffb0', 3, 1); pen.seg(o.x - t * .25, o.y + t * .55, o.x + t, o.y - t * .9); pen.stroke('#8dffb0', 3, 1); }
      for (let i = 0; i < Math.min(n, 9); i++) { const px = x + (i - (Math.min(n, 9) - 1) / 2) * 8 * K, py = y + pen.gap + 20 * K; pen.seg(px - 2.6 * K, py, px - .6 * K, py + 2.4 * K); pen.stroke('#8dffb0', 1.9, .95); pen.seg(px - .6 * K, py + 2.4 * K, px + 3 * K, py - 2.6 * K); pen.stroke('#8dffb0', 1.9, .95); } return true;
    },
    clear() { on = false; there = tremble = 0; loop?.stop?.(.1); loop = null; for (const q of threads) { q.e = null; q.t = 9; } lost(); },
    get tell() { return { on, n, after, pos: ghost.pos, far, ghost }; }
  } };
}

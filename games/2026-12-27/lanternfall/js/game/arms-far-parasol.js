// PARASOL: hold to open a flower of light before the ship. What the choir throws at it is caught, and each catch burns in one of its petals.
// Let go, and the whole flower flies where you look. One mesh draws them all: the open one, the thrown ones, and the last bloom where they land.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { spare } from './signs.js';
import { build, flat, MIX } from './weapons.js'; // only used inside functions
const TAU = Math.PI * 2, H = Math.PI / 2, rnd = Math.random, v3 = () => new THREE.Vector3(), col = (r, g, b) => new THREE.Color(r, g, b);
const A = v3(), B = v3(), C = v3(), D = v3(), E = v3(), N = v3(), M = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), GOLD = col(1, .74, .24), FIRE = col(1, .40, .14);
const LEAVES = 8, R = 2.75, AHEAD = 3.5, CONE = Math.cos(75 * Math.PI / 180), CLEAN = .25, WORTH = 26, FAST = 160, BURST = 7;
export const parasolDef = { id: 'parasol', name: 'Parasol', short: 'PSL', color: col(1, .80, .62), cost: 6, bot: (t, d, near, P) => { const W = P.G.weapons, n = W.shotCount(); let m = 0; for (let i = 0; i < n; i++) { const s = W.shots[i]; if (!s.friend && s.kind !== 3 && s.pos.distanceToSquared(P.pos) < 2500) m++; } return m > 2 ? (t.boss ? 1 : 4) : m && !t.boss ? 1 : 0; /* before a warden there is always something in the air, and a flower wins no fight by itself */ } };

const torus = (r, w, a = 6, b = 28, arc = TAU) => new THREE.TorusGeometry(r, w, a, b, arc), ico = (r, d = 0) => flat(new THREE.IcosahedronGeometry(r, d)), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), around = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU, i));
// One petal as a bent sheet, thick enough to be seen from its edge
function leaf(len, wide, bend) { const g = new THREE.BufferGeometry(), P = [], I = [], U = 6, W = 8; for (const s of [1, -1]) { const o = P.length / 3; for (let i = 0; i <= W; i++) for (let j = 0; j <= U; j++) { const r = i / W, a = j / U * 2 - 1, w = wide * Math.pow(Math.sin(Math.PI * (.10 + .84 * r)), .75) * (1 - .25 * r); P.push(a * w, r * len, Math.sin(r * H) * bend + a * a * w * .35 + s * .012); } for (let i = 0; i < W; i++) for (let j = 0; j < U; j++) { const q = o + i * (U + 1) + j; if (s > 0) I.push(q, q + 1, q + U + 1, q + 1, q + U + 2, q + U + 1); else I.push(q, q + U + 1, q + 1, q + 1, q + U + 1, q + U + 2); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); return g; }
// A flower on a handle, half open, three of its petals already burning
export const parasolRelic = () => { const L = leaf(.92, .34, -.30), rib = leaf(.95, .035, -.30), parts = [[cyl(.030, .030, 1.5, 6), MIX.steel, [0, -.42, 0]], [torus(.15, .032, 5, 14, Math.PI), MIX.brass, [-.15, -1.16, 0], [Math.PI, 0, 0]], [cyl(.10, .05, .16, 8), MIX.brass, [0, .30, 0]], [ico(.13, 1), MIX.glow, [0, .46, 0]], [ico(.05), MIX.glint, [0, .66, 0]]]; around(8, (a, i) => { const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), .95)), e = new THREE.Euler().setFromQuaternion(q); const o = new THREE.Vector3(0, .34, 0).addScaledVector(new THREE.Vector3(Math.sin(a), 0, Math.cos(a)), .07); parts.push([L, i & 1 ? [.10, 0, .05] : [.20, 0, .05], o.toArray(), [e.x, e.y, e.z]]); for (const k of [.985, 1.02]) parts.push([rib, MIX.brass, [0, .34 + (k - 1) * .6, 0].map((v, j) => j === 1 ? v : o.getComponent(j) * (k > 1 ? .2 : 1.6)), [e.x, e.y, e.z]]); }); return build(parts); };

function flowers(kit) {
  const U = 6, W = 9, P = [], uv = [], I = []; for (let l = 0; l < LEAVES; l++) { const o = P.length / 3; for (let i = 0; i <= W; i++) for (let j = 0; j <= U; j++) { P.push(j / U * 2 - 1, i / W, l); uv.push(j / U, i / W); } for (let i = 0; i < W; i++) for (let j = 0; j < U; j++) { const q = o + i * (U + 1) + j; I.push(q, q + 1, q + U + 1, q + 1, q + U + 2, q + U + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I);
  const mat = kit.gfx.fxMaterial({
    name: 'flower', ink: .5, attributes: 'in vec4 iP,iQ,iS,iL,iG,iC;', varyings: 'vec4 vL;vec4 vS;vec4 vC;', head: kit.HEAD,
    // +z looks ahead. Shut, the petals lie along it like a bud; open, they stand out and curl back towards the pilot
    vertexHead: /* glsl */`vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 petal(float a,float r,float l,float o,float sp){float even=mod(l,2.),ph=mix(.10+.10*even,mix(.95,1.78,r)+.05*even,o),m=mix(.10,mix(.95,1.36,r),o)+.05*even*o;float rho=r*sin(m)+.02,z=r*cos(m)+.035*even;float sh=pow(sin(3.14159*mix(.10,.988,pow(r,.95))),.70)*(1.04-.08*r);float half_=.3927*1.22*sh;float an=l*.785398+a*half_+(1.-o)*r*1.5+sp;z+=(a*a*.10*o-.05*o)*sh+.012*sin(uTime*2.6+l*2.1+r*4.)*o;return vec3(cos(an)*rho,sin(an)*rho,z);}`,
    vertex: /* glsl */`float a=position.x,r=position.y,l=position.z;float o=iS.x;vec3 p=petal(a,r,l,o,iS.z),px=petal(a+.06,r,l,o,iS.z)-petal(a-.06,r,l,o,iS.z),py=petal(a,min(r+.05,1.),l,o,iS.z)-petal(a,max(r-.05,0.),l,o,iS.z);
pos=iP.xyz+qr(iQ,p*iP.w);nrm=qr(iQ,normalize(cross(px,py)+1e-6));float v=l<3.5?iL[int(l+.5)]:iG[int(l-3.5)];vL=vec4(a,r,l,v);vS=iS;vC=iC;`,
    fragment: /* glsl */`float a=vL.x,r=vL.y,l=vL.z,v=vL.w,k=vS.y,gold=step(1.001,v),f=clamp(v>1.?v-1.:v,0.,1.);vec3 C=vC.rgb;float hub=mix(smoothstep(.10,.34,r),1.,vS.w);float fr=1.-abs(dot(normalize(vNrm),V)),e=abs(a),px=fwidth(a)*1.4;
float rim=smoothstep(.90-px,.985,e)+smoothstep(.955,.995,r);float vein=smoothstep(.10+px*3.,0.,abs(fract((a*(1.15-.35*r)+.5)*5.)-.5)-.0)*(1.-r)*.6+smoothstep(.05+px,0.,e)*.9;
vec3 film=mix(C,.55+.45*cos(6.2832*(fr*1.1+r*.5+l*.07+vec3(0.,.33,.67))),.32);
vec3 body=film*(.050+.10*r*r+.34*pow(fr,2.5))+mix(C,vec3(1.),.25)*(rim*.62*smoothstep(.12,.5,r)+vein*.13);
// caught fire: it climbs in from the tip, and burns along the veins
float n=vfbm(vec3(a*1.6+l*7.,r*2.6-uTime*1.5,l*3.+uTime*.35)),n2=vnoise(vec3(a*4.+l*3.,r*7.-uTime*4.2,l*9.));float front=1.-f*1.15;float on=smoothstep(front-.10,front+.16,r+(n-.5)*.35)*step(.01,f);float shape=smoothstep(1.02,.70,e+(n2-.5)*.22)*smoothstep(1.03,.93,r);float ridge=1.-abs(2.*vnoise(vec3(a*2.2+n*1.8,r*3.4-uTime*2.1,l*5.))-1.);float ht=on*shape*sat(.10+1.25*(n-.30)+.55*pow(ridge,3.)+.25*(n2-.5)+.25*r);
float tongue=smoothstep(.18,.95,ht);vec3 fire=mix(vec3(.75,.030,.012)*(.10+ht)*.62*on*shape+vec3(1.,.20,.022)*tongue*.80+vec3(1.,.62,.20)*pow(tongue,4.)*1.5,vec3(.90,.26,.015)*(.12+ht)*.62*on*shape+vec3(1.,.55,.07)*tongue*.95+vec3(1.,.90,.48)*pow(tongue,4.)*1.8,gold);fire*=mix(.62,1.,smoothstep(.10,.75,e))+.9*smoothstep(.07+px,0.,e)*ht;
fire+=mix(vec3(1.,.34,.10),vec3(1.,.78,.32),gold)*(exp(-pow((r-front)/.045,2.))*step(f,.98)*1.6+rim*.9*smoothstep(.2,.6,r)*on)*step(.01,f);float inner=mix(smoothstep(.34,.62,r),1.,vS.w);fire*=inner; // aboard, the fire keeps to the outer half: the pilot has to see
c.rgb=(body*(1.+vC.a*2.)+fire*(1.+.8*vC.a+vS.w*1.2))*hub*k;c.a=(.05*rim+.30*ht*on*inner+.03)*hub*sat(k);c*=smoothstep(.5,1.8,vDepth)*soft(.25);c.rgb*=exp(-vDepth*uFogD*.4);`
  }), p = kit.pool(new kit.Pool(kit.G, g, mat, 10, [['iP', 4], ['iQ', 4], ['iS', 4], ['iL', 4], ['iG', 4], ['iC', 4]], kit.gfx.fScene, 6));
  // open 0 bud .. 1 out (a little more bends it back), full: whether its heart is drawn too, v: eight petals (0 empty, up to 1 how far it has caught; 1..2 the same in gold), flash lifts it all
  p.put = (o, q, r, open, k, spin, full, v, c, flash) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [a, b, d, e, f, g] = p.d; a[i] = o.x; a[i + 1] = o.y; a[i + 2] = o.z; a[i + 3] = r; b[i] = q.x; b[i + 1] = q.y; b[i + 2] = q.z; b[i + 3] = q.w; d[i] = open; d[i + 1] = k; d[i + 2] = spin; d[i + 3] = full; for (let j = 0; j < 4; j++) { e[i + j] = v[j]; f[i + j] = v[j + 4]; } g[i] = c.r; g[i + 1] = c.g; g[i + 2] = c.b; g[i + 3] = flash; }; return p;
}

// What comes through the ship's own hurt() may be caught as well, if it was thrown or cast and not swung: how many petals it is worth
const CAST = { lance: 3, lightning: 3, fulgur: 3, watcher: 3, shot: 1, mine: 2, pendle: 2, fire: 2, toll: 2, shard: 1, petal: 1, nova: 0 };

export function createParasol(kit) {
  const { G, P, W, gfx, AIM, GLOW, WHITE, glow, spark, strike, muzzle } = kit, flower = flowers(kit), PC = kit.def('parasol').color, world = G.world;
  const snd = (n, o) => G.audio.play(n, o), stats = (shots, hits) => { const s = G.director.stats; if (s) { s.shots += shots; s.hits += hits; } };
  // petals: how far each has caught (0..1) and whether it is gold. order: each new one opens across from the last, so the flower stays balanced
  const have = new Float32Array(LEAVES), gold = new Uint8Array(LEAVES), v = new Float32Array(LEAVES), ORDER = [0, 4, 2, 6, 1, 5, 3, 7]; let n = 0, on = false, open = 0, age = 9, flash = 0, spin = 0, rest = 0, tremble = 0, noteT = 0, catches = 0; const at = v3(), quat = new THREE.Quaternion(), flown = [];
  const ahead = () => { const ck = P.chaseK || 0; at.copy(P.pos).addScaledVector(P.fwd, AHEAD - .5 * tremble).addScaledVector(P.up, -.02 + ck * 1.5); /* seen from behind it is drawn greater, and stands clear of the wings */ Q2.setFromUnitVectors(Z, D.set(0, 0, -1)); quat.copy(P.quat).multiply(Q2); };
  const covers = p => { A.subVectors(p, P.pos); const L = A.length(); return L < .01 || A.dot(P.fwd) / L > CONE; };
  function petal(worth, from, c) {
    const clean = age < CLEAN; catches++; if (clean) { P.refuel(6); snd('parasol-clean', { gain: 1 }); G.events.emit('parasol', { clean: true }); }
    const room = LEAVES - n; if (!room && !clean) P.light = Math.max(0, P.light - 3 * worth); /* a full flower can hold no more: what it still turns away, it pays for */ for (let i = 0; i < worth && n < LEAVES; i++) { const l = ORDER[n++]; have[l] = .02; gold[l] = clean ? 1 : 0; } if (clean) for (let i = 0, k = worth - room; i < LEAVES && k > 0; i++) if (!gold[ORDER[i]]) { gold[ORDER[i]] = 1; k--; }
    flash = Math.min(1.4, flash + .5 + .2 * worth); tremble = 1; if (noteT <= 0) { noteT = .05; snd('parasol-catch', { gain: .75, rate: Math.pow(2, [0, 2, 4, 7, 9, 12, 14, 16][Math.max(0, n - 1)] / 12) }); }
    A.subVectors(from, P.pos).normalize(); B.copy(P.pos).addScaledVector(A, AHEAD * .8); spark(GLOW.star, B, clean ? GOLD : c, clean ? 3.6 : 2.2, clean ? .26 : .16, 1.1); G.fx.sparks(B, A, clean ? 14 : 7, { color: clean ? GOLD : c, speed: 13, spread: 1, life: .45, size: .045 }); if (clean) { spark(GLOW.ring, B, GOLD, 4.2, .4, 1.1); G.fx.flash?.(B, GOLD, 160, 18, .2); } P.kick.addScaledVector(A, -.03 * worth);
  }
  // Lances and the like never hang in the air: they ask the ship whether they hurt it. Ask the flower first
  const hurt = P.hurt; P.hurt = function (amount, from, kind, quiet) { const w = CAST[kind]; if (on && w && from && !quiet && P.alive && !G.slip?.active && open > .25 && covers(from)) { petal(w, from, W.threatColor); if (kind === 'lance' || w > 2) P.shake(.12); return; } return hurt.call(this, amount, from, kind, quiet); };
  function guard() { // the shots that would arrive with this step
    if (open < .25 && age > .3) return; const dt = G.dt; kit.eachShot(s => { if (s.friend) return false; const x = P.pos.x - s.pos.x, y = P.pos.y - s.pos.y, z = P.pos.z - s.pos.z, d2 = x * x + y * y + z * z, reach = AHEAD + s.speed * dt + 1.2; if (d2 > reach * reach || !covers(s.pos)) return false;
      if (s.kind === 3) { if (s.fuse > 0 || d2 > 30) return false; petal(2, s.pos, s.color); return true; } const sp = s.vel.length() || 1, b = (x * s.vel.x + y * s.vel.y + z * s.vel.z) / sp; if (b < -.5) return false; const off = Math.sqrt(Math.max(0, d2 - b * b)); if (s.kind === 2 || off > 3.1) return false; petal(s.kind === 0 ? 2 : 1, s.pos, s.color); return true; });
  }
  function shut() { on = false; }
  function puff() { // nothing caught: still a breath of air
    snd('parasol-throw', { gain: .5, rate: 1.25 }); stats(1, 0); spark(GLOW.ring, A.copy(P.pos).addScaledVector(P.fwd, 6), PC, 4, .35, .6); G.fx.burst(A, PC, 14, 9, { life: .5 }); P.vel.addScaledVector(P.fwd, -4); for (const t of G.targets) { if (!t.alive || !t.push || t.friend?.P || !t.a && t.kind !== 'mine') continue; B.subVectors(t.pos, P.pos); const d = B.length(); if (d > 16 + t.radius || B.dot(P.fwd) < d * .45) continue; t.push(B.multiplyScalar(30 * (1 - .6 * d / 18) / d)); }
  }
  function hurl() {
    if (!n) return puff(); let sum = 0, gd = 0; for (let l = 0; l < LEAVES; l++) if (have[l]) { sum += WORTH * (gold[l] ? 1.5 : 1); gd += gold[l]; } ahead(); const f = { p: at.clone(), d: v3(), v: new Float32Array(LEAVES), n, dmg: sum, age: 0, spin, q: quat.clone(), out: 0, R: 1.15, gold: gd > n / 2, seen: null, trail: G.fx.trail?.(gd > n / 2 ? GOLD : FIRE, .35 + .05 * n, 26, .35) }; for (let l = 0; l < LEAVES; l++) f.v[l] = have[l] ? 1 + gold[l] : 0; f.d.subVectors(AIM, f.p).normalize(); flown.push(f); stats(1, 0);
    snd('parasol-throw', { gain: .8 + .05 * n, rate: 1.12 - .03 * n }); P.recoil = 1; P.kick.addScaledVector(P.fwd, -.08 - .02 * n); P.vel.addScaledVector(P.fwd, -1 - .5 * n); P.shake(.04 + .015 * n); spark(GLOW.star, at, f.gold ? GOLD : FIRE, 3, .14, 1); empty();
  }
  function empty() { n = 0; have.fill(0); gold.fill(0); }
  function land(f, t, p, nn, solid) {
    f.out = 1e-3; f.trail?.end?.(); f.trail = null; const c = f.gold ? GOLD : FIRE, big = f.n >= 5; f.R1 = big ? 7 : 2.2 + f.n * .35; if (t) { const r = strike(t, f.dmg, p, f.d, 'parasol'); stats(0, 1); if (!kit.refused(p, nn, f.d) && (r === 'armor' || r === 'absorb')) G.fx.impact(p, nn, 'metal', .6); } else kit.hitRock(p, nn, .5, solid ? 'metal' : 'rock', f.d);
    if (big) for (const o of [...G.targets]) { if (!o.alive || o === t || o.friend?.P || spare(o)) continue; const d = o.pos.distanceTo(p) - o.radius; if (d > BURST) continue; E.subVectors(o.pos, p).normalize(); strike(o, f.dmg * .6 * (1 - .6 * clamp(d / BURST)), B.copy(o.pos).addScaledVector(E, -o.radius * .8), E, 'parasol'); o.push?.(E.multiplyScalar(14)); }
    spark(GLOW.star, p, c, 2.5 + f.n * .5, .2, 1.2); G.fx.ring(p, null, c, big ? 9 : 4, .45); G.fx.flash?.(p, c, 50 + 22 * f.n, 14 + f.n * 1.5, .3); G.fx.sparks(p, nn, 8 + f.n * 5, { color: c, speed: 22, spread: 1, life: .7, size: .055 }); for (let i = 0; i < f.n; i++) G.fx.burst(p, i & 1 ? c : PC, 4, 9, { life: 1.1, grav: .5 }); if (big) { G.fx.explode(p, { size: 3.2, color: c, heat: .7, smoke: .15, debris: 0, light: .35, shock: 1, shake: false }); W.bloom(p, c, BURST, .45, 1.3); snd('explode-s', { pos: p, gain: .8, rate: 1.1 }); } else snd('explode-s', { pos: p, gain: .4, rate: 1.5 }); if (!t || t.boss) kit.scorch(p, .5, .3); f.p.copy(p); f.q.setFromUnitVectors(Z, nn);
  }
  function stepFlown(dt) {
    for (let i = flown.length - 1; i >= 0; i--) {
      const f = flown[i], c = f.gold ? GOLD : FIRE; if (f.out) { f.out += dt; const u = f.out / (f.n >= 5 ? .55 : .38); if (u >= 1) { flown.splice(i, 1); continue; } const w = 1 - Math.pow(1 - u, 3); flower.put(f.p, f.q, lerp(1, f.R1, w), .55 + .75 * w, (1 - u) * 1.25, f.spin + w * 1.6, 1, f.v, PC, .5 * (1 - u) * kit.calm()); gfx.addLight(f.p, c, (50 + 16 * f.n) * (1 - u), 24, true); continue; }
      if (dt > 0) {
        f.age += dt; f.spin += dt * 15; const step = FAST * dt; if (f.seen === null) { f.seen = W.aimTarget || false; } if (f.seen && f.seen.alive && f.age < .8) { E.subVectors(f.seen.pos, f.p).normalize(); const an = Math.acos(clamp(f.d.dot(E), -1, 1)); if (an > .001 && an < .5) f.d.lerp(E, Math.min(1, 1.6 * dt / an)).normalize(); }
        W.bend?.({ pos: f.p, dir: f.d, speed: FAST }, dt); const { t, d } = kit.sweep(f.p, f.d, step, .75); let L = d, met = t ? 1 : 0; const r = world.raycast(f.p, f.d, L, .25); if (r >= 0) { L = r; met = 2; } const q = kit.props(f.p, f.d, L, .5, 1.6); if (q.d >= 0) { L = q.d; met = 3; N.copy(q.n); } const y0 = f.p.y; f.p.addScaledVector(f.d, L); f.trail?.push(f.p);
        if (met === 1) { land(f, t, C.copy(f.p), N.subVectors(f.p, t.pos).normalize()); continue; } if (met) { if (met === 2) world.normal(f.p, N); land(f, null, C.copy(f.p), N, met === 3); continue; } if (kit.liquid(y0, f.p, f.d.y * L) || f.age > 1.5) { land(f, null, C.copy(f.p), N.copy(f.d).negate()); continue; }
      }
      const g = smooth(0, .14, f.age), hold = .42 + .10 * Math.sin(f.age * 30); f.q.setFromUnitVectors(Z, f.d); flower.put(f.p, f.q, lerp(R * (1 + .9 * (P.chaseK || 0)), f.R, g), lerp(open || 1, hold, g), 1.35, f.spin, 1, f.v, PC, .3); A.copy(f.p).addScaledVector(f.d, -5 - f.n * .5); glow.put(GLOW.flame, A, f.p, .7 + .07 * f.n, c, 1.1, 0, .4); glow.put(GLOW.soft, f.p, f.p, 2.2 + .15 * f.n, c, .4); gfx.addLight(f.p, c, 70 + 16 * f.n, 22, i === 0); if (rnd() < dt * 50) G.fx.burst(f.p, c, 2, 3, { life: .6, grav: .2 });
    }
  }
  return {
    fire(dt, ticked) {
      stats(ticked ? -1 : 0, 0); if (rest > 0) return; if (!on) { on = true; age = 0; open = Math.max(open, .05); snd('parasol-open', { gain: .8, rate: .97 + rnd() * .06 }); } P.slow = .8; guard(); if (G.demo && (n >= 5 || age > 2.6 && n || age > 4)) { hurl(); shut(); rest = .5; }
    },
    release() { if (on) { hurl(); shut(); } }, cancel() { shut(); empty(); },
    step(dt) {
      age += dt; rest = Math.max(0, rest - dt); noteT -= dt; flash = damp(flash, 0, 6, dt); tremble = damp(tremble, 0, 11, dt); if (dt > 0) open = on ? damp(open, 1.04, 15, dt) : damp(open, 0, 20, dt); W.sail = on ? clamp(open) : 0; /* a wind that carries the ship may read how much of it is out */
      if (open > .03) { ahead(); spin = damp(spin, 0, 5, dt); for (let l = 0; l < LEAVES; l++) { if (have[l] > 0) have[l] = Math.min(1, have[l] + dt * 3.4); v[l] = have[l] ? have[l] + (gold[l] ? 1.002 : 0) : 0; } const over = age < .5 && on ? .10 * Math.sin(Math.min(1, age / .4) * Math.PI) : 0; flower.put(at, quat, R * (1 + .9 * (P.chaseK || 0)) * (.55 + .45 * Math.min(1, open)), clamp(open + over + .05 * tremble, 0, 1.2), Math.min(1, open * 1.5) * (on ? 1 : open), TAU / 16 + spin, 0, v, PC, flash * kit.calm() * .7);
        muzzle(0, .2, 1.4, A); gfx.addLight(A, PC, 14 * open, 15); if (n) { B.copy(at).addScaledVector(P.fwd, .8); let g = 0; for (let l = 0; l < LEAVES; l++) g += gold[l]; gfx.addLight(B, g > n / 2 ? GOLD : FIRE, (8 + 4.5 * n) * (.85 + .15 * Math.sin(gfx.time * 17)) + 40 * flash, 20); } }
      stepFlown(dt);
    },
    reticle(pen) { // eight small petals round the sights: a caught one is filled, a clean one is gold. The first quarter second is a bright ring
      const { x, y, K, c } = pen, r0 = pen.gap + 5 * K, r1 = r0 + 9 * K; for (let l = 0; l < LEAVES; l++) { const a = l / LEAVES * TAU + TAU / 16, s = Math.sin(a), q = -Math.cos(a), w = 2.7 * K; c.beginPath(); c.moveTo(x + s * r0, y + q * r0); c.quadraticCurveTo(x + s * (r0 + r1) / 2 - q * w, y + q * (r0 + r1) / 2 + s * w, x + s * r1, y + q * r1); c.quadraticCurveTo(x + s * (r0 + r1) / 2 + q * w, y + q * (r0 + r1) / 2 - s * w, x + s * r0, y + q * r0); const i = (l + 2) % LEAVES; if (have[i]) { c.lineWidth = 2.5; c.strokeStyle = 'rgba(8,6,10,.7)'; c.stroke(); c.fillStyle = gold[i] ? '#ffd45a' : '#ff8a44'; c.fill(); } else pen.stroke(pen.color, 1, on ? .75 : .4); }
      if (on && age < CLEAN) { pen.arc(x, y, r1 + 4 * K, 0, TAU); pen.stroke('#ffe39a', 2.2, 1); } return true;
    },
    clear() { shut(); empty(); open = 0; age = 9; for (const f of flown) f.trail?.end?.(); flown.length = 0; W.sail = 0; },
    get tell() { return { on, open, n, gold: gold.reduce((a, b) => a + b, 0), flown: flown.length, catches }; }
  };
}

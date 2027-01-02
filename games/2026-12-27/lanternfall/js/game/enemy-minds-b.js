// Five more minds for the Choir. Each asks one question of the pilot:
// gong (where is its back, and when does it ring?), chorister (who is holding the threads?), reliquary (are the doors open?), tick (can you shake it?), burr (where will it go if I hit it now?).
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js'; import { CUT } from './signs-choir.js';
const vec = () => new THREE.Vector3(), V = vec(), W = vec(), N = vec(), A = vec(), B = vec(), X = vec(), Y = vec(), Z = vec(), KEEP = vec(), O = vec(), UP = new THREE.Vector3(0, 1, 0), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), M4 = new THREE.Matrix4(), WHITE = new THREE.Color(1, .95, .86), PALE = new THREE.Color(1, .80, .42), TAU = Math.PI * 2;
const go = (e, s) => { e.state = s; e.t = 0; e.n = 0; };
const LATCH = [[1.42, .98, 2.05], [-1.42, .98, 2.05], [0, 1.52, 2.0]], HELD = 3, SPLIT_CAP = 16, WAVES = 8;
// Blows that count as heavy against a gong, and how much of each goes into the bronze
const HEAVY = { nova: 1, tidebow: 1.1, singularity: .6, auger: .55, comet: 3, dawn: 3, seedstone: .8, mine: .7, 'kindle-burst': .8 };

// ---- one line of advice, given once, at the moment it is needed ----
const told = new Set();
function tell(C, id, text, sub, tone = 'info') { if (told.has(id) || C.G.demo) return; told.add(id); C.G.events.emit('toast', { text, sub, tone, time: 5 }); }

export const TYPES = {
  gong: { size: 1.25, r: 2.95, hp: 150, speed: 9, acc: 15, turn: 2.3, mass: 4, wake: 78, score: 340, cost: 3.2, token: 1.5, cool: 3.0, color: [1, .60, .13], cap: 10, pitch: .5, lamp: 6, heat: .35 },
  chorister: { size: 1.2, r: 2.05, hp: 55, speed: 16, acc: 34, turn: 4, mass: 1.1, wake: 80, score: 260, cost: 2.6, token: .5, cool: 1.6, color: [.56, .28, 1], cap: 12, pitch: 1.25, lamp: 5, heat: .05 },
  reliquary: { size: 1.3, r: 2.7, hp: 170, speed: 6.5, acc: 10, turn: 1.5, mass: 5, wake: 76, score: 400, cost: 4, token: 1, cool: 3.4, color: [1, .36, .22], cap: 8, pitch: .7, lamp: 5.5, heat: .55 },
  tick: { size: 1.15, r: 1.0, hp: 18, speed: 19, acc: 60, turn: 9, mass: .5, wake: 62, score: 60, cost: 1.1, token: .5, cool: 1.7, color: [.66, 1, .07], cap: 30, pitch: 1.7, lamp: 2.6, heat: .15, small: true },
  burr: { size: 1.35, r: 1.5, hp: 60, speed: 17, acc: 26, turn: 6, mass: 1.5, wake: 68, score: 130, cost: 1.6, token: 1, cool: 2.4, color: [1, .10, .62], cap: 34, pitch: 1.05, lamp: 4, heat: .3 }
};
let MINI = null;

// ---- small shared movements ----
function orbit(e, C, near, far, speed, lift = 0) {
  if (!e.see && e.lost > 1.2) { C.go(e, C.P.pos, speed); return; } e.turnT -= C.dt; if (e.turnT <= 0) { e.turnT = 2.2 + C.rnd() * 2.8; e.lat = C.rnd() < .5 ? -1 : 1; e.lift = lift + (C.rnd() - .5) * .9; }
  V.copy(e.dir).cross(UP); if (V.lengthSq() < .05) V.set(1, 0, 0); V.normalize().multiplyScalar(e.lat * .7); V.y += e.lift * .6; const k = clamp((e.d - (near + far) / 2) / (far - near) * 2, -1.3, 1.3); V.addScaledVector(e.dir, Math.abs(k) < .25 ? 0 : k); e.want.copy(V).clampLength(0, 1).multiplyScalar(speed);
}
const level = (C, e, d, k) => { V.copy(d); V.y *= .12; if (V.lengthSq() > .02) C.look(e, V, k); };
// Stands a body on its own two axes (for things that crawl and roll), easing towards them
function stand(e, f, u, rate, dt) { Z.copy(f); if (Z.lengthSq() < 1e-6) Z.copy(e.fwd); Z.normalize(); X.crossVectors(u, Z); if (X.lengthSq() < 1e-4) X.set(1, 0, 0).applyQuaternion(e.q2); X.normalize(); Y.crossVectors(Z, X); Q.setFromRotationMatrix(M4.makeBasis(X, Y, Z)); e.q2.slerp(Q, 1 - Math.exp(-rate * dt)).normalize(); wear(e); }
const wear = e => { e.quat.copy(e.q2); e.fwd.set(0, 0, 1).applyQuaternion(e.quat); e.up.set(0, 1, 0).applyQuaternion(e.quat); };
const drift = (e, C) => { C.go(e, e.wp, e.T.speed * .34); if (e.vel.lengthSq() > .4) level(C, e, e.vel, .5); return true; };

// ---- the gong's wave: a wall of sound that spreads in one plane, with a door in it ----
const waves = Array.from({ length: WAVES }, () => ({ on: false, c: vec(), u: vec(), v: vec(), n: vec(), R: 0, gap: 0, gw: 0, dmg: 0, col: null, hit: false, passed: false, from: null, t: 0, fade: 1, seed: 0, reach: 0, speed: 0 }));
const tall = R => 1.5 + Math.min(R, 50) * .082;
function toll(e, C, u, v, gap, gw, wait = 0) { const w = waves.find(q => !q.on); if (!w) return; w.on = true; w.c.copy(e.pos); w.u.copy(u); w.v.copy(v); w.n.crossVectors(u, v).normalize(); w.R = e.r * .8; w.gap = gap; w.gw = gw; w.dmg = 15 * e.dmg; w.col = e.col; w.hit = w.passed = false; w.from = e; w.t = -wait; w.fade = 1; w.seed = C.rnd(); w.reach = 64; w.speed = [20, 24, 28][C.diff]; }
function stepWaves(C, dt) {
  const P = C.P, G = C.G, w0 = G.world; for (const w of waves) {
    if (!w.on) continue; w.t += dt; if (w.t < 0) { art.wave(w.c, w.u, w.v, w.R, tall(w.R), w.gap, w.gw, w.col, .5, 1, w.seed); continue; }
    const was = w.R; w.R += w.speed * dt; if (w.from && !w.from.alive) w.fade -= dt * 2.6; const k = Math.min(1, w.fade) * smooth(w.reach, w.reach - 18, w.R) * smooth(0, .12, w.t); if (w.R > w.reach || w.fade <= 0) { w.on = false; w.from = null; continue; }
    const H = tall(w.R); art.wave(w.c, w.u, w.v, w.R, H, w.gap, w.gw, w.col, k, 0, w.seed); O.subVectors(P.pos, w.c); const h = O.dot(w.n), rho = Math.sqrt(Math.max(0, O.lengthSq() - h * h)), at = Math.atan2(O.dot(w.v), O.dot(w.u));
    // light that runs along the wall of it, most where the pilot is
    if (Math.abs(rho - w.R) < 45) for (let i = -2; i <= 2; i++) { const a = at + i * Math.min(.9, 13 / Math.max(6, w.R)); if (door(w, a) < 0) continue; A.copy(w.c).addScaledVector(w.u, Math.cos(a) * w.R).addScaledVector(w.v, Math.sin(a) * w.R); G.gfx.addLight(A, w.col, 34 * k, 17); }
    // two bright posts at the door, so it can be found at a glance
    if (w.R < 48) for (const s of [-1, 1]) { const a = w.gap + s * w.gw; A.copy(w.c).addScaledVector(w.u, Math.cos(a) * w.R).addScaledVector(w.v, Math.sin(a) * w.R); C.art.glint(A, 1.6 + w.R * .05, WHITE, 1.1 * k, 3, 0, .3); }
    // where it scrapes the rock it leaves sparks
    if (dt > 0) for (let i = 0; i < 2; i++) { const a = C.rnd() * TAU; if (door(w, a) < 0) continue; B.copy(w.u).multiplyScalar(Math.cos(a)).addScaledVector(w.v, Math.sin(a)); A.copy(w.c).addScaledVector(B, w.R); const s = w0.sd(A.x, A.y, A.z); if (s < .6 && s > -1.6 && A.distanceToSquared(P.pos) < 4200) { G.fx.sparks(A, B.negate(), 9, { color: w.col, speed: 15, spread: 1, life: .6, size: .06 }); if (i) G.fx.dust?.(A, B, 1.3, 1); } }
    if (!w.hit && P.alive && G.state === 'play') { const lead = w.speed * dt + 1.1; if (rho > was - 1.2 && rho < w.R + lead - w.speed * dt && Math.abs(h) < H + P.radius * .55 && door(w, at) * rho > -P.radius * .4) { if (P.invuln > 0 || G.slip?.active || !w0.clear(w.c, P.pos, .1)) { w.hit = true; continue; } w.hit = true; /* the two waves of a great gong cross here: one stroke, one blow */ for (const q of waves) if (q.on && q.from === w.from && Math.abs(q.R - w.R) < 2.5) q.hit = true; P.hurt(w.dmg, w.c, 'gong'); V.copy(O).normalize(); P.vel.addScaledVector(V, 17); G.fx.burst(A.copy(P.pos).addScaledVector(V, -2.4), w.col, 16, 14); }
      else if (!w.passed && w.R > rho + 1.5) { w.passed = true; if (rho > 5 && (Math.abs(h) < H + 7)) { G.audio.play('boost', { gain: .4, rate: 1.55 }); P.shake(.08); } } }
  }
}
// How far (radians) an angle is outside the door of a wave; negative means in it
const door = (w, a) => Math.abs(((a - w.gap) % TAU + TAU * 1.5) % TAU - Math.PI) - w.gw;

// ---- what only these five need drawn ----
let art = null;
class Extra {
  constructor(G) {
    const g = G.gfx, dyn = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * k), k); a.setUsage(THREE.DynamicDrawUsage); return a; }, mk = (geo, mat, n, order) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.matrixAutoUpdate = false; m.count = 0; m.visible = false; m.renderOrder = order; g.fScene.add(m); return m; };
    this.nw = this.ns = 0; this.WC = WAVES + 14; this.SC = 40;
    // position: turn 0..1, across, part (0 the wall, 1 the ripples it leaves in its plane)
    const SEG = 144, P = [], I = []; for (let part = 0; part < 2; part++) { const b = P.length / 3; for (let i = 0; i <= SEG; i++) P.push(i / SEG, part ? 0 : -1, part, i / SEG, 1, part); for (let i = 0; i < SEG; i++) I.push(b + i * 2, b + i * 2 + 1, b + i * 2 + 2, b + i * 2 + 1, b + i * 2 + 3, b + i * 2 + 2); }
    const wg = new THREE.BufferGeometry(), n = P.length / 3; wg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); wg.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); wg.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); wg.setIndex(I); this.wA = { iC: dyn(this.WC, 4), iU: dyn(this.WC, 4), iV: dyn(this.WC, 4), iK: dyn(this.WC, 4), iS: dyn(this.WC, 2) }; for (const k in this.wA) wg.setAttribute(k, this.wA[k]);
    this.waves = mk(wg, g.fxMaterial({ name: 'gong-wave', ink: .5, uniformsGLSL: 'uniform float uFogD;', attributes: 'in vec4 iC,iU,iV,iK; in vec2 iS;', varyings: 'vec4 vT; vec4 vK; vec4 vG;',
      vertex: 'float a=position.x*6.2831853;vec3 nn=cross(iU.xyz,iV.xyz),d=iU.xyz*cos(a)+iV.xyz*sin(a);float R=iC.w;if(position.z<.5){pos=iC.xyz+d*R+nn*position.y*iU.w;nrm=d;}else{pos=iC.xyz+d*(R-position.y*min(R,9.));nrm=nn;}vT=vec4(a,position.y,position.z,R);vK=iK;vG=vec4(iV.w,iS.x,iS.y,iU.w);M=mat4(1.);',
      fragment: /* glsl */`
float a=vT.x,R=vT.w,q=(abs(mod(a-vG.x+3.14159265,6.2831853)-3.14159265)-vK.w)*R;if(q<0.)discard;float arc=a*R,fog=exp(-vDepth*uFogD*.55),post=exp(-q*.55),g=0.;vec3 col=vK.rgb;
if(vG.y<.5){
 if(vT.z<.5){float y=abs(vT.y),m=(1.-y)*vG.w;float lip=exp(-m*m*26.)*2.6+exp(-m*2.4)*.5;float wv=sin(vT.y*vG.w*3.4-uTime*21.+.8*sin(arc*.35+vG.z*9.));float hum=.5+.5*vnoise(vec3(arc*.55,vT.y*vG.w*1.4,uTime*5.+vG.z*20.));float thr=smoothstep(.55,1.,wv);g=lip+(.045+.26*thr*hum)*(1.-y*y*.7)+post*(1.7+.7*sin(uTime*26.));col=mix(col,vec3(1.,.93,.78),sat(lip*.22+post*.5));}
 else{float s=vT.y;float rp=pow(.5+.5*sin(s*24.-uTime*8.),6.);g=rp*pow(1.-s,2.2)*.42*smoothstep(0.,2.,q);}
}else{ // before the blow: where it will spread, and where the door will be
 if(vT.z>.5)discard;float y=abs(vT.y),m=(1.-y)*vG.w;float dash=smoothstep(.35,.5,abs(fract(arc*.32)-.5)*2.);g=exp(-m*m*60.)*(.35+.65*dash)*1.1+.035+exp(-q*2.2)*1.7;}
c=vec4(col*g*fog*soft(1.4)*smoothstep(.8,9.,vDepth),0.);` }), this.WC, 2);
    // the ward: a stave of light wrapped round whoever is being sung for
    const sg = new THREE.IcosahedronGeometry(1, 8); this.sA = { iE: dyn(this.SC, 4), iF: dyn(this.SC, 4), iG: dyn(this.SC, 3) }; for (const k in this.sA) sg.setAttribute(k, this.sA[k]);
    this.shells = mk(sg, g.fxMaterial({ name: 'ward', side: THREE.FrontSide, uniformsGLSL: 'uniform float uFogD;', attributes: 'in vec4 iE,iF; in vec3 iG;', varyings: 'vec4 vK; vec3 vG; vec3 vL;', vertex: 'vL=position;vK=iF;vG=iG;float b=1.+.035*sin(position.y*7.+uTime*5.+iG.y*20.);pos=iE.xyz+position*iE.w*b;nrm=position;M=mat4(1.);',
      fragment: /* glsl */`
float nv=sat(dot(normalize(vNrm),V)),fr=pow(1.-nv,2.6),fog=exp(-vDepth*uFogD*.7),y=vL.y,a=atan(vL.z,vL.x);if(vK.w<.999){float d=vnoise(vL*3.+vG.y*9.);if(d>vK.w)discard;}
float wob=y*4.6+.16*sin(a*3.+uTime*1.7+vG.y*9.);float st=smoothstep(.10,.0,abs(fract(wob)-.5))*step(abs(y),.62);float nt=step(.93,h12(vec2(floor(a*3.2-uTime*1.6),floor(wob)))) * smoothstep(.42,.2,length(vec2(fract(a*3.2-uTime*1.6)-.5,(fract(wob)-.5)*1.1)))*step(abs(y),.62);
float g=fr*1.15+st*(.10+.5*fr)+nt*1.2+.012+vG.x*(.5+1.6*fr);vec3 col=mix(vK.rgb,vec3(1.),sat(nt*.5+vG.x*.35));c=vec4(col*g*fog*soft(.6)*smoothstep(1.,5.,vDepth),0.);` }), this.SC, 2);
  }
  wave(c, u, v, R, H, gap, gw, col, k, style, seed) { if (this.nw >= this.WC || k < .01) return; const i = this.nw++, A = this.wA; A.iC.setXYZW(i, c.x, c.y, c.z, R); A.iU.setXYZW(i, u.x, u.y, u.z, H); A.iV.setXYZW(i, v.x, v.y, v.z, gap); A.iK.setXYZW(i, col.r * k * 2.2, col.g * k * 2.2, col.b * k * 2.2, gw); A.iS.setXY(i, style, seed); }
  shell(p, r, col, k, grow, flash, seed) { if (this.ns >= this.SC || k < .01) return; const i = this.ns++, A = this.sA; A.iE.setXYZW(i, p.x, p.y, p.z, r); A.iF.setXYZW(i, col.r * k, col.g * k, col.b * k, grow); A.iG.setXYZ(i, flash, seed, 0); }
  end() { for (const [m, n, A] of [[this.waves, this.nw, this.wA], [this.shells, this.ns, this.sA]]) { m.count = n; m.visible = n > 0; if (n) for (const k in A) A[k].needsUpdate = true; } this.nw = this.ns = 0; }
}

// ================================================================ GONG
TYPES.gong.spawn = e => { e.plate = e.elite ? 120 : 75; e.wu = new THREE.Vector3(0, 0, 1); e.wv = new THREE.Vector3(0, 1, 0); e.gap = .8; e.roll = e.seed * TAU; e.blocks = 0; e.hot = 0; };
TYPES.gong.patrol = drift;
// Where a shot meets the bronze, for the ring of light it leaves
const onFace = (e, p, d, out) => { const q = d.dot(e.fwd); out.copy(p); if (Math.abs(q) > .15) out.addScaledVector(d, clamp(X.subVectors(e.pos, p).dot(e.fwd) / q, -e.r * 1.4, e.r * 1.4)); out.sub(e.pos).clampLength(0, e.r * .9).add(e.pos); return out.addScaledVector(e.fwd, .75 * e.scale); };
TYPES.gong.struck = (e, C, { amount, point, dir, face, kind }) => {
  const G = C.G; if (e.cracked || e.a.open > .42) return { mul: face < -.1 ? 1.7 : 1.4 }; if (face < -.1) return { mul: 1.8 }; if (face < .22) return { mul: .55 };
  C.wake(e, true); onFace(e, point || e.pos, dir, B); e.a.vx += Math.min(.5, amount * .012);
  // prism light is patient: held on one place it heats the bronze until it gives
  let into = amount * (HEAVY[kind] || (amount >= 45 ? .8 : 0)); if (kind === 'prism') { e.hot = Math.min(1.4, e.hot + .1); into = amount * smooth(.35, 1.1, e.hot); }
  if (into > 0) { e.plate -= into; e.a.flash = Math.max(e.a.flash, .3); if (into > 12) { G.fx.ring(B, e.fwd, WHITE, 9, .45); G.fx.sparks(B, A.copy(e.fwd), 24, { color: WHITE, speed: 24, spread: .9, life: .7, size: .07 }); C.snd('gong-block', e, 1, .7); } if (e.plate <= 0) { crack(e, C); return { mul: 1 }; } return { mul: .35, armour: true, worked: true }; } const warm = kind === 'prism'; // it does not show yet, but it counts
  // light thrown at its face runs away across the bronze in a ring
  e.a.flash = Math.max(e.a.flash, .1); if (C.time > (e.ringT || 0)) { e.ringT = C.time + .085; G.fx.ring(B, e.fwd, PALE, 4.2 + Math.min(4, amount * .14), .5); G.fx.flash(A.copy(B).addScaledVector(e.fwd, 1.2), e.col, 46, 13, .16); A.copy(dir).addScaledVector(e.fwd, -2 * dir.dot(e.fwd)); G.fx.sparks(B, A, 5, { color: e.col, speed: 26, spread: .22, life: .35, size: .055 }); } if (C.time > e.hitSnd) { e.hitSnd = C.time + .09; C.snd('gong-block', e, .6, .94 + C.rnd() * .14); }
  if (++e.blocks > 14) tell(C, 'gong', 'Its face turns every shot aside', 'Get behind it, or shoot when it rings open. A heavy blow cracks it.'); return { absorb: true, worked: warm };
};
function crack(e, C) { const G = C.G; e.cracked = true; C.release(e); go(e, 'rest'); e.long = 3.4; e.cool = 3; e.a.vx += 2.4; G.fx.explode(A.copy(e.pos).addScaledVector(e.fwd, 1), { size: 6, color: e.col, heat: .3, smoke: .2, debris: false, light: .9, shock: 1 }); G.fx.shards(e.pos, 30, e.col, 20); G.fx.ring(e.pos, e.fwd, WHITE, 16, .7); C.snd('gong-strike', e, .8, .62); C.snd('shatter', e, 1, .6); G.director.addScore?.(100, e.pos, 'Cracked'); }
TYPES.gong.pose = (e, C, dt) => {
  const a = e.a; e.hot = Math.max(0, e.hot - dt * .5); if (e.cracked) a.crack = Math.max(a.crack, .92); if (dt <= 0) return;
  V.subVectors(e.vel, e.lastVel).multiplyScalar(1 / dt).clampLength(0, 30).applyQuaternion(Q.copy(e.quat).invert()); a.vx += (-6.5 * a.swx + V.z * .16 - 1.1 * a.vx + .5 * Math.sin(C.time * 1.3 + e.seed * 9)) * dt; a.vz += (-6.5 * a.swz - V.x * .16 - 1.1 * a.vz + .35 * Math.cos(C.time * 1.1 + e.seed * 7)) * dt; a.swx = clamp(a.swx + a.vx * dt, -.6, .6); a.swz = clamp(a.swz + a.vz * dt, -.5, .5);
  if (e.ring > 0) { e.ring -= dt; a.swz += Math.sin(C.time * 74) * .012 * clamp(e.ring); } // it trembles while it sounds
};
TYPES.gong.glow = (e, C, dt, far) => {
  const G = C.G, a = e.a, open = Math.max(0, a.open); if (far < 95) { A.copy(e.pos).addScaledVector(e.fwd, 2.2 * e.scale); G.gfx.addLight(A, e.col, (6 + 30 * a.charge + 40 * open + 70 * e.flare + 12 * a.flash) * a.form, 14 + 10 * open + 6 * a.charge); A.copy(e.pos).addScaledVector(e.fwd, -1.8 * e.scale); G.gfx.addLight(A, e.col, 14 * a.form, 12); }
  if (open > .3) C.art.glint(e.pos, e.r * (.8 + .3 * open), e.col, .4 * open, 0, 0, .4); if (far > 14) C.art.glint(e.pos, e.r * 1.1, e.col, (.16 + .5 * a.charge) * smooth(10, 32, far), 0, 0, e.r * .8); if (e.flare > .05) C.art.glint(A.copy(e.pos).addScaledVector(e.fwd, 1.2), e.r * 2, WHITE, 1.2 * e.flare, 0, 0, 1); return true;
};
function gong(e, C, dt) {
  const P = C.P, G = C.G, T = e.T; C.look(e, e.dir, e.state === 'rest' ? .35 : 1); if (e.state === 'cover') go(e, 'hunt');
  if (e.state === 'hunt') { orbit(e, C, 17, 31, T.speed, .1); if (e.cracked) e.open = .12; if (e.see && e.d < 56 && C.mayStrike(e, true)) { go(e, 'wind'); C.snd('enemy-charge', e, 1, .5); e.roll = C.rnd() * TAU; e.gap = (C.rnd() < .5 ? -1 : 1) * (.72 + C.rnd() * .38); e.gw = (e.elite ? .32 : .38) * (e.cracked ? 1.7 : 1); e.cross = e.elite || C.diff === 2 && C.rnd() < .5; } }
  else if (e.state === 'wind') { // the beaters draw wide, and a pale ghost of the wave shows its plane and its door
    const L = 1.3 * C.windK, k = clamp(e.t / L); e.charge = smooth(0, .8, k); orbit(e, C, 17, 31, 2.5); if (k < .72) { e.wu.copy(e.dir); W.set(Math.cos(e.roll), Math.sin(e.roll), 0).applyQuaternion(P.quat); e.wv.copy(W).addScaledVector(e.wu, -W.dot(e.wu)); if (e.wv.lengthSq() < .05) e.wv.set(-e.wu.y, e.wu.x, 0); e.wv.normalize(); }
    const run = (k * 2.4) % 1, R = lerp(e.r, Math.min(e.d + 5, 50), 1 - (1 - run) * (1 - run)), a = Math.min(1, k * 3) * smooth(1, .75, run) * .8; art.wave(e.pos, e.wu, e.wv, R, tall(R), e.gap, e.gw, e.col, a, 1, e.seed); if (e.cross) { N.crossVectors(e.wu, e.wv); art.wave(e.pos, e.wu, N, R, tall(R), -e.gap, e.gw, e.col, a, 1, e.seed); }
    C.art.glint(A.copy(e.pos).addScaledVector(e.fwd, 1.3 * e.scale), 4.2, e.col, 1.3 * k, 2, k, .8, e.seed);
    if (e.t > L) { // it strikes itself
      e.charge = 0; e.flare = 1; e.ring = 2.4; e.a.vx += 1.7; e.a.charge = Math.min(e.a.charge, .55); toll(e, C, e.wu, e.wv, e.gap, e.gw); if (e.cross) { N.crossVectors(e.wu, e.wv).normalize(); toll(e, C, e.wu, N, -e.gap, e.gw); } C.snd('gong-strike', e, 1.1, e.cracked ? .84 : e.elite ? .9 : 1); G.gfx.shock(e.pos, 34, .05, .8); G.fx.ring(A.copy(e.pos).addScaledVector(e.fwd, 1.2), e.fwd, e.col, 11, .5); G.fx.sparks(A, e.fwd, 26, { color: e.col, speed: 22, spread: 1, life: .7, size: .06 }); if (e.d < 45) P.shake((1 - e.d / 45) * .3); C.alarm(e.pos, 46, .55); C.rest(e); e.long = 2.7; } }
  else { // and while it rings, it stands open
    const L = e.long || 1.4; e.open = smooth(.05, .35, e.t) * smooth(L, L - .45, e.t); e.charge = .5 * e.open; e.want.copy(e.dir).multiplyScalar(-1.5); if (e.t > L + .15) { e.long = 0; go(e, 'hunt'); } }
}

// ================================================================ CHORISTER
TYPES.chorister.spawn = e => { e.links = []; e.lookT = e.seed * .5; e.sang = 0; e.alone = 0; }; TYPES.chorister.patrol = drift;
const throat = (e, out) => out.copy(e.pos).addScaledVector(e.up, .6 * e.scale).addScaledVector(e.fwd, .7 * e.scale);
const KNOTS = [.28, .5, .72]; // where on a thread a shot can cut it
const wardOf = o => 20 + o.hpMax * .16;
function untie(C, L, broken) { const o = L.to, G = C.G; loosen(C, L); if (o.wardBy === L.from) { o.wardBy = null; if (o.ward > 0 || broken) { G.fx.ring(o.pos, null, L.from.col, o.r * 3.2, .4); G.fx.shards(o.pos, 9, L.from.col, 11); G.fx.flash(o.pos, L.from.col, 60, 14, .22); } o.ward = 0; o.noWard = C.time + 5; } }
const loosen = (C, L) => { if (L.knots) for (const k of L.knots) { k.alive = false; const i = C.G.targets.indexOf(k); if (i >= 0) C.G.targets.splice(i, 1); } L.knots = null; };
// A thread parts, where the ship flew through it or a shot met it
function part(C, e, L, at) { const G = C.G, i = e.links.indexOf(L); if (i < 0) return; G.fx.sparks(at, UP, 26, { color: e.col, speed: 16, spread: 1, life: .6, size: .07 }); G.fx.flash(at, e.col, 90, 16, .2); C.snd('ward-break', { pos: at }, .9, 1.25); untie(C, L, true); e.links.splice(i, 1); e.cool = Math.max(e.cool, 3); }
const knot = (C, e, L, q) => { const k = { q, pos: vec(), radius: 1.15, alive: true, kind: 'prop-thread', minor: true, says: CUT, hit: () => { if (!k.alive) return 'absorb'; part(C, e, L, k.pos); return 'dead'; } }; C.G.targets.push(k); return k; };
// Cut the singer and every light she holds goes out at once, and burns the hand it was in
TYPES.chorister.kill = (e, C, dir) => { if (dir) KEEP.copy(dir); const L = e.links.splice(0); if (L.length) { C.snd('ward-break', e, 1, .8); C.G.gfx.shock(e.pos, 26, .05, .6); } for (const q of L) { untie(C, q, true); C.G.fx.arc(throat(e, A), q.to.pos, e.col, .16, .35); if (q.to.alive) { V.subVectors(q.to.pos, e.pos).normalize(); C.release(q.to); if (q.to.state === 'wind') { q.to.state = 'rest'; q.to.t = 0; q.to.charge = q.to.open = 0; } q.to.hit(12, q.to.pos, B.copy(V), 'ward'); } } if (dir) dir.copy(KEEP); };
function pick(e, C) { // the dearest three within reach that nobody is singing for
  const T = []; for (const o of C.list) { if (o === e || !o.alive || o.ghost || o.type === 'chorister' || o.mini || o.held || o.ward > 0 || (o.noWard || 0) > C.time || e.links.some(q => q.to === o)) continue; const d = o.pos.distanceTo(e.pos); if (d < 46) T.push([o.T.cost * 9 - d * .3 + (o.awake ? 8 : 0), o]); } return T.sort((a, b) => b[0] - a[0]);
}
function chorister(e, C, dt) {
  const P = C.P, T = e.T, n = e.links.length; if (e.state === 'cover') go(e, 'hunt'); level(C, e, e.dir, 1);
  // keep the strongest friend between herself and the lantern
  let f = null; for (const q of e.links) if (!f || q.to.r > f.r) f = q.to; if (!f && e.mate?.alive) f = e.mate;
  if (f) { W.subVectors(f.pos, P.pos).normalize(); A.copy(f.pos).addScaledVector(W, f.r + 7).addScaledVector(UP, 1.5); C.go(e, A, T.speed); if (e.d < 20) e.want.addScaledVector(e.dir, -(20 - e.d) * 1.6); } else if (e.d < 30 && e.see) { e.want.copy(e.dir).multiplyScalar(-T.speed); V.copy(e.dir).cross(UP).multiplyScalar(e.lat * 6); e.want.add(V); if (e.bump > .5) e.lat = -e.lat; } else orbit(e, C, 32, 46, T.speed * .7);
  if ((e.lookT -= dt) <= 0) { e.lookT = .7 + C.rnd() * .3; e.can = n < 3 ? pick(e, C) : null; e.mate = e.can?.[0]?.[1] || null; }
  const want = e.can?.length && n < 3; if (n || want) e.alone = 0; else e.alone += dt;
  if (e.state === 'hunt') { e.open = n ? .75 + .2 * Math.sin(C.time * 1.6 + e.seed * 9) : .15; e.charge = n ? .35 : 0; if (want && e.cool <= 0) { go(e, 'wind'); e.solo = false; C.snd('chorister-sing', e, 1, .97 + C.rnd() * .06); } else if (!n && e.alone > 2.5 && e.see && e.d < 60 && C.mayStrike(e)) { go(e, 'wind'); e.solo = true; C.snd('chorister-sing', e, .8, 1.25); }
    if (n && C.time > e.sang + 5.5) { e.sang = C.time; C.snd('chorister-sing', e, .55, 1.0); } }
  else if (e.state === 'wind') { const L = (e.solo ? 1.05 : .85) * C.windK, k = clamp(e.t / L); e.open = k; e.charge = k; e.want.multiplyScalar(.35); throat(e, W); C.art.glint(W, 2.8, e.col, 1.4 * k, 2, k, .6, e.seed);
    if (!e.solo && e.can) for (let i = 0; i < Math.min(3 - n, e.can.length); i++) { const o = e.can[i][1]; if (o.alive) C.art.glint(o.pos, o.r * 1.4 * k, e.col, .6 * k, 2, k, o.r, e.seed + i * .3); }
    if (e.t > L) { if (e.solo) go(e, 'act'); else { e.sang = C.time; for (const [, o] of e.can || []) { if (e.links.length >= 3) break; if (!o.alive || o.ward > 0) continue; e.links.push({ from: e, to: o, grow: 0, seed: C.rnd() }); } e.can = null; go(e, 'rest'); e.cool = 1.2; } } }
  else if (e.state === 'act') { e.open = 1; e.charge = .8; if (e.t > e.n * .34 && e.n < 3) { throat(e, W); C.aim(e, 19, A, .8); A.addScaledVector(P.right, (e.n - 1) * .16).normalize(); C.shoot(e, W, A, { speed: 18, damage: 7, size: .7, homing: .4, life: 6, kind: 'orb', knock: 2 }); C.snd('enemy-shot', e, .6, 1.3 + e.n * .12); e.flare = .7; e.n++; } if (e.n >= 3 && e.t > 1.1) C.rest(e); }
  else { e.open = n ? .8 : .3; e.charge = n ? .4 : 0; if (e.t > .7) go(e, 'hunt'); }
}
// Holds the threads. Runs for every singer whatever she is doing, so no ward outlives its thread
function stepThreads(C, dt) {
  const P = C.P, G = C.G; for (const e of C.list) {
    if (e.type !== 'chorister' || !e.links.length) continue; throat(e, A); for (let i = e.links.length - 1; i >= 0; i--) {
      const L = e.links[i], o = L.to; if (!o.alive || o.held || o.pos.distanceToSquared(e.pos) > 62 * 62) { untie(C, L); e.links.splice(i, 1); continue; }
      const was = L.grow; L.grow = Math.min(1, L.grow + dt * 1.9); if (was < 1 && L.grow >= 1) { o.ward = o.wardMax = wardOf(o); o.wardBy = e; L.t = 0; C.snd('ward', o, .7, .8); C.wake(o, true); }
      if (L.grow >= 1) { L.t += dt; if (o.ward <= 0) { untie(C, L, true); e.links.splice(i, 1); e.cool = Math.max(e.cool, 2.4); C.snd('ward-break', o, .9, 1.1); tell(C, 'ward', 'Something was singing for that one', 'Follow the thread of light. Break the singer and every ward goes out.'); continue; } o.ward = Math.min(o.wardMax, o.ward + 5 * dt); if (o.hp < o.hpMax) o.hp = Math.min(o.hpMax, o.hp + 4.5 * dt); }
      // fly through a thread and it parts
      if (L.grow >= 1 && P.alive && C.segDist(P.pos, A, o.pos) < P.radius + .5 && P.pos.distanceTo(o.pos) > o.r + 2) { part(C, e, L, V.lerpVectors(A, o.pos, C.segT)); continue; }
      if (L.grow >= 1 && !e.friend) { L.knots ||= KNOTS.map(q => knot(C, e, L, q)); for (const n of L.knots) { n.pos.lerpVectors(A, o.pos, n.q); n.pos.y -= 4.8 * n.q * (1 - n.q); C.art.glint(n.pos, 1.6, e.col, 1.4, 0, 0, .2); } } // three knots, as the Weaver's threads have them
      const k = L.grow < 1 ? 1.4 : 2.1; C.art.thread(A, o.pos, .3, e.col, k, 0, { grow: L.grow, sag: 1.2 * L.grow, seed: L.seed, sway: .28 }); V.lerpVectors(A, o.pos, .5); V.y -= 1; G.gfx.addLight(V, e.col, 7, 13);
      for (let j = 0; j < 2; j++) { const t = (C.time * .8 + L.seed + j * .5) % 1 * L.grow; V.lerpVectors(A, o.pos, t); V.y -= 4 * t * (1 - t) * 1.2 * L.grow; C.art.glint(V, .75, WHITE, .8, 0, 0, .3); }
      if (L.grow >= 1) art.shell(o.pos, o.r * 1.32 + .3, e.col, .5 + .6 * clamp(o.ward / o.wardMax), clamp(L.t * 2.2), o.a.flash, L.seed);
    } }
}
// ================================================================ RELIQUARY
TYPES.reliquary.spawn = e => { e.kept = 0; e.inner = 0; e.give = e.elite ? 20 : 14; e.jam = 0; }; TYPES.reliquary.patrol = drift;
const shrine = (e, z, out) => out.copy(e.pos).addScaledVector(e.fwd, z * e.scale);
TYPES.reliquary.struck = (e, C, { amount, dir, point, face, kind }) => {
  if (e.a.open < .35) { if (kind === 'dawn' || kind === 'comet') return { mul: .7 }; const h = { nova: .45, singularity: .5, auger: .4, tidebow: .5 }[kind]; return { mul: h || .1, armour: true }; }
  if (face < .15) return { mul: .25, armour: true }; const n = amount * 1.3; e.inner += n; if (e.state !== 'jam' && e.inner > (e.elite ? 90 : 55) && e.hp > n) { rupture(e, C); return { mul: 1.3 }; } return { mul: 1.3 };
};
// Light finds the way in: the whole box goes off, and everything it hatched goes with it
function brood(e, C, hurt) { const G = C.G; for (const o of [...C.list]) if (o.mother === e && o.alive) { G.fx.arc(e.pos, o.pos, e.col, .14, .3); G.fx.flash(o.pos, e.col, 60, 13, .2); if (hurt) C.kill(o, null, 'brood', true); } }
function rupture(e, C) { const G = C.G; C.release(e); go(e, 'jam'); e.jam = 1; e.cool = 2.5; e.inner = 0; e.hp = Math.max(1, e.hp - e.hpMax * .3); e.flare = 1; shrine(e, 1.2, A); G.fx.explode(A, { size: 8, color: e.col, heat: .7, smoke: .4, debris: false, light: 1, shock: 1.2 }); G.fx.ring(A, e.fwd, WHITE, 13, .6); G.fx.burst(A, e.col, 60, 24, { life: 1.1 }); C.snd('explode-m', e, 1, 1.1); C.snd('ward-break', e, .8, .7); e.vel.addScaledVector(e.fwd, -11); G.director.addScore?.(150, e.pos, 'Heart struck'); brood(e, C, true); }
TYPES.reliquary.kill = (e, C, dir) => { if (dir) KEEP.copy(dir); brood(e, C, true); if (dir) dir.copy(KEEP); };
TYPES.reliquary.drops = (e, C) => { for (let i = 0; i < 2; i++) C.G.pickups.drop(i ? 'light' : C.P.hull < 60 ? 'hull' : 'dart', e.pos.clone(), V.set(C.rnd() - .5, C.rnd() * .5, C.rnd() - .5).multiplyScalar(8).clone()); };
TYPES.reliquary.glow = (e, C, dt, far) => {
  const G = C.G, a = e.a, o = Math.max(0, a.open), k = a.form; if (far < 100) { shrine(e, .4 + 3.4 * o, A); G.gfx.addLight(A, e.col, (4 + 36 * o + 24 * a.charge + 80 * e.flare) * k, 11 + 15 * o, o > .5); A.copy(e.pos).addScaledVector(e.up, -3.4 * e.scale); G.gfx.addLight(A, e.col, 9 * k, 11); }
  shrine(e, .9, A); if (o > .1) C.art.glint(A, 3.0 * o, e.col, .45 * o, 0, 0, .8); if (far > 14) C.art.glint(e.pos, e.r * 1.1, e.col, (.2 + .5 * a.charge + .5 * o) * smooth(10, 32, far) * k, 0, 0, e.r * .8); if (e.flare > .05) C.art.glint(A, 7, WHITE, 1.4 * e.flare, 0, 0, 1); return true;
};
TYPES.reliquary.pose = (e, C, dt) => { e.pos.y += Math.sin(C.time * 1.2 + e.seed * 9) * .35 * dt; };
function reliquary(e, C, dt) {
  const P = C.P, G = C.G, T = e.T; if (e.state === 'cover') go(e, 'hunt'); level(C, e, e.dir, e.state === 'act' ? .5 : 1); V.copy(e.dir); C.look(e, W.copy(e.dir).setY(clamp(e.dir.y, -.45, .45)), e.state === 'act' ? .5 : 1);
  if (e.state === 'hunt') { orbit(e, C, 22, 38, T.speed, .15); if (e.see && e.d < 70 && C.mayStrike(e, true)) { let n = 0; for (const o of C.list) if (o.mother === e) n++; e.hatch = e.give > 0 ? clamp((e.elite ? 7 : 5) - n, 0, Math.min(e.elite ? 4 : 3, e.give)) : 0; if (C.list.length > 48) e.hatch = 0; e.inner = 0; go(e, 'wind'); C.snd('enemy-charge', e, .9, .7); } }
  else if (e.state === 'wind') { // light leaks from every seam; the doors rattle
    const L = 1.15 * C.windK, k = clamp(e.t / L); e.charge = k; e.want.set(0, 0, 0); e.open = k > .5 ? .06 + .06 * Math.abs(Math.sin(e.t * 31)) : 0; shrine(e, 1.6, W); C.art.glint(W, 4, e.col, 1.4 * k, 2, k, .8, e.seed); if (e.t > L) { go(e, 'act'); C.snd('reliquary-open', e, 1, 1); } }
  else if (e.state === 'act') { // open: this is the moment
    const L = 3.3; e.open = smooth(0, .3, e.t) * smooth(L, L - .4, e.t); e.charge = .55; const at = .45 + e.n * .5; shrine(e, 1.9, W);
    if (e.hatch > 0) { if (e.n < e.hatch && e.t > at) { e.n++; const m = C.spawn('mote', W, { awake: true, home: e.pos }); if (m) { m.mother = e; m.pos.copy(W); m.vel.copy(e.fwd).multiplyScalar(13).addScaledVector(e.up, (C.rnd() - .3) * 9).add(V.set(C.rnd() - .5, 0, C.rnd() - .5).multiplyScalar(12)); m.home.copy(e.pos); e.give--; } e.flare = .6; G.fx.burst(W, e.col, 14, 9, { life: .7 }); C.snd('reliquary-spawn', e, .8, .95 + e.n * .08); } }
    else if (e.n < (e.elite ? 5 : 3) && e.t > at) { C.aim(e, 17, A, .8); A.addScaledVector(P.right, (e.n - 1) * .2).addScaledVector(P.up, Math.cos(e.n * 2) * .12).normalize(); C.shoot(e, W, A, { speed: 16, damage: 10, size: 1, homing: .5, life: 8, kind: 'orb', knock: 3 }); C.snd('enemy-shot', e, .8, .6 + e.n * .1); e.flare = .6; e.n++; }
    if (e.t > L) { C.rest(e); C.snd('gate-shut', e, .35, 1.9); } }
  else if (e.state === 'jam') { // its doors hang broken for a while
    e.open = .85 + .15 * Math.sin(e.t * 23) * Math.exp(-e.t); e.charge = .3; e.want.set(0, -1.5, 0); if (C.rnd() < dt * 14) { shrine(e, 1, A); G.fx.sparks(A, e.fwd, 5, { color: e.col, speed: 11, spread: 1, life: .6, size: .055 }); G.fx.smoke(A, UP, 1.2, 1.6); } if (e.t > 2.8) C.rest(e); }
  else { orbit(e, C, 24, 40, T.speed); if (e.t > 1.2) go(e, 'hunt'); }
}

// ================================================================ TICK
let nested = false;
TYPES.tick.spawn = (e, C) => {
  e.q2 = e.quat.clone(); e.wn = new THREE.Vector3(0, 1, 0); e.held = 0; e.drunk = 0; e.shake = 0; e.tum = vec(); e.hopT = e.seed; if (nested) return; let n = 0; for (const o of C.list) if (o.type === 'tick') n++;
  nested = true; try { for (let i = 0; i < 2 && n + i < 15 && C.list.length < 50; i++) { V.set(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).multiplyScalar(9).add(e.pos); if (C.G.world.sd(V.x, V.y, V.z) < 1.6) V.copy(e.pos); O.copy(V); C.spawn('tick', O.clone(), { awake: e.awake, home: e.home }); } } finally { nested = false; }
};
TYPES.tick.struck = (e, C, { amount, dir }) => { if (e.held) { throwOff(e, C, false); return { mul: 1 }; } if (e.state === 'stun') return { mul: 2 }; };
TYPES.tick.drops = (e, C) => { if (e.drunk < 8) return; C.G.pickups.drop('light', e.pos.clone(), e.vel.clone().multiplyScalar(.2)); return false; }; // what it drank, it gives back
TYPES.tick.kill = e => { e.held = 0; };
// Runs over the rock like water over a stone: feet to the wall, in short rushes
function crawl(e, C, goal, speed, dt) {
  const w = C.G.world, s = w.sd(e.pos.x, e.pos.y, e.pos.z); w.normal(e.pos, N); e.wn.lerp(N, 1 - Math.exp(-dt * 12)).normalize(); e.boostAcc = 2; const foot = e.r * .66 + .15; if (s > 5) { e.want.copy(N).multiplyScalar(-speed); if (goal) e.want.addScaledVector(V.subVectors(goal, e.pos).normalize(), speed * .5); return s; }
  e.hopT -= dt; if (e.hopT < -.22) e.hopT = .35 + C.rnd() * .75; const run = e.hopT > 0 ? 1 : .08; V.subVectors(goal, e.pos); V.addScaledVector(N, -V.dot(N)); const d = V.length(); if (d > 1) V.multiplyScalar(speed * run / d); else V.set(0, 0, 0); W.copy(e.dir).cross(N).multiplyScalar(e.lat * speed * .45 * run); e.want.copy(V).add(W).clampLength(0, speed).addScaledVector(N, clamp((foot - s) * 9, -14, 14)); return s;
}
TYPES.tick.patrol = (e, C, dt) => { crawl(e, C, e.wp, e.T.speed * .4, dt); return true; };
function throwOff(e, C, hard) {
  const P = C.P, G = C.G; e.held = 0; e.radius = e.r; e.shake = 0; go(e, 'stun'); e.cool = 2.6; e.vel.copy(P.vel).multiplyScalar(.35).addScaledVector(V.subVectors(e.pos, P.pos).normalize(), hard ? 24 : 15).addScaledVector(P.fwd, 7); e.tum.set(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).normalize().multiplyScalar(13); C.snd('tick-shake', e, .9, 1); G.fx.sparks(e.pos, V, 18, { color: e.col, speed: 15, spread: .8, life: .5, size: .05 }); G.fx.flash(e.pos, e.col, 50, 11, .2);
}
const latched = C => { let n = 0; for (const o of C.list) if (o.held) n++; return n; };
function tick(e, C, dt) {
  const P = C.P, T = e.T, G = C.G, w = G.world; if (e.state === 'cover') go(e, 'hunt');
  if (e.state === 'hunt' || e.state === 'rest') { // the patch of wall nearest the lantern is where it wants to be
    const s = w.sd(P.pos.x, P.pos.y, P.pos.z); w.normal(P.pos, N); A.copy(P.pos).addScaledVector(N, -s); let sp = T.speed; if (!e.see && e.lost > 1.5) { C.go(e, P.pos, T.speed); e.boostAcc = 2; e.wn.lerp(UP, Math.min(1, dt * 3)); } else crawl(e, C, A, e.state === 'rest' ? sp * .8 : sp, dt);
    if (e.state === 'rest') { if (e.t > .6) go(e, 'hunt'); } else if (e.see && e.d < 45 && e.d > 4 && latched(C) < HELD && C.mayStrike(e)) { go(e, 'wind'); C.snd('enemy-charge', e, .5, 2.1); } }
  else if (e.state === 'wind') { const L = .6 * C.windK, k = clamp(e.t / L); e.boostAcc = 2; e.charge = k; e.want.copy(e.wn).multiplyScalar(-2); e.open = .15 * k; C.art.glint(e.pos, 2.1, e.col, 1.5 * k, 2, k, 1.2, e.seed); if (e.t > L) { C.aim(e, 42, e.aim, .35); go(e, 'act'); C.snd('enemy-alert', e, .5, 1.9); G.fx.dust?.(e.pos, e.wn, .8, 1); } }
  else if (e.state === 'act') { // the leap: wing cases up, legs out
    e.open = 1; e.charge = .7; e.boostAcc = 6; V.subVectors(P.pos, e.pos).normalize(); if (V.dot(e.aim) > .6) e.aim.lerp(V, Math.min(1, dt * 1.6)).normalize(); e.want.copy(e.aim).multiplyScalar(42);
    if (e.d < e.r + P.radius + .7 && P.alive) { if (P.invuln > 0 || G.slip?.active || P.boosting || latched(C) >= HELD) { throwOff(e, C, false); return; } go(e, 'latch'); C.release(e); const used = C.list.filter(o => o.held).map(o => o.slot); e.slot = [0, 1, 2].find(i => !used.includes(i)) ?? 0; e.held = 1; e.radius = e.r * .6; e.shake = 0; e.from = (e.from || vec()).copy(e.pos).sub(P.pos).applyQuaternion(Q.copy(P.quat).invert()); C.snd('tick-latch', e, 1, .95 + C.rnd() * .1); P.hurt(3 * e.dmg, e.pos, 'tick'); P.kick.addScaledVector(P.right, LATCH[e.slot][0] * .12); tell(C, 'tick', 'Something has hold of the hull', 'It is drinking your light. Roll, slip or boost to throw it off.', 'warn'); return; }
    if (e.t > 1.4 || e.t > .25 && e.bump > 4) C.rest(e); }
  else if (e.state === 'latch') { // drinking. The harder the ship is flown, the sooner it goes
    e.want.copy(P.vel); e.charge = .55 + .45 * Math.sin(C.time * 9 + e.seed * 9); e.boostAcc = 6; const roll = Math.abs(P.ang.z), comet = G.powers.cometT > 0; e.shake = Math.max(0, e.shake + dt * ((roll > .9 ? roll * .85 : 0) + (P.boosting ? 2.6 : 0) + (P.sinceHit < .1 ? 1 : 0) - .22)); const n = Math.min(P.light, 4.2 * dt * e.dmg); P.light -= n; e.drunk += n;
    if ((e.sipT = (e.sipT || 0) - dt) <= 0) { e.sipT = 1.05; C.snd('tick-latch', e, .4, 1.5); P.shake(.05); if (P.light < 1 && e.t > .5) P.hurt(2.5 * e.dmg, e.pos, 'tick', true); } if (!P.alive || G.slip?.active || comet || e.shake >= 1) { throwOff(e, C, true); if (comet) C.kill(e, null, 'comet'); } else if (e.t > 10) throwOff(e, C, false); }
  else if (e.state === 'stun') { e.boostAcc = 2; e.want.copy(e.vel).multiplyScalar(Math.exp(-.6 * dt)); e.want.y -= 9 * dt; e.vel.copy(e.want); e.open = .5 + .5 * Math.sin(e.t * 17); if (e.bump > 2) e.tum.multiplyScalar(.6); if (e.t > 2.4) { e.wn.set(0, 1, 0); go(e, 'hunt'); } }
}
TYPES.tick.pose = (e, C, dt) => {
  const P = C.P, a = e.a; a.spin += dt * (e.held ? 4 : e.vel.length() * 1.5 - .5); if (e.state === 'stun') { e.q2.premultiply(Q.setFromAxisAngle(V.copy(e.tum).normalize(), e.tum.length() * dt)); wear(e); return; }
  if (e.held) { const s = LATCH[e.slot], k = smooth(0, .16, e.t), j = .04 + e.shake * .22; W.set(s[0], s[1], -s[2]); W.x += Math.sin(C.time * 41 + e.seed * 9) * j; W.y += Math.cos(C.time * 37) * j; if (k < 1) W.lerp(e.from, 1 - k); e.pos.copy(P.pos).add(W.applyQuaternion(P.quat)); e.vel.copy(P.vel); A.set(-s[0] * .6, -s[1] * .45, 1.0).applyQuaternion(P.quat); B.set(s[0], s[1] * 1.3, .1).applyQuaternion(P.quat); stand(e, A, B, 22, dt); e.model = e.fit || (e.fit = new THREE.Matrix4()); const q = .52 + .16 * clamp(e.drunk / 30); M4.makeScale(q, q, q); e.model.copy(M4); return; }
  if (e.model) { e.shrunk = Math.max(0, (e.shrunk ?? 1) - dt * 3); const q = lerp(1, .55, e.shrunk); e.model.makeScale(q, q, q); if (e.shrunk <= 0) { e.model = null; e.shrunk = undefined; } }
  if (e.state === 'act') stand(e, e.vel, e.wn, 18, dt); else { V.copy(e.vel).addScaledVector(e.wn, -e.vel.dot(e.wn)); if (V.lengthSq() < 2) { V.copy(e.dir).addScaledVector(e.wn, -e.dir.dot(e.wn)); if (V.lengthSq() < .02) V.copy(e.fwd); } stand(e, V, e.wn, 13, dt); }
};
TYPES.tick.glow = (e, C, dt, far) => {
  if (!e.held) return false; const P = C.P, s = LATCH[e.slot], k = .6 + .4 * Math.sin(C.time * 9 + e.seed * 9); A.set(s[0] * .8, s[1] * .8, -s[2] * .8).applyQuaternion(P.quat).add(P.pos); C.G.gfx.addLight(A, e.col, 2 + 2.5 * k, 8); C.art.glint(e.pos, 1.5, e.col, .38 + .3 * k, 0, 0, -.1);
  B.copy(P.pos).addScaledVector(P.up, -.6).addScaledVector(P.fwd, 1.9); C.art.thread(e.pos, B, .05, e.col, 1.2 * k, 0, { seed: e.seed, sway: .06 }); return true; };

// ================================================================ BURR
TYPES.burr.spawn = e => { e.q2 = e.quat.clone(); e.pre = vec(); e.knock = 0; e.way = 1; e.axis = new THREE.Vector3(1, 0, 0); e.aim.copy(e.heading); e.squash = 0; };
TYPES.burr.struck = (e, C, { amount, dir }) => {
  if (e.state === 'rest') return { mul: 1.5 }; const k = Math.min(1.4, amount * .13 / e.T.mass * (e.mini ? .7 : 1)); A.copy(e.aim).multiplyScalar(e.way).addScaledVector(dir, k); const turned = A.dot(e.aim) < 0; e.way = turned ? 1 : clamp(A.length(), .12, 1.2); if (A.lengthSq() > 1e-4) e.aim.copy(A).normalize(); if (e.state === 'act' || e.state === 'hunt' || e.knock > 0) { if (e.state === 'act' && turned) C.release(e); e.knock = 1.5;
    // a good shot is met half way: it leans towards a friend that stands near its new road
    let best = null, bs = .72; for (const o of C.list) { if (o === e || !o.alive || o.ghost) continue; V.subVectors(o.pos, e.pos); const d = V.length(); if (d > 34) continue; const c = V.dot(e.aim) / d; if (c > bs) { bs = c; best = o; } } if (best) { V.subVectors(best.pos, e.pos).normalize(); e.aim.lerp(V, .45).normalize(); } } return { mul: .8 };
};
function bounce(e, C, n) { const d = e.aim.dot(n); if (d < 0) e.aim.addScaledVector(n, -2 * d).normalize(); e.squash = 1; }
TYPES.burr.pose = (e, C, dt) => {
  const G = C.G; if (dt <= 0) return; e.squash = Math.max(0, e.squash - dt * 5);
  if (e.bump > 1.2) { G.world.normal(e.pos, N); const sp = e.pre.length(), hit = -e.pre.dot(N); bounce(e, C, N); if (e.state === 'act' && e.knock <= 0) { V.subVectors(C.P.pos, e.pos).normalize(); if (V.dot(N) > .05) e.aim.lerp(V, [.3, .45, .6][C.diff]).normalize(); e.n++; } e.vel.copy(e.aim).multiplyScalar(sp * .94); if (hit > 7 && e.d < 90) { A.copy(e.pos).addScaledVector(N, -e.r * .8); const k = clamp(hit / 36); G.fx.sparks(A, N, 5 + 12 * k, { color: e.col, speed: 9 + 14 * k, spread: 1, life: .5, size: .05 }); G.fx.dust?.(A, N, e.r * .5, 1); if (k > .5) G.fx.debris(A, 2, 7, null, N); C.snd('armor', e, .25 + .35 * k, e.mini ? 1 : .62); if (e.d < 22) C.P.shake(.09 * k); } }
  // it turns the way it rolls
  const sp = e.vel.length(), near = G.world.sd(e.pos.x, e.pos.y, e.pos.z) < e.r * 2; if (sp > .5) { if (near) G.world.normal(e.pos, N); else N.copy(e.axis).cross(e.vel).normalize(); V.crossVectors(N, e.vel).normalize(); if (V.lengthSq() > .5) e.axis.lerp(V, .3).normalize(); } const w = e.state === 'wind' ? 6 + 30 * e.a.charge : Math.max(e.state === 'rest' ? .4 : 1.2, sp / e.r * .8); e.q2.premultiply(Q.setFromAxisAngle(e.axis, w * dt)).normalize(); wear(e); e.pop = 1 + .16 * Math.sin(e.squash * Math.PI);
};
// It comes apart into smaller ones, and they into nothing
TYPES.burr.kill = (e, C, dir, kind) => {
  if (e.mini || kind === 'self') return; let n = 0; for (const o of C.list) if (o.type === 'burr') n++; const k = Math.min(e.elite || C.rnd() < .45 ? 3 : 2, SPLIT_CAP - n); if (k <= 0) return; if (dir) KEEP.copy(dir); MINI = MINI || { ...TYPES.burr, hp: 15, score: 35, small: true, token: .5, mass: .55, speed: 21, cool: 1.5, lamp: 2.4, pitch: 1.6 };
  Y.set(C.rnd() - .5, C.rnd() - .5, C.rnd() - .5).normalize(); Z.copy(dir ? KEEP : e.aim); X.crossVectors(Z, Y).normalize(); Y.crossVectors(X, Z).normalize(); const ux = X.clone(), uy = Y.clone(), at = e.pos.clone();
  for (let i = 0; i < k; i++) { const a = i / k * TAU + C.rnd(), c = C.spawn('burr', at, { awake: true, home: e.home }); if (!c) break; c.mini = true; c.T = MINI; c.scale = e.scale * .56; c.r = c.radius = TYPES.burr.r * c.scale; c.hp = c.hpMax = MINI.hp; c.dmg = .55 * e.dmg; c.a.form = 1; V.copy(ux).multiplyScalar(Math.cos(a)).addScaledVector(uy, Math.sin(a)); c.pos.copy(at).addScaledVector(V, e.r * .5); C.G.world.collide(c.pos, c.r, N); c.aim.copy(V).addScaledVector(dir ? KEEP : e.aim, .5).normalize(); c.vel.copy(c.aim).multiplyScalar(26); c.state = 'fling'; c.t = 0; c.cool = 1.3 + C.rnd(); }
  e.split = true; C.snd('burr-split', e, 1, .95 + C.rnd() * .1); C.G.fx.burst(at, e.col, 22, 16, { life: .6 }); if (dir) dir.copy(KEEP);
};
function burr(e, C, dt) {
  const P = C.P, T = e.T, G = C.G; if (e.state === 'cover') go(e, 'hunt'); e.boostAcc = 2; e.pre.copy(e.vel); e.way += (1 - e.way) * Math.min(1, dt * 2.2);
  if (e.knock > 0) { // struck out of its road: whatever it meets now, it meets hard
    e.knock -= dt; e.boostAcc = 5; e.charge = .7; e.want.copy(e.aim).multiplyScalar(12 + 25 * Math.min(1, e.way)); if (e.knock <= 0 && e.state === 'act') { C.rest(e); return; }
    // slowed is not turned: one that still comes on still bites
    if (e.state === 'act' && e.d < e.r + P.radius + .5 && e.aim.dot(e.dir) > .2 && C.touch(e, 14, 17)) { N.copy(e.dir).negate(); bounce(e, C, N); e.knock = 0; e.vel.copy(e.aim).multiplyScalar(18); C.rest(e); return; }
    for (const o of C.list) { if (o === e || !o.alive || o.ghost || o.mother === e || o.held) continue; const R = e.r + o.r + .5; if (o.pos.distanceToSquared(e.pos) > R * R) continue; e.knock = 0; N.subVectors(e.pos, o.pos).normalize(); A.copy(o.pos).addScaledVector(N, o.r); B.copy(e.aim); G.fx.ring(A, N, WHITE, 7, .35); G.fx.burst(A, e.col, 26, 17, { life: .6 }); G.fx.flash(A, e.col, 120, 18, .2); C.snd('hit', e, 1, .6); C.snd('armor', e, .8, .5); G.director.addScore?.(60, A, 'Carom'); const m = e.mini ? 18 : 40; bounce(e, C, N); e.vel.copy(e.aim).multiplyScalar(20); if (o.type === 'burr') { o.aim.copy(B); o.knock = 1.2; o.vel.copy(B).multiplyScalar(30); } o.push?.(V.copy(B).multiplyScalar(14)); o.hit(m, A.clone(), B.clone(), 'burr'); if (e.alive) { if (e.state === 'act') C.rest(e); e.hp -= 14; e.a.flash = 1; if (e.hp <= 0) C.kill(e, V.copy(N), 'burr'); } return; }
    return; }
  if (e.state === 'fling') { e.want.copy(e.aim).multiplyScalar(24); e.boostAcc = 3; if (e.t > .8) go(e, 'hunt'); return; }
  if (e.state === 'hunt') { // never still: rolling and rebounding, leaning a little towards the lantern
    if (!e.see && e.lost > 1) { C.go(e, P.pos, T.speed); if (e.want.lengthSq() > 1) e.aim.lerp(V.copy(e.want).normalize(), 1 - Math.exp(-3 * dt)).normalize(); } else { const k = e.d > 26 ? 1.1 : e.d < 13 ? -1.6 : 0; V.copy(e.dir).cross(UP).multiplyScalar(e.lat * .5).addScaledVector(e.dir, k); e.aim.addScaledVector(V, dt * 1.6).normalize(); } e.want.copy(e.aim).multiplyScalar(T.speed); e.charge = .12;
    if (e.see && e.d < 48 && e.d > 7 && C.mayStrike(e)) { go(e, 'wind'); C.snd('enemy-charge', e, e.mini ? .5 : .9, e.mini ? 1.7 : 1.05); } }
  else if (e.state === 'wind') { const L = (e.mini ? .6 : .85) * C.windK, k = clamp(e.t / L); e.charge = k; e.want.copy(e.dir).multiplyScalar(-3.5 * k); C.art.glint(e.pos, e.r * 1.9, e.col, 1.4 * k, 2, k, e.r, e.seed); e.axis.lerp(V.crossVectors(UP, e.dir).normalize(), Math.min(1, dt * 9)).normalize(); if (e.t > L) { C.aim(e, 38, e.aim, .5); go(e, 'act'); C.snd('enemy-lance', e, e.mini ? .4 : .7, e.mini ? 1.3 : .75); e.flare = 1; } }
  else if (e.state === 'act') { e.charge = 1; e.boostAcc = 6; e.want.copy(e.aim).multiplyScalar(e.mini ? 33 : 38); if (e.d < e.r + P.radius + .5) { if (C.touch(e, 14, 17)) { N.copy(e.dir).negate(); bounce(e, C, N); e.vel.copy(e.aim).multiplyScalar(18); C.rest(e); return; } } if (e.n >= (e.elite ? 6 : e.mini ? 2 : 4) || e.t > 3.4) C.rest(e); }
  else { // spent: spines down, rolling to a stop
    e.want.copy(e.vel).multiplyScalar(.6); e.want.y -= 3; e.boostAcc = 2; if (e.t > (e.mini ? 1 : 1.7)) { e.aim.copy(e.vel.lengthSq() > 1 ? V.copy(e.vel).normalize() : e.dir); go(e, 'hunt'); } }
}

export const MINDS = { gong, chorister, reliquary, tick, burr };
export const systems = [{
  load(C) { art = art || new Extra(C.G); C.waves = waves; this.clear(C); },
  clear(C) { for (const e of C?.list || []) if (e.links) for (const L of e.links) loosen(C, L); for (const w of waves) { w.on = false; w.from = null; } if (art) { art.nw = art.ns = 0; art.end(); } },
  update(C, dt) { if (!art) return; stepWaves(C, dt); stepThreads(C, dt); art.end(); for (const e of C.wrecks) if (e.split && !e.w.burst) e.w.life = 0; }
}];

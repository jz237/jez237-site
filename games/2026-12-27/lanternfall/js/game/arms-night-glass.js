// BURNING GLASS (lamp, key 3): hang a lens in the air. It burns on the side away from the light, and goes on when you have gone.
// One rule: the point lies on the far side of the lens from its light, on the first thing in the way, 14 m off at most. A shaft of daylight is the best light, then the ship's own lantern, then a glow-lamp.
// Bolts of the Pulse that pass the lens gather in the same point and strike harder. Heat asks no armour which way it faces.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../core/noise.js';
import { fair, spare } from './signs.js';
import { build, flat, MIX } from './weapons.js'; // only used inside functions: weapons.js is still loading while this file is read
const TAU = Math.PI * 2, H = Math.PI / 2, rnd = Math.random, v3 = () => new THREE.Vector3(), col = (r, g, b) => new THREE.Color(r, g, b), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), Z = new THREE.Vector3(0, 0, 1);
const A = v3(), B = v3(), C = v3(), D = v3(), E = v3(), N = v3(), M = v3(), U = v3(), U2 = v3(), S = v3(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), WARM = col(1, .90, .66), FIRE = col(1, .46, .12);
const R = 1.5, BACK = 14, TOP = 30, CLOSE = 3.4, FLY = 40, GROW = .6, LIFE = 20, PRICE = 18, FULL = 2.5, HALF = 4, BEND = 1.25, LEAN = 40 * Math.PI / 180, SWING = 20 * Math.PI / 180, NUDGE = 12 * Math.PI / 180, SEEN = Math.cos(25 * Math.PI / 180);
const HEAT = [0, 60, 34, 28]; // a second: no light, a shaft of day, the ship's lantern, a glow-lamp
const HALO = new THREE.Color(1.0, .30, .05); // round the white point, the red of a coal
const BRONZE = .12, DULL = 1.06; // so much bronze is slow to warm, and a bolt gathered on it gains less: the lens already finds the way round its plate
const live = L => L && L.on && !L.fold;

export const lamps = [{ id: 'burningglass', name: 'Burning glass', short: 'LNS', color: col(1, .86, .52), cost: 0, bot: (t, d, near, P) => P.light > 40 && d < 40 && d > 8 && t.kind !== 'mote' && !P.G.weapons.kit.ext.burningglass.tell.hung ? (t.armor || t.boss ? 3 : 2) : 0 }];

// ---------------------------------------------------------------- shapes
const torus = (r, w, a = 6, b = 28, arc = TAU) => new THREE.TorusGeometry(r, w, a, b, arc), ico = (r, d = 0) => flat(new THREE.IcosahedronGeometry(r, d)), cyl = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), around = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * TAU, i));
// The hoop of a reading glass: a turned rim with a bead of light on either lip, eight claws, a hinge at one side and the stub of a handle at the other
const hoop = () => [[torus(1.02, .052, 8, 44), MIX.brass], [torus(1.00, .024, 5, 44), MIX.brass, [0, 0, .07]], [torus(1.00, .024, 5, 44), MIX.brass, [0, 0, -.07]], [torus(1.095, .012, 5, 44), MIX.glow],
  ...around(8, a => [flat(new THREE.ConeGeometry(.045, .17, 4)), MIX.brass, [Math.cos(a) * .95, Math.sin(a) * .95, 0], [0, 0, a + H]]), ...around(24, a => [ico(.026), MIX.brass, [Math.cos(a + .13) * 1.075, Math.sin(a + .13) * 1.075, 0]]),
  [cyl(.055, .055, .20, 10), MIX.steel, [1.14, 0, 0], [H, 0, 0]], [ico(.07, 1), MIX.brass, [1.14, 0, .13]], [ico(.07, 1), MIX.brass, [1.14, 0, -.13]], [cyl(.045, .070, .26, 8), MIX.brass, [0, -1.20, 0]], [torus(.055, .020, 5, 12), MIX.glint, [0, -1.36, 0], [0, H, 0]]];
export const relics = {
  // a reading glass on its handle, three rays through it and the white point they make
  burningglass: () => build([...hoop().map(([g, m, p = [0, 0, 0], r, s]) => { const k = .64; g.scale(k, k, k); return [g, m, p.map(v => v * k), r, s]; }), ...[.53, .39, .25].map((r, i) => [torus(r, .052, 4, 40), MIX.glass, [0, 0, 0], [0, 0, 0], [1, 1, .5 + .35 * i]]), [new THREE.SphereGeometry(.15, 16, 10), MIX.glass, [0, 0, 0], [0, 0, 0], [1, 1, .6]], ...around(3, a => [cyl(.007, .007, 1.14, 4), MIX.glint, [0, 0, 0], [0, 0, a / 2]]), [cyl(.040, .062, .56, 9), MIX.steel, [0, -1.08, 0]], ...[-1.0, -1.20].map(y => [torus(.058, .016, 5, 16), MIX.brass, [0, y, 0], [H, 0, 0]]), [ico(.07, 1), MIX.brass, [0, -1.39, 0]],
    [ico(.10, 1), MIX.glow, [0, 0, -.88]], ...around(3, a => { const q = new THREE.Quaternion().setFromUnitVectors(Y, new THREE.Vector3(Math.cos(a + .5) * .46, Math.sin(a + .5) * .46, .86).normalize()), e = new THREE.Euler().setFromQuaternion(q); return [cyl(.010, .010, .98, 5), MIX.glow, [Math.cos(a + .5) * .23, Math.sin(a + .5) * .23, -.45], [e.x, e.y, e.z]]; })])
};

// Everything of glass and light in one draw: kind 0 the pane (what is behind it, seen larger), 1 the cone from the rim to the point, 2 one thin ray from the light to the rim, 3 the point: white, in a ring of shade, as a lens really makes it (it takes the light from round about), so that it stands out of a pale wall as well as a dark one
function panes(kit) {
  const P = [], I = [], uv = [], add = (n, m, f) => { const o = P.length / 3; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { P.push(...f(i / n, j / m)); uv.push(i / n, j / m); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const q = o + j * (n + 1) + i; I.push(q, q + 1, q + n + 2, q, q + n + 2, q + n + 1); } };
  add(40, 5, (a, r) => [Math.cos(a * TAU) * r, Math.sin(a * TAU) * r, 0]); add(36, 6, (a, r) => [Math.cos(a * TAU), Math.sin(a * TAU), 1 + r * .99]); add(1, 10, (a, r) => [a * 2 - 1, r, 3]); add(28, 4, (a, r) => [Math.cos(a * TAU) * r, Math.sin(a * TAU) * r, 4]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(I);
  const mat = kit.gfx.fxMaterial({
    name: 'burning-glass', ink: .5, attributes: 'in vec4 iA,iB,iC,iD;', varyings: 'vec4 vL;vec4 vC;vec4 vD;vec4 vS;', head: kit.HEAD,
    vertex: /* glsl */`float z=position.z;int part=z<.5?0:z<2.5?1:z<3.5?2:3,K=int(iB.w+.5);vL=vec4(position.xy,z,0.);vC=iC;vD=iD;vS=vec4(0.);
if(part!=K){pos=vec3(0.,-9e4,0.);}
else if(K==0){vec3 n=iB.xyz,u=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),v=cross(n,u);float r2=dot(position.xy,position.xy);pos=iA.xyz+(u*position.x+v*position.y)*iA.w;nrm=normalize(n+(u*position.x+v*position.y)*.55);vec4 q=projectionMatrix*viewMatrix*vec4(iA.xyz,1.);vS=vec4(q.xy/max(q.w,.01)*.5+.5,iA.w/max(distance(uEye,iA.xyz),.1),step(.05,q.w));}
else if(K==1){vec3 d=iB.xyz-iA.xyz;float L=length(d);d/=max(L,1e-3);vec3 u=normalize(cross(d,abs(d.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),v=cross(d,u);float r=(z-1.)/.99;vec3 o=(u*position.x+v*position.y);pos=iA.xyz+d*L*r+o*iA.w*mix(1.,.05,r);nrm=normalize(o+d*iA.w/max(L,.1));vL=vec4(position.xy,r,L);}
else if(K==3){vec3 e=normalize(uEye-iA.xyz),u=normalize(cross(e,vec3(0.,1.,.01))),v=cross(e,u);pos=iA.xyz+(u*position.x+v*position.y)*iA.w;nrm=e;vL=vec4(position.xy,4.,0.);}
else{vec3 d=iB.xyz-iA.xyz,p=iA.xyz+d*position.y,e=uEye-p;vec3 sd=normalize(cross(d,e)+1e-5);float hw=max(iA.w,length(e)*.0016);pos=p+sd*position.x*hw;nrm=normalize(e);vL=vec4(position.x,position.y,3.,length(d));}`,
    fragment: /* glsl */`int K=vL.z>3.5?3:vL.z>2.5?2:vD.w>.5?1:0;float k=vC.a,near=smoothstep(.25,1.2,vDepth);vec3 C=vC.rgb;
if(K==0){ // a lens: larger inside, squeezed and coloured at the rim, a sheen that slides over it, and light standing in it when it burns
 float r=length(vL.xy),hot=vD.x,fl=vD.y;vec2 cs=vS.xy,o=suv-cs;float w=mix(1.,mix(.52,1.18,pow(r,5.)),vS.w);vec3 b=vec3(sceneAt(cs+o*(w-.016*r*r)).r,sceneAt(cs+o*w).g,sceneAt(cs+o*(w+.018*r*r)).b);
 vec3 n=normalize(vNrm);float nv=abs(dot(n,V)),fr=pow(1.-nv,3.);vec3 env=giAt(vPos+reflect(-V,n)*6.);float edge=smoothstep(.80,.985,r);float bow=exp(-pow((r-.93)/.045,2.));vec3 sp=hue(atan(vL.y,vL.x)/6.2832+uTime*.03)*.5+.5;
 float arc=smoothstep(.035,0.,abs(length(vL.xy-vec2(.16,-.20))-.78))*smoothstep(.1,.7,vL.y-vL.x*.6);float ca=pow(1.-abs(2.*vnoise(vec3(vL.xy*3.4,uTime*.35))-1.),7.);
 float dim=mix(.90,.34,smoothstep(.62,.99,r))-.16*hot*smoothstep(.25,.8,r);c.rgb=b*dim*mix(vec3(.985,.99,.97),C,.30*edge)+env*(.10+1.1*fr)*.7+(sp*bow*.16+C*edge*.10+vec3(1.)*arc*.16)*(1.+1.4*hot)+C*(hot*(.02+.12*ca*(1.-r))+fl*(.05+.9*edge));c.a=1.;c*=smoothstep(1.,.985,r)*k*near;rimInk=0.;}
else if(K==1){float r=vL.z,n=vnoise(vec3(vPos*1.3-vec3(0.,uTime*.5,0.))),fr=1.-abs(dot(normalize(vNrm),V));float st=pow(.5+.5*sin(atan(vL.y,vL.x)*9.+uTime*.6+r*2.),5.);
 c.rgb=mix(C,vec3(1.),.30)*(.050+.24*r*r+.26*pow(fr,2.)*(.35+r))*(.45+.9*n+.7*st)*k*(1.+4.*pow(r,7.));c.a=sat(.62*pow(fr,2.2)*(.4+.6*r)*(.6+.8*n))*k*.62;c*=near*soft(.7)*smoothstep(1.,4.,vDepth);rimInk*=.12;}
else if(K==3){float r=length(vL.xy),an=atan(vL.y,vL.x);float sh=smoothstep(1.,.30,r)*smoothstep(.02,.20,r);c.a=sat(sh*.80)*k;if(vD.y>.5){ // the same, round the hoop: a dark band with a bright thread in it, so that the glass is found on any ground
 c.a=.66*smoothstep(1.,.90,r)*smoothstep(.61,.67,r)*k;c.rgb=C*C*(3.2+2.4*vD.x)*(exp(-pow((r-.80)/.022,2.))+.35*exp(-pow((r-.80)/.07,2.)))*k;}else c.rgb=(vec3(1.,.96,.84)*7.*exp(-r*r*260.)+C*2.4*exp(-r*r*42.)+C*.9*exp(-pow((r-.30)/.030,2.))*(.6+.4*sin(an*7.+uTime*3.)))*k;rimInk=0.;}
else{float y=abs(vL.x),t=vL.y;c.rgb=mix(C,vec3(1.),.45)*(exp(-y*y*9.)*.9+.18*(1.-y))*k*smoothstep(0.,.18,t)*(.75+.35*sin(t*vL.w*1.6-uTime*9.))*smoothstep(1.2,4.,vDepth)*soft(.2);rimInk*=.5;}
if(K>0&&K<3)c.rgb*=exp(-vDepth*uFogD*.45);`
  }), p = kit.pool(new kit.Pool(kit.G, g, mat, 32, [['iA', 4], ['iB', 4], ['iC', 4], ['iD', 4]], kit.gfx.fScene, 5));
  // kind 0: a middle, b normal. 1: a middle of the rim, b the point. 2: a light, b a place on the rim
  p.put = (kind, a, b, r, c, k, heat = 0, flash = 0) => { if (p.n >= p.cap) return; const i = p.n++ * 4, [q, e, f, g2] = p.d; q[i] = a.x; q[i + 1] = a.y; q[i + 2] = a.z; q[i + 3] = r; e[i] = b.x; e[i + 1] = b.y; e[i + 2] = b.z; e[i + 3] = kind; f[i] = c.r; f[i + 1] = c.g; f[i + 2] = c.b; f[i + 3] = k; g2[i] = heat; g2[i + 1] = flash; g2[i + 2] = 0; g2[i + 3] = kind; }; return p;
}

export function create(kit) {
  const { G, P, W, gfx, GLOW, glow, spark, strike, muzzle } = kit, world = G.world, def = kit.def('burningglass'), LC = def.color, mHoop = kit.model(build(hoop()), 6), pane = panes(kit);
  kit.hint('burningglass', 'Burning glass', 'Hold to send a lens out, let go to hang it. Then shoot through it.');
  const snd = (n, o) => G.audio.play(n, o), stat = (shots, hits) => { const s = G.director.stats; if (s) { s.shots += shots; s.hits += hits; } }, foe = t => t.alive && !t.friend && !t.ghost && (t.boss || t.T), price = () => PRICE * G.mods.get('cost');
  // As the bow and the ring do it: with less light than one lens asks it takes what there is, and under nine the core's own rule hands the trigger to the pulse
  const lean = () => { def.cost = !aim.on && P.light < 9 ? 1e7 : 0; };
  // ---- the lens that is being held out, and those that hang (one, and for half a second the one it takes the place of)
  const aim = { on: false, t: 0, d: 0, stop: 10, sent: 0 }, place = v3(), hung = Array.from({ length: 3 }, () => ({ on: false, pos: v3(), n: v3(), way: v3(), src: v3(), at: v3(), kind: 0, foc: BACK, age: 0, life: LIFE, fold: 0, flash: 0, beat: 0, tick: 0, look: 0, spin: 0, rang: false, burnt: false, wall: false, bronze: false, go: 0, stop: 0, dir: v3(), hot: 0, line: new THREE.Vector3(9e3, 0, 0) }));
  let loop = null, prey = null, sun = 0, sunT = 0;
  const one = () => hung.find(live) || null;

  // How far off it would hang: so that the point, 14 m behind it, falls on what is in the sights. Never nearer than 2 m to a wall
  function rest() {
    let far = world.raycast(P.pos, P.fwd, 72, .2); if (far < 0) far = 72; const q = kit.props(P.pos, P.fwd, Math.min(far, 50), 1, 2.5); if (q.d >= 0) far = Math.min(far, q.d); const t = W.aimTarget, on = t && t.alive ? Math.min(far, t.pos.distanceTo(P.pos)) : far; return clamp(Math.min(far - 2, on - BACK), CLOSE, TOP);
  }
  // What lights a lens at p: 1 a shaft of day it hangs in, 2 the ship's lantern, 3 a glow-lamp, 0 nothing. o: which way the light goes on from there, src: where it comes from
  function light(p, o, src) {
    for (const s of G.rooms?.shafts || []) { A.subVectors(p, s.a); const t = A.dot(s.dir); if (t < 0 || t > s.len) continue; const r = lerp(s.r0, s.r1, t / s.len) + .8; if (A.lengthSq() - t * t > r * r) continue; o.copy(s.dir); src.copy(p).addScaledVector(s.dir, -Math.min(t, 16)); return 1; }
    if (W.lampOn && P.alive) { A.subVectors(p, P.pos); const d = A.length(); if (d < 45 && d > .5 && A.dot(P.fwd) > SEEN * d && world.clear(P.pos, p, .1)) { o.copy(A).divideScalar(d); src.copy(P.pos).addScaledVector(P.up, -.75).addScaledVector(P.fwd, 1.5); return 2; } }
    let b = 30; for (const l of W.lamps) { if (l.dying) continue; B.copy(l.pos).addScaledVector(l.n, .7); const d = B.distanceTo(p); if (d < b && d > .6 && world.clear(B, p, .05)) { b = d; src.copy(B); } } if (b < 30) { o.subVectors(p, src).normalize(); return 3; } return 0;
  }
  // The first thing on the way from p along d: how far, 14 m at most. Sets hitT
  let hitT = null; function first(p, d) {
    let L = BACK; hitT = null; const w = world.raycast(p, d, BACK, .05); if (w >= 0) L = w; const q = kit.props(p, d, L, .2, 1.5); if (q.d >= 0) L = Math.min(L, q.d); const wall = w >= 0 || q.d >= 0; for (const t of G.targets) { if (!foe(t)) continue; C.subVectors(t.pos, p); const b = C.dot(d); if (b < .5 || b - t.radius > L) continue; const off = Math.sqrt(Math.max(0, C.lengthSq() - b * b)); if (off < t.radius * .6 + 1.4) { L = Math.max(1.2, b - t.radius * .55); hitT = t; } } first.wall = wall && !hitT; return L;
  }
  function hang(sent) {
    aim.on = false; const old = one(), pay = Math.min(P.light, price()); if (old) { fold(old); P.refuel(6); } P.light = Math.max(0, P.light - pay); const L = hung.find(q => !q.on) || hung[0]; L.on = true; L.fold = 0; L.age = 0; L.life = LIFE * clamp(pay / price()); L.pos.copy(place); L.dir.copy(P.fwd); L.go = sent; L.stop = aim.stop; L.d = aim.d; L.n.copy(P.fwd); L.way.copy(P.fwd); L.foc = BACK; L.kind = 0; L.look = 0; L.flash = 1; L.hot = 0; L.tick = 0; L.rang = L.burnt = false; L.line.set(9e3, 0, 0); stat(1, 0);
    snd('lens-hang', { pos: L.pos, gain: 1 }); snd('lens-hang', { gain: .3 }); spark(GLOW.ring, L.pos, LC, 3, .35, .8); P.recoil = Math.min(1, P.recoil + .2);
  }
  function fold(L) { if (L.fold) return; L.fold = 1e-3; L.go = 0; snd('glass-turn', { pos: L.pos, gain: .6, rate: 1.25 }); }

  function stepHung(L, dt) {
    const T = gfx.time; L.age += dt; L.flash = damp(L.flash, 0, 5, dt); L.spin += dt * .10; if (L.go && dt > 0) { L.go = Math.max(0, L.go - dt); L.d = Math.min(L.stop, L.d + FLY * G.pace.cruise * dt); const was = E.copy(L.pos); L.pos.copy(L.from).addScaledVector(L.dir, L.d); if (world.sd(L.pos.x, L.pos.y, L.pos.z) < R) { L.pos.copy(was); L.go = 0; } if (L.d >= L.stop) L.go = 0; }
    if (L.fold) { L.fold += dt; const u = L.fold / .45; if (u >= 1) { L.on = false; return; } draw(L, 1 - u * u, 0, u * 3); return; } if (L.age > L.life) { fold(L); return; }
    const left = L.life - L.age; if (left < 4 && Math.floor(left * 2) !== L.beat) { L.beat = Math.floor(left * 2); snd('esc-tick', { pos: L.pos, gain: .35, rate: 1.5 }); }
    if (dt > 0 && (L.look -= dt) <= 0) { L.look = .1; L.kind = light(L.pos, D, L.src); if (L.kind) L.goal = (L.goal || v3()).copy(D); }
    const on = L.kind > 0; L.hot = damp(L.hot, on ? 1 : 0, on ? 6 : 9, dt); if (on) {
      if (L.kind === 1) { // in a shaft of day it needs nobody: the point leans to the nearest machine by itself, and drags its smoke over the rock to it
        S.copy(L.goal); let b = 22, best = null; for (const t of G.targets) { if (!foe(t) || !fair(t)) continue; C.subVectors(t.pos, L.pos); const d = C.length(); if (d < b && C.dot(L.goal) > Math.cos(LEAN) * d && world.clear(L.pos, t.pos, .1)) { b = d; best = t; } } if (best) S.subVectors(best.pos, L.pos).normalize(); const an = Math.acos(clamp(L.way.dot(S), -1, 1)), first1 = L.age < .3; if (an > .001) L.way.lerp(S, first1 ? 1 : Math.min(1, SWING * dt / an)).normalize();
      } else { // carried light: it goes where the light goes, and gives way a little to a machine that stands beside that line
        S.copy(L.goal); let b = NUDGE, best = null; for (const t of G.targets) { if (!foe(t) || !fair(t)) continue; C.subVectors(t.pos, L.pos); const d = C.length(); if (d > BACK + HALF + t.radius || d < 1) continue; const an = Math.acos(clamp(C.dot(L.goal) / d, -1, 1)); if (an < b) { b = an; best = t; } } if (best) S.subVectors(best.pos, L.pos).normalize(); L.way.lerp(S, 1 - Math.exp(-(best ? 5 : 14) * dt)).normalize();
      }
      L.foc = damp(L.foc, first(L.pos, L.way), 16, dt); L.wall = first.wall; L.front = hitT ? hitT.radius * .55 + 1.1 : 1.0; /* so that the point is seen on its skin, not inside it */
    }
    L.at.copy(L.pos).addScaledVector(L.way, L.foc); L.n.lerp(L.way, 1 - Math.exp(-7 * dt)).normalize(); const per = HEAT[L.kind] * L.hot; if (dt > 0 && on && L.hot > .3 && !L.go) burn(L, per, dt);
    if (dt > 0) kit.eachBolt(b => gather(L, b, dt)); draw(L, smooth(0, .15, L.age) * (left < 4 ? .72 + .28 * Math.cos(left * TAU * 2) : 1), L.hot, 0);
  }
  // Twelve ticks a second on all that stands in the point. It comes from the side, a hair from behind: nothing has a shield there
  function burn(L, per, dt) {
    const p = L.at; if (!L.wall) L.line.set(9e3, 0, 0); if (rnd() < dt * 16) G.fx.smoke(p, A.set(0, 1.6, 0), .55, 1.1, null); if ((L.tick -= dt) > 0) return; L.tick += 1 / 12; let any = false; L.bronze = false;
    for (let i = G.targets.length - 1; i >= 0; i--) { const t = G.targets[i]; if (!t || !t.alive || t.friend || t.ghost) continue; const d = t.pos.distanceTo(p) - t.radius; if (d > HALF || spare(t)) continue; if (t.type === 'gong') L.bronze = true; const k = (d <= FULL ? 1 : .5) * (t.type === 'gong' ? BRONZE : 1); if (t.fwd && !t.boss) D.crossVectors(t.fwd, Math.abs(t.fwd.y) < .9 ? Y : X).normalize().addScaledVector(t.fwd, .10).normalize(); else D.copy(L.way); B.subVectors(p, t.pos).setLength(Math.min(t.radius * .9, B.length() || 1)).add(t.pos); strike(t, per / 12 * k, B, D, 'lens', true); if (foe(t)) { any = true; if (rnd() < .6) G.fx.sparks(B, N.copy(L.way).negate(), 3, { color: FIRE, speed: 9, spread: 1, life: .5, size: .045 }); } }
    if (any && !L.burnt) { L.burnt = true; stat(0, 1); } if (L.wall) { if (p.distanceToSquared(L.line) > .5) { L.line.copy(p); kit.scorch(p, .8, .45); } if (rnd() < .5) { world.normal(p, N); G.fx.sparks(p, N, 2, { color: FIRE, speed: 6, spread: .9, life: .5, size: .04 }); } }
  }
  // A bolt that goes through the glass in this step, or went through it in the last one, leaves it for the point
  function gather(L, b, dt) {
    if (b.bent || L.go) return; A.subVectors(L.pos, b.pos); const s = A.dot(b.dir), step = b.speed * dt; if (s > step || s < -Math.min(step, b.run || 0)) return; if (A.lengthSq() - s * s > R * R) return; b.bent = 1; b.dmg *= L.bronze ? DULL : BEND; b.pos.addScaledVector(b.dir, s); const c = L.hot > .3 && b.dir.dot(L.way) > .25; if (c) E.copy(L.at); else E.copy(L.pos).addScaledVector(b.dir, first(L.pos, S.copy(b.dir))); if (E.distanceToSquared(b.pos) > .5) b.dir.subVectors(E, b.pos).normalize(); L.flash = Math.min(1, L.flash + .25);
    spark(GLOW.star, b.pos, LC, 1.5, .10, .8); if (!L.rang) { L.rang = true; snd('glass-turn', { pos: L.pos, gain: .8, rate: 1.7 }); spark(GLOW.ring, L.pos, LC, 3.4, .45, 1); }
  }
  function draw(L, k, hot, spin) {
    const calm = kit.calm(), r = R * (.25 + .75 * k); Q.setFromUnitVectors(Z, L.n); Q2.setFromAxisAngle(Z, L.spin + spin); Q.multiply(Q2); mHoop.put(L.pos, Q, r, LC, (.5 + 1.1 * hot + L.flash * .8 * calm) * k); pane.put(3, L.pos, L.pos, r * 1.72, LC, k, hot, 1); pane.put(0, L.pos, L.n, r, LC, k, hot, L.flash * calm); gfx.addLight(L.pos, WARM, (10 + 16 * hot) * k, 13);
    if (hot < .02) return; pane.put(1, L.pos, L.at, r * .97, LC, hot * k * 1.6); U.crossVectors(L.way, Math.abs(L.way.y) < .9 ? Y : X).normalize(); U2.crossVectors(L.way, U); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5 + L.spin, s = Math.sin(a) * r * .95, c = Math.cos(a) * r * .95; M.copy(L.pos).addScaledVector(U, c).addScaledVector(U2, s); if (L.kind === 1) A.copy(L.src).addScaledVector(U, c).addScaledVector(U2, s); else A.copy(L.src); pane.put(2, A, M, .045, LC, 1.5 * hot * k); pane.put(2, L.at, M, .045, LC, 2.6 * hot * k); }
    const f = .88 + .12 * Math.sin(gfx.time * 31 + L.spin); B.copy(L.at).addScaledVector(L.way, -(L.front || 1)); pane.put(3, B, B, Math.max(2.3, Math.min(4, B.distanceTo(gfx.camera.position) * .105)), LC, hot * k * f); glow.put(GLOW.soft, B, B, 4.0, HALO, 1.6 * hot * k * f); glow.put(GLOW.soft, B, B, 1.0, WARM, 6.0 * hot * k * f); glow.put(GLOW.star, B, B, 4.6, FIRE, 3.0 * hot * k * f * (calm < 1 ? .5 : 1), 0, .3); A.copy(L.at).addScaledVector(L.way, -.8); gfx.addLight(A, WARM, 62 * hot * k * f, 17, true);
  }
  // The two small rings under the nose: a lorgnette, folded. While a lens hangs, one of them is empty
  function dress(dt) {
    const mine = kit.W.current() === def; if (!mine && !one()) return; const ck = P.chaseK || 0, s = lerp(.105, .30, ck), sway = Math.sin(gfx.time * 1.3) * .03, out = one() || aim.on; for (let i = 0; i < 2; i++) {
      M.copy(P.pos).addScaledVector(P.right, lerp(-.66 + i * .235, -1.0 + i * .70, ck)).addScaledVector(P.up, lerp(-.60, 1.05, ck) + sway * .3).addScaledVector(P.fwd, lerp(1.55, .8, ck)); Q.copy(P.quat).multiply(Q2.setFromAxisAngle(Y, (i ? -1 : 1) * .32 + sway)).multiply(Q2.setFromAxisAngle(Z, i ? Math.PI : 0)); mHoop.put(M, Q, s, LC, .6); if (!(out && i)) { N.copy(Z).applyQuaternion(Q); pane.put(0, M, N, s * .97, LC, 1, .4, 0); } }
  }

  return { burningglass: {
    fire(dt, ticked) {
      if (ticked) stat(-1, 0); if (G.demo && one()) return; if (!aim.on) { aim.on = true; aim.t = 0; aim.d = CLOSE; snd('glass-turn', { gain: .5, rate: .9 }); }
      aim.t += dt; aim.stop = rest(); if (aim.t > GROW * .55) aim.d = aim.d > aim.stop ? damp(aim.d, aim.stop, 9, dt) : Math.min(aim.stop, aim.d + FLY * G.pace.cruise * dt); if (G.demo && aim.t > GROW && aim.d >= aim.stop - .5) { let_go(); G.bot.pick = 'pulse'; }
    },
    release() { if (aim.on) let_go(); }, cancel() { aim.on = false; },
    step(dt) {
      lean(); if (aim.on) {
        const k = smooth(0, GROW, aim.t), over = 1 + .12 * Math.sin(k * Math.PI); place.copy(P.pos).addScaledVector(P.fwd, aim.d); Q.copy(P.quat).multiply(Q2.setFromAxisAngle(Z, (1 - k) * 5)); mHoop.put(place, Q, R * k * over, LC, .9); N.copy(P.fwd); pane.put(0, place, N, R * k * over, LC, k, W.lampOn ? .5 : 0, .5 * (1 - k)); gfx.addLight(place, WARM, 14 * k, 12);
        if ((sunT -= dt) <= 0) { sunT = .12; sun = light(place, D, S); sunAt.copy(place).addScaledVector(sun ? D : P.fwd, sun ? first(place, D) : BACK); }
      } else if (kit.W.current() === def && (sunT -= dt) <= 0) { sunT = .16; const d = aim.stop = rest(); place.copy(P.pos).addScaledVector(P.fwd, d); sun = light(place, D, S); sunAt.copy(place).addScaledVector(sun ? D : P.fwd, sun ? first(place, D) : BACK); aim.show = d; }
      let hot = null; for (const L of hung) if (L.on) { stepHung(L, dt); if (L.on && L.hot > .3) hot = L; } if (hot && !loop) loop = G.audio.loop?.('lens-burn', { pos: hot.at, gain: .01 }) || null; if (loop) { if (hot) loop.set?.({ pos: hot.at, gain: .75 * hot.hot }); else { loop.stop?.(.3); loop = null; } } dress(dt);
    },
    reticle(pen) { // the glass at its true size where it would hang, and past it a small sun where the point would be: hollow while no light falls there
      const { x, y, K, c } = pen, L = one(), d = Math.max(aim.on ? aim.d : aim.show || 12, 1), o = pen.toScreen(M.copy(P.pos).addScaledVector(P.fwd, d), pen.lp ||= {}), ox = o.x, oy = o.y, e = pen.toScreen(M.addScaledVector(P.right, R), pen.lq ||= {}), r = clamp(Math.hypot(e.x - ox, e.y - oy), pen.gap + 5 * K, 150 * K); pen.arc(x, y, r, 0, TAU); pen.stroke(pen.color, 1.6, aim.on ? .95 : .6); for (let i = 0; i < 4; i++) { const a = i * H + H / 2; pen.seg(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 5 * K), y + Math.sin(a) * (r + 5 * K)); pen.stroke(pen.color, 1.6, .7); }
      const s = pen.toScreen(sunAt, pen.lp), fine = s.z > 1 && Math.hypot(s.x - x, s.y - y) < 260 * K, sx = fine && sun !== 2 ? s.x : x, sy = fine && sun !== 2 ? s.y : y, q = 4.6 * K; pen.arc(sx, sy, q, 0, TAU); if (sun) { c.globalAlpha = .55; c.fillStyle = pen.color; c.fill(); c.globalAlpha = 1; } pen.stroke(pen.color, 1.5, sun ? 1 : .55); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2, l = i & 1 ? 3 : 4.6; pen.seg(sx + Math.cos(a) * (q + 2.2 * K), sy + Math.sin(a) * (q + 2.2 * K), sx + Math.cos(a) * (q + (2.2 + l) * K), sy + Math.sin(a) * (q + (2.2 + l) * K)); pen.stroke(pen.color, 1.3, sun ? .9 : .28); }
      if (L) { const left = clamp(1 - L.age / LIFE); pen.arc(x, y, r + 9 * K, -H, -H + TAU * left); pen.stroke('#fff1c8', 1.4, .6); } return true;
    },
    clear() { aim.on = false; for (const L of hung) { L.on = false; L.fold = 0; L.goal = null; } loop?.stop?.(.1); loop = null; sun = 0; def.cost = 0; aim.show = 0; },
    get tell() { const L = one(); return { hung: L, held: aim.on, d: aim.d, sun }; }
  } };
  // A short press sends it to its place by itself; after a longer one it stays where it has got to
  function let_go() { const short = aim.t < .4; place.copy(P.pos).addScaledVector(P.fwd, aim.d); if (world.sd(place.x, place.y, place.z) < .4) { aim.d = Math.max(1.5, aim.d - 2); place.copy(P.pos).addScaledVector(P.fwd, aim.d); } hang(short ? 2 : 0); const L = one(); if (L) (L.from ||= v3()).copy(P.pos); }
}
const sunAt = v3();

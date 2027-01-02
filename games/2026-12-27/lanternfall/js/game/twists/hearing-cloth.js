// The dust sheets of the Covered House, and who lies under them. A machine asleep is in bed: it stands on the floor under a sheet, breathes, and does not move from there. Seeing never wakes it, only hearing does.
// The sheet is its gauge: every noise pulls it down a little (slip 0..1), quiet lets it creep back. At .3 a foot shows, at .6 the thing turns over, at 1 the sheet lies on the floor and the thing is up a second later.
// Covered furniture stands about as well (it does not breathe), so that one looks twice. On the way home hearing-home.js takes every sheet off: uncover(sheet, seconds from now).
// createCloth(G, T) -> { list, load(level), update(dt), reset(), hang(o) for others (a lamp's bag), uncover(s, wait), stir(s), slip: metres pulled in all, asleep(room) }
// One mesh for all sheets, one for each of two pieces of furniture. The cloth is worked out in the vertex shader: a square sheet, laid flat, is drawn over a rounded body, hangs, folds where there is too much of it, and lies on the floor where it is too long.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, smooth, rng } from '../../core/noise.js';
import { outside } from '../../world/zones.js'; import { inView } from '../../world/props-batch.js'; import { freeStand } from '../sites/kit2.js'; import { reducedMotion } from '../../ui/dom.js';
import { chair, clock, wares } from './hearing-lamps.js'; import { bodyOf } from '../enemy-models.js'; import { PLAIN } from '../signs-say.js';
// Under a sheet it might as well be a chair, so the sights do not give it away
const veil = e => { if (e.veiled || !e.says) return; const own = e.veiled = e.says; e.says = q => e.sheet ? PLAIN : typeof own === 'function' ? own(q) : own; };
const V = new THREE.Vector3(), W = new THREE.Vector3(), N = new THREE.Vector3(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), ONE = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0), DOWN = new THREE.Vector3(0, -1, 0), TAU = Math.PI * 2, LINEN = new THREE.Color(.62, .60, .55);
export const MOST = 44, SINK = .12, PASS = .35, FAR = 150; const FURNITURE = 14;
// ---- the cloth ---- metres. B: radius of the body, height of its middle, of its back (+x), of its front. F: height of the floor under it (below -900: none), how far it has dropped, half the side of the sheet, how deep it breathes (below 0: how far it is gone).
// S: how far it has been pulled off (in half sheets, towards -x), how tightly it clings, how red it glows, dice
export const DRAPE = /* glsl */`
vec4 cB,cS,cF; float cFold,cHang; float cBr;
vec3 drape(vec2 P){
 float rho=length(P),th=atan(P.y,P.x+1e-5),sd=cS.w*6.283,tight=1.-cS.y; float br=1.+cBr;
 float back=smoothstep(-.30,.70,cos(th)),R=cB.x*br*(1.+(.05+.17*fract(cS.w*5.3))*cos(th*2.+sd*2.)*tight-.05*cS.y),Hr=mix(cB.w,cB.z,back)*br,c=min(.42*R,.6*Hr); float y,r,hang=0.;
 // folds: broad and round outwards, narrow and deep inwards, as cloth falls. Some run together on the way down
 float d0=max(0.,rho-cB.x*.8),run=smoothstep(.5,3.5,d0),w=th*8.+sd+.7*sin(th*3.+sd*5.)+.5*sin(rho*.55+sd*3.)*run,w2=th*15.-sd*2.+.9*sin(th*2.+sd)+.5*sin(rho*.9),a1=2.*sqrt(abs(cos(w*.5))+.004)-1.25,a2=2.*sqrt(abs(cos(w2*.5))+.01)-1.25,f=a1*(.55+.35*run)+a2*(.42-.24*run)+cos(th*4.+sd)*.22;
 if(rho<R-c*.4){float q=rho/(R-c*.4);y=mix(cB.y*br,Hr,q*q*(3.-2.*q)); y-=.10*R*sin(q*3.1416)*(.5+.5*cos(th*3.+sd))*tight; r=rho;}
 else{hang=rho-(R-c*.4);float a=min(hang/c,1.5708);r=R-c*.4+c*sin(a);y=Hr-c*(1.-cos(a))-max(0.,hang-c*1.5708);
  float d=max(0.,hang-c*.35),A=min(.26*R+.10*d,.24*d)*(.25+.75*tight);r+=A*f+.06*d*tight; r-=cS.y*.10*R*smoothstep(0.,1.5,d);}
 y-=cF.y; float fl=cF.x+.04,over=max(0.,fl+.35-y); if(over>0.){float k=smoothstep(0.,.8,over);y=mix(y,fl+(.10+.05*cB.x)*(.5+.5*f)*exp(-over*.10)+.05,k);float ov=max(0.,over-.3);r+=ov*.80/(1.+ov*.085);r+=.16*f*min(over,3.);}
 cFold=f*smoothstep(0.,1.6,hang)*(.3+.7*tight); cHang=hang; return vec3(cos(th)*r,y,sin(th)*r);}
// position.xy: a corner to corner place on the square sheet, -1..1
void clothAt(vec2 q,out vec3 p,out vec3 n){float L=cF.z;vec2 P=q*L-vec2(cS.x*L,0.);float e=.10*cB.x+.02;p=drape(P);float f0=cFold,h0=cHang;vec3 a=drape(P+vec2(e,0.))-p,b=drape(P+vec2(0.,e))-p;n=normalize(cross(b,a)+vec3(0.,1e-5,0.));cFold=f0;cHang=h0;}`;
// Linen: vF the place on the sheet (-1..1), vC fold, hang, glow, gone; dice in vDie
export const LINEN_GLSL = /* glsl */`
vec3 linen(inout Surface s,vec3 base,vec2 q,float fold,float hang,float die,float grain){
 float far=smoothstep(46.,14.,vDepth),sq=max(abs(q.x),abs(q.y)); vec2 m=q*grain; float wv=(sin(m.x*6.283*9.)*sin(m.y*6.283*9.))*.5*far*smoothstep(30.,6.,vDepth);
 float n1=vfbm(vec3(m*.55,die*31.)),cr=1.-abs(vnoise(vec3(m*vec2(1.7,.6),die*17.))*2.-1.),cr2=1.-abs(vnoise(vec3(m*vec2(.8,2.3)+4.,die*11.))*2.-1.); float crease=(smoothstep(.80,1.,cr)*.7+smoothstep(.84,1.,cr2)*.5)*(.35+.65*far);
 // folded for years: two straight creases each way that the iron left
 vec2 g=abs(fract(q*1.5+.5)-.5)/1.5; float iron=(smoothstep(.012,.0,g.x)+smoothstep(.012,.0,g.y))*.5*far;
 vec3 al=base*(.90+.16*n1+.03*wv); al*=mix(.40,1.05,smoothstep(-1.05,.45,fold)); al*=1.-.10*iron; al*=1.-.12*crease*(1.-n1);
 // the hem: a drawn thread, then a stripe of the house's own dye
 float hem=smoothstep(.955,.962,sq); al*=1.-.30*hem*smoothstep(.985,.975,sq); float st=smoothstep(.845,.850,sq)*smoothstep(.905,.900,sq)+smoothstep(.918,.922,sq)*smoothstep(.934,.930,sq); vec3 dye=die<.34?vec3(.14,.30,.72):die<.67?vec3(.74,.14,.12):vec3(.12,.46,.26); al=mix(al,dye*(.8+.4*n1),st*.92);
 s.rough=.86; s.sss=.55; vec3 bn=vec3(vnoise(vec3(m*3.1,die*7.)),vnoise(vec3(m*3.1+9.,die*7.)),vnoise(vec3(m*3.1+17.,die*7.)))-.5; s.normal=normalize(s.normal+bn*(.10+.30*crease)*far+vec3(iron*.12)); return al;}`;
function sheetGeo(na, nt) { // rings round the middle of a square, closer together where the body's edge is
  const p = [], n = [], u = [], ix = []; for (let j = 0; j <= nt; j++) { const t = Math.pow(j / nt, 1.12); for (let i = 0; i <= na; i++) { const a = i / na * TAU, c = Math.cos(a), s = Math.sin(a), sq = 1 / Math.max(Math.abs(c), Math.abs(s)), k = t * (1 + (sq - 1) * t); p.push(c * k, s * k, 0); n.push(0, 1, 0); u.push(i / na, t); } }
  for (let j = 0; j < nt; j++) for (let i = 0; i < na; i++) { const a = j * (na + 1) + i, b = a + na + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g;
}
export function createCloth(G, T) {
  const gfx = G.gfx, list = [], seen = () => G.save.progress.seen, still = () => reducedMotion.matches; let mesh = null, I = null, thin = null, J = null, goods = null, level = null, cur = 0, todo = null, rnd = Math.random, fired = false;
  const teach = (k, text, sub = '') => { const s = seen(); if (!s || G.demo || (s[k] || 0) >= 1) return; s[k] = 1; G.events.emit('toast', { text, sub, tone: 'info', time: 6 }); };
  const calm = () => G.save.settings.reducedFlash;
  function build() {
    const give = g => { const at = k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; return { B: at('aB'), S: at('aS'), F: at('aF') }; }, g = sheetGeo(64, 17), g2 = sheetGeo(32, 9); I = give(g); J = give(g2);
    const mat = gfx.gMaterial({ name: 'dust-sheet', side: THREE.DoubleSide, attributes: 'in vec4 aB,aS,aF;', varyings: 'vec4 vC; vec2 vF; float vDie; float vLow;', vertexHead: DRAPE,
      vertex: 'cB=aB;cS=aS;cF=aF;cBr=max(aF.w,0.)*sin(uTime*(.85+.4*aS.w)+aS.w*40.);clothAt(position.xy,pos,nrm);vC=vec4(cFold,cHang,aS.z,max(-aF.w,0.));vLow=pos.y-aF.x;vF=position.xy;vDie=aS.w;',
      head: LINEN_GLSL, surface: /* glsl */`if(vC.w>.001&&vnoise(vPos*1.4)*.7+vnoise(vPos*4.)*.3<vC.w*1.1)discard;
vec3 base=mix(vec3(.63,.60,.53),vec3(.55,.565,.56),fract(vDie*7.)); s.albedo=linen(s,base,vF,vC.x,vC.y,vDie,3.2); if(!gl_FrontFacing)s.albedo*=.55; s.albedo*=mix(.55,1.,smoothstep(.0,1.5,vLow+.35*vC.x));
float nv=sat(dot(s.normal,V)); if(vC.z>.003){float in1=smoothstep(.30,.75,vnoise(vPos*.9+vec3(0.,uTime*.5,0.))); s.albedo*=1.-.75*vC.z;s.emissive+=vec3(2.1,.14,.08)*vC.z*(.25+.75*nv*nv)*(.45+.75*in1);}` });
    [mesh, thin] = [g, g2].map(q => { const m = new THREE.InstancedMesh(q, mat, MOST); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; m.userData.keep = true; gfx.gScene.add(m); return m; });
    const wm = wares(gfx); goods = [chair(), clock()].map(geo => { const m = new THREE.InstancedMesh(geo, wm, FURNITURE); m.setColorAt(0, LINEN); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.count = 0; m.visible = false; m.userData.keep = true; gfx.gScene.add(m); return m; });
  }
  const roomAt = p => { let b = null, bd = 1e9; for (const z of level.zones || []) { if (z.between) continue; const d = outside(z, p.x, p.y, p.z); if (d < bd) { bd = d; b = z; } } return b; };
  // A sheet: at (on the floor, or where it hangs), yaw, R H back front of what is under it, L half its side, floor (below at, or null)
  function hang(o) { const s = { at: new THREE.Vector3(), yaw: 0, R: 1, H: 2, back: 2, front: 2, L: 4, floor: null, die: rnd(), breath: 0, slip: 0, pull: 0, cling: 0, clingT: 0, blush: 0, blushT: 0, off: -1, t: 0, drop: 0, wait: -1, gone: 0, grow: 1, e: null, ware: -1, size: 1, tint: null, room: null, stage: 0, turn: 0, hush: 0, told: false, ...o }; s.room ||= roomAt(s.at); list.push(s); return s; }
  // Off it comes: silently on the way home (with less motion it only fades), with a soft fall otherwise
  function drop(s, soft) { if (s.off >= 0) return; s.off = 0; s.pull0 = s.pull; s.soft = !!soft; s.e = null; s.breath = 0; if (!soft) G.audio.play('sheet-fall', { pos: s.at, gain: .8, rate: .9 + s.die * .25 }); }
  const uncover = (s, wait = 0) => { if (s.off < 0 && s.wait < 0) s.wait = wait; };
  const stir = s => { s.turn = 1; };
  // ---- bed ---- the place on the floor nearest to where the director put it. Those that cling to a wall or hang from the roof sleep where they are, under a sheet that hangs free
  const LOFT = new Set(['weaver']); // not the cantor: its sheet is a tent as wide as the great things of the rooms, and hung in front of them
  // How large somebody really is, measured on the body and once for a kind: low and high, how high it still is at its rim, and how wide a sheet has to be that falls outward a little
  const sizes = new Map();
  function sizeOf(e) {
    let z = sizes.get(e.type); if (z) return z; z = { lo: -1, hi: 1, rim: 1, wide: 1, real: false }; sizes.set(e.type, z); const p = e.type !== 'mote' && bodyOf(e.type)?.solid?.attributes.position; if (!p) return z; z.real = true; let R = 0; z.lo = 1e9; z.hi = -1e9; z.rim = -1e9; z.wide = 0;
    for (let i = 0; i < p.count; i++) { const y = p.getY(i); z.lo = Math.min(z.lo, y); z.hi = Math.max(z.hi, y); R = Math.max(R, Math.hypot(p.getX(i), p.getZ(i))); } for (let i = 0; i < p.count; i++) { const y = p.getY(i), q = Math.hypot(p.getX(i), p.getZ(i)); if (q > .6 * R) z.rim = Math.max(z.rim, y); z.wide = Math.max(z.wide, q - .12 * (z.hi - y)); } return z;
  }
  // what a sheet for it has to measure: R, H, rim, and how high the middle of the body lies
  const FIT = { R: 1, H: 1, rim: 1, lift: 1 };
  function fit(e) { const r = e.r, z = sizeOf(e), k = e.scale || 1; if (!z.real) { FIT.R = r * 1.22 + .25; FIT.H = r * (1.7 + .35 * e.seed); FIT.rim = r * 1.35; FIT.lift = r * 1.02; } else { FIT.R = clamp(z.wide * k, r * .95, r * 2.15) + .4; FIT.H = (z.hi - z.lo) * k + .25 + .28 * r; FIT.rim = Math.min(FIT.H, (z.rim - z.lo) * k + .25 + .28 * r); FIT.lift = Math.max(r * .9, -z.lo * k + .05); } return FIT; }
  function bed(e) {
    const r = e.r, F = fit(e), H = F.H, lift = F.lift, own = LOFT.has(e.type); let best = null, bs = 1e9; if (!own) for (let i = 0; i < 13; i++) {
      const a = i * 2.4 + e.seed * 6, d = i ? 3 + i * 1.6 : 0; V.set(e.pos.x + Math.cos(a) * d, e.pos.y, e.pos.z + Math.sin(a) * d); if (G.world.sd(V.x, V.y, V.z) < 1) continue; const h = G.world.raycast(V, DOWN, 70); if (h < 0) continue; W.set(V.x, V.y - h, V.z); G.world.normal(W, N); if (N.y < .72) continue;
      W.y += lift; if (G.world.sd(W.x, W.y, W.z) < r * .55 || G.world.sd(W.x, W.y - lift + H, W.z) < .6) continue; let bad = (1 - N.y) * 12 + d * .3; N.copy(W); A0.set(0, 0, 0); G.solid(N, r * 1.1, A0); if (N.distanceToSquared(W) > .05) bad += 40; for (const s of list) if (s.off < 0 && s !== e.sheet) { const q = Math.hypot(s.at.x - W.x, s.at.z - W.z), need = s.L * .72 + F.R * 1.7; if (q < need && Math.abs(s.at.y - W.y) < 12) bad += 12 + 22 * (1 - q / need); } for (const c of level.chimes) if (Math.hypot(c.pos[0] - W.x, c.pos[1] - W.y, c.pos[2] - W.z) < r + 7) bad += 30;
      if (bad < bs) { bs = bad; best = best || new THREE.Vector3(); best.copy(W); } }
    const on = best && bs < 60, p = on ? best : e.pos.clone(); return { p, floor: on ? -lift : null };
  }
  const A0 = new THREE.Vector3();
  // Nobody sleeps here in dozens in one room while the next stands empty: whoever finds the beds taken goes to another room, as long as nobody is looking
  const BEDS = { hub: 9, chime: 6, well: 2 }, slept = new Map(); let born = 0;
  function elsewhere(e) {
    if (LOFT.has(e.type) || e.bedHere) return; slept.clear(); for (const s of list) if (s.e && s.room) slept.set(s.room.id, (slept.get(s.room.id) || 0) + 1); const z = roomAt(e.pos), role = z && level.nodes[z.id]?.role; if (z && (slept.get(z.id) || 0) < (BEDS[role] ?? 0)) return; const early = G.time - born < 4; if (!early && G.world.sees(e.pos, 3)) return;
    let best = null, bk = 1; for (const n of level.nodeList) { const cap = BEDS[n.role] * (n.id === level.nodes.start.links[0]?.b || n.id === level.nodes.start.links[0]?.a ? .6 : 1); if (!cap || level.spec.still?.includes(n.id)) continue; const k = (slept.get(n.id) || 0) / cap; if (k >= bk) continue; if (!early && G.world.sees(V.set(n.pos[0], n.pos[1], n.pos[2]), n.r * .6)) continue; bk = k; best = n; } if (!best) return;
    let bx = null, far = -1; for (let i = 0; i < 7; i++) { const q = G.world.freeSpot(V.set(best.pos[0], best.pos[1], best.pos[2]), best.r * .74, 4, rnd); let d = 40; for (const s of list) if (s.e && s.room?.id === best.id) d = Math.min(d, Math.hypot(s.at.x - q.x, s.at.z - q.z)); if (d > far) { far = d; bx = q; } }
    e.pos.copy(bx); e.wp.copy(e.pos); e.come = 0; if (e.home) e.home = e.pos.clone(); e.vel?.set(0, 0, 0);
  }
  function tuck(e) { // the machine goes to bed; when nobody looks it is there at once, else it settles down
    const b = bed(e), r = e.r, up = e.seed, F = fit(e), real = sizes.get(e.type).real; const s = hang({ e, R: F.R, H: F.H, back: real ? F.rim * (1 + .18 * up) : r * (1.35 + 1.15 * up), front: real ? F.rim : r * (1.35 - .35 * up), yaw: e.seed * TAU, breath: .045 + .02 * up, room: roomAt(b.p) }); s.bed = b.p; s.low = b.floor; s.at.copy(b.p); if (s.low != null) s.at.y += s.low; s.L = s.R + Math.max(s.H, s.back) * .80 + .9 + Math.max(0, s.H - 5) * .14; if (s.low == null) { s.at.y -= F.lift; s.L = s.R + F.H * .95; } s.floorY = s.low == null ? -999 : 0;
    const d = e.pos.distanceTo(b.p), away = G.player.pos.distanceTo(e.pos), un = away > 95 || !G.world.sees?.(e.pos, 3) && !G.world.sees?.(b.p, 3); s.from = un || d < .5 ? null : e.pos.clone(); s.t = 0; s.grow = un ? 1 : 0; if (s.from) s.long = clamp(d / 5, .6, 5); s.q = e.quat.clone(); s.h = e.heading.clone(); e.sheet = s; veil(e); return s;
  }
  function wakes(s) { const e = s.e; if (!e) return; const at = s.at; drop(s); if (e.alive && !e.awake) { G.enemies.wake(e); e.t = -.25; } e.sheet = null; teach('cloth-woke', 'You woke it'); for (const o of list) if (o.e && o !== s && o.off < 0 && o.at.distanceToSquared(at) < 900) o.slip = Math.min(1, o.slip + PASS); }
  // ---- what is heard ----
  const deaf = () => [.7, 1, 1.2][clamp(Math.round(G.save.settings.difficulty ?? 1), 0, 2)];
  const heard = n => { if (n.kind === 'shot' && !fired) { fired = true; teach('cloth-shot', 'Sound has colour here', 'Fire, and you will see. So will they.'); } for (const s of list) { if (!s.e || s.off >= 0 || s.hush > 0) continue; const d = s.at.distanceTo(n.pos); if (d >= n.r) continue; s.slip += n.k * (1 - smooth(.35, 1, d / n.r)) * deaf(); } };
  G.events.on('chime-singing', ({ i }) => { if (!level || G.level !== level) return; const c = level.chimes[i], z = c && roomAt({ x: c.pos[0], y: c.pos[1], z: c.pos[2] }); if (z) for (const s of list) if (s.e && s.room === z) s.slip = Math.min(1, s.slip + .6); });
  // ---- covered furniture ---- set out one piece a frame, the nearest rooms first. Some rooms are full already: then there is less
  function furnish() {
    if (!todo?.length) return; const j = todo.pop(), z = j.z, tall = j.k % 2, size = (tall ? 1 : 1.12) * clamp(z.r / 30, .8, 1.35) * (.9 + rnd() * .3), r = (tall ? 1.15 : 1.75) * size, H = (tall ? 6.4 : 3.5) * size; if (!level.nodes[z.id]) return;
    const f = freeStand(G, level, z.id, r + .5, { lane: 8, tall: H + 1, not: list.map(s => ({ pos: s.at, r: s.R + 2 })), near: [z.r * .35, Math.max(z.rad[0], z.rad[2]) * .9] }); if (!f) return; 
    hang({ at: f.pos.clone(), yaw: f.yaw + Math.PI / 2, R: r, H: tall ? H : H * .52, back: tall ? H * .93 : H, front: tall ? H * .93 : H * .60, L: (tall ? r + H * .90 : r + H * .72) + .7 * size, floor: 0, floorY: 0, ware: tall, size, face: f.yaw, room: z, tint: new THREE.Color().setHSL([.98, .60, .12, .36, .78, .05][(z.i + j.k) % 6], .72, tall ? .16 : .34) });
  }
  let ringT = 0;
  const C = {
    list, hang, uncover, stir, drop, mesh: () => mesh, roomAt,
    asleep(z) { let n = 0; for (const s of list) if (s.e && s.off < 0 && (!z || s.room === z)) n++; return n; },
    load(l) { C.reset(); level = l; if (!mesh) build(); rnd = rng((l.seed ^ 0x5e27) >>> 0); cur = G.noise?.n ?? 0; fired = false; born = G.time; todo = []; const S = l.start.pos, Z = (l.zones || []).filter(z => !z.between && z.role !== 'warden' && l.nodes[z.id]).sort((a, b) => Math.hypot(b.pos[0] - S[0], b.pos[2] - S[2]) - Math.hypot(a.pos[0] - S[0], a.pos[2] - S[2])); for (const z of Z) for (let k = 0; k < (z.role === 'chime' ? 2 : 3); k++) todo.push({ z, k }); },
    update(dt) {
      if (!level || !(dt > 0)) return; furnish(); const E = G.enemies; E.rouse = 0; cur = G.noise ? G.noise.read(cur, heard) : 0;
      // beds for whoever has none. One that is still on its way to its room goes on, under its breath
      let beds = 5; for (const e of E.list) {
        if (!e.alive || e.awake || e.friend || e.fixed || e.ghost || e.type === 'hush') continue; const s = e.sheet; if (s) { if (s.off >= 0 || s.e !== e) e.sheet = null; continue; } e.aware = Math.min(e.aware, .05); if (G.time < e.come && e.pos.distanceToSquared(e.wp) > 60) continue; e.come = 0; if (beds-- <= 0) break; elsewhere(e); tuck(e);
      }
      for (let i = list.length - 1; i >= 0; i--) {
        const s = list[i], e = s.e; s.t += dt; if (s.hush > 0) s.hush -= dt; if (s.grow < 1) s.grow = Math.min(1, s.grow + dt / 1.6); s.turn = Math.max(0, s.turn - dt / 1.3);
        if (e) {
          if (!e.alive) { drop(s); e.sheet = null; } else if (e.awake) wakes(s); else {
            // held where it lies: whatever pulls at it, a sleeper stays in bed
            const k = s.from ? smooth(0, 1, clamp(s.t / s.long)) : 1; if (s.from) e.pos.lerpVectors(s.from, s.bed, k); else e.pos.copy(s.bed); if (k >= 1) s.from = null; e.vel.set(0, 0, 0); e.heading.copy(s.h); e.quat.copy(s.q); e.aware = Math.min(e.aware, .05); e.come = 0; e.wp.copy(e.pos).addScaledVector(s.h, 9); e.wpT = 99; e.home.copy(s.bed);
            s.slip = Math.max(0, s.slip - SINK * dt); const st = s.slip >= .6 ? 2 : s.slip >= .3 ? 1 : 0; if (st > s.stage) { if (st === 2) { stir(s); G.audio.play('sheet-stir', { pos: s.at, gain: .9, rate: .9 + s.die * .2 }); } else G.audio.play('sheet-take', { pos: s.at, gain: .22, rate: 1.15 }); teach('cloth-slip', 'Something turned over', 'Be quiet for a moment and it sleeps on.'); } s.stage = st; if (s.slip >= 1) wakes(s);
          }
        }
        // a ring that passes shows what is under the cloth: it clings, and where somebody breathes a red goes through it
        if (s.off < 0 && G.hear) { const o = G.hear.reach(s.at, s.R); if (o && o.tag !== 'home') { s.clingT = 1; if (s.e) s.blushT = 1.5; } }
        s.clingT = Math.max(0, s.clingT - dt); s.blushT = Math.max(0, s.blushT - dt); s.cling = damp(s.cling, s.clingT > 0 ? .85 : s.turn > 0 ? .5 : 0, s.clingT > 0 ? 9 : 2.5, dt); s.blush = damp(s.blush, s.blushT > 0 ? (calm() ? .45 : 1) : s.slip > .3 ? .25 : 0, 5, dt);
        if (s.wait >= 0 && (s.wait -= dt) < 0) { s.wait = -1; drop(s, true); }
        if (s.off < 0) s.pull = damp(s.pull, .22 * s.slip + .30 * smooth(.28, .62, s.slip), 5, dt); else { // slides away over the front, slowly at first, and what is left of its weight lets it fall
          s.off += dt; if (s.soft && still()) { s.gone = Math.min(1, s.gone + dt / 1.6); } else { const T1 = s.soft ? 3.2 : 1.25, k = clamp(s.off / T1); s.pull = s.pull0 + (s.end ?? 2.05) * (s.soft ? k * k * (3 - 2 * k) : k * k * (1.6 - .6 * k)); s.drop = s.floorY < -900 ? Math.max(0, s.off - .5) ** 2 * 5 : s.H * smooth(.55, 1.05, k); if (s.floorY < -900 && s.drop > 40) s.gone = 1; } }
        if (s.gone >= 1 || s.off > 14 && s.ware < 0 && !s.keep && (s.gone += dt / 2) >= 1) { if (s.ware < 0 && !s.stay) list.splice(i, 1); }
      }
    },
    reset() { for (const s of list) if (s.e) s.e.sheet = null; list.length = 0; todo = null; if (level && G.enemies) G.enemies.rouse = null; level = null; if (mesh) { for (const m of [mesh, thin]) { m.count = 0; m.visible = false; } for (const m of goods) { m.count = 0; m.visible = false; } } }
  };
  const near = [], none = () => { mesh.count = thin.count = 0; mesh.visible = thin.visible = false; for (const m of goods) { m.count = 0; m.visible = false; } };
  gfx.preRender.push(() => {
    if (!mesh) return; if (!level || G.level !== level) { none(); return; }
    const E = gfx.camera.position, max = gfx.quality === 'low' ? 24 : MOST, far = gfx.quality === 'low' ? 110 : FAR; near.length = 0; for (const s of list) { s.d = s.at.distanceTo(E); V.copy(s.at); V.y += s.H * .5; if (s.d > far + s.H * 4 || !inView(V, s.R + s.H + 1 + (s.off >= 0 ? s.L : 0))) continue; let i = near.length; while (i > 0 && near[i - 1].d > s.d) i--; near.splice(i, 0, s); } const FINE = gfx.quality === 'low' ? 5 : 11; let n = 0, k = 0, c0 = 0, c1 = 0;
    for (const s of near) {
      if (s.ware >= 0 && s.off >= .2) { const m = goods[s.ware], c = s.ware ? c1 : c0; if (c < FURNITURE) { Q.setFromAxisAngle(UP, s.face); M.compose(s.at, Q, W.setScalar(s.size)); m.setMatrixAt(c, M); m.setColorAt(c, s.tint); if (s.ware) c1++; else c0++; } }
      if (n + k >= max || s.gone >= 1) continue; const fine = n < FINE && s.d < 60, me = fine ? mesh : thin, A = fine ? I : J, i = fine ? n++ : k++; const g = s.grow, wob = s.turn > 0 ? Math.sin(s.turn * 9) * s.turn * .22 : 0; Q.setFromAxisAngle(UP, s.yaw + wob); M.compose(s.at, Q, ONE); me.setMatrixAt(i, M); const lift = 1 + (s.turn > 0 ? .10 * Math.sin(s.turn * Math.PI) : 0);
      A.B.setXYZW(i, s.R * (.6 + .4 * g) * lift, s.H * lift, s.back * lift, s.front * (2 - lift)); A.S.setXYZW(i, s.pull, s.cling, s.blush, s.die); A.F.setXYZW(i, s.floorY ?? 0, s.drop, s.L * (.35 + .65 * g), s.gone > 0 ? -s.gone : s.breath);
    }
    mesh.count = n; mesh.visible = n > 0; if (n) mesh.instanceMatrix.needsUpdate = I.B.needsUpdate = I.S.needsUpdate = I.F.needsUpdate = true; thin.count = k; thin.visible = k > 0; if (k) thin.instanceMatrix.needsUpdate = J.B.needsUpdate = J.S.needsUpdate = J.F.needsUpdate = true; goods.forEach((m, i) => { const c = i ? c1 : c0; m.count = c; m.visible = c > 0; if (c) m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; });
  });
  return C;
}

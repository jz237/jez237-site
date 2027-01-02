// Scattered chime: panes of coloured glass hang about the room and mean nothing. From one place in it they are a picture. Fly until they fall into place and look for a moment, and what was a picture becomes a thing.
// Every pane is cut so that it fits exactly when it is seen from that place, however far off it hangs and however it is turned: its corners lie on the lines from the eye to the finished picture.
// level.chimes[i].opts?.figures says how many pictures (hollow I: 1). It never asks for a shot, and nothing has to be outlasted.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, lerp, smooth } from '../../core/noise.js';
import { inView } from '../../world/props-batch.js';
import { siteKit, GOLD, WHITE, UP } from './kit.js';
import { threads } from './constellation.js';
import { empty } from './kit2.js';
import { picture, PANES } from './align-figures.js';
import { createChime } from './chime.js'; import { none, SHUT, STAY } from './say.js';
const PICTURE = none('Find where they fit');
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = v3(), W = v3(), A = v3(), FW = v3(), TO = v3(), Q = new THREE.Quaternion(), C = new THREE.Color(), COLD = new THREE.Color(.34, .52, .82), { sin, cos, PI, min, max, abs } = Math;
const SPAN = .34, HOLD = .8, THICK = .16; // half the height of a picture at one metre from the eye, seconds to look, how thick the glass is

// uS each pane: how far from the eye, how it is turned (2), when its turn comes | uE the eye, SPAN | uQ how loose they hang, how far they have come out, how far they have come together, how warm
// uM the finished thing: its middle, half its height | uW how round it is, how far its wings are up, a flash, how far it has burst
const glassMaterial = gfx => gfx.gMaterial({
  name: 'site-pane', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, attributes: 'in vec4 aP;in vec2 aM;', varyings: 'vec4 vE;float vHot;', uniformsGLSL: `uniform vec4 uS[${PANES}];uniform vec3 uL[${PANES}];uniform vec4 uE,uQ,uM,uW;uniform vec3 uR,uU,uF,uH,uX,uY,uZ;uniform float uWing;`,
  uniforms: { uS: Array.from({ length: PANES }, () => new THREE.Vector4()), uL: Array.from({ length: PANES }, () => v3()), uE: new THREE.Vector4(), uQ: new THREE.Vector4(), uM: new THREE.Vector4(), uW: new THREE.Vector4(), uR: v3(), uU: v3(), uF: v3(), uH: v3(), uX: v3(), uY: v3(), uZ: v3(), uWing: 0 },
  vertexHead: /* glsl */`vec3 stand(vec2 q,float z,float sd){float x=q.x;if(uWing>.5){float a=uW.y*(.55+.55*abs(x));z=abs(x)*sin(a)+.10*sd*uW.x*exp(-x*x*14.);x*=cos(a);}else z*=uW.x*sd;return uM.xyz+(uX*x+uY*q.y+uZ*z)*uM.w;}`,
  vertex: /* glsl */`
int id=int(aP.x+.5);vec4 S=uS[id];float back=aP.y,sd=gl_InstanceID==1?-1.:1.,jn=smoothstep(S.w*.55,S.w*.55+.45,uQ.z);
vec3 dc=vec3(aM*uE.w,1.),d=vec3(position.xy*uE.w,1.),n=normalize(dc)+(S.y+.30*sin(uTime*.47+S.w*37.))*normalize(vec3(1.,0.,-dc.x))+(S.z+.30*cos(uTime*.39+S.w*51.))*normalize(vec3(0.,1.,-dc.y));
float t=S.x*dot(dc,n)/max(dot(d,n),.2)+back*${THICK.toFixed(2)};t=clamp(t,S.x*.8,S.x*1.3);vec3 pc=uE.xyz+(uR*dc.x+uU*dc.y+uF)*S.x,pa=uE.xyz+(uR*d.x+uU*d.y+uF)*t;
{vec3 ax=normalize(vec3(sin(S.w*91.),cos(S.w*57.),sin(S.w*33.+1.)));float an=uQ.x*(2.+S.w*3.+uTime*(.12+.25*S.w));vec3 q=pa-pc;pa=pc+q*cos(an)+cross(ax,q)*sin(an)+ax*dot(ax,q)*(1.-cos(an));}
float out1=smoothstep(S.w*.5,S.w*.5+.5,uQ.y);vec3 sway=vec3(sin(uTime*.41+S.w*40.),sin(uTime*.33+S.w*63.)*1.2,cos(uTime*.37+S.w*29.))*1.2*uQ.x+uL[id]*uQ.x;pa=mix(uH+(pa-pc)*.15+vec3(0.,6.*sin(out1*PI),0.),pa+sway,out1);
vec3 pb=stand(position.xy,aP.z,sd)-uZ*(back*${THICK.toFixed(2)}*sd*min(1.,uM.w*.4)*(1.-.75*uW.x)),ce=stand(aM,aP.w,sd);float bu=uW.w;vec3 away=normalize(uX*aM.x+uY*(aM.y*.7+.25)+uZ*(aP.w*uW.x*sd+.001));pb=ce+(pb-ce)*(1.-bu*bu)+away*bu*(9.+9.*S.w)*(2.-bu)-vec3(0.,7.*bu*bu,0.);
pos=sd<0.?(uQ.z<1.||uW.x<.02?uM.xyz:pb):mix(pa,pb,jn);vE=vec4(aP.z<.03&&uWing<.5?max(position.z,.64*uW.x):position.z,position.xy,aP.x);vHot=exp(-pow((uQ.z-S.w*.55-.42)*9.,2.))*step(.001,uQ.z)+uW.z;`,
  surface: /* glsl */`
vec3 N=normalize(cross(dFdx(vPos),dFdy(vPos)));if(dot(N,V)<0.)N=-N;float lead=1.-smoothstep(.50,.74,vE.x),nv=sat(dot(N,V)),warm=uQ.w,far=smoothstep(60.,20.,vDepth);
vec2 q=vE.yz,gd=vec2(cos(vE.w*2.4),sin(vE.w*2.4));float sw=vfbm(vec3(q*vec2(9.,20.)*mat2(gd.x,gd.y,-gd.y,gd.x)+vE.w*3.7,vE.w)),bub=smoothstep(.80,.92,vnoise(vec3(q*70.,vE.w*5.)))*far,wv=.5+.5*sin(dot(q,gd)*17.+sw*5.+vE.w*2.);
vec3 rf=reflect(-V,N);float gl=pow(.5+.5*sin(rf.y*7.+rf.x*5.+sw*1.4),14.)*(1.-lead);
vec3 col=vCol,grey=vec3(.42,.66,1.)*(.35+.55*dot(vCol,vec3(.35,.5,.15)));vec3 g=mix(grey,col,warm);
s.normal=normalize(N+(vec3(sw,vnoise(vec3(q*13.,vE.w)),wv)-.5)*.16*(1.-lead));s.albedo=mix(g*.45+.01,mix(vec3(.10,.10,.12),vec3(.40,.21,.07),warm),lead);s.metal=lead*.9;s.rough=mix(.06,.30,lead);s.sss=.7*(1.-lead);
float core=smoothstep(.70,1.,vE.x),in1=.06+2.2*sw*sw*(.35+.9*wv)+.8*bub;s.emissive=(g*g*in1*mix(2.6,2.4,warm)+g*(.06+.34*core*wv)+mix(g,vec3(1.),.3)*pow(1.-nv,3.)*.35+mix(g,vec3(1.),.45)*gl*.8)*(1.-lead);s.emissive+=mix(g,vec3(1.,.86,.6),.6)*vHot*(1.6+2.6*lead);`
});
const spare = [];
function takeGlass(G) { const m = spare.pop() || (() => { const q = new THREE.Mesh(picture('bell').geo, glassMaterial(G.gfx)); q.frustumCulled = false; q.matrixAutoUpdate = false; return q; })(); m.visible = true; m.geometry = picture('bell').geo; G.gfx.gScene.add(m); return m; }
function giveGlass(G, m) { if (!m.parent) return; G.gfx.gScene.remove(m); spare.push(m); }

export function createAlign(G, D, c, i, { level, rnd, threat }) {
  const K = siteKit(G), R = threads(G), P = G.player, world = G.world, Lq = level.liquid && c.pos.y > level.liquid.y ? level.liquid : null /* a chime that stands under water has its trouble there */, ease = clamp(G.save.settings.difficulty ?? 1, 0, 2), many = clamp(level.chimes[i]?.opts?.figures ?? 3, 1, 3), only = many === 1, names = [['bell'], ['lantern', 'bell'], ['lantern', 'bird', 'bell']][many - 1]; K.warm(); R.warm();
  // ---- the places: one for each picture. A clear cone of air to hang the panes in, that the chime itself does not stand in
  const spots = [], good = (p, r) => world.air(p.x, p.y, p.z) > r && (!Lq || p.y > Lq.y + 4);
  function find(pic) {
    let best = null, bs = 0; const e = v3(), f = v3(), r = v3(), u = v3(), reach = clamp(c.r * .95, 13, 34), least = clamp(c.r * .68, 8.6, 13);
    for (let k = 0; k < 1500 && !(k > 260 && best); k++) {
      const loose = k > 600, tight = k > 1000, a = rnd() * 2 * PI, q = Math.sqrt(rnd()) * reach; e.set(c.pos.x + cos(a) * q, c.pos.y + (rnd() - .5) * clamp(c.r, 14, 26), c.pos.z + sin(a) * q); if (!good(e, loose ? 3.2 : 4.4) || e.distanceTo(c.pos) < least || !K.free(e, 2.4) || !world.clear(c.pos, e, loose ? .6 : 1.9, true)) continue; if (!loose && spots.some(s => s.E.distanceTo(e) < 15)) continue;
      const b = rnd() * 2 * PI; f.set(cos(b), (rnd() - .5) * .5, sin(b)).normalize(); W.subVectors(c.pos, e); const L = W.length(), cs = W.dot(f) / L; if (cs > cos(Math.atan(SPAN * 1.1 * max(1, pic.half)) + Math.asin(min(.95, (tight ? 4 : 8.5) / L)))) continue; r.crossVectors(f, UP).normalize(); u.crossVectors(r, f);
      let free = 40; for (let j = 0; j < 9 && free > 17; j++) { const x = (j % 3 - 1) * SPAN * pic.half, y = (Math.floor(j / 3) - 1) * SPAN; V.copy(f).addScaledVector(r, x).addScaledVector(u, y).normalize(); const h = world.raycast(e, V, 38, .7, true); free = min(free, (h < 0 ? 38 : h) - 1.8); } if (free < (tight ? 8.5 : loose ? 13 : 18)) continue;
      const score = min(free, 32) + min(6, world.sd(e.x, e.y, e.z)) + (cs > .45 ? 5 : 0) + rnd() * 3; if (score > bs) { bs = score; best = { E: e.clone(), F: f.clone(), R: r.clone(), U: u.clone(), far: free }; }
    }
    if (!best) return null; const { E, F, R: r0, U: u0, far } = best, near = min(7.5, far * .36), n = pic.n, order = Array.from({ length: n }, (_, k) => k); for (let k = n - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
    // near ones and far ones side by side, or it would look like something from everywhere
    best.S = pic.mid.map(([x, y, w], k) => { let d = lerp(near, far, ((order[k] + rnd()) / n) ** .8); V.copy(F).addScaledVector(r0, x * SPAN).addScaledVector(u0, y * SPAN).normalize(); const long = Math.hypot(1, x * SPAN, y * SPAN), h = world.raycast(E, V, 38, .5, true); d = min(d, (h < 0 ? 38 : h) / long - 1.2 - w * SPAN * 8); return new THREE.Vector4(max(5, d), (rnd() - .5) * 2.4, (rnd() - .5) * 2.4, rnd()); });
    best.L = best.S.map((q, k) => { const p = centre(best, pic, k, v3()), o = v3(); for (let j = 0; j < 12; j++) { const a = rnd() * 2 * PI, h = rnd() * 2 - 1, g = Math.sqrt(1 - h * h), w = min(9 - j * .5, max(0, world.air(p.x, p.y, p.z) + 3)); o.set(cos(a) * g, h * .8, sin(a) * g).multiplyScalar(w); if (world.air(p.x + o.x, p.y + o.y, p.z + o.z) > 1.4 || j > 10 && !o.multiplyScalar(.1).isVector3) break; } return o; });
    best.mid = v3(); for (let k = 0; k < n; k++) best.mid.add(centre(best, pic, k, V)); best.mid.divideScalar(n); best.D = clamp(far * .55, 6, 15); best.M = E.clone().addScaledVector(F, best.D); return best;
  }
  const centre = (s, pic, k, o) => { const [x, y] = pic.mid[k]; return o.copy(s.F).addScaledVector(s.R, x * SPAN).addScaledVector(s.U, y * SPAN).multiplyScalar(s.S[k].x).add(s.E); };
  for (const id of names) { const s = find(picture(id)); if (!s) break; s.pic = picture(id); spots.push(s); }
  if (!spots.length) { c.kind = 'chime'; return createChime(G, D, c, i); } if (spots.length < names.length) spots[spots.length - 1].pic.id !== 'bell' && spots.forEach((s, k) => { if (k === spots.length - 1) { s.short = true; } });
  const N = spots.length, mesh = takeGlass(G), U = Object.fromEntries(Object.entries(mesh.material.uniforms).map(([k, u]) => [k, u.value])), set = (k, v) => { mesh.material.uniforms[k].value = v; };
  const hues = spots.map(s => s.pic.hue.map(h => new THREE.Color(...h).lerp(WHITE, .12)));
  let k = 0, s = spots[0], state = 'loose', t = 0, hold = 0, near = 0, wt = 0, helpT = 0, born = 0, told = 0, hum = null, tick = 0, gone = false, show = 0, warm = 0, flash = 0, come = 0, turnQ = 0, spinA = 0, called = false, dimmed = false, here = false, landed = false, sat = 0, loose = 1;
  const M = v3(), X = v3(), Yy = v3(), Z = v3(), eye = s.E.clone(), from = v3(), G0 = v3(), S0 = v3(0, 1.5, 0).add(c.pos), kk = G.weapons.kit; empty(G, i, true);
  const dusk = q => { if ((q || dimmed) && G.powers.dawnState === 'idle') { dimmed = q > 0; G.gfx.post.exposure = 1 - q; } };
  function lay() { s = spots[k]; s.base ||= { E: s.E.clone(), F: s.F.clone(), R: s.R.clone(), U: s.U.clone(), x: s.S.map(q => q.x) }; come = 0; mesh.geometry = s.pic.geo; mesh.geometry.instanceCount = 1; set('uWing', s.pic.wings ? 1 : 0); s.S.forEach((q, j) => { U.uS[j].copy(q); U.uL[j].copy(s.L[j]); }); U.uR.copy(s.R); U.uU.copy(s.U); U.uF.copy(s.F); U.uH.copy(S0); eye.copy(s.E); state = 'loose'; helpT = !k ? 0 : helpT > 55 ? Math.max(52, late + 12) : 24; /* after the first picture one knows how it goes, so the help comes sooner; soonest for whoever needed it before */ t = hold = near = wt = warm = born = flash = 0; tick = 0; U.uQ.set(1, 0, 0, 0); U.uW.set(0, 0, 0, 0); X.copy(s.R); Yy.copy(s.U); Z.copy(s.F).negate(); M.copy(s.M); U.uM.set(M.x, M.y, M.z, s.D * SPAN); }
  lay();
  // Whoever has looked for long need not find the place: the place comes. From `late` on it walks through the room towards the ship and turns the picture to where the pilot looks, until it stands before anybody, also before one who hovers and never moves
  const late = (only ? 38 : 60) - (ease ? 0 : 12), CU = v3();
  function approach(dt, e) {
    const was = come; come = G.demo && helpT < 150 ? 0 : smooth(late, late + 46, helpT); if (come <= 0 && was <= 0) return; const b = s.base, r = 1 - Math.exp(-dt * (2.5 + 4 * come)); s.E.lerp(V.lerpVectors(b.E, e, come), r);
    CU.set(0, 1, 0).applyQuaternion(G.gfx.camera.quaternion); V.copy(b.F).lerp(FW, come); if (V.lengthSq() < .02) V.copy(b.R); s.F.lerp(V.normalize(), r); if (s.F.lengthSq() < .02) s.F.copy(b.R); s.F.normalize(); W.copy(b.U).lerp(CU, come); s.R.crossVectors(s.F, W); if (s.R.lengthSq() < .01) s.R.crossVectors(s.F, b.R); s.R.normalize(); s.U.crossVectors(s.R, s.F); U.uR.copy(s.R); U.uU.copy(s.U); U.uF.copy(s.F);
    // the panes keep out of the rock on the way, three of them are looked at in every frame
    const pic = s.pic; for (let q = 0; q < 3; q++) { const j = turnQ = (turnQ + 1) % pic.n, [x, y, w] = pic.mid[j], long = Math.hypot(1, x * SPAN, y * SPAN); V.copy(s.F).addScaledVector(s.R, x * SPAN).addScaledVector(s.U, y * SPAN).normalize(); const h = world.raycast(s.E, V, 38, .5, true); s.S[j].x = lerp(s.S[j].x, max(4, min(b.x[j], (h < 0 ? 38 : h) / long - 1.2 - w * SPAN * 8)), .35); U.uS[j].x = s.S[j].x; if (!q) s.mid.lerp(centre(s, pic, j, V), 2 / pic.n); }
  }
  // The camera is where the eye is: behind the ship in the chase view
  const cam = () => G.gfx.camera.position, dusty = () => G.demo ? 0 : smooth(only ? 20 : 40, only ? 24 : 46, helpT + (ease ? 0 : 12)), helping = () => G.demo || dusty() > 0, place = o => o.copy(P.pos).sub(cam()).add(s.E);
  function whole() { state = 'whole'; t = 0; hold = 1; if (come > 0) { const h = world.raycast(eye, s.F, s.D + 3, .6, true); if (h > 0) s.D = clamp(h - 2, 4, s.D); } s.M.copy(eye).addScaledVector(s.F, s.D); M.copy(s.M); G.audio.play('align-whole', { gain: 1, rate: [1, 1.06, .94][k % 3] }); hum?.stop(.5); hum = null; D.addScore(700, s.M, 'Seen whole'); P.refuel(20); site.progress = (k + 1) / N; }
  function made() { flash = 1; kk.spark(kk.GLOW.star, M, WHITE, s.D * .7, .5, 1.1); G.gfx.wave(M, C.copy(GOLD), { speed: 38, life: 2.2, strength: .9 }); G.gfx.shock(M, 20, .035 * kk.calm(), .6); G.audio.play('chime-hit', { pos: M, gain: .7, rate: .8 }); K.say(...({ bell: ['A bell', only || k === N - 1 ? 'It was in pieces, and nothing was missing.' : 'It is on its way.'], lantern: ['A lantern', 'Someone hung it here for you.'], bird: ['A swallow', 'It knows the way home.'] })[s.pic.id], 'good', 3.2); }
  // What to do now, in one line. Each has an edge to come in by and another, further out, to go by, and none is shorter than anybody can read
  let line = '', lineT = 9, isPlace = false, isStill = 0, isWarm = false, isComing = false, isDust = false;
  const want = () => state === 'whole' ? 'Watch it come home' : isStill > 0 ? 'Hold still' : isPlace ? 'This is the place. Turn to the pieces and look' : isComing ? 'The place comes to you. Look at the pieces' : isDust ? 'Follow the thread of golden dust' : isWarm ? 'Warmer. The pieces are drawing together' : `Find the place where the pieces fit${N > 1 ? `, ${k + 1} of ${N}` : ''}`;
  function read(dt) { isPlace = near > (isPlace ? .86 : .93); isStill = state === 'whole' ? 0 : hold > .02 ? .5 : isStill - dt; isWarm = near > (isWarm ? .48 : .55); isComing = come > (isComing ? .2 : .3); isDust = dusty() > (isDust ? .3 : .5); lineT += dt; const w = want(); if (w !== line && lineT >= .8) { line = w; lineT = 0; } }
  const site = {
    kind: 'align', busy: false, progress: 0, spots,
    goal() { return state === 'whole' ? c.pos : helping() ? place(G0) : s.mid; },
    text() { return line || want(); },
    shot: () => c.state !== 'asleep' ? STAY : state === 'whole' ? SHUT : PICTURE, lead: () => state === 'whole' ? null : s.mid, instead: () => c.state === 'asleep' && state !== 'whole' && helping() ? place(G0) : null,
    hit() { if (!(told & 2) && state !== 'whole') { told |= 2; K.say('It lies about in pieces', 'No shot will mend it. From one place in the room the pieces make a picture.', 'info', 5); } return 'nothing'; },
    update(dt) {
      t += dt; const e = cam(), d = e.distanceTo(s.E), dm = min(d, P.pos.distanceTo(c.pos)), touch = G.input.touch?.active, mild = G.demo ? 1 : smooth(45, 90, helpT) /* who has looked for long is met half-way */, reach = (touch ? 5 : 3.5) + 2 * mild, calm = kk.calm(); show = damp(show, dm < 150 ? 1 : 0, 2, dt); flash = damp(flash, 0, 2.4, dt);
      const seen = show > .01 && e.distanceTo(state === 'whole' ? M : s.mid) < 170; mesh.visible = seen && (state === 'whole' ? inView(M, 16) : inView(s.mid, 34) || inView(S0, 20)); if (dt <= 0) { if (seen) draw(0, calm); return; } read(dt);
      if (state === 'loose') {
        if (dm < c.r + 14 && P.alive) { helpT += dt; if (!here) { here = true; S.busy = true; } if (!(told & 1) && t > .6) { told |= 1; K.say('This chime is in pieces', 'From one place in the room they make a picture. Fly about until you see it.', 'info', 6.5); } } else if (dm > c.r + 40) S.busy = here = false;
        born = min(1, born + dt / (k ? 1.7 : .01)); near = born < 1 ? 0 : 1 - smooth(reach * .8, 27, d); loose = max(smooth(reach * .9, 17, d), 1 - born); G.gfx.camera.getWorldDirection(FW); approach(dt, e); TO.copy(s.F); const ang = Math.acos(clamp(FW.dot(TO), -1, 1)), on = P.alive && born >= 1 && d < reach && (ang < (touch ? .36 : .25) + .35 * mild || G.demo);
        // the last step it takes by itself: the whole arrangement leans over to where the eye really is
        wt = damp(wt, born >= 1 ? 1 - smooth(reach * .5, reach * 1.7, d) : 0, 5, dt); if (on && hold <= 0) G.audio.play('beam-lock', { gain: .5, rate: 1.2 }); hold = clamp(hold + (on ? dt / HOLD : -dt * .9)); eye.lerpVectors(s.E, e, max(wt, smooth(0, .5, hold))); warm = damp(warm, (1 - smooth(reach, 13, d)) * .82 * born + .18 * hold + .05, 5, dt); dusk(P.alive ? (kk.calm() < 1 ? .10 : .22) * (1 - smooth(reach, 11, d)) * born : 0);
        const step = Math.floor(near * 5.01); if (step > tick) G.audio.play('echo-right', { pos: s.mid, gain: .45, rate: 2 ** ([0, 0, 3, 5, 7, 12][step] / 12) }); tick = step;
        if (dm < 95 && born >= 1) { hum ||= G.audio.loop('align-hum', { pos: s.mid, gain: .01 }); hum?.set({ pos: s.mid, gain: .28 + .62 * near, rate: .72 + .5 * near + .12 * hold }); } else if (hum) { hum.stop(.5); hum = null; }
        U.uQ.set(loose * (1 - hold), born, 0, warm); if (hold >= 1) whole();
      } else fly(dt);
      if (gone || c.state !== 'asleep') return; /* the bell has rung in this very frame: the chime sings now */ c.charge = clamp((k + (state === 'whole' && landed ? 1 : 0)) / N * .9); G.props.setChime?.(i, { charge: c.charge, state: 'asleep' }); draw(dt, calm);
    },
    retry() { dusk(0); hold = 0; wt = 0; },
    bot() { if (state === 'whole') return { goal: P.pos, only: false, peace: !K.foe(40) }; const foe = K.foe(38); if (foe) return { goal: s.mid, peace: false }; const z = V.subVectors(P.pos, s.E).dot(s.F), off = V.addScaledVector(s.F, -z).length(); BOT.copy(s.E).addScaledVector(s.F, z > -2 && off < 2.6 || z > -9 && z < 0 && off < 4 ? .8 : -7); if (world.air(BOT.x, BOT.y, BOT.z) < 2.6 || !world.clear(BOT, s.E, 1.4, true)) BOT.copy(s.E); return { goal: BOT, peace: true, only: true }; },
    debug: { get s() { return s; }, get state() { return state; }, get near() { return near; }, get hold() { return hold; }, get t() { return t; }, get k() { return k; }, set help(v) { helpT = v; }, mesh, U },
    dispose() { if (gone) return; gone = true; dusk(0); hum?.stop(.2); hum = null; K.drop(site); R.clear(); giveGlass(G, mesh); empty(G, i, false); }
  }, S = site, BOT = v3();
  // Whole: seam by seam it closes, it swells into a thing with a back, turns once so that you may see it, and goes to the chime
  function fly(dt) {
    const pic = s.pic, last = k === N - 1, bell = pic.id === 'bell', size = s.D * SPAN, T0 = .95, T1 = bell ? 2.9 : 2.7, T2 = T1 + 1.35, was = t - dt; U.uQ.set(0, 1, min(1, t / T0), 1); if (P.alive) dusk((kk.calm() < 1 ? .12 : .26) * smooth(0, .4, t) * (1 - smooth(T1, T2, t)));
    if (was < T0 && t >= T0) { made(); mesh.geometry.instanceCount = 2; } const round = smooth(T0, T0 + .55, t), go = smooth(T1, T2, t), ends = last ? 9.6 : size * .10; U.uW.x = round; U.uW.z = flash * .9 * kk.calm();
    if (was < T1 && t >= T1) { G.audio.play('chime-hit', { pos: M, gain: .8, rate: 1.25 }); from.copy(M); }
    const far = V.subVectors(S0, s.M); A.copy(s.M).addScaledVector(far, go); A.y += sin(go * PI) * (last ? 9 : 5); if (last) A.y += (1 - smooth(T2 - .1, T2 + .5, t)) * go * 6; M.copy(A);
    let turn = smooth(T0 + .25, T1 - .1, t) * 2 * PI, sway = 0; if (bell) sway = sin((t - T0) * 5.2) * .42 * Math.exp(-max(0, t - T0) * .55) * round; else if (pic.wings) { turn = 0; U.uW.y = round * (.35 + .75 * sin((t - T0) * 9)); }
    X.copy(s.R).multiplyScalar(cos(turn)).addScaledVector(s.F, sin(turn)); Yy.copy(s.U); if (pic.wings) { /* it turns its head to the chime and is off */ const h = smooth(T0 + .5, T1 + .3, t); W.copy(far).normalize(); W.y += .25 * (1 - go); W.normalize(); Yy.lerp(W, h).normalize(); X.addScaledVector(Yy, -X.dot(Yy)).normalize(); } else if (last) Yy.lerp(UP, go).normalize(), X.addScaledVector(Yy, -X.dot(Yy)).normalize(); Z.crossVectors(X, Yy);
    if (sway) { Q.setFromAxisAngle(Z, sway); W.copy(Yy).multiplyScalar(size * .85); M.add(W); X.applyQuaternion(Q); Yy.applyQuaternion(Q); M.addScaledVector(Yy, -size * .85); } if (bell) for (let j = 0; j < 3; j++) { const q = T0 + .30 + j * 1.21; if (was < q && t >= q && q < T1) { G.audio.play('chime-hit', { pos: M, gain: .9 - j * .2, rate: .74 }); G.fx.ring(M, Yy, GOLD, 14, .9); } }
    const size2 = lerp(size, ends, go * go); U.uM.set(M.x, M.y, M.z, size2); if (go > 0 && go < 1 && (sat += dt) > .03) { sat = 0; G.fx.burst(M, hues[k][Math.floor(Math.random() * pic.n)], 2, 3, { life: 1.1, size: .08, radius: size2 * .5 }); }
    if (t >= T2 + (last ? .65 : 0) && !landed) {
      landed = true; dusk(0); if (last) { finish(); return; } G.fx.burst(S0, GOLD, 40, 18); G.fx.flash(S0, GOLD, 500 * kk.calm(), 40, .5); G.audio.play('chime-ring', { pos: c.pos, gain: .6, rate: 1.2 }); if (!called) { called = true; D.muster(c.pos, c.r * .7, 1.3 * threat, true); }
      k++; landed = false; lay(); G.gfx.shock(S0, 30, .03, .8);
    }
  }
  // The last one is the bell. It comes down over the chime like a cover, rings, and every pane lets go
  function finish() {
    site.progress = undefined; c.charge = 1; empty(G, i, false); const at = M.clone(), size = U.uM.w, x = X.clone(), y = Yy.clone(), z = Z.clone(), on = mesh; flash = 1; G.audio.play('chime-ring', { pos: c.pos, rate: .5, gain: .9 }); G.audio.play('shatter', { pos: c.pos, gain: .45, rate: .7 });
    K.after(site, 2.1, f => { on.visible = inView(at, 34); U.uM.set(at.x, at.y, at.z, size); U.uX.copy(x); U.uY.copy(y); U.uZ.copy(z); U.uW.set(1, 0, .9 * Math.exp(-f * 7) * kk.calm(), 1 - (1 - f) ** 2.2); if (Math.random() < .5) { const q = Math.random() * 6.283; V.set(cos(q), Math.random() - .3, sin(q)).multiplyScalar(8 + 14 * f).add(at); G.fx.burst(V, hues[N - 1][Math.floor(Math.random() * hues[N - 1].length)], 2, 2, { life: 1.2, size: .07 }); } G.gfx.addLight(at, GOLD, 420 * (1 - f) ** 2 * kk.calm(), 46); }, () => { giveGlass(G, on); }); D.addScore(only ? 400 : 900, c.pos, 'Nothing was missing'); D.sing(i);
  }
  function draw(dt, calm) {
    if (gone || c.state === 'singing') return; const free = state === 'loose', time = G.gfx.time, pic = s.pic, e = cam(); U.uE.set(eye.x, eye.y, eye.z, SPAN); U.uX.copy(X); U.uY.copy(Yy); U.uZ.copy(Z); if (show < .02) return;
    if (free) {
      // a little light lives in every pane, and once you have looked long enough each of them shows its line of sight. They all cross in one place
      const lines = helping() || helpT > (only ? 10 : 18) - 4 * !ease ? smooth(0, 9, helpT - (G.demo ? 0 : only ? 10 : 18)) : 0, pull = 1 - (1 - near) ** 1.3, q0 = U.uQ.x * 1.2;
      for (let j = 0; j < pic.n; j++) { const q = s.S[j]; centre(s, pic, j, V); V.add(W.copy(eye).sub(s.E)).addScaledVector(s.L[j], U.uQ.x); V.x += sin(time * .41 + q.w * 40) * q0; V.y += sin(time * .33 + q.w * 63) * 1.2 * q0; V.z += cos(time * .37 + q.w * 29) * q0; if (born < 1) V.lerpVectors(S0, A.copy(V), smooth(q.w * .5, q.w * .5 + .5, born)); C.copy(COLD).lerp(hues[k][j], .15 + .85 * warm); const r = pic.mid[j][2] * SPAN * q.x, tw = .75 + .25 * sin(time * (1.1 + q.w) + q.w * 40);
        A.subVectors(e, V); const far = A.length(); A.multiplyScalar(min(1.2 + r, far * .4) / max(far, .1)).add(V); kk.glow.put(kk.GLOW.soft, A, A, 1.6 + r * 2.6, C, (.34 - .25 * warm) * show * tw, 0, q.w); if (U.uQ.x > .02) kk.glow.put(kk.GLOW.star, A, A, .5 + 1.5 * max(0, sin(time * (.7 + q.w) + q.w * 90)) ** 6, C, .9 * U.uQ.x * show, 0, q.w); if (j % 7 === 0 && e.distanceToSquared(V) < 6400) G.gfx.addLight(V, C, (22 + 46 * warm) * show, 15); if (lines > .01) { C.lerp(WHITE, .2); R.line(V, s.E, .030, C, .10 * lines, 1.1 * lines * (.7 + .3 * tw)); } }
      if (lines > .01) { const p = (time * .6) % 1; kk.glow.put(kk.GLOW.soft, s.E, s.E, 1.6 + .3 * sin(time * 3), GOLD, .8 * lines); if (d3(s.E, e) > 5) K.hoop(s.E, s.F, lerp(3.4, .5, p), .03, GOLD, 1.4 * lines * sin(p * PI), {}); }
      // and at last a thread of dust, from the ship to the place itself
      const dust = dusty() * (1 - near); if (dust > .02 && P.alive) { V.copy(P.pos).addScaledVector(P.fwd, 3).addScaledVector(P.up, -1.4); place(W); K.string(V, W, .035, GOLD, .55 * dust, { sag: -1.5, swing: .15, waves: 3, at: (time * .55) % 1, pk: 1.6 * dust }); }
      // the ring that closes while you look
      if (hold > .02) { V.copy(eye).addScaledVector(s.F, s.D); K.hoop(V, A.copy(s.F).negate(), s.D * SPAN * 1.28 * max(1, pic.half * .92), .035, GOLD, 1.6 * hold, { fill: hold, empty: .10 }); }
    } else { const g = smooth(.5, 1, t); kk.glow.put(kk.GLOW.soft, M, M, U.uM.w * 2.1, GOLD, (.10 + .5 * flash) * g * calm); G.gfx.addLight(M, GOLD, (150 + 420 * flash * calm) * g, 46, true); /* coloured light on the walls */ for (let j = 0; j < 3; j++) { const a = j * 2.1 + time * .5; V.copy(M).addScaledVector(X, cos(a) * U.uM.w * 1.6).addScaledVector(Z, sin(a) * U.uM.w * 1.6); G.gfx.addLight(V, hues[k][(j * 13 + 5) % pic.n], 70 * g, 34); } }
  }
  const d3 = (a, b) => a.distanceTo(b);
  return site;
}

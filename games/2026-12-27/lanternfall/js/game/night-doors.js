// The hall of two doors: the warden's chamber without its warden. Two upright rings of light, each a window with a picture of where it leads and the guest's bell turning in front of it, and at the gate a third, small and dim: go on tomorrow.
// createDoors(G): load(level), update(dt), reset(); pick(side) flies through one from afar (tests); pair: the two doors, small: the third, goal: { pos, text } for the director's mark, sight: the one that is looked at
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, smooth } from '../core/noise.js';
import { HOLLOWS } from '../world/levels.js';
import { kitOf, bodyOf } from '../world/chimes/index.js';
import { inView } from '../world/props-batch.js';
import { lanes } from './guests-a.js';
import { GUEST } from './evenings.js';
import { GUESTS } from './night-deal.js';
import * as LORE from '../ui/lore.js';
import { BOON } from './boons.js';
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), V = v3(), W = v3(), N = v3(), Q = new THREE.Quaternion(), Y = v3(0, 1, 0), S = v3(), M = new THREE.Matrix4(), TAU = Math.PI * 2;
export const R = 6.5, SMALL = 3.2, AIR = 9, LOOK = Math.cos(12 * Math.PI / 180), FAR = 70, DIM = new THREE.Color(.62, .66, .78);
// Two places left and right of the middle, 9 m from rock: 15 m out, pushed together as far as 11, then along the way in, then up and down. Returns [left, right], what is missing to 9 m, and the way they face
export function placeDoors(world, level) {
  const c = v3(...level.warden.pos), g = v3(...level.gate.pos), face = g.clone().sub(c).setY(0); if (face.lengthSq() < 4) face.set(...level.gate.dir).setY(0); face.normalize(); const side = v3(face.z, 0, -face.x); let best = null, bs = -1e9;
  for (const up of [0, 3, -3, 6, -6, 9, -9, 13, -13]) for (const deep of [0, -4, 4, -8, 8, -13]) for (const out of [15, 14, 13, 12, 11]) { const L = [-1, 1].map(s => c.clone().addScaledVector(side, s * out).addScaledVector(face, deep).addScaledVector(Y, up)), a = Math.min(...L.map(p => world.air(p.x, p.y, p.z))), s = Math.min(a, AIR + .3) * 10 - Math.abs(up) * .5 - Math.abs(deep) * .3 - (15 - out) * .8; if (s > bs) { bs = s; best = { at: L, air: a, face, side, up, deep, out }; } }
  return best;
}
// The third: near the gate inside the chamber, off the line one flies in on
export function placeSmall(world, level, G) {
  const g = v3(...level.gate.pos), c = v3(...level.warden.pos), into = c.clone().sub(g).normalize(), u = v3().crossVectors(into, Y).normalize(), w = v3().crossVectors(u, into); let best = null, bs = -1e9; void G;
  for (const f of [5, 8, 11, 15, 20, 26]) for (const r of [11, 13, 16, 19, 23]) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, p = g.clone().addScaledVector(into, f).addScaledVector(u, Math.cos(a) * r).addScaledVector(w, Math.sin(a) * r), air = world.air(p.x, p.y, p.z); if (air < SMALL + .9) continue; const l = lanes({ level }, p); if (l < SMALL + 4.5) continue; const s = Math.min(air, 6) * 2 - f * .5 - r * .3 - Math.abs(p.y - g.y) * .25; if (s > bs) { bs = s; best = p; } }
  return best || g.clone().addScaledVector(into, 16).addScaledVector(Y, 9);
}
const CURTAIN = /* glsl */`
vec2 p=vObj.xy; float r=length(p),an=atan(p.y,p.x); if(r>1.)discard; float T=uTime*.55,o=uOpen;
// an eye: two lids that close towards the middle
float lid=o*(1.02-.0*p.x)*sqrt(max(0.,1.-p.x*p.x)),shut=smoothstep(lid+.03,lid-.02,abs(p.y)); if(o<.02)discard;
vec2 fold=vec2(sin(p.x*7.+T*1.3+sin(p.y*2.+T))*.5+sin(p.x*15.-T*.9+p.y*1.5)*.22,cos(p.y*4.+T)*.18); float sh=cos(p.x*7.+T*1.3+sin(p.y*2.+T))*.5+cos(p.x*15.-T*.9+p.y*1.5)*.32;
vec3 vd=normalize(vec3(dot(-V,uX),dot(-V,vec3(0.,1.,0.)),max(.25,abs(dot(V,uZ))))); vec2 q=p*vec2(.5,.82)*.92+vd.xy*.16+fold*.020; q.x*=dot(V,uZ)<0.?-1.:1.; vec2 u=clamp(q+.5,.004,.996);
vec3 pt=texture(uPic,u).rgb*uLift; pt=pt*1.25/(1.+.35*max(pt.r,max(pt.g,pt.b))); vec3 pic=pt*uHas+mix(uCol*.10,uCol*.55,smoothstep(1.,-.6,p.y+fold.x*.3))*(1.-uHas); float edge=smoothstep(.62,1.,r);
float thread=.86+.14*sin(p.y*130.+p.x*30.); vec3 k=pic*(1.05+.34*sh)*thread*uGain; k=mix(k,uCol*(.30+.55*uGain*edge)*(.8+.4*sh),edge*.78); float rim=smoothstep(.035,.0,abs(r-.975))+.5*smoothstep(.10,.0,1.-r); float lids=smoothstep(.10,.0,abs(abs(p.y)-lid))*step(.02,1.-o);
k+=uCol*(rim*(1.3+.5*uBeat)+lids*3.)+uCol*uFlash*(1.5+3.*(1.-r)); float a=mix(.93,.70,edge); c=vec4(k*uShow,a*uShow)*max(shut,step(.999,o)); c*=mix(.4,1.,soft(.5));`;
export function createDoors(G) {
  const gfx = G.gfx, K = G.weapons.kit, { build, MIX, flat } = K, torus = (r, t, a = 8, b = 72) => new THREE.TorusGeometry(r, t, a, b);
  // a frame of brass with twelve small teeth and a thread of light, one metre in radius, its face to +z
  const ring = (brass = MIX.brass, steel = MIX.steel) => { const P = [[torus(1.045, .036), brass], [torus(1.0, .011, 6), MIX.glow, [0, 0, .032]], [torus(1.0, .011, 6), MIX.glow, [0, 0, -.032]], [torus(1.105, .014, 6), MIX.dark]]; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; P.push([new THREE.BoxGeometry(i % 3 ? .035 : .055, i % 3 ? .10 : .17, .10), i % 3 ? steel : brass, [Math.sin(a) * 1.11, Math.cos(a) * 1.11, 0], [0, 0, -a]]); if (i % 3 === 0) P.push([flat(new THREE.OctahedronGeometry(.045)), MIX.glow, [Math.sin(a) * 1.225, Math.cos(a) * 1.225, 0], [0, 0, 0], [1, 1.7, 1]]); } return build(P); };
  const frame = K.model(ring(), 2), plain = K.model(ring(MIX.dark, MIX.dark), 1) /* the third door is iron and asks for nothing */, disc = new THREE.CircleGeometry(1, 72); disc.deleteAttribute('uv'); disc.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(disc.attributes.position.count * 2), 2));
  const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); blank.needsUpdate = true;
  const pane = () => { const m = new THREE.Mesh(disc, gfx.fxMaterial({ name: 'night-door', uniformsGLSL: 'uniform sampler2D uPic; uniform vec3 uCol,uX,uZ; uniform float uHas,uOpen,uShow,uFlash,uGain,uLift;', uniforms: { uPic: blank, uCol: new THREE.Color(1, 1, 1), uX: v3(1, 0, 0), uZ: v3(0, 0, 1), uHas: 0, uOpen: 1, uShow: 0, uFlash: 0, uGain: 1, uLift: 1 }, fragment: CURTAIN })); m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = 1; gfx.fScene.add(m); return m; };
  const panes = [pane(), pane(), pane()], prev = v3(); let level = null, D = { pair: [], small: null, goal: null, sight: null, taken: null, on: false, t: 0 }, bells = [], loops = [], told = 0, signed = null, fresh = true;
  const unit = () => ({ m: new THREE.Matrix4(), x: 0, y: 0, z: 0, rad: 3, i: [1, .4, 0, 1], hide: true });
  // A dark hollow must still be known through its window: the picture is lifted until its middle is about as light as day behind a curtain
  const lift = x => { let q = 0; const a = x.getImageData(120, 40, 400, 280).data; let n = 0; for (let i = 0; i < a.length; i += 388) { q += .3 * (a[i] / 255) ** 2.2 + .59 * (a[i + 1] / 255) ** 2.2 + .11 * (a[i + 2] / 255) ** 2.2; n++; } return clamp(.30 / Math.max(q / n, .01), 1, 7); };
  const picture = async d => { let img = null; try { img = await G.sketch?.of?.(d.host); } catch { /* the one that ships with the game */ } if (!img) try { const r = await fetch(new URL(`../../img/night/${d.host}.webp`, import.meta.url)); if (r.ok) img = await createImageBitmap(await r.blob()); } catch { /* a plain curtain, then */ } if (!img || !D.pair.includes(d)) return; const c = document.createElement('canvas'); c.width = 640; c.height = 360; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 640, 360); d.lift = lift(x); const t = d.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = true; const u = d.pane.material.uniforms; u.uPic.value = t; u.uLift.value = d.lift; u.uHas.value = 1; };
  function reset() {
    for (const b of bells) for (const [batch, it] of b.items) { const i = batch.items.indexOf(it); if (i >= 0) batch.items.splice(i, 1); if (!batch.items.length) batch.clear(); } bells = []; for (const l of loops) l.stop?.(.5); loops = []; for (const m of panes) { m.visible = false; m.material.uniforms.uPic.value = blank; m.material.uniforms.uHas.value = 0; } for (const d of D.pair) d.tex?.dispose(); if (signed) G.hud?.sign?.(null); signed = null; Object.assign(D, { pair: [], small: null, goal: null, sight: null, taken: null, on: false, t: 0, spot: null }); level = null; const j = G.colliders.indexOf(solid); if (j >= 0) G.colliders.splice(j, 1);
  }
  const face = (d, r) => { d.mat = M.clone().makeBasis(d.x, Y, d.z); d.q = new THREE.Quaternion().setFromRotationMatrix(d.mat); d.pane.matrix.compose(d.pos, d.q, S.setScalar(r * .985)); d.pane.matrixWorld.copy(d.pane.matrix); d.pane.material.uniforms.uX.value.copy(d.x); d.pane.material.uniforms.uZ.value.copy(d.z); };
  function load(l) {
    reset(); const n = l.spec.night; if (!n?.doors) return; level = l; const p = D.spot = placeDoors(G.world, l); told = 0; fresh = true;
    // seen from the gate the first is on the left
    n.doors.forEach((o, i) => { const g = GUEST[o.guest].glow?.[0] || [1, .80, .42], h = HOLLOWS.find(q => q.id === o.host), d = { ...o, pos: p.at[i], z: p.face.clone(), x: v3().crossVectors(Y, p.face), r: R, pane: panes[i], col: new THREE.Color(...g), open: 1, show: 0, flash: 0, look: 0 }; const L = LORE.GUEST?.[o.guest] || GUESTS[o.guest]; d.sign = { name: h.name, guest: LORE.withGuest?.(o.guest) || 'with ' + GUESTS[o.guest].name.replace(/^./, c => c.toLowerCase()), line: (L.line || '').replace(/\.$/, ''), gift: BOON[o.gift]?.name || '', does: BOON[o.gift]?.door || BOON[o.gift]?.line || '' }; d.pane.material.uniforms.uCol.value.copy(d.col); face(d, R); D.pair.push(d); picture(d); bell(d, o.guest); });
    const q = placeSmall(G.world, l, G), z = v3(...l.warden.pos).sub(q).setY(0).normalize(), d = D.small = { tomorrow: true, side: -1, pos: q, z, x: v3().crossVectors(Y, z), r: SMALL, pane: panes[2], col: DIM.clone(), open: 1, show: 0, flash: 0, sign: { name: 'Go on tomorrow', guest: '', line: 'The night waits at this door', gift: '' } }; d.pane.material.uniforms.uCol.value.copy(d.col).multiplyScalar(.5); face(d, SMALL); G.colliders.push(solid);
    for (const m of panes) { m.visible = true; m.material.uniforms.uShow.value = 0; m.material.uniforms.uOpen.value = 1; } // so that the shader is ready
  }
  // The bell of the guest, a third of its size, in the batches of its own family
  function bell(d, id) { const id2 = bodyOf({ id }, 'chimeBody'); if (id2 === 'brass') return; const C = kitOf(gfx, id2).chime(), F = kitOf(gfx, id2).F, add = b => { const it = b.add(unit()); return [b, it]; }, items = [add(C.body), add(C.heart), add(C.ring), add(C.ring)]; bells.push({ d, F, items, spin: d.side * 2 }); }
  // The frames are solid, the curtains are not
  function solid(p, r, vel) { if (p.distanceToSquared(gfx.camera.position) > 22500) return; for (const d of [...D.pair, D.small]) { if (!d || d.show < .3) continue; V.copy(p).sub(d.pos); const h = V.dot(d.z), l2 = V.lengthSq() - h * h, o = d.r * 1.06, l = Math.sqrt(Math.max(l2, 1e-6)), k = Math.hypot(l - o, h), T = d.r * .05 + r; if (k >= T || k < 1e-4) continue; N.copy(V).addScaledVector(d.z, -h).multiplyScalar((l - o) / l).addScaledVector(d.z, h).multiplyScalar(1 / k); p.addScaledVector(N, T - k); if (vel) { const v = vel.dot(N); if (v < 0) vel.addScaledVector(N, -v * 1.2); } } }
  function take(d) { if (D.taken) return; D.taken = d; d.flash = 1; G.audio.play('door-through', { pos: d.pos }); G.audio.play('slip', { gain: .6, rate: .7 }); G.gfx.wave(d.pos, d.col, { speed: 60, life: 1.2, strength: G.save.settings.reducedFlash ? .5 : 1.8, wide: 6 }); G.fx.burst(d.pos, d.col, 50, 20, { radius: 4, life: 1 }); if (signed) { signed = null; G.hud.sign?.(null); } api.onTake?.(d); }
  // which of the two the mark leads to: for the autopilot the one the seed names, for a person the one that is looked at, else the nearer one
  function lead() { const P = G.player, n = level.spec.night, want = G.demo ? D.pair[G.run.want?.[n.step] ?? ((n.seed >> n.step) & 1)] : D.sight && D.sight !== D.small ? D.sight : null; let d = want; if (!d) { const [a, b] = D.pair; d = D.last && P.pos.distanceTo(D.last.pos) < P.pos.distanceTo((D.last === a ? b : a).pos) + 6 ? D.last : P.pos.distanceTo(a.pos) < P.pos.distanceTo(b.pos) ? a : b; } D.last = d; const s = V.copy(P.pos).sub(d.pos).dot(d.z) > 0 ? -1 : 1; (D.goal ||= { pos: v3(), text: 'Fly through one' }).pos.copy(d.pos).addScaledVector(d.z, G.demo ? s * 6 : 0); return D.goal; }
  function update(dt) {
    if (!level) return; const P = G.player, on = !!G.director.atDoors, eye = gfx.camera.position; if (on && !D.on) { D.on = true; D.t = 0; prev.copy(P.pos); loops = D.pair.map(d => G.audio.loop('door-light', { pos: d.pos, gain: .5 })); for (const d of D.pair) { d.flash = .5; G.fx.ring(d.pos, d.z, d.col, 16, 1.2); } }
    // they wake when the gate opens, so that one sees them from it
    const awake = G.director.phase === 'gate' || on || D.taken; if (fresh && !awake) { for (const d of [...D.pair, D.small]) d.pane.visible = G.time < .5; }
    if (awake && dt > 0) {
      fresh = false; D.sight = null; let bd = LOOK; for (const d of [...D.pair, D.small]) {
        const gone = D.taken && D.taken !== d; d.show = damp(d.show, 1, 1.6, dt); d.open = clamp(d.open - (gone ? dt / .5 : 0)); d.flash = d === D.taken ? Math.min(1.4, d.flash + dt * 2) : d.flash * Math.exp(-2 * dt); const u = d.pane.material.uniforms; u.uShow.value = d.show * (d === D.small ? .55 : 1); u.uOpen.value = d.open; u.uFlash.value = d.flash; u.uGain.value = d === D.small ? .35 : .75 + .5 * smooth(120, 20, d.pos.distanceTo(P.pos)); d.pane.visible = d.open > .02;
        if (on && !D.taken) { V.copy(d.pos).sub(P.pos); const L = V.length(), c = V.dot(P.fwd) / Math.max(L, .1); if (L < (d === D.small ? 34 : FAR) && c > bd) { bd = c; D.sight = d; } W.copy(prev).sub(d.pos); const h0 = W.dot(d.z), h1 = -V.dot(d.z); if (P.alive && h0 * h1 <= 0 && h0 !== h1) { const t = h0 / (h0 - h1); W.copy(prev).lerp(P.pos, t).sub(d.pos); if (W.lengthSq() < (d.r * .97) ** 2) take(d); } }
      } if (D.sight !== signed && !D.taken) { signed = D.sight; G.hud.sign?.(signed ? signed.sign : null); if (signed) G.audio.play('hover', { gain: .5 }); } prev.copy(P.pos);
      if (on && !D.taken) { D.t += dt; if (P.hull < 60) P.heal(Math.min(3 * dt, 60 - P.hull)); if (D.t > 40 && told < 1) { told = 1; if (!G.demo) G.events.emit('toast', { text: 'Either door is right', sub: '', tone: 'info', time: 6 }); } if (D.t > 90 && P.speed < 4 && P.alive) { let a = D.pair[0], b = D.pair[1]; if (P.pos.distanceTo(b.pos) < P.pos.distanceTo(a.pos)) a = b; W.copy(P.pos).sub(a.pos); const s = Math.sign(W.dot(a.z)) || 1; V.copy(a.pos).addScaledVector(a.z, -s * 4).sub(P.pos).normalize(); const v = P.vel.dot(V); if (v < 3) P.vel.addScaledVector(V, Math.min(3 - v, dt * 22)); } }
      lead();
    }
    if (!awake || !inView(D.spot.at[0], 500)) return;
    for (const d of [...D.pair, D.small]) { const L = d.pos.distanceTo(eye); if (L > 180) continue; (d === D.small ? plain : frame).put(d.pos, d.q, d.r, d === D.small ? DIM : d.col, (d === D.small ? .22 : 1.1) * d.show + d.flash * 1.6); gfx.addLight(V.copy(d.pos).addScaledVector(d.z, 3), d.col, (d === D.small ? 16 : 150) * d.show * Math.max(.1, d.open) + 500 * d.flash * (G.save.settings.reducedFlash ? .2 : 1), d === D.small ? 12 : 34, d !== D.small && L < 50); }
    const t = gfx.time; for (const b of bells) { const d = b.d; b.spin += dt * .7; const s = .25, k = d.show * d.open; V.copy(d.pos).addScaledVector(d.z, 3.4); V.y += -3.9 + Math.sin(t * .8 + d.side * 2) * .25; Q.setFromAxisAngle(Y, b.spin); const own = b.F.poses || {}; b.items.forEach(([, it], i) => { const R0 = i === 1 ? .9 : i > 1 ? (own.ring ? 5.4 : 5.2) + (i - 2) * 1.6 : 1; S.setScalar(s * R0 * Math.max(.05, k)); W.copy(V); if (i === 1) W.y += .9 * s; if (i > 1) { W.y += (i - 2) * 2.6 * s - s; Q.setFromEuler(new THREE.Euler(.18 - (i - 2) * .5, b.spin * (i === 2 ? 1.3 : -1.1), .1, 'YXZ')); } it.m.compose(W, Q, S); it.x = V.x; it.y = V.y; it.z = V.z; it.i = i === 1 ? [1, 1.6, 0, 0] : [1, .55, 0, i ? 0 : 1]; it.hide = k < .05; }); }
  }
  // Their batches are not those of this hollow's own chimes, so nobody else sends them to the card
  gfx.preRender.push(() => { if (!level || !bells.length) return; const done = new Set(); for (const b of bells) for (const [batch] of b.items) if (!done.has(batch)) { done.add(batch); batch.cull(gfx.camera.position); } });
  const api = { load, update, reset, take, D, onTake: null, get pair() { return D.pair; }, get small() { return D.small; }, get sight() { return D.sight; }, get spot() { return D.spot; }, get goal() { return level && !D.taken ? D.goal || lead() : null; } };
  return api;
}

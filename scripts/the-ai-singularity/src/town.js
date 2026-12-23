// TODAY. An ordinary town in the rain. We stop here twice, and it is the same night.
import * as THREE from 'three';
import { U, mat, key, smooth, smoother, clamp, lerp, v2, v3, v4, rng, LANE } from './common.js';
import { W, merge } from './world.js';
import { C, fit, EYE } from './car.js';
import { distAt } from './film.js';
import { Walk } from './crowd.js';
import { lit } from './eras.js';
import { when } from './warp.js';
const R0 = when(262), R1 = when(740);
const u = value => ({ value });
const bx = (w, h, d, x = 0, y = 0, z = 0) => { const q = new THREE.BoxGeometry(w, h, d, 1, 1, d > 20 ? 160 : 1); q.translate(x, y, z); return q; };
const tg = (q, k) => { q = q.index ? q.toNonIndexed() : q; const n = q.attributes.position.count; q.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(n * 3).fill(k), 3)); return q; };

/** clapboard, shutters, front door, roof */
export const PAINT = [{ col: [.56, .55, .50], shut: [.05, .08, .07], door: [.25, .05, .04] }, { col: [.33, .40, .43], shut: [.60, .59, .55], door: [.34, .22, .06], roof: [.8, .85, .95] }, { col: [.52, .43, .27], shut: [.16, .07, .04], door: [.05, .10, .09] }, { col: [.40, .45, .34], shut: [.07, .09, .06], door: [.30, .07, .05], roof: [1.1, .95, .85] }, { col: [.66, .66, .63], shut: [.03, .04, .06], door: [.04, .07, .14] }, { col: [.36, .20, .16], shut: [.55, .53, .47], door: [.60, .58, .52], roof: [.75, .75, .78] }, { col: [.48, .49, .50], shut: [.10, .12, .17], door: [.45, .28, .05] }];
export class Town {
  constructor(app) {
    const { tex, glb, e } = app; const g = this.g = new THREE.Group(); e.near.add(g); this.s = distAt(267);
    const kit = app.kit, K = ['h0', 'h2', 'h1', 'h4', 'h3', 'h0', 'h1', 'h2', 'h3', 'h4', 'h0', 'h1'], P0 = PAINT; const zs = [83.5, 63, 42.5, 22, 1.5, -19, -39.5, -60, -80.5, -101]; this.houses = [];
    for (const sd of [-1, 1]) zs.forEach((z, i) => { const n = i + (sd > 0 ? 5 : 0), c = P0[(n * 3 + (sd > 0 ? 1 : 0)) % P0.length]; const h = kit.house(K[(i * (sd > 0 ? 3 : 1) + (sd > 0 ? 2 : 0)) % 5 + (sd > 0 ? 0 : 0)], { ...c, seed: i * 2 + (sd > 0 ? 1 : 0), lm: u([1, .85, .9, 0, 1, .12, .95, .8, 0, 1][(i + (sd > 0 ? 6 : 0)) % 10]) }); h.position.set(sd * 16.2, .17, z + (sd > 0 ? -8 : 0)); h.rotation.y = -sd * Math.PI / 2; g.add(h); this.houses.push(h); });
    // kerb, pavement slabs, front walks
    const pv = mat({ uniforms: { tA: u(tex.floor.diff), tN: u(tex.floor.nor), uT0: u(0) }, uni: 'uniform sampler2D tA,tN;', vert: 'vC=vec4(position,0.);', surf: 'vec2 q=vC.xz;vec3 a=texture2D(tA,q*.33).rgb;float j=smoothstep(.012,.02,min(fract(q.y/1.52),1.-fract(q.y/1.52))*1.52);s.al=a*a*.75*mix(.35,1.,j);s.n=tn(tN,q*.33,s.n,vec3(1.,0.,0.),.8);float w=uWet*smoothstep(.35,.65,fbm(q*.8));s.al*=1.-.45*uWet;s.r=mix(.75,.10,w);' });
    for (const sd of [-1, 1]) { for (const o of [new THREE.Mesh(bx(.18, .30, 235, sd * 4.75, .02, 22), pv), new THREE.Mesh(bx(1.6, .10, 235, sd * 6.7, .13, 22), pv)]) { o.userData = { castHead: false, castLight: false }; g.add(o); } }
    // street lamps, wires already run on the left; two parked cars; hydrant-high things that make a street
    this.lamps = []; const st = mat({ surf: 's.al=vec3(.06,.065,.07);s.m=.7;s.r=.4;' }); for (const [x, z] of [[5.4, -15], [-5.4, -4], [-5.4, -62], [5.4, 24], [-5.4, 52], [5.4, 84]]) { const L = []; const p = new THREE.CylinderGeometry(.06, .10, 6.4, 14); p.translate(x, 3.2, z); L.push(p); const a = new THREE.TorusGeometry(1.0, .042, 8, 20, 1.6); a.rotateZ(.0); a.rotateY(x > 0 ? Math.PI : 0); a.translate(x + (x > 0 ? -0 : 0), 6.35, z); L.push(a); g.add(new THREE.Mesh(merge(L), st)); const b = new THREE.Mesh(new THREE.SphereGeometry(.17, 20, 12), mat({ noShadow: true, surf: 's.al=vec3(.2);s.em=vec3(1.,.70,.38)*13.;' })); b.scale.y = .55; b.position.set(x - Math.sign(x) * .95, 6.55, z); g.add(b); this.lamps.push(b.position.clone()); }
    if (glb.car) { const mk = (x, z, ry, c) => { const q = glb.car0.clone(true); q.traverse(o => { if (o.isMesh) { const M = o.material; o.material = mat({ uniforms: { tA: u(M.map), tN: u(M.normalMap), tR: u(M.roughnessMap) }, uni: 'uniform sampler2D tA,tN,tR;', surf: `vec4 a=texture2D(tA,vUv);vec3 r=texture2D(tR,vUv).xyz;float gr=smoothstep(.0,.05,a.g-max(a.r,a.b)*.98);s.al=mix(a.rgb*a.rgb,vec3(${c})*(.4+a.g*1.4),gr);s.r=clamp(r.y,.12,.9);s.m=r.z;s.cl=1.;vec2 q=vP.xz*95.;vec2 i=floor(q);vec2 h=h22(i);float d=length(fract(q)-.25-.5*h);s.n=normalize(s.n+vec3(h.x-.5,.0,h.y-.5)*smoothstep(.2,.0,d)*uRain*1.2);` }); } }); q.position.set(x, 0, z); q.rotation.y = ry; g.add(q); }; mk(-3.75, -21, Math.PI, '.12,.03,.025'); mk(3.95, -46, 0, '.05,.07,.12'); mk(-3.75, 12, Math.PI, '.15,.15,.14'); }
    // somebody walking a dog
    this.walk = new Walk(glb, g);
    // the blank sign's paint
    if (glb.paintcan) { this.can = lit(fit(glb.paintcan, { size: .62 }), {}); g.add(this.can); }
    // wipers: arms on the glass, parked until they are wanted
    const wm = mat({ noBend: true, noFog: true, noShadow: true, surf: 's.al=vec3(.012);s.r=.4;s.m=.3;' }); this.wip = []; for (const x of [-.62, .02]) { const q = new THREE.Group(); q.add(new THREE.Mesh(merge([bx(.60, .012, .010, .36, 0, .018), bx(.54, .010, .012, .42, -.012, .006), bx(.05, .03, .03, 0, 0, .018)]), wm)); const h = new THREE.Group(); h.add(q); h.position.set(x, -.03, 0); this.wip.push(q); this.wg0 = this.wg0 || new THREE.Group(); this.wg0.add(h); } this.wg0.applyMatrix4(app.film.car.glass.clone().invert()); this.wg0.position.x -= LANE; this.wg0.traverse(o => { o.frustumCulled = false; }); app.film.car.cabin.add(this.wg0);
    g.traverse(o => { o.frustumCulled = false; }); g.visible = false;
  }
  set(film, T, clock) {
    const a = T >= 255 && T < 336, b = T >= 740; const on = a || b; this.g.visible = on; const e = film.e, f = e.fx, { cam, P, signs, sky } = film, x = T, S = signs.S; const near = T < 60 || (T > 108 && T < 335) || (T >= 415 && T < 463) || (T > 484 && T < 492) || T >= 740;
    // wipers run in the rain; at the very end they cross once
    let ang = 0; const cyc = 2.9; const once = b ? clamp((x - 779.4) / 1.5) : 0; if (b) ang = once > 0 && once < 1 ? Math.sin(once * Math.PI) : 0; else if (near && U.uRain.value > .3) { const p = (clock % cyc) / 1.35; ang = p < 1 ? Math.sin(p * Math.PI) : 0; } for (const q of this.wip) q.rotation.z = .035 + ang * 2.35; this.wg0.visible = f.cabin > 0 && !cam.out; const cu = e.compP.u.uWiper; cu.value = b ? (x < 780.2 ? -2 : -3 - (x - 780.2)) : U.uRain.value > .3 && T < 445 ? 1 : -1;
    if (!on) return; const s0 = a ? this.s : film.s; const z = -(this.s - film.s) * (a ? 1 : 0); this.g.position.z = z; for (const h of this.houses) h.visible = h.position.z < 30 || b || h.position.z + z > 14;
    W.uTown.value.set(z - 116, z + 96);
    U.uRain.value = .85; U.uWet.value = 1; W.uDensity.value = .0; W.uPole.value = 1; W.uOpen.value.set(-1e5, -1e5); film.world.posts.visible = false; film.world.saps.visible = false; U.uFog.value.set(.0065, .10, 0, 0); U.uAmb.value.set(.0056, .0066, .0098); U.uFogC.value.set(.0050, .0050, .0058); sky.u.uCloud.value = 1; sky.u.uSkyLo.value.set(.010, .0088, .0085); sky.u.uSkyHi.value.set(.0035, .0040, .0055); U.uBend.value.set(0, .00024 * (a ? smooth(255, 262, x) * (1 - smooth(327, 335, x)) : 1)); f.exposure = 1.12;
    const L = this.lamps.map(p => p.clone().add(v3(0, 0, z))).sort((p, q) => Math.abs(p.z + 9) - Math.abs(q.z + 9)); [[U.uSpot, U.uSpotC, L[0]], [U.uSpot2, U.uSpot2C, L[1]]].forEach(([p, c, l]) => { p.value.set(l.x, l.y - .1, l.z, 24); c.value.set(1, .68, .36).multiplyScalar(26); });
    // she is a few steps farther along the second time, and the dog has found something
    const t0 = a ? (film.R - R0) : (film.R - R1) + 12; this.walk.act(Math.max(t0, 0), 6.55, .18, -8.2, clock);
    S.today.visible = a || x < 772.5; S.today.position.set(8.2, .1, z - (a ? 18.5 : 18.5)); S.today.rotation.y = -.22; U.uClear.value.set(z - 40, 1e5, 1e5, 1e5);
    if (a) { const rest = smooth(262, 267, x) * (1 - smooth(320, 326, x)); C.uPhone.value.set(.55, .72, 1).multiplyScalar(.9 * rest); U.uLCol.value.multiplyScalar(lerp(1, 13, rest)); U.uLDir.value.set(-.05, .115, 1).normalize(); // the light in the back window, and the shape of us on the dash
      cam.pitch -= .012; const d1 = smoother(284, 287, x) * (1 - smoother(293, 296, x)); cam.pitch -= .20 * d1; cam.yaw -= .10 * d1; cam.fov = lerp(cam.fov, 46, d1); const d2 = smoother(298.5, 302, x) * (1 - smoother(309, 312.6, x)); cam.yaw = lerp(cam.yaw, -.50, d2); cam.pitch = lerp(cam.pitch, .24, d2); cam.fov = lerp(cam.fov, 24, d2); { const s1 = S.t1, s2 = S.t2; for (const [q, d] of [[s1, distAt(327.6)], [s2, distAt(331.4)]]) { q.visible = true; q.position.set(7.8, .05, -(d - film.s)); q.rotation.y = -.18; } } const d3 = smoother(312, 319, x) * (1 - smoother(324.5, 327, x)); cam.fov = lerp(cam.fov, 47, d3); f.sat = 1.0; }
    if (b) this._last(film, x, clock);
  }
  _last(film, x, clock) {
    const { cam, P, signs, sky } = film, f = film.e.fx, S = signs.S; const zb = -36; S.blank.visible = true; S.blank.position.set(4.55, 0, zb); S.blank.rotation.y = -.07; if (this.can) { this.can.visible = true; this.can.position.set(3.05, .02, zb + 1.5); this.can.rotation.y = .7; this.can.scale.setScalar(this.can.userData.k = this.can.userData.k || this.can.scale.x); } this.g.position.z = 0; film.world.saps.visible = false; f.black = x < 743 ? 1 - smooth(740.4, 742.6, x) : 0;
    U.uHeadI.value.multiplyScalar(1 - .97 * smooth(796, 803, x)); const sg = smoother(770.6, 773.2, x) * (1 - smoother(779.5, 782, x)); cam.fov = lerp(cam.fov, 15, sg); cam.yaw = lerp(0, -.115, sg); cam.pitch = lerp(cam.pitch, .018, sg); C.uPhone.value.set(0, 0, 0); const hd = smoother(747.2, 748.8, x) * (1 - smoother(751, 753, x)); cam.pitch -= .19 * hd; cam.fov = lerp(cam.fov, 48, hd);
    // now look in the mirror
    const m = smoother(786.2, 789.2, x) * (1 - smoother(797.2, 800.6, x)); cam.yaw = lerp(cam.yaw, -.515, m); cam.pitch = lerp(cam.pitch, .262, m); cam.fov = lerp(cam.fov, 21, m);
    const g = key(x, [740, .035], [770, .045], [784, .07], [789, .14], [794, .34], [798, .75], [804, 1.5], [809.5, 3.0]); sky.u.uGlow.value.set(g, key(x, [740, 1.1], [784, 1.5], [792, 2.6], [800, 4], [809.5, 5.5]), 1, 0); U.uLDir.value.set(key(x, [740, -.035], [792, -.04], [803, -.075]), key(x, [740, .10], [790, .085], [797, .060], [801, .030], [806, .0065], [809.5, .0035]), 1).normalize(); U.uLCol.value.set(1, .76, .50).multiplyScalar(key(x, [740, .55], [784, .9], [790, 2.2], [796, 5], [801, 11], [809.5, 26])); U.uLSoft.value = 1.0;
    f.exposure = key(x, [740, 1.12], [790, 1.08], [797, .80], [801, .42], [805, .27], [809.5, .24]); f.bloom = lerp(.11, .16, smooth(798, 809, x)); { // it is coming: the source closes from far off to just behind the bumper, and our shadow swells onto the sign
      const Dd = Math.exp(key(x, [794, 5.6], [799, 4.6], [803, 3.4], [806.5, 2.5], [809.5, 1.85])), sx = 1.38 - (4.55 - 1.38) * (Dd - .45) / 36.45; U.uCarSrc.value.set(sx, key(x, [794, 14], [799, 4.2], [803, 1.35], [806.5, 1.0], [809.5, .965]), Dd, x > 794 ? 1 : 0); S.blank.userData.gain.value = lerp(3.2, .5, smooth(797, 802, x)); S.blank.userData.rl.value = .010 * smooth(795, 800, x);
      const zz = smoother(801, 808.6, x); cam.fov = lerp(cam.fov, 33, zz); cam.yaw -= .078 * zz; cam.pitch += .022 * zz; }
    P.shadowW = 40; P.shadowT = 22; P.shadowB = -10; if (x > 809.3) f.black = 1;
  }
}

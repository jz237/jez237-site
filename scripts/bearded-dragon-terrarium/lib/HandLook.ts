import * as THREE from 'three';
import {CUFF, HandShape, type V} from './HandShape';
import {mulberry32} from './Textures';

/** The part of a hand its map covers (mm), seen from above the palm, and how fine it is. */
const PLOT = {x0: -58, z0: -196, w: 144, d: 336}, FINE = .28;

/** Folds and lines of the palm side, drawn from above, a little at a time: red the height, green the red of the blood, blue the veins, alpha how dark a fold is. */
export function* skinMap(shape: HandShape, seed: number): Generator<void, THREE.DataTexture> {
  const W = Math.round(PLOT.w / FINE), H = Math.round(PLOT.d / FINE), rnd = mulberry32(seed);
  const height = new Float32Array(W * H), fold = new Float32Array(W * H), blood = new Float32Array(W * H), vein = new Float32Array(W * H);
  /** Goes along a soft curve through the points and leaves its mark; it fades out at both ends. */
  const draw = (points: number[][], wide: number, mark: (k: number, across: number, strength: number) => void, reach = 3, ends = .18) => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z))), n = Math.ceil(curve.getLength() / FINE * 1.4), p = new THREE.Vector3();
    const near = new Map<number, [number, number]>();
    for (let i = 0; i <= n; i++) {
      const t = i / n; curve.getPoint(t, p);
      const cx = (p.x - PLOT.x0) / FINE, cz = (p.z - PLOT.z0) / FINE, r = wide * reach / FINE, s = Math.min(1, t / ends, (1 - t) / ends);
      for (let b = Math.max(0, Math.ceil(cz - r)); b <= Math.min(H - 1, cz + r); b++) for (let a = Math.max(0, Math.ceil(cx - r)); a <= Math.min(W - 1, cx + r); a++) {
        const d = Math.hypot(a - cx, b - cz) * FINE / wide, k = b * W + a, was = near.get(k);
        if (d < reach && (!was || d < was[0])) near.set(k, [d, s]);
      }
    }
    for (const [k, [d, s]] of near) mark(k, d, s * s * (3 - 2 * s));
  };
  /** A fold: a narrow valley between two faint swellings. */
  const crease = (points: number[][], wide: number, depth: number, ends?: number) => draw(points, wide, (k, d, s) => {
    const v = Math.exp(-d * d * 1.6), rim = Math.exp(-((d - 1.7) ** 2) * 1.8) * .12;
    // No fold is as deep all along.
    const x = (k % W) * FINE, z = Math.floor(k / W) * FINE; s *= .72 + .28 * Math.sin(x * .41 + z * .29 + 2 * Math.sin(z * .17 + x * .09));
    height[k] += (rim - v) * depth * s; fold[k] = Math.max(fold[k], v * s * Math.min(1, depth / .5)); blood[k] = Math.max(blood[k], Math.exp(-d * d * .30) * s * depth * .55);
  }, 3, ends);
  const wobble = (points: number[][], by: number) => points.map(([x, z]) => [x + (rnd() - .5) * by, z + (rnd() - .5) * by]);
  // Across every joint of the fingers, square to the bone.
  for (const [i, j] of shape.joints.entries()) {
    yield; const thumb = i === 4, side = shape.tips[i].side, l = Math.hypot(side[0], side[2]) || 1, sx = thumb ? .92 : Math.abs(side[0]) / l, sz = thumb ? .38 : side[2] / l * Math.sign(side[0]);
    const across = (at: V, half: number, wide: number, depth: number, bow = 1.1) => crease(wobble([[-1, 0], [-.45, bow], [.45, bow], [1, 0]].map(([u, v]) => [at[0] + sx * half * u + sz * v, at[2] + sz * half * u + v]), .7), wide, depth, .22);
    const on = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1], a[2] + (b[2] - a[2]) * t];
    if (thumb) {across(on(j[1], j[2], -.08), 9.5, .42, .30); across(on(j[1], j[2], .07), 9, .36, .24); across(on(j[0], j[1], .05), 9, .5, .24); continue;}
    const r = [10, 10.2, 9.6, 8.6][i];
    across(on(j[0], j[1], .45), r * 1.02, .52, .42, .6); if (i === 1 || i === 2) across(on(j[0], j[1], .54), r * .8, .36, .22, .4);
    across(on(j[1], j[2], -.045), r * .96, .46, .40); across(on(j[1], j[2], .05), r * .9, .40, .34);
    across(on(j[2], j[3], -.02), r * .85, .42, .36); if (i < 3) across(on(j[2], j[3], .10), r * .6, .3, .15);
  }
  // The lines of the palm: round the ball of the thumb, across the middle, and under the fingers.
  crease([[36, -75], [26, -69], [15, -57], [8, -41], [6, -24], [9, -8]], .62, .55, .10);
  yield; crease([[36, -75], [21, -70], [3, -64], [-14, -55], [-29, -44]], .52, .44, .16);
  yield; crease([[-45, -68], [-32, -72], [-14, -78], [2, -83], [13, -93], [15, -101]], .56, .48, .10);
  crease([[-1, -20], [-3, -45], [-5, -70]], .34, .20, .35); crease([[-24, -96], [-14, -91], [-3, -95]], .3, .16, .3);
  for (let i = 0; i < 60; i++) {
    if (i % 8 === 0) yield;
    const x = -38 + rnd() * 66, z = -96 + rnd() * 82, a = rnd() < .6 ? -.5 + rnd() * .7 : 1.1 + rnd() * .8, l = 5 + rnd() * 10;
    crease([[x, z], [x + Math.cos(a) * l * .5, z - Math.sin(a) * l * .5 + rnd() - .5], [x + Math.cos(a) * l, z - Math.sin(a) * l]], .20 + rnd() * .12, .03 + rnd() * rnd() * .13, .4);
  }
  // Two bracelets at the wrist, and what shines through the thin skin above it.
  yield; crease([[-26, 0], [-13, 3.4], [2, 4.2], [15, 3], [27, -2]], .55, .40, .14); crease([[-25, 8], [-9, 11], [8, 11], [24, 7]], .42, .22, .25);
  const [ax, , az] = shape.armway, v = (d: number, s: number) => [d * ax + s, d * az];
  const blue = (points: number[][], wide: number, strength: number) => draw(points, wide, (k, d, s) => {vein[k] = Math.max(vein[k], Math.exp(-d * d) * s * strength); height[k] += Math.exp(-d * d) * s * .1;}, 2.4, .25);
  blue([v(4, -9), v(28, -7), v(52, -13), v(82, -8), v(125, -15)], 1.5, .8); blue([v(52, -13), v(74, -1), v(100, 7), v(130, 6)], 1.3, .6); blue([v(6, 13), v(36, 17), v(70, 14), v(120, 22)], 1.6, .7); blue([v(-16, -4), v(4, -9)], 1.1, .4);
  // Where flesh is pressed or full of blood: the finger ends and the two balls of the palm.
  const flush = (x: number, z: number, rx: number, rz: number, s: number) => {
    for (let b = Math.max(0, Math.floor((z - rz * 2 - PLOT.z0) / FINE)); b < Math.min(H, (z + rz * 2 - PLOT.z0) / FINE); b++) for (let a = Math.max(0, Math.floor((x - rx * 2 - PLOT.x0) / FINE)); a < Math.min(W, (x + rx * 2 - PLOT.x0) / FINE); a++) {
      const q = ((a * FINE + PLOT.x0 - x) / rx) ** 2 + ((b * FINE + PLOT.z0 - z) / rz) ** 2; blood[b * W + a] = Math.min(1, blood[b * W + a] + Math.exp(-q) * s);
    }
  };
  yield; for (const t of shape.tips) flush(t.at[0], t.at[2] + 2, 10, 13, .62);
  for (const j of shape.joints.slice(0, 4)) for (const p of [j[1], j[2]]) flush(p[0], p[2], 10, 7, .2);
  flush(-34, -40, 13, 30, .5); flush(30, -34, 14, 24, .38); for (const [x, z] of [[17, -93], [-5, -95], [-26, -86]]) flush(x, z, 11, 7, .42);
  const data = new Uint8Array(W * H * 4), byte = (x: number) => Math.round(255 * Math.min(1, Math.max(0, x)));
  for (let k = 0; k < W * H; k++) {if (k % 32768 === 0) yield; const q = k * 4; data[q] = byte(.7 + height[k]); data[q + 1] = byte(blood[k]); data[q + 2] = byte(vein[k]); data[q + 3] = byte(fold[k]);}
  const t = new THREE.DataTexture(data, W, H); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

const noise = `
float hh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float hn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 bumped(vec3 n,float h){vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),bx=cross(sy,n),by=cross(n,sx);float d=dot(sx,bx);return normalize(abs(d)*n-sign(d)*(dFdx(h)*bx+dFdy(h)*by));}`;

/** Living skin: its map, fine grain, and light that goes in and comes out again redder. Millimetres in the hand's own frame. */
export function skinMaterial(map: THREE.Texture, stir: {value: number[]}) {
  const m = new THREE.MeshPhysicalMaterial({color: 0xffffff, roughness: .55, specularIntensity: .62});
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, {uSkin: {value: map}, uStir: stir});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
attribute vec3 aTip; attribute vec2 aBend; uniform float uStir[5]; varying vec3 vHand,vTip,vOut;`).replace('#include <begin_vertex>', `#include <begin_vertex>
vHand=position;vTip=aTip;vOut=normal;transformed.y+=uStir[int(aBend.x)]*aBend.y*aBend.y;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D uSkin; varying vec3 vHand,vTip,vOut;${noise}
float skinHeight,nailMask,nailEdge;`).replace('#include <color_fragment>', `#include <color_fragment>
vec2 at=(vHand.xz-vec2(${PLOT.x0}.,${PLOT.z0}.))/vec2(${PLOT.w}.,${PLOT.d}.);
float palmar=smoothstep(-.25,.35,vOut.y),px=length(fwidth(vHand)),close=1.-smoothstep(.25,.9,px);
vec4 lines=texture2D(uSkin,at);float fold=lines.a*palmar,tops=smoothstep(6.,-22.,vHand.z);
float blotch=hn(vHand*.085+7.),speck=hn(vHand*.33),grain=hn(vHand*1.9);
// Palms are pale; the skin that sees the sun is browner.
vec3 pale=vec3(.60,.345,.235),brown=vec3(.47,.255,.155),red=vec3(.60,.225,.165);
vec3 skin=mix(brown,pale,palmar*mix(.55,1.,tops));
skin=mix(skin,red,clamp(lines.g*.55*palmar+(blotch-.5)*.55*tops+(speck-.5)*.22,0.,.75));
skin*=.94+.12*grain*close+.05*(blotch-.5);
skin=mix(skin,skin*vec3(.70,.83,.93),lines.b*palmar*.55);
skin*=mix(vec3(1.),vec3(.70,.56,.50),fold*(.42+.45*hn(vHand*.21+3.)));
// The nail: a rounded plate behind the free edge, with its pale half moon.
vec2 nl=vec2(vTip.x/.80,vTip.y);float back=smoothstep(.12,.42,-vTip.z);
float bed=-9.6+1.6*nl.x*nl.x,rim=4.6-2.6*nl.x*nl.x,aa=max(fwidth(nl.y),.12);
nailMask=smoothstep(-aa,aa,nl.y-bed)*smoothstep(aa,-aa,nl.y-rim)*smoothstep(1.02,.94,abs(nl.x))*back;
nailEdge=(smoothstep(1.3,.2,abs(nl.y-bed))+smoothstep(.16,.02,abs(abs(nl.x)-1.)))*back*step(bed-1.5,nl.y)*step(nl.y,rim);
vec3 nail=mix(vec3(.66,.40,.32),vec3(.72,.55,.46),smoothstep(bed+4.,bed+1.8,nl.y+nl.x*nl.x*1.6)*.6);nail=mix(nail,vec3(.74,.66,.55),smoothstep(rim-1.7,rim-1.1,nl.y));
skin=mix(skin*mix(1.,.72,clamp(nailEdge,0.,1.)),nail,nailMask);
diffuseColor.rgb=skin;
// Fine furrows everywhere, and the ridges a finger feels with.
float ridge=0.;{float r=length(vec2(vTip.x*7.5,(vTip.y+2.)*.8)),k=mix(vHand.z*.9+vHand.x*.35*sin(vHand.z*.05),r,smoothstep(-16.,-9.,vTip.y))*6.2832/.62;ridge=sin(k+2.*hn(vHand*.4))*(1.-smoothstep(.10,.24,px))*palmar*tops;}
skinHeight=((lines.r-.7)*palmar+(hn(vHand*vec3(1.1,1.1,1.5))*.05+hn(vHand*3.1)*.03*close)+ridge*.012)*(1.-nailMask)-clamp(nailEdge,0.,1.)*.18*(1.-nailMask);`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=mix(roughness+.10*(speck-.5)+.08*fold,.22,nailMask);`)
      .replace('#include <normal_fragment_maps>', `normal=bumped(normal,skinHeight*.001);`)
      // Light spreads beneath the skin: past the edge of the shade there is still red, then nothing.
      .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution );', `
vec3 soft=vec3(.34,.13,.08),wrap=max(vec3(0.),(vec3(dot(geometryNormal,directLight.direction))+soft)/(1.+soft));
reflectedLight.directDiffuse+=wrap*wrap/(wrap+.05)*1.03*directLight.color*BRDF_Lambert(material.diffuseContribution);`));
  };
  m.customProgramCacheKey = () => 'hand-skin'; return m;
}

/**
 * A shirt sleeve with its cuff turned up twice. It goes on over the elbow and up
 * to the visitor's own shoulder, beneath the place the case is looked at from:
 * so it leaves by the picture's edge, as one's own arm does, and its end is not
 * seen. Metres, in the hand's frame.
 */
export function sleeveGeometry(shape: HandShape, seed: number) {
  const rnd = mulberry32(seed), A = new THREE.Vector3(...shape.armway), start = new THREE.Vector3(1, 23, 4).addScaledVector(A, CUFF - 8), flat = new THREE.Vector3(A.x, 0, A.z).normalize();
  const elbow = start.clone().addScaledVector(A, 128), up = elbow.clone().add(new THREE.Vector3(flat.x * 60 + 26, 2, 165)), far = up.clone().add(new THREE.Vector3(38, -14, 270)), last = far.clone().add(new THREE.Vector3(36, 10, 330)), out = last.clone().add(new THREE.Vector3(34, 50, 640)), end = out.clone().add(new THREE.Vector3(20, 90, 1020));
  const path = new THREE.CatmullRomCurve3([start, start.clone().addScaledVector(A, 60), elbow, up, far, last, out, end].map(p => p.multiplyScalar(.001))), length = path.getLength() * 1000;
  // Along the arm (mm) and out from it: in from under the fold, round it, over the two turns, and on.
  const profile: [number, number][] = [[20, 33], [4, 36], [-1, 38], [-3, 40.5], [-1.5, 43.2], [4, 44.6], [14, 45], [24, 45.4], [31, 45.3], [34.5, 44.2], [35.5, 42.4], [36.5, 41.2]];
  // Fuller towards the shoulder, and closed there.
  const {smoothstep} = THREE.MathUtils;
  for (let d = 42; d < length; d += d < 620 ? 7 : d < 1200 ? 14 : 24) profile.push([d, (41 + Math.min(d, 150) * .065 + 34 * smoothstep(d, 300, 2300)) * Math.sqrt(1 - .98 * smoothstep(d, length - 160, length))]);
  const around = 72, position: number[] = [], uv: number[] = [], index: number[] = [], fade: number[] = [], p = new THREE.Vector3(), t = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3();
  const phase = Array.from({length: 8}, () => rnd() * 6.28);
  profile.forEach(([d, r], i) => {
    const s = Math.min(.999, Math.max(0, d) / length); path.getPointAt(s, p); path.getTangentAt(s, t); if (d < 0) p.addScaledVector(t, d * .001);
    u.set(0, 1, 0).cross(t).normalize(); w.crossVectors(t, u);
    for (let j = 0; j <= around; j++) {
      const a = j / around * Math.PI * 2, rolled = 1 - THREE.MathUtils.smoothstep(d, 34, 44), bend = Math.exp(-(((d - 135) / 48) ** 2));
      // Slack cloth: a few slanting folds, closer together in the crook of the elbow.
      const e = d + 22 * Math.sin(d * .019 + a + phase[7]) + 9 * Math.sin(d * .047 - a * 2 + phase[6]), full = .55 + .45 * Math.sin(d * .013 + a * 1 + phase[3]);
      const folds = Math.sin(a * 2 + e * .031 + phase[0]) * 2.2 + (Math.sin(a * 3 - e * .055 + phase[1]) * 1.3 + Math.sin(a * 5 + e * .09 + phase[2]) * .6) * full + bend * (Math.max(0, Math.sin(a)) * Math.sin(d * .30 + Math.sin(a * 2 + phase[3]) * 1.4) * 2.6)
        + Math.exp(-(((d - 360) / 110) ** 2)) * (.6 + .4 * Math.sin(a + 2.6)) * Math.sin(d * .062 + 1.5 * Math.sin(a + phase[1]) + .8 * Math.sin(a * 2 + d * .011 + phase[5])) * 4.2;
      const slack = Math.sin(a * 2 + phase[4]) * .7 + Math.sin(a * 5 + d * .05 + phase[5]) * .35 + Math.sin(a * 9 + phase[6] + d * .2) * .16;
      const q = r + folds * (1 - rolled) * (1 - .4 * smoothstep(d, 500, 1000)) + slack * rolled * (r > 39 ? 1 : .4), wide = 1.06;
      p.toArray(position, position.length); const k = position.length - 3;
      for (let c = 0; c < 3; c++) position[k + c] += (u.getComponent(c) * Math.cos(a) * q * wide + w.getComponent(c) * Math.sin(a) * q * .94) * .001;
      uv.push(a * 42, d + i * .001); fade.push(1 - smoothstep(d, length - 450, length - 40));
      if (i && j) {const b = position.length / 3 - 1, c = b - around - 1; index.push(c - 1, c, b - 1, c, b, b - 1);}
    }
  });
  const g = new THREE.BufferGeometry();
  const whole = profile.filter(([d]) => d < 120).length * around * 6;
  // Whoever looks into the sleeve from behind sees it dark before the arm begins.
  const row = profile.findIndex(([d]) => d > 100) * (around + 1), ring = position.length / 3, lining: number[] = [];
  for (let j = 0; j <= around; j++) {position.push(...position.slice((row + j) * 3, (row + j) * 3 + 3)); uv.push(0, 0); fade.push(0);}
  path.getPointAt(85 / length, p); position.push(...p.toArray()); uv.push(0, 0); fade.push(0);
  for (let j = 0; j < around; j++) lining.push(ring + j, ring + j + 1, ring + around + 1);
  for (const [name, a, n] of [['position', position, 3], ['uv', uv, 2], ['aFade', fade, 1]] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(a, n));
  const cuff = whole - around * 6; g.setIndex([...lining, ...index]); g.addGroup(0, lining.length + cuff, 0); g.addGroup(lining.length + cuff, index.length - cuff, 1); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i < profile.length; i++) {const a = i * (around + 1), b = a + around; for (let c = 0; c < 3; c++) {const m = (n.getComponent(a, c) + n.getComponent(b, c)) / 2; n.setComponent(a, c, m); n.setComponent(b, c, m);}}
  return g;
}

/** Looked at from the fingertips the arm lies behind itself: what little of it would still show past the elbow is left out. */
const AWAY = `vec3 along=(modelMatrix*vec4(.12,.05,.35,1.)).xyz-cameraPosition;
vFade*=1.-smoothstep(.955,.985,along.z/length(along))*smoothstep(260.,620.,uv.y);`;

/** How much of the sleeve is there: it thins out before its end, and where it comes too close to the eye. */
const fading = (s: {vertexShader: string}, more = '', near = true) => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aFade; varying float vFade,vNear; varying vec2 vCloth;').replace('#include <project_vertex>', `#include <project_vertex>\nvFade=aFade;vNear=${near ? 'max(smoothstep(.13,.36,length(mvPosition.xyz)),1.-smoothstep(125.,300.,uv.y))' : '1.'};${more}${near ? AWAY : ''}`);
};

/** Washed blue cotton. */
export function clothMaterial(fades: boolean) {
  const m = new THREE.MeshStandardMaterial({color: 0x70757a, roughness: .94, transparent: fades, depthWrite: !fades, side: fades ? THREE.FrontSide : THREE.DoubleSide});
  // (The part that fades does not hide what is behind it from the shading of corners.)
  m.onBeforeCompile = s => {
    fading(s, 'vCloth=uv;', fades);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying float vFade,vNear; varying vec2 vCloth;${noise}`).replace('#include <color_fragment>', `#include <color_fragment>
float px=length(fwidth(vCloth)),seen=1.-smoothstep(.12,.42,px);vec2 th=vCloth*6.2832/.62;
float over=step(0.,sin(th.x*.5)*sin(th.y*.5)),warp=abs(cos(th.x*.5)),weft=abs(cos(th.y*.5));
float slub=(1.-smoothstep(.5,2.2,px))*(hn(vec3(vCloth.x*.9,vCloth.y*.06,1.))+hn(vec3(vCloth.x*.05,vCloth.y*.9,5.))-1.);
diffuseColor.rgb*=1.+.20*slub+(over*.34-.17)*seen;diffuseColor.rgb*=.90+.2*hn(vec3(vCloth*.05,3.));
float seam=smoothstep(.5,.2,abs(vCloth.y-31.2))*step(.28,fract(vCloth.x/2.6));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.6,seam*.6);
${fades ? 'diffuseColor.a*=vFade*vNear;' : 'diffuseColor.rgb*=.26+.74*vFade*vFade;'}`).replace('#include <normal_fragment_maps>', `float weave=(mix(warp,weft,over)*.07*seen+slub*.05-smoothstep(.9,.0,abs(vCloth.y-31.2))*.25)*.001;normal=bumped(normal,weave);`);
  };
  m.customProgramCacheKey = () => 'hand-cloth' + fades; return m;
}

/** The depth of what can still be seen of it, drawn first: so it dissolves as one body, and shows no inside. */
export function hiddenMaterial() {
  const m = new THREE.MeshBasicMaterial({colorWrite: false});
  m.onBeforeCompile = s => {
    fading(s); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFade,vNear;').replace('#include <color_fragment>', 'if(vFade*vNear<.02)discard;');
  };
  m.customProgramCacheKey = () => 'hand-hidden'; return m;
}


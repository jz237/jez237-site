import * as THREE from 'three';
import {PLOT} from './HandField';
import type {Cloth, Painted} from './HandPaint';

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

/** Its numbers (see HandPaint) as three.js wants them. */
export function painted({data, width, height}: Painted) {
  const t = new THREE.DataTexture(data, width, height); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}
export function sleeveGeometry(c: Cloth) {
  const g = new THREE.BufferGeometry();
  for (const [name, a, n] of [['position', c.position, 3], ['uv', c.uv, 2], ['aFade', c.fade, 1]] as const) g.setAttribute(name, new THREE.BufferAttribute(a, n));
  g.setIndex(new THREE.BufferAttribute(c.index, 1)); g.addGroup(0, c.split, 0); g.addGroup(c.split, c.index.length - c.split, 1); g.computeVertexNormals();
  // (Each ring is closed: its first and last points are one and the same.)
  const n = g.attributes.normal; for (let i = 0; i < c.rows; i++) {const a = i * (c.around + 1), b = a + c.around; for (let k = 0; k < 3; k++) {const m = (n.getComponent(a, k) + n.getComponent(b, k)) / 2; n.setComponent(a, k, m); n.setComponent(b, k, m);}}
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


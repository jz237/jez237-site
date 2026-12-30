// A part of likeness-look.js: the small things that move on the table. The pins are one draw, everything there is only one or three of (you, bells, gate, goal, pins of light) is another.
import * as THREE from '../../../vendor/three.module.min.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
function pack(list) { // [geometry, kind of stuff 0..5, number of the part]
  const P = [], N = [], U = [], C = []; for (const [g, stuff, part] of list) { const q = g.index ? g.toNonIndexed() : g; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); for (let i = 0; i < q.attributes.position.count; i++) { U.push(stuff, part); } q.dispose(); g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); return g;
}
const lathe = (p, n) => new THREE.LatheGeometry(p.map(([r, y]) => new THREE.Vector2(r, y)), n);
// ---- pins: a glass head on a needle, and a paper cup that stands over the ones no comet may reach
export function createPins(gfx, cap) {
  const geo = pack([[new THREE.SphereGeometry(.24, 8, 6), 0, 0], [new THREE.CylinderGeometry(.035, .012, 1.25, 4, 1, true).translate(0, -.78, 0), 1, 0], [new THREE.CylinderGeometry(.30, .52, .95, 10, 1, true).translate(0, -.12, 0), 2, 1], [new THREE.CircleGeometry(.30, 10).rotateX(-Math.PI / 2).translate(0, .355, 0), 2, 1]]);
  const mesh = new THREE.InstancedMesh(geo, gfx.gMaterial({ name: 'like-pin', side: THREE.DoubleSide, attributes: 'in vec4 iK;', varyings: 'vec4 vK;', vertex: 'vK=iK; if(uv.y>.5)pos*=iK.y; else pos*=1.+.35*iK.z; pos.y+=.9*iK.z*iK.z;',
    surface: /* glsl */`float aw=vK.x,cu=vUv.x; if(cu>1.5){float n=vfbm(vObj*vec3(3.,9.,3.));float edge=smoothstep(.27,.33,vObj.y);s.albedo=vec3(.80,.74,.62)*(.8+.3*n);s.rough=.85;s.sss=.5;s.albedo=mix(s.albedo,vec3(.35,.09,.05),smoothstep(.03,.0,abs(vObj.y+.02)));} else if(cu>.5){s.albedo=vec3(.45,.44,.42);s.metal=.9;s.rough=.3;}
else{vec3 red=vec3(.80,.045,.028),grey=vec3(.27,.27,.29);float f=pow(1.-sat(dot(s.normal,V)),3.);s.albedo=mix(grey,red,aw);s.rough=.16;s.emissive=red*aw*(1.5+1.1*sin(uTime*5.+vSeed*40.)*aw)*(1.-.5*f)+vec3(1.,.9,.7)*vK.z*6.;}` }), cap);
  const k = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); k.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('iK', k); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false; mesh.count = 0; mesh.visible = false; mesh.userData.keep = true;
  const a = mesh.instanceMatrix.array; a.fill(0); let n = 0;
  return { mesh, begin() { n = 0; }, get full() { return n >= cap; },
    // awake 0..1, cup 0..1 how much of a cup, pop 0..1 the moment it is taken away
    put(p, s, awake, cup = 0, pop = 0) { if (n >= cap) return; const m = n * 16; a[m] = a[m + 5] = a[m + 10] = s; a[m + 15] = 1; a[m + 12] = p.x; a[m + 13] = p.y; a[m + 14] = p.z; const q = n * 4, d = k.array; d[q] = awake; d[q + 1] = cup; d[q + 2] = pop; n++; },
    end() { mesh.count = n; mesh.visible = n > 0; if (n) { mesh.instanceMatrix.clearUpdateRanges(); mesh.instanceMatrix.addUpdateRange(0, n * 16); mesh.instanceMatrix.needsUpdate = true; k.clearUpdateRanges(); k.addUpdateRange(0, n * 4); k.needsUpdate = true; } }, dispose() { mesh.dispose(); geo.dispose(); mesh.material.dispose(); } };
}
// ---- the few: part 0 you, 1 to 3 the bells, 4 the gate, 5 where to go, 6 to 9 the pins of light
export const PART = { ship: 0, bell: 1, gate: 4, goal: 5, light: 6 }, PARTS = 10;
export function createFew(gfx) {
  const L = [], M = 0 /* light */, B = 1 /* brass */, G = 2 /* gold that shows the way */, K = 3 /* card */, T = 4 /* your own hull */;
  // you: a little ship of light, a lantern between two vanes
  const flat = (p, y) => { const s = new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, z))); return new THREE.ExtrudeGeometry(s, { depth: y, bevelEnabled: false }).rotateX(-Math.PI / 2).translate(0, -y / 2, 0); };
  L.push([new THREE.SphereGeometry(.30, 12, 8).scale(.92, .86, 1.25).translate(0, 0, -.30), M, 0], [lathe([[.02, -.95], [.16, -.88], [.27, -.55], [.29, -.2], [.22, .1], [.06, .2]].map(([r, y]) => [r, y]), 10).rotateX(-Math.PI / 2), T, 0], [new THREE.TorusGeometry(.31, .035, 5, 14).translate(0, 0, -.12), B, 0]);
  for (const s of [-1, 1]) L.push([flat([[s * .24, .02], [s * 1.12, -.42], [s * 1.16, -.80], [s * .26, -.52]], .055), T, 0], [new THREE.BoxGeometry(.055, .30, .62).translate(s * 1.15, .03, .56), M, 0]);
  L.push([flat([[-.03, -.5], [.03, -.5], [.03, -1.0], [-.03, -1.0]], .5).translate(0, .16, 0), T, 0]);
  const bell = i => L.push([lathe([[.0, .56], [.08, .55], [.17, .44], [.21, .22], [.25, .0], [.36, -.20], [.37, -.27], [.30, -.27], [.18, -.05]], 12), B, i], [new THREE.SphereGeometry(.10, 8, 6).translate(0, -.30, 0), G, i], [new THREE.TorusGeometry(.10, .03, 5, 10).translate(0, .64, 0), B, i]); bell(1); bell(2); bell(3);
  // the gate: four flaps of a box round an opening; uv.x carries which one, the shader folds them
  for (let i = 0; i < 4; i++) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-.98, .98, 0, .98, .98, 0, .30, .0, .0, -.98, .98, 0, .30, .0, .0, -.30, .0, .0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); L.push([g, 10 + i, 4]); }
  L.push([new THREE.TorusGeometry(1.30, .07, 4, 4).rotateZ(Math.PI / 4), K, 4]);
  L.push([new THREE.ConeGeometry(.30, .62, 4).rotateX(Math.PI).translate(0, .95, 0), G, 5], [new THREE.TorusGeometry(.78, .045, 5, 24).rotateX(Math.PI / 2), G, 5]);
  for (let i = 0; i < 4; i++) L.push([new THREE.CylinderGeometry(.07, .10, 2.1, 8).translate(0, 1.05, 0), B, 6 + i], [lathe([[.62, .0], [.60, .14], [.34, .22], [.12, .42]], 14), B, 6 + i], [new THREE.SphereGeometry(.42, 12, 8).translate(0, 2.42, 0), M, 6 + i]);
  const geo = pack(L), A = Array.from({ length: PARTS }, () => new THREE.Vector4(0, 0, 0, 0)), Q = Array.from({ length: PARTS }, () => new THREE.Vector4(0, 0, 0, 1)), C = Array.from({ length: PARTS }, () => new THREE.Vector4(1, .8, .4, 1));
  const mesh = new THREE.Mesh(geo, gfx.gMaterial({ name: 'like-few', side: THREE.DoubleSide, uniforms: { uA: A, uQ: Q, uC: C, uFold: 0 }, uniformsGLSL: 'uniform vec4 uA[10],uQ[10],uC[10]; uniform float uFold;', vertexHead: 'vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}', varyings: 'vec4 vC2;',
    vertex: `int i=int(uv.y+.5); if(uv.x>9.5){ float n=uv.x-10.; float k=sat(uFold*4.-n),an=k*2.2; vec3 h=pos-vec3(0.,.98,0.); h=vec3(h.x,h.y*cos(an),h.y*sin(an)*(-1.)); pos=h+vec3(0.,.98,.02*n); nrm=vec3(0.,sin(an),cos(an)); float a=n*1.5707963; mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a)); pos.xy=r*pos.xy; nrm.xy=r*nrm.xy; } pos=uA[i].xyz+qr(uQ[i],pos*uA[i].w); nrm=qr(uQ[i],nrm); vC2=uC[i];`,
    surface: /* glsl */`float k=vUv.x; vec3 T=vC2.rgb; float on=vC2.a,f=sat(dot(s.normal,V));
if(k<.5){s.albedo=T*.3;s.rough=.3;s.emissive=mix(T,vec3(1.,.93,.80),.35*pow(f,3.))*on*(1.+1.6*f);}
else if(k<1.5){s.albedo=mix(vec3(.60,.36,.14),vec3(.95,.72,.38),f);s.metal=.9;s.rough=.30;s.emissive=T*on*(.022+.10*pow(1.-f,2.5));}
else if(k<2.5){s.albedo=vec3(.9,.6,.2);s.metal=.4;s.rough=.35;s.emissive=T*on*(.5+.5*f);}
else if(k<3.5||k>9.){float n=vfbm(vObj*5.);s.albedo=vec3(.60,.45,.28)*(.75+.5*n);s.rough=.85;s.emissive=T*on*.03;}
else{s.albedo=vec3(.95,.62,.26);s.metal=.55;s.rough=.32;s.emissive=T*on*(.10+.16*pow(1.-f,2.));}` }));
  mesh.frustumCulled = false; mesh.visible = false; mesh.userData.keep = true;
  return { mesh, put(i, p, s, q, c, k = 1) { A[i].set(p.x, p.y, p.z, s); if (q) Q[i].set(q.x, q.y, q.z, q.w); if (c) C[i].set(c.r, c.g, c.b, k); }, hide(i) { A[i].w = 0; }, fold(k) { mesh.material.uniforms.uFold.value = k; }, clear() { for (const a of A) a.w = 0; }, dispose() { geo.dispose(); mesh.material.dispose(); } };
}

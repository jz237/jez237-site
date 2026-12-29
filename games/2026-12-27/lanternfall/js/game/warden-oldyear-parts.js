// Small things of the Old Year: the drifts he heaps up, the clods he throws, and the light that comes in under the door.
import { THREE, TAU, rng, V3 } from './warden-kit.js';
function lump(seed, det, flat) { const g = new THREE.IcosahedronGeometry(1, det), P = g.attributes.position, r = rng(seed), k = [r() * 9, r() * 9, r() * 9], v = V3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const n = 1 + .16 * Math.sin(v.x * 3.1 + k[0]) * Math.sin(v.z * 2.7 + k[1]) + .10 * Math.sin(v.y * 5 + v.x * 4 + k[2]) + .05 * Math.sin(v.z * 11 + v.y * 9); v.multiplyScalar(n); if (flat) { v.y = Math.max(v.y * .85, -.25); } P.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); N.setXYZ(i, v.x * .7 + N.getX(i) * .3, v.y * .7 + N.getY(i) * .3, v.z * .7 + N.getZ(i) * .3); } return g; }
export function drift(gfx) {
  const g = lump(5, 4, true), I = new THREE.InstancedBufferAttribute(new Float32Array(12), 4); I.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aI', I); const mat = gfx.gMaterial({ name: 'year-drift', attributes: 'in vec4 aI;', varyings: 'vec4 vI;', vertex: 'vI=aI;', surface: /* glsl */`
vec3 p=vObj+vI.z*3.;float f=vnoise(p*6.),g=vnoise(p*1.7),str=vnoise(vec3(p.x*22.,p.y*4.,p.z*5.)),strw=smoothstep(.62,.72,str)*smoothstep(.35,.6,g+.1);vec3 n=s.normal;s.albedo=mix(vec3(.66,.73,.83),vec3(.88,.91,.96),sat(f+n.y*.4));s.albedo=mix(s.albedo,mix(vec3(.44,.30,.12),vec3(.80,.62,.30),f),strw*.85);s.rough=.7;s.sss=.6;s.normal=normalize(n+(vec3(f,g,vnoise(p*6.+7.))-.5)*.5);
float ck=smoothstep(.06+.05*vI.y,0.,abs(vnoise(p*1.8+4.)-.5))*vI.y;s.emissive+=vec3(1.,.72,.30)*ck*2.5+vec3(1.,.8,.5)*vI.x*.8;s.emissive+=vec3(1.,.78,.40)*.10*pow(1.-sat(dot(n,V)),2.);` });
  const m = new THREE.InstancedMesh(g, mat, 3); m.frustumCulled = false; m.count = 0; return m;
}
export function clod(gfx) {
  const m = new THREE.InstancedMesh(lump(9, 2, false), gfx.gMaterial({ name: 'year-clod', surface: /* glsl */`vec3 p=vObj;float f=vnoise(p*5.),st=smoothstep(.6,.7,vnoise(vec3(p.x*20.,p.y*4.,p.z*6.)));s.albedo=mix(mix(vec3(.10,.06,.035),vec3(.26,.17,.10),f),vec3(.74,.56,.26),st);s.rough=.9;s.normal=normalize(s.normal+(vec3(f,vnoise(p*5.+3.),vnoise(p*5.+7.))-.5)*.9);s.emissive+=vec3(1.,.48,.12)*(smoothstep(.10,0.,abs(vnoise(p*2.)-.5))*1.8+.35*pow(1.-sat(dot(s.normal,V)),2.));` }), 3); m.frustumCulled = false; m.count = 0; return m;
}
// A spark with a round glow and eight fine rays, always turned to the eye
export function small(gfx) {
  const g = new THREE.PlaneGeometry(2, 2); const m = new THREE.Mesh(g, gfx.fxMaterial({ name: 'year-small', ink: .25, side: THREE.DoubleSide, uniformsGLSL: 'uniform float uK,uS;', uniforms: { uK: 1, uS: 1 }, vertex: 'vec3 ce=M[3].xyz,to=normalize(uEye-ce),r1=normalize(cross(vec3(0.,1.,0.),to)),u1=cross(to,r1);pos=(r1*position.x+u1*position.y)*(7.6*uS);', fragment: /* glsl */`
vec2 q=vUv*2.-1.;float r=length(q),an=atan(q.y,q.x),core=exp(-r*r*110.)*10.,halo=exp(-r*4.6)*2.3,ray=pow(abs(cos(an*4.+uTime*.35)),60.)*exp(-r*5.5)*1.5+pow(abs(cos(an*4.-uTime*.22+.4)),90.)*exp(-r*7.)*1.1;float e=smoothstep(1.,.6,r);vec3 col=vec3(1.,.44,.07);c.rgb=((col+.4)*core+col*(halo+ray)*(.85+.25*sin(uTime*5.)))*e*uK*soft(1.2);c.a=sat(halo*.9)*e*uK*soft(1.2)*.6;` })); m.frustumCulled = false; m.renderOrder = 7; return m;
}

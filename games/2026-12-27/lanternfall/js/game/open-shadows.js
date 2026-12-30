// The shadows that rules and stories are made of: up to 40 dark shapes, laid on whatever is under them by the picture's own depth, one draw. The plain round shadows of ship and machines are not here: the light itself throws those (render/outdoors.js).
// G.shadows, only under an open sky (twists/daylight.js makes it). Everything is asked for again in each frame, and what is not is gone. Nothing is drawn where the sun is not.
//   of(p, out) -> metres along the light from p to where its shadow lies (out), or -1: p is in the shade, or there is nothing under it
//   lay(kind, pos, size, yaw, k, a, soft)   a shape that lies on the ground there. size: half its width in metres, k: how dark 0..1, a: what the kind makes of it, 0..1
//   cast(kind, p, size, roll, k, a, soft)   the shadow of something flat that hangs at p and faces the sun. -> metres, or -1
//   kinds: disc, ring (a: how wide the hole), hand (a: how far shut), moth (a: how far folded into a dart), bird (a: beat of its wings), strip (six times as long as wide), arc (the held note: a bow and its bead)
import * as THREE from '../../vendor/three.module.min.js';
import { clamp } from '../core/noise.js';
const MAX = 40, KIND = { disc: 0, ring: 1, hand: 2, moth: 3, bird: 4, strip: 5, arc: 6 }, v3 = () => new THREE.Vector3(), D = v3(), R = v3(), U = v3(), P = v3(), Y = new THREE.Vector3(0, 1, 0);
const VERT = /* glsl */`vec3 A=cross(iR.xyz,iU.xyz);vP=iP;vR=iR;vU=iU;vO=iO;pos=iP.xyz+(iR.xyz*position.x+iU.xyz*position.y)*iP.w*1.25+A*mix(iO.y,iO.z,position.z*.5+.5);nrm=A;M=mat4(1.);`;
// distances to flat shapes, all about as large as the unit circle, forward is +y
const HEAD = /* glsl */`
float cap(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 q=p-a,d=b-a;float t=clamp(dot(q,d)/dot(d,d),0.,1.);return length(q-d*t)-mix(r0,r1,t);}
float edge(vec2 p,vec2 a,vec2 b){vec2 e=normalize(b-a);return dot(p-a,vec2(e.y,-e.x));}
float tri(vec2 p,vec2 a,vec2 b,vec2 c){return max(edge(p,a,b),max(edge(p,b,c),edge(p,c,a)));}
float shape(vec2 p,float k,float a){
 if(k<.5)return length(p)-1.;
 if(k<1.5)return abs(length(p)-1.+.5*(1.-a))-.5*(1.-a);
 if(k<2.5){float d=cap(p,vec2(0.,-.62),vec2(0.,-.30),.24,.30);for(float i=0.;i<4.;i++){float w=(i-1.5)*.23*(1.-.65*a),l=(1.02-.10*abs(i-1.3))*(1.-.42*a);vec2 o=vec2((i-1.5)*.17,-.16),e=o+vec2(sin(w),cos(w))*l;vec2 h=mix(o,e,.55)+vec2(cos(w),-sin(w))*.05*(i-1.5);d=min(d,min(cap(p,o,h,.085,.072),cap(p,h,e-vec2(sin(w*2.)*.25,.2)*a,.072,.028)));}
  vec2 t=vec2(-.20,-.42);d=min(d,min(cap(p,t,vec2(-.52,-.12)+vec2(.2,.0)*a,.10,.075),cap(p,vec2(-.52,-.12)+vec2(.2,.0)*a,vec2(-.62,.22)+vec2(.45,.05)*a,.075,.03)));return d;}
 if(k<3.5){float w=mix(1.,.26,a),h=mix(.86,1.,a);p=vec2(abs(p.x)/w,p.y/h);return min(min(tri(p,vec2(.02,-.10),vec2(1.,.18),vec2(.82,.74)),tri(p,vec2(.02,-.10),vec2(.82,.74),vec2(.04,.22))),min(min(tri(p,vec2(.02,0.),vec2(.50,-.80),vec2(.66,-.28)),tri(p,vec2(.02,0.),vec2(.06,-.40),vec2(.50,-.80))),cap(p,vec2(0.,-.5),vec2(0.,.42),.05,.07)))*min(w,h);}
 if(k<4.5){p.x=abs(p.x);float y=.28*a*p.x;return min(cap(p,vec2(0.,-.40),vec2(0.,.42),.09,.05),max(abs(p.y-.05-y+.35*p.x*p.x)-.20*(1.-p.x),p.x-1.));}
 if(k<5.5){vec2 q=abs(p)-vec2(.16,1.);return max(q.x,q.y);}
 float r=length(p*vec2(1.,1.25)),b=abs(r-.92)-.075*(.35+.65*smoothstep(-.1,.7,p.y));return min(max(b,-p.y),length(p-vec2(0.,.02))-.13);}`;
const FRAG = /* glsl */`vec3 A=cross(vR.xyz,vU.xyz),q=uEye-V*sceneDist(suv)-vP.xyz;float d=dot(q,A);if(d<vO.y||d>vO.z)discard;vec2 u=vec2(dot(q,vR.xyz),dot(q,vU.xyz))/vP.w;float s=shape(u,vU.w,vO.x);float a=vR.w*(1.-smoothstep(-vO.w,vO.w,s))*smoothstep(vO.y,mix(vO.y,vO.z,.2),d)*(1.-smoothstep(mix(vO.y,vO.z,.8),vO.z,d));if(a<.004)discard;a*=.90;c=vec4(vec3(.010,.010,.022)*a,a);`;
export function createShadows(G) {
  const gfx = G.gfx, A = {}; let mesh = null, n = 0, stamp = -1;
  function build() {
    const g = new THREE.InstancedBufferGeometry(), b = new THREE.BoxGeometry(2, 2, 2); for (const k of ['position', 'normal', 'uv']) g.setAttribute(k, b.attributes[k]); g.setIndex(b.index); for (const k of ['iP', 'iR', 'iU', 'iO']) { A[k] = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); A[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, A[k]); } g.instanceCount = 0;
    mesh = new THREE.Mesh(g, gfx.fxMaterial({ name: 'open-shadows', side: THREE.BackSide, depthTest: false, attributes: 'in vec4 iP,iR,iU,iO;', varyings: 'vec4 vP; vec4 vR; vec4 vU; vec4 vO;', vertex: VERT, head: HEAD, fragment: FRAG })); mesh.name = 'open shadows'; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = -3; mesh.visible = false; mesh.userData.keep = true; gfx.fScene.add(mesh);
  }
  const put = (kind, p, size, k, a, d0, d1, soft) => { if (stamp !== G.time) { stamp = G.time; n = 0; } if (n >= MAX || !mesh) return; const i = n++; A.iP.setXYZW(i, p.x, p.y, p.z, size); A.iR.setXYZW(i, R.x, R.y, R.z, clamp(k)); A.iU.setXYZW(i, U.x, U.y, U.z, KIND[kind] ?? 0); A.iO.setXYZW(i, clamp(a), d0, d1, Math.max(.01, soft / size)); };
  const sun = p => G.twists.current?.sun?.(p) ?? G.open.sunAt(p);
  const S = {
    on: false, get count() { return stamp === G.time ? n : 0; },
    load() { if (!mesh) build(); S.on = true; n = 0; stamp = -1; },
    of(p, out) { if (!S.on || G.open.night > .5 || sun(p) < .5) return -1; D.copy(G.open.sun).negate(); const h = G.world.raycast(p, D, 420, 0); if (h < 0) return -1; out.copy(p).addScaledVector(D, h); return h; },
    lay(kind, pos, size, yaw = 0, k = .85, a = 0, soft = .35) { if (!S.on || !(k > .01)) return; P.copy(pos); P.y += 1.2; const l = sun(P); if (l < .05) return; R.set(-Math.cos(yaw), 0, Math.sin(yaw)); U.set(Math.sin(yaw), 0, Math.cos(yaw)); /* R x U is up */ const h = Math.max(3, size * .9); put(kind, pos, size, k * l, a, -h, h, soft); },
    cast(kind, p, size, roll = 0, k = .8, a = 0, soft = 0) { const h = S.of(p, P); if (h < 0) return -1; const s = G.open.sun; R.crossVectors(Y, s).normalize(); U.crossVectors(s, R); D.copy(s).negate(); /* the axis runs away from the sun: turn the pair so that R x U does too */ R.negate(); if (roll) { const c = Math.cos(roll), q = Math.sin(roll), x = R.x, y = R.y, z = R.z; R.multiplyScalar(c).addScaledVector(U, q); U.multiplyScalar(c); U.x -= x * q; U.y -= y * q; U.z -= z * q; } const w = Math.min(90, size * 1.4 / Math.max(.09, s.y) + 3); put(kind, p, size, k * clamp(1.25 - h / 320), a, Math.max(1, h - w), h + w, soft || .15 + h * .006); return h; },
    reset() { S.on = false; n = 0; stamp = -1; if (mesh) { mesh.visible = false; mesh.geometry.instanceCount = 0; } }
  };
  gfx.preRender.push(() => { if (!mesh) return; const on = S.on && n > 0 && !(G.time !== stamp && G.state === 'play'); mesh.visible = on; mesh.geometry.instanceCount = on ? n : 0; if (on) for (const k in A) A[k].needsUpdate = true; });
  return S;
}

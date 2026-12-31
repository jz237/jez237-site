// The light that comes through the mended side of the hall: three bars as thick as an arm where the pegs were, and then all of it, thirteen metres high and sixty long, with the dust of a hundred years turning in it.
// It is one box, laid along the light and drawn from behind; how much of it a look goes through is summed on the plane of the wall, so it has the shape of the hole all the way down. Where it falls is not its affair: that is the sun's own doing, for the wood is really gone.
import * as THREE from '../../../vendor/three.module.min.js';
import { PATCH } from '../../world/land/string-nodes.js';
import { damp } from '../../core/noise.js';
const [nx, , nz] = PATCH.n, LONG = 84, AT = [[-4.3, 4], [4.3, 4], [0, -4.3]], f = x => { const s = String(+x.toFixed(4)); return /[.e]/.test(s) ? s : s + '.'; };
// (u along the wall, v up, out from its middle into the hall) -> world
export const inWall = (u, v, w, out) => out.set(PATCH.pos[0] + u * nz + w * nx, PATCH.pos[1] + v, PATCH.pos[2] - u * nx + w * nz);
const HEAD = /* glsl */`
const vec3 HU=vec3(${f(nz)},0.,${f(-nx)}),HN=vec3(${f(nx)},0.,${f(nz)}),HC=vec3(${PATCH.pos.map(f).join(',')});
// how open the wall is at (u, v), seen from s metres down the light: the sun is half a degree wide, so the edges go soft
float open(vec2 q,float s,float wob){float so=.16+s*.011,d=9.;vec2 h[3]=vec2[3](${AT.map(a => `vec2(${a.map(f).join(',')})`).join(',')});for(int i=0;i<3;i++)d=min(d,length(q-h[i])-1.35*uOpen[i]+(1.-step(.01,uOpen[i]))*9.);
 float a=smoothstep(so,-so,d)*2.6; // and light in the joints between the boards, before they go
 float x=q.x/1.5,j=abs(fract(x)-.5)*1.5,sl=smoothstep(.10+so*.5,.02,j)*step(abs(q.x),5.6)*step(abs(q.y),6.2)*smoothstep(.35,.8,wob+.25*uBeam.y); a=max(a,sl*uBeam.y*.55);
 vec2 b=abs(q)-vec2(6.,6.5);float r=max(b.x,b.y)+(wob-.5)*1.3; a=max(a,smoothstep(so+.1,-so-.1,r+(1.-uOpen.w)*8.)*step(.01,uOpen.w)); return a;}`;
const FRAG = /* glsl */`
vec3 rd=-V,D=-uDir; float dn=1./dot(D,HN),end=min(sceneDist(suv),400.); vec3 e=uEye-HC; float s0=dot(e,HN)*dn,s1=dot(rd,HN)*dn; vec3 o=e-D*s0,g=rd-D*s1; vec2 q0=vec2(dot(o,HU),o.y),q1=vec2(dot(g,HU),g.y);
vec3 O=vec3(q0/vec2(7.4,8.2),(s0-${f(LONG / 2)})/${f(LONG / 2)}),R=vec3(q1/vec2(7.4,8.2),s1/${f(LONG / 2)}); R+=step(abs(R),vec3(1e-6))*1e-6; vec3 b0=(-1.-O)/R,b1=(1.-O)/R,lo=min(b0,b1),hi=max(b0,b1); float ta=max(max(lo.x,lo.y),max(lo.z,0.)),tb=min(min(hi.x,hi.y),min(hi.z,end)); if(tb<=ta)discard;
float n=uBeam.z,dt=(tb-ta)/n,j=ign(gl_FragCoord.xy+fract(uTime*7.13)*vec2(61.,37.)),sum=0.; for(float i=0.;i<16.;i++){if(i>=n)break;float t=ta+(i+j)*dt,s=s0+s1*t;vec2 q=q0+q1*t;
 float wob=vnoise(vec3(q*.55,3.)),smoke=vnoise(vec3(q.x*.33+uTime*.05,q.y*.33-uTime*.03,s*.12-uTime*.09))*.65+vnoise(vec3(q.x*.9-uTime*.07,q.y*.9,s*.30+uTime*.05))*.45,ray=vnoise(vec3(q*1.7,8.))*.6+vnoise(vec3(q*4.6,2.))*.4; sum+=open(q,s,wob)*(.10+2.2*smoke*smoke)*(.25+2.1*ray*ray)*smoothstep(1.,22.,t)*smoothstep(-1.,1.5,s)*(1.-.45*smoothstep(10.,${f(LONG)},s));}
float sd=max(dot(rd,uDir),0.),bk=max(-dot(rd,uDir),0.),a=1.-exp(-sum*dt*.075),sp=0.;
// dust that turns over and flashes: near by one sees each grain
for(float i=0.;i<4.;i++){float t=ta+(min(tb,ta+60.)-ta)*(i+.5)/4.;vec3 p=(uEye+rd*t+vec3(uTime*.22,uTime*.16,uTime*-.13)*(1.+i*.4))*(i<2.?1.5:.9)+i*5.7,c0=floor(p),r=h33(c0);float l=length(fract(p)-.5-(r-.5)*.6),px=t*.0018,s=s0+s1*t;sp+=step(.52,r.z)*smoothstep(.034+px,.0,l)*(.25+.75*pow(.5+.5*sin(uTime*(.8+2.*r.x)*uCalmH+r.y*40.),6.))*open(q0+q1*t,s,.5)*smoothstep(90.,10.,t);}
c.rgb=uHue.rgb*(a*(.66+.44*bk*bk+2.8*pow(sd,5.))+sp*4.6)*uBeam.x;`;
let kit = null;
function build(gfx) {
  const v4 = (...a) => ({ value: new THREE.Vector4(...a) }), u = { uOpen: v4(0, 0, 0, 0), uBeam: v4(0, 0, 14, 0), uDir: { value: new THREE.Vector3(0, 0, 1) }, uHue: { value: new THREE.Vector3(2.0, 1.12, .50) }, uCalmH: { value: 1 } };
  const g = new THREE.BoxGeometry(2, 2, 1).translate(0, 0, .5), m = new THREE.Mesh(g, gfx.fxMaterial({ name: 'hall-light', side: THREE.BackSide, depthTest: false, uniforms: u, uniformsGLSL: 'uniform vec4 uOpen,uBeam; uniform vec3 uDir,uHue; uniform float uCalmH;', head: HEAD, world: `w=vec4(vec3(${PATCH.pos.map(f).join(',')})+vec3(${f(nz)},0.,${f(-nx)})*position.x*7.4+vec3(0.,position.y*8.2,0.)-uDir*(position.z*${f(LONG)}),1.);`, fragment: FRAG }));
  m.name = 'light in the hall'; m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = -4; return { mesh: m, u };
}
export function hallLight(G) {
  const gfx = G.gfx; kit ||= build(gfx); const { mesh, u } = kit; gfx.fScene.add(mesh); u.uOpen.value.set(0, 0, 0, 0); u.uBeam.value.set(0, 0, gfx.quality === 'low' ? 7 : 14, 0); u.uCalmH.value = G.save.settings.reducedFlash || G.save.settings.reducedMotion ? 0 : 1; mesh.visible = true; let k = 0, power0 = 1;
  return {
    // pegs: how far each of the three holes is open 0..1, wide: the whole of it, seams: light between the boards
    set(pegs, wide, seams, dt, power = 1) { const o = u.uOpen.value; for (let i = 0; i < 3; i++) o.setComponent(i, damp(o.getComponent(i), pegs[i], 7, dt)); o.w = damp(o.w, wide, wide > o.w ? 5 : 20, dt); u.uDir.value.copy(G.open.sun); k = 1 - G.open.night; const p = G.gfx.camera.position; u.uBeam.value.x = k * (power0 = damp(power0, power, 3, dt)); u.uBeam.value.y = damp(u.uBeam.value.y, seams, 4, dt); mesh.visible = k > .01 && p.y < 10 && p.z > 60 && (o.x + o.y + o.z + o.w + seams > .01); },
    dispose() { mesh.removeFromParent(); }
  };
}

// A 600-second solar field. Use a cloud plane in world space for both
// the sky and its travelling shadow. All harmonics close on the film lap.
import * as T from 'three';
import { V, seed, clamp } from './math.js';
import { build, LIGHT, ONYX, INK, BRONZE, BRASS, TURNED } from './craft.js';
export const weather = /* glsl */ `
uniform sampler2D uCirrus;
uniform vec3 uLantern;
uniform float uHinge;
float cloudAt(vec2 p){
 float a=uTime*.010471975512;
 vec2 advect=vec2(uTime/600.,.038*sin(a*2.));
 vec2 st=p*.00623+vec2(.23,.377);
 vec2 r=vec2(cos(a),sin(a))*.029;
 vec2 uv=st+advect;
 // The dome itself is clamped at the poles; repeat its longitude
 // once while drifting the smaller basalt-noise sheet twice.
 float soft=texture2D(uCirrus,vec2(uv.x,.424+.244*sin(uv.y*3.6))).r;
 float change=texture2D(uStrata,st*1.578+2.*advect+r).r;
 float band=.5+.5*sin(p.x*.228-p.y*.161+3.*a+.74*sin(a*4.+p.y*.061));
 return smoothstep(.369,.807,soft*.51+change*.37+band*.205);
}
float sunshine(vec3 p){
 vec2 hit=p.xz+uSun.xz*((43.-p.y)/max(.09,uSun.y));
 return 1.141-.399*cloudAt(hit);
}
// Project the far clerestory through the entrance aperture and both
// moving leaves. cp: case-space across, height, distance into the court.
float cabinetLux(vec3 p){
 if(uWorld!=0.||uHinge<=.03)return 0.;
 vec3 cp=vec3(p.z-2.1,p.y,12.19-p.x);
 if(cp.z<-.011||cp.z>10.42||cp.y>2.781)return 0.;
 vec3 to=uLantern-cp;
 vec2 sill=cp.xy-to.xy*(cp.z/to.z);
 float w=.013+.029*cp.z;
 float limit=.909*(1.-cos(uHinge))-.042*sin(uHinge);
 vec2 tips=cp.xy-to.xy*((cp.z+.909*sin(uHinge))/to.z);
 float edge=min(min(.903-abs(sill.x),limit-abs(tips.x)),min(sill.y-.022,2.629-sill.y));
 float slit=smoothstep(-w,w,edge);
 // The blade is divided by a real pair of brass muntins. The
 // penumbra grows with the distance from the projecting door.
 float bars=smoothstep(.009,.032+w*.51,abs(abs(sill.x)-.552));
 return slit*(.728+.272*bars)*(.47+.53*smoothstep(.099,.861,uHinge));
}`;
const vertexShader =
  /* glsl */ `
uniform float uTime,uWorld;
uniform mat4 uShadowVP;
uniform highp sampler2DShadow uSunDepth;
uniform vec4 uCut,uCut2;
uniform vec3 uSun;
uniform sampler2D uStrata;
uniform float uDensity,uPixels;
attribute vec3 aDrift;
varying float alpha;
varying vec3 tint;
` +
  weather +
  /* glsl */ `
void main(){
 float t=uTime*.010471975512;
 float a=6.283185307*aDrift.x;
 float w=4.+floor(aDrift.y*5.);
 vec3 q=position+vec3(.24*sin(w*t+a)+.09*cos(21.*t-a),.391*cos((w+1.)*t+a)+.08*sin(17.*t+3.*a),.217*cos(w*t+a*2.));
 vec4 p=vec4(q,1.);
 vec4 eye=viewMatrix*p;
 gl_Position=projectionMatrix*eye;
 alpha=0.;tint=vec3(1.,.889,.682);gl_PointSize=1.;
 if(-eye.z<.185||-eye.z>20.||dot(uCut,p)<0.||dot(uCut2,p)<0.)return;
 vec3 u=(uShadowVP*p).xyz*.5+.5;
 float hit=0.;
 if(all(greaterThan(u,vec3(0.)))&&all(lessThan(u,vec3(1.))))hit=texture(uSunDepth,u);
 float amber=cabinetLux(q);
 float lit=max(amber,hit);
 if(lit<.42)return;
 float d=length(eye.xyz);
 float scale=(.00075+.0028*aDrift.z*aDrift.z)*uPixels/max(.32,d);
 gl_PointSize=clamp(1.18+scale,1.1,5.13);
 float fall=smoothstep(.285,1.4,d)*(1.-smoothstep(6.2,16.2,d));
 vec3 v=normalize(q-cameraPosition);
 float flash=pow(max(0.,cos(10.*a+t*(28.+floor(aDrift.z*24.)))),12.);
 alpha=fall*lit*uDensity*(.111+.119*flash+.126*max(0.,dot(v,uSun)))*min(1.,.46+scale);
 tint=mix(tint,vec3(1.,.726,.375),amber*.61);
}`;
const fragmentShader = /* glsl */ `
varying float alpha;
varying vec3 tint;
void main(){
 vec2 p=gl_PointCoord-.5;
 float a=alpha*(1.-smoothstep(.003,.237,dot(p,p)));
 if(a<.006)discard;
 gl_FragColor=vec4(tint,a);
}`;
const spans = {
  C: [12.07, 14.13, 14.18, 1760],
  N: [12.31, 17.2, 38.47, 3030],
  O: [9.81, 12.1, 9.81, 780],
  E: [9.92, 10.2, 14.3, 1012],
  G: [10.67, 15.4, 10.04, 1060],
};
export function air(r) {
  if (!spans[r.id] || r.motes) return;
  const [x, y, z, n] = spans[r.id],
    rng = seed(18737 + r.id.charCodeAt(0));
  const locations = [],
    drift = [];
  for (let i = 0; i < n; i++) {
    let p = V((2 * rng() - 1) * x, 0.56 + y * rng(), (2 * rng() - 1) * z);
    if (r.id === 'C' && i % 4 === 0) p.set(5.6 + 6.49 * rng(), 0.24 + 2.434 * rng(), 0.03 + rng() * 3.2);
    if (r.id === 'C' && i % 4 === 1) p.set(rng() * 7.2 - 3.18, 0.52 + 11.24 * rng(), -5.94 + 6.2 * rng());
    locations.push(...p.toArray());
    drift.push(rng(), rng(), rng());
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(locations, 3));
  geo.setAttribute('aDrift', new T.Float32BufferAttribute(drift, 3));
  const mat = new T.ShaderMaterial({
    uniforms: r.u,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const o = (r.motes = new T.Points(geo, mat));
  o.name = 'Sunlit lint • shadow tested';
  o.renderOrder = 109;
  o.userData.cast = false;
  o.visible = false;
  r.scene.add(o);
}

// The clerestory is centred in a bay of the nave. Its conjugate position
// is measured through the very same Gate.map used by the crossing eye.
export function lantern(rooms, gates) {
  const g = gates.keyhole,
    r = rooms.N;
  // Coordinates in the nave's entrance frame. An alabaster light behind
  // the grille, on the *nave* side of the seam, directed back at the door.
  const local = V(-0.863, 6.822, 8.838);
  const p = local.clone().applyMatrix4(g.m);
  const lamp = g.point(p).applyMatrix4(gates.cabinet.inv);
  rooms.C.u.uLantern.value.copy(lamp);
  build(r, 'Clerestory of the opening • paired louvres', (c) => {
    c.orient(p, g.q, () => {
      for (const j of [-1, 1]) {
        c.rod([j * 0.817, 0.16, 0], [j * 0.817, 19.121, 0], 0.017, BRONZE, 10);
        c.box(j * 0.82, 0, 0, 0.074, 0.939, 0.203, BRONZE, 0.007);
        c.box(0, j * 0.438, 0, 1.74, 0.061, 0.239, BRASS, 0.007);
        c.box(j * 0.479, 0, -0.117, 0.013, 0.849, 0.018, BRONZE, 0.002);
      }
      c.box(0, 0, 0.087, 1.713, 0.878, 0.098, ONYX, 0.004);
      c.box(0, 0, 0.023, 1.571, 0.818, 0.04, LIGHT, 0.006);
      for (let i = -2; i <= 2; i++) c.box(0, i * 0.138, -0.048, 1.59, 0.013, 0.083, BRASS, 0.003);
    });
  });
  build(rooms.C, 'Four hours of stone • threshold register', (c) => {
    const z = 2.085;
    for (let i = 0; i < 6; i++) {
      const x = 11.594 - 0.941 * i;
      c.box(x, -0.033, z, 0.937, 0.077, 1.491, INK, 0.004);
      for (const sign of [-1, 1]) {
        c.box(x, 0.006, z + 0.749 * sign, 0.936, 0.004, 0.012, BRASS, 0.001);
        c.box(x, 0.006, z + 0.679 * sign, 0.934, 0.003, 0.005, BRONZE, 0.001);
        c.drum(x - 0.414, 0.005, z + sign * 0.713, 0.014, 0.003, TURNED, 0.001, 20);
      }
      for (let k = -4; k <= 4; k++) {
        const span = k ? 0.039 : 0.093;
        c.box(x + k * 0.0941, 0.006, z - 0.68 + span * 0.5, k ? 0.003 : 0.006, 0.002, span, BRASS);
      }
    }
  });
  for (const room of Object.values(rooms)) air(room);
}

// Measure actual rendered light, including portals, without a synchronous
// readback. 48 weighted samples, separate light/dark time constants,
// 16-bit packed exposure in two channels of a one-pixel history.
export const photometer = /* glsl */ `
uniform sampler2D image,priorLux;
uniform float deltaLux;
void main(){
 float sum=0.,weight=0.;
 for(int y=0;y<6;y++)for(int x=0;x<8;x++){
   vec2 uv=(vec2(float(x),float(y))+vec2(.5))/vec2(8.,6.);
   vec2 p=uv-.5;
   float w=1./(1.+5.4*dot(p,p));
   vec3 s=texture2D(image,uv).rgb;
   float v=dot(s,vec3(.2126,.7152,.0722));
   sum+=w*log(max(.087,v));weight+=w;
 }
 float meter=exp(sum/weight);
 float need=clamp(log(.439/(meter+.013))*.433,-.214,.249);
 vec2 hist=texture2D(priorLux,vec2(.5)).rg;
 float prev=(hist.x+hist.y/255.)-.5;
 float amount=1.-exp(-max(0.,deltaLux)*(need<prev?1.63:.567));
 float k=deltaLux<0.?need:mix(prev,need,amount);
 float u=(k+.5)*255.;
 gl_FragColor=vec4(floor(u)/255.,fract(u),meter,1.);
}`;

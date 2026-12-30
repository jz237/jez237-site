// The air of the grove, one draw: bars of light between the trunks, marched through the very picture of depth that throws the shadows (render/outdoors-map.js), so every bar stands where its gap is; grains of dust that light up when they drift into one; and by night the fireflies, each to its own time, and all to one when a string sounds.
import { THREE, V, hash, TAU } from './string-kit.js';
const LOW = [-122, -13, -138], HIGH = [-12, 48, 8]; // the box it is in, metres of the world
export const LIT = /* glsl */`
uniform highp sampler2DShadow tSunMap; uniform sampler3D tSky; uniform mat4 uSunM; uniform vec4 uSkyN,uSunE,uAirK; uniform vec3 uSunD,uSunC; uniform float uMapOn;
float lit(vec3 p){vec3 q=((p-uVolO)/uSkyN.w+.5)/uSkyN.xyz;vec4 v=textureLod(tSky,q,0.);vec3 k=smoothstep(v.rgb-uSunE.y,v.rgb+uSunE.y,uSunE.xxx);float a=uAirK.z>.5?v.a:sat(k.x-k.y+k.z);if(uMapOn>.5&&a>.01){vec3 m=(uSunM*vec4(p,1.)).xyz;a*=textureLod(tSunMap,m,0.);}return a;}`; // how much of the sun a place has, 0..1: rock, clouds and what throws a shadow of its own
export const lights = U => { const d = U.tSunMap.value; if (d?.isDepthTexture && !d.version) d.needsUpdate = true; /* while a hollow is loaded everything is drawn once, before the sun has drawn its picture: give it its room now */ return Object.fromEntries(['tSunMap', 'tSky', 'uSunM', 'uSkyN', 'uSunE', 'uAirK', 'uSunD', 'uSunC', 'uMapOn'].map(k => [k, U[k]])); };
const OWN = 'uniform vec3 uLo,uHi; uniform float uNight,uFly,uSync,uSteps,uCalm;';
export function air(K, T, low) {
  const { G, gfx } = K, U = G.open?.passes?.U; if (!U) return { update() { }, dispose() { } }; const p = [], c = [], ix = [], at = K.at;
  for (let i = 0; i < 8; i++) { p.push((i & 1 ? HIGH : LOW)[0] - at.x, (i & 2 ? HIGH : LOW)[1] - at.y, (i & 4 ? HIGH : LOW)[2] - at.z); c.push(0, 0, 0); } for (const [a, b, d, e] of [[0, 2, 3, 1], [4, 5, 7, 6], [0, 4, 6, 2], [1, 3, 7, 5], [0, 1, 5, 4], [2, 6, 7, 3]]) ix.push(a, b, d, a, d, e);
  const flies = low ? 26 : 52, dust = low ? 50 : 150, home = []; for (let i = 0; i < flies + dust; i++) { const b = p.length / 3, fly = i < flies, t = T[Math.floor(hash(i, 1) * T.length)], a = hash(i, 2) * TAU, r = 1.5 + 5 * hash(i, 3), h = fly ? V(t[0] + Math.cos(a) * r - at.x, t[3] + .8 + 9 * hash(i, 4) ** 1.3 - at.y, t[1] + Math.sin(a) * r - at.z) : V(hash(i, 5), hash(i, 6), hash(i, 7)); if (fly) home.push(h); for (let k = 0; k < 4; k++) { p.push(h.x, h.y, h.z); c.push(fly ? 1 : 2, k, hash(i, 8)); } ix.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(p.length).fill(0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(p.length / 3 * 2).fill(0), 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix);
  const N = { uNight: { value: 0 }, uFly: { value: 0 }, uSync: { value: 0 } }, calm = G.save?.settings?.reducedFlash;
  const mat = K.mat('grove-air', () => gfx.fxMaterial({ name: 'string-grove-air', side: THREE.BackSide, depthTest: false, defines: { HAS_COLOR: 1 }, varyings: 'float vGlow; vec2 vQ', uniforms: { ...N, uLo: V(...LOW), uHi: V(...HIGH), uSteps: { value: low ? 5 : 10 }, uCalm: { value: calm ? 1 : 0 }, ...lights(U) },
    uniformsGLSL: OWN, vertexHead: 'uniform vec3 uVolO; ' + LIT, head: LIT,
    vertex: 'vGlow=0.;vQ=vec2(0.);', world: /* glsl */`
if(color.r>.5){int k=int(color.g+.5);vQ=vec2(k==1||k==2?1.:-1.,k>1?1.:-1.);vec3 o;float sz;
 if(color.r<1.5){o=w.xyz+vec3(sin(uTime*(.31+.3*color.b)+color.b*40.),.6*sin(uTime*(.43+.2*color.b)+color.b*71.),cos(uTime*(.27+.3*color.b)+color.b*17.))*1.6;float ph=mix(color.b,.0,uSync)+uTime*mix(.20+.14*color.b,.55,uSync),f=fract(ph);vGlow=uFly*mix(smoothstep(0.,.10,f)*smoothstep(.55,.14,f),.5,uCalm);sz=.19;}
 else{vec3 d=vec3(.3746,-.10,-.9272)*uTime*(.35+.5*color.b)+vec3(0.,.4*sin(uTime*.4+color.b*30.),0.);o=uEye+(fract(pos+(d-uEye)/44.)-.5)*44.;vec3 e=min(o-uLo,uHi-o);float in0=smoothstep(0.,9.,min(e.x,min(e.y,e.z))),ds=distance(o,uEye);vGlow=in0*(1.-uNight)*smoothstep(22.,14.,ds)*smoothstep(1.6,3.2,ds);if(vGlow>.01)vGlow*=lit(o)*(.35+.65*pow(sat(sin(uTime*(1.1+color.b*1.7)+color.b*90.)),6.));sz=.016+.014*color.b;}
 float dd=distance(o,uEye),mn=dd*.0016,s0=max(sz,mn);vGlow*=min(1.,sz*sz/(s0*s0)*1.6);if(vGlow<.003)s0=0.;vec3 rt=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);w.xyz=o+(rt*vQ.x*-1.+u*vQ.y)*s0*(color.r<1.5?3.2:1.6);}`,
    fragment: /* glsl */`
if(vCol.r>.5){float r=length(vQ);float d=smoothstep(1.,.0,r);if(sceneDist(suv)<vDepth)discard;c.rgb=vCol.r<1.5?(vec3(.62,1.,.16)*7.*smoothstep(.36,.05,r)+vec3(.30,.55,.07)*1.1*d*d)*vGlow:uSunC*.60*d*d*vGlow;}
else{vec3 rd=-V,iv=1./(rd+vec3(1e-5)),a=(uLo-uEye)*iv,b=(uHi-uEye)*iv,mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,mn.y),max(mn.z,0.)),t1=min(min(min(mx.x,mx.y),mx.z),sceneDist(suv));t1=min(t1,t0+95.);
 if(t1>t0+.2&&sceneDist(suv)>2.2){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(uTime*7.13)*vec2(47.,17.),vec2(.06711056,.00583715)))),S=0.,A=0.,h=(t1-t0)/uSteps;for(float i=0.;i<uSteps;i++){float t=t0+(i+j)*h;vec3 p=uEye+rd*t,e=min(p-uLo,uHi-p);float in0=smoothstep(0.,14.,min(e.x,e.z));if(in0<.01)continue;float q=in0*exp(-max(p.y-6.,0.)*.055)*exp(-t*.012);S+=lit(p)*q;A+=q;}
  float sd=dot(rd,uSunD);S=max(S-A*.30,0.)*1.4;/* only where more light than shade is on the way does one see a bar */S*=h*(.00035+.0016*pow(sat(sd*.5+.5),5.)+.0030*pow(sat(sd),16.));c.rgb=uSunC*S*mix(1.,.8,uNight);}}` }));
  const m = K.mesh(g, mat, { fx: true, keep: true, moves: true }); m.renderOrder = 2; m.name = 'air of the grove'; m.visible = false;
  // four of them are lamps as well, faint and green
  const lamps = low ? [] : [3, 17, 29, 41].map(i => ({ l: K.light(home[i].x, home[i].y, home[i].z, [.55, 1, .18], 0, 11), f: .20 + .14 * hash(i, 8), h: hash(i, 8) })); let sync = 0, night = -1; const off = G.events.on('string', () => { sync = 5; });
  return {
    update(dt) { m.visible = U.uMapOn.value > .5; /* not before there is a picture of depth to ask */ const n = G.open.night; if (n !== night) { night = n; N.uNight.value = n; } N.uFly.value = Math.max(0, n * 1.6 - .6); sync = Math.max(0, sync - dt); const k = N.uSync.value; N.uSync.value = k + ((sync > 0 ? 1 : 0) - k) * Math.min(1, dt * 2.5); for (const q of lamps) { const s = N.uSync.value, ph = q.h * (1 - s) + gfx.time * (q.f + (.55 - q.f) * s), f = ph - Math.floor(ph); q.l.power = N.uFly.value <= 0 ? 0 : N.uFly.value * .27 * (calm ? .5 : Math.min(1, f * 10) * Math.max(0, Math.min(1, (.55 - f) * 2.5))); } },
    dispose() { off(); for (const u of [N.uFly, N.uNight]) u.value = 0; }
  };
}

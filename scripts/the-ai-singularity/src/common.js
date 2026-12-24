// Shared state, uniforms and the lighting every near-world surface uses.
// Space: metres, car at the origin of Z, forward is -Z, right is +X, road surface y=0.
// Everything on the road is placed at z = -(d - s): d is road distance, s how far we've driven.
import * as THREE from 'three';

export const LANE = 1.75;            // our lane centre
export const v2 = (x = 0, y = 0) => new THREE.Vector2(x, y);
export const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const v4 = (x = 0, y = 0, z = 0, w = 0) => new THREE.Vector4(x, y, z, w);
const u = value => ({ value });

export const U = {
  uT: u(0), uClock: u(0), uS: u(0), uSpeed: u(0), uRes: u(v2(1920, 1080)),
  uCam: u(v3()), uFlip: u(1), uBend: u(v2()), uMotion: u(0),
  uHeadP: u(v3(LANE, .68, -2.1)), uHeadD: u(v3(0, -.03, -1)), uHeadI: u(v3()), uHeadS: u(null), uHeadVP: u(new THREE.Matrix4()),
  uLDir: u(v3(0, .05, 1)), uLCol: u(v3()), uLS: u(null), uLVP: u(new THREE.Matrix4()), uLSoft: u(1),
  uEnv: u(null), uEnvI: u(1), uAmb: u(v3(.004, .006, .010)),
  uFog: u(v4(.006, .12, 0, 0)), uFogC: u(v3(.004, .006, .010)),
  uWet: u(1), uRain: u(1), uWind: u(0), uLean: u(0),
  uSpot: u(v4(0, 0, 0, 0)), uSpotC: u(v3()),          // one local practical lamp (garage door, porch, window)
  uSpot2: u(v4(0, 0, 0, 0)), uSpot2C: u(v3()), uClear: u(v4(1e5, 1e5, 1e5, 1e5)), uCarSh: u(v4(LANE, 0, 0, 1)), uCarSrc: u(v4(0, 0, 0, 0)),
  uNoise: u(null), uNoise3: u(null), uSweep: u(v4(0, 0, 0, 0))
};

export const NOISE = /* glsl */`
float q2(float x){return x*x;}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
vec4 h41(float p){vec4 q=fract(vec4(p)*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
`;

// Lighting shared by near surfaces and by the volumetric march.
export const LIGHT = /* glsl */`
uniform vec3 uCam,uHeadP,uHeadD,uHeadI,uLDir,uLCol,uAmb,uFogC,uSpotC,uSpot2C;
uniform vec4 uFog,uSpot,uSpot2;uniform float uLSoft,uEnvI,uWet,uT,uClock;
uniform highp sampler2D uHeadS,uLS;uniform mat4 uHeadVP,uLVP;uniform samplerCube uEnv;
float sTap(highp sampler2D m,vec3 c,float b){vec2 r=vec2(textureSize(m,0));vec2 q=c.xy*r-.5,f=fract(q);vec2 o=(floor(q)+.5)/r,e=1./r;
 vec4 d=vec4(textureLod(m,o,0.).r,textureLod(m,o+vec2(e.x,0.),0.).r,textureLod(m,o+vec2(0.,e.y),0.).r,textureLod(m,o+e,0.).r);
 vec4 s=step(vec4(c.z-b),d);return mix(mix(s.x,s.y,f.x),mix(s.z,s.w,f.x),f.y);}
float headShadow(vec3 P){vec4 c=uHeadVP*vec4(P,1.);if(c.w<.4)return 1.;vec3 q=c.xyz/c.w*.5+.5;
 if(q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z>1.)return 1.;return sTap(uHeadS,q,.00035);}
// our own car, exactly: a body and a cabin, tested along the ray so the shadow stays true a mile out
uniform vec4 uCarSh,uCarSrc;float rbox(vec3 o,vec3 d,vec3 c,vec3 h){vec3 m=1./(d+vec3(1e-6)),n=m*(o-c),k=abs(m)*h;vec3 a=-n-k,b=-n+k;float t0=max(max(a.x,a.y),a.z),t1=min(min(b.x,b.y),b.z);return step(t0,t1)*step(0.,t1);}
float carShadow(vec3 P,float j){if(uCarSh.w<.5||abs(uLDir.y)>.8||(P.y>.45&&length(P-uCarSh.xyz)<8.))return 1.;vec3 c=uCarSh.xyz;if(abs(P.x-c.x)<.95&&abs(P.z-c.z)<2.45)return .15;float s=0.;for(int i=0;i<4;i++){float a=(j+float(i))*1.5708;vec3 d=uCarSrc.w>.5?normalize(uCarSrc.xyz+vec3(cos(a),sin(a),0.)*.045*fract(j*7.+float(i)*.37)-P):normalize(uLDir+vec3(cos(a),sin(a)*.5,sin(a))*.016*uLSoft*(.4+.6*fract(j*7.+float(i)*.37)));float cab=rbox(P,d,c+vec3(0.,1.14,.28),vec3(.70,.28,1.15));if(cab>.5&&d.z>.80){float t=(c.z+.45-P.z)/d.z;vec2 q=P.xy+d.xy*t-c.xy;float tr=(c.z+1.4-P.z)/d.z;vec2 w=P.xy+d.xy*tr-c.xy;float op=step(abs(q.x),.565)*step(.96,q.y)*step(q.y,1.325)*step(abs(w.x),.55)*step(.96,w.y)*step(w.y,1.32);vec2 h=(q-vec2(-.37,1.165))*vec2(1.2,.94);float hd=step(length(h),.122);hd=max(hd,step(abs(q.x+.37),.052)*step(q.y,1.10));hd=max(hd,step(length((q-vec2(-.37,.83))*vec2(.68,1.)),.205));cab=1.-op*(1.-hd);}s+=max(rbox(P,d,c+vec3(0.,.62,0.),vec3(.90,.34,2.42)),cab);}return 1.-s*.25;}
uniform vec4 uSweep;float sweep(vec3 P){if(uSweep.x<=0.)return 1.;vec2 q=P.xz*vec2(.0036,.0062)-uSweep.yz;float n=vn(q)*.6+vn(q*2.7+3.)*.28+vn(q*7.1)*.12;return mix(1.,.16+1.9*smoothstep(.36,.68,n),uSweep.x);}
float lightShadow(vec3 P,float j){vec3 q=(uLVP*vec4(P,1.)).xyz*.5+.5;
 if(q.x<.004||q.x>.996||q.y<.004||q.y>.996||q.z>1.||q.z<0.)return carShadow(P,j)*sweep(P);
 vec2 e=uLSoft/vec2(textureSize(uLS,0));float a=j*6.283,s=0.;
 for(int i=0;i<4;i++){float k=a+float(i)*1.5708;s+=sTap(uLS,q+vec3(vec2(cos(k),sin(k))*e*(.6+.6*float(i&1)),0),.0009);}
 return s*.25*carShadow(P,j)*sweep(P);}
// Old sealed-beam pattern: a hot low centre, a wide spill, a soft cutoff that lifts on the kerb side.
float beam(vec3 d){vec3 f=normalize(uHeadD);vec3 r=normalize(cross(f,vec3(0.,1.,0.)));vec3 up=cross(r,f);
 float z=dot(d,f);if(z<.02)return 0.;float ax=dot(d,r)/z,ay=dot(d,up)/z;
 float hot=exp(-(ax*ax/.018+(ay+.012)*(ay+.012)/.0011));float mid=exp(-(ax*ax/.11+(ay+.045)*(ay+.045)/.0075))*.42;
 float wide=exp(-(ax*ax/.75+(ay+.05)*(ay+.05)/.055))*.10;
 float cut=smoothstep(.075+.05*smoothstep(-.1,.5,ax),-.01,ay);
 float flute=1.+.10*sin(ax*61.)*exp(-ay*ay*60.);
 return (hot+mid)*mix(.16,1.,cut)*flute+wide*mix(.55,1.,cut);}
vec3 headAt(vec3 P,out vec3 L){vec3 a=P-uHeadP-vec3(-.62,0.,0.),b=P-uHeadP-vec3(.62,0.,0.);float ra=dot(a,a),rb=dot(b,b);
 float ia=beam(a)/(ra+.6),ib=beam(b)/(rb+.6);L=-normalize(a/ra+b/rb);return uHeadI*(ia+ib);}
float D_(float a2,float nh){float d=nh*nh*(a2-1.)+1.;return a2/(3.14159*d*d+1e-7);}
float V_(float a,float nl,float nv){float k=a*.5;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k)+1e-4);}
struct Surf{vec3 al;vec3 n;float r;float m;float ao;vec3 em;float a;float tr;float cl;};
vec3 lobe(Surf s,vec3 V,vec3 L,vec3 E,float soft){vec3 H=normalize(V+L);float nl=clamp((dot(s.n,L)+soft)/(1.+soft),0.,1.),nv=max(dot(s.n,V),.03),nh=max(dot(s.n,H),0.);
 float a=max(s.r*s.r,.003)+soft*.25;vec3 f0=mix(vec3(.04),s.al,s.m);vec3 F=f0+(1.-f0)*pow(1.-max(dot(V,H),0.),5.);
 vec3 sp=F*min(D_(a*a,nh)*V_(a,nl,nv),40.);
 float back=clamp((dot(-s.n,L)+.3)/1.3,0.,1.)*s.tr;
 vec3 o=E*(nl*(s.al*(1.-s.m)*.3183*(1.-F)+sp)+back*s.al*.3183);
 if(s.cl>0.){float d=min(D_(.0009,max(dot(s.n,H),0.))*V_(.03,nl,nv),60.);o+=E*nl*s.cl*(.04+.96*pow(1.-max(dot(V,H),0.),5.))*d;}
 return o;}
vec3 practical(vec3 P,vec4 q,vec3 c,out vec3 L){vec3 d=q.xyz-P;float r=dot(d,d);L=d*inversesqrt(r);float k=clamp(1.-r/(q.w*q.w+1e-4),0.,1.);return c*k*k/(r+.05);}
vec3 shade(Surf s,vec3 P,vec3 V,float j){vec3 L;vec3 o=s.em;
 vec3 E=headAt(P,L);if(E.x+E.y>1e-5)o+=lobe(s,V,L,E*headShadow(P+s.n*.02),0.);
 if(uLCol.x>1e-5){float sh=lightShadow(P+s.n*.05,j);o+=lobe(s,V,uLDir,uLCol*sh,.12);if(uCarSrc.w>.5)o+=uLCol*sh*s.al*(1.-s.m)*.38*max(s.n.y,0.);}
 if(uSpot.w>0.){vec3 e=practical(P,uSpot,uSpotC,L);o+=lobe(s,V,L,e,.1);}
 if(uSpot2.w>0.){vec3 e=practical(P,uSpot2,uSpot2C,L);o+=lobe(s,V,L,e,.1);}
 float nv=max(dot(s.n,V),0.);vec3 f0=mix(vec3(.04),s.al,s.m);vec3 Fr=f0+(max(vec3(1.-s.r),f0)-f0)*pow(1.-nv,5.);
 vec3 dif=textureLod(uEnv,s.n,6.).rgb*uEnvI;vec3 R=reflect(-V,s.n);vec3 spc=textureLod(uEnv,R,s.r*6.5).rgb*uEnvI;
 float up=s.n.y*.5+.5;if(uCarSrc.w>.5){float eo=mix(.05,1.,carShadow(P,j));dif*=eo;spc*=eo;}
 o+=s.ao*((uAmb*(.35+up)+dif*.55)*s.al*(1.-s.m)+(spc*mix(1.,smoothstep(-.35,.15,R.y),.75)+uAmb*.6)*Fr);
 if(s.cl>0.)o+=s.ao*s.cl*textureLod(uEnv,R,.6).rgb*uEnvI*(.04+.96*pow(1.-nv,5.));
 return o;}
float fogAmt(vec3 P){vec3 d=P-uCam;float l=length(d);float h=uFog.y;float y0=max(uCam.y,0.),dy=d.y;
 float k=abs(dy)>.01?(1.-exp(-h*dy))/(h*dy):1.;return 1.-exp(-uFog.x*exp(-h*y0)*k*l);}
vec3 fogColor(vec3 dir){float c=max(dot(dir,uLDir),0.);return uFogC+textureLod(uEnv,normalize(dir+vec3(0.,.12,0.)),4.5).rgb*uEnvI*.35+uLCol*(pow(c,10.)*.022+pow(c,3.)*.008+.0015);}
vec3 fogged(vec3 c,vec3 P){float f=fogAmt(P);return mix(c,fogColor(normalize(P-uCam)),f);}
`;

const VERT_HEAD = /* glsl */`
uniform float uFlip,uT,uClock,uS,uWind,uSpeed;uniform vec2 uBend;uniform vec3 uCam;
varying vec3 vP,vN,vTg;varying vec2 vUv;varying vec4 vC;
#ifdef SHADOW
varying float vDz;
#endif
vec3 bend(vec3 p){float z=p.z;p.y+=uBend.y*z*z;p.x+=uBend.x*z*z;return p;}
`;

/**
 * Build a near-world material.
 * o.vert: GLSL run before projection. Can edit P (world position), N, T, vUv, vC. Has instance attributes declared in o.attr.
 * o.surf: GLSL that fills Surf s from vP, vN, vUv, vC. May discard.
 */
export function mat(o) {
  const uniforms = { ...U, ...(o.uniforms || {}) };
  const attr = o.attr || '';
  const vertexShader = `${o.head || ''}
${NOISE}${VERT_HEAD}${o.uni || ''}
attribute vec4 tangent;${attr}
void main(){vUv=uv;vC=vec4(0.);
 mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=modelMatrix*instanceMatrix;
#endif
 vec3 P=(M*vec4(position,1.)).xyz;vec3 N=mat3(M)*normal;vec3 T=mat3(M)*tangent.xyz;
 ${o.vert || ''}
 vP=P;vN=N;vTg=T;
#ifdef SHADOW
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
#else
 vec3 W=P;W.y*=uFlip;
 ${o.noBend ? '' : 'W=bend(W);'}
 gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);if(uFlip<0.)gl_Position.x*=-1.;
#endif
}`;
  const frag = sh => `precision highp float;precision highp int;
uniform float uFlip,uS,uSpeed,uWind,uRain;varying vec3 vP,vN,vTg;varying vec2 vUv;varying vec4 vC;
${NOISE}${LIGHT}${o.uni || ''}
vec3 tn(sampler2D m,vec2 uv,vec3 n,vec3 t,float k){vec3 b=cross(n,t);vec3 q=texture2D(m,uv).xyz*2.-1.;q.xy*=k;return normalize(t*q.x+b*q.y+n*max(q.z,.2));}
vec3 frameT(vec3 n){vec3 q0=dFdx(vP),q1=dFdy(vP);vec2 s0=dFdx(vUv),s1=dFdy(vUv);vec3 t=q0*s1.y-q1*s0.y;t-=n*dot(n,t);return normalize(t+1e-9);}
${o.fn || ''}
void main(){
 if(uFlip<0.&&vP.y<-.01)discard;
 vec3 V=normalize(uCam*vec3(1.,uFlip,1.)-vP);
 Surf s;s.al=vec3(.5);s.n=normalize(vN);if(!gl_FrontFacing)s.n=-s.n;s.r=.8;s.m=0.;s.ao=1.;s.em=vec3(0.);s.a=1.;s.tr=0.;s.cl=0.;
 float jit=h21(gl_FragCoord.xy);
 {${o.surf || ''}}
 ${sh ? 'gl_FragColor=vec4(gl_FragCoord.z);' : `
 vec3 c=shade(s,vP,V,jit);
 ${o.post || ''}
 ${o.noFog ? '' : 'c=fogged(c,vP*vec3(1.,uFlip,1.));'}
 gl_FragColor=vec4(min(c,vec3(400.)),s.a${o.still ? '*8.' : ''});`}
}`;
  const m = new THREE.ShaderMaterial({ vertexShader, fragmentShader: frag(false), uniforms, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent, depthWrite: o.depthWrite ?? true, defines: { ...(o.defines || {}) } });
  if (o.a2c) m.alphaToCoverage = true;
  if (o.blending) m.blending = o.blending;
  if (o.noShadow !== true) {
    // a solid thing's shadow needs only its shape: no lighting code, and one shared program for everything that does not move its own vertices
    const holes = /discard/.test((o.surf || '') + (o.fn || '')); const vs = holes || o.vert ? vertexShader : vertexShader.replace(o.uni || '\u0000', '').replace(o.attr || '\u0000', '').replace(o.head || '\u0000', '');
    m.userData.shadow = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: holes ? frag(true) : 'precision highp float;void main(){gl_FragColor=vec4(gl_FragCoord.z);}', uniforms, side: o.shadowSide ?? THREE.DoubleSide, defines: { ...(o.defines || {}), SHADOW: 1 } });
  }
  return m;
}

/** Standard scanned-material surface: albedo, normal and arm (ao, rough, metal). */
export function pbr(t, o = {}) {
  const k = o.scale || 1;
  return mat({
    ...o,
    uniforms: { tA: u(t.diff), tN: u(t.nor), tR: u(t.arm), ...(o.uniforms || {}) },
    uni: 'uniform sampler2D tA,tN,tR;' + (o.uni || ''),
    surf: `vec2 uv=vUv*${k.toFixed(3)};vec3 tt=frameT(s.n);vec3 arm=texture2D(tR,uv).xyz;s.al=texture2D(tA,uv).rgb;s.al*=s.al;s.n=tn(tN,uv,s.n,tt,${(o.bump ?? 1).toFixed(2)});
 s.ao=arm.x;s.r=clamp(arm.y*${(o.rough ?? 1).toFixed(2)},.05,1.);s.m=${o.metal === undefined ? 'arm.z' : o.metal.toFixed(2)};${o.tint ? `s.al*=vec3(${o.tint.map(x => x.toFixed(3)).join(',')});` : ''}` + (o.surf || '')
  });
}

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const smoother = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
/** Smooth keyed value: key(t, [t0,v0], [t1,v1], …); scalars or arrays; monotone cubic so nothing overshoots. */
export function key(t, ...k) {
  if (t <= k[0][0]) return k[0][1];
  const n = k.length; if (t >= k[n - 1][0]) return k[n - 1][1];
  let i = 0; while (t > k[i + 1][0]) i++;
  if (Array.isArray(k[0][1])) return k[0][1].map((_, c) => key(t, ...k.map(q => [q[0], q[1][c]])));
  const S = j => (k[j + 1][1] - k[j][1]) / (k[j + 1][0] - k[j][0]);
  const M = j => { if (j === 0 || j === n - 1) return 0; const a = S(j - 1), b = S(j); if (a * b <= 0) return 0; const w1 = 2 * (k[j + 1][0] - k[j][0]) + k[j][0] - k[j - 1][0], w2 = k[j + 1][0] - k[j][0] + 2 * (k[j][0] - k[j - 1][0]); return (w1 + w2) / (w1 / a + w2 / b); };
  const h = k[i + 1][0] - k[i][0], x = (t - k[i][0]) / h, x2 = x * x, x3 = x2 * x;
  return (2 * x3 - 3 * x2 + 1) * k[i][1] + (x3 - 2 * x2 + x) * h * M(i) + (-2 * x3 + 3 * x2) * k[i + 1][1] + (x3 - x2) * h * M(i + 1);
}
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

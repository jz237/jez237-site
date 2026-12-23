// The workshop, lit by light that was worked out in advance: two baked layers (the lamp, the Light at the open end) that the
// film turns up and down, a picture of the room for the metal to reflect, and real shadows from the lamp for what moves.
import * as THREE from 'three';
import { U, mat, v3, v4 } from './common.js';
const u = value => ({ value });
export const LAMP = v3(-2.92, 2.27, .30);
const gun = async f => new Response((await fetch(f)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();

export async function loadBench(base, r) {
  const B = base + 'bench/', J = f => fetch(B + f).then(q => q.json()); const tl = new THREE.TextureLoader(), an = Math.min(16, r.capabilities.getMaxAnisotropy());
  const [wj, ej, lj, aj, mj, wb, eb, lb, ab, mb] = await Promise.all([...['workshop', 'engine', 'engine_lo', 'arm', 'arm_lo'].map(n => J(n + '.json')), ...['workshop', 'engine', 'engine_lo', 'arm', 'arm_lo'].map(n => gun(`${B}${n}.bin.gz`))]);
  const names = new Set(); for (const m of wj.mats) for (const k of 'drn') m[k] && names.add(m[k]); for (const g of ['bench', 'room']) for (const l of ['lampD', 'lampI', 'door']) names.add(`lm_${g}_${l}`); names.add('probe_lamp').add('probe_door');
  const T = {}; await Promise.all([...names].map(async n => { const t = await tl.loadAsync(`${B}${n}.webp`); t.colorSpace = THREE.NoColorSpace; const lm = /^lm_|^probe_/.test(n); t.wrapS = t.wrapT = lm ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; if (/^probe/.test(n)) t.wrapS = THREE.RepeatWrapping; t.anisotropy = lm ? 4 : an; t.flipY = !/^lm_/.test(n); T[n] = t; }));
  // the room as a cube with a full chain of blurred copies
  const cube = n => { const rt = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); const s = new THREE.Scene(), m = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 2), new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, uniforms: { t: u(T[n]), k: u(wj.range[n]) }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;uniform float k;varying vec3 d;void main(){vec3 q=normalize(d);vec2 uv=vec2(atan(q.x,-q.z)/6.2831853+.5,asin(clamp(q.y,-1.,1.))/3.14159265+.5);vec3 c=texture2D(t,uv,0.).rgb;gl_FragColor=vec4(c*c*k,1.);}' })); m.frustumCulled = false; s.add(m); const c = new THREE.CubeCamera(.1, 10, rt); const tm = r.toneMapping; r.toneMapping = THREE.NoToneMapping; c.update(r, s); r.toneMapping = tm; T[n].dispose(); return rt.texture; };
  return { wj, wb, T, eng: [[ej, eb], [lj, lb]], arm: [[aj, ab], [mj, mb]], cubeL: cube('probe_lamp'), cubeD: cube('probe_door') };
}

const FN = /* glsl */`
uniform samplerCube uPL,uPD;uniform vec3 uGo,uLp;uniform float uLa,uDo;uniform vec4 uEng[13];uniform float uHot[13];
const vec3 PP=vec3(-2.99,1.24,.42);
// where a reflected ray really lands: the bench top, or the walls
vec3 land(vec3 p,vec3 d){vec3 q=1./(d+vec3(1e-5));vec3 a=(vec3(-3.65,0.,-7.5)-p)*q,b=(vec3(4.6,3.72,7.5)-p)*q;vec3 m=max(a,b);float t=min(min(m.x,m.y),m.z);if(d.y<-.001){float s=(.94-p.y)/d.y;vec3 h=p+d*s;if(s>0.&&h.x>-3.63&&h.x<-2.69&&h.z>-2.2&&h.z<1.36)t=min(t,s);}return p+d*min(t,12.)-PP;}
vec3 room(vec3 p,vec3 d,float r){vec3 v=land(p,d);float l=r*(1.7-.7*r)*7.5;return textureLod(uPL,v,l).rgb*uLa+textureLod(uPD,v,l).rgb*uDo;}
vec3 irr(vec3 n){return textureLod(uPL,n,7.2).rgb*uLa+textureLod(uPD,n,7.2).rgb*uDo;}
vec3 lampE(vec3 P,out vec3 L){vec3 d=uLp-P;float r2=dot(d,d);L=d*inversesqrt(r2);return vec3(1.,.69,.40)*9.95*uLa*smoothstep(.38,.62,L.y)/r2;}
float lampS(vec3 P,float j){vec4 c=uHeadVP*vec4(P,1.);if(c.w<.1)return 1.;vec3 q=c.xyz/c.w*.5+.5;if(q.x<.002||q.x>.998||q.y<.002||q.y>.998)return 1.;float z=q.z,s=0.,bl=0.,n=0.;float a=j*6.283;
 for(int i=0;i<6;i++){float k=a+float(i)*2.4;vec2 o=vec2(cos(k),sin(k))*.0065*sqrt((float(i)+.5)/6.);float d=textureLod(uHeadS,q.xy+o,0.).r;if(d<z-.0006){bl+=d;n+=1.;}}
 if(n<.5)return 1.;bl/=n;float nr=.35,fa=3.2;float lz=nr*fa/(fa-z*(fa-nr)),lb=nr*fa/(fa-bl*(fa-nr));float w=clamp((lz-lb)/lb*.055/(2.*1.25*lz)*1.0,.0006,.012);
 for(int i=0;i<12;i++){float k=a+float(i)*2.4;vec2 o=vec2(cos(k),sin(k))*w*sqrt((float(i)+.5)/12.);s+=sTap(uHeadS,vec3(q.xy+o,z),.0005);}return s/12.;}
`;
const UN = 'varying vec2 vL;';
export class Bench {
  constructor(D, N) {
    this.D = D; this.N = N; this.u = { uPL: u(D.cubeL), uPD: u(D.cubeD), uGo: u(v3()), uLp: u(v3()), uLa: u(1), uDo: u(1), uEng: u(Array.from({ length: 13 }, () => v4())), uHot: u(new Float32Array(13)) }; this.g = new THREE.Group(); this._room();
  }
  _room() {
    const { wj, wb, T } = this.D; const mats = Object.fromEntries(wj.mats.map(m => [m.name, m])); const f3 = a => `vec3(${a.map(x => x.toFixed(4)).join(',')})`;
    for (const [g, e] of Object.entries(wj.mesh)) {
      const [op, on, ou, ol, oi] = e.off; const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(wb, op, e.n * 3), 3)); q.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(wb, on, e.n * 4), 4, true)); q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(wb, ou, e.n * 2), 2)); q.setAttribute('aL', new THREE.BufferAttribute(new Uint16Array(wb, ol, e.n * 2), 2, true)); q.setIndex(new THREE.BufferAttribute(new Uint32Array(wb, oi, e.i), 1));
      const M = []; e.groups.forEach(([n, st, c], i) => {
        q.addGroup(st, c, i); const m = mats[n], R = k => wj.range[`lm_${g}_${k}`].toFixed(4);
        M.push(mat({ noBend: true, noFog: true, attr: 'attribute vec2 aL;', uni: UN + (m.d ? 'uniform sampler2D tA;' : '') + (m.n ? 'uniform sampler2D tN;' : '') + (m.r ? 'uniform sampler2D tR;' : '') + 'uniform sampler2D l0,l1,l2;', vert: 'vL=aL;', fn: FN,
          uniforms: { ...this.u, tA: u(T[m.d]), tN: u(T[m.n]), tR: u(T[m.r]), l0: u(T[`lm_${g}_lampD`]), l1: u(T[`lm_${g}_lampI`]), l2: u(T[`lm_${g}_door`]) },
          surf: `vec2 uv=vUv*${m.scale.toFixed(4)};${m.d ? `vec3 a=texture2D(tA,uv).rgb;s.al=a*a*(.55+.45*a)*${f3(m.tint)};` : `s.al=${f3(m.col)};`}${m.r ? `vec3 q=texture2D(tR,uv).xyz;s.r=clamp(q.y*${m.rk.toFixed(3)},.06,1.);s.m=${m.metalTex ? 'q.z' : m.metal.toFixed(2)};` : `s.r=${m.rough.toFixed(3)};s.m=${m.metal.toFixed(2)};`}${m.n ? 's.n=tn(tN,uv,s.n,frameT(s.n),1.);' : ''}${n === 'top' ? `float dv=length(vP-uCam);float cl=smoothstep(1.1,.18,dv);if(cl>0.){vec2 w=(vP-uGo).zx;float g1=fbm(vec2(w.x*26.,w.y*620.)+vn(w*vec2(9.,40.))*3.),g2=vn(vec2(w.x*90.,w.y*2600.)),po=smoothstep(.70,.82,vn(vec2(w.x*60.,w.y*1900.)));s.al*=mix(1.,(.62+.62*g1)*(.86+.28*g2)*(1.-.45*po),cl);s.r=clamp(s.r+cl*(.16*(g1-.5)+.18*po),.1,1.);s.n=normalize(s.n+vec3((vn(vec2(w.x*60.,w.y*1300.))-.5)*.30+(g2-.5)*.22,0.,0.)*cl);vec3 a2=texture2D(tA,uv*5.7).rgb;s.al*=mix(vec3(1.),.55+.9*a2,cl*.6);}` : ''}`,
          post: `vec3 ng=normalize(vN);vec2 lu=vec2(vL.x,1.-vL.y);vec3 A=texture2D(l0,lu).rgb,B=texture2D(l1,lu).rgb,D=texture2D(l2,lu).rgb;A*=A*${R('lampD')};B*=B*${R('lampI')};D*=D*${R('door')};
 vec3 p=vP-uGo;float occ=1.,far_=1.;vec3 core=vec3(0.);
 // whatever stands on the bench takes light from the wood around its foot, and a running engine gives some back
 for(int i=0;i<13;i++){vec4 E=uEng[i];if(E.w<=0.)continue;vec3 q=p-E.xyz;float h=max(q.y,0.)/E.w;float d=length(q.xz)/(E.w*.486);if(h<1.6&&d<6.){float k=exp(-h*3.)*step(-.05,q.y);occ*=1.-k*(d<1.?.93:.80*exp(-(d-1.)*4.2)+.16*exp(-(d-1.)*.9));}
  vec3 cq=vec3(E.x,E.y+.36*E.w,E.z)-p;float r2=dot(cq,cq);core+=mix(vec3(1.,.56,.22),vec3(1.,.86,.66),float(i)*.10)*uHot[i]*E.w*E.w*(.30+.05*float(i))*max(dot(s.n,normalize(cq)),0.)/(r2+E.w*E.w*.05);}
 vec3 Lm;vec3 E=lampE(vP,Lm);float sh=lampS(vP+ng*.0015,jit);float nd=clamp(dot(s.n,Lm)/max(dot(ng,Lm),.12),.25,2.2);
 float ds=mix(1.,lightShadow(vP+ng*.01,jit),.62);vec3 dif=A*uLa*sh*nd+B*uLa*occ+D*uDo*occ*ds;c=s.al*(1.-s.m)*(dif+core*.3183*mix(1.,occ,.4))+s.em;
 float nv=max(dot(s.n,V),.02);vec3 f0=mix(vec3(.04),s.al,s.m);vec3 F=f0+(max(vec3(1.-s.r),f0)-f0)*pow(1.-nv,5.);float lum=dot(A*uLa+B*uLa+D*uDo,vec3(.33));float so=clamp(lum/(dot(irr(ng),vec3(.33))+.002),.12,1.)*mix(occ,1.,.25);
 c+=room(p,reflect(-V,s.n),s.r)*F*so;{vec3 H=normalize(V+Lm);float a=max(s.r*s.r,.02);c+=E*sh*max(dot(s.n,Lm),0.)*min(D_(a*a,max(dot(s.n,H),0.))*V_(a,max(dot(s.n,Lm),.02),nv),30.)*f0;}` }));
      });
      const o = new THREE.Mesh(q, M); o.frustumCulled = false; o.userData = { castHead: false, castLight: false, inRefl: false, inMirror: false }; this.g.add(o);
    }
  }
  /** The nineteen parts, near and far versions. Vertex colour: occlusion, worn edge, hollow, which metal. */
  parts(which = 'eng') {
    return this.D[which].map(([J, b]) => J.map(e => {
      const [op, on, oc, oi] = e.off; const p16 = new Uint16Array(b, op, e.n * 4), P = new Float32Array(e.n * 3); for (let i = 0; i < e.n; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = e.lo[k] + p16[i * 4 + k] / 65535 * (e.hi[k] - e.lo[k]);
      const C = new Uint8Array(b, oc, e.n * 4), I = e.u32 ? new Uint32Array(b, oi, e.i) : new Uint16Array(b, oi, e.i); const a = [], gl = []; for (let i = 0; i < e.i; i += 3) (Math.round(C[I[i] * 4 + 3] / 32) === 5 ? gl : a).push(I[i], I[i + 1], I[i + 2]);
      const mk = L => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, on, e.n * 4), 4, true)); g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(e.n * 2), 2)); g.setIndex(L); return g; };
      return { at: e.at, lo: e.lo, hi: e.hi, solid: mk(a), glass: gl.length ? mk(gl) : null };
    }));
  }
  metal(uCore) {
    const uni = 'varying vec3 vO;varying vec4 vA;varying float vK;uniform vec3 uCore[13];';
    return mat({ noBend: true, noFog: true, attr: 'attribute vec4 aC;attribute float aK;', uni, fn: FN, uniforms: { ...this.u, uCore }, vert: 'vO=position;vA=aC;vK=aK;',
      surf: `float id=floor(vA.w*255./32.+.5);float sc=exp2(vK);vec3 q=vO;float cl=fbm(q.xy*5.+q.z*4.+vK*3.1),fi=vn(q.xy*60.+q.z*37.)*.5+vn(q.zx*140.+q.y*90.)*.5;float cv=smoothstep(.10,.75,vA.z+(1.-vA.x)*.35);float ta=clamp(cv*.95+smoothstep(.50,.80,cl)*.55*(1.-.09*vK),0.,1.);float ed=vA.y*smoothstep(.2,.6,fi+.25);
 if(id<.5){s.al=mix(mix(vec3(.88,.60,.25),vec3(.27,.135,.045),ta),vec3(.95,.72,.38),ed*.8);s.r=mix(.17,.44,ta)+.12*fi-.05*ed;s.m=1.;}
 else if(id<1.5){s.al=mix(mix(vec3(.58,.58,.585),vec3(.16,.135,.115),ta),vec3(.78),ed*.8);s.r=mix(.19,.46,ta)+.12*fi;s.m=1.;}
 else if(id<2.5){s.al=mix(mix(vec3(.90,.44,.27),vec3(.22,.085,.05),ta),vec3(.98,.60,.42),ed*.8);s.r=mix(.20,.46,ta)+.12*fi;s.m=1.;}
 else if(id<3.5){float g=vn(vec2(q.x*9.+3.*vn(q.xz*2.5),q.z*70.))*.6+vn(vec2(q.x*30.,q.z*210.))*.4;s.al=mix(vec3(.030,.011,.005),vec3(.19,.078,.030),g);s.al=mix(s.al,s.al*1.9+.01,ed*.7);s.r=.40;s.cl=1.;}
 else if(id<4.5){s.al=vec3(.014,.014,.016)+ed*.05;s.r=.30+.2*fi;s.cl=.6;}
 else if(id<6.5&&id>5.5){float f=.80+.20*fbm(q.xy*22.+uClock*(.5+.2*vK));int k=int(vK+.5);s.al=vec3(.25,.20,.14);s.r=.25;s.em=mix(vec3(1.,.46,.13),vec3(1.,.84,.62),clamp(vK*.11+.10,0.,1.))*uHot[k]*(3.4+1.2*vK)*f*(.45+.75*pow(max(dot(normalize(vN),V),0.),.8));}
 else{s.al=vec3(.55,.012,.04);s.r=.08;s.cl=1.;}
 // fine turning marks and handling scratches
 float ln=vn(vec2(atan(q.x,q.z)*2.,q.y*900.))-.5;s.n=normalize(s.n+(vec3(vn(q.xy*420.),vn(q.yz*420.),vn(q.zx*420.))-.5)*.035+vec3(0.,ln,0.)*.03*step(id,2.5));s.ao=vA.x;{vec3 dn=fwidth(normalize(vN));float v_=min(dot(dn,dn)*.45,.30);s.r=sqrt(s.r*s.r+v_);}`,
      post: `vec3 p=vP-uGo;float id=floor(vA.w*255./32.+.5);int k=int(vK+.5);float ao=clamp(s.ao*1.08,0.,1.),nv=max(dot(s.n,V),.02);vec3 f0=mix(vec3(.04),s.al,s.m);vec3 F=f0+(max(vec3(1.-s.r),f0)-f0)*pow(1.-nv,5.);vec3 I=irr(s.n);
 vec3 L;vec3 E=lampE(vP,L);float sh=lampS(vP+normalize(vN)*.0012,jit)*smoothstep(.0,.25,ao);float nl=max(dot(s.n,L),0.);vec3 H=normalize(V+L);float a=max(s.r*s.r,.012);
 vec3 dif=I*ao+E*sh*nl*.3183;float so=clamp(pow(nv+ao,exp2(-14.*s.r-1.))-1.+ao,0.,1.);vec3 R=reflect(-V,s.n);
 so=mix(so,1.,.22);vec3 spec=room(p,R,s.r)*so*F+f0*f0*(I*.7+room(p,R,.55)*.6)*(1.-so);                     // what is hidden from the room still sees other metal
 spec+=E*sh*nl*min(D_(a*a,max(dot(s.n,H),0.))*V_(a,nl,nv),60.)*f0;
 vec3 cq=uCore[k]-vP;float S=.72*exp2(-vK);float r2=dot(cq,cq)/(S*S);vec3 cl_=normalize(cq);vec3 Ec=mix(vec3(1.,.56,.22),vec3(1.,.86,.66),clamp(vK*.1,0.,1.))*uHot[k]*(.34+.06*vK)/(r2+.02);float cn=max(dot(s.n,cl_),0.);vec3 Hc=normalize(V+cl_);dif+=Ec*cn*.3183*mix(.4,1.,ao);spec+=Ec*cn*min(D_(max(a*a,.004),max(dot(s.n,Hc),0.))*V_(a,max(cn,.02),nv),24.)*f0*mix(.35,1.,ao);
 c=s.al*(1.-s.m)*dif+spec+s.em;if(s.cl>0.){float Fc=.04+.96*pow(1.-nv,5.);c=c*(1.-Fc*s.cl)+room(p,R,.06)*Fc*s.cl*so;}` });
  }
  glass(uCore) {
    return mat({ noBend: true, noFog: true, noShadow: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, attr: 'attribute vec4 aC;attribute float aK;', uni: 'varying vec3 vO;varying float vK;uniform vec3 uCore[13];', fn: FN, uniforms: { ...this.u, uCore }, vert: 'vO=position;vK=aK;', surf: 's.al=vec3(.0);s.r=.03;', post: `vec3 p=vP-uGo;float nv=abs(dot(s.n,V));float F=.042+.958*pow(1.-nv,5.);int k=int(vK+.5);vec3 L;vec3 E=lampE(vP,L);vec3 H=normalize(V+L);c=room(p,reflect(-V,s.n),.015)*F+E*lampS(vP,jit)*pow(max(dot(s.n,H),0.),2400.)*5.;
 float th=pow(1.-nv,2.6);c+=vec3(1.,.62,.30)*uHot[k]*th*.16;s.a=clamp(F*1.3+th*.34,0.,.92);c=c/max(s.a,.03);c=min(c,vec3(60.));` });
  }
  /** Anything else that stands in the workshop: people, cards, the calendar. Same light, no baked map. */
  prop(o) { return mat({ noBend: true, noFog: true, ...o, fn: FN + (o.fn || ''), uniforms: { ...this.u, ...(o.uniforms || {}) }, post: `vec3 p=vP-uGo;float ao=s.ao,nv=max(dot(s.n,V),.02);vec3 f0=mix(vec3(.04),s.al,s.m);vec3 F=f0+(max(vec3(1.-s.r),f0)-f0)*pow(1.-nv,5.);vec3 L;vec3 E=lampE(vP,L);float sh=lampS(vP+normalize(vN)*.003,jit);float nl=clamp((dot(s.n,L)+s.tr*.4)/(1.+s.tr*.4),0.,1.);vec3 H=normalize(V+L);float a=max(s.r*s.r,.02);vec3 rs=mix(vec3(1.),vec3(1.25,.92,.80),s.tr);
 c=s.al*(1.-s.m)*(irr(s.n)*ao+E*sh*nl*.3183*rs)+room(p,reflect(-V,s.n),s.r)*F*ao*.8+E*sh*max(dot(s.n,L),0.)*min(D_(a*a,max(dot(s.n,H),0.))*V_(a,max(dot(s.n,L),.02),nv),30.)*f0+s.em;${o.post || ''}` }); }
}

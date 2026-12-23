// Houses. Built board by board in Blender, their porch light worked out in advance, painted and lit differently each time one is placed.
import * as THREE from 'three';
import { U, mat, v3 } from './common.js';
const u = value => ({ value }), gun = async f => new Response((await fetch(f)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
export async function loadStreet(base, r) {
  const B = base + 'street/', tl = new THREE.TextureLoader(), an = Math.min(16, r.capabilities.getMaxAnisotropy()); const [j, b] = await Promise.all([fetch(B + 'set.json').then(q => q.json()), gun(B + 'set.bin.gz')]); const names = new Set(); for (const h in j.mesh) for (const l of ['lamp', 'sky']) names.add(`lm_${h}_${l}`); for (const m of j.mats) for (const k of 'drn') m[k] && names.add(m[k]);
  const T = {}; await Promise.all([...names].map(async n => { const t = await tl.loadAsync(`${B}${n}.webp`), lm = /^lm_/.test(n); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = lm ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = lm ? 4 : an; T[n] = t; }));
  const geo = {}; for (const [h, e] of Object.entries(j.mesh)) { const [op, on, ou, ol, ok, oi] = e.off, q = geo[h] = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(new Int16Array(b, op, e.n * 4), 4, true)); q.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, on, e.n * 4), 4, true)); q.setAttribute('uv', new THREE.BufferAttribute(new Int16Array(b, ou, e.n * 2), 2, true)); q.setAttribute('aL', new THREE.BufferAttribute(new Uint16Array(b, ol, e.n * 2), 2, true)); q.setAttribute('aK', new THREE.BufferAttribute(new Uint8Array(b, ok, e.n * 4), 4)); q.setIndex(new THREE.BufferAttribute(new Uint32Array(b, oi, e.i), 1)); e.groups.forEach(([, s, c], i) => q.addGroup(s, c, i)); q.boundingSphere = new THREE.Sphere(v3(0, 4, -2), 17); }
  return { j, T, geo };
}
// behind each lit window there is a room: walls, a ceiling, something on the wall, a lamp, the backs of things
const ROOM = `vec3 roomAt(vec2 w,vec3 d,float id,out float tv){float h1=h11(id*3.7),h2=h11(id*7.1+2.),h3=h11(id*1.9+5.);tv=step(.86,h3);vec3 lo=vec3(-1.5-h1,-1.18,0.),hi=vec3(1.4+h2,1.30,3.1+h1);vec3 o=vec3(w,0.);vec3 q=1./(d+vec3(1e-4));vec3 a=(lo-o)*q,b=(hi-o)*q;vec3 m=max(a,b);float t=min(min(m.x,m.y),m.z);vec3 p=o+d*t;
 vec3 lp=vec3(mix(lo.x+.5,hi.x-.5,h2),-.05,hi.z-.7);vec3 wall=mix(vec3(.62,.50,.33),mix(vec3(.50,.52,.44),vec3(.66,.44,.34),h1),step(.4,h2));vec3 c=wall;vec3 n=vec3(0.);
 if(m.z<=t+1e-4){n=vec3(0.,0.,-1.);vec2 f=abs(vec2(p.x-lo.x-1.1-h1,p.y-.35))-vec2(.42,.30);float fr=max(f.x,f.y);c=mix(c,vec3(.10,.07,.05),step(fr,.05));c=mix(c,mix(vec3(.30,.38,.40),vec3(.50,.40,.26),vn(p.xy*4.+id)),step(fr,0.));float dk=step(p.y,-.42+.10*step(.2,fract(p.x*.31+h1)))*step(.18,abs(p.x-lo.x-2.));c=mix(c,vec3(.12,.075,.055)*(.6+.8*vn(p.xy*9.)),dk);}
 else if(m.y<=t+1e-4){n=vec3(0.,-sign(d.y),0.);c=d.y>0.?vec3(.72,.68,.60):vec3(.20,.12,.07);}else n=vec3(-sign(d.x),0.,0.);
 vec3 l=lp-p;float r2=dot(l,l);float li=(.35+max(dot(n,normalize(l)),0.)*1.6)/(r2*.55+.45);vec3 g=c*li*vec3(1.,.70,.42)*1.25;
 // the lamp itself
 float tl=(lp.z)/max(d.z,1e-3);vec2 s=(o+d*tl).xy-lp.xy;float sh=smoothstep(.17,.15,abs(s.x)+max(s.y,0.)*.25)*smoothstep(.15,.13,abs(s.y));if(tl<t)g=mix(g,vec3(1.,.74,.42)*3.4,sh);g=mix(g,g*vec3(.25,.42,.85)*(.55+.45*vn(vec2(uClock*2.3+id*9.,1.))*vn(vec2(uClock*7.,id))*2.),tv);return g;}`;
export class Street {
  constructor(D) { this.D = D; this.mats = Object.fromEntries(D.j.mats.map(m => [m.name, m])); }
  /** kind h0..h4; col, shut, door: paints; lm: how awake the house is */
  house(kind, o = {}) {
    const { D } = this, e = D.j.mesh[kind]; const un = { uCol: u(v3(...(o.col || [.5, .5, .47]))), uShut: u(v3(...(o.shut || [.05, .07, .09]))), uDoorC: u(v3(...(o.door || [.24, .05, .035]))), uLm: o.lm || u(1), uId: u(o.seed || 1), uCold: u(o.cold ? 1 : 0), uSu: u(e.su), uLR: u(D.j.range[kind + '_lamp'] * (o.cold ? .62 : 3.6)), l0: u(D.T[`lm_${kind}_lamp`]), l1: u(D.T[`lm_${kind}_sky`]) };
    const base = { attr: 'attribute vec2 aL;attribute vec4 aK;', uniforms: un, fn: 'vec3 lampOf(){vec3 b=texture2D(l0,vec2(vL.x,1.-vL.y)).rgb;return b*b*uLR*uLm;}float skyOf(){float a=texture2D(l1,vec2(vL.x,1.-vL.y)).r;return a*a;}', uni: 'varying vec2 vL;uniform float uSu,uLR;uniform sampler2D l0,l1;uniform vec3 uCol,uShut,uDoorC;uniform float uLm,uId,uCold;', vert: 'vL=aL;vC=vec4(aK.x,position);vUv=uv*uSu;' };
    const M = e.groups.map(([k]) => {
      if (k === 'glass') return mat({ ...base, noShadow: true, fn: base.fn + ROOM, surf: 's.al=vec3(.006);s.r=.05;s.cl=1.;', post: `if(vC.x<.5){vec3 n=normalize(vN),T=normalize(cross(vec3(0.,1.,0.),n)),d=-V;float id=floor((vUv.x+5.)/10.)+uId*31.;vec2 w=vec2(vUv.x-10.*floor((vUv.x+5.)/10.),vUv.y);float tv;vec3 g=roomAt(w,normalize(vec3(dot(d,T),d.y,max(-dot(d,n),.05))),id,tv);float h=h11(id*5.3);
 // curtains, drawn as far as whoever lives there likes
 float ed=uCold>.5?9.:mix(.16,.40,h)+.03*sin(w.y*5.+id);float cx=abs(w.x);float fo=.62+.38*sin(w.x*74.+2.*sin(w.y*2.3+id));vec3 cu=vec3(1.,.66,.36)*mix(.55,.95,h11(id*2.7))*(.34+.30*fo)*(.75+.35*smoothstep(-.7,.5,w.y));cu=mix(cu,cu*vec3(.3,.45,.8),tv);float on=step(ed,cx)*step(.30,h11(id*9.1)+.25);g=mix(g,cu,on);float bl=step(mix(.72,.18,h11(id*4.4)),w.y);g=mix(g,vec3(.95,.70,.44)*.42*(.8+.2*step(.12,fract(w.y*17.))),bl*step(uCold>.5?.80:.55,h11(id*6.6))*mix(1.,.8,uCold));
 if(uCold>.5){float gl=dot(g,vec3(.4,.45,.15));g=mix(vec3(gl),g,.12)*vec3(.86,.96,1.06)*1.15;}c=c+g*mix(1.9,.62,uCold)*mix(1.,.55+.75*h11(id*3.3),uCold)*uLm*step(.02,uLm);}else if(vC.x>1.5)c=mix(vec3(1.,.70,.40),vec3(.88,.95,1.),uCold)*mix(11.,6.,uCold)*uLm;` });
      if (k === 'plain') return mat({ ...base, surf: `float k=vC.x;vec3 B=lampOf();float sk=skyOf();vec2 q=vUv;float dirt=smoothstep(1.1,.2,vP.y)*.35+.25*vn(vec2(q.x*7.,q.y*.6))*vn(q*1.3+uId);
 if(k<.5){float b=q.y/.137;s.al=uCol*(.80+.30*h11(floor(b)*3.1+uId+floor(q.x*.23)*7.))*mix(vec3(1.),vec3(.62,.58,.50),dirt);s.al*=mix(.55,1.,smoothstep(0.,.10,fract(b)));s.r=.62;}
 else if(k<1.5){s.al=mix(vec3(.74,.73,.68)*mix(1.,.62,dirt),vec3(.70,.71,.72),uCold)*(.92+.12*vn(q*9.));s.r=.48;}else if(k<2.5){s.al=vec3(.030,.033,.036);s.r=.42;}else if(k<3.5){s.al=uShut;s.r=.5;}else if(k<4.5){s.al=uDoorC;s.r=.34;}else if(k<5.5){s.al=vec3(.5);s.r=.34;s.m=.9;}else{float lf=vn(vP.xy*31.+vP.z*23.);s.al=vec3(.030,.066,.024)*(.45+1.3*lf);s.r=.5;s.tr=.4;}
 s.r*=mix(1.,.62,uWet*sk);s.al*=mix(1.,.80,uWet*sk);s.ao=sk*.9+.05;s.em=s.al*B;` });
      const m = this.mats[k], lawn = k === 'lawn', roof = k === 'roof', c0 = roof ? (o.roof || [1, 1, 1]) : [1, 1, 1];
      return mat({ ...base, uni: base.uni + 'uniform sampler2D tA,tN,tR;uniform vec3 uTi;uniform vec2 uSR;', uniforms: { ...un, uTi: u(v3(...m.tint.map((x, i) => x * c0[i]))), uSR: u(new THREE.Vector2(m.scale, m.rk)), tA: u(D.T[m.d]), tN: u(D.T[m.n]), tR: u(D.T[m.r]) }, surf: `vec2 uv=vUv*uSR.x;vec3 a=texture2D(tA,uv).rgb;s.al=a*a*uTi;vec3 q=texture2D(tR,uv).xyz;vec3 B=lampOf();float sk=skyOf();s.r=clamp(q.y*uSR.y,.08,1.);s.n=tn(tN,uv,s.n,frameT(s.n),1.);
 ${roof ? 's.al*=(.60+.75*h21(floor(vUv*vec2(3.03,5.4)+uId)))*mix(vec3(1.),vec3(.55,.75,.45),.45*smoothstep(.55,.8,fbm(vUv*.7+uId)));s.r=mix(.9,.30,uWet);' : ''}${lawn ? 'float g1=fbm(vP.xz*1.7),g2=vn(vP.xz*vec2(23.,31.))*.5+vn(vP.xz*61.)*.5;s.al*=(.45+.75*g1)*(.55+.9*g2);s.al=mix(s.al,vec3(.13,.075,.03)*(.5+g2),.55*smoothstep(.62,.80,vn(vP.xz*vec2(5.,4.)+uId))*smoothstep(.45,.7,g1));s.n=normalize(s.n+vec3(vn(vP.xz*37.)-.5,0.,vn(vP.zx*41.)-.5)*1.2);s.r=mix(.9,.45,uWet);s.tr=.25;float pud=0.;' : ''}
 s.al*=mix(1.,${roof ? '.62' : lawn ? '.75' : '.66'},uWet*sk);${/conc|deck|pave/.test(k) ? 's.r=mix(s.r,mix(.42,.10,smoothstep(.45,.65,fbm(vP.xz*1.9))),uWet*sk*step(.6,s.n.y));' : ''}s.ao=q.x*(sk*.95+.05);s.em=s.al*B;` });
    });
    const h = new THREE.Mesh(D.geo[kind], M); h.scale.setScalar(e.sp); h.userData = { castHead: false }; h.un = un; return h;
  }
}

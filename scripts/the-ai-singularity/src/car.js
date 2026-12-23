// Our car: the shell the world sees, and the cabin we sit in. Local space: origin on the road under the car's middle, forward -Z.
import * as THREE from 'three';
import { U, mat, pbr, v2, v3, v4, LANE, clamp } from './common.js';
import { merge } from './world.js';
import { piece, phoneScreen } from './cabin.js';
import { Person } from './people/cast.js';
const u = value => ({ value });
export const EYE = v3(-.37, 1.17, .34);
export const C = { uIn: u(1), uDash: u(v3(.9, .55, .25)), uPhone: u(v3()), uNeedle: u(0), uMir: u(null), uMirOn: u(1), uTail: u(1), uHeadsOn: u(1), uDirt: u(1) };

// Which openings of the cabin the Light can reach a point through; the driver's own head and shoulders stand in the way.
const CABIN = /* glsl */`
uniform vec3 uDash,uPhone;
float bx(vec2 p,vec2 c,vec2 h,float s){vec2 d=abs(p-c)-h;return smoothstep(s,-s,max(d.x,d.y));}
float cabinLight(vec3 P,vec3 L){vec3 q=P-vec3(${LANE.toFixed(2)},0,0);float tx=L.x>0.?(.80-q.x)/L.x:(-.80-q.x)/min(L.x,-1e-4);float tz=L.z>0.?(1.55-q.z)/L.z:(-.95-q.z)/min(L.z,-1e-4);float ty=L.y>1e-4?(1.42-q.y)/L.y:1e4;tx=max(tx,0.);tz=max(tz,0.);float o=0.;
 float s=.012+.05*min(min(tx,tz),2.);
 if(tx<tz&&tx<ty){vec3 h=q+L*tx;o=max(bx(h.zy,vec2(-.05,1.145),vec2(.50,.185),s),bx(h.zy,vec2(.98,1.145),vec2(.40,.175),s));}
 else if(L.z>0.){vec3 h=q+L*min(tz,ty);float w=L.y>0.&&ty<tz?0.:1.;o=bx(h.xy,vec2(0.,1.12),vec2(.60,.20),s)*max(w,step(h.y,1.40));
  vec3 d=q+L*max((.50-q.z)/L.z,0.);if(q.z<.5){float hd=smoothstep(-.02,.03,length((d.xy-vec2(-.37,1.16))*vec2(1.18,.9))-.115);float nk=1.-bx(d.xy,vec2(-.37,1.0),vec2(.055,.09),.025);float sh=smoothstep(-.02,.04,length((d.xy-vec2(-.37,.70))*vec2(.72,1.))-.215);float hr=1.-bx(d.xy,vec2(.37,1.02),vec2(.12,.10),.03);float st=1.-bx(d.xy,vec2(.37,.65),vec2(.25,.28),.03);o*=hd*nk*sh*hr*st;}}
 else{vec3 h=q+L*tz;o=step(.90,h.y);}
 return clamp(o,0.,1.);}
`;
/** Cabin variant of mat(): the Light enters only through glass, the dials light what is near them. */
function cab(o) {
  const m = mat({ ...o, noShadow: true, noFog: true, noBend: true, uniforms: { ...C, ...(o.uniforms || {}) }, surf: (o.surf || '') });
  let f = m.fragmentShader; const i = f.indexOf('float headShadow('); f = f.slice(0, i) + CABIN + f.slice(i);
  f = f.replace(/float lightShadow\(vec3 P,float j\)\{[\s\S]*?return s\*\.25\*carShadow\(P,j\)\*sweep\(P\);\}/, 'float lightShadow(vec3 P,float j){return cabinLight(P,uLDir);}');
  f = f.replace('vec3 dif=textureLod(uEnv,s.n,6.).rgb*uEnvI;', `vec3 dif=textureLod(uEnv,s.n,6.).rgb*uEnvI*${o.baked ? '1.7' : '.40'};`).replace('DK', '20.').replace('PK', '10.');
  f = f.replace('vec3 spc=textureLod(uEnv,R,s.r*6.5).rgb*uEnvI;', `vec3 spc=textureLod(uEnv,R,s.r*6.5).rgb*uEnvI*mix(.12,1.,cabinLight(P,normalize(R)));{vec3 dl;vec3 e=practical(P,vec4(${LANE - .37},.84,-.38,.75),uDash*vec3(1.,1.12,1.3)*.0036,dl);o+=lobe(s,V,dl,e,.25)*${o.baked ? '.25' : '1.'};if(uPhone.x>0.){e=practical(P,vec4(${LANE + .02},1.0,-.49,1.3),uPhone*.02,dl);o+=lobe(s,V,dl,e,.3)*${o.baked ? '.25' : '1.'};}}`);
  m.fragmentShader = f; return m;
}

function dialTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.translate(512, 512);
  // r: lit print, g: orange zone, b: face relief
  const A = i => (-225 + i * 30) * Math.PI / 180; x.lineCap = 'butt';
  for (let i = 0; i <= 45; i++) { const a = (-225 + i * 6) * Math.PI / 180, M = i % 5 === 0; x.strokeStyle = '#f00'; x.lineWidth = M ? 11 : 4; x.beginPath(); x.moveTo(Math.cos(a) * (M ? 372 : 396), Math.sin(a) * (M ? 372 : 396)); x.lineTo(Math.cos(a) * 432, Math.sin(a) * 432); x.stroke(); }
  x.fillStyle = '#f00'; x.font = '600 92px Overpass, "Helvetica Neue", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i <= 9; i++) x.fillText(String(i), Math.cos(A(i)) * 302, Math.sin(A(i)) * 302 + 6);
  x.strokeStyle = '#00f'; x.lineWidth = 3; for (const r of [452, 458, 210]) { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; return t;
}

export function buildCar(tex, glb) {
  const out = {}; const ex = out.exterior = new THREE.Group(); ex.position.x = LANE;
  // ---------- shell
  if (glb.car) {
    glb.car.traverse(o => {
      if (!o.isMesh) return; const M = o.material; const g = o.geometry;
      o.material = mat({ still: true, uniforms: { ...C, tA: u(M.map), tN: u(M.normalMap), tR: u(M.roughnessMap) }, uni: 'uniform sampler2D tA,tN,tR;uniform float uIn,uTail,uHeadsOn;', vert: `vC=vec4(P-vec3(${LANE.toFixed(2)},0,0),0.);`,
        surf: `vec3 L=vC.xyz;
#ifndef SHADOW
 if(uIn>.5&&uFlip>0.&&(L.z>-.80||L.y>1.02))discard;
#endif
 vec4 a=texture2D(tA,vUv);vec3 r=texture2D(tR,vUv).xyz;s.al=a.rgb*a.rgb;s.n=tn(tN,vUv,s.n,frameT(s.n),.5);s.r=clamp(r.y,.12,.9);s.m=r.z;
 float gls=smoothstep(.90,.97,L.y)*(1.-smoothstep(1.36,1.40,L.y))*step(max(a.r,max(a.g,a.b)),.62);s.cl=1.;s.r=mix(s.r,.06,gls);s.al*=1.-.8*gls;s.m*=1.-gls;
 // rain stands in beads on the paint
 vec2 bp=abs(s.n.y)>.6?L.xz:abs(s.n.x)>.6?L.zy:L.xy;vec2 q=bp*95.;vec2 i=floor(q);vec2 h=h22(i);float d=length(fract(q)-.25-.5*h);float bd=smoothstep(.22*h.x+.08,.0,d)*uRain*step(.35,h.y);s.n=normalize(s.n+vec3((h.x-.5)*bd,bd*.2,(h.y-.5)*bd)*1.2);s.r=mix(s.r,.05,bd);
 if(L.z>2.2&&L.y>.52&&L.y<.80&&abs(L.x)>.38&&abs(L.x)<.80)s.em+=vec3(1.,.035,.012)*(uTail*(.8+.6*step(.5,fract(L.x*40.))))*smoothstep(.02,.25,a.r-a.g+.12);
 if(L.z<-2.05&&L.y>.52&&L.y<.82&&abs(L.x)>.42&&abs(L.x)<.82&&uHeadsOn>.0){float lum=smoothstep(.45,.8,min(a.r,min(a.g,a.b)));s.em+=vec3(1.,.90,.70)*lum*uHeadsOn*(uFlip<0.?3.:14.)*smoothstep(.2,.9,-V.z*-1.*-1.+.6);}` });
      o.castHead = false; o.userData.castHead = false; o.userData.inMirror = false; o.frustumCulled = false;
    });
    ex.add(glb.car);
  }
  // ---------- cabin
  const cb = out.cabin = new THREE.Group(); cb.position.x = LANE;
  const V2 = (x, y) => new THREE.Vector2(x, y);
  const vinyl = (o = {}) => cab({ uniforms: { tA: u(tex.leather.diff), tN: u(tex.leather.nor), ...(o.uniforms || {}) }, uni: 'uniform sampler2D tA,tN;', vert: `vC=vec4(P-vec3(${LANE.toFixed(2)},0,0),0.);`, side: THREE.DoubleSide,
    surf: `vec3 L=vC.xyz;vec3 an=abs(s.n);vec2 q=(an.y>an.x&&an.y>an.z?L.xz:an.x>an.z?L.zy:L.xy)*${(o.scale || 5).toFixed(1)};vec3 a=texture2D(tA,q).rgb;vec3 tt=normalize(cross(vec3(.01,1.,.02),s.n)+1e-4);s.n=tn(tN,q,s.n,tt,${(o.bump || .8).toFixed(2)});float g=dot(a,vec3(.33));s.al=vec3(${(o.col || [.052, .046, .041]).join(',')})*(.6+1.1*g);s.r=${(o.r || .52).toFixed(2)};
 // dust settles where nobody wipes; lint, scratches
 float up=smoothstep(.55,.95,s.n.y);float du=up*(.35+.65*fbm(L.xz*21.))*smoothstep(.2,.7,fbm(L.xz*5.+3.));float sp=0.;for(int k=0;k<2;k++){vec2 z=L.xz*(k==0?240.:610.);vec2 i=floor(z);vec2 h=h22(i);sp+=step(.80,h21(i+7.))*smoothstep(.20,.05,length(fract(z)-.2-.6*h));}
 s.al=mix(s.al,vec3(.20,.18,.15),du*.18+sp*up*.55);s.r=mix(s.r,.9,du*.5+sp*up*.5);${o.surf || ''}` });
  const CD = tex.cabinData, pc_ = k => piece(CD, k, cab, tex); cb.add(pc_('cabin'));
  // instruments
  {
    const dg = new THREE.Group(); dg.position.set(-.37, .786, -.462); dg.rotation.x = -.44;
    const face = new THREE.Mesh(new THREE.CircleGeometry(.0615, 64), cab({ uniforms: { tD: u(dialTexture()) }, uni: 'uniform sampler2D tD;uniform float uNeedle;', surf: `vec4 t=texture2D(tD,vUv);vec2 q=vUv-.5;float r=length(q);s.al=mix(vec3(.012,.013,.014),vec3(.75,.72,.62),t.r);s.r=.7;float an=atan(q.y,q.x);float w=(.30+.70*exp(-pow(abs(r-.33)/.17,2.)))*(.62+.38*pow(.5+.5*sin(an*2.+.9),1.5))*(.9+.2*vn(vUv*9.));vec3 g=mix(vec3(1.,.66,.32),vec3(1.,.28,.08),smoothstep(.70,1.,uNeedle)*.4);s.em=uDash*(t.r*.80*w*g+vec3(.05,.03,.015)*w*.35+t.b*.06);s.al*=.9+.2*vn(vUv*300.);` })); dg.add(face);
    const nd = out.needle = new THREE.Group(); const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute([-.0016, -.012, 0, .0016, -.012, 0, .0005, .0505, 0, -.0005, .0505, 0], 3)); ng.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); ng.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); ng.setIndex([0, 1, 2, 0, 2, 3]);
    nd.add(new THREE.Mesh(ng, cab({ side: THREE.DoubleSide, surf: `s.al=vec3(.9,.25,.05);s.em=uDash.x*vec3(1.6,.42,.07)*1.6;` }))); nd.position.z = .006; dg.add(nd);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.0075, .0085, .007, 32), cab({ surf: 's.al=vec3(.02);s.r=.35;' })); hub.rotation.x = Math.PI / 2; hub.position.z = .007; dg.add(hub);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(.062, 48), cab({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, surf: `s.al=vec3(0.);s.r=.05;s.n=normalize(s.n+vec3((vUv-.5)*.35,0.));s.em=vec3(.0006)*smoothstep(.55,.7,fbm(vUv*vec2(30.,6.)));` })); gl.position.z = .012; dg.add(gl);
    for (const [x, k] of [[-.115, .3], [.115, .62]]) { const f = new THREE.Mesh(new THREE.CircleGeometry(.030, 40), cab({ uniforms: { uK: u(k) }, uni: 'uniform float uK;', surf: `vec2 q=vUv-.5;float r=length(q),a=atan(q.x,q.y);s.al=vec3(.012);float t=smoothstep(.02,.0,abs(fract(a*2.2+.5)-.5)-.02)*smoothstep(.34,.36,r)*smoothstep(.45,.43,r)*step(abs(a),1.3);vec2 d=vec2(sin((uK-.5)*2.),cos((uK-.5)*2.));float n=smoothstep(.012,.004,abs(dot(q,vec2(d.y,-d.x))))*step(0.,dot(q,d))*step(r,.36);s.em=uDash*(t*vec3(1.,.66,.32)*.5+n*vec3(1.4,.36,.06)*.8+.008);` })); f.position.x = x; f.position.y = -.004; dg.add(f); }
    cb.add(dg); out.dials = dg;
  }
  // rear-view mirror
  {
    const W_ = .285, H_ = .078; const sh = new THREE.Shape(); const r = .03, w = W_ / 2, h = H_ / 2; sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r); sh.lineTo(w, h - r); sh.quadraticCurveTo(w, h, w - r, h); sh.lineTo(-w + r, h); sh.quadraticCurveTo(-w, h, -w, h - r); sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h);
    const mg = out.mirror = new THREE.Group(); mg.position.set(.0, 1.355, -.33);
    const mgG = new THREE.ShapeGeometry(sh, 12); const q = mgG.attributes.position, uv = mgG.attributes.uv; for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / W_ + .5, q.getY(i) / H_ + .5);
    const glass = new THREE.Mesh(mgG, cab({ uniforms: { uClk: U.uClock }, uni: 'uniform sampler2D uMir;uniform float uMirOn;', surf: `vec2 q=vUv;float e=min(min(q.x,1.-q.x)*3.6,min(q.y,1.-q.y));vec2 b=(q-.5)*(1.+.02*dot(q-.5,q-.5));vec3 m=texture2D(uMir,vec2(.5-b.x,b.y+.5)).rgb;float sm=fbm(q*vec2(14.,5.)+2.);m*=.90-.10*sm;float dst=step(.985,h21(floor(q*vec2(620.,170.))));s.em=m*uMirOn*smoothstep(0.,.035,e)+dst*uLCol*.0025+vec3(.030,.027,.022)*smoothstep(.06,.035,e)*smoothstep(.0,.012,e)*clamp(uDash.x*2.2,0.,1.);s.al=vec3(.01);s.r=.08;s.ao=.25;` })); glass.position.z = .0125; mg.add(glass);
    mg.add(pc_('mirror')); cb.add(mg);
  }
  {
    // phone in a cradle, dark until TODAY
    const ph = out.phone = new THREE.Group(); ph.add(pc_('phone')); const sc = new THREE.Mesh(new THREE.PlaneGeometry(.0685, .1435), cab({ uniforms: { tP: u(phoneScreen()) }, uni: 'uniform sampler2D tP;', surf: `vec2 q=vUv;vec2 e=abs(q-.5)*vec2(.0685,.1435);vec2 d=max(e-vec2(.0685,.1435)*.5+.0065,0.);float in_=smoothstep(.0067,.0062,length(d));s.al=vec3(.004);s.r=.05;s.cl=1.;vec3 t=texture2D(tP,q).rgb;t*=t;s.em=uPhone*(t*1.25+.010)*in_*(.88+.12*smoothstep(1.,.3,length((q-.5)*vec2(1.,1.6))));` })); sc.position.z = .0047; ph.add(sc); ph.position.set(.02, 1.014, -.53); ph.rotation.set(-.32, -.22, 0); cb.add(ph);
  }
  // the wheel, and whoever is holding it
  { const w = out.rim = new THREE.Group(); w.add(pc_('wheel')); w.position.set(-.37, .845, -.225); w.rotation.order = 'XYZ'; w.rotation.x = -.42; cb.add(w); const D = out.wheel = new THREE.Group();
    const P = out.driver = new Person(glb.son, o => cab({ ...o, side: THREE.DoubleSide, vert: o.vert + `vC=vec4(P-vec3(${LANE.toFixed(2)},0,0),0.);` }), 3, { surf: `vec3 L=vC.xyz;if(L.y<.66&&L.z>-.12&&(L.x<-.16||L.z>.10))discard;if(L.y>.97&&L.z>.18)discard;float ln=dot(s.al,vec3(.3,.6,.1));s.al=mix(vec3(.55,.66,.95)*ln*.62,s.al,skin);s.r=mix(.9,.52,skin);s.tr*=.6;s.n=normalize(s.n+(vec3(vn(L.xy*1500.),vn(L.yz*1500.),vn(L.zx*1500.))-.5)*mix(.35,.14,skin));s.ao*=mix(.75,1.,smoothstep(.0,.05,abs(length(vec3(L.x+.37,(L.y-.845)*1.,L.z+.225))-.186)));` }); D.add(P.g); cb.add(D); out.grip = [Math.PI - .60, .56];
    out.pose = (turn, clock, rest = 0) => { const wb = (a, b) => Math.sin(clock * a + b) * .6 + Math.sin(clock * a * 2.3 + b * 2.) * .4, tap = rest * Math.max(0, Math.sin(clock * .43 + 1.)) ** 6 * Math.abs(Math.sin(clock * 9.5)); w.rotation.z = turn; const ct = Math.cos(-.42), st = Math.sin(-.42), at = (a, r, z) => { const x = Math.cos(a) * r, y = Math.sin(a) * r; return [-.37 + x, .845 + y * ct - z * st, -.225 + y * st + z * ct]; }, dir = (x, y, z) => [x, y * ct - z * st, y * st + z * ct]; const kn = [.012 + .004 * wb(.4, 1.), .635, -.062], mixV = (a, b, k) => a.map((q, i) => q + (b[i] - q) * k), sR = rest * rest * (3 - 2 * rest), H = (a, s) => { a += turn + s * .035 * wb(.31, s * 2.) + .06 * wb(.17, 5. + s) * (1 - rest); const c = Math.cos(a), n = Math.sin(a); return { at: at(a, .186 + .004, .012), f: dir(c * -.10 + s * n * .18, n * -.10 - s * c * .18 + .25, -1), p: dir(-c, -n, -.30), w: 1, curl: 1.30 - (s > 0 ? .42 * tap : 0) + .05 * wb(.7, s), thumb: .85 - .10 * wb(.5, s + 1.) - (s < 0 ? .18 * rest * Math.max(0, wb(.37, 2.)) : 0), reach: out.gr ?? .78, stiff: out.st ?? .05, pole: [s * .75, -1, .35] }; };
      const HL = H(out.grip[0], -1), HR = H(out.grip[1], 1); { const up = Math.sin(Math.PI * sR) * .06; HR.at = mixV(HR.at, kn, sR); HR.at[1] += up; HR.at[2] += up * .8; HR.f = mixV(HR.f, [-.05, -.35, -1], sR); HR.p = mixV(HR.p, [0, -1, .15], sR); HR.curl = lerpN(HR.curl, .95 + .30 * tap, sR); HR.thumb = lerpN(HR.thumb, .5, sR); HR.reach = lerpN(HR.reach, .95, sR); HR.stiff = lerpN(HR.stiff, .3, sR); HL.curl -= .55 * tap; HL.thumb -= .45 * rest * Math.max(0, wb(.9, 2.)); }
      P.pose({ x: -.37, y: out.sy ?? -.285, z: out.sz ?? .36, yaw: Math.PI, sit: 1, bend: (out.sb ?? .02) + .010 * wb(.5, 4.), hips: [0, 0, 0], twist: turn * .1, L: HL, R: HR, still: .8 }, clock); }; }
  out.pc = new THREE.Group(); { const a = pc_('pc'); out.pc.add(a); const sc = new THREE.Mesh(new THREE.PlaneGeometry(.272, .212, 20, 16).rotateY(Math.PI), cab({ uni: '', surf: `vec2 q=vUv;q.x=1.-q.x;s.al=vec3(.006,.007,.006);s.r=.06;s.cl=1.;vec2 e=abs(q-.5)*2.;float v=smoothstep(1.,.86,max(e.x,e.y));float ln=.72+.28*step(.5,fract(q.y*120.));vec2 g=vec2(q.x*40.-3.,(1.-q.y)*25.-3.);vec2 c=floor(g),f=fract(g);float len=c.y<0.?0.:c.y<1.?17.:c.y<2.?9.:c.y<4.?0.:c.y<5.?6.:0.;float ch=step(0.,c.x)*step(c.x,len-1.)*step(.12,f.x)*step(f.x,.84)*step(.15,f.y)*step(f.y,.80)*step(.34,h21(c*3.1+floor(f*vec2(5.,6.))))*step(.12,h21(c+9.));float cur=step(6.,c.x)*step(c.x,6.)*step(4.,c.y)*step(c.y,4.)*step(.5,fract(uClock*.9));s.em=vec3(1.,.60,.20)*(max(ch*.85,cur)*2.3+.030)*ln*v;` })); const pp = sc.geometry.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i) / .136, y = pp.getY(i) / .106; pp.setZ(i, -.1336 - .0101 * (1 - x * x) * (1 - y * y)); } sc.position.set(0, .263, 0); out.pc.add(sc); out.pc.position.set(.37, .512, .545); out.pc.rotation.y = .10; out.pc.scale.setScalar(.90); out.pc.visible = false; cb.add(out.pc); }
  cb.traverse(o => { o.frustumCulled = false; });
  // glass planes: x across, y up the glass, z out of it
  const gm = new THREE.Matrix4().makeRotationX(Math.atan2(.80, .475)).setPosition(LANE, .915, -.95); out.glass = gm.clone().invert();
  out.glass2 = new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(LANE - .80, .915, .05).invert();
  out.move = (needle) => { if (out.needle) out.needle.rotation.z = (135 - 270 * needle * 1) * Math.PI / 180; C.uNeedle.value = needle; };
  return out;
}
const lerpN = (a, b, k) => a + (b - a) * k;
function rounded(w, h, d, r) { const s = new THREE.Shape(); const x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2); const b = Math.min(r, d / 2) * .8; const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 8 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; }
function pbrCab(t, o) { return cab({ side: THREE.DoubleSide, uniforms: { tA: u(t.diff), tN: u(t.nor) }, uni: 'uniform sampler2D tA,tN;', vert: `vC=vec4(P-vec3(${LANE.toFixed(2)},0,0),0.);`, surf: `vec3 L=vC.xyz;vec3 an=abs(s.n);vec2 q=(an.y>an.x&&an.y>an.z?L.xz:an.x>an.z?L.zy:L.xy)*${o.scale.toFixed(1)};vec3 a=texture2D(tA,q).rgb;s.al=vec3(${o.col.join(',')})*(.5+1.2*dot(a,vec3(.333)));s.n=tn(tN,q,s.n,normalize(cross(vec3(.01,1.,.02),s.n)+1e-4),1.);s.r=.92;` }); }
/** Put a reconstructed mesh into metres: longest axis -> size, resting on y=0, optional yaw. */
export function fit(g, { size, axis, yaw = 0, ground = true, pitch = 0, roll = 0 }) { const h = new THREE.Group(); const a = new THREE.Group(); a.add(g); a.rotation.set(pitch, yaw, roll, 'YXZ'); h.add(a); h.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(h, true), s = b.getSize(v3()), c = b.getCenter(v3()); const k = size / (axis ? s[axis] : Math.max(s.x, s.y, s.z)); h.scale.setScalar(k); a.position.set(-c.x, ground ? -b.min.y : -c.y, -c.z); return h; }

// Our car: the shell the world sees, and the cabin we sit in. Local space: origin on the road under the car's middle, forward -Z.
import * as THREE from 'three';
import { U, mat, pbr, v2, v3, v4, LANE, clamp } from './common.js';
import { merge } from './world.js';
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
 else if(L.z>0.){vec3 h=q+L*min(tz,ty);float w=L.y>0.&&ty<tz?0.:1.;o=bx(h.xy,vec2(0,1.12),vec2(.60,.20),s)*max(w,step(h.y,1.40));
  vec3 d=q+L*max((.50-q.z)/L.z,0.);if(q.z<.5){float hd=smoothstep(-.02,.03,length((d.xy-vec2(-.37,1.16))*vec2(1.18,.9))-.115);float nk=1.-bx(d.xy,vec2(-.37,1.0),vec2(.055,.09),.025);float sh=smoothstep(-.02,.04,length((d.xy-vec2(-.37,.70))*vec2(.72,1.))-.215);float hr=1.-bx(d.xy,vec2(.37,1.02),vec2(.12,.10),.03);float st=1.-bx(d.xy,vec2(.37,.65),vec2(.25,.28),.03);o*=hd*nk*sh*hr*st;}}
 else{vec3 h=q+L*tz;o=step(.90,h.y);}
 return clamp(o,0.,1.);}
`;
/** Cabin variant of mat(): the Light enters only through glass, the dials light what is near them. */
function cab(o) {
  const m = mat({ ...o, noShadow: true, noFog: true, noBend: true, uniforms: { ...C, ...(o.uniforms || {}) }, surf: (o.surf || '') });
  let f = m.fragmentShader; const i = f.indexOf('float headShadow('); f = f.slice(0, i) + CABIN + f.slice(i);
  f = f.replace(/float lightShadow\(vec3 P,float j\)\{[\s\S]*?return s\*\.25;\}/, 'float lightShadow(vec3 P,float j){return cabinLight(P,uLDir);}');
  f = f.replace('vec3 dif=textureLod(uEnv,s.n,6.).rgb*uEnvI;', 'vec3 dif=textureLod(uEnv,s.n,6.).rgb*uEnvI*.30;');
  f = f.replace('vec3 spc=textureLod(uEnv,R,s.r*6.5).rgb*uEnvI;', `vec3 spc=textureLod(uEnv,R,s.r*6.5).rgb*uEnvI*mix(.12,1.,cabinLight(P,normalize(R)));{vec3 dl;vec3 e=practical(P,vec4(${LANE - .37},.84,-.38,.75),uDash*vec3(1.,1.12,1.3)*.0036,dl);o+=lobe(s,V,dl,e,.25);if(uPhone.x>0.){e=practical(P,vec4(${LANE + .02},.96,-.50,1.3),uPhone*.02,dl);o+=lobe(s,V,dl,e,.3);}}`);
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
  // dashboard: one profile swept across, lifted over the dials
  {
    const pr = [[-.99, .885], [-.90, .912], [-.78, .925], [-.64, .928], [-.54, .925], [-.485, .916], [-.462, .900], [-.455, .878], [-.468, .862], [-.500, .850], [-.505, .80], [-.500, .73], [-.488, .70], [-.470, .685], [-.468, .60], [-.52, .42], [-.60, .30]];
    const pts = new THREE.CatmullRomCurve3(pr.map(q => v3(0, q[1], q[0]))).getPoints(70), nx = 150, p = [], ix = [];
    for (let i = 0; i <= nx; i++) { const x = -.80 + 1.6 * i / nx; const b = Math.exp(-Math.pow((x + .37) / .20, 4)), e = Math.pow(Math.abs(x) / .8, 6); pts.forEach((q, j) => { const hood = b * Math.exp(-Math.pow((q.z + .50) / .115, 2)) * (q.y > .85 ? 1 : 0); p.push(x, q.y + hood * .060 - e * .02 - .012 * x * x, q.z + (q.y > .84 && q.y < .93 ? b * .035 * Math.exp(-Math.pow((q.z + .47) / .06, 2)) : 0) + x * x * .055); if (i && j) { const m = pts.length, a = i * m + j; ix.push(a - m - 1, a - 1, a - m, a - m, a - 1, a); } }); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals();
    cb.add(new THREE.Mesh(g, vinyl({ surf: `float st=smoothstep(.0035,.001,abs(L.z+.497-L.x*L.x*.055));if(L.y>.86&&L.y<.99){float c=fract(L.x*150.);s.al=mix(s.al,vec3(.34,.29,.21),st*step(.28,c)*step(L.z,-.49));s.n.z+=st*.4;}` })));
  }
  // instruments
  {
    const dg = new THREE.Group(); dg.position.set(-.37, .786, -.462); dg.rotation.x = -.44;
    const face = new THREE.Mesh(new THREE.CircleGeometry(.0615, 64), cab({ uniforms: { tD: u(dialTexture()) }, uni: 'uniform sampler2D tD;uniform float uNeedle;', surf: `vec4 t=texture2D(tD,vUv);vec2 q=vUv-.5;float r=length(q);s.al=mix(vec3(.012,.013,.014),vec3(.75,.72,.62),t.r);s.r=.7;float w=.35+.65*exp(-pow(abs(r-.33)/.17,2.));vec3 g=mix(vec3(1.,.66,.32),vec3(1.,.28,.08),smoothstep(.70,1.,uNeedle)*.4);s.em=uDash*(t.r*1.05*w*g+vec3(.05,.03,.015)*w*.35+t.b*.06);s.al*=.9+.2*vn(vUv*300.);` })); dg.add(face);
    const nd = out.needle = new THREE.Group(); const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute([-.0016, -.012, 0, .0016, -.012, 0, .0005, .0505, 0, -.0005, .0505, 0], 3)); ng.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); ng.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); ng.setIndex([0, 1, 2, 0, 2, 3]);
    nd.add(new THREE.Mesh(ng, cab({ side: THREE.DoubleSide, surf: `s.al=vec3(.9,.25,.05);s.em=uDash.x*vec3(1.6,.42,.07)*1.6;` }))); nd.position.z = .006; dg.add(nd);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.0075, .0085, .007, 32), cab({ surf: 's.al=vec3(.02);s.r=.35;' })); hub.rotation.x = Math.PI / 2; hub.position.z = .007; dg.add(hub);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(.0640, .0036, 16, 96), cab({ surf: 's.al=vec3(.78,.76,.72);s.m=1.;s.r=.16+.2*vn(vP.xy*900.);' })); dg.add(rim);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(.062, 48), cab({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, surf: `s.al=vec3(0);s.r=.05;s.n=normalize(s.n+vec3((vUv-.5)*.35,0.));s.em=vec3(.0006)*smoothstep(.55,.7,fbm(vUv*vec2(30.,6.)));` })); gl.position.z = .012; dg.add(gl);
    for (const [x, k] of [[-.115, .3], [.115, .62]]) { const f = new THREE.Mesh(new THREE.CircleGeometry(.030, 40), cab({ uniforms: { uK: u(k) }, uni: 'uniform float uK;', surf: `vec2 q=vUv-.5;float r=length(q),a=atan(q.x,q.y);s.al=vec3(.012);float t=smoothstep(.02,.0,abs(fract(a*2.2+.5)-.5)-.02)*smoothstep(.34,.36,r)*smoothstep(.45,.43,r)*step(abs(a),1.3);vec2 d=vec2(sin((uK-.5)*2.),cos((uK-.5)*2.));float n=smoothstep(.012,.004,abs(dot(q,vec2(d.y,-d.x))))*step(0.,dot(q,d))*step(r,.36);s.em=uDash*(t*vec3(1.,.66,.32)*.5+n*vec3(1.4,.36,.06)*.8+.008);` })); f.position.x = x; f.position.y = -.004; dg.add(f); const rr = new THREE.Mesh(new THREE.TorusGeometry(.031, .0024, 12, 60), rim.material); rr.position.copy(f.position); dg.add(rr); }
    cb.add(dg); out.dials = dg;
  }
  // rear-view mirror
  {
    const W_ = .285, H_ = .078; const sh = new THREE.Shape(); const r = .03, w = W_ / 2, h = H_ / 2; sh.moveTo(-w + r, -h); sh.lineTo(w - r, -h); sh.quadraticCurveTo(w, -h, w, -h + r); sh.lineTo(w, h - r); sh.quadraticCurveTo(w, h, w - r, h); sh.lineTo(-w + r, h); sh.quadraticCurveTo(-w, h, -w, h - r); sh.lineTo(-w, -h + r); sh.quadraticCurveTo(-w, -h, -w + r, -h);
    const mg = out.mirror = new THREE.Group(); mg.position.set(.0, 1.355, -.33);
    const mgG = new THREE.ShapeGeometry(sh, 12); const q = mgG.attributes.position, uv = mgG.attributes.uv; for (let i = 0; i < q.count; i++) uv.setXY(i, q.getX(i) / W_ + .5, q.getY(i) / H_ + .5);
    const glass = new THREE.Mesh(mgG, cab({ uniforms: { uClk: U.uClock }, uni: 'uniform sampler2D uMir;uniform float uMirOn;', surf: `vec2 q=vUv;float e=min(min(q.x,1.-q.x)*3.6,min(q.y,1.-q.y));vec2 b=(q-.5)*(1.+.02*dot(q-.5,q-.5));vec3 m=texture2D(uMir,vec2(.5-b.x,b.y+.5)).rgb;float sm=fbm(q*vec2(14.,5.)+2.);m*=.90-.10*sm;float dst=step(.985,h21(floor(q*vec2(620.,170.))));s.em=m*uMirOn*smoothstep(0.,.035,e)+dst*uLCol*.0025+vec3(.030,.027,.022)*smoothstep(.06,.035,e)*smoothstep(.0,.012,e)*clamp(uDash.x*2.2,0.,1.);s.al=vec3(.01);s.r=.08;s.ao=.25;` })); glass.position.z = .0125; mg.add(glass);
    const hg = new THREE.ExtrudeGeometry(sh, { depth: .012, bevelEnabled: true, bevelThickness: .006, bevelSize: .0055, bevelSegments: 5, curveSegments: 16 }); mg.add(new THREE.Mesh(hg, vinyl({ col: [.11, .105, .10], r: .36, scale: 9 }))); hg.translate(0, 0, -.006);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.007, .009, .085, 16), cab({ surf: 's.al=vec3(.5);s.m=1.;s.r=.3;' })); arm.position.set(0, .045, -.03); arm.rotation.x = -.6; mg.add(arm); cb.add(mg);
  }
  // pillars, header, doors, seats: cloth and painted steel
  {
    const cloth = pbrCab(tex.cloth, { scale: 9, col: [.105, .098, .088] }), trim = vinyl({ col: [.040, .036, .033], scale: 6 });
    const tube = (pts, r, m, sy = 1) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => v3(...p))), 40, r, 14); const o = new THREE.Mesh(g, m); o.scale.y = sy; cb.add(o); return o; };
    for (const s of [-1, 1]) { tube([[s * .795, .86, -1.02], [s * .765, 1.02, -.78], [s * .705, 1.24, -.42], [s * .655, 1.385, -.14], [s * .650, 1.43, .1]], .034, cloth); tube([[s * .70, 1.375, -.18], [s * .705, 1.395, .3], [s * .70, 1.39, .9], [s * .66, 1.33, 1.35]], .030, cloth); tube([[s * .80, .895, -1.0], [s * .815, .905, -.4], [s * .815, .91, .5], [s * .80, .915, 1.5]], .026, trim); tube([[s * .795, .9, .52], [s * .755, 1.15, .55], [s * .70, 1.39, .56]], .036, cloth); tube([[s * .70, .93, 1.62], [s * .66, 1.12, 1.52], [s * .60, 1.36, 1.32]], .05, cloth); }
    tube([[-.70, 1.375, -.175], [-.35, 1.415, -.19], [0, 1.425, -.195], [.35, 1.415, -.19], [.70, 1.375, -.175]], .024, cloth); tube([[-.62, 1.36, 1.34], [0, 1.40, 1.34], [.62, 1.36, 1.34]], .035, cloth); tube([[-.75, .925, 1.62], [0, .935, 1.66], [.75, .925, 1.62]], .03, trim);
    const roof = new THREE.PlaneGeometry(1.42, 1.62, 24, 24); roof.rotateX(Math.PI / 2); const p = roof.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, -.05 * Math.pow(Math.abs(p.getX(i)) / .71, 2.6) - .02 * Math.pow(Math.abs(p.getZ(i)) / .81, 4)); roof.computeVertexNormals(); const rf = new THREE.Mesh(roof, cloth); rf.position.set(0, 1.435, .58); cb.add(rf);
    for (const s of [-1, 1]) { const vg = new THREE.BoxGeometry(.50, .15, .016, 12, 6, 1); const vm = new THREE.Mesh(vg, cloth); vm.position.set(s * .37, 1.408, -.075); vm.rotation.x = 1.36; cb.add(vm);
      const dr = new THREE.BoxGeometry(.05, .55, 1.55, 1, 10, 20); const dm = new THREE.Mesh(dr, trim); dm.position.set(s * .835, .625, .05); cb.add(dm); const ar = new THREE.CapsuleGeometry(.032, .34, 8, 16); ar.rotateX(Math.PI / 2); const am = new THREE.Mesh(ar, trim); am.position.set(s * .775, .74, .18); cb.add(am);
      const seat = new THREE.Group(); const bk = new THREE.Mesh(rounded(.50, .60, .13, .05), cloth); bk.position.set(0, .66, 0); bk.rotation.x = .20; const hd = new THREE.Mesh(rounded(.25, .17, .09, .04), cloth); hd.position.set(0, 1.045, .075); seat.add(bk, hd); seat.position.set(s * .37, 0, .74); cb.add(seat); }
    const bench = new THREE.Mesh(rounded(1.35, .52, .16, .06), cloth); bench.position.set(0, .66, 1.52); bench.rotation.x = .2; cb.add(bench);
    // sun-faded parcel shelf
    const ps = new THREE.Mesh(new THREE.BoxGeometry(1.4, .02, .4), trim); ps.position.set(0, .905, 1.62); cb.add(ps);
    // phone in a cradle, dark until TODAY
    const ph = out.phone = new THREE.Group(); ph.add(new THREE.Mesh(rounded(.074, .150, .009, .004), cab({ surf: 's.al=vec3(.02);s.r=.25;s.m=.6;' }))); const sc = new THREE.Mesh(new THREE.PlaneGeometry(.068, .142), cab({ uni: 'uniform vec3 uPh;', uniforms: { uPh: C.uPhone }, surf: `vec2 q=vUv;s.al=vec3(.004);s.r=.06;float b=0.;for(int i=0;i<5;i++){float y=.80-float(i)*.13;float me=mod(float(i),2.);float w=.46+.24*h11(float(i)*3.1);vec2 c=vec2(me>.5?.94-w*.5:.06+w*.5,y);vec2 d=abs(q-c)-vec2(w*.5,.045);b=max(b,smoothstep(.012,0.,max(d.x,d.y))*(me>.5?.62:.30));}s.em=uPhone*(.10+b*vec3(.85,.95,1.15))*.55;` })); sc.position.z = .0052; ph.add(sc); ph.position.set(.02, .985, -.53); ph.rotation.set(-.32, -.22, 0); cb.add(ph);
  }
  // hands on the wheel
  if (glb.wheel) { const w = out.wheel = new THREE.Group(); glb.wheel.traverse(o => { if (!o.isMesh) return; const M = o.material; o.material = cab({ uniforms: { tA: u(M.map), tN: u(M.normalMap), tR: u(M.roughnessMap) }, uni: 'uniform sampler2D tA,tN,tR;', side: THREE.DoubleSide, vert: 'vC=vec4(position,0.);', surf: `vec3 a=texture2D(tA,vUv).rgb;s.al=a*a;vec3 r=texture2D(tR,vUv).xyz;s.n=tn(tN,vUv,s.n,frameT(s.n),.9);float skin=smoothstep(.02,.12,a.r-a.b);s.r=mix(clamp(r.y,.25,.9),.48,skin);s.m=r.z*(1.-skin);s.tr=skin*.25;float dk=1.-smoothstep(.10,.22,dot(a,vec3(.333)));vec2 q=vP.xy*31.;float wear=dk*smoothstep(.45,.75,fbm(q*.7));s.r=mix(s.r,.20,wear*.7);s.al=mix(s.al,s.al*1.5+.008,wear);s.n=normalize(s.n+(vec3(vn(vP.xy*1300.),vn(vP.yz*1300.),vn(vP.zx*1300.))-.5)*.16);` }); o.frustumCulled = false; }); w.add(glb.wheel); w.position.set(-.37, .845, -.225); w.rotation.x = -.42; cb.add(w); }
  cb.traverse(o => { o.frustumCulled = false; });
  // glass planes: x across, y up the glass, z out of it
  const gm = new THREE.Matrix4().makeRotationX(Math.atan2(.80, .475)).setPosition(LANE, .915, -.95); out.glass = gm.clone().invert();
  out.glass2 = new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(LANE - .80, .915, .05).invert();
  out.move = (needle) => { if (out.needle) out.needle.rotation.z = (135 - 270 * needle * 1) * Math.PI / 180; C.uNeedle.value = needle; };
  return out;
}
function rounded(w, h, d, r) { const s = new THREE.Shape(); const x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2); const b = Math.min(r, d / 2) * .8; const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 4, curveSegments: 8 }); g.translate(0, 0, -(d - 2 * b) / 2); return g; }
function pbrCab(t, o) { return cab({ side: THREE.DoubleSide, uniforms: { tA: u(t.diff), tN: u(t.nor) }, uni: 'uniform sampler2D tA,tN;', vert: `vC=vec4(P-vec3(${LANE.toFixed(2)},0,0),0.);`, surf: `vec3 L=vC.xyz;vec3 an=abs(s.n);vec2 q=(an.y>an.x&&an.y>an.z?L.xz:an.x>an.z?L.zy:L.xy)*${o.scale.toFixed(1)};vec3 a=texture2D(tA,q).rgb;s.al=vec3(${o.col.join(',')})*(.5+1.2*dot(a,vec3(.333)));s.n=tn(tN,q,s.n,normalize(cross(vec3(.01,1.,.02),s.n)+1e-4),1.);s.r=.92;` }); }
/** Put a reconstructed mesh into metres: longest axis -> size, resting on y=0, optional yaw. */
export function fit(g, { size, axis, yaw = 0, ground = true, pitch = 0, roll = 0 }) { const h = new THREE.Group(); const a = new THREE.Group(); a.add(g); a.rotation.set(pitch, yaw, roll, 'YXZ'); h.add(a); h.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(h, true), s = b.getSize(v3()), c = b.getCenter(v3()); const k = size / (axis ? s[axis] : Math.max(s.x, s.y, s.z)); h.scale.setScalar(k); a.position.set(-c.x, ground ? -b.min.y : -c.y, -c.z); return h; }

// Chapter 8. What we were driving through all along. This scene is in kilometres.
import * as THREE from 'three';
import { U, NOISE, mat, key, smooth, smoother, clamp, lerp, v2, v3, v4, rng, LANE } from './common.js';
import { W, merge } from './world.js';
import { C, fit } from './car.js';
import { distAt } from './film.js';
import { Ward } from './ward.js';
import { CloudSea } from './cloudsea.js';
import { Sights, STAND } from './sights.js';
const u = value => ({ value });
export const SITE = { x: 60.51, z: 107.03, a: .52, h: 4.5054 };

export const R = { uEye: u(v3()), uL: U.uLDir, uLight: u(v3(1, .86, .66)), uK: u(0), uClock: U.uClock, uSite: u(v4(SITE.x, SITE.z, Math.sin(SITE.a), Math.cos(SITE.a))), uH0: u(SITE.h), uDayK: u(0), uCity: u(1) };

// Land that gets bigger the further you look: the same erosion at three scales, each range standing over the last.
const LAND = /* glsl */`
uniform sampler2D tH,tF;uniform vec4 uSite;uniform float uH0;
vec2 wp(vec2 q){return vec2(uSite.x+q.x*uSite.w+q.y*uSite.z,uSite.y-q.x*uSite.z+q.y*uSite.w);}
float hT(vec2 p,float cell){return textureLod(tH,p/240.,log2(max(cell/.156,1.))).r;}
float land(vec2 q,float cell){float r=length(q);vec2 p=wp(q);float w2=smoothstep(110.,420.,r),w3=smoothstep(700.,2300.,r);
 float h=hT(p,cell);if(w2>0.){float b=hT(p.yx/5.7+vec2(31.,77.),cell/5.7);h=mix(h,h*.55+b*4.3-1.2*w2,w2);}if(w3>0.){float b=hT(p/29.+vec2(140.,60.),cell/29.);h=mix(h,h*.4+b*17.-10.*w3,w3);}
 h-=uH0;float n=1.-smoothstep(.25,3.2,r);h-=n*(.30+.9*max(step(q.x,0.),step(0.,q.y))*(1.-smoothstep(.1,1.4,r)));return h-r*r/60000.;}
`;
// Air: thick and golden toward the Light, blue away from it.
const AIR = /* glsl */`
uniform vec3 uEye,uL,uLight;uniform float uDayK,uClock;
vec3 airCol(vec3 d){float m=max(dot(d,uL),0.);float h=exp(-max(d.y,0.)*5.5);return uLight*(vec3(1.,.60,.30)*(.030+.105*pow(m,4.))+vec3(1.,.80,.56)*(.018*pow(m,3.)+.06*pow(m,24.)))+vec3(.026,.052,.092)*(.45+.55*m);}
vec3 air(vec3 c,vec3 P){vec3 v=P-uEye;float r=length(v);vec3 d=v/r;float low=exp(-max(P.y+4.8,0.)*.75);float f=1.-exp(-pow(r/165.,.90)*(1.+.0*low));float mist=(1.-exp(-r*.024))*low*.72;f=1.-(1.-f)*(1.-mist);
 return mix(c,airCol(d)*uDayK*mix(1.,1.15,mist),f);}
`;
export const mk = (vert, frag, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...R, uNoise3: U.uNoise3, ...(o.u || {}) }, vertexShader: NOISE + (o.vh || '') + vert, fragmentShader: `precision highp float;precision highp sampler3D;uniform sampler3D uNoise3;${NOISE}${AIR}${frag}`, side: o.side ?? THREE.FrontSide, transparent: !!o.t, depthWrite: !o.t, depthTest: true, blending: o.blend ?? THREE.NormalBlending });

export class Reveal {
  constructor(app) {
    const { tex, glb, e } = app; this.g = new THREE.Group(); e.far.add(this.g); this.near = new THREE.Group(); e.near.add(this.near); tex.terF.flipY = false; tex.terF.needsUpdate = true;
    this._occ(app.e.r, tex); this._land(tex); this._edge(tex); this._rocks(glb); this._view(); this._ward(glb, tex); this.sights = new Sights(this.g, this.near, tex, this.cube.texture); this.clouds = new CloudSea(AIR, R); this.g.visible = false; this.near.visible = false;
  }
  // how much sky each point of the mountains can see, worked out once from the heights
  _occ(r, tex) {
    const t = this.occ = new THREE.WebGLRenderTarget(2048, 2048, { type: THREE.UnsignedByteType, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true }); t.texture.anisotropy = 8; const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tH: u(tex.terH) }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;uniform sampler2D tH;varying vec2 v;float H(vec2 p,float l){return textureLod(tH,p,l).r;}
void main(){float h=H(v,0.)+.004,s=0.,w=0.;vec2 b=vec2(0.);for(int i=0;i<20;i++){float a=(float(i)+.5)*.314159;vec2 d=vec2(cos(a),sin(a));float mx=0.;float t=.10;for(int k=0;k<15;k++){float q=(H(v+d*t/240.,log2(max(t*.18/.156,1.)))-h)/t;mx=max(mx,q);t*=1.42;}float sn=mx/sqrt(1.+mx*mx);s+=1.-sn;b+=d*(1.-sn);}s/=20.;b/=20.;float near=0.;for(int i=0;i<12;i++){float a=float(i)*.5236;vec2 d=vec2(cos(a),sin(a));near+=H(v+d*.32/240.,0.)-h;}near/=12.;gl_FragColor=vec4(s*s,b*2.+.5,clamp(near*5.+.5,0.,1.));}` });
    const s = new THREE.Scene(), q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); r.setRenderTarget(t); r.render(s, new THREE.Camera()); r.setRenderTarget(null); m.dispose();
  }
  // the drop below the road, and what lies above it: scans of real cliffs at their real size
  _rocks(glb) {
    const G = this.rocks = new THREE.Group(), src = {}; for (const [k, sc] of Object.entries(glb.rocks)) sc.traverse(o => { if (!o.isMesh) return; const M = o.material, g = o.geometry, n = g.attributes.normal; let f = 0; for (let i = 0; i < n.count; i += 7) f += n.getZ(i); for (const t of ['map', 'normalMap', 'roughnessMap']) if (M[t]) { M[t].colorSpace = THREE.NoColorSpace; M[t].anisotropy = 12; }
      src[k] = { g, f: Math.sign(f) || 1, m: mat({ side: THREE.DoubleSide, uniforms: { tA: u(M.map), tN: u(M.normalMap), tR: u(M.roughnessMap) }, uni: 'uniform sampler2D tA,tN,tR;', surf: `vec3 a=texture2D(tA,vUv).rgb,r=texture2D(tR,vUv).xyz;a*=a;float l=dot(a,vec3(.3,.6,.1));vec3 ng=s.n;s.n=tn(tN,vUv,s.n,frameT(s.n),1.15);s.al=mix(vec3(l),a,.55)*vec3(.98,.86,.74)*.92;float big=fbm(vP.xz*.045+vP.y*.03);s.al*=.62+.85*big;float top=smoothstep(.62,.88,s.n.y+.25*(fbm(vP.xz*.7)-.5));s.al=mix(s.al,vec3(.050,.056,.030)*(.6+.8*vn(vP.xz*3.)),top*.75);s.r=clamp(r.y,.55,1.);float dn=clamp((-vP.y-2.)/60.,0.,1.);float sk=pow(clamp(.5+.5*dot(s.n,normalize(vec3(-.55,.62,.45))),0.,1.),2.2);s.em=s.al*uAmb*vec3(1.2,1.05,.95)*10.*sk*mix(1.,.45,dn)*r.x;s.ao=r.x;` }) }; });
    const put = (k, x, y, z, yaw, tilt, sc, mir = 1) => { const q = src[k]; if (!q) return; const o = new THREE.Mesh(q.g, q.m), W = new THREE.Group(); o.rotation.y = q.f > 0 ? 0 : Math.PI; const T = new THREE.Group(); T.add(o); T.rotation.x = tilt; T.scale.set(sc * mir, sc, sc); W.add(T); W.position.set(x, y, z); W.rotation.y = yaw; o.userData = { inMirror: false, castHead: false }; G.add(W); }; const HP = Math.PI / 2;
    // down and down, each step a different stretch of cliff, the steps growing as they go
    const K = ['coastal_cliff_01', 'coastal_cliff_04', 'coastal_cliff_02'], rr = rng(17); const run = (x, y, s, z0, z1, tilt) => { let z = z1 - rr() * 40 * s; while (z > z0) { const k = K[Math.floor(rr() * 2.6)], L = (k === 'coastal_cliff_02' ? 41 : 90) * s; put(k, x + (rr() - .5) * 3 * s, y - rr() * 2.5 * s, z - L * .5, -HP + (rr() - .5) * .16, tilt + rr() * .10, s * (.92 + rr() * .2), rr() < .5 ? -1 : 1); z -= L * .84; } };
    { let x = -14.2, y = -11.6, s = 1; for (let t = 0; t < 15; t++) { run(x, y, s, -122 - t * 22, 236 + t * 6, .34); s *= 1.075; x -= 6.4 * s; y -= 12.4 * s; } }
for (let n = 0; n < 30; n++) { const x = 48 + 190 * Math.pow(rr(), 1.2), z = 60 - rr() * 290, k = K[1 + Math.floor(rr() * 2)], s = .38 + rr() * .75; put(k, x, (x - 14) * .46 - 5.2 * s, z, -HP + (rr() - .5) * 1.5, .02 + rr() * .1, s, rr() < .5 ? -1 : 1); }
    // above the road: outcrops and boulders in the slope
    for (const [k, x, y, z, a, t, s] of [['coastal_cliff_02', 27, 3.0, 2, -HP + .12, .10, 1.0], ['coastal_cliff_02', 30, 4.5, -44, -HP - .15, .06, 1.15], ['coastal_cliff_04', 46, 9, -26, -HP + .05, .05, 1.1], ['rock_face_01', 13.8, -.4, -6.5, -HP + .5, 0, 1.0], ['rock_face_02', 15.0, -.3, 1.6, -HP - .7, 0, 1.2], ['rock_face_01', 17.5, .6, -21, -HP - .3, 0, 1.5], ['coast_land_rocks_02', 12.6, -.35, -13, .4, 0, .8], ['coast_land_rocks_04', 15.5, .0, 7.2, 1.2, 0, .55], ['coast_rocks_05', 11.8, -.4, -2.6, 2.2, 0, .55], ['coast_rocks_05', 12.4, -.3, 27.5, .7, 0, .8], ['rock_face_02', 24.5, 1.4, 14, -HP + .2, 0, 1.6]]) put(k, x, y, z, a, t, s);
    G.traverse(o => { o.frustumCulled = false; }); this.near.add(G);
  }
  // where the road began: broken asphalt, its bed, and the rock under it
  _edge(tex) { const p = [], ix = [], nx = 90, ny = 26; for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { p.push(-7 + 14 * i / nx, -Math.pow(j / ny, 1.7) * 16, 33.6); if (i && j) { const a = i * (ny + 1) + j; ix.push(a - ny - 2, a - ny - 1, a - 1, a - ny - 1, a, a - 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 2 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix);
    const m = mat({ side: THREE.DoubleSide, uniforms: { tK: u(tex.rock.diff), tKN: u(tex.rock.nor), tA: u(tex.asphalt.diff) }, uni: 'uniform sampler2D tK,tKN,tA;', vert: 'float jz=(vn(vec2(P.x*.9,3.))-.5)*1.9+(vn(vec2(P.x*3.7,7.))-.5)*.5;float d=-P.y;P.z+=jz-.12*step(.18,d)*vn(vec2(P.x*5.,d*3.))+smoothstep(.5,9.,d)*(1.5*vn(vec2(P.x*.5,d*.4))-2.2);if(abs(P.x)>4.1)P.y-=.10+.25*vn(P.xx);vC.x=d;', surf: `float d=vC.x;vec2 q=vec2(vP.x,vP.y+vP.z*.4);vec3 r=texture2D(tK,q/3.).rgb;vec3 a=texture2D(tA,q*2.).rgb;s.al=mix(a*a*.5,r*r*.8,smoothstep(.13,.17,d+.03*vn(q*9.)));s.al=mix(s.al,vec3(.10,.085,.065)*(.5+h21(floor(q*26.))),step(.15,d)*smoothstep(.55,.42,d+.1*vn(q*4.)));s.n=tn(tKN,q/3.,s.n,vec3(1.,0.,0.),1.1);s.r=.9;` }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.visible = false; this.near.add(o); }
  _land(tex) {
    const NA = 1920, NR = 620, sec = 12, r0 = .22, r1 = 5200; const rad = i => r0 * Math.pow(r1 / r0, i / (NR - 1));
    const m = mk(`${LAND}uniform vec3 uL;varying vec3 vP;varying float vS,vR;
void main(){float r=length(position.xz);vec2 q=position.xz;float cell=r*.0125;float h=land(q,cell);vP=vec3(q.x,h,q.y);vR=r;
 // the Light finds the ridges first: march toward it across the heights
 float s=1.;float t=cell*1.5+.02;vec2 l=normalize(uL.xz+1e-4);float tl=uL.y/max(length(uL.xz),.02);for(int i=0;i<22;i++){float hh=land(q+l*t,max(cell,t*.10));float c=(h+.012+tl*t-hh)/(t*.055+.02);s=min(s,c);if(s<-1.)break;t*=1.34;}vS=smoothstep(-.7,.9,s);
 gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      `${LAND}uniform sampler2D tK,tKN,tO;uniform float uCity;uniform vec4 uPool;uniform vec3 uPoolC;varying vec3 vP;varying float vS,vR;
void main(){vec2 q=vP.xz;float px=max(length(fwidth(q)),1e-4);float e=max(px*.8,.11*max(1.,vR/160.));float hc=land(q,e),hx=land(q+vec2(e,0.),e),hz=land(q+vec2(0.,e),e);vec3 n=normalize(vec3(hc-hx,e,hc-hz));
 vec2 p=wp(q);vec3 f=texture2D(tF,p/240.,log2(max(px/.156,1.))*.0).xyz;
 float big=smoothstep(110.,420.,vR);if(big>0.)f=mix(f,texture2D(tF,(p.yx/5.7+vec2(31.,77.))/240.).xyz,big);
 // gullies below the resolution of the bake
 float dt=smoothstep(26.,3.,vR);vec3 kn=texture2D(tKN,p*1.9).xyz*2.-1.;vec3 kn2=texture2D(tKN,p*.47+.3).xyz*2.-1.;n=normalize(n+vec3(kn.x,0.,-kn.y)*.55*dt+vec3(kn2.x,0.,-kn2.y)*.40*smoothstep(70.,8.,vR));
 float alt=vP.y+uH0;float slope=1.-n.y;float altN=alt/mix(1.,4.6,big);
 vec2 ks=abs(n.x)>abs(n.z)?vec2(p.y,alt):vec2(p.x,alt);float sl=smoothstep(.16,.40,slope);vec3 k=mix(texture2D(tK,p*1.3).rgb,texture2D(tK,ks*1.9).rgb*.6+texture2D(tK,ks*.43).rgb*.5,sl);k=mix(vec3(.30),k,dt);vec3 rock=mix(vec3(.105,.098,.098),vec3(.20,.175,.155),f.y)*(.6+k.g*1.1);
 float nz=fbm(p*.9);float veg=smoothstep(3.4,1.0,altN+nz*1.3-.5)*smoothstep(.50,.18,slope);vec3 green=mix(vec3(.018,.040,.030),vec3(.045,.066,.034),nz);
 vec3 al=mix(rock,green,veg);float snow=smoothstep(4.5,6.0,altN+nz*1.6-.8)*smoothstep(.62,.28,slope);al=mix(al,vec3(.62,.66,.72),snow);
 float floor_=smoothstep(.55,.12,altN);al=mix(al,vec3(.030,.052,.050),floor_*.85);
 // close under the road the valley side is seen from a few hundred metres: rock, scree and trees at that size
 {float cd=smoothstep(7.,.7,length(vP-uEye));if(cd>0.){vec2 kq=abs(n.x)>abs(n.z)?vec2(p.y,alt):vec2(p.x,alt);float sf=smoothstep(.10,.30,slope);vec3 a1=mix(texture2D(tK,p*9.).rgb,texture2D(tK,kq*9.).rgb,sf),a2=mix(texture2D(tK,p*41.+.3).rgb,texture2D(tK,kq*41.+.3).rgb,sf);vec3 b1=mix(texture2D(tKN,p*9.).xyz,texture2D(tKN,kq*9.).xyz,sf)*2.-1.,b2=mix(texture2D(tKN,p*41.+.3).xyz,texture2D(tKN,kq*41.+.3).xyz,sf)*2.-1.;float crag=vn(p*17.)*.5+vn(p*39.)*.3+vn(p*88.)*.2;n=normalize(n+vec3(b1.x*1.5+b2.x*1.1+(vn(p*23.)-.5)*1.7,0.,-b1.y*1.5-b2.y*1.1+(vn(p.yx*23.+4.)-.5)*1.7)*cd);al=mix(al,al*(.28+1.5*a1.g*a1.g*2.2)*(.45+1.1*a2.g)*(.55+.9*crag),cd);float tr=smoothstep(.60,.72,vn(p*31.)*.55+vn(p*120.)*.45+.10*(1.-sf))*cd;al=mix(al,vec3(.012,.020,.012),tr*.8);}}
 // beds of harder and softer rock, scree fanned out below the faces, dust in the hollows, bare crests
 {float bd=alt*mix(2.6,.55,big)+.55*fbm(p*.35)+.12*fbm(p*2.3);float st=vn(vec2(bd*3.1,1.7))*.6+vn(vec2(bd*11.,4.2))*.4;float face=smoothstep(.20,.42,slope);al*=mix(1.,.52+.98*st,face);vec4 o0=texture2D(tO,p/240.);float hol=(o0.w-.5)*2.;float scr=smoothstep(.10,.18,slope)*smoothstep(.34,.22,slope)*(1.-veg*.7)*(1.-floor_);vec3 sc_=mix(vec3(.150,.132,.112),vec3(.235,.205,.17),vn(p*9.)*.5+f.x*.5);al=mix(al,sc_*(.75+.5*vn(p*23.)),scr*.75*step(altN,6.));al*=mix(1.,1.45,clamp(-hol*1.4,0.,1.)*(1.-snow))*mix(1.,.62,clamp(hol,0.,1.));}
 float nl=max(dot(n,uL),0.);vec4 oc=texture2D(tO,p/240.);if(big>0.)oc=mix(oc,texture2D(tO,(p.yx/5.7+vec2(31.,77.))/240.),big);float ao=oc.x*mix(.6,1.,f.y);vec3 V=normalize(uEye-vP);
 vec2 bw=(oc.yz-.5)*2.;vec3 bent=normalize(vec3(bw.x*uSite.w-bw.y*uSite.z,1.1,bw.x*uSite.z+bw.y*uSite.w));
 vec3 sun=uLight*vec3(1.,.80,.56)*3.1*uDayK;vec3 amb=(vec3(.060,.092,.146)*(.35+.65*max(dot(n,bent),0.))+uLight*vec3(1.,.62,.36)*.030*max(dot(normalize(vec3(-uL.x,.35,-uL.z)),n),0.))*uDayK;
 vec3 c=al*(sun*nl*vS*.37*mix(.55,1.,oc.x)+amb*ao*1.25+uLight*vec3(1.,.70,.44)*.05*uDayK*(1.-oc.x)*vS);
 if(uPool.w>0.){vec3 dq=uPool.xyz-vP;float r2=dot(dq,dq);c+=al*uPoolC*uPool.w*max(dot(n,dq*inversesqrt(r2))+.15,0.)/(1.+r2*.012);}
 // standing water on the valley floors, bright toward the Light
 float river=smoothstep(.46,.70,f.x);float wat=max(river*.9,floor_*smoothstep(.58,.48,fbm(p*.31+4.)))*smoothstep(.10,.02,slope);vec3 H=normalize(V+uL);float gl=pow(max(dot(normalize(vec3(n.x*.12,1.,n.z*.12)),H),0.),260.);float fr=.03+.97*pow(1.-max(V.y,0.),5.);c=mix(c,airCol(reflect(-V,vec3(0.,1.,0.)))*uDayK*fr*1.4+uLight*gl*2.6*vS*uDayK,wat*.85);
 // lights that are not cities: they follow the water, branch with it, and breathe
 float lo=smoothstep(2.9,.6,altN)*smoothstep(.26,.07,slope);float dens=smoothstep(.10,.75,f.x)*lo;float lit=0.;vec3 lc=vec3(0.);
 for(int i=0;i<3;i++){float s=i==0?3.1:i==1?8.3:21.;s/=mix(1.,5.,big);float fp=px*s;float vis=smoothstep(1.6,.35,fp);vec2 g=p*s;vec2 id=floor(g);vec2 h=h22(id+float(i)*17.);vec2 fq=fract(g)-.2-.6*h;float rr=length(fq);float on=step(1.-dens*.80,h21(id+7.1));float br=.55+.45*sin(uClock*(.25+h.x*.5)+h.y*6.3+dot(id,vec2(.21,.13)));float r_=max(.055,fp*.85);float pt=exp(-rr*rr/(r_*r_))*(.055*.055)/(r_*r_);vec3 cc=mix(vec3(1.,.66,.30),mix(vec3(.45,.95,.80),vec3(.75,.70,1.),step(.86,h.y)),smoothstep(.52,.74,fbm(p*.055+9.)));lc+=cc*on*br*pt*(i==0?3.2:i==1?2.2:1.3);lit+=dens*(1.-vis)*.0;}
 float shade_=1.-.72*nl*vS*uDayK;c+=lc*uCity*7.*shade_;c+=vec3(1.,.64,.32)*pow(dens,1.8)*uCity*.050*shade_*mix(vec3(1.),vec3(.5,1.3,1.4),smoothstep(.52,.74,fbm(p*.055+9.)));
 c=air(c,vP);gl_FragColor=vec4(min(c,vec3(60.)),1);}`, { u: { tH: u(tex.terH), tF: u(tex.terF), tO: u(this.occ.texture), tK: u(tex.rock.diff), tKN: u(tex.rock.nor), uPool: this.uPool = u(v4(0, 0, 0, 0)), uPoolC: this.uPoolC = u(v3()) }, side: THREE.DoubleSide });
    this.landMat = m; this.sectors = [];
    for (let s = 0; s < sec; s++) {
      const a0 = s / sec * Math.PI * 2, n = NA / sec, p = new Float32Array((n + 1) * NR * 3), ix = new Uint32Array(n * (NR - 1) * 6); let k = 0;
      for (let i = 0; i < NR; i++) for (let j = 0; j <= n; j++) { const a = a0 + j / NA * Math.PI * 2, r = rad(i); p[k++] = Math.sin(a) * r; p[k++] = 0; p[k++] = -Math.cos(a) * r; }
      k = 0; for (let i = 0; i < NR - 1; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; ix[k++] = a; ix[k++] = a + 1; ix[k++] = b; ix[k++] = a + 1; ix[k++] = b + 1; ix[k++] = b; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(new THREE.BufferAttribute(ix, 1)); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.userData.a = a0 + Math.PI / sec; this.g.add(o); this.sectors.push(o);
    }
  }
  // the country around us, kept as a live cube: what clear things bend and mirror
  _view() { this.cube = new THREE.WebGLCubeRenderTarget(512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter }); this.cubeCam = new THREE.CubeCamera(.05, 6000, this.cube); this.face = 0; this.cubeN = 0; }
  // One lit window by the road, and somebody being told they can go home.
  _ward(glb, tex) { this.W = new Ward(tex.wardData, glb); this.ward = this.W.g; this.ward.position.set(9.6, 0, 18); this.ward.traverse(o => { o.frustumCulled = false; o.userData.inMirror = false; }); this.near.add(this.ward); if (glb.car0) for (const [x, z, r, c] of [[5.6, 11.4, .12, '.10,.11,.13'], [5.5, 26.4, 3.0, '.13,.035,.03']]) { const q = glb.car0.clone(true); q.traverse(o => { if (!o.isMesh) return; const M = o.material; o.material = mat({ uniforms: { tA: u(M.map), tN: u(M.normalMap), tR: u(M.roughnessMap) }, uni: 'uniform sampler2D tA,tN,tR;', surf: `vec4 a=texture2D(tA,vUv);vec3 r=texture2D(tR,vUv).xyz;float gr=smoothstep(.0,.05,a.g-max(a.r,a.b)*.98);s.al=mix(a.rgb*a.rgb,vec3(${c})*(.4+a.g*1.4),gr);s.r=clamp(r.y,.12,.9);s.m=r.z;s.cl=1.;` }); o.frustumCulled = false; o.userData = { inMirror: false }; }); q.position.set(x, .02, z); q.rotation.y = r; this.near.add(q); (this.cars || (this.cars = [])).push(q); } }
  set(film, T, clock) {
    const on = T >= 540 && T < 625; this.g.visible = on; this.near.visible = on; if (!on) return; const { e, sky, cam, P, signs } = film, f = e.fx, k = sky.u, x = T;
    C.uMirOn.value = 0; f.farMesh = 1; f.black = Math.max(1 - smoother(540.2, 548, x), .97 * Math.exp(-Math.pow((x - 549.85) / .34, 2))); f.mirror = 0; f.cabin = 1;
    const up = key(x, [540, 0], [549, .10], [556, .34], [563, .62], [572, .80], [592, .92], [625, 1]);      // how far the Light has climbed
    const L = [.24 - .04 * up, -.02 + .44 * Math.pow(up, 1.15), -1]; U.uLDir.value.set(...L).normalize(); const day = smoother(540.5, 566, x); R.uDayK.value = .03 + .66 * Math.pow(smoother(543, 566, x), 1.35); R.uCity.value = lerp(3.4, 2.9, up);
    k.uDay.value = day; k.uGlow.value.set(.050 + .022 * up, 2.2 * smooth(540.5, 549, x) * (1 + 1.2 * up), 1, 0); k.uCloud.value = 0; k.uStars.value = .9 * smooth(543, 552, x) * (1 - .75 * up); k.uWall.value.x = 0; k.uLight.value.set(1, .85, .64).multiplyScalar(1); k.uSkyHi.value.set(.0010, .0018, .0042); k.uSkyLo.value.set(.004, .007, .012);
    U.uLCol.value.set(1, .78, .54).multiplyScalar(2.7 * Math.pow(day, 1.2)); U.uHeadI.value.set(0, 0, 0); C.uHeadsOn.value = 0; C.uDash.value.setScalar(0); C.uTail.value = 0; U.uFog.value.set(.0016, .05, 0, 0); U.uRain.value = 0; U.uWind.value = .18; U.uAmb.value.set(.010, .016, .026).multiplyScalar(day); U.uFogC.value.set(.004, .007, .012).multiplyScalar(day); U.uWet.value = .8;
    W.uCliff.value = 1; W.uDensity.value = .30; W.uOpen.value.set(300, -1e5); W.uRoadEnd.value.set(34, -1e5); W.uPole.value = 1; W.uPoleZ.value = -52; W.uClearX.value.x = 44; f.air = .5;
    U.uBend.value.set(.00020, -.00006); W.uRoadEnd.value.set(33.6, -395); film.world.farm.visible = false; film.world.forest.visible = x > 549.0;
    // camera: in the dark cabin; out and up beside the car; long still look; the window; the road behind us; ahead again
    const mix3 = (a, b, k) => a.map((q, i) => q + (b[i] - q) * k), A0 = [LANE + .1, 2.4, 2.6], A1 = [-68, 71, 158], A2 = [6.9, 2.0, 17.92], A3 = [2.4, 6.8, -8], A4 = [68, 150, 182]; let p, yw, pt, fv;
    const OUT = u => .84 * smooth(0, 1, Math.min(Math.pow(u, .82) * 1.04, 1)) + .16 * u; const TAU = Math.PI * 2, C1 = STAND[0];
    if (x < 552) { p = key(x, [549, [LANE - .37, 1.17, .34]], [552, A0]); yw = 0; pt = -.03; fv = 54; }
    else if (x < 566.2) { const u = (x - 552) / 15.5, k = OUT(u), side = 7.5 * Math.sin(Math.PI * clamp(u * 1.5)) * (1 - u); p = mix3(A0, A1, Math.pow(k, 1.55)); p[0] += side; p[1] += side * .3; yw = lerp(0, .20, smoother(552, 559, x)) + .16 * Math.sin(Math.PI * clamp(u * 1.7)); pt = lerp(-.03, -.105, smoother(552, 560, x)); fv = 51; } // out of the car, back over the drop, and still drifting when it settles
    else if (x < 592) { // down to the road again, and along it: three boards, three things nobody could see from here
      const u0 = (566.2 - 552) / 15.5, k0 = OUT(u0), W0 = mix3(A0, A1, Math.pow(k0, 1.55)), k = smoother(566.2, 571.2, x), h = Math.sin(Math.PI * k); const s1 = 7.5 * Math.sin(Math.PI * clamp(u0 * 1.5)) * (1 - u0); W0[0] += s1; W0[1] += s1 * .3; const y0 = .20 + .16 * Math.sin(Math.PI * clamp(u0 * 1.7));
      const cz = key(x, [566.2, -47.6], [571.2, -46.6], [576.0, -44.6], [578.8, -35.2], [583.8, -32.6], [586.4, -21.4], [591.4, -18.2], [594, -6]), cx = key(x, [566.2, 1.3], [571.2, 1.05], [576, .8], [578.8, 2.1], [583.8, 1.85], [586.4, 1.5], [591.4, 1.1], [594, 1.0]), q = [cx, C1.cam[1] + .05 * Math.sin((x - 571) * .5), cz]; p = mix3(W0, q, 1 - Math.pow(1 - k, 1.2)); p[1] += 9 * h;
      yw = lerp(y0, key(x, [566.2, .40], [571.2, .47], [576.0, .56], [578.8, 1.25], [583.8, 1.37], [586.4, 2.00], [591.4, 2.13], [593.4, 2.75]), smoother(566.4, 570.9, x)); pt = lerp(-.105, key(x, [571, .112], [576, .118], [579, .150], [584, .146], [587, .152], [592, .140]), smoother(566.6, 571.2, x)); fv = lerp(51, 40, smoother(567, 571.5, x)); }
    else if (x < 602.4) { // on round to the other side of the road, where there is one lit window
      const k = smoother(591.2, 595.8, x), z0 = key(x, [586.4, -21.4], [591.4, -18.2], [594, -6]), x0 = key(x, [586.4, 1.5], [591.4, 1.1], [594, 1.0]), kz = smoother(590.4, 595.6, x), kx = smoother(592.4, 596.0, x); p = [lerp(x0, A2[0], kx), lerp(2.12, A2[1], k), lerp(z0, A2[2], kz)]; p[0] += .28 * smooth(595.8, 602.2, x); const dx = 9.6 - p[0], dz = 17.92 - p[2]; let aim = Math.atan2(-dx, -dz); if (aim < 0) aim += TAU; yw = lerp(key(x, [586.4, 2.00], [591.4, 2.13], [593.4, 2.75]), aim, smoother(591.6, 595.3, x)); pt = lerp(.140, -.055, smoother(591.6, 595.2, x)); fv = lerp(40, 27, smoother(592.6, 596.4, x)); }
    else { // and behind us, all of it, about as long as a driveway
      const k = smoother(602.4, 607.4, x), m = smooth(606, 613, x); p = mix3([7.18, 2.0, 17.92], A3, k); p[0] -= 7 * Math.sin(Math.PI * k); p[1] += 2.6 * m; p[2] -= 5 * m; yw = lerp(TAU - 1.571, TAU - 3.09, k); pt = lerp(-.055, -.235, k) - .03 * m; fv = lerp(27, 52, k); f.veil = [3.2, 2.75, 2.1, .97 * smoother(609.6, 612.9, x)]; }
    const o = smooth(549, 551, x); cam.x = p[0]; cam.y = p[1]; cam.z = p[2]; cam.out = x > 549.7 ? 1 : 0; f.cabin = cam.out ? 0 : 1;
    cam.yaw = yw; cam.pitch = pt; cam.fov = fv; f.cloud = x > 549.7 && !(x > 595.2 && x < 602.8) ? this.clouds : null;
    f.exposure = key(x, [540, 1.9], [549, 1.6], [556, 1.45], [561, 1.08], [570, .94], [577, 1.0], [592, 1.0], [596, .90], [625, .90]); f.bloom = .13; f.vignette = .30; f.glass = cam.out ? 0 : .6; f.sat = 1.06; P.shadowCenter.set(0, 4, -20); P.shadowW = 60; P.shadowT = 40; P.shadowB = -16; U.uLSoft.value = 3.2;
    const s = signs.S.bylight; s.visible = true; const zs = -(distAt(547.2) + 21 - film.s); s.position.set(7.9, 0, zs); s.rotation.y = -.16; U.uClear.value.set(-58, 1e5, 1e5, 1e5);
    // the seas' bent view: one face of land and sky a frame, all six after a jump
    if (this.last === undefined || Math.abs(T - this.last) > .5) this.cubeN = 0; this.last = T;
    { const bk = x > 602.5 && x < 625, S = signs.S; this.ward.visible = x > 549.7; for (const q of this.cars || []) q.visible = x > 549.7; this.rocks.visible = x > 549.0; const L = [['loop', 6.5, .52], ['today', 12.5, .46], ['neon', 19.5, .34], ['stone', 28.8, 1.15]]; for (const [n, z, k] of L) { const q = S[n]; q.scale.setScalar(bk ? k : 1); if (bk) { q.visible = true; q.position.set(n === 'stone' ? -2.6 : -5.0 - (n === 'today' || n === 'orders' ? .9 : 0), 0, z); q.rotation.y = Math.PI - .28; } } if (bk) { S.neon.userData.uOn.value = 1; const e0 = film.eras, F = e0.fires[0].o; e0.g.visible = true; e0.g.children.forEach(c => { c.visible = c === F; }); F.position.set(1.4, .0, 30.6); F.visible = true; U.uSpot.value.set(-1.8, .8, 30.6, 8); U.uSpotC.value.set(1, .46, .15).multiplyScalar(5); this._bk = 1; } else if (this._bk) { this._bk = 0; film.eras.g.children.forEach(c => { c.visible = true; }); film.eras.g.visible = false; } }
    if (this.ward.visible) this.W.act(579.6 + (x - 594.6), clock, 1.0);
    { const w = smooth(592, 595, x) * (1 - smooth(603, 606, x)), hi = smooth(558, 563, x) * (1 - smooth(566.5, 570.5, x));  U.uAmb.value.multiplyScalar(1 + 1.3 * Math.min(hi, 1)); U.uWet.value = .8 - .74 * smooth(546, 556, x); W.uPuddle.value = 1 - smooth(546, 554, x); U.uFog.value.set(lerp(.0016, .00105, Math.min(hi, 1)), lerp(.05, .0035, Math.min(hi, 1)), 0, 0); P.shadowW = 60 + 330 * hi; P.shadowT = 40 + 150 * hi; P.shadowB = -16 - 190 * hi; const Q = this.sights.set(x, film); if (Q.sign && Q.w > 0 && Q.sign.visible) { const n = v3(Math.sin(Q.sign.rotation.y), 0, Math.cos(Q.sign.rotation.y)); U.uSpot2.value.set(Q.sign.position.x + n.x * 1.3, 2.75, Q.sign.position.z + n.z * 1.5, 7); U.uSpot2C.value.set(1, .90, .74).multiplyScalar(4.6 * Q.w); } { const q = this.sights; const g = q.life.visible ? q.uLife.value : 0; this.uPool.value.set(q.life.position.x, q.life.position.y, q.life.position.z, g); this.uPoolC.value.set(1, .62, .36).multiplyScalar(1.1); film.world.poles.visible = film.world.wires.visible = film.world.posts.visible = !(x > 566 && x < 602.4); k.uStars.value *= 1 + .9 * smooth(584, 586, x) * (1 - smooth(592, 594, x)); const dk = smooth(584.4, 586.6, x) * (1 - smooth(592, 594.4, x)); k.uDay.value *= 1 - .55 * dk; } if (this.ward.visible && x > 590) { U.uSpot.value.set(9.05, 2.5, 20.75, 7); U.uSpotC.value.set(1, .72, .44).multiplyScalar(3.2); } f.exposure *= lerp(1, .92, w); f.vignette = lerp(f.vignette, .5, w); }
    // far scene keeps kilometres; only the sectors we face are drawn
    R.uEye.value.set(cam.x * .001, cam.y * .001 + .002, cam.z * .001); for (const q of this.sectors) { let d = Math.abs(((q.userData.a - (-(cam.yaw + film.look.yaw))) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI); q.visible = d < 1.15; }
  }  /** Called by the engine before the world is drawn. */
  prepare(r, skyDraw) {
    const Q = this.sights; if (!this.g.visible || !Q.life.visible) return; const hide = [Q.life, Q.world, Q.halo, Q.gal, Q.spark, ...Q.moons], was = hide.map(o => o.visible); hide.forEach(o => { o.visible = false; }); const n = this.cubeN < 6 ? 6 : 1; const cc = this.cubeCam; if (cc.coordinateSystem !== r.coordinateSystem) { cc.coordinateSystem = r.coordinateSystem; cc.updateCoordinateSystem(); } cc.position.set(-6, 3, -24); cc.updateMatrixWorld(true); const vis = this.sectors.map(q => q.visible); this.sectors.forEach(q => { q.visible = true; }); const eye = R.uEye.value.clone(); R.uEye.value.copy(cc.position);
    for (let i = 0; i < n; i++) { const c = cc.children[this.face]; this.cube.texture.generateMipmaps = i === n - 1; r.setRenderTarget(this.cube, this.face); r.clear(); skyDraw(r, c); r.setRenderTarget(this.cube, this.face); r.render(this.g.parent, c); this.face = (this.face + 1) % 6; this.cubeN++; }
    R.uEye.value.copy(eye); this.sectors.forEach((q, i) => { q.visible = vis[i]; }); hide.forEach((o, i) => { o.visible = was[i]; }); r.setRenderTarget(null);
  }
}

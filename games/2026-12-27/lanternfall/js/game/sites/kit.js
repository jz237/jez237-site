// What the troubled chimes are built from: strings of light, gauge hoops, bubbles of song, living flame, glass bells, heart-knots and the roots that feed on them.
// Everything here is drawn in immediate mode: a site puts what it wants to see each frame, and anything nobody asked for is gone. Nothing can leak between levels.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp } from '../../core/noise.js';
import { strip } from '../../render/fx-pool.js';
import { build, flat, MIX } from '../weapons.js';
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = v3(), B = v3(), N = v3(), Q = new THREE.Quaternion(), S1 = v3(1, 1, 1), M4 = new THREE.Matrix4();
export const UP = v3(0, 1, 0), WARM = new THREE.Color(1, .62, .24), GOLD = new THREE.Color(1, .72, .36), WHITE = new THREE.Color(1, .95, .86);
// Any two directions at right angles to n
export const basis = (n, u, v) => { u.crossVectors(n, Math.abs(n.y) < .9 ? UP : S1.set(1, 0, 0)).normalize(); v.crossVectors(n, u); S1.set(1, 1, 1); };

// One draw call whose rows are rewritten every frame. A row is a few vec4s.
class Rows {
  constructor(G, geo, mat, cap, n, scene, order = 0) {
    this.G = G; const g = this.geo = new THREE.InstancedBufferGeometry(); if (geo.index) g.setIndex(geo.index); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); this.cap = cap; this.n = 0; this.stamp = -1; this.shut = true; this.warm = 0;
    this.a = 'ABCD'.slice(0, n).split('').map(c => { const t = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); t.setUsage(THREE.DynamicDrawUsage); g.setAttribute('i' + c, t); return t; }); g.instanceCount = 0;
    const m = this.mesh = new THREE.Mesh(g, mat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = order; scene.add(m);
  }
  // Starts a row (values for A, B, C, D in turn follow through set). The first after a drawn frame begins afresh, for frames also pass while time stands still
  row() { const t = this.G.time; if (this.shut || this.stamp !== t) { this.stamp = t; this.shut = false; this.n = 0; } return this.n < this.cap ? this.n++ * 4 : -1; }
  set(k, i, x, y, z, w) { const d = this.a[k].array; d[i] = x; d[i + 1] = y; d[i + 2] = z; d[i + 3] = w; }
  // While the pilot is dead nobody updates the sites, but the room should not empty
  flush() { this.shut = true; let n = this.stamp === this.G.time || !this.G.player.alive ? this.n : 0; if (!n && this.warm) { for (const t of this.a) t.array.fill(0, 0, 4); n = 1; } if (this.warm) this.warm--; this.mesh.visible = n > 0; this.geo.instanceCount = n; if (n) for (const t of this.a) { t.clearUpdateRanges(); t.addUpdateRange(0, n * 4); t.needsUpdate = true; } }
  clear() { this.n = 0; this.stamp = -1; }
}

// ---- strings: a line of light that hangs, hums at a number of half-waves, and carries packets of sound along itself
// iA from, half-width | iB to, sag | iC colour, brightness | iD swing (m), half-waves, packet place 0..1 (below 0 none), packet strength
const stringMaterial = gfx => gfx.fxMaterial({
  name: 'site-string', attributes: 'in vec4 iA,iB,iC,iD;', varyings: 'vec4 vL;vec4 vC;vec4 vD;',
  vertexHead: /* glsl */`vec3 path(float t){vec3 d=iB.xyz-iA.xyz,T=normalize(d+1e-5),u=normalize(cross(T,abs(T.y)<.95?vec3(0.,1.,0.):vec3(1.,0.,0.))),v=cross(T,u);float w=sin(t*PI*max(iD.y,1.))*iD.x;return iA.xyz+d*t-vec3(0.,iB.w*4.*t*(1.-t),0.)+(u*sin(uTime*34.+iD.y)+v*.7*cos(uTime*27.))*w;}`,
  vertex: /* glsl */`float t=position.y;vec3 p=path(t),q=path(t+.012),T=normalize(q-p+1e-6),sd=cross(T,uEye-p);sd/=max(length(sd),1e-4);float ds=distance(p,uEye),hw=max(iA.w,ds*.0016);pos=p+sd*position.x*hw*4.;vL=vec4(t,position.x*4.,distance(iA.xyz,iB.xyz),iA.w/hw);vC=iC;vD=iD;`,
  fragment: /* glsl */`float x=abs(vL.y);float g=exp(-x*x*1.8)*.9+exp(-x*1.5)*.22;float pk=vD.z<0.?0.:exp(-pow((vL.x-vD.z)*vL.z/2.2,2.))*vD.w;float hum=1.+.35*sin(vL.x*vL.z*2.1-uTime*9.);
c.rgb=(mix(vC.rgb,vec3(1.),.25*exp(-x*x*4.))*g*vC.a*hum+mix(vC.rgb,vec3(1.),.6)*pk*(g*5.+exp(-x*.8)*.7))*smoothstep(4.,2.6,x)*min(1.,vL.w+.15)*smoothstep(.4,2.5,vDepth)*soft(.3);`
});
// ---- hoops: a ring of light that can fill up like a gauge
// iA centre, radius | iB normal, half-width | iC colour, brightness | iD fill 0..1, turn, number of ticks, how bright the empty part is
const hoopMaterial = gfx => gfx.fxMaterial({
  name: 'site-hoop', attributes: 'in vec4 iA,iB,iC,iD;', varyings: 'vec4 vL;vec4 vC;vec4 vD;',
  vertex: /* glsl */`vec3 n=normalize(iB.xyz+1e-5),u=normalize(cross(n,abs(n.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),v=cross(n,u);float a=position.y*2.*PI+iD.y;vec3 o=u*cos(a)+v*sin(a),p=iA.xyz+o*iA.w,T=v*cos(a)-u*sin(a),sd=cross(T,uEye-p);sd/=max(length(sd),1e-4);float hw=max(iB.w,distance(p,uEye)*.0016);pos=p+sd*position.x*hw*4.;vL=vec4(position.y,position.x*4.,iA.w,iB.w/hw);vC=iC;vD=iD;`,
  fragment: /* glsl */`float x=abs(vL.y),t=vL.x;float on=vD.x>=1.?1.:smoothstep(vD.x+.002,vD.x-.004,t);float tip=vD.x>=1.||vD.x<=0.?0.:exp(-pow((t-vD.x)*vL.z*6.283/1.1,2.));float tk=vD.z<.5?1.:smoothstep(.0,.06,.5-abs(fract(t*vD.z)-.5));float g=exp(-x*x*2.2)+exp(-x*1.6)*.25;
c.rgb=mix(vC.rgb,vec3(1.),.3*on*exp(-x*x*5.))*g*vC.a*mix(vD.w,1.,on)*tk+mix(vC.rgb,vec3(1.),.7)*tip*(g*4.+exp(-x*.9)*.8)*vC.a;c.rgb*=smoothstep(4.,2.8,x)*min(1.,vL.w+.2)*smoothstep(.5,3.,vDepth)*soft(.35);`
});
// ---- the song made solid: a bubble of still sound, its walls drawn with the figures sand makes on a singing plate
// iA centre, radius | iB progress, is the ship in it, seconds since the last pulse, strength | iC colour, seed
const songMaterial = gfx => gfx.fxMaterial({
  name: 'site-song', side: THREE.BackSide, depthTest: false, attributes: 'in vec4 iA,iB,iC;', varyings: 'vec4 vB0;vec4 vB1;vec4 vC;', vertex: 'pos=iA.xyz+position*iA.w*1.12;vB0=iA;vB1=iB;vC=iC;',
  head: /* glsl */`
float figure(vec3 n,float p){float a=3.+floor(p*3.)*1.6,b=a+1.6,m=smoothstep(.7,1.,fract(p*3.));vec3 q=n*2.2;float f=sin(q.x*a)*cos(q.y*(a-1.))+sin(q.y*a+.6)*cos(q.z*(a-1.))+sin(q.z*a)*cos(q.x*(a-1.)),g=sin(q.x*b)*cos(q.y*(b-1.))+sin(q.y*b+.6)*cos(q.z*(b-1.))+sin(q.z*b)*cos(q.x*(b-1.));return mix(f,g,m);}
// one crossing of the wall: figures, the line where it cuts the rock, and the wave of the last pulse
vec3 wall(vec3 p,vec3 hue){vec3 n=(p-vB0.xyz)/vB0.w;float t=uTime*.10,cs=cos(t),sn=sin(t);n.xz=mat2(cs,-sn,sn,cs)*n.xz;float f=figure(n,vB1.x),w=fwidth(f)+.03;float ln=exp(-pow(f/(w*1.4),2.))*.8+exp(-abs(f)*9.)*.16;float cut=exp(-abs(sdf(p))*2.6);float g=exp(-pow((n.y*.5+.5-vB1.x)*vB0.w*1.3,2.))*.55;return mix(hue,vec3(1.,.62,.24),smoothstep(vB1.x+.03,vB1.x-.03,n.y*.5+.5)*.75)*(ln*(.8+.8*uBeat)+g)+mix(hue,vec3(1.),.45)*cut*(.9+1.1*uBass);}`,
  fragment: /* glsl */`
vec3 ro=uEye-vB0.xyz,rd=-V;float R=vB0.w,b=dot(ro,rd),q=dot(ro,ro)-R*R,D=b*b-q;if(D<=0.)discard;D=sqrt(D);float t0=-b-D,t1=-b+D,sd=sceneDist(suv);vec3 hue=vC.rgb*vC.rgb*.8+vC.rgb*.25;float in0=step(t0,0.),lim=pow(1.-D/R,2.);
vec3 far=wall(uEye+rd*t1,hue)*step(t1,sd)*mix(.55,.42,in0),nr=t0>0.&&t0<sd?wall(uEye+rd*t0,hue)*(.9+2.8*lim):vec3(0.);
// inside, faint shells of sound walk outward from the middle
vec3 acc=vec3(0.);float a=max(t0,0.),e=min(t1,sd),j=fract(ign(gl_FragCoord.xy)+uTime*5.17),st=max(e-a,0.)/8.;for(float i=0.;i<8.;i++){float r=length(ro+rd*(a+(i+j)*st))/R;float sh=smoothstep(.20,.0,abs(fract(r*2.2-uTime*(.35+vB1.x*.9))-.5));acc+=st*hue*(sh*sh*mix(.022,.007,in0)+mix(.003,.0006,in0))*smoothstep(1.,.6,r);}
float pl=vB1.z<1.6?exp(-pow((distance(uEye+rd*(D>0.&&t0>0.?t0:t1),vB0.xyz)-R)*1.,2.))*exp(-vB1.z*2.6)*mix(1.4,.10,in0):0.;
c.rgb=(far+nr+acc*(1.+uBeat)+hue*lim*.35*step(t0>0.?t0:t1,sd)+hue*pl)*2.6*vB1.w*mix(.5+.12*sin(uTime*9.),1.,vB1.y);c.a=.18*vB1.w*lim*step(t0,sd);`
});
// ---- living flame
// iA place, size | iB lean (how the air bends it, about 0..1), strength 0..1 | iC colour at the root, seed
const flameMaterial = gfx => gfx.fxMaterial({
  name: 'site-flame', side: THREE.BackSide, depthTest: false, attributes: 'in vec4 iA,iB,iC;', varyings: 'vec4 vF;vec4 vG;vec4 vC;vec3 vAx;', vertex: 'vec3 ax=normalize(vec3(0.,1.,0.)+iB.xyz);vF=vec4(iA.xyz,iA.w);vG=iB;vC=iC;vAx=ax;pos=iA.xyz+ax*iA.w*.75+position*iA.w*2.1;',
  fragment: /* glsl */`
float S=vF.w,L=vG.w;vec3 ce=vF.xyz+vAx*S*.75,ro=(uEye-ce)/S,rd=-V;float b=dot(ro,rd),q=dot(ro,ro)-3.8,D=b*b-q;if(D<=0.)discard;D=sqrt(D);float t0=max(-b-D,0.),t1=min(-b+D,sceneDist(suv)/S);if(t1<=t0)discard;
vec3 u=normalize(cross(vAx,vec3(.31,.1,.95))),v=cross(u,vAx);float j=fract(ign(gl_FragCoord.xy)+uTime*5.17),st=(t1-t0)/18.;vec3 acc=vec3(0.);float al=0.;
for(float i=0.;i<18.;i++){vec3 w=ro+rd*(t0+(i+j)*st)+vAx*.75;float y=dot(w,vAx);vec2 p=vec2(dot(w,u),dot(w,v));float h=(y+.55)/2.6;if(h<0.||h>1.)continue;
 float n=vnoise(vec3(p*1.7,y*1.35-uTime*3.6)+vC.w*17.),n2=vnoise(vec3(p*4.2,y*3.-uTime*6.8)+vC.w*31.);p+=(vec2(n,vnoise(vec3(p*1.7+5.,y*1.35-uTime*3.6)))-.5)*(.25+1.6*h);
 float r=length(p),wd=.70*sqrt(smoothstep(0.,.30,h))*pow(1.-h,.72)*(.35+.65*L)+.02;float d=1.-r/wd+(n2-.5)*1.5*h+(n-.5)*.9*h*h;float f=smoothstep(.02,.34,d);float core=smoothstep(.35,1.,d)*smoothstep(.75,.1,h);
 acc+=st*(vec3(1.,.17,.015)*f*6.5+vec3(1.,.42,.06)*f*f*7.*smoothstep(1.,.15,h)+vec3(1.,.78,.42)*core*11.+vC.rgb*exp(-pow((h-.10)*9.,2.))*f*2.2);al+=st*f*.5;}
float heart=0.;{float t=dot(vF.xyz-uEye,rd);float dd=length(uEye+rd*t-vF.xyz)/S;heart=exp(-dd*dd*22.)*step(t,sceneDist(suv));}
c.rgb=(acc*1.15+vec3(1.,.90,.70)*heart*2.)*(.35+.65*L)*(1.+.3*uBeat)*smoothstep(.6,3.,vDepth);c.a=sat(al)*.35*L;`
});
// ---- a hanging bell of coloured glass
// iA crown, scale | iB turn | iC colour, how brightly it rings | iD seconds since it rang, hint 0..1, wrong 0..1, seed
const bellMaterial = gfx => gfx.fxMaterial({
  name: 'site-bell', attributes: 'in vec4 iA,iB,iC,iD;', varyings: 'vec4 vC;vec4 vD;', vertexHead: 'vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}',
  vertex: 'float h=-position.y;float ring=iC.a*.05*sin(atan(position.z,position.x)*4.+uTime*60.)*h;vec3 q=position;q.xz*=1.+ring;pos=iA.xyz+qr(iB,q*iA.w);nrm=qr(iB,normal);vC=iC;vD=iD;',
  fragment: /* glsl */`
vec3 n=normalize(vNrm);if(dot(n,V)<0.)n=-n;float nv=sat(dot(n,V)),fr=pow(1.-nv,2.2),h=-vObj.y/1.62,lit=vC.a,an=atan(vObj.z,vObj.x);vec3 hue=mix(vC.rgb,vec3(1.,.10,.05),vD.z);
vec2 off=(viewMatrix*vec4(n,0.)).xy*.07;vec2 u=suv-off/(1.+vDepth*.03);vec3 bg=vec3(sceneAt(u+off*.12).r,sceneAt(u).g,sceneAt(u-off*.12).b);float rib=pow(.5+.5*cos(an*8.),14.)*smoothstep(.1,.4,h);float lip=smoothstep(.93,.985,h),band=smoothstep(.035,.0,abs(h-.62))+smoothstep(.02,.0,abs(h-.69));
float wv=vD.x<1.4?exp(-pow((h-vD.x*1.9)*7.,2.))*exp(-vD.x*1.6):0.;vec3 irid=.6+.4*cos(6.283*(nv*.9+h*.5+vD.w)+vec3(0.,2.1,4.2));
vec3 col=bg*mix(vec3(.8),hue,.66)*(.8-.35*fr);col+=giAt(vPos+n*2.)*irid*hue*(.25+1.6*fr);col+=hue*(.03+fr*.34+rib*.10+band*.32+lip*.8)*(.36+.25*uBeat+vD.y*1.8);
col+=mix(hue,vec3(1.),.3)*lit*(.9+2.2*fr+3.4*smoothstep(.1,1.,h)*(.5+rib)+5.*lip)+mix(hue,vec3(1.),.6)*wv*3.5;float a=mix(.80,1.,fr);c=vec4(col*soft(.3),a*soft(.3));`
});
const bellGlass = low => { const p = [[.05, 0], [.20, -.03], [.34, -.14], [.43, -.34], [.48, -.62], [.54, -.92], [.64, -1.2], [.79, -1.44], [.93, -1.58], [.98, -1.62]].map(q => new THREE.Vector2(...q)); return new THREE.LatheGeometry(new THREE.SplineCurve(p).getPoints(low ? 15 : 26), low ? 26 : 40); };
const cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), tor = (R, r, a = 6, b = 28) => new THREE.TorusGeometry(R, r, a, b), ico = (r, d = 1) => flat(new THREE.IcosahedronGeometry(r, d)), con = (r, h, n = 5) => flat(new THREE.ConeGeometry(r, h, n)), H = Math.PI / 2;
const bellBrass = () => build([[cyl(.10, .24, .16, 12), MIX.brass, [0, .02, 0]], [tor(.12, .035, 6, 18), MIX.brass, [0, .2, 0]], [tor(.36, .035, 6, 24), MIX.brass, [0, -.17, 0], [H, 0, 0]], [cyl(.022, .022, 1.3, 5), MIX.steel, [0, -.75, 0]], [ico(.17, 1), MIX.glow, [0, -1.45, 0]], [tor(.19, .03, 5, 16), MIX.brass, [0, -1.45, 0], [H, 0, 0]]]);
// The hearth a flame waits on: a shallow brass bowl on three bent legs, ringed with coals
const hearth = () => { const p = [[cyl(1.25, .55, .42, 14), MIX.dark, [0, -.25, 0]], [tor(1.26, .09, 7, 32), MIX.brass, [0, -.03, 0], [H, 0, 0]], [tor(.62, .06, 6, 24), MIX.brass, [0, -.46, 0], [H, 0, 0]], [cyl(1.1, 1.1, .05, 14), MIX.glow, [0, -.09, 0]], [con(.34, 1.5, 6), MIX.brass, [0, -1.2, 0], [Math.PI, 0, 0]], [ico(.17), MIX.glow, [0, -2.02, 0]]]; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, s = Math.sin(a), c = Math.cos(a); p.push([con(.15, 1.05, 4), i % 2 ? MIX.brass : MIX.dark, [s * 1.36, .26, c * 1.36], [.28 * c, 0, -.28 * s]], [ico(.10, 0), MIX.glow, [s * 1.5, .86, c * 1.5]]); } return build(p); };
// ---- a heart-knot: a tangle of black pipe round a burning seed
// iA place, size | iB struck 0..1, hurt 0..1, beat 0..1, seed | iC colour, brightness
const heartGeo = () => { const P = [], NR = [], C = [], U = []; for (const [g, k] of [[new THREE.TorusKnotGeometry(.62, .20, 150, 9, 2, 3), 0], [new THREE.TorusKnotGeometry(.74, .085, 150, 6, 3, 5), .3], [new THREE.IcosahedronGeometry(.50, 3), 1]]) { const t = g.index ? g.toNonIndexed() : g; P.push(...t.attributes.position.array); NR.push(...t.attributes.normal.array); U.push(...t.attributes.uv.array); for (let i = 0; i < t.attributes.position.count; i++) C.push(k, 0, 0); g.dispose(); } const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(NR, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return o; };
const heartMaterial = gfx => gfx.gMaterial({
  name: 'site-heart', defines: { HAS_COLOR: 1 }, attributes: 'in vec4 iA,iB,iC;', varyings: 'vec4 vK;vec4 vC;', vertex: 'float a=iB.w*6.+uTime*.25,cs=cos(a),sn=sin(a);vec3 q=position*(1.+iB.z*(color.r>.9?.22:.07)+iB.x*.05*sin(uTime*70.+position.y*9.));q.xz=mat2(cs,-sn,sn,cs)*q.xz;nrm.xz=mat2(cs,-sn,sn,cs)*nrm.xz;pos=iA.xyz+q*iA.w;vK=iB;vC=iC;',
  surface: /* glsl */`float seed=step(.9,vCol.r),thin=step(.2,vCol.r)*(1.-seed),n=vnoise(vObj*7.),m=vnoise(vObj*19.),f=sat(dot(s.normal,V));float ring=abs(fract(vUv.x*46.)-.5)*2.,seg=smoothstep(.72,.95,ring);
s.albedo=mix(vec3(.030,.026,.034),vec3(.14,.12,.13),m*.5+seg*.4);s.metal=.55+.35*seg;s.rough=mix(.26,.5,n);s.normal=normalize(s.normal+(vec3(n,m,vnoise(vObj*7.+9.))-.5)*.35);float sap=smoothstep(.62,.72,vnoise(vObj*4.5+vec3(0.,-uTime*.4,0.)))+smoothstep(.12,.0,ring)*.5;
float crack=smoothstep(.09*vK.y+.005,.0,abs(vnoise(vObj*5.+3.)-.5))*vK.y;s.emissive=vC.rgb*vC.a*(sap*(.35+1.1*vK.z)*(1.-seed)+thin*(.10+.9*vK.z)*(.3+.9*m+pow(1.-f,2.))+crack*3.);if(seed>.5){s.metal=0.;s.rough=.4;s.albedo=vC.rgb*.2;s.emissive=(vC.rgb*(2.4+4.5*vK.z)+mix(vC.rgb,vec3(1.,.9,.7),.6)*pow(f,3.)*(1.5+3.*vK.z))*(.5+m)*vC.a;}s.emissive+=mix(vC.rgb,vec3(1.),.6)*vK.x*(1.2+2.*(1.-f));`
});
// ---- roots: black lacquered pipe in rings and sinew, with sap running under the joints. One mesh for a whole snarl.
// aK: metres along, moment of death 0..2, group, thickness | aC: the middle of the pipe here
export const rootMaterial = gfx => gfx.gMaterial({
  name: 'site-root', side: THREE.DoubleSide, attributes: 'in vec4 aK;in vec3 aC;', varyings: 'vec4 vK;float vLive;float vFront;', uniformsGLSL: 'uniform float uDie[6];uniform vec3 uSap;uniform float uAnger;', uniforms: { uDie: new Float32Array(6), uSap: new THREE.Color(1, .2, .1), uAnger: 0 },
  vertex: /* glsl */`float die=uDie[int(aK.z+.5)],lv=smoothstep(die-.02,die+.05,aK.y);float sw=sin(uTime*1.3+aK.x*.8+aK.z*2.)*.05+uAnger*.08*sin(uTime*23.+aK.x*3.);float bulge=1.+.16*pow(.5+.5*sin(aK.x*.45-uTime*4.2),10.);vec3 d=position-aC;pos=aC+d*lv*bulge+vec3(sw,sw*.6,-sw)*min(1.,aK.w*2.);vK=aK;vLive=lv;vFront=exp(-pow((aK.y-die)*16.,2.))*step(.001,die);`,
  surface: /* glsl */`if(vLive<.03)discard;float a=vUv.x*6.2832,x=vK.x,n=vnoise(vPos*2.2),m=vnoise(vPos*8.);float pitch=max(vK.w*1.5,.35),r=abs(fract(x/pitch)-.5)*2.,joint=smoothstep(.78,.96,r);float sin1=pow(.5+.5*sin(a*3.+x*1.7+n*3.),7.);
s.albedo=mix(vec3(.022,.020,.026)*(.6+m),vec3(.20,.17,.16),joint*.55);s.metal=mix(.35,.9,joint);s.rough=mix(.24+.25*m,.38,joint);s.normal=normalize(s.normal+(vec3(m,vnoise(vPos*8.+5.),vnoise(vPos*8.+9.))-.5)*.30);
float run=pow(.5+.5*sin(x*.45-uTime*4.2),10.);float sap=sin1*(.02+run*.75)+smoothstep(.92,1.,r)*(.035+run*1.7);s.emissive=uSap*(sap*(1.+uAnger*1.5))*(1.+.5*uBeat)+mix(uSap,vec3(1.,.8,.5),.5)*vFront*6.;`
});
export class Roots {
  constructor() { this.p = []; this.n = []; this.u = []; this.k = []; this.c = []; this.ix = []; }
  // A pipe through pts (Vector3), thickness r(t), group g, moment of death q(t)
  pipe(pts, r, g, q, sides = 7, step = .8, s0 = 0) {
    if (Roots.low) { sides = Math.max(5, sides - 2); step *= 1.35; }
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), L = cv.getLength(), K = Math.max(4, Math.round(L / step)), T = v3(), X = v3(), Y = v3(), P = v3(), W = v3(); cv.arcLengthDivisions = Math.max(200, K); cv.updateArcLengths(); X.set(.3, .2, .9); const base = this.p.length / 3;
    for (let i = 0; i <= K; i++) { const t = i / K; cv.getPointAt(t, P); cv.getTangentAt(t, T); X.addScaledVector(T, -X.dot(T)); if (X.lengthSq() < 1e-4) X.set(T.y, T.z, T.x).addScaledVector(T, -T.dot(X)); X.normalize(); Y.crossVectors(T, X); const R = r(t); for (let j = 0; j <= sides; j++) { const a = j / sides * Math.PI * 2; W.copy(X).multiplyScalar(Math.cos(a)).addScaledVector(Y, Math.sin(a)); this.p.push(P.x + W.x * R, P.y + W.y * R, P.z + W.z * R); this.n.push(W.x, W.y, W.z); this.u.push(j / sides, t); this.k.push(s0 + t * L, q(t), g, R); this.c.push(P.x, P.y, P.z); } }
    for (let i = 0; i < K; i++) for (let j = 0; j < sides; j++) { const a = base + i * (sides + 1) + j, b = a + sides + 1; this.ix.push(a, b, a + 1, a + 1, b, b + 1); } return L;
  }
  geometry() { const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('aK', this.k, 4); f('aC', this.c, 3); g.setIndex(this.ix); g.computeBoundingSphere(); g.boundingSphere.radius += 2; return g; }
}

// ---------------------------------------------------------------- the kit itself, one per game
export function siteKit(G) {
  Roots.low = G.gfx.quality === 'low'; if (G._siteKit) return G._siteKit; const gfx = G.gfx, f = gfx.fScene, ball = new THREE.IcosahedronGeometry(1, 3); let lastT = -1, fades = [];
  // Farewells: a site stops being updated the moment its chime sings, so what it leaves fades here
  gfx.preRender.push(() => { if (G.time === lastT) return; const dt = clamp(G.time - lastT, 0, .1); lastT = G.time; for (let i = fades.length - 1; i >= 0; i--) { const q = fades[i]; q.t += dt; if (q.t >= q.life) { fades.splice(i, 1); q.done?.(); } else q.f(q.t / q.life, dt); } });
  const string = new Rows(G, strip(56), stringMaterial(gfx), 40, 4, f, 5), hoop = new Rows(G, strip(110), hoopMaterial(gfx), 40, 4, f, 5), song = new Rows(G, ball, songMaterial(gfx), 3, 3, f, 4), flame = new Rows(G, ball, flameMaterial(gfx), 4, 3, f, 6), bell = new Rows(G, bellGlass(gfx.quality === 'low'), bellMaterial(gfx), 24, 4, f, 3), heart = new Rows(G, heartGeo(), heartMaterial(gfx), 12, 3, gfx.gScene), rows = [string, hoop, song, flame, bell, heart];
  // solid brass and glass borrows the relic material from the weapons
  const mBell = G.weapons.kit.model(bellBrass(), 24), mHearth = G.weapons.kit.model(hearth(), 4);
  gfx.preRender.push(() => { for (const r of rows) r.flush(); });
  const freeRoots = [], KQ = new THREE.Quaternion();
  const K = G._siteKit = {
    rows, UP,
    // call from createX: compiles the shaders behind the loading screen
    warm() { for (const r of rows) r.warm = 3; },
    string(a, b, w, c, k, { sag = 0, swing = 0, waves = 1, at = -1, pk = 1 } = {}) { const i = string.row(); if (i < 0) return; string.set(0, i, a.x, a.y, a.z, w); string.set(1, i, b.x, b.y, b.z, sag); string.set(2, i, c.r, c.g, c.b, k); string.set(3, i, swing, waves, at, pk); },
    hoop(p, n, R, w, c, k, { fill = 1, turn = 0, ticks = 0, empty = .12 } = {}) { const i = hoop.row(); if (i < 0) return; hoop.set(0, i, p.x, p.y, p.z, R); hoop.set(1, i, n.x, n.y, n.z, w); hoop.set(2, i, c.r, c.g, c.b, k); hoop.set(3, i, fill, turn, ticks, empty); },
    song(p, R, prog, inside, pulse, k, c, seed = 0) { const i = song.row(); if (i < 0) return; song.set(0, i, p.x, p.y, p.z, R); song.set(1, i, prog, inside, pulse, k); song.set(2, i, c.r, c.g, c.b, seed); },
    flame(p, size, lean, k, c, seed = 0) { const i = flame.row(); if (i < 0) return; flame.set(0, i, p.x, p.y, p.z, size); flame.set(1, i, lean.x, lean.y, lean.z, k); flame.set(2, i, c.r, c.g, c.b, seed); },
    bell(p, q, s, c, lit, rung, hint, wrong, seed) { const i = bell.row(); if (i < 0) return; bell.set(0, i, p.x, p.y, p.z, s); bell.set(1, i, q.x, q.y, q.z, q.w); bell.set(2, i, c.r, c.g, c.b, lit); bell.set(3, i, rung, hint, wrong, seed); },
    bellBrass(p, q, s, c, k) { mBell.put(p, q, s, c, k); }, hearth(p, s, c, k, turn = 0) { mHearth.put(p, KQ.setFromAxisAngle(UP, turn), s, c, k); },
    heart(p, s, struck, hurt, beat, seed, c, k) { const i = heart.row(); if (i < 0) return; heart.set(0, i, p.x, p.y, p.z, s); heart.set(1, i, struck, hurt, beat, seed); heart.set(2, i, c.r, c.g, c.b, k); },
    // The one mesh with a shape of its own: made when the level loads, thrown away with it
    roots(R) { const mat = freeRoots.pop() || rootMaterial(gfx), m = new THREE.Mesh(R.geometry(), mat); m.matrixAutoUpdate = false; mat.uniforms.uDie.value.fill(0); mat.uniforms.uAnger.value = 0; gfx.gScene.add(m); return { mesh: m, die: mat.uniforms.uDie.value, sap: mat.uniforms.uSap.value, u: mat.uniforms, free() { if (!m.parent) return; gfx.gScene.remove(m); m.geometry.dispose(); freeRoots.push(mat); } }; },
    after(owner, life, fn, done) { fades.push({ owner, life, f: fn, done, t: 0 }); },
    // Takes away everything a site drew or was still fading
    drop(owner) { fades = fades.filter(q => q.owner !== owner); for (const r of rows) r.clear(); },
    say(text, sub, tone = 'info', time) { G.events.emit('toast', { text, sub, tone, time }); },
    // Is anything awake and in sight of the ship? (the autopilot fights first and solves puzzles after)
    foe(r = 60) { for (const e of G.enemies.list || []) if (e.alive && e.awake && e.see && e.pos.distanceTo(G.player.pos) < r) return true; return false; },
    // Open air, clear of rock, landmarks and the liquid
    dry(p, room = 4, over = 4) { const L = G.level.liquid; return G.world.air(p.x, p.y, p.z) > room && (!L || p.y > L.y + over); },
    // Room for a ball of r metres among everything solid that stands here now, plants and machines too
    free(p, r) { A.copy(p); G.solid(A, r, B.set(0, 0, 0)); return A.distanceToSquared(p) < 1e-6; },
    aim(t) { A.copy(t).sub(G.player.pos); const d = A.length(); return d < .5 ? 0 : Math.acos(clamp(A.dot(G.player.fwd) / d, -1, 1)); }
  };
  return K;
}

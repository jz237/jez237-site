// Beams, lightning, ribbon trails and flat glow sprites (stars, rings, ripples). One instanced draw each.
import * as THREE from '../../vendor/three.module.min.js';
import { VOLUME } from './glsl.js'; import { Pool, strip, quad } from './fx-pool.js';

// ---- beams and lightning ----
// a0 from, width | a1 to, kind (0 beam, 1 arc, 2 twig) | a2 colour, seed | a3 birth, life, where the twig leaves its parent, twig length
export function boltPool(gfx, noise) {
  const seg = gfx.q.particles <= 64 ? 26 : 44; const mat = gfx.fxMaterial({
    name: 'fx-bolt', ink: .6, attributes: 'in vec4 a0,a1,a2,a3;', uniforms: { tN: noise, uPx: 0 }, uniformsGLSL: 'uniform highp sampler3D tN; uniform float uPx;', varyings: 'vec2 vQ;vec3 vC;float vT;float vK;float vL;float vS;float vF;',
    vertexHead: /* glsl */`
float tooth(float x,float s){float i=floor(x),f=x-i;return mix(h11(i+s*91.7),h11(i+1.+s*91.7),f)*2.-1.;}
// The bolt's path: broken at three scales, pinned at both ends, thrown afresh each time its epoch changes
vec3 path(vec3 a,vec3 b,float u,float s,float amp){vec3 d=b-a;float L=length(d);d/=max(L,1e-3);vec3 x=normalize(cross(d,abs(d.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.))),y=cross(d,x);float n=clamp(L*.22,3.,9.);
 vec2 o=vec2(tooth(u*n,s),tooth(u*n,s+3.1))+.45*vec2(tooth(u*n*2.7,s+5.3),tooth(u*n*2.7,s+7.7))+.20*vec2(tooth(u*n*7.,s+9.1),tooth(u*n*7.,s+11.3));float pin=min(1.,min(u*7.,(1.-u)*7.));return a+(b-a)*u+(x*o.x+y*o.y)*amp*L*pin;}`,
    vertex: /* glsl */`float t=(uTime-a3.x)/a3.y,u=position.y,sd=position.x,k=a1.w;vec3 A=a0.xyz,B=a1.xyz,p0,p1;float L=distance(A,B);float wd=a0.w;vF=1.;
if(k<.5){p0=mix(A,B,u);p1=p0+(B-A)/max(L,.01);wd*=(1.+.6*t)*(1.-.75*t*t);}
else{float ep=floor((uTime-a3.x)*26.+a2.w*7.),s=fract(a2.w+ep*.6180339);vF=.45+.55*h11(ep+a2.w*50.);if(h11(ep*3.1+a2.w*9.)<.10)vF*=.25;float am=.075;
 if(k<1.5){p0=path(A,B,u,s,am);p1=path(A,B,u+.012,s,am);wd*=1.-.35*t;}
 else{vec3 r=h33(vec3(a2.w*77.,ep,a3.z*31.))*2.-1.;vec3 o=path(A,B,a3.z,s,am);vec3 e=o+(normalize(B-A)*.75+r)*a3.w*L;float s2=fract(s+a3.z*7.);p0=path(o,e,u,s2,.13);p1=path(o,e,u+.012,s2,.13);wd*=.55*(1.-.85*u);vF*=.65*(1.-u);}}
vec3 to=normalize(uEye-p0);float ds=distance(uEye,p0);vec3 ta=normalize(p1-p0+1e-5);vec3 s3=cross(ta,to);float sl=length(s3);s3=sl>.01?s3/sl:vec3(0.);
float halo=k<.5?3.2:5.;float mw=ds*uPx*.7;float ww=max(wd*.5,mw);vF*=min(1.,wd*.5/mw+.25);pos=p0+s3*sd*ww*halo;vQ=vec2(sd*halo,u);vC=a2.rgb;vT=t;vK=k;vL=L;vS=a2.w;`,
    clip: 'if(vT<0.||vT>=1.||a0.w<=0.)gl_Position=vec4(2.,2.,2.,1.);',
    fragment: /* glsl */`float x=abs(vQ.x),f;float m=max(vC.r,max(vC.g,vC.b))+1e-4;vec3 hue=vC/m;
if(vK<.5){float along=vQ.y*vL;float n=texture(tN,vec3(along*.045-uTime*1.6,vQ.x*.10,vS*3.+uTime*.3)).r,n2=texture(tN,vec3(along*.13-uTime*3.1,vQ.x*.21+.5,vS)).r;float ed=x+(n2-.5)*.9*smoothstep(0.,1.6,x)*(1.+2.*vT);f=exp(-pow(ed*2.3,2.)*1.4);float sheath=exp(-ed*1.5)*(.25+1.3*n*n);float fd=pow(1.-vT,1.6);float cap=smoothstep(0.,.35,along)*smoothstep(0.,.25,vL-along);
 c.rgb=(mix(hue,vec3(1.),.62)*f*2.*smoothstep(1.,.2,vT)+pow(hue,vec3(1.4))*sheath*1.3)*m*6.*fd*cap*smoothstep(3.2,2.2,x);c.a=0.;}
else{float core=exp(-x*x*3.4),gl=exp(-x*1.35)*.30;float fd=(1.-vT*vT);c.rgb=(mix(hue,vec3(1.),.72)*core*3.+hue*gl)*m*9.*vF*fd*smoothstep(5.,3.,x);}
c.rgb*=smoothstep(.2,1.6,vDepth);`
  });
  return new Pool(gfx, strip(seg), mat, 192, 4, 8);
}

// ---- sprites ----
// a0 centre, size | a1 colour, kind | a2 birth, life, seed, extra | a3 normal (zero = face the camera)
// kinds: 0 star flash, 1 shock ring, 2 halo, 3 liquid ripple, 4 gravity disc, 5 heat scorch
export const SPRITE = { star: 0, ring: 1, halo: 2, ripple: 3, disc: 4, scorch: 5 };
export function spritePool(gfx, noise) {
  const mat = gfx.fxMaterial({
    name: 'fx-sprite', attributes: 'in vec4 a0,a1,a2,a3;', uniforms: { tN: noise }, uniformsGLSL: 'uniform highp sampler3D tN;', varyings: 'vec2 vQ;vec3 vC;float vT;float vK;float vS;float vX;float vA;vec3 vAx;vec3 vAy;vec4 vCe;', vertexHead: VOLUME,
    vertex: /* glsl */`float t=(uTime-a2.x)/a2.y;vec3 to=uEye-a0.xyz;float ds=length(to);to/=max(ds,.01);bool face=dot(a3.xyz,a3.xyz)<.01;vec3 n=face?to:a3.xyz;vec3 x=normalize(cross(abs(n.y)<.95?vec3(0.,1.,0.):vec3(1.,0.,0.),n)),y=cross(n,x);float s=a0.w,k=a1.w;
if(k<.5)s*=1.+.25*t;else if(k<1.5)s*=1.-pow(1.-min(t,1.),2.6);else if(k<3.5&&k>2.5)s*=sqrt(max(t,0.));else if(k<4.5&&k>3.5)s*=smoothstep(0.,.08,t)*(1.-.9*smoothstep(.93,1.,t));
if(k<.5||k>1.5&&k<2.5){float q=a2.z*6.28*(k<.5?.12:1.);vec3 x2=x*cos(q)+y*sin(q);y=y*cos(q)-x*sin(q);x=x2;}
pos=a0.xyz+(x*position.x+y*position.y)*s+(face?to*min(a0.w*.25,ds*.4):vec3(0.));vCe=vec4(a0.xyz,s);if(k>4.5){vec3 r=normalize(cross(vec3(.01,1.,.02),to));pos=a0.xyz+(r*position.x+cross(to,r)*position.y)*s*1.3+to*min(s*1.1,ds*.5);}vQ=position.xy;vC=a1.rgb;if(k>2.5&&k<3.5)vC=a1.rgb*.3+(giAt(a0.xyz+vec3(0.,1.,0.))+.02)*.9;vT=t;vK=k;vS=a2.z;vX=a2.w;vA=smoothstep(.3,3.,ds);vAx=x;vAy=y;`,
    clip: 'if(vT<0.||vT>=1.||a0.w<=0.)gl_Position=vec4(2.,2.,2.,1.);',
    fragment: /* glsl */`vec2 Q=vQ;
if(vK>4.5){vec3 rel=uEye-V*sceneDist(suv)-vCe.xyz;Q=vec2(dot(rel,vAx),dot(rel,vAy))/vCe.w;if(dot(rel,rel)>vCe.w*vCe.w*1.4)discard;}
float r=length(Q),an=atan(Q.y,Q.x);if(r>1.)discard;float m=max(vC.r,max(vC.g,vC.b))+1e-4;vec3 hue=vC/m;
if(vK<.5){float f=pow(1.-vT,2.6);float ray=pow(.5+.5*cos(an*2.),60.)*1.2+pow(.5+.5*cos(an*3.+vS*20.),30.)*.4+pow(texture(tN,vec3(cos(an)*.6,sin(an)*.6,vS)).r,5.)*3.;float g=exp(-r*r*26.)*4.+exp(-r*7.)*1.1+ray*exp(-r*4.2)*.75;c.rgb=mix(hue,vec3(1.),sat(exp(-r*7.)*1.4))*g*m*f*smoothstep(1.,.55,r)*soft(1.5);}
else if(vK<1.5){float w=mix(.012,.03,vX)+mix(.045,.10,vX)*vT;float n=texture(tN,vec3(cos(an)*.55,sin(an)*.55,vS+vT*.3)).g,n2=texture(tN,vec3(cos(an)*1.9,sin(an)*1.9,vS-vT*.4)).g;float q=(r-(.94-.10*(n-.5)-.018*n2))/w;float br=.25+.75*smoothstep(.30,.75,n*.6+n2*.5);float g=exp(-q*q*2.)*(.12+1.5*br)+exp(q*.32)*step(q,0.)*.16*br*n2;c.rgb=mix(hue,vec3(1.),.4*exp(-q*q*9.)*(1.-vT))*g*m*.75*pow(1.-vT,2.2)*soft(.8);}
else if(vK<2.5){c.rgb=hue*exp(-r*r*5.)*(1.-r)*m*(1.-vT)*(1.-vT)*soft(2.);}
else if(vK<3.5){float ph=r*22.-vT*3.;float en=smoothstep(0.,.25,r)*smoothstep(1.,.8,r);float g=pow(.5+.5*sin(ph),5.)*en*(1.-vT);c.rgb=vC*g*1.6;c.a=g*.25;}
else if(vK<4.5){float q=r*3.4;if(q<.72||r>.995)discard;float sw=an+7.5/sqrt(q)-0.*q;float rot=uTime*(5.2/pow(max(q,.7),1.5));vec2 d2=vec2(cos(sw+rot),sin(sw+rot));float n=texture(tN,vec3(d2*.24*q,vS+q*.11)).r,n2=texture(tN,vec3(d2*q*.75,vS+uTime*.1)).g;float den=smoothstep(.72,1.05,q)*smoothstep(3.3,1.5,q);float tm=pow(1.12/q,1.35);
 vec3 dir=normalize(vAy*cos(an)-vAx*sin(an));float dop=pow(1.+.55*dot(dir,V),3.);float g=den*(.18+2.3*pow(n,2.2)+.8*n2*n2)*dop*tm;vec3 hc=pow(hue,vec3(max(2.1-1.35*tm,.45)));c.rgb=hc*g*g*m*4.6*vA*soft(.6);c.a=sat(den*n*.5)*vA;c*=smoothstep(0.,.05,vT)*smoothstep(1.,.94,vT);}
else{vec2 q=Q*.32;float n=texture(tN,vec3(q,vS)).g,cr=pow(1.-abs(texture(tN,vec3(q*1.4,vS*3.)).r*2.-1.),10.);float g=smoothstep(.9,.0,r+(n-.5)*1.3);float ht=exp(-vT*5.);c.rgb=pow(hue,vec3(1.+2.*vT))*m*(g*g*g*1.4*exp(-vT*11.)+g*(.06+cr*1.6)*ht);c.a=g*.62*smoothstep(1.,.5,vT);}`
  });
  const p = new Pool(gfx, quad(), mat, 256, 4, 6); mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -2; return p;
}

// ---- ribbons ---- every ribbon is one row of a small float texture: 3 cells of settings, then its points from head to tail
const PTS = 26, HEAD = 3, W = PTS + HEAD, ROWS = 96;
export class Ribbons {
  constructor(gfx, noise) {
    this.data = new Float32Array(W * ROWS * 4); this.tex = new THREE.DataTexture(this.data, W, ROWS, THREE.RGBAFormat, THREE.FloatType); this.tex.needsUpdate = true; this.slots = Array.from({ length: ROWS }, () => ({ h: null, dying: 0, idle: 0 })); this.top = 0; this.warm = 0;
    const b = strip(PTS - 1), g = this.geo = new THREE.InstancedBufferGeometry(); g.setIndex(b.index); g.setAttribute('position', b.attributes.position); g.instanceCount = 0;
    const mat = gfx.fxMaterial({
      name: 'fx-ribbon', ink: .6, uniforms: { tR: this.tex, tN: noise, uPx: 0 }, uniformsGLSL: 'uniform highp sampler2D tR; uniform highp sampler3D tN; uniform float uPx;', varyings: 'vec2 vQ;vec3 vC;float vA;float vS;float vD;',
      vertexHead: `vec4 rp(int i,int n){return texelFetch(tR,ivec2(${HEAD}+clamp(i,0,n-1),gl_InstanceID),0);}`,
      vertex: /* glsl */`vec4 h0=texelFetch(tR,ivec2(0,gl_InstanceID),0),h1=texelFetch(tR,ivec2(1,gl_InstanceID),0);int n=int(h1.x),i=int(position.y*${PTS - 1}.+.5);vA=0.;vQ=vec2(position.x,0.);vC=h0.rgb;vS=fract(float(gl_InstanceID)*.618);vD=0.;
if(n>1){vec4 a=rp(i-1,n),b=rp(i,n),d=rp(i+1,n);vec3 ta=normalize(a.xyz-d.xyz+1e-5),to=uEye-b.xyz;float ds=length(to);vec3 s=cross(ta,to/ds);float sl=length(s);s=sl>.02?s/sl:vec3(0.);float back=(h1.y-b.w)/max(h1.z,.01);float w=h0.w*.5*(1.-.7*sat(back))*(.35+.65*smoothstep(0.,.06,back));float ww=max(w,ds*uPx*.6);vA=h1.w*pow(sat(1.-back),1.5)*min(1.,w/ww+.1)*smoothstep(1.,4.,ds);vQ.y=back;vD=b.w;pos=b.xyz+s*position.x*ww*2.;}`,
      clip: 'if(vA<=0.&&vC==vec3(0.))gl_Position=vec4(2.,2.,2.,1.);',
      fragment: /* glsl */`float x=abs(vQ.x)*2.;float n=texture(tN,vec3(vD*.05,vQ.x*.2+vS,vS*5.+uTime*.15)).r;x+=(n-.5)*1.1*vQ.y*2.;float m=max(vC.r,max(vC.g,vC.b))+1e-4;vec3 hue=vC/m;float core=exp(-x*x*6.),gl=exp(-x*x*1.6);c.rgb=(mix(pow(hue,vec3(1.+1.8*vQ.y)),vec3(1.),.75*exp(-vQ.y*16.))*core*1.5+hue*gl*.5)*m*vA*(.6+.8*n)*soft(.3)*smoothstep(2.,1.5,x);`
    });
    const m = this.mesh = new THREE.Mesh(g, mat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.renderOrder = 7; m.visible = false; gfx.fScene.add(m);
  }
  open(r, g, b, width, length, fade = .45) {
    let i = this.slots.findIndex(s => !s.h); if (i < 0) { let a = 2; this.slots.forEach((s, j) => { const v = s.dying ? this.data[j * W * 4 + 7] : 1.5; if (v < a) { a = v; i = j; } }); if (a > 1) return null; this.slots[i].h.row = -1; }
    const o = i * W * 4, D = this.data; D.fill(0, o, o + W * 4); D[o] = r; D[o + 1] = g; D[o + 2] = b; D[o + 3] = width; D[o + 6] = length; D[o + 7] = 1; const s = this.slots[i], h = { row: i, fade }; s.h = h; s.dying = 0; s.idle = 0; if (i >= this.top) this.top = i + 1; return h;
  }
  push(h, x, y, z) {
    if (!h || h.row < 0) return; const s = this.slots[h.row], D = this.data, o = h.row * W * 4, p = o + HEAD * 4; let n = D[o + 4]; s.idle = 0; this.dirty = true;
    if (n < 1) { D[p] = x; D[p + 1] = y; D[p + 2] = z; D[p + 3] = 0; D[p + 4] = x; D[p + 5] = y; D[p + 6] = z; D[p + 7] = 0; D[o + 4] = 2; return; }
    // the head follows the object; once it is a full step ahead of the last fixed point, a new point is laid
    const q = p + 4, d = Math.hypot(x - D[q], y - D[q + 1], z - D[q + 2]), step = D[o + 6] / (PTS - 3); if (d > D[o + 6] * 2.5) { D[o + 4] = 0; this.push(h, x, y, z); return; }
    const dist = D[q + 3] + d; D[p] = x; D[p + 1] = y; D[p + 2] = z; D[p + 3] = dist; D[o + 5] = dist; if (d >= step) { D.copyWithin(q, p, p + (PTS - 1) * 4); D[o + 4] = Math.min(PTS, n + 1); }
  }
  end(h) { if (h && h.row >= 0) this.slots[h.row].dying = 1; }
  update(dt) {
    let live = 0; for (let i = 0; i < this.top; i++) { const s = this.slots[i]; if (!s.h) continue; const o = i * W * 4 + 7; if (!s.dying && (s.idle += dt) > .5) s.dying = 1; if (s.dying) { this.data[o] -= dt / s.h.fade; this.dirty = true; if (this.data[o] <= 0) { this.data[o] = 0; this.data.fill(0, i * W * 4, i * W * 4 + 5); s.h.row = -1; s.h = null; continue; } } live = i + 1; }
    this.top = live; const w = this.warm > 0; if (w) this.warm--; this.geo.instanceCount = w ? Math.max(1, live) : live; this.mesh.visible = w || live > 0; if (this.dirty) { this.tex.needsUpdate = true; this.dirty = false; }
  }
  clear() { for (const s of this.slots) { if (s.h) s.h.row = -1; s.h = null; } this.data.fill(0); this.top = 0; this.dirty = true; this.update(0); }
}

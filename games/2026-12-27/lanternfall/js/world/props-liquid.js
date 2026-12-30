// The drowned floors: clear water that bends what lies under it and wakes to touch, and the Kiln's crusted melt.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp } from '../core/noise.js';
const RIP = 14, HEAD = /* glsl */`
// Rings running out from every touch: xy = place, z = when, w = how hard. Returns slope (xy) and height.
vec3 rings(vec2 p){vec3 o=vec3(0.);for(int i=0;i<${RIP};i++){vec4 r=uRip[i];float t=uTime-r.z;if(r.w<=0.||t<0.||t>4.5)continue;vec2 d=p-r.xy;float l=length(d),f=t*7.5,x=l-f;float e=r.w*exp(-t*1.05)*exp(-x*x*.16)*smoothstep(0.,.25,t);float c=cos(x*2.1),s=sin(x*2.1);o+=vec3(-d/max(l,.2)*s*e*.42,c*e);}return o;}`;
export class Liquid {
  constructor(G) {
    this.G = G; this.rip = { value: Array.from({ length: RIP }, () => new THREE.Vector4(0, 0, -99, 0)) }; this.at = 0; this.dirty = 0; this.lampU = { uLampPos: G.gfx.U.uLampPos, uLampDir: G.gfx.U.uLampDir, uLampCol: G.gfx.U.uLampCol };
  }
  water() {
    const U = this.G.gfx.U; return this.mWater ||= this.G.gfx.fxMaterial({
      name: 'water', uniformsGLSL: `uniform vec4 uRip[${RIP}],uLampPos,uLampDir; uniform vec3 uLiqCol,uLampCol; uniform mat4 uVP; uniform float uSSR,uFogD; uniform vec3 uFog;`, uniforms: { uRip: this.rip, uFogD: U.uFogD, uFog: U.uFog, uLiqCol: U.uLiqCol, uVP: U.uVP, uSSR: U.uSSR, ...this.lampU },
      head: HEAD + /* glsl */`
float wh(vec2 p){float t=uTime;return vnoise(vec3(p*.17+t*vec2(.10,.06),t*.10))*1.5+vnoise(vec3(p*.46-t*vec2(.13,-.17),t*.22))*.55+vnoise(vec3(p*1.25+t*vec2(.3,.21),t*.5))*.16;}
vec3 mirror(vec3 p,vec3 r,float j){ // what the surface reflects: the screen first, then the light in the air
 float st=1.1;vec3 q=p+r*st*j;float n=uSSR>.5?20.:11.;for(float i=0.;i<n;i++){q+=r*st;vec4 h=uVP*vec4(q,1.);if(h.w<.1)break;vec2 u=h.xy/h.w*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float d=sceneDist(u),z=distance(q,uEye);if(z>d&&z-d<st*1.5+1.){vec2 e=smoothstep(vec2(0.),vec2(.10),u)*smoothstep(vec2(1.),vec2(.90),u);return mix(giAt(q)*.5,min(sceneAt(u),vec3(14.)),e.x*e.y);}st*=1.19;}
 float t=1.;for(int i=0;i<4;i++)t+=clamp(sdf(p+r*t),.4,16.);return giAt(p+r*max(t-2.5,1.))*.55;}`,
      fragment: /* glsl */`
vec2 p=vPos.xz;float e=.22;float h0=wh(p);vec3 rg=rings(p);vec2 sl=vec2(wh(p+vec2(e,0.))-h0,wh(p+vec2(0.,e))-h0)/e*.30*mix(1.,.30,smoothstep(30.,110.,vDepth))+rg.xy;
bool under=V.y<0.;vec3 N=normalize(vec3(-sl.x,1.,-sl.y));if(under)N=-N;float nv=sat(dot(N,V)),j=fract(ign(gl_FragCoord.xy)+uTime*7.13);
vec2 bend=(viewMatrix*vec4(-sl.x,0.,-sl.y,0.)).xy;float back=sceneDist(suv)-vDepth;vec3 air=giAt(vPos+vec3(0.,2.5,0.));vec3 col;
if(!under){
 vec2 ru=suv+bend*.16*sat(back*.35)/(1.+vDepth*.03);float th=sceneDist(ru)-vDepth;if(th<0.){ru=suv;th=back;}th=clamp(th,0.,90.);
 vec3 T=exp(-th*vec3(.13,.036,.030));vec3 bed=sceneAt(ru)*T;vec3 body=uLiqCol*(air*1.6+uGlow*.012)*(1.-exp(-th*.065));
 vec3 R=reflect(-V,N);R.y=abs(R.y);float F=.035+.965*pow(1.-nv,4.2);col=mix(bed+body,mirror(vPos,normalize(R),j),F*.92);
 vec3 l=uLampPos.xyz-vPos;float ld=length(l);l/=ld;vec3 H=normalize(l+V);col+=uLampCol*pow(sat(dot(N,H)),260.)*smoothstep(uLampDir.w,1.,dot(-l,uLampDir.xyz))/(ld*ld*.6+70.)*2.2;
 // foam creeping in at the shore, and scum that drifts in slow ropes
 float s=sdf(vPos);float edge=smoothstep(2.6,.0,min(back*.8,s*.9));float fn=vnoise(vec3(p*1.9+uTime*.12,uTime*.25))*.6+vnoise(vec3(p*5.,uTime*.4))*.4;float lap=.5+.5*sin(s*3.4+uTime*1.1+fn*4.);float foam=smoothstep(.46,.72,fn+edge*.55-.14)*edge*(.45+.55*lap);col=mix(col,(air*2.4+.014)*vec3(.86,.96,.92),foam*.8);
}else{ // from below: a bright window straight up, a mirror everywhere else
 vec3 r=refract(-V,N,1.333);float win=dot(r,r)>.01?1.-pow(1.-sat(dot(N,V)),3.)*.6:0.;win*=smoothstep(.0,.10,1.-1.777*(1.-nv*nv));
 vec3 sky=sceneAt(suv+bend*.30/(1.+vDepth*.04))*1.05+air*.25;vec3 tir=giAt(vPos-vec3(0.,4.,0.))*uLiqCol*4.+uLiqCol*.02;vec3 R=reflect(-V,N);tir+=mirror(vPos,normalize(vec3(R.x,-abs(R.y),R.z)),j)*vec3(.35,.7,.7)*.6;col=mix(tir,sky,win);float rim=smoothstep(.30,.0,abs(1.-1.777*(1.-nv*nv)-.03)*6.);col+=air*rim*.35;
}
// living light: the plankton flash where the water is disturbed
float cr=smoothstep(.10,.75,abs(rg.z));float sp=smoothstep(.62,.86,vnoise(vec3(p*3.1,uTime*.6)));col+=uGlow*cr*(.10+1.2*sp)*.85;
float far=exp(-uFogD*.85*max(vDepth-8.,0.));col=mix(giAt(mix(vPos,uEye,.35))*.45+uFog*.02,col,under?1.:far);
c=vec4(col,1.)*smoothstep(.06,.40,vDepth)*smoothstep(1.7,2.4,sceneDist(suv)); // none of it on the lens, and no foam round the dash and the struts: the water stays outside the ship
`
    });
  }
  melt() {
    const U = this.G.gfx.U; return this.mMelt ||= this.G.gfx.gMaterial({
      name: 'melt', uniformsGLSL: `uniform vec4 uRip[${RIP}];`, uniforms: { uRip: this.rip }, vertex: 'pos.y+=.35*sin(uTime*.5+pos.x*.11)*sin(uTime*.37+pos.z*.13);',
      head: HEAD + /* glsl */`
vec3 cel(vec2 p){vec2 i=floor(p),f=fract(p),mr=vec2(0.),mg=vec2(0.);float m=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=vec2(h12(i+g),h12(i+g+31.7));o=.5+.42*sin(uTime*.10+o*6.28);vec2 r=g+o-f;float d=dot(r,r);if(d<m){m=d;mr=r;mg=g;id=h12(i+g+77.);}}float e=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),o=vec2(h12(i+g),h12(i+g+31.7));o=.5+.42*sin(uTime*.10+o*6.28);vec2 r=g+o-f,q=r-mr;if(dot(q,q)>1e-4)e=min(e,dot(.5*(mr+r),normalize(q)));}return vec3(e,id,m);}
// plates of crust carried along by the flow; two copies cross-fade so the drift never runs out
vec4 crust(vec2 p){vec2 w=vec2(vnoise(vec3(p*.05,3.)),vnoise(vec3(p*.05,9.)))-.5;vec2 fl=normalize(w+vec2(.35,.10))*9.;float t=uTime*.045,a=fract(t),b=fract(t+.5);vec2 q=p+w*9.+(vec2(vnoise(vec3(p*.6,1.)),vnoise(vec3(p*.6,5.)))-.5)*1.6;vec3 A=cel((q-fl*a)*.135),B=cel((q-fl*b+17.)*.135);float k=abs(2.*a-1.);k=smoothstep(.15,.85,k);return vec4(mix(A,B,k),k);}`,
      surface: /* glsl */`
vec2 p=vPos.xz;vec4 C=crust(p);vec3 rg=rings(p);float shore=sdf(vPos);float skin=vnoise(vec3(p*.055,uTime*.03)),f=vfbm(vec3(p*.55,uTime*.05)),f2=vnoise(vec3(p*2.6,uTime*.12));
float open=.035+.20*smoothstep(.45,.78,skin)+.13*smoothstep(2.6,.0,shore)+.35*sat(abs(rg.z));float gap=smoothstep(open+.05,open*.25,C.x+(f-.45)*.22);float veinK=smoothstep(.07,.0,abs(f-.47))*smoothstep(.55,.35,C.x)*.55;
float heat=max(gap,veinK*(.4+.6*skin));heat*=.62+.30*vnoise(vec3(p*.35-vec2(uTime*.35,0.),uTime*.25))+.35*uBass; heat+=.045+.05*f;
float puff=smoothstep(.03,.22,C.x-open);
s=Surface(mix(vec3(.030,.024,.022),vec3(.10,.085,.08),f2*.6+C.y*.4)*(1.-.8*gap),0.,normalize(vec3((f2-.5)*.9-rg.x,1.5,(vnoise(vec3(p*2.6+9.,uTime*.12))-.5)*.9-rg.y)+vec3(vnoise(vec3(p*.8,2.))-.5,0.,vnoise(vec3(p*.8,7.))-.5)*1.4*puff),mix(.78,.30,gap),vec3(0.),0.);
s.emissive=blackbody(min(heat*.74,.92))*(.75+.75*gap)+vec3(.9,.10,.01)*.05*(1.-puff);`
    });
  }
  load(level) {
    const L = level.liquid; this.L = L; this.level = level; this.dirty = 0; this.span = null; if (!L) return; const melt = L.kind === 'melt';
    if (!this.mesh) { this.mesh = new THREE.Mesh(new THREE.BufferGeometry(), this.water()); this.mesh.frustumCulled = false; this.mesh.renderOrder = -20; }
    this.mesh.material = melt ? this.melt() : this.water(); (melt ? this.G.gfx.gScene : this.G.gfx.fScene).add(this.mesh); this.mesh.position.y = L.y; this.build(); this.wire();
  }
  // A level that moves (game/twists/tide.js). range: how low and how high it will ever stand, so one sheet serves for all of it. raise: where it stands now
  range(lo, hi) { if (!this.L) return; this.span = [lo, hi]; this.build(); }
  raise(y) { if (!this.L) return; this.L.y = y; this.mesh.position.y = y; this.G.gfx.U.uLiquid.value.x = y; }
  // Only the cells that can show: the sheet follows the shape of the caves
  build() {
    const lv = this.level, W = this.G.world, S = 5, y = this.L.y, Y = this.span ? Array.from({ length: 9 }, (_, i) => this.span[0] + (this.span[1] - this.span[0]) * i / 8) : [y, y + 1.5, y - 1.5], nx = Math.ceil(lv.size[0] / S), nz = Math.ceil(lv.size[2] / S), id = new Int32Array((nx + 1) * (nz + 1)).fill(-1), pos = [], ind = []; const v = (i, k) => { const q = i + k * (nx + 1); if (id[q] < 0) { id[q] = pos.length / 3; pos.push(lv.origin[0] + i * S, 0, lv.origin[2] + k * S); } return id[q]; };
    for (let k = 0; k < nz; k++) for (let i = 0; i < nx; i++) { const x = lv.origin[0] + (i + .5) * S, z = lv.origin[2] + (k + .5) * S; if (Y.every(h => W.sd(x, h, z) < -5.5)) continue; const a = v(i, k), b = v(i + 1, k), c = v(i + 1, k + 1), d = v(i, k + 1); ind.push(a, c, b, a, d, c); }
    const g = new THREE.BufferGeometry(), n = pos.length / 3, nor = new Float32Array(n * 3); for (let i = 1; i < n * 3; i += 3) nor[i] = 1; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); g.setIndex(ind); this.mesh.geometry.dispose(); this.mesh.geometry = g; this.mesh.visible = ind.length > 0;
  }
  // Listen in on impacts and blasts, so every shot that meets the surface leaves a ring
  wire() {
    const fx = this.G.fx; if (!fx || fx.rippled) return; try { fx.rippled = true; const im = fx.impact, ex = fx.explode; if (im) fx.impact = (p, n, k, w) => { if (k === 'liquid') this.ripple(p, .25 + (w ?? .5) * .8); return im.call(fx, p, n, k, w); }; if (ex) fx.explode = (p, o) => { if (this.L) { const h = Math.abs(p.y - this.L.y), s = (o?.size || 6) * 1.6; if (h < s) this.ripple(p, clamp(s / 11 * (1 - h / s), .3, 1.6)); } return ex.call(fx, p, o); }; } catch { /* a stubbed effects module */ }
  }
  ripple(p, power = .5) { if (!this.L || Math.abs(p.y - this.L.y) > 14) return; const t = this.G.gfx.time, R = this.rip.value; for (const q of R) if (t - q.z < .09 && Math.abs(q.x - p.x) + Math.abs(q.y - p.z) < 1.2) return; R[this.at++ % RIP].set(p.x, p.z, t, clamp(power, .05, 1.5)); }
  carved({ op }) { if (this.L && (this.span ? op.y > this.span[0] - op.r - 4 && op.y < this.span[1] + op.r + 4 : Math.abs(op.y - this.L.y) < op.r + 4)) this.dirty = .35; }
  update(dt) {
    if (!this.L) return; if (this.dirty > 0 && (this.dirty -= dt) <= 0) this.build(); const P = this.G.player, y = this.L.y, d = P.pos.y - y;
    // the ship's downwash ruffles the surface even when it does not touch
    this.t = (this.t || 0) - dt; if (this.t <= 0 && Math.abs(d) < 7 && P.alive) { this.t = P.speed > 8 ? .2 : .6; this.ripple(P.pos, (1 - Math.abs(d) / 7) * clamp(.16 + P.speed / 60, .1, .7)); }
  }
  reset() { if (this.mesh) { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.geometry = new THREE.BufferGeometry(); this.mesh.visible = false; } this.L = null; for (const q of this.rip.value) q.set(0, 0, -99, 0); }
}

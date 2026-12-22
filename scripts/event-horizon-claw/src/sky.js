import { galaxyGLSL } from './glsl/galaxy.js'; import { nebulaGLSL, nebGLSL, volumeGLSL, veilGLSL, laneGLSL, voxelGLSL, shadowGLSL } from './glsl/skybake.js'; import { PLACES } from './places.js'; import { CELLS, BINS, catalogue, packStars, meanStars } from './stars.js'; import { planckTable, lineTable, BB, LN, spectrumGLSL } from './spectrum.js';
export const faceGLSL = /* glsl */ `vec3 faceDir(int f, vec2 u){ u=u*2.-1.; return normalize(f==0?vec3(1.,-u.y,-u.x):f==1?vec3(-1.,-u.y,u.x):f==2?vec3(u.x,1.,u.y):f==3?vec3(u.x,-1.,-u.y):f==4?vec3(u.x,-u.y,1.):vec3(-u.x,-u.y,-1.)); }
void cellOf(vec3 d, out int f, out vec2 uv){ vec3 a=abs(d); float m; vec2 q; if(a.x>=a.y&&a.x>=a.z){m=a.x; f=d.x>0.?0:1; q=vec2(d.x>0.?-d.z:d.z,-d.y);} else if(a.y>=a.z){m=a.y; f=d.y>0.?2:3; q=vec2(d.x,d.y>0.?d.z:-d.z);} else {m=a.z; f=d.z>0.?4:5; q=vec2(d.z>0.?d.x:-d.x,-d.y);} uv=q/m*.5+.5; }`;
// Three small programs rather than one large one: Direct3D compiles them side by side in a fraction of the time.
const OUT3 = `layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;layout(location=2) out vec4 o2;uniform int uF;uniform float uN;uniform vec2 uAt;`, PUT = `o0=vec4(n.ha,n.o3,n.s2,1.); o1=vec4(n.hb,n.mg,n.c4,1.); o2=vec4(n.warm,n.cool,1.-n.T,n.mol);`;
const GET = `uniform sampler2D p0,p1,p2; Neb get(ivec2 q){ vec4 a=texelFetch(p0,q,0),b=texelFetch(p1,q,0),c=texelFetch(p2,q,0); Neb n; n.ha=a.x;n.o3=a.y;n.s2=a.z;n.hb=b.x;n.mg=b.y;n.c4=b.z;n.warm=c.x;n.cool=c.y;n.T=1.-c.z;n.mol=c.w; return n; }`;
export const skyA = nebulaGLSL + volumeGLSL + faceGLSL + OUT3 + `uniform int uSteps,uOct; void main(){ vec2 g=uAt+gl_FragCoord.xy; vec3 d=faceDir(uF,g/uN); float j=u3(ivec3(g,uF)).x; Neb n=nebula(d,j,uSteps,uOct); ${PUT} }`;
export const skyB = nebulaGLSL + nebGLSL + veilGLSL + faceGLSL + OUT3 + GET + `void main(){ vec3 d=faceDir(uF,gl_FragCoord.xy/uN); Neb n=get(ivec2(gl_FragCoord.xy-uAt)); veils(d,n); ${PUT} }`;
export const skyC = nebulaGLSL + nebGLSL + laneGLSL + faceGLSL + OUT3 + GET + `void main(){ vec3 d=faceDir(uF,(uAt+gl_FragCoord.xy)/uN); Neb n=get(ivec2(gl_FragCoord.xy)); lane(d,n); ${PUT} }`;
const pause = () => new Promise((r) => setTimeout(r));
export class Sky {
  constructor(G) { this.G = G; }
  // hand every shader to the driver at once, long before it is needed
  compile() { const src = { galaxy: galaxyGLSL, voxel: voxelGLSL, shadow: shadowGLSL, skyA, skyB, skyC }; this.pre = Object.fromEntries(Object.entries(src).map(([k, v]) => [k, this.G.program(v, k)])); }
  take(k) { const p = this.pre?.[k]; if (p) { delete this.pre[k]; return p; } return this.G.program({ galaxy: galaxyGLSL, voxel: voxelGLSL, shadow: shadowGLSL, skyA, skyB, skyC }[k], k); }
  async galaxy(n = 2048) {
    const { G } = this, gl = G.gl, mips = Math.floor(Math.log2(n)) + 1; this.tGal = G.tex({ w: n, h: n, ifmt: gl.RGBA16F, mips, aniso: 16, wrap: gl.REPEAT });
    const P = this.take('galaxy'); await G.settle([P]); G.begin(); const f = G.fbo([this.tGal]); G.draw(P, { uN: n }, f); gl.bindTexture(gl.TEXTURE_2D, this.tGal.t); gl.generateMipmap(gl.TEXTURE_2D); gl.deleteFramebuffer(f.f); G.free(P);
  }
  tables() { const { G } = this, gl = G.gl, d = new Float32Array(1024 * 2 * 4); d.set(planckTable(), 0); d.set(lineTable(), 4096); this.tSpec = G.tex({ w: 1024, h: 2, ifmt: gl.RGBA16F, fmt: gl.RGBA, type: gl.FLOAT, data: d }); }
  stars(extra) {
    const { G } = this, gl = G.gl, S = catalogue(extra), P = packStars(S); this.list = S;
    this.tStar = G.tex({ w: P.W, h: P.H, ifmt: gl.RGBA32F, fmt: gl.RGBA, type: gl.FLOAT, data: P.data, filter: gl.NEAREST });
    this.tCell = G.tex({ target: gl.TEXTURE_2D_ARRAY, w: CELLS, h: CELLS, d: 6, ifmt: gl.R32UI, fmt: gl.RED_INTEGER, type: gl.UNSIGNED_INT, data: P.index, filter: gl.NEAREST });
    const n = 512, m = meanStars(S, n); this.tMean = G.tex({ target: gl.TEXTURE_CUBE_MAP, w: n, h: n, ifmt: gl.RGBA16F, mips: 10, aniso: 16 }); gl.bindTexture(gl.TEXTURE_CUBE_MAP, this.tMean.t);
    for (let f = 0; f < 6; f++) gl.texSubImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + f, 0, 0, 0, n, n, gl.RGBA, gl.FLOAT, m.subarray(f * n * n * 4, (f + 1) * n * n * 4)); gl.generateMipmap(gl.TEXTURE_CUBE_MAP); this.maxCell = P.max;
  }
  async bake(size, { steps = 300, oct = 10, vox = 144, tile = 512, progress = () => {}, budget = 1 } = {}) {
    const { G } = this, gl = G.gl, mips = Math.floor(Math.log2(size)) + 1; if (this.cube) this.cube.forEach((c) => G.free(c));
    this.cube = [0, 1, 2].map(() => G.tex({ target: gl.TEXTURE_CUBE_MAP, w: size, h: size, ifmt: gl.R11F_G11F_B10F, mips, aniso: 16 }));
    const U = { uBlue: PLACES.blue, uBehind: PLACES.pulsar }, vol = (i) => { const t = G.tex({ target: gl.TEXTURE_3D, w: vox, h: vox, d: vox, ifmt: i }); return t; }, V = vol(gl.R8), W = vol(gl.RGBA16F);
    const Pv = this.take('voxel'), Ps = this.take('shadow'), P = this.take('skyA'), Pb = this.take('skyB'), Pc = this.take('skyC');
    await G.settle([Pv, Ps, P, Pb, Pc]); const T1 = G.target(tile, tile, ['rgba16f', 'rgba16f', 'rgba16f'], { filter: gl.NEAREST }), T2 = G.target(tile, tile, ['rgba16f', 'rgba16f', 'rgba16f'], { filter: gl.NEAREST }); const fb = gl.createFramebuffer();
    for (const [prog, t, X] of [[Pv, V, {}], [Ps, W, { tV: V }]]) for (let z = 0; z < vox; z++) { G.begin(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t.t, 0, z); G.draw(prog, { ...U, ...X, uZ: z, uN: vox }, { f: fb, w: vox, h: vox }); if (z % 24 === 23) { gl.finish(); await pause(); } }
    const jobs = []; for (let f = 0; f < 6; f++) for (let y = 0; y < size; y += tile) for (let x = 0; x < size; x += tile) jobs.push([f, x, y]);
    const fbs = [0, 1, 2, 3, 4, 5].map((f) => G.fbo(this.cube.map((tex) => ({ tex, face: f })))); let k = 0;
    for (const [f, x, y] of jobs) { G.begin(); const C = { ...U, uF: f, uN: size, uAt: [x, y] }, rd = (t) => ({ p0: t.tx[0], p1: t.tx[1], p2: t.tx[2] }); G.draw(P, { ...C, tV: V, tS: W, uSteps: steps, uOct: oct }, T1); G.draw(Pc, { ...C, ...rd(T1) }, T2); G.draw(Pb, { ...C, ...rd(T2) }, fbs[f], [x, y, tile, tile]); gl.flush(); if (++k % budget === 0) { gl.finish(); progress(k / jobs.length); await pause(); } }
    for (const c of this.cube) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_CUBE_MAP, c.t); gl.generateMipmap(gl.TEXTURE_CUBE_MAP); } fbs.forEach((q) => gl.deleteFramebuffer(q.f)); gl.deleteFramebuffer(fb); [P, Pb, Pc, Pv, Ps, V, W, T1, T2].forEach((q) => G.free(q));
  }
  uniforms() { return { tGal: this.tGal, uGal: PLACES.galaxy, uBlueD: PLACES.blue, uOrangeD: PLACES.orange, tSpec: this.tSpec, tStar: this.tStar, tCell: this.tCell, tMean: this.tMean, tA: this.cube[0], tB: this.cube[1], tC: this.cube[2] }; }
}
// What the far sky looks like along direction d, seen with frequency factor g and pixel footprint (dx, dy).
export const skyGLSL = spectrumGLSL + faceGLSL + /* glsl */ `
uniform samplerCube tA,tB,tC,tMean; uniform sampler2D tStar; uniform usampler2DArray tCell; uniform float uPulse, uTrue;
uniform vec3 uBlueD, uOrangeD;
uniform vec3 uGal; uniform sampler2D tGal;
// a second galaxy, tilted, held in its own fine texture (old stars, young stars, H-alpha knots)
void galFrame(out vec3 e,out vec3 f){ e=normalize(cross(vec3(0.,0.,1.),uGal)); f=cross(uGal,e); float a=.62; vec3 t=cos(a)*e+sin(a)*f; f=cos(a)*f-sin(a)*e; e=t; }
vec3 bbg(float T,float g){ return bb(T*g); }
vec3 galaxy(vec3 d,vec3 dx,vec3 dy,float g){ float c=dot(d,uGal); if(c<.955) return vec3(0.); vec3 e,f; galFrame(e,f); const float S=.27; vec2 u=vec2(dot(d,e),dot(d,f))/S, ux=vec2(dot(dx,e),dot(dx,f))/S, uy=vec2(dot(dy,e),dot(dy,f))/S; if(max(abs(u.x),abs(u.y))>.99) return vec3(0.);
  vec4 q=textureGrad(tGal,u*.5+.5,ux*.5,uy*.5); float g4=g*g*g*g; return bbg(3900.,g)*q.r*.34+bbg(14000.,g)*q.g*.028+line(656.3/g)*q.b*g4*.4+line(279.8/g)*q.g*g4*.05; }
// the close pair: two real stellar surfaces sharing a bridge of gas; T² shape follows their common gravity
float roche(vec2 p){ const float q=.62; vec2 a=p-vec2(-.42,0.),b=p-vec2(.58,0.); return 1./sqrt(dot(a,a)+.0004)+q/sqrt(dot(b,b)+.0004)+.35*dot(p,p); }
vec3 pair(vec3 d,vec3 dx,vec3 dy,float g,out float cover){ cover=0.; vec3 m=normalize(uBlueD+uOrangeD); if(dot(d,m)<.992) return vec3(0.); vec3 e=normalize(uOrangeD-uBlueD), f=cross(m,e); float S=length(uOrangeD-uBlueD);
  vec2 p=vec2(dot(d,e),dot(d,f))/S; float w=max(length(vec2(dot(dx,e),dot(dx,f))),length(vec2(dot(dy,e),dot(dy,f))))/S; float W=roche(p); vec3 o=vec3(0.);
  float s=dot(p-vec2(-.42,0.),vec2(1.,0.)), left=smoothstep(.60,.42,s);
  float gr=length(vec2(roche(p+vec2(.004,0.))-W,roche(p+vec2(0.,.004))-W))/.004; const float C=3.62; float sd=(W-C)/max(gr,.4); cover=smoothstep(-.7*w-.002,.7*w+.002,sd);
  if(cover>0.){ float depth=1.-exp(-max(W-C,0.)*mix(1.6,1.0,left)); float mu=sqrt(clamp(depth,0.,1.)); float n1=textureLod(tGal,p*1.7+.3,clamp(log2(w*1.7*2048.),0.,10.)).a, n2=textureLod(tGal,p*4.3+vec2(.1,.6),clamp(log2(w*4.3*2048.),0.,10.)).a; float gran=1.+.09*(n2-.42)+.10*(n1-.42);
    float T=mix(4900.,12500.,left)*pow(.55+.45*mu,.5)*gran; T*=mix(1.,.90,smoothstep(.25,0.,abs(s-.50))*(1.-depth)); o+=bb(T*g)*cover*.8; }
  // the stream: gas leaving the orange star for the blue one, a thin tapering ribbon with knots
  float k=clamp((p.x+.10)/.42,0.,1.), y=-.02-.10*sin(k*2.4)*(1.-k), th=.035+.05*k; float r=length(vec2(max(abs(p.x-.11)-.21,0.),p.y-y)); float st=exp(-r*r/(th*th))*(.5+1.0*textureLod(tGal,vec2(p.x*2.2+.2,p.y*6.+.4),clamp(log2(w*6.*2048.),0.,10.)).a);
  float halo=exp(-max(C-W,0.)*2.2)*smoothstep(.992,.9965,dot(d,m)); float g4=g*g*g*g; o+=(1.-cover)*((line(656.3/g)*1.5+line(587.6/g)*.5)*st*g4*2.2+(line(656.3/g)*.14+line(500.7/g)*.04)*halo*g4+bb(7000.*g)*st*.35); return o; }
vec3 em(float l0,float I,float g,float g4){ return line(l0/g)*(I*g4); }
float veil(vec3 d,vec3 dx,vec3 dy){ return 1.-.93*clamp(textureGrad(tC,d,dx,dy).b,0.,1.); }
vec3 sky(vec3 d, vec3 dx, vec3 dy, float g){
  float g4=g*g*g*g; vec3 a=textureGrad(tA,d,dx,dy).rgb,b=textureGrad(tB,d,dx,dy).rgb,c=textureGrad(tC,d,dx,dy).rgb; vec3 o=vec3(0.);
  // each line goes where its shifted wavelength says; infrared lines are always there, waiting
  o+=em(656.3,a.r,g,g4)+em(500.7,a.g,g,g4)*.75+em(495.9,a.g,g,g4)*.25+em(672.,a.b,g,g4)+em(486.1,b.r,g,g4)+em(279.8,b.g,g,g4)+em(154.9,b.b,g,g4);
  o+=em(434.,b.r*.47,g,g4)+em(953.1,a.b*.9+a.r*.12,g,g4)+em(1083.,a.r*.22,g,g4)+em(1282.,a.r*.06,g,g4)+em(1875.1,a.r*.13,g,g4)+em(2121.8,c.b*.10,g,g4)+em(3300.,c.b*.10,g,g4)+em(4051.,a.r*.035,g,g4)+em(7700.,c.b*.16,g,g4);
  o*=.62; o+=bb(3700.*g)*c.r*3.2+bb(11000.*g)*c.g*.42;
  o+=galaxy(d,dx,dy,g); return o; }
`;
export const starGLSL = /* glsl */ `
const int CN=${CELLS};
// Stars inside this pixel's footprint. J maps pixels to the sky; a star keeps the eye's own spot size,
// and its brightness follows the true magnification 1/|J| and the shift g.
vec3 stars(vec3 d, vec3 dx, vec3 dy, float g, float spot){
  float E=dot(dx,dx),F=dot(dx,dy),G=dot(dy,dy),det=max(E*G-F*F,1e-26), area=sqrt(det);
  float ext=spot*2.6*sqrt(max(E,G)), cell=1.5708/float(CN); // reach of the spot on the sky
  float many=smoothstep(1.0,2.2,ext/cell); vec3 o=vec3(0.);
  if(many<1.){ float s2=1./(2.*spot*spot), nrm=1./(6.2831853*spot*spot*area); int f; vec2 uv; cellOf(d,f,uv); vec2 c=uv*float(CN); 
    vec3 t1=normalize(cross(abs(d.z)<.9?vec3(0.,0.,1.):vec3(1.,0.,0.),d)), t2=cross(d,t1); int seen[9]; int ns=0;
    for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ int ff=f; ivec2 q=ivec2(floor(c))+ivec2(i,j);
      vec2 near=clamp(c,vec2(q),vec2(q)+1.)-c; if(length(near)*cell>ext*1.6) continue;
      if(q.x<0||q.y<0||q.x>=CN||q.y>=CN){ vec2 u2; vec3 e=faceDir(f,(vec2(q)+.5)/float(CN)); cellOf(e,ff,u2); q=ivec2(u2*float(CN)); }
      int id=ff*CN*CN+q.y*CN+q.x; bool dup=false; for(int k=0;k<ns;k++) if(seen[k]==id) dup=true; if(dup) continue; seen[ns++]=id;
      uint I=texelFetch(tCell,ivec3(q,ff),0).r; int n=int(I&255u), s=int(I>>8);
      for(int k=0;k<n&&k<90;k++){ int m=(s+k)*2; vec4 A0=texelFetch(tStar,ivec2(m&1023,m>>10),0); vec3 w=A0.xyz-d; float a1=dot(w,dx),a2=dot(w,dy);
        vec2 p=vec2(G*a1-F*a2,E*a2-F*a1)/det; float r2=dot(p,p); if(r2>spot*spot*12.||dot(w,w)>.01) continue;
        vec4 B0=texelFetch(tStar,ivec2((m&1023)+1,m>>10),0); float amp=B0.z>0.?uPulse:1.; o+=bb(A0.w*g)*(B0.x*amp*exp(-r2*s2)*nrm); } }
    o*=2.4e-8*(1.-many); }
  if(many>0.){ vec3 m=textureGrad(tMean,d,dx,dy).rgb; o+=many*2.4e-8*(bb(${BINS[0]}.*g)*m.r+bb(${BINS[1]}.*g)*m.g+bb(${BINS[2]}.*g)*m.b); }
  return o*veil(d,dx,dy); }
`;

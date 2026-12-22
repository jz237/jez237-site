// Two renderers on one WebGL 2 canvas:
//  plates  photographs with a depth map, re-projected per pixel so the camera can move inside them
//  lights  64,000 points standing for nine billion answers: Earth, then a cloud around you, then a ring
const QUAD = `#version 300 es
in vec2 p; out vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;

const PLATE = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uImg0, uDep0, uImg1, uDep1;
uniform vec3 uCam0, uCam1;        // sideways, vertical, dolly
uniform vec2 uFocus, uPan;        // still depth; horizontal crop centre
uniform vec2 uExp;                // exposure
uniform vec4 uFxA0, uFxA1;        // snow, motes, caustic, flame
uniform vec4 uWat0, uWat1;        // water rectangle in picture space
uniform vec2 uPulse;              // brightness of the brightest screens
uniform float uMix, uTime, uAspect, uPx, uStill;
const float AR = 16./9.;

float h1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h2(vec2 p){ float n = h1(p); return vec2(n, h1(p+n+7.1)); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); }

// Screen to picture, filling the screen and leaving a margin for the camera to move into.
vec2 cover(vec2 s, float pan){
  float over = 1.09; vec2 k = uAspect > AR ? vec2(1., AR/uAspect) : vec2(uAspect/AR, 1.);
  k /= over; vec2 c = vec2(clamp(pan, k.x*.5+.035, 1.-k.x*.5-.035), .5);
  return c + (s-.5)*k;
}

// Walk a ray from the near plane to the far plane until it meets the depth map.
vec3 relief(sampler2D dep, vec2 uv, vec3 cam, float f){
  float amp = .36; vec2 r = -cam.xy*amp - (uv-.5)*cam.z*.42;
  const int N = 30; float st = 1./float(N), t = 1.; vec2 q = uv; float d = 0.;
  t -= st*h1(gl_FragCoord.xy*.731)*.6;
  for(int i=0;i<N;i++){ q = uv + r*(t-f); d = texture(dep,q).r; if(d >= t) break; t -= st; }
  float a = t, b = t+st;
  for(int i=0;i<5;i++){ float m=.5*(a+b); d = texture(dep, uv+r*(m-f)).r; if(d>=m) a=m; else b=m; }
  q = uv + r*(a-f);
  // Where the camera uncovers something the photograph never showed, continue the background as a reflection instead of a smear.
  float len = length(r); vec2 dir = r/max(len,1e-5); float back = texture(dep, q+dir*.0055).r, front = texture(dep, q-dir*.0055).r;
  float w = smoothstep(.03,.08,a-back)*smoothstep(.015,.05,front-a)*smoothstep(.002,.01,len);
  q += (r*(a-back) + dir*.005)*w; a = mix(a, back, w);
  return vec3(clamp(q,.001,.999), max(a,0.));
}

float flakes(vec2 s, float depth, float t){
  float sum = 0.;
  for(int i=0;i<5;i++){ float fi=float(i), z=mix(.95,.12,fi/4.); if(depth > z+.05) continue;
    float sc = mix(5.,26.,fi/4.); vec2 g = vec2(s.x*uAspect, s.y)*sc; g.y += t*sc*(.055+.02*fi/4.); g.x += sin(t*.23+fi*2.+g.y*.25)*.7 + t*.25;
    vec2 id=floor(g), r=h2(id+fi*17.); vec2 c = fract(g)-.5-(r-.5)*.7; float rad = mix(.16,.09,fi/4.)*(.4+r.x);
    sum += smoothstep(rad, rad*.15, length(c))*step(.45,r.y)*mix(.34,.8,fi/4.); }
  return sum;
}
float dust(vec2 s, float depth, float t){
  float sum = 0.;
  for(int i=0;i<4;i++){ float fi=float(i), z=mix(.9,.25,fi/3.); if(depth > z) continue;
    float sc = mix(4.,15.,fi/3.); vec2 g = vec2(s.x*uAspect,s.y)*sc + vec2(sin(t*.07+fi)*.9+t*.03, -t*.045+cos(t*.05+fi*3.)*.6);
    vec2 id=floor(g), r=h2(id+fi*31.); vec2 c = fract(g)-.5-(r-.5)*.7; float rad = .05*(.35+r.x);
    sum += smoothstep(rad,0.,length(c))*step(.62,r.y)*(.5+.5*sin(t*(.4+r.x)+r.y*40.)); }
  return sum;
}
float caustic(vec2 p, float t){
  float c = 0.; for(int i=0;i<3;i++){ float a=float(i)*2.1; vec2 d=vec2(cos(a),sin(a));
    p += .35*vec2(sin(p.y*1.7+t*.7), cos(p.x*1.9-t*.6)); c += abs(sin(dot(p,d)*2.6+t*.5)); }
  return pow(1.-c/3., 3.)*4.;
}

vec3 plate(sampler2D img, sampler2D dep, vec3 cam, float f, float pan, float ex, vec4 fx, vec4 wat, float pulse, vec2 s, out float D){
  vec2 uv = cover(s, pan); uv = .5+(uv-.5)*(1.-max(cam.z*.58,-.07));   // part of the approach is a plain push in, so edges stay clean
  vec3 q = relief(dep, uv, cam, f); D = q.z; vec2 p = q.xy; float t = uTime;
  vec2 tl = vec2(p.x, 1.-p.y);                                          // picture coordinates, origin top left
  if(wat.w > 0.){
    float m = smoothstep(wat.x-.03,wat.x+.03,tl.x)*smoothstep(wat.z+.03,wat.z-.03,tl.x)*smoothstep(wat.y,wat.y+.06,tl.y);
    float dy = max(tl.y-wat.y,.001)/(1.-wat.y); vec2 w = vec2(tl.x*14./(dy+.25), 9./(dy+.16));
    float n = noise(w+vec2(t*.35,t*.8))-.5 + .5*(noise(w*2.3-vec2(t*.5,-t*1.1))-.5);
    p += vec2(n*.006, n*.0035)*m*(.35+dy)*uStill;
  }
  if(fx.z > 0.) p += vec2(sin(t*.5+p.y*9.),cos(t*.43+p.x*8.))*.0011*(1.-D)*uStill;
  vec3 c = texture(img, p).rgb; c *= c;                                 // approximate linear light
  float l = max(c.r,max(c.g,c.b));
  if(pulse < 1.){ float m = smoothstep(.42,.8,min(c.r,min(c.g,c.b))); c *= mix(1.,pulse,m); c *= mix(.45,1.,pulse); }
  if(fx.w > 0.){ float warm = smoothstep(.08,.5,(c.r-c.b)*1.4)*smoothstep(.04,.4,l);
    float n = noise(vec2(t*3.1,floor(p.x*7.)))+.5*noise(vec2(t*8.,floor(p.x*7.)+9.)); c *= 1.+warm*fx.w*(n-.75)*.62; }
  if(fx.z > 0.){ float k = caustic(vec2(p.x*AR,p.y)*7./(.55+D*.6), t*1.1); c += c*k*(.16+.7*D)*smoothstep(.1,.35,D)*smoothstep(.0,.9,p.y)*fx.z; }
  if(fx.x > 0.) c += vec3(.55,.62,.75)*flakes(s,D,t)*.42*fx.x;
  if(fx.y > 0.) c += vec3(1.,.86,.74)*dust(s,D,t)*.5*fx.y;
  return c*ex;
}
void main(){
  float d0, d1; vec3 a = plate(uImg0,uDep0,uCam0,uFocus.x,uPan.x,uExp.x,uFxA0,uWat0,uPulse.x,v,d0); vec3 c = a;
  if(uMix > 0.){
    vec3 b = plate(uImg1,uDep1,uCam1,uFocus.y,uPan.y,uExp.y,uFxA1,uWat1,uPulse.y,v,d1);
    // The new picture arrives distance first; the old one's near things go last. A thread of light runs along the join.
    float k = d0*.72 + .2*noise(vec2(v.x*uAspect,v.y)*3.) + .08*noise(vec2(v.x*uAspect,v.y)*17.);
    float e = uMix*1.36-.18; float m = smoothstep(e-.14, e+.14, k); m = 1.-m;
    float edge = exp(-pow((k-e)/.035,2.))*smoothstep(0.,.15,uMix)*smoothstep(1.,.8,uMix)*min(uExp.x+uExp.y,1.)*uStill;
    c = mix(a,b,m) + vec3(1.,.62,.48)*edge*.5;
  }
  float vig = 1.-.42*pow(length((v-.5)*vec2(1.05,1.)),2.2)*1.6; c *= vig;
  c = sqrt(max(c,0.)); c += (h1(gl_FragCoord.xy+fract(uTime)*61.)-.5)*.026;
  o = vec4(c,1.);
}`;

const LIGHTS_V = `#version 300 es
precision highp float;
in vec3 aEarth, aCloud, aRing; in vec4 aRnd;
uniform float uRise, uRing, uT, uSpin, uTilt, uAsp, uScale, uLit, uGap, uWave, uMode; uniform vec3 uEye; uniform vec2 uShift, uLook;
out float vB; out float vW; out float vBig;
mat2 R(float a){ float c=cos(a), s=sin(a); return mat2(c,-s,s,c); }
void main(){
  vec3 e = aEarth; e.xz = R(uSpin)*e.xz; e.yz = R(uTilt)*e.yz;
  float back = smoothstep(-.05,.25,e.z);
  vec3 c = aCloud; c.xz = R(uT*.018)*c.xz;
  float dl = aRnd.x*.55, r = clamp((uRise-dl)/(1.-.55),0.,1.); r = r*r*(3.-2.*r);
  vec3 mid = e*(1.+r*1.6); vec3 p = mix(mid, c, r*r);
  float dg = aRnd.y*.5, g = clamp((uRing-dg)/.5,0.,1.); g = g*g*(3.-2.*g);
  vec3 ring = aRing; float wob = sin(uT*(.4+aRnd.z)+aRnd.w*30.)*.006; ring *= 1.+wob;
  p = mix(p, ring, g); p.xy += sin(g*3.1416)*.5*(aRnd.zw-.5);
  // Morning crosses the world from east to west; each person answers after they wake.
  float lon = atan(aEarth.x, aEarth.z)/6.28318; float when = fract(.45-lon)*.86 + aRnd.w*.12;
  float lit = smoothstep(when, when+.015, uLit); float flash = lit*exp(-max(uLit-when,0.)*26.);
  float gapM = step(.985, aRnd.z)*step(.5,uMode);           // the few points kept back for the missing answer
  vec3 q = p - uEye; q.xz = R(uLook.x*g + uLook.x*(1.-g)*step(.01,uRise))*q.xz; q.yz = R(uLook.y)*q.yz;
  float z = max(-q.z,.02); float f = 1.9;
  gl_Position = vec4(q.x*f/uAsp + uShift.x*z, q.y*f + uShift.y*z, (z-.02)*.1, z);
  float tw = .75+.25*sin(uT*(.6+aRnd.x*1.7)+aRnd.y*50.);
  float bright = mix(.07, .62*tw, lit) + flash*2.6;
  bright *= mix(mix(.03,1.,back), 1., max(r,g));
  if(uMode > .5) bright = mix(.62*tw, .5*tw + .3, g);
  bright *= mix(1., uGap, gapM*step(.02,uRing));
  if(uWave >= 0.){ float a = abs(length(p.xy-vec2(.755,.838))-uWave*3.2); bright += exp(-a*a*38.)*2.*(1.-uWave); }
  float cl = r*(1.-g); bright *= 1.+1.9*cl;                  // among the answers, each one is nearer and brighter
  vBig = step(.988, aRnd.w);
  float size = (1.25+aRnd.y*1.5+vBig*3.5+flash*5.)*uScale*mix(1.,2.2/z,.75)*(1.+.75*cl);
  gl_PointSize = clamp(size, 1.3, 46.*uScale); vB = bright*min(size/1.3,1.)*smoothstep(.02,.35,z); vW = aRnd.z;
}`;
const LIGHTS_F = `#version 300 es
precision highp float; in float vB, vW, vBig; out vec4 o;
void main(){ vec2 d = gl_PointCoord-.5; float r = dot(d,d)*4.; if(r>1.) discard;
  float a = exp(-r*4.5)*(1.-r); vec3 c = mix(vec3(1.,.64,.48), vec3(1.,.95,.9), smoothstep(.15,.9,vW)); c = mix(c, vec3(.74,.84,1.), step(.93,vW)*.8);
  o = vec4(c*vB*a, 1.); }`;
// Air around the Earth, and the glow the ring sheds.
const AIR = `#version 300 es
precision highp float; in vec2 v; out vec4 o; uniform float uAsp, uGlobe, uRingA, uRad, uT, uFill, uRingR; uniform vec2 uC, uCr;
float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ vec2 s = (v*2.-1.)*vec2(uAsp,1.); vec2 p = s-uC*vec2(uAsp,1.); float r = length(p)/uRad;
  vec3 c = vec3(.012,.012,.02)*(1.-.3*length(s));
  float sun = .35+.65*smoothstep(-.6,1.,dot(normalize(p),normalize(vec2(.9,.35))));
  c += vec3(.30,.44,.75)*uGlobe*sun*(r<1. ? pow(r,9.)*.34 : exp(-(r-1.)*17.)*.34);
  if(r<1.) c = mix(c, vec3(.006,.009,.018)+vec3(.30,.44,.75)*pow(r,9.)*.3*sun, uGlobe*.9);
  vec2 k = s-uCr*vec2(uAsp,1.); float d = abs(length(k)/uRingR-1.); float an = atan(k.y,k.x); float gap = smoothstep(.02,.13,abs(an-.8375));
  float side = .55+.45*cos(an-2.9); c += vec3(1.,.70,.58)*uRingA*mix(gap,1.,uFill)*(exp(-d*52.)*.55+exp(-d*8.)*.085)*side;
  o = vec4(c+(h(gl_FragCoord.xy+uT)-.5)*.012, 1.); }`;
const STAR_F = `#version 300 es
precision highp float; uniform float uA; out vec4 o; void main(){ vec2 d=gl_PointCoord-.5; float r=length(d)*2.; if(r>1.) discard;
  float a = exp(-r*r*22.)*1.6+exp(-r*4.)*.35*(1.-r); float s = exp(-abs(d.x)*60.)*exp(-abs(d.y)*7.)+exp(-abs(d.y)*60.)*exp(-abs(d.x)*7.); o = vec4(vec3(1.,.9,.84)*(a+s*.5*(1.-r))*uA,1.); }`;
const STAR_V = `#version 300 es
in vec2 p; uniform vec2 uP; uniform float uS; void main(){ gl_Position = vec4(uP + p*0., 0., 1.); gl_PointSize = uS; }`;

function program(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
  return {p, u, a: name => gl.getAttribLocation(p, name)};
}

// Repeatable random numbers, so the sky is the same for everybody.
export const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const GAP = .8375; // where the chip is, in radians

export class Renderer {
  constructor(canvas) {
    const gl = this.gl = canvas.getContext('webgl2', {antialias: false, alpha: false, powerPreference: 'high-performance'});
    if (!gl) throw new Error('WebGL 2 is not available');
    this.canvas = canvas; this.tex = new Map(); this.scale = 1;
    this.plate = program(gl, QUAD, PLATE); this.air = program(gl, QUAD, AIR); this.star = program(gl, STAR_V, STAR_F); this.lights = program(gl, LIGHTS_V, LIGHTS_F);
    this.quad = gl.createVertexArray(); gl.bindVertexArray(this.quad);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    for (const q of [this.plate, this.air, this.star]) { const l = q.a('p'); if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); } }
    this.black = this.texture(null);
  }
  resize(w, h, dpr) {
    const cap = Math.sqrt(3.7e6 / (w * h)); this.dpr = Math.min(dpr, cap, 2) * this.scale;
    const W = Math.round(w * this.dpr), H = Math.round(h * this.dpr);
    if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
    this.aspect = w / h; this.cssH = h;
  }
  texture(source, mip) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    if (source) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }
  async load(name, small) {
    if (this.tex.has(name)) return this.tex.get(name);
    const get = async f => { const r = await fetch(`img/${f}.webp`); if (!r.ok) throw new Error(`${f}: ${r.status}`); return createImageBitmap(await r.blob(), {imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none'}); };
    const job = Promise.all([get(name + (small ? '-m' : '')), get(name + '-depth')]).then(([i, d]) => {
      const v = {img: this.texture(i, true), dep: this.texture(d)}; i.close(); d.close(); job.ready = v; return v;
    });
    this.tex.set(name, job); job.catch(() => this.tex.delete(name)); return job;
  }
  ready(name) { return this.tex.get(name)?.ready; }
  keep(names) { for (const [n, j] of this.tex) if (j.ready && !names.includes(n)) { this.gl.deleteTexture(j.ready.img); this.gl.deleteTexture(j.ready.dep); this.tex.delete(n); } }

  drawPlates(a, b, mix, time, still) {
    const gl = this.gl, {p, u} = this.plate; gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.disable(gl.BLEND); gl.useProgram(p); gl.bindVertexArray(this.quad);
    [a, b].forEach((s, i) => {
      const t = s && this.ready(s.img); const y = s || a;
      gl.activeTexture(gl.TEXTURE0 + i * 2); gl.bindTexture(gl.TEXTURE_2D, t ? t.img : this.black); gl.uniform1i(u['uImg' + i], i * 2);
      gl.activeTexture(gl.TEXTURE1 + i * 2); gl.bindTexture(gl.TEXTURE_2D, t ? t.dep : this.black); gl.uniform1i(u['uDep' + i], i * 2 + 1);
      gl.uniform3fv(u['uCam' + i], y.cam); const f = y.fx; gl.uniform4f(u['uFxA' + i], still ? 0 : f.snow || 0, still ? 0 : f.motes || 0, still ? 0 : f.caustic || 0, still ? 0 : f.flame || 0); gl.uniform4fv(u['uWat' + i], f.water || [0, 0, 0, 0]);
    });
    const c = b || a;
    gl.uniform2f(u.uFocus, a.focus, c.focus); gl.uniform2f(u.uPan, a.pan, c.pan); gl.uniform2f(u.uExp, a.exp, c.exp); gl.uniform2f(u.uPulse, a.pulse, c.pulse);
    gl.uniform1f(u.uMix, b ? mix : 0); gl.uniform1f(u.uTime, time % 600); gl.uniform1f(u.uAspect, this.aspect); gl.uniform1f(u.uStill, still ? 0 : 1);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  buildLights(people) {
    const gl = this.gl, n = this.count = people.length / 2, r = rng(237); const data = this.data = new Float32Array(n * 13);
    const gauss = () => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.28318 * r());
    for (let i = 0; i < n; i++) {
      const lo = people[i * 2] / 100 * Math.PI / 180, la = people[i * 2 + 1] / 100 * Math.PI / 180, o = i * 13;
      data[o] = Math.cos(la) * Math.sin(lo); data[o + 1] = Math.sin(la); data[o + 2] = Math.cos(la) * Math.cos(lo);
      // A cloud with threads in it: points drawn toward a handful of slow curves.
      const s = r() * 6.28318, arm = Math.floor(r() * 7), wide = .16 + .5 * r() * r(), R = 1.1 + 3.4 * Math.pow(r(), .7);
      const th = s + arm, ph = .55 * Math.sin(s * 1.5 + arm * 1.7) + .35 * Math.sin(s * 3 + arm);
      data[o + 3] = R * Math.cos(ph) * Math.cos(th) + gauss() * wide; data[o + 4] = R * Math.sin(ph) * .8 + gauss() * wide * .8; data[o + 5] = R * Math.cos(ph) * Math.sin(th) + gauss() * wide;
      const rnd = [r(), r(), r(), r()], kept = rnd[2] > .985; let a = kept ? GAP + (r() - .5) * .085 : GAP + .06 + r() * (6.28318 - .12);
      const w = r() < .72 ? gauss() * .011 : Math.abs(gauss()) * .14, rr = 1.127 + (kept ? gauss() * .008 : w);
      data[o + 6] = Math.cos(a) * rr; data[o + 7] = Math.sin(a) * rr; data[o + 8] = gauss() * .03; data.set(rnd, o + 9);
    }
    this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    [['aEarth', 3, 0], ['aCloud', 3, 12], ['aRing', 3, 24], ['aRnd', 4, 36]].forEach(([k, s, off]) => { const l = this.lights.a(k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 52, off); });
    gl.bindVertexArray(null);
  }
  // Same arithmetic as the vertex shader, for the few lights that carry words. Returns clip-space x, y and distance.
  project(i, s) {
    const d = this.data, o = i * 13, rot = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];
    let [x, z] = rot(d[o + 3], d[o + 5], s.t * .018), y = d[o + 4]; x -= s.eye[0]; y -= s.eye[1]; z -= s.eye[2];
    [x, z] = rot(x, z, s.look[0]); [y, z] = rot(y, z, s.look[1]); const w = -z; if (w < .25) return null;
    return [x * 1.9 / this.aspect / w + s.shift[0], y * 1.9 / w + s.shift[1], w];
  }
  drawLights(s, over) {
    const gl = this.gl, L = this.lights, A = this.air; gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.enable(gl.BLEND);
    if (over < 1) gl.blendFunc(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA), gl.blendColor(0, 0, 0, over); else gl.blendFunc(gl.ONE, gl.ZERO);
    gl.useProgram(A.p); gl.bindVertexArray(this.quad);
    const rad = 1.9 / Math.sqrt(s.eye[2] * s.eye[2] - 1 > 0 ? s.eye[2] * s.eye[2] - 1 : .01);
    gl.uniform1f(A.u.uAsp, this.aspect); gl.uniform1f(A.u.uGlobe, Math.max(0, 1 - s.rise * 2.2) * (s.mode ? 0 : 1)); gl.uniform1f(A.u.uRad, rad); gl.uniform2f(A.u.uC, ...s.shift); gl.uniform2f(A.u.uCr, ...s.shift);
    gl.uniform1f(A.u.uRingA, s.ringGlow); gl.uniform1f(A.u.uRingR, 1.127 * 1.9 / s.eye[2]); gl.uniform1f(A.u.uFill, s.gap); gl.uniform1f(A.u.uT, s.t % 100); gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!this.vao) { gl.disable(gl.BLEND); return; }
    gl.blendColor(over, over, over, 1); gl.blendFunc(gl.CONSTANT_COLOR, gl.ONE); gl.useProgram(L.p); gl.bindVertexArray(this.vao); const u = L.u;
    gl.uniform1f(u.uRise, s.rise); gl.uniform1f(u.uRing, s.ring); gl.uniform1f(u.uT, s.t); gl.uniform1f(u.uSpin, s.spin); gl.uniform1f(u.uTilt, s.tilt); gl.uniform1f(u.uAsp, this.aspect); gl.uniform1f(u.uScale, this.canvas.height / 1000);
    gl.uniform1f(u.uLit, s.lit); gl.uniform1f(u.uGap, s.gap); gl.uniform1f(u.uWave, s.wave); gl.uniform1f(u.uMode, s.mode); gl.uniform3fv(u.uEye, s.eye); gl.uniform2fv(u.uShift, s.shift); gl.uniform2fv(u.uLook, s.look);
    gl.drawArrays(gl.POINTS, 0, this.count);
    gl.useProgram(this.star.p); gl.bindVertexArray(this.quad);
    for (const q of s.stars || []) { gl.uniform2f(this.star.u.uP, q.x, q.y); gl.uniform1f(this.star.u.uS, q.size * this.canvas.height / 1000); gl.uniform1f(this.star.u.uA, q.a); gl.drawArrays(gl.POINTS, 0, 1); }
    gl.disable(gl.BLEND);
  }
}

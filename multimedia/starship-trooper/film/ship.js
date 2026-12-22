// Halcyon: the starship. The bluebird's own plan drawn in metal: ten blades to a wing where ten primaries were,
// a rust belly, a white tail, and a turning ring of light for an engine. All of it modelled here in code.
import * as THREE from '../vendor/three.module.min.js';
import { COMMON, SKY } from './glsl.js?v=232e78d4';
import { LIT, shadowRig } from './bird.js?v=232e78d4';

const V3 = THREE.Vector3, { sin, cos, PI, max, min, pow, abs, sign, floor } = Math, V = (x, y, z) => new V3(x, y, z);
const mixA = (a, b, f) => a + (b - a) * f, rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const HZ = [2.62, 2.45, 2.1, 1.7, 1.3, .9, .45, 0, -.45, -.9, -1.25, -1.5], HR = { x: [.004, .022, .045, .075, .115, .165, .205, .225, .225, .205, .185, .165], t: [.004, .020, .040, .062, .092, .135, .165, .175, .172, .160, .150, .140], b: [.004, .020, .040, .064, .096, .130, .158, .172, .170, .156, .144, .135], c: [-.03, -.028, -.022, -.014, -.004, .004, .006, .004, 0, 0, 0, 0] };
const hp = (k, z) => { const y = HR[k]; if (z >= HZ[0]) return y[0]; const n = HZ.length; if (z <= HZ[n - 1]) return y[n - 1]; let i = 0; while (HZ[i + 1] > z) i++; const f = (HZ[i] - z) / (HZ[i] - HZ[i + 1]), g = j => y[max(0, min(n - 1, j))], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); };
const hull = (z, a, e = 1) => { const c = cos(a), s = sin(a), se = v => sign(v) * pow(abs(v), .86); return V(hp('x', z) * se(s) * e, hp('c', z) + (c > 0 ? hp('t', z) : hp('b', z)) * se(c) * e, z); };

export function buildShip() {
  const P = [], N = [], T = [], M = [], B = [];
  // grid of points -> smooth surface. mat: 0 hull 1 wing 2 dark metal 3 glass 4 glow 5 blade. bl: [side, fan index, kind]
  const sheet = (nu, nv, f, mat, uv, bl = [0, 0, 0], flip = false) => { const p = [], ix = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const q = f(i / nu, j / nv); p.push(q.x, q.y, q.z); if (i < nu && j < nv) { const k = i * (nv + 1) + j; flip ? ix.push(k, k + 1, k + nv + 1, k + 1, k + nv + 2, k + nv + 1) : ix.push(k, k + nv + 1, k + 1, k + 1, k + nv + 1, k + nv + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); const n = g.attributes.normal.array;
    for (const k of ix) { P.push(p[k * 3], p[k * 3 + 1], p[k * 3 + 2]); N.push(n[k * 3], n[k * 3 + 1], n[k * 3 + 2]); const i = floor(k / (nv + 1)), j = k % (nv + 1), t = uv(i / nu, j / nv); T.push(t[0], t[1]); M.push(mat); B.push(...bl); } };
  const solid = (g, mat, us = 6, bl = [0, 0, 0]) => { g = g.index ? g.toNonIndexed() : g; const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); T.push((p.getX(i) + p.getY(i)) * us, p.getZ(i) * us); M.push(mat); B.push(...bl); } };
  sheet(90, 48, (u, v) => hull(2.62 - 4.12 * u, v * PI * 2), 0, (u, v) => [v * 16, (2.62 - 4.12 * u) * 5.5]);
  // canopy, set into the hull
  sheet(26, 18, (u, v) => { const z = 1.52 - .92 * u, w = pow(sin(PI * pow(u, .72)), .75), a = (v - .5) * PI; return V(sin(a) * .088 * w, hp('c', z) + hp('t', z) * .80 + cos(a) * .088 * w, z); }, 3, (u, v) => [v * 5, u * 7]);
  const foil = [[0, 0], [.06, .055], [.18, .088], [.38, .100], [.62, .075], [.84, .035], [1, .004], [.84, -.012], [.60, -.030], [.35, -.045], [.15, -.045], [.05, -.030], [0, 0]];
  for (const s of [-1, 1]) {
    // inner wing: shoulder, elbow, wrist, as on the bird
    const S = [[.14, .02, .72, -.74, .9], [.34, .075, .60, -.66, .95], [.62, .155, .52, -.54, .85], [.92, .215, .50, -.36, .7], [1.16, .235, .44, -.16, .55], [1.27, .225, .33, .02, .30]];
    sheet(30, 12, (u, v) => { const x = u * 5, i = min(4, floor(x)), f = x - i, q = S[i].map((a, k) => { const g = j => S[max(0, min(5, j))][k], A = g(i - 1), B_ = g(i), C = g(i + 1), D = g(i + 2); return .5 * (2 * B_ + (C - A) * f + (2 * A - 5 * B_ + 4 * C - D) * f * f + (3 * B_ - A - 3 * C + D) * f * f * f); }), c = foil[Math.round(v * 12)], ch = q[2] - q[3]; return V(s * q[0], q[1] + c[1] * ch * q[4] * .62, q[2] - c[0] * ch); }, 1, (u, v) => [u * 7.5, v * 9], [s, 0, 0], s > 0);
    const blade = (o, ang, len, w0, w1, th, k, kind, droop) => sheet(12, 8, (u, v) => { const y = len * u, w = mixA(w0, w1, u) * (u > .86 ? Math.sqrt(max(0, 1 - pow((u - .86) / .14, 2))) : 1) * (.7 + .3 * min(1, u * 5)), a = v * PI * 2, cx = cos(a) * w * .5 + w * .12, cy = sin(a) * th * (1 - u * .7) * (1 - .35 * cos(a)); const dx = sin(ang), dz = -cos(ang); return V(s * (o[0] + dx * y + cos(ang) * cx * -1), o[1] + cy + droop * y * y + .16 * y * sin(ang), o[2] + dz * y + sin(ang) * cx); }, 5, (u, v) => [v * 2, u * len * 4], [s, k, kind], s > 0);
    for (let i = 0; i < 10; i++) { const x = i / 9; blade([1.13 + .12 * x, .218 + .004 * i, .10 + .27 * x], .16 + 1.12 * pow(x, .92), .98 + .56 * sin(pow(x, .9) * 2.3 + .15), .155, .085, .013, x, 1, -.02); }
    for (let i = 0; i < 9; i++) { const x = i / 8, q = mixA(.24, 1.08, x); blade([q, .065 + .155 * Math.sqrt(x), -.60 + .52 * pow(x, 1.4)], -.03 + .16 * x, .44 - .05 * abs(x - .4), .118, .085, .010, x, 2, -.05); }
    // engine pods under the shoulders
    const pod = new THREE.LatheGeometry([[.050, .46], [.074, .50], [.086, .46], [.098, .30], [.104, 0], [.098, -.26], [.078, -.46], [.064, -.50], [.052, -.46], [.040, -.30]].map(q => new THREE.Vector2(...q)), 28); pod.rotateX(PI / 2); pod.translate(s * .40, -.055, -.34); pod.computeVertexNormals(); solid(pod, 2);
    const core = new THREE.CircleGeometry(.053, 24); core.rotateY(PI); core.translate(s * .40, -.055, -.79); solid(core, 4); const inn = new THREE.CircleGeometry(.052, 24); inn.translate(s * .40, -.055, .10); solid(inn, 2);
  }
  for (let i = 0; i < 7; i++) { const x = i / 6 * 2 - 1; sheet(10, 6, (u, v) => { const y = .78 * u, a = v * PI * 2, w = .10 * (u > .85 ? Math.sqrt(max(0, 1 - pow((u - .85) / .15, 2))) : 1); return V(x * .13 + sin(x * .34) * y + cos(a) * w * .5, .075 + .012 * (1 - abs(x)) + sin(a) * .010 * (1 - .6 * u), -1.05 - cos(x * .34) * y); }, 5, (u, v) => [v * 2, u * 4], [sign(x) || 1, abs(x), 3]); }
  // the ring: hoop, inner rail, struts and turning vanes round a core
  const R = V(0, 0, -1.40), hoop = (r, t, z, m) => { const g = new THREE.TorusGeometry(r, t, 14, 96); g.translate(R.x, R.y, z); solid(g, m); }; hoop(.46, .030, -1.36, 2); hoop(.455, .013, -1.405, 4); hoop(.40, .012, -1.33, 2); hoop(.17, .020, -1.46, 2);
  for (let i = 0; i < 4; i++) { const g = new THREE.BoxGeometry(.30, .035, .17); g.translate(.31, 0, 0); g.rotateZ(PI / 4 + i * PI / 2); g.translate(0, 0, -1.33); solid(g, 2); }
  for (let i = 0; i < 18; i++) { const g = new THREE.BoxGeometry(.225, .034, .006); g.rotateX(.75); g.translate(.29, 0, 0); g.rotateZ(i / 18 * PI * 2); g.translate(0, 0, -1.42); solid(g, 2, 6, [0, 0, 4]); }
  const eye = new THREE.CircleGeometry(.165, 40); eye.rotateY(PI); eye.translate(0, 0, -1.52); solid(eye, 4);
  // small plant along the spine
  const r = rng(12); for (let i = 0; i < 70; i++) { const z = .35 - 1.7 * r(), a = (r() - .5) * 1.5, q = hull(z, a), g = new THREE.BoxGeometry(.012 + .035 * r(), .010 + .016 * r(), .02 + .10 * r()); g.rotateZ(-a); g.translate(q.x, q.y + .003, q.z); solid(g, 2); }
  const g = new THREE.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); F('position', P, 3); F('normal', N, 3); F('aT', T, 2); F('aM', M, 1); F('aB', B, 3); return g;
}

export function makeShip(U, mobile) {
  const f = v => ({ value: v }), own = { uGlow: f(1), uThrust: f(1), uFan: f(0), uDiss: f(0), uHot: f(new THREE.Color(.3, .75, 1.6)), uShT: f(null), uShM: f(new THREE.Matrix4()), uShOn: f(1) };
  const mk = (vs, fs, defines = {}, o = {}) => { const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: { ...own }, defines, ...o }); for (const k in U) if (!m.uniforms[k]) m.uniforms[k] = U[k]; return m; };
  const g = buildShip();
  const vs = COMMON + /* glsl */`attribute vec2 aT;attribute float aM;attribute vec3 aB;uniform float uFan;varying vec3 vN,vW,vL;varying vec2 vT;varying float vM,vF;
  void main(){vec3 p=position,n=normal;vF=aB.y;
    if(aB.z>.5&&aB.z<2.5){vec3 o=aB.z<1.5?vec3(aB.x*1.2,.225,.22):vec3(aB.x*(.24+.84*aB.y),.1,-.4);float a=aB.x*(aB.z<1.5?uFan*(aB.y-.35)*.55:uFan*.10)+aB.x*.010*sin(uT*7.+aB.y*9.);float c=cos(a),s=sin(a);vec3 q=p-o;q.xz=vec2(q.x*c-q.z*s,q.x*s+q.z*c);n.xz=vec2(n.x*c-n.z*s,n.x*s+n.z*c);p=q+o;}
    if(aB.z>2.5&&aB.z<3.5){float a=aB.x*aB.y*uFan*.22;float c=cos(a),s=sin(a);vec3 o=vec3(0.,0.,-1.);vec3 q=p-o;q.xz=vec2(q.x*c-q.z*s,q.x*s+q.z*c);p=q+o;}
    if(aB.z>3.5){float a=uT*5.+uBeat*1.2;float c=cos(a),s=sin(a);p.xy=mat2(c,s,-s,c)*p.xy;n.xy=mat2(c,s,-s,c)*n.xy;}
    vL=p;vT=aT;vM=aM;mat3 M=mat3(modelMatrix);vN=M*n/length(M[0]);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
  const fs = LIT + /* glsl */`uniform float uThrust;varying vec3 vN,vW,vL;varying vec2 vT;varying float vM,vF;
  // plating: big panels split into smaller ones, with their own tilt and finish
  vec4 plates(vec2 q,out vec2 id){vec2 c=floor(q);float h=h21(c+3.);vec2 s=h<.34?vec2(2.,1.):h<.62?vec2(1.,2.):h<.76?vec2(2.):vec2(1.);vec2 r=fract(q)*s;id=c+floor(r)/s*.7+.13;vec2 f=fract(r);vec2 w=fwidth(q)*s;vec2 d=min(f,1.-f)/s;float l=min(d.x,d.y);float aw=max(w.x,w.y)*.8+.0015;return vec4(smoothstep(.007+aw,.004,l)*clamp(.022/aw,.0,1.),smoothstep(.05,.01,l)*clamp(.05/aw,0.,1.),d);}
  float ggx(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
  vec3 room(vec3 R,float ro){vec3 s=skyLite(R);vec3 flat_=mix(uHor*.6,uZen,.5+.5*R.y);vec3 c=mix(s,flat_,ro);
    c+=vec3(.80,.90,1.05)*uGlow*(smoothstep(.25-ro*.5,.85,R.y)*.42+smoothstep(.80-ro*.3,.98,dot(R,normalize(vec3(-.7,.25,.45))))*.55);c+=uChord*(.30*exp(-pow(R.y*3.2+.35,2.)*mix(3.,.8,ro)));c+=vec3(.6,.7,.95)*smoothstep(.60,.82,vol(R*.8+.2))*.16*(1.-ro);return c;}
  void main(){
  #ifdef CASTER
    if(seam(vW)>uCutS)discard;gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.);
  #else
    float cut=uCutS-seam(vW);if(cut<0.)discard;
    vec3 V=normalize(uCamPos-vW),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 Nl=N;
    vec2 id;vec4 pl=plates(vT*(vM<.5?vec2(.75,.36):vM<1.5?vec2(.62,.50):vec2(1.2)),id);float h=h21(id*7.),h2=h21(id*13.+5.);
    vec3 blue=vec3(.018,.085,.33),deep=vec3(.010,.022,.075),rust=vec3(.46,.130,.030),white=vec3(.62,.63,.64),steel=vec3(.20,.215,.24),dark=vec3(.030,.033,.040);
    vec3 al;float me,ro;vec3 em=vec3(0.);float up=vL.y;
    if(vM<.5){float low=smoothstep(-.015,-.03,up);float aft=smoothstep(-.70,-.76,vL.z);al=mix(blue,mix(rust,white,aft),low);float nose=smoothstep(2.02,2.06,vL.z);al=mix(al,dark*1.4,nose);me=.55;ro=.26;
      float st=smoothstep(.010,.006,abs(up-.012-.0*vL.z))*step(vL.z,1.75)*step(-1.35,vL.z);al=mix(al,white,st*.9);}
    else if(vM<1.5){bool un=vT.y>4.5;al=un?mix(steel*.7,white*.55,h*.4):blue;float led=smoothstep(.0,.0,0.);me=.55;ro=.28;al=mix(al,rust,smoothstep(1.02,1.05,abs(vL.x))*smoothstep(1.16,1.13,abs(vL.x))*(un?0.:1.));}
    else if(vM<2.5){al=mix(dark*1.6,steel,step(.5,h)*.6);me=.9;ro=.34;}
    else if(vM<3.5){al=vec3(.006,.010,.016);me=0.;ro=.05;}
    else if(vM<4.5){al=vec3(0.);me=0.;ro=1.;vec2 q=vL.xy;float r=length(q);float an=atan(q.y,q.x);float sw=.75+.25*sin(an*6.+r*40.-uT*22.);em=mix(vec3(.25,.65,1.),uChord,.25)*(2.2+3.2*uKick)*sw*uThrust+vec3(1.)*smoothstep(.16,.0,r)*2.;}
    else {float y=vT.y/4.;al=mix(blue*1.15,deep,smoothstep(.35,.95,y/1.35+.10*vF));if(vT.x>1.)al=mix(steel*.55,white*.4,.35);me=.6;ro=.24;}
    // finish: each plate a shade and an angle of its own, worn at the edges, streaked aft
    float solidM=step(vM,2.5)+step(4.5,vM);float gr=vM<2.5?1.:.35;
    vec3 t1=normalize(cross(N,vec3(.13,.2,1.))),t2=cross(N,t1);N=normalize(N+(t1*(h-.5)+t2*(h2-.5))*.055*gr*step(vM,1.5));
    al*=1.+(h-.5)*.34*gr;ro=clamp(ro+(h2-.5)*.20*gr+.10*n2(vT*vec2(9.,2.3)),.06,1.);
    float grime=n2(vec2(vT.x*7.,vT.y*.9))*.6+n2(vT*3.1)*.4;al*=1.-.30*smoothstep(.45,.9,grime)*solidM;ro+=.16*smoothstep(.5,.9,grime)*solidM;
    if(vM<2.5){al*=1.-.72*pl.x;me*=1.-pl.x;ro=mix(ro,.9,pl.x);vec2 rv=fract(vT*9.)-.5;float fw=fwidth(vT.x*9.);al*=1.-.35*smoothstep(.17,.10,length(rv))*smoothstep(.6,.15,fw)*pl.y*(1.-pl.x);al=mix(al,steel*1.3,.16*pl.y*(1.-pl.x)*step(.55,h2));}
    // light
    float nv=max(dot(N,V),.02),sh=shadow(vW,Nl);vec3 F0=mix(vec3(.04),al,me);vec3 df=al*(1.-me*.75);vec3 c=vec3(0.);
    float ao=1.;if(vM<.5)ao=mix(.55,1.,smoothstep(.0,.10,abs(abs(vL.x)-.19)+smoothstep(.75,.95,vL.z)+smoothstep(-.8,-1.0,vL.z)));if(vM>4.5)ao=mix(.5,1.,smoothstep(0.,.5,vT.y));
    {float nl=sat(dot(N,uSun));vec3 H=normalize(V+uSun);float D=ggx(sat(dot(N,H)),max(ro*ro,.02));vec3 F=F0+(1.-F0)*pow(1.-sat(dot(V,H)),5.);c+=uSunC*nl*sh*(df+F*min(D,14.)*.32/(.25+.75*(nl+nv)));}
    vec3 hemi=mix(uHor*.5,uZen*1.1+uHor*.3,N.y*.5+.5);c+=df*hemi*ao*1.6;c+=df*uGlow*(.10+.30*sat(dot(N,normalize(V+vec3(.3,.8,0.)))))*ao;
    vec3 R=reflect(-V,N);vec3 Fe=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);c+=room(R,ro)*Fe*ao*(1.-.5*ro)*mix(1.6,1.,step(3.,vM));
    if(vM<1.5||vM>4.5){float cc=.04+.96*pow(1.-nv,5.);c+=room(R,.04)*cc*.55*ao;} // clear coat
    if(vM>2.5&&vM<3.5){float fr=smoothstep(.030,.012,abs(fract(vT.y*.43+.5)-.5))+smoothstep(.03,.012,abs(vT.x/5.-.5));c=mix(c,vec3(.05),sat(fr)*.8);c+=vec3(1.,.62,.28)*.10*sat(dot(N,V))*(.7+.5*uMid);}
    // engine light spilling forward on the metal, running lights, hot blade edges
    float rz=vL.z+1.42;c+=(df+F0*.5)*mix(vec3(.3,.65,1.),uChord,.3)*uThrust*(1.6+2.*uKick)*exp(-max(rz,0.)*3.2)*sat(.35-Nl.z*.0+dot(N,normalize((vW-uMC)*-1.+V*.0))*.5+.3);
    if(vM<.5){float win=step(.86,h2)*step(abs(up-.055),.020)*step(vL.z,.55)*step(-.95,vL.z);vec2 w=fract(vec2(vL.z*34.,0.));em+=vec3(1.,.74,.42)*win*smoothstep(.12,.22,w.x)*smoothstep(.88,.78,w.x)*smoothstep(.012,.006,abs(up-.052))*2.2;}
    if(vM>4.5){float e=smoothstep(.93,1.,vT.y/4.);float run=exp(-pow(fract(uBeat*.5)*1.7-vF-.2,2.)*22.);em+=mix(vec3(.35,.8,1.),uChord,.45)*(run*(.10+smoothstep(.12,.0,abs(vT.x-1.)))*1.5)*(1.-.4*vT.y/5.);}
    if(vM>.5&&vM<1.5){float ln=smoothstep(.012,.004,abs(abs(vL.x)-1.09));em+=vec3(1.,.55,.18)*ln*(.25+1.2*uPulse);}
    c+=em*(.35+.65*uGlow);
    if(cut<.075)c+=uHot*pow(1.-cut/.075,2.)*4.;
    gl_FragColor=vec4(c,1.);
  #endif
  }`;
  const o = new THREE.Group(), m = new THREE.Mesh(g, mk(vs, fs, {}, { side: THREE.DoubleSide })); m.frustumCulled = false; o.add(m); const cast = mk(vs, fs, { CASTER: 1 }, { side: THREE.DoubleSide });
  const pl = [], pi = []; for (const [x, y, z, r, l] of [[0, 0, -1.50, .36, 1], [.40, -.055, -.82, .055, .34], [-.40, -.055, -.82, .055, .34]]) { const c = new THREE.CylinderGeometry(r, r * .10, 1, 28, 20, true).toNonIndexed(), p = c.attributes.position; for (let i = 0; i < p.count; i++) { pl.push(p.getX(i), p.getZ(i), p.getY(i) - .5); pi.push(x, y, z, l); } }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(pl, 3)); pg.setAttribute('aO', new THREE.Float32BufferAttribute(pi, 4));
  const plume = new THREE.Mesh(pg, mk(COMMON + `attribute vec4 aO;uniform float uThrust;varying float vZ;varying vec3 vN,vW;void main(){vZ=-position.z;vec3 p=position;p.z*=(2.6+2.2*uKick)*uThrust*aO.w;p+=aO.xyz;vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*vec3(position.xy,.1));gl_Position=projectionMatrix*viewMatrix*w;}`,
    LIT + `uniform float uThrust;varying float vZ;varying vec3 vN,vW;void main(){if(seam(vW)>uCutS)discard;float nv=abs(dot(normalize(vN),normalize(uCamPos-vW)));float z=sat(1.-vZ);float d=.90+.10*sin(vZ*30.-uT*40.);float a=pow(nv,2.2)*pow(z,2.4);gl_FragColor=vec4((mix(vec3(.18,.5,1.),uChord,.30)*a*(1.0+1.2*uKick)*d+vec3(.9,.96,1.)*pow(nv,8.)*pow(z,6.)*1.5)*uThrust,1.);}`, {}, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  plume.frustumCulled = false; o.add(plume); o.userData = { ...own, castShadow: shadowRig(U, own, o, [[m, m.material, cast]], 2.75, mobile), geo: g }; return o;
}

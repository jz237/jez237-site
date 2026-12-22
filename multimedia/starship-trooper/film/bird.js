// Halcyon: the bluebird. Proportions follow a living Eastern bluebird (18 cm long, 30 cm across the wings).
// Every flight feather, covert and body feather is its own piece of geometry, lit and shadowed by the scene's sun.
import * as THREE from '../vendor/three.module.min.js';
import { COMMON, SKY } from './glsl.js?v=4cd2b138';

const V3 = THREE.Vector3, { sin, cos, PI, max, min, pow, abs, hypot } = Math;
const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sst = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// ---- body surface: z along the spine, a around it (0 = back, PI = belly)
const Z = [.545, .525, .49, .445, .39, .33, .27, .19, .09, -.03, -.15, -.27, -.36, -.43];
const PR = { rx: [.010, .038, .072, .099, .113, .116, .126, .154, .178, .176, .146, .100, .066, .030], rt: [.010, .036, .076, .104, .113, .106, .100, .104, .110, .108, .092, .066, .044, .020], rb: [.010, .034, .064, .092, .112, .127, .143, .164, .180, .176, .142, .090, .052, .022], cy: [.030, .032, .040, .050, .054, .046, .030, .012, .000, -.002, .000, .008, .014, .018] };
function prof(k, z) { const y = PR[k]; if (z >= Z[0]) return y[0]; if (z <= Z[Z.length - 1]) return y[y.length - 1]; let i = 0; while (Z[i + 1] > z) i++; const f = (Z[i] - z) / (Z[i] - Z[i + 1]), g = j => y[max(0, min(y.length - 1, j))], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }
function surf(z, a) { const c = cos(a), s = sin(a), r = c > 0 ? prof('rt', z) : prof('rb', z); return new V3(prof('rx', z) * s, prof('cy', z) + r * c, z); }
function frame(z, a) { const p = surf(z, a), dz = surf(z - .006, a).sub(surf(z + .006, a)).normalize(), da = surf(z, a + .02).sub(surf(z, a - .02)).normalize(), n = new V3().crossVectors(da, dz).normalize(); if (n.dot(new V3(sin(a), cos(a), 0)) < 0) n.negate(); return { p, d: dz, n }; }
const BLUE = [.042, .122, .32], RUST = [.33, .122, .050], WHITE = [.66, .63, .58];
function coat(z, a, j = 0) { // plumage pattern
  const up = cos(a) + j * .16, m = (p, q, x) => p.map((v, i) => v + (q[i] - v) * x);
  const thr = .12 - .60 * sst(.15, .37, z), split = sst(thr + .05, thr - .05, up) * sst(.505, .475, z);
  let c = m(BLUE, RUST, split); const belly = sst(.06, -.12, z + j * .05) * sst(-.42, -.80, up) + sst(-.10, -.24, z + j * .04) * sst(.02, -.30, up); c = m(c, WHITE, min(1, belly));
  const lore = sst(.075, .02, hypot(z - .485, (abs(sin(a)) - .85) * .10)); return m(c, [.012, .018, .035], lore * .75);
}

export const LIT = COMMON + SKY + /* glsl */`
uniform sampler2D uShT;uniform mat4 uShM;uniform float uGlow,uShOn,uDiss;uniform vec3 uHot;
// where feathers give way to metal: a plane sweeping along the body
uniform vec3 uMC,uMF;uniform float uCutB,uCutS;float seam(vec3 w){return dot(w-uMC,uMF);}
float shadow(vec3 w,vec3 N){
  if(uShOn<=0.)return 1.;vec4 q=uShM*vec4(w+N*.012*uShOn,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;
  float a=h21(gl_FragCoord.xy)*TAU,o=0.;for(float i=0.;i<8.;i++){float r=sqrt((i+.5)/8.)*.0085;vec2 k=vec2(cos(a),sin(a))*r;a+=2.39996;o+=step(s.z-.0055,textureLod(uShT,s.xy+k,0.).r);}return o/8.;
}
vec3 shade(vec3 al,vec3 N,vec3 V,vec3 w,float thin,float ao,float gloss){
  float sh=shadow(w,N),nl=dot(N,uSun),wr=sat((nl+.22)/1.22);
  vec3 c=al*uSunC*(wr*wr*sh*1.12+thin*sat(-nl)*.42*(.25+.75*sh));
  vec3 hemi=mix(uHor*.46,uZen*1.15+uHor*.26,N.y*.5+.5);c+=al*hemi*ao*1.75;
  c+=al*uGlow*vec3(.94,.98,1.04)*(.30+.95*pow(sat(dot(N,normalize(V+vec3(.25,.75,0.)))),1.5))*ao;
  vec3 H=normalize(V+uSun);c+=uSunC*pow(sat(dot(N,H)),mix(9.,60.,gloss))*mix(.022,.5,gloss)*sh*sat(nl*4.);
  float fr=pow(1.-sat(dot(N,V)),4.);c+=skyLite(reflect(-V,N))*fr*mix(.10,.55,gloss)*ao;return c;
}
vec3 born(vec3 c,vec3 w,inout float a,float s){ // the bird condenses out of light
  float cut=seam(w)-uCutB;if(cut<0.)discard;if(cut<.09)c+=uHot*pow(1.-cut/.09,2.)*3.2;
  if(uDiss<=0.)return c;float n=vol(w*.9+s*.3)*.6+s*.4;float k=uDiss*1.15;a*=smoothstep(k-.10,k-.02,n);return mix(c,uHot*(1.6+2.*uKick),sat(smoothstep(k+.20,k,n)+uDiss*.8));}
`;

const BONE = /* glsl */`
uniform float uFlap,uAmpl,uSpread,uPerch;uniform vec3 uHead;
mat3 rx3(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}mat3 ry3(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 rz3(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void neck(inout vec3 p,inout vec3 n){float w=smoothstep(.20,.36,p.z);if(w<=0.)return;vec3 c=vec3(0.,.035,.27);mat3 M=ry3(uHead.y*w)*rx3(uHead.x*w)*rz3(uHead.z*w);p=M*(p-c)+c;n=M*n;}
float folded(){return sat(.92*uAmpl*pow(max(0.,cos(uFlap-.25)),1.3)+(1.-uSpread));}
void bone(float v,out vec3 p,out vec3 d,out vec3 d3){
  float A=uAmpl,F=folded();float e1=A*1.02*sin(uFlap)+.13,e2=A*1.10*sin(uFlap-.42)+.03,e3=A*1.18*sin(uFlap-.85)-.04;
  vec3 d1=normalize(vec3(cos(e1),sin(e1),-.22-.75*F)),d2=normalize(vec3(cos(e2),sin(e2),.24+.42*F));d3=normalize(vec3(cos(e3),sin(e3),-.26-1.7*F));
  vec3 P0=vec3(.095,.058,.205),P1=P0+d1*.20,P2=P1+d2*.29;
  if(v<.3){p=mix(P0,P1,v/.3);d=mix(d1,d2,v/.6);}else if(v<.7){p=mix(P1,P2,(v-.3)/.4);d=mix(mix(d1,d2,.5),d2,sat((v-.3)*4.));d=mix(d,d3,sat((v-.62)*4.)*.4);}else{p=P2+d3*.17*(v-.7)/.3;d=mix(d2,d3,sat(.4+(v-.7)*3.));}
  d=normalize(d);
  if(uPerch>0.){vec3 a=vec3(.132,.074,.225),b=vec3(.202,.062,.050),c=vec3(.190,.032,.232),e=vec3(.210,.004,.090);vec3 q=v<.3?mix(a,b,v/.3):v<.7?mix(b,c,(v-.3)/.4):mix(c,e,(v-.7)/.3);p=mix(p,q,uPerch);}
}
attribute vec4 aF;attribute vec4 aG;
void feather(vec2 q,out vec3 p,out vec3 nn,out vec3 w,out vec3 dir){
  float kd=aF.z,x=aG.z,y=q.y,F=folded();
  if(kd>4.5&&kd<5.5){
    float a=aF.y*mix(.10+.26*uSpread*(1.-.6*uAmpl)+.05*F,.055,uPerch);dir=normalize(vec3(sin(a),-.045+.05*sin(uFlap-1.2)*uAmpl,-cos(a)));nn=normalize(vec3(-aF.y*.16,1.,0.));w=normalize(cross(nn,dir));
    p=vec3(aF.y*.022,.028,-.37)+dir*y*aG.x+w*q.x*aG.y*.5+nn*(.010*(1.-abs(aF.y))+.006*(1.-q.x*q.x)+.03*sin(uFlap-2.0)*uAmpl*y*y);return;
  }
  vec3 d,d3;bone(aF.y,p,d,d3);float load=-cos(uFlap-.6)*uAmpl;
  vec3 back=normalize(vec3(.06,.10+.16*load,-1.));vec3 o3=normalize(d3-back*dot(d3,back)),o=normalize(d-back*dot(d,back));
  float th;if(kd<.5)th=mix(.20,1.32,pow(x,.9))*(1.-.60*F);else if(kd<1.5)th=mix(-.10,.22,x)*(1.-.5*F);else th=smoothstep(.58,1.02,aF.y)*1.12*(1.-.60*F);
  vec3 ot=normalize(mix(o,o3,smoothstep(.55,.75,aF.y)));dir=normalize(back*cos(th)+ot*sin(th));nn=normalize(cross(ot,back));
  float tw=(kd<.5?.34*F+.10*max(0.,-load):.05);w=normalize(cross(nn,dir));vec3 n2_=normalize(nn*cos(tw)+w*sin(tw));w=normalize(cross(n2_,dir));nn=n2_;
  if(uPerch>0.){float K=uPerch;vec3 fd=normalize(vec3(-.300,.045-.025*x*step(kd,.5),-1.)),fn=normalize(vec3(1.,.42,-.12));dir=normalize(mix(dir,fd,K));nn=normalize(mix(nn,fn,K));w=normalize(cross(nn,dir));nn=normalize(cross(dir,w));
    float yo=kd<.5?mix(-.036,-.050,x):kd<1.5?mix(.046,-.030,x):mix(.040,-.034,aF.y);p.y+=K*yo;p.x-=K*max(0.,yo)*.45;p.z+=K*(kd<.5?-.02*(1.-x):kd<1.5?mix(-.03,-.10,smoothstep(.2,1.,x)):0.);load*=1.-K;}
  float under=step(5.5,kd);float lay=kd<.5?0.:kd<1.5?.004:kd<5.5?.007+.0055*(kd-1.):-.011-.006*(kd-6.);
  float bend=(kd<.5?.16+.10*x:.07)*(.35+1.15*load);
  p+=nn*(lay+(under>.5?0.:.0075*(1.-x)*(kd<1.5?1.4:.4)))+dir*(y-.10)*aG.x+w*q.x*aG.y*.5;
  p+=nn*(y*y*aG.x*bend+(.10-.16*step(kd,1.5)*0.)*aG.y*(1.-q.x*q.x)*(under>.5?-1.:1.)-.030*y*y*aG.x*(1.-step(kd,.5)));
  p+=nn*.006*(1.-uPerch)*sin(uT*23.+aF.w*40.+y*4.)*y*y*step(kd,1.5);
  if(aF.x<0.){p.x=-p.x;nn.x=-nn.x;dir.x=-dir.x;w.x=-w.x;}
}`;

// ---- the sun's shadow of a model on itself
export function shadowRig(U, own, o, pair, radius, mobile) {
  const n = mobile ? 512 : 1024, rt = new THREE.WebGLRenderTarget(n, n, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); own.uShT.value = rt.texture;
  const sc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 4), white = new THREE.Color(1, 1, 1), keep = new THREE.Color(); for (const [m] of pair) m.userData.lit = true;
  return (gl, scene) => { const s = o.scale.x, r = radius * s, u = U.uSun.value, v = abs(u.y) > .95; sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.near = 0; sc.far = 2.7 * r; sc.updateProjectionMatrix(); sc.position.copy(o.position).addScaledVector(u, 1.35 * r); sc.up.set(v ? 1 : 0, v ? 0 : 1, 0); sc.lookAt(o.position); sc.updateMatrixWorld(); own.uShM.value.multiplyMatrices(sc.projectionMatrix, sc.matrixWorldInverse); own.uShOn.value = s;
    for (const [m, , c] of pair) { m.material = c; m.layers.enable(1); } sc.layers.set(1); gl.getClearColor(keep); gl.setClearColor(white, 1); gl.setRenderTarget(rt); gl.clear(); gl.render(scene, sc); gl.setClearColor(keep, 1); for (const [m, a] of pair) { m.material = a; m.layers.disable(1); } };
}

export function makeBird(U, mobile) {
  const f = v => ({ value: v }), own = { uFlap: f(0), uAmpl: f(.7), uSpread: f(1), uPerch: f(0), uHead: f(new V3()), uGlow: f(1), uDiss: f(0), uHot: f(new THREE.Color(.30, .75, 1.6)), uShT: f(null), uShM: f(new THREE.Matrix4()), uShOn: f(1) };
  const mk = (vs, fs, defs = {}, o = {}) => { const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: { ...own }, defines: defs, side: THREE.DoubleSide, ...o }); for (const k in U) if (!m.uniforms[k]) m.uniforms[k] = U[k]; return m; };
  const DEPTHF = `gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.);`;
  const o = new THREE.Group(), pair = [], add = (g, vs, fs, opt, cast = true) => { const m = new THREE.Mesh(g, mk(vs, fs, {}, opt)); m.frustumCulled = false; if (!cast) { o.add(m); return m; } const sm = mk(vs, fs, { CASTER: 1 }); pair.push([m, m.material, sm]); o.add(m); return m; };

  // ---- flight feathers and wing coverts
  { const F = [], G = [], r = rng(7);
    for (const s of [-1, 1]) {
      const row = (n, a, b, id, len, wid) => { for (let i = 0; i < n; i++) { const x = n > 1 ? i / (n - 1) : 0; F.push(s, a + (b - a) * x, id, r()); G.push(len(x) * (.975 + .05 * r()), wid(x), x, 0); } };
      row(10, .72, 1.0, 0, x => .50 + .235 * sin(pow(x, .9) * 2.35 + .12), x => .112 - .034 * x);
      row(12, .04, .70, 1, x => .30 + .135 * sst(0, .28, x) + .035 * x, x => .118);
      row(20, .06, 1.0, 2, x => .205 + .04 * sin(x * 3.1) - .03 * x, x => .078 - .012 * x);
      row(22, .04, .98, 3, x => .135 + .025 * sin(x * 3.1), () => .066);
      row(26, .03, .97, 4, x => .088 + .012 * sin(x * 3.1), () => .054);
      row(28, .02, .96, 4.6, x => .058 + .008 * sin(x * 3.1), () => .044);
      row(18, .05, .98, 6, x => .20 + .03 * sin(x * 3.1), () => .080);
      row(22, .03, .97, 7, x => .12 + .02 * sin(x * 3.1), () => .062);
    }
    for (let i = 0; i < 12; i++) { const x = i / 11 * 2 - 1; F.push(0, x, 5, r()); G.push(.565 + .030 * abs(x) - .05 * pow(abs(x), 6), .086, abs(x), 0); }
    const b = new THREE.PlaneGeometry(2, 1, 4, 12); b.translate(0, .5, 0); const g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('aF', new THREE.InstancedBufferAttribute(new Float32Array(F), 4)); g.setAttribute('aG', new THREE.InstancedBufferAttribute(new Float32Array(G), 4)); g.instanceCount = F.length / 4;
    add(g, COMMON + BONE + /* glsl */`varying vec2 vQ;varying vec3 vN,vW,vD,vS;varying vec4 vK;varying float vLen;
    void main(){vec3 p,n,w,d;feather(position.xy,p,n,w,d);vQ=position.xy;vK=vec4(aF.z,aF.y,aF.w,aG.z);vLen=aG.x;mat3 M=mat3(modelMatrix);float s=length(M[0]);vN=M*n/s;vS=M*w/s;vD=M*d/s;vec4 W=modelMatrix*vec4(p,1.);vW=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`,
    LIT + /* glsl */`varying vec2 vQ;varying vec3 vN,vW,vD,vS;varying vec4 vK;varying float vLen;
    void main(){
      float kd=vK.x,y=vQ.y,x=vQ.x,sd=vK.z,id=vK.w;bool fl=kd<1.5,tail=kd>4.5&&kd<5.5,und=kd>5.5;
      float rx=kd<.5?mix(-.22,-.60,id):fl?-.24:tail?-.18*0.:0.;
      float wd=(.34+.66*smoothstep(0.,.20,y))*(kd<.5?mix(1.,.72,y*id):1.);float ty=fl||tail?.90:.70;float tp=y>ty?sqrt(max(0.,1.-pow((y-ty)/(1.-ty),fl?2.4:2.))):1.;
      float ax=abs(x)/max(wd*tp,.001);float br=(y*vLen*(fl||tail?150.:210.)+abs(x-rx)*5.5);
      float sp=n2(vec2(y*(fl?15.:9.)+sd*61.-abs(x-rx)*1.6,sd*97.+step(rx,x)*9.));ax+=(fl||tail?.13:.10)*smoothstep(.86,.98,sp)*smoothstep(.25,1.,abs(x-rx));
      ax+=(fl||tail?.03:.16)*(n2(vec2(br*1.3,sd*31.))-.35)*(fl||tail?1.:smoothstep(.5,1.,y));
      float fw=max(fwidth(ax),.02);float a=smoothstep(1.+fw*.6,1.-fw*.9,ax);
      #ifdef CASTER
      if(a<.5||uDiss>.5||seam(vW)<uCutB)discard;${DEPTHF}
      #else
      if(a<.02)discard;
      vec3 V=normalize(uCamPos-vW),N0=normalize(vN);float top=dot(N0,V)>0.?1.:0.;vec3 S=normalize(vS),D=normalize(vD);
      float det=smoothstep(.9,.15,fwidth(br));float bw=sin(br*TAU);vec3 N=normalize(N0+S*(x-rx)*.30*(top>.5?1.:1.)+D*bw*.13*det);if(top<.5)N=-N;
      float lead=smoothstep(rx+.10,rx-.06,x);
      vec3 blue=vec3(.038,.118,.315)*(.82+.32*sd),dusk=vec3(.030,.031,.042)*(.8+.5*sd),grey=vec3(.17,.17,.185);
      vec3 al;
      if(kd<.5){al=mix(dusk,blue*.95,(.20+.80*lead)*smoothstep(.99,.50,y+id*.10));al=mix(al,dusk*.8,smoothstep(.70,.98,y));}
      else if(fl){al=mix(dusk*1.2,blue,.38+.62*lead);al=mix(al,dusk,smoothstep(.93,1.,y)*.5);if(id<.2)al=mix(al,dusk*1.5,.35*(1.-lead));}
      else if(tail){al=mix(blue*.9,dusk,.30*(1.-lead)*smoothstep(.2,.8,abs(vK.y)));al=mix(al,dusk,smoothstep(.93,1.,y)*.6);}
      else {al=blue*(.92+.035*kd);al=mix(al,dusk*1.6,.55*smoothstep(.55,.0,y));al=mix(al,blue*1.15+.006,smoothstep(.72,.98,y)*.4);}
      if(top<.5||und){vec3 u=fl||tail?mix(grey,vec3(.32,.31,.32),smoothstep(-.1,.7,x))*(1.-.35*smoothstep(.75,1.,y)):vec3(.42,.36,.31);if(und)u=mix(vec3(.50,.43,.37),vec3(.46,.20,.09),smoothstep(.22,.0,vK.y))*(.85+.3*sd);al=u;}
      float rach=smoothstep(.055+fwidth(x),.015,abs(x-rx))*(fl||tail?1.:.35)*(1.-.5*y);al=mix(al,top>.5?vec3(.030,.026,.028):vec3(.55,.52,.48),rach*.75);
      al*=1.-.16*det*(.5+.5*bw)-.08*n2(vec2(br*.35,sd*50.));
      float ao=mix(.45,1.,smoothstep(.0,.34,y));if(!fl&&!tail)ao=mix(.62,1.,smoothstep(.1,.6,y));ao*=mix(.62,1.,smoothstep(.0,.18,vK.y+(tail?1.:0.)));
      float thin=fl||tail?mix(.95,.55,smoothstep(.4,.0,y)):.25;
      vec3 c=shade(al,N,V,vW,thin,ao,.06);c=born(c,vW,a,sd);gl_FragColor=vec4(c,a);
      #endif
    }`, { alphaToCoverage: true });
  }

  // ---- body: skin underneath, then about two thousand overlapping contour feathers
  { const nz = 54, na = 44, P = [], N = [], C = [], ix = []; for (let i = 0; i <= nz; i++) { const u = i / nz, z = Z[0] + (Z[Z.length - 1] - Z[0]) * (u < .3 ? u * .72 : .216 + (u - .3) * 1.12); for (let j = 0; j <= na; j++) { const a = j / na * PI * 2, q = frame(z, a); P.push(q.p.x * .985, q.p.y, q.p.z); N.push(q.n.x, q.n.y, q.n.z); C.push(...coat(z, a)); if (i < nz && j < na) { const k = i * (na + 1) + j; ix.push(k, k + 1, k + na + 1, k + 1, k + na + 2, k + na + 1); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(ix);
    const HV = COMMON + BONE.split('attribute vec4 aF')[0];
    add(g, HV + `attribute vec3 aC;varying vec3 vN,vW,vC;void main(){vec3 p=position,n=normal;neck(p,n);vC=aC;mat3 M=mat3(modelMatrix);vN=M*n/length(M[0]);vec4 W=modelMatrix*vec4(p,1.);vW=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`,
      LIT + `varying vec3 vN,vW,vC;void main(){\n#ifdef CASTER\nif(uDiss>.5)discard;${DEPTHF}\n#else\nvec3 V=normalize(uCamPos-vW),N=normalize(vN);float a=1.;vec3 c=shade(vC*.7,N,V,vW,.0,.8,.0);c=born(c,vW,a,.5);if(a<.5)discard;gl_FragColor=vec4(c,1.);\n#endif\n}`);
    const r = rng(23), O = [], Nn = [], Dd = [], Cc = []; let z = .524;
    while (z > -.42) { const L = .022 + .040 * sst(.46, .08, z) - .006 * sst(-.2, -.42, z), W = L * .62, cr = PI * (prof('rx', z) + (prof('rt', z) + prof('rb', z)) / 2), n = max(6, Math.round(cr / (W * (mobile ? .80 : .54)))), off = r();
      for (let j = 0; j < n; j++) { const a = (j + off + (r() - .5) * .5) / n * PI * 2, zz = z + (r() - .5) * L * .4, q = frame(zz, a); const side = abs(sin(a)); { const ey = surf(.424, 1.40), dy = q.p.y - ey.y, dz2 = zz - L * .45 - .424; if (side > .7 && hypot(dy, dz2) < .0225) continue; } const jit = (r() - .5); const c = coat(zz - L * .5, a, jit * 1.5), br = .88 + .24 * r();
        q.d.addScaledVector(new V3(0, -1, 0).cross(q.n), (r() - .5) * .22).normalize(); O.push(q.p.x, q.p.y, q.p.z, L * (.85 + .3 * r())); Nn.push(q.n.x, q.n.y, q.n.z, r()); Dd.push(q.d.x, q.d.y, q.d.z, W); Cc.push(c[0] * br, c[1] * br, c[2] * br); }
      z -= L * (mobile ? .44 : .30); }
    const b = new THREE.PlaneGeometry(2, 1, 2, 4); b.translate(0, .5, 0); const h = new THREE.InstancedBufferGeometry(); h.index = b.index; h.setAttribute('position', b.attributes.position); const I = (n, a, k) => h.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(a), k)); I('aO', O, 4); I('aNn', Nn, 4); I('aDd', Dd, 4); I('aCc', Cc, 3); h.instanceCount = O.length / 4; o.userData.contour = h.instanceCount; o.userData.points = Array.from({ length: h.instanceCount }, (_, i) => ({ p: O.slice(i * 4, i * 4 + 3), n: Nn.slice(i * 4, i * 4 + 3), d: Dd.slice(i * 4, i * 4 + 3), c: Cc.slice(i * 3, i * 3 + 3), l: O[i * 4 + 3] * 1.6 }));
    add(h, HV + /* glsl */`attribute vec4 aO,aNn,aDd;attribute vec3 aCc;varying vec2 vQ;varying vec3 vN,vW,vC;varying float vSd;
    void main(){vec2 q=position.xy;vec3 n=aNn.xyz,d=aDd.xyz,w=normalize(cross(n,d));float ruf=.5+.5*sin(uT*17.+aNn.w*50.+aO.z*20.);
      vec3 p=aO.xyz+d*q.y*aO.w+w*q.x*aDd.w*.5+n*(.0010+aO.w*(.105*q.y-.085*q.y*q.y*q.y+.022*ruf*q.y)-aDd.w*.14*q.x*q.x);vec3 nn=normalize(n+w*q.x*.20-d*(.04-.10*q.y));neck(p,nn);
      vQ=q;vC=aCc;vSd=aNn.w;mat3 M=mat3(modelMatrix);vN=M*nn/length(M[0]);vec4 W=modelMatrix*vec4(p,1.);vW=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`,
    LIT + /* glsl */`varying vec2 vQ;varying vec3 vN,vW,vC;varying float vSd;void main(){
      float y=vQ.y,x=vQ.x;float tp=y>.40?sqrt(max(0.,1.-pow((y-.40)/.60,2.))):1.;float st=n2(vec2(x*7.+vSd*90.+x*y*4.,y*1.6+vSd*31.));float st2=n2(vec2(x*17.+vSd*50.+x*y*9.,y*2.4+vSd*77.));
      float ax=abs(x)/max(tp*(.55+.45*smoothstep(0.,.3,y)),.001)+((st-.35)*.50+(st2-.5)*.34)*smoothstep(.30,1.,y);float fw=max(fwidth(ax),.12);float a=smoothstep(1.+fw*.5,1.-fw*1.6,ax);
      if(a<.02)discard;vec3 V=normalize(uCamPos-vW),N=normalize(vN);if(dot(N,V)<0.)N=normalize(N-2.*dot(N,V)*V*.6);
      vec3 al=vC*(.78+.24*st+.24*st2);al=mix(al*.74,al,smoothstep(.10,.60,y));al=mix(al,al*1.12+.004,smoothstep(.72,1.,y)*.6);
      vec3 c=shade(al,N,V,vW,.12,mix(.80,1.,smoothstep(.05,.60,y)),.0);c=born(c,vW,a,vSd);gl_FragColor=vec4(c,a);
    }`, { alphaToCoverage: true }, false);

    // ---- bill, eyes and tucked feet
    const pos = [], nor = [], pt = [], push = (g, id) => { g = g.index ? g.toNonIndexed() : g; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) pt.push(id); };
    const bill = up => { const L = new THREE.LatheGeometry([[0, 0], [.024, .0], [.0225, .02], [.018, .045], [.012, .075], [.005, .100], [0, .108]].map(p => new THREE.Vector2(...p)), 18); L.rotateX(PI / 2); L.scale(.86, up ? .78 : .58, up ? 1 : .94); const a = L.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i); const z = a.getZ(i); if (up ? y < 0 : y > 0) y *= .12; a.setXYZ(i, a.getX(i), y + (up ? .0022 : -.0022) - 1.25 * z * z * (up ? 1.0 : .9), z); } L.translate(0, .031, .512); L.computeVertexNormals(); return L; };
    push(bill(true), 1); push(bill(false), 1);
    for (const s of [-1, 1]) { const q = frame(.424, s * 1.40), e = new THREE.SphereGeometry(.0195, 22, 16); e.translate(q.p.x - q.n.x * .0085, q.p.y - q.n.y * .0085, q.p.z - q.n.z * .0085); push(e, 2); const ring = new THREE.TorusGeometry(.0178, .0016, 8, 32); ring.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), q.n)); ring.translate(q.p.x + q.n.x * .0015, q.p.y + q.n.y * .0015, q.p.z + q.n.z * .0015); push(ring, 3);
      for (let k = 0; k < 3; k++) { const c = new THREE.CapsuleGeometry(.0052, .055, 3, 8); c.rotateX(PI / 2 - .12); c.translate(s * (.034 + .010 * k), -.090 + .003 * k, -.215 - .012 * (k & 1)); push(c, 4); } }
    const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); e.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); e.setAttribute('aPt', new THREE.Float32BufferAttribute(pt, 1));
    add(e, HV + `attribute float aPt;varying vec3 vN,vW;varying float vPt;void main(){vec3 p=position,n=normal;neck(p,n);vPt=aPt;mat3 M=mat3(modelMatrix);vN=M*n/length(M[0]);vec4 W=modelMatrix*vec4(p,1.);vW=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`,
      LIT + `varying vec3 vN,vW;varying float vPt;void main(){\n#ifdef CASTER\nif(uDiss>.5)discard;${DEPTHF}\n#else\nvec3 V=normalize(uCamPos-vW),N=normalize(vN);float a=1.;bool eye=vPt>1.5&&vPt<2.5;vec3 al=eye?vec3(.010,.006,.004):vPt<1.5?vec3(.020,.019,.021):vPt<3.5?vec3(.16,.16,.18):vec3(.035,.028,.026);vec3 c=shade(al,N,V,vW,0.,.9,eye?1.:vPt<1.5?.35:.12);
      if(eye){vec3 R=reflect(-V,N);c+=skyLite(R)*.16*(.3+.7*smoothstep(-.1,.4,R.y));c+=vec3(1.)*smoothstep(.955,.985,dot(R,normalize(vec3(.25*sign(vN.x),.86,.42))))*(.55+.5*max(uZen.b,uHor.r))*sat(.35+uGlow);}
      c=born(c,vW,a,.5);if(a<.5)discard;gl_FragColor=vec4(c,1.);\n#endif\n}`);
  }

  const cast = shadowRig(U, own, o, pair, 1.5, mobile);
  o.userData = { ...o.userData, ...own, castShadow: cast, materials: pair };
  return o;
}

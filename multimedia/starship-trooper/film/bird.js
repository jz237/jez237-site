// Halcyon: the bluebird. Proportions follow a living Eastern bluebird (18 cm long, 30 cm across the wings).
// Every flight feather, covert and body feather is its own piece of geometry, lit and shadowed by the scene's sun.
import * as THREE from '../vendor/three.module.min.js';
import { COMMON, SKY } from './glsl.js?v=232e78d4';

const V3 = THREE.Vector3, { sin, cos, PI, max, min, pow, abs, hypot } = Math;
const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sst = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// ---- body surface: z along the spine, a around it (0 = back, PI = belly)
const Z = [.560, .546, .520, .480, .430, .370, .305, .230, .130, .010, -.110, -.230, -.330, -.410];
const PR = { rx: [.010, .034, .062, .091, .114, .123, .126, .148, .184, .190, .164, .120, .088, .058], rt: [.010, .034, .067, .101, .121, .118, .106, .106, .114, .114, .100, .074, .050, .028], rb: [.010, .034, .064, .092, .114, .128, .146, .172, .194, .194, .164, .108, .066, .034], cy: [.034, .036, .042, .050, .056, .050, .036, .016, .002, -.002, .000, .008, .014, .018] };
const EYE = [.442, 1.36];
function prof(k, z) { const y = PR[k]; if (z >= Z[0]) return y[0]; if (z <= Z[Z.length - 1]) return y[y.length - 1]; let i = 0; while (Z[i + 1] > z) i++; const f = (Z[i] - z) / (Z[i] - Z[i + 1]), g = j => y[max(0, min(y.length - 1, j))], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }
function surf(z, a) { const c = cos(a), s = sin(a), r = c > 0 ? prof('rt', z) : prof('rb', z); return new V3(prof('rx', z) * s, prof('cy', z) + r * c, z); }
function frame(z, a) { const p = surf(z, a), dz = surf(z - .006, a).sub(surf(z + .006, a)).normalize(), da = surf(z, a + .02).sub(surf(z, a - .02)).normalize(), n = new V3().crossVectors(da, dz).normalize(); if (n.dot(new V3(sin(a), cos(a), 0)) < 0) n.negate(); return { p, d: dz, n }; }
const BLUE = [.014, .072, .345], RUST = [.400, .132, .050], WHITE = [.66, .64, .61], ASH = [.060, .085, .170], DUSK = [.050, .050, .060], BUFF = [.40, .32, .25];
function coat(z, a, j = 0) { // plumage pattern
  const up = cos(a) + j * .13, m = (p, q, x) => p.map((v, i) => v + (q[i] - v) * x);
  const ear = .30 * sst(.17, .235, z) * sst(.325, .265, z); // the rust sweeps up behind the cheek
  const thr = .10 + .16 * sst(.24, .12, z) - .62 * sst(.20, .40, z) + ear, split = sst(thr + .045, thr - .045, up) * sst(.530, .495, z + j * .02);
  let c = m(BLUE, RUST, split), jz = z + j * .05;
  const white = -1.22 + .40 * sst(.17, .03, jz) + .50 * sst(.07, -.12, jz) + .40 * sst(-.12, -.27, jz); c = m(c, WHITE, sst(white + .07, white - .07, up));   // a white belly rising in a point between rusty flanks
  c = m(c, ASH, .72 * sst(.33, .39, z) * sst(.22, .06, up) * sst(thr - .04, thr + .10, up));                                         // ashy cheek
  c = m(c, BUFF, .80 * sst(.435, .485, jz) * sst(-.30, -.55, up)); c = m(c, [.22, .20, .20], .55 * sst(.50, .525, z) * sst(.45, .20, up));   // pale chin and bill base
  const lore = sst(1, .35, hypot((z - .490) / .036, (up - .22 - (.49 - z) * 1.4) / .30)); c = m(c, DUSK, lore * .85);
  const crown = sst(.35, .9, up) * sst(.25, .40, z); return m(c, c.map(v => v * 1.16), crown);
}

export const LIT = COMMON + SKY + /* glsl */`
uniform vec3 uLampP;uniform vec2 uLampK;uniform sampler2D uShT,uSkT;uniform mat4 uShM,uSkM;uniform float uGlow,uShOn,uDiss;uniform vec3 uHot;
// where feathers give way to metal: a plane sweeping along the body
uniform vec3 uMC,uMF;uniform float uCutB,uCutS;float seam(vec3 w){return dot(w-uMC,uMF);}
float shadow(vec3 w,vec3 N){
  if(uShOn<=0.)return 1.;vec4 q=uShM*vec4(w+N*.012*uShOn,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;
  float a=h21(gl_FragCoord.xy)*TAU,o=0.;for(float i=0.;i<8.;i++){float r=sqrt((i+.5)/8.)*.0070;vec2 k=vec2(cos(a),sin(a))*r;a+=2.39996;o+=step(s.z-.0045,textureLod(uShT,s.xy+k,0.).r);}return o/8.;
}
float open_(vec3 w,vec3 N){ // how much sky reaches this point past the wings and body
  if(uShOn<=0.)return 1.;vec4 q=uSkM*vec4(w+N*.022*uShOn,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;
  float a=h21(gl_FragCoord.xy+7.)*TAU,o=0.;for(float i=0.;i<10.;i++){float r=sqrt((i+.5)/10.)*.050;vec2 k=vec2(cos(a),sin(a))*r;a+=2.39996;float d=s.z-textureLod(uSkT,s.xy+k,0.).r;o+=1.-smoothstep(.004,.012+r*.35,d);}return o/10.;
}
// T is the run of the barbs: they shine like combed silk, not like plastic
vec3 shade(vec3 al,vec3 N,vec3 V,vec3 w,float thin,float ao,float gloss,vec3 T,float silk){
  float sh=shadow(w,N),sky_=open_(w,N),nl=dot(N,uSun),wr=sat((nl+.20)/1.20);
  vec3 c=al*uSunC*wr*wr*sh*1.18;
  vec3 tr=mix(al*.9,sqrt(al+.002)*vec3(.62,.47,.34),.55);c+=tr*uSunC*thin*sat(-nl)*.40*(.20+.80*sh)*(.6+.8*pow(sat(dot(-V,uSun)),2.));
  vec3 side=skyLite(normalize(vec3(N.x,.06,N.z)));vec3 up=(uZen*1.05+uHor*.22+side*.18)*mix(.22,1.,sky_);vec3 dn=uHor*.42*mix(vec3(1.),vec3(.9,1.,.8),.3)+side*.10;c+=al*mix(dn,up,N.y*.5+.5)*ao*1.75;
  c+=al*uGlow*vec3(.95,.98,1.03)*(.12+.80*pow(sat(dot(N,normalize(V+vec3(.35,.85,.1)))),1.6))*ao*mix(.55,1.,sky_);
  if(uLampK.x>0.){vec3 l=uLampP-w;float d2=dot(l,l);c+=al*vec3(1.,.50,.17)*uLampK.x*(sat(dot(N,l)/sqrt(d2))*.85+.12)/(d2+uLampK.y);}
  vec3 H=normalize(V+uSun);
  if(silk>0.){float th=dot(T,H);float a1=sqrt(max(0.,1.-th*th));vec3 T2=normalize(T+N*.22);float t2=dot(T2,H);float a2=sqrt(max(0.,1.-t2*t2));float front=smoothstep(-.15,.35,nl);
    c+=uSunC*sh*front*silk*(pow(a1,70.)*.034+pow(a2,16.)*.50*al);vec3 K=normalize(V+vec3(.2,.95,.15));float k1=dot(T,K);c+=(uZen+uHor*.4+uGlow*.25)*silk*pow(sqrt(max(0.,1.-k1*k1)),22.)*(.016+al*.34)*ao*sky_;}
  else c+=uSunC*pow(sat(dot(N,H)),mix(9.,60.,gloss))*mix(.022,.5,gloss)*sh*sat(nl*4.);
  float fr=pow(1.-sat(dot(N,V)),4.);c+=skyLite(reflect(-V,N))*fr*mix(.07,.55,gloss)*ao*sky_;return c;
}
vec3 born(vec3 c,vec3 w,inout float a,float s){ // the bird condenses out of light
  float cut=seam(w)-uCutB;if(cut<0.)discard;if(cut<.09)c+=uHot*pow(1.-cut/.09,2.)*3.2;
  if(uDiss<=0.)return c;float n=vol(w*.9+s*.3)*.6+s*.4;float k=uDiss*1.15;a*=smoothstep(k-.10,k-.02,n);return mix(c,uHot*(1.6+2.*uKick),sat(smoothstep(k+.20,k,n)+uDiss*.8));}
`;

const BONE = /* glsl */`
uniform float uFlap,uAmpl,uSpread,uPerch;uniform vec3 uHead;
mat3 rx3(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}mat3 ry3(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}mat3 rz3(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}
void neck(inout vec3 p,inout vec3 n){float w=smoothstep(.20,.36,p.z);if(w<=0.)return;vec3 c=vec3(0.,.035,.27);mat3 M=ry3(uHead.y*w)*rx3(uHead.x*w)*rz3(uHead.z*w);p=M*(p-c)+c;n=M*n;}
float folded(){return sat(.60*uAmpl*pow(max(0.,cos(uFlap-.25)),1.3)+(1.-uSpread));}
void bone(float v,out vec3 p,out vec3 d,out vec3 d3){
  float A=uAmpl,F=folded();float e1=A*1.02*sin(uFlap)+.13,e2=A*1.10*sin(uFlap-.42)+.03,e3=A*1.18*sin(uFlap-.85)-.04;
  vec3 d1=normalize(vec3(cos(e1),sin(e1),-.03-.94*F)),d2=normalize(vec3(cos(e2),sin(e2),.05+.61*F));d3=normalize(vec3(cos(e3),sin(e3),-.10-1.86*F));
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
    p=vec3(aF.y*.022,.028,-.345)+dir*y*aG.x+w*q.x*aG.y*.5+nn*(.010*(1.-abs(aF.y))+.006*(1.-q.x*q.x)+.03*sin(uFlap-2.0)*uAmpl*y*y);return;
  }
  vec3 d,d3;bone(aF.y,p,d,d3);float load=-cos(uFlap-.6)*uAmpl;
  vec3 back=normalize(vec3(.06,.10+.16*load,-1.));vec3 o3=normalize(d3-back*dot(d3,back)),o=normalize(d-back*dot(d,back));
  float th;if(kd<.5)th=mix(.20,1.36,pow(x,.92))*(1.-.60*F);else if(kd<1.5)th=(kd>1.1?-.14:mix(-.02,.20,x))*(1.-.5*F);else th=smoothstep(.58,1.02,aF.y)*1.22*(1.-.60*F);
  vec3 ot=normalize(mix(o,o3,smoothstep(.55,.75,aF.y)));dir=normalize(back*cos(th)+ot*sin(th));nn=normalize(cross(ot,back));
  float tw=(kd<.5?.34*F+.10*max(0.,-load):.05);w=normalize(cross(nn,dir));vec3 n2_=normalize(nn*cos(tw)+w*sin(tw));w=normalize(cross(n2_,dir));nn=n2_;
  if(uPerch>0.){float K=uPerch;vec3 fd=normalize(vec3(-.300,.045-.025*x*step(kd,.5),-1.)),fn=normalize(vec3(1.,.62,-.12));dir=normalize(mix(dir,fd,K));nn=normalize(mix(nn,fn,K));w=normalize(cross(nn,dir));nn=normalize(cross(dir,w));
    float yo=kd<.5?mix(-.036,-.050,x):kd<1.5?(kd>1.1?.034:mix(.030,-.034,x)):mix(.028,-.036,aF.y);p.y+=K*yo;p.x-=K*max(0.,yo)*.45;p.z+=K*(kd<.5?-.02*(1.-x):kd<1.5?mix(-.03,-.10,smoothstep(.2,1.,x)):0.);load*=1.-K;}
  float under=step(5.5,kd);float lay=kd<.5?0.:kd<1.5?.004+(kd-1.)*.03:kd<5.5?.007+.0050*(kd-1.):-.011-.006*(kd-6.);
  float bend=(kd<.5?.16+.10*x:.07)*(.35+1.15*load);
  p+=nn*(lay+(under>.5?0.:.0075*(1.-x)*(kd<1.5?1.8:1.)))+dir*(y*aG.x*(1.-uPerch*(kd>.5&&kd<2.1?.20:0.))-(kd<1.5?-.012:kd>3.9&&kd<5.?.018+.012*(kd-4.):min(.10*aG.x,.014)))+w*q.x*aG.y*.5;
  if(kd>3.9&&kd<5.)p-=nn*(.020+.010*(kd-4.))*pow(1.-y,2.5);
  p+=nn*(y*y*aG.x*bend+(kd<.5?.045:kd<1.5?.022:.05)*aG.y*(1.-q.x*q.x)*(under>.5?-1.:1.)-q.x*aG.y*(kd<.5?.085:kd<1.5?.058:.085)*(under>.5?-1.:1.)*smoothstep(0.,.25,y)-.030*y*y*aG.x*(1.-step(kd,.5)));
  p+=nn*.006*(1.-uPerch)*sin(uT*23.+aF.w*40.+y*4.)*y*y*step(kd,1.5);
  if(under>.5&&uPerch>.5)p=vec3(0.,0.,.1);
  if(aF.x<0.){p.x=-p.x;nn.x=-nn.x;dir.x=-dir.x;w.x=-w.x;}
}`;

// ---- the sun's shadow of a model on itself
export function shadowRig(U, own, o, pair, radius, mobile) {
  const n = mobile ? 512 : 2048, mk = k => new THREE.WebGLRenderTarget(k, k, { type: THREE.FloatType, format: THREE.RedFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), rt = mk(n), rs = own.uSkT ? mk(mobile ? 256 : 512) : null, zen = new V3(.10, 1, .12).normalize(); own.uShT.value = rt.texture; if (rs) own.uSkT.value = rs.texture;
  const sc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 4), white = new THREE.Color(1, 1, 1), keep = new THREE.Color(); for (const [m] of pair) m.userData.lit = true;
  const take = (gl, scene, u, rt, M) => { const s = o.scale.x, r = radius * s, v = abs(u.y) > .95; sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.near = 0; sc.far = 2.7 * r; sc.updateProjectionMatrix(); sc.position.copy(o.position).addScaledVector(u, 1.35 * r); sc.up.set(v ? 1 : 0, v ? 0 : 1, 0); sc.lookAt(o.position); sc.updateMatrixWorld(); M.multiplyMatrices(sc.projectionMatrix, sc.matrixWorldInverse); own.uShOn.value = s;
    for (const [m, , c] of pair) { m.material = c; m.layers.enable(1); } sc.layers.set(1); gl.getClearColor(keep); gl.setClearColor(white, 1); gl.setRenderTarget(rt); gl.clear(); gl.render(scene, sc); gl.setClearColor(keep, 1); for (const [m, a] of pair) { m.material = a; m.layers.disable(1); } };
  return (gl, scene) => { take(gl, scene, U.uSun.value, rt, own.uShM.value); if (rs) take(gl, scene, zen, rs, own.uSkM.value); };
}

export function makeBird(U, mobile) {
  const f = v => ({ value: v }), own = { uFlap: f(0), uAmpl: f(.7), uSpread: f(1), uPerch: f(0), uHead: f(new V3()), uGlow: f(1), uDiss: f(0), uHot: f(new THREE.Color(.30, .75, 1.6)), uShT: f(null), uShM: f(new THREE.Matrix4()), uSkT: f(null), uSkM: f(new THREE.Matrix4()), uLampP: f(new V3()), uLampK: f(new THREE.Vector2(0, 1)), uShOn: f(1) };
  const mk = (vs, fs, defs = {}, o = {}) => { const m = new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs.replace('  vec3 c=al*uSunC*wr*wr', '  {float hi=max(al.r,max(al.g,al.b)),lo=min(al.r,min(al.g,al.b));al*=mix(vec3(1.14),vec3(1.18,1.42,1.14),smoothstep(.30,.75,(hi-lo)/max(hi,1e-4)));}vec3 c=al*uSunC*wr*wr'), uniforms: { ...own }, defines: defs, side: THREE.DoubleSide, ...o }); for (const k in U) if (!m.uniforms[k]) m.uniforms[k] = U[k]; return m; };
  const DEPTHF = `gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.);`;
  const o = new THREE.Group(), pair = [], add = (g, vs, fs, opt, cast = true) => { const m = new THREE.Mesh(g, mk(vs, fs, {}, opt)); m.frustumCulled = false; if (!cast) { o.add(m); return m; } const sm = mk(vs, fs, { CASTER: 1 }); pair.push([m, m.material, sm]); o.add(m); return m; };

  // ---- flight feathers and wing coverts
  { const F = [], G = [], r = rng(7);
    for (const s of [-1, 1]) {
      const row = (n, a, b, id, len, wid) => { for (let i = 0; i < n; i++) { const x = n > 1 ? i / (n - 1) : 0; F.push(s, a + (b - a) * x, id, r()); G.push(len(x) * (.975 + .05 * r()), wid(x), x, 0); } };
      row(9, .72, 1.0, 0, x => [.505, .525, .548, .575, .605, .632, .645, .630, .560][Math.round(x * 8)], x => .128 - .040 * x);
      row(9, .24, .70, 1, x => .465 + .035 * x, () => .092); row(3, .05, .20, 1.2, x => .385 + .070 * x, () => .104);   // secondaries, tertials
      row(9, .73, .99, 2.2, x => .255 - .075 * x, x => .066 - .012 * x);                                             // primary coverts
      row(3, .69, .74, 2.5, x => .165 - .035 * x, () => .046);                                                       // alula
      row(13, .05, .70, 2, x => .262 + .014 * sin(x * 3.1), () => .080);
      row(20, .04, .80, 3, x => .158 + .020 * sin(x * 3.1), () => .062);
      row(30, .03, .97, 4, x => .088 + .012 * sin(x * 3.1), () => .046);
      row(34, .02, .97, 4.2, x => .066 + .008 * sin(x * 3.1), () => .038);
      row(44, .01, .98, 4.4, x => .050 + .006 * sin(x * 3.1), () => .034); row(52, .005, .99, 4.8, x => .040 + .004 * sin(x * 3.1), () => .030);
      row(18, .05, .98, 6, x => .20 + .03 * sin(x * 3.1), () => .084);
      row(26, .03, .97, 7, x => .12 + .02 * sin(x * 3.1), () => .056);
      row(30, .02, .96, 7.6, x => .065 + .01 * sin(x * 3.1), () => .042);
    }
    for (let i = 0; i < 12; i++) { const x = i / 11 * 2 - 1; F.push(0, x, 5, r()); G.push(.485 + .022 * abs(x) - .03 * pow(abs(x), 6), .078, abs(x), 0); }
    const b = new THREE.PlaneGeometry(2, 1, 4, 12); b.translate(0, .5, 0); const g = new THREE.InstancedBufferGeometry(); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('aF', new THREE.InstancedBufferAttribute(new Float32Array(F), 4)); g.setAttribute('aG', new THREE.InstancedBufferAttribute(new Float32Array(G), 4)); g.instanceCount = F.length / 4;
    add(g, COMMON + BONE + /* glsl */`varying vec2 vQ;varying vec3 vN,vW,vD,vS;varying vec4 vK;varying float vLen;
    void main(){vec3 p,n,w,d;feather(position.xy,p,n,w,d);vQ=position.xy;vK=vec4(aF.z,aF.y,aF.w,aG.z);vLen=aG.x;mat3 M=mat3(modelMatrix);float s=length(M[0]);vN=M*n/s;vS=M*w/s;vD=M*d/s;vec4 W=modelMatrix*vec4(p,1.);vW=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`,
    LIT + /* glsl */`varying vec2 vQ;varying vec3 vN,vW,vD,vS;varying vec4 vK;varying float vLen;
    void main(){
      float kd=vK.x,y=vQ.y,x=vQ.x,sd=vK.z,id=vK.w;bool prim=kd<.5,fl=kd<1.5,tail=kd>4.5&&kd<5.5,und=kd>5.5,big=fl||tail,alu=kd>2.4&&kd<2.6,pcv=kd>2.1&&kd<2.6;
      float rx=prim?mix(-.12,-.62,id):fl?(kd>1.1?-.24:-.40):tail?0.:-.06;rx+=.05*sin(y*2.4+sd*3.)*(1.-y);
      float s=x-rx,as=abs(s);
      // outline: narrow base, long parallel edges, a tip shaped for its place in the wing
      float wd=(big?.30+.70*smoothstep(0.,.24,y):sqrt(sat(y*5.+.02)))*(prim?1.-.30*smoothstep(.50,.80,y)*id:1.);float ty=prim?.80:big?.86:.62;float u=sat((y-ty)/(1.-ty));float lean=prim?s*.10*u:0.;float tp=sqrt(max(0.,1.-pow(sat(u+lean),prim?1.8:big?2.6:2.)));
      float ax=abs(x)/max(wd*tp,.001);
      // barbs leave the shaft at a slant and lock together, parting here and there
      float b=y*vLen*46.-as*(big?1.55:1.15)*(big?vLen*9.:vLen*16.);float sgn=step(0.,s);
      float fine=n2(vec2(b*7.,sd*53.+sgn*11.+as*1.2)),mid_=n2(vec2(b*2.1,sd*91.+sgn*5.+as*.8)),big_=n2(vec2(b*.62,sd*37.+sgn*3.));
      float part=smoothstep(.80,.93,big_)*smoothstep(.30,1.,as);ax+=part*(big?.10:.13)+(fine-.5)*(big?.035:.10)*(.4+y)+(mid_-.5)*(big?.03:.12)*smoothstep(.4,1.,y);
      if(y>.999)discard;float fw=clamp(fwidth(ax),.02,.30);float a=smoothstep(1.+fw*.6,1.-fw*.9,ax);
      #ifdef CASTER
      if(a<.5||uDiss>.5||seam(vW)<uCutB)discard;gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.);
      #else
      if(a<.02)discard;
      vec3 V=normalize(uCamPos-vW),N0=normalize(vN);float top=dot(N0,V)>0.?1.:0.;vec3 S=normalize(vS),D=normalize(vD);
      float f1=fwidth(b*7.),det=smoothstep(1.3,.25,f1),det2=smoothstep(1.3,.25,f1*.3);
      vec3 T=normalize(D+S*(s>0.?1.:-1.)*(big?.85:.6));
      vec3 N=normalize(N0+S*s*.34+D*((fine-.5)*.42*det+(mid_-.5)*.26*det2)+S*part*.25);if(top<.5)N=-N;
      float lead=smoothstep(rx+.05,rx-.03,x);                       // outer vane
      float hue=n2(vec2(sd*40.,y*2.+sd*9.));
      vec3 blue=mix(vec3(.009,.052,.275),vec3(.015,.074,.340),hue)*(.80+.38*sd),sky=vec3(.028,.112,.430),dusk=mix(vec3(.052,.048,.050),vec3(.078,.071,.070),hue)*(.85+.3*sd),ash=mix(vec3(.125,.122,.140),vec3(.165,.158,.172),hue),buff=vec3(.36,.29,.23);float fringe=smoothstep(.84,.95,ax)*smoothstep(.05,.3,y);
      vec3 al;
      if(big&&!tail){float run=prim?smoothstep(.86-.20*id,.62-.22*id,y):smoothstep(1.02,.86,y);if(kd>1.1)run*=.9;vec3 in_=mix(ash,dusk,smoothstep(prim?.30:.45,prim?.92:1.,y));al=mix(in_,blue,lead*run);al=mix(al,blue*.8,(1.-lead)*(kd>1.1?.45:.10));
        al=mix(al,sky,lead*run*smoothstep(.55,.92,ax)*.35);al=mix(al,buff,fringe*mix(.42,.75,smoothstep(.4,1.,y))*(1.-.6*lead*run));float rr=(.052)*(1.-.62*y);al=mix(al,buff*.9,smoothstep(rr*.9,rr*1.2,s)*smoothstep(rr*2.4,rr*1.6,s)*.55*smoothstep(.95,.6,y));}
      else if(tail){al=mix(blue,ash*.8,smoothstep(.62,.95,ax)*.55*smoothstep(.1,.5,y));al=mix(al,sky,smoothstep(.10,.45,as)*smoothstep(.85,.5,ax)*.25);al=mix(al,dusk*1.3,smoothstep(.84,1.,y)*.65);al=mix(al,buff,fringe*(.35+.35*smoothstep(.6,1.,y)));al*=1.-.55*smoothstep(.93,1.02,ax);}
      else if(alu){al=mix(dusk*1.2,blue,lead*.9+.1);al=mix(al,buff,fringe*.5);}
      else {float big_c=pcv?1.:kd<2.1?.85:kd<3.1?.45:.0;al=mix(blue,mix(ash,dusk,.5),big_c*.70*smoothstep(rx-.05,rx+.35,x)*smoothstep(1.,.7,y));al=mix(al,blue*.62,.5*smoothstep(.55,.0,y));al=mix(al,sky,smoothstep(.40,.8,max(ax*.9,y))*.45);al*=1.-.45*smoothstep(.70,.82,ax)*smoothstep(.2,.5,y);al=mix(al,buff,fringe*smoothstep(.35,.8,y)*(kd<3.1?.85:kd<4.1?.38:.12));}
      if(top<.5||und){vec3 u=big?mix(vec3(.160,.156,.172),vec3(.255,.247,.264),smoothstep(-.15,.75,s))*(1.-.30*smoothstep(.65,1.,y)):vec3(.26,.25,.265);u=mix(u,vec3(.40,.365,.33),fringe*.6);if(tail)u=mix(u,blue*1.3,.45);if(und)u=mix(mix(vec3(.28,.272,.29),vec3(.40,.39,.40),smoothstep(.75,.2,vK.y)),vec3(.40,.140,.050),smoothstep(kd>7.2?.52:kd>6.5?.36:.20,.06,vK.y+(sd-.5)*.10)*.95)*(.78+.36*sd);al=u;}
      float rw=(big?.052:.030)*(1.-.62*y);float rach=smoothstep(rw+fwidth(x),rw*.35,as)*(big?1.:.45);al=mix(al,top>.5?vec3(.018,.016,.018):vec3(.42,.39,.36),rach*.80);
      al*=1.+(fine-.5)*.62*det+(mid_-.5)*.34*det2;al*=1.-.45*part;
      float ao=mix(.40,1.,smoothstep(.0,.36,y));if(!big)ao=mix(.52,1.,smoothstep(.08,.62,y));ao*=mix(.60,1.,smoothstep(.0,.18,vK.y+(tail?1.:0.)));ao*=mix(.72,1.,smoothstep(1.,.55,s)); // tucked under its neighbour
      float thin=big?mix(1.,.45,smoothstep(.42,.0,y))*(1.-.6*rach):.20;
      vec3 c=shade(al,N,V,vW,thin,ao,.0,T,(1.-rach)*.55);c+=rach*uSunC*pow(sat(dot(N0*(top*2.-1.),normalize(V+uSun))),40.)*.12*(big?1.:.0);c=born(c,vW,a,sd);gl_FragColor=vec4(c,a);
      #endif
    }`, { alphaToCoverage: true });
  }

  // ---- body: skin, thousands of overlapping contour feathers, and a nap of loose barbs over the top
  { const nz = 72, na = 60, P = [], N = [], C = [], D = [], Uv = [], ix = []; let arc = 0, lz = Z[0]; for (let i = 0; i <= nz; i++) { const u = i / nz, z = Z[0] + (Z[Z.length - 1] - Z[0]) * (u < .4 ? u * .75 : .30 + (u - .4) * 1.1667); arc += hypot(z - lz, (prof('rt', z) - prof('rt', lz)) * 1.2); lz = z; for (let j = 0; j <= na; j++) { const a = j / na * PI * 2, q = frame(z, a); P.push(q.p.x, q.p.y, q.p.z); N.push(q.n.x, q.n.y, q.n.z); D.push(q.d.x, q.d.y, q.d.z); C.push(...coat(z, a)); Uv.push(j / na, arc, .0026 + .0020 * sst(.36, .10, z) * sst(.35, -.35, cos(a)) - .0010 * sst(.40, .50, z)); if (i < nz && j < na) { const k = i * (na + 1) + j; ix.push(k, k + 1, k + na + 1, k + 1, k + na + 2, k + na + 1); } } }
    const HV = COMMON + BONE.split('attribute vec4 aF')[0], at = (g, o) => { for (const k in o) g.setAttribute(k, new THREE.Float32BufferAttribute(...o[k])); g.setIndex(ix); return g; };
    const g = at(new THREE.BufferGeometry(), { position: [P, 3], normal: [N, 3], aC: [C, 3] });
    add(g, HV + `attribute vec3 aC;varying vec3 vN,vW,vC;void main(){vec3 p=position-normal*.004,n=normal;if(uPerch>.4&&abs(position.x)>.075&&position.z<.17&&position.z>-.36&&position.y>-.085&&position.y<.095)p-=normal*.02;neck(p,n);vC=aC;mat3 M=mat3(modelMatrix);vN=M*n/length(M[0]);vec4 W=modelMatrix*vec4(p,1.);vW=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`,
      LIT + `varying vec3 vN,vW,vC;void main(){\n#ifdef CASTER\nif(uDiss>.5||seam(vW)<uCutB)discard;gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.);\n#else\nvec3 V=normalize(uCamPos-vW),N=normalize(vN);float a=1.;vec3 c=shade(vC*.45,N,V,vW,.0,.6,.0,vec3(0.,0.,1.),0.);c=born(c,vW,a,.5);if(a<.5)discard;gl_FragColor=vec4(c,1.);\n#endif\n}`);
    const r = rng(23), O = [], Nn = [], Dd = [], Cc = []; let z = .546;
    while (z > -.405) { const L = .0180 + .0500 * sst(.48, .12, z) - .004 * sst(-.2, -.4, z), W = L * .60, cr = PI * (prof('rx', z) + (prof('rt', z) + prof('rb', z)) / 2), n = max(6, Math.round(cr / (W * (mobile ? .82 : .50)))), off = r();
      for (let j = 0; j < n; j++) { const a = (j + off + (r() - .5) * .6) / n * PI * 2, zz = z + (r() - .5) * L * .5, q = frame(zz, a); { const ey = surf(EYE[0], EYE[1]), dy = q.p.y - ey.y, dz2 = zz - L * .40 - EYE[0]; if (abs(sin(a)) > .7 && hypot(dy, dz2) < .0275) continue; } const jit = r() - .5, c = coat(zz - L * .5, a, jit * 1.5), br = .74 + .50 * r();
        q.d.addScaledVector(new V3(0, -1, 0).cross(q.n), (r() - .5) * .30).normalize(); O.push(q.p.x, q.p.y, q.p.z, L * (.80 + .40 * r())); Nn.push(q.n.x, q.n.y, q.n.z, r()); Dd.push(q.d.x, q.d.y, q.d.z, W); Cc.push(c[0] * br, c[1] * br, c[2] * br); }
      z -= L * (mobile ? .52 : .27); }
    const b = new THREE.PlaneGeometry(2, 1, 2, 3); b.translate(0, .5, 0); const h = new THREE.InstancedBufferGeometry(); h.index = b.index; h.setAttribute('position', b.attributes.position); const I = (n, a, k) => h.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(a), k)); I('aO', O, 4); I('aNn', Nn, 4); I('aDd', Dd, 4); I('aCc', Cc, 3); h.instanceCount = O.length / 4; o.userData.contour = h.instanceCount; o.userData.points = Array.from({ length: h.instanceCount }, (_, i) => ({ p: O.slice(i * 4, i * 4 + 3), n: Nn.slice(i * 4, i * 4 + 3), d: Dd.slice(i * 4, i * 4 + 3), c: Cc.slice(i * 3, i * 3 + 3), l: max(.05, O[i * 4 + 3] * 1.8) }));
    add(h, HV + /* glsl */`attribute vec4 aO,aNn,aDd;attribute vec3 aCc;varying vec2 vQ;varying vec3 vN,vW,vC,vT,vB;varying float vSd;
    void main(){vec2 q=position.xy;vec3 n=aNn.xyz,d=aDd.xyz,w=normalize(cross(n,d));float ruf=.5+.5*sin(uT*17.+aNn.w*50.+aO.z*20.);float lift=.6+.8*aNn.w;
      vec3 p=aO.xyz+d*q.y*aO.w+w*q.x*aDd.w*.5+n*(.0006+aO.w*lift*(.115*q.y-.085*q.y*q.y*q.y+.025*ruf*q.y)-aDd.w*.13*q.x*q.x);vec3 nn=normalize(n+w*q.x*.16-d*(.03-.10*q.y));vec3 dd=d;neck(p,nn);neck(dd,dd);if(uPerch>.4&&abs(aO.x)>.085&&aO.z<.17&&aO.z>-.36&&aO.y>-.085&&aO.y<.095)p=aO.xyz*vec3(.8,.9,1.);
      vQ=q;vC=aCc;vSd=aNn.w;mat3 M=mat3(modelMatrix);float s=length(M[0]);vN=M*nn/s;vT=M*d/s;vB=M*w/s;vec4 W=modelMatrix*vec4(p,1.);vW=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`,
    LIT + /* glsl */`varying vec2 vQ;varying vec3 vN,vW,vC,vT,vB;varying float vSd;void main(){
      float y=vQ.y,x=vQ.x;float tp=y>.30?pow(max(0.,1.-pow((y-.30)/.70,1.7)),.85):1.;
      float fan=x/(.35+.75*y);float s1=n2(vec2(fan*7.+vSd*90.,y*2.2+vSd*31.)),s2=n2(vec2(fan*18.+vSd*50.,y*4.4+vSd*77.)),s3=n2(vec2(fan*42.+vSd*23.,y*6.5+vSd*17.));
      float ax=abs(x)/max(tp*(.55+.45*smoothstep(0.,.3,y)),.001)+((s1-.4)*.40+(s2-.5)*.42+(s3-.5)*.34)*smoothstep(.22,1.,y);float fw=max(fwidth(ax),.10);float a=smoothstep(1.+fw*.4,1.-fw*1.8,ax);
      if(a<.02)discard;vec3 V=normalize(uCamPos-vW),N=normalize(vN);if(dot(N,V)<0.)N=normalize(N-2.*dot(N,V)*V*.6);
      float det=smoothstep(1.4,.3,fwidth(fan*46.));vec3 T=normalize(normalize(vT)+normalize(vB)*x*.55);N=normalize(N+normalize(vB)*((s3-.5)*.80*det+(s2-.5)*.60));
      vec3 al=vC*(.80+.18*s1+.20*s2);al*=1.+(s3-.5)*.34*det;al=mix(al*.42,al,smoothstep(.10,.70,y));float hair=smoothstep(.60,.86,s3)*smoothstep(.25,.75,y);al=mix(al,al*1.55+vec3(.030,.030,.030),hair*.55*det);al*=1.-.40*smoothstep(.36,.12,s2)*smoothstep(.2,.6,y);al=mix(al,al*1.25+.010,smoothstep(.72,1.,y)*.5);
      vec3 c=shade(al,N,V,vW,.10,mix(.62,1.,smoothstep(.05,.62,y)),.0,T,.85);c=born(c,vW,a,vSd);gl_FragColor=vec4(c,a);
    }`, { alphaToCoverage: true }, false);
    // the nap: stacked shells, each letting through only the barbs long enough to reach it
    const layers = mobile ? 4 : 8, sh = at(new THREE.InstancedBufferGeometry(), { position: [P, 3], normal: [N, 3], aC: [C, 3], aD: [D, 3], aU: [Uv, 3] }); sh.setAttribute('aL', new THREE.InstancedBufferAttribute(Float32Array.from({ length: layers }, (_, i) => (i + 1) / layers), 1)); sh.instanceCount = layers;
    add(sh, HV + /* glsl */`attribute vec3 aC,aD,aU;attribute float aL;varying vec3 vN,vW,vC,vT,vU,vP;varying float vL;void main(){float h=aU.z;vec3 n=normal;vec3 p=position+n*(.0016+h*aL*.80)+aD*h*(1.2*aL*aL+.5*aL);float br=n2(vec2(position.z*14.+uT*1.6,normal.x*5.+position.y*9.))-.5;p+=aD*h*aL*br*.9+n*h*aL*br*.35;neck(p,n);if(uPerch>.4&&abs(position.x)>.075&&position.z<.17&&position.z>-.36&&position.y>-.085&&position.y<.095)p=position*vec3(.8,.9,1.);vC=aC;vU=aU;vL=aL;vP=position;mat3 M=mat3(modelMatrix);float s=length(M[0]);vN=M*n/s;vT=M*aD/s;vec4 W=modelMatrix*vec4(p,1.);vW=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`,
    LIT + /* glsl */`varying vec3 vN,vW,vC,vT,vU,vP;varying float vL;void main(){
      vec2 g=vec2(vU.x*400.,vU.y*150.);g.x+=(n2(vec2(vU.x*42.,vU.y*22.))-.5)*7.;vec2 c0=floor(g),f=fract(g)-.5;vec2 h=h22(c0);float r=length((f-(h-.5)*.6)*vec2(1.,.55));
      float tuft=n2(vec2(vU.x*70.,vU.y*38.));float len=(.35+.65*h.x)*(.55+.75*tuft);float w=mix(.52,.10,vL/max(len,.05));float fw=length(fwidth(g))*.5;
      float a=smoothstep(w+fw*.5+.05,w-fw*.5-.05,r)*step(vL,len);a=mix(a,sat(.52*(1.-vL)*(1.-vL)+.05),smoothstep(.8,2.,fw));
      vec3 V=normalize(uCamPos-vW),N=normalize(vN);float ed=1.-abs(dot(N,V));a*=mix(.70,1.,ed);{vec2 e=vec2(vP.y-${surf(.442, 1.36).y.toFixed(4)},vP.z-.442);if(abs(vP.x)>.05)a*=smoothstep(.0235,.032,length(e));a*=smoothstep(.553,.538,vP.z);}if(a<.03)discard;
      vec3 T=normalize(vT+N*.3+vec3(h.x-.5,h.y-.5,h.x*h.y-.25)*.5);vec3 al=vC*(.62+.62*vL)*(.80+.40*h.y);al=mix(al,al*1.25+.012,vL*vL*.6);
      vec3 c=shade(al,normalize(N+(vec3(h.x,h.y,fract(h.x*7.))-.5)*.35),V,vW,.25,mix(.55,1.,vL),.0,T,.75);c=born(c,vW,a,h.x);gl_FragColor=vec4(c,a);
    }`, { alphaToCoverage: true, depthWrite: true }, false);

    // ---- bill, eyes and tucked feet
    const pos = [], nor = [], pt = [], push = (g, id) => { g = g.index ? g.toNonIndexed() : g; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) pt.push(id); };
    const bill = up => { const L = new THREE.LatheGeometry([[0, 0], [.0235, .0], [.0225, .018], [.0185, .040], [.0125, .064], [.0055, .084], [.0012, .0925], [0, .093]].map(p => new THREE.Vector2(...p)), 26); L.rotateX(PI / 2); L.scale(.88, up ? .94 : .66, up ? 1.24 : 1.19); const a = L.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i), x = a.getX(i); const z = a.getZ(i); if (up ? y < 0 : y > 0) y *= .10; if (up && y > 0) y += .0022 * max(0, 1 - abs(x) / .008); a.setXYZ(i, x, y + (up ? .0013 : -.0013) - .80 * z * z * (up ? 1 : .86), z); } L.translate(0, .034, .532); L.computeVertexNormals(); return L; };
    push(bill(true), 1); push(bill(false), 1);
    for (const s of [-1, 1]) { const q = frame(EYE[0], s * EYE[1]), R = .0272, e = new THREE.SphereGeometry(R, 40, 30); e.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), q.n)); e.translate(q.p.x - q.n.x * R * .62, q.p.y - q.n.y * R * .62, q.p.z - q.n.z * R * .62); push(e, 2);
      const lid = new THREE.TorusGeometry(.0258, .0021, 10, 56); lid.scale(1.05, .97, 1); lid.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 0, 1), q.n)); lid.translate(q.p.x + q.n.x * .0006, q.p.y + q.n.y * .0006, q.p.z + q.n.z * .0006); push(lid, 3);
      for (let k = 0; k < 5; k++) { const w = frame(.528 - .004 * k, s * (1.62 + .10 * k)), t = new THREE.CylinderGeometry(.00015, .00045, .030, 4); t.translate(0, .015, 0); t.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), new V3(s * .45, -.12 - .10 * k, .86).normalize())); t.translate(w.p.x, w.p.y, w.p.z); push(t, 5); }
      for (let k = 0; k < 3; k++) { const c = new THREE.CapsuleGeometry(.0058, .064, 3, 8); c.rotateX(PI / 2 - .12); c.translate(s * (.034 + .010 * k), -.092 + .003 * k, -.215 - .012 * (k & 1)); push(c, 4); } }
    const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); e.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); e.setAttribute('aPt', new THREE.Float32BufferAttribute(pt, 1));
    add(e, HV + `attribute float aPt;varying vec3 vN,vW,vL;varying float vPt;void main(){vec3 p=position,n=normal;vL=p;neck(p,n);vPt=aPt;mat3 M=mat3(modelMatrix);vN=M*n/length(M[0]);vec4 W=modelMatrix*vec4(p,1.);vW=W.xyz;gl_Position=projectionMatrix*viewMatrix*W;}`,
      LIT + /* glsl */`varying vec3 vN,vW,vL;varying float vPt;void main(){
      #ifdef CASTER
      if(uDiss>.5||seam(vW)<uCutB)discard;gl_FragColor=vec4(gl_FragCoord.z,0.,0.,1.);
      #else
      vec3 V=normalize(uCamPos-vW),N=normalize(vN);float a=1.,nv=sat(dot(N,V));bool eye=vPt>1.5&&vPt<2.5;vec3 c;
      if(eye){ // a wet, nearly black eye: brown iris only where light gets in, and a clean mirror of the world on top
        float sh=shadow(vW,N);vec3 Rr=refract(-V,N,.75);float iris=smoothstep(.30,.62,1.-nv);vec3 in_=mix(vec3(.0015),vec3(.030,.013,.005),iris);c=in_*(uSunC*(.25+.75*sat(dot(N,uSun)))*sh+uZen+uHor*.6+uGlow*.5);c+=vec3(.05,.020,.007)*uSunC*pow(sat(dot(-Rr,-uSun)*.5+.5),6.)*sh*.35;
        vec3 R=reflect(-V,N);float F=.028+.972*pow(1.-nv,5.);vec3 e=skyLite(R);float hz=smoothstep(-.10,.16,R.y);e=mix(uHor*.16+vec3(.012),e*1.25+uGlow*vec3(.55,.62,.72)*smoothstep(.0,.85,R.y),hz);c+=e*F*2.6;
        c+=uSunC*sh*(smoothstep(.9925,.9965,dot(R,uSun))*9.+pow(sat(dot(R,uSun)),220.)*.8);vec3 K=normalize(vec3(sign(N.x)*.35,.80,.48));c+=vec3(1.,.98,.94)*(uGlow*.9+.35*max(uZen.b,uHor.r))*smoothstep(.962,.982,dot(R,K))*.95;}
      else { bool bill=vPt<1.5,lid=vPt>2.5&&vPt<3.5;float g=n2(vW.xz*900.)*.5+n2(vW.xy*300.)*.5;vec3 al=bill?mix(mix(vec3(.022,.022,.026),vec3(.075,.076,.088),g*.35+.65*smoothstep(.018,.004,abs(vL.y-.028+(vL.z-.53)*.05))*smoothstep(.65,.55,vL.z)),vec3(.30,.20,.10),smoothstep(.0035,.001,abs(vL.y-.0335+(vL.z-.532)*(vL.z-.532)*.8))*smoothstep(.575,.535,vL.z)*.7):lid?mix(vec3(.030,.028,.030),vec3(.36,.31,.26),smoothstep(.0,.5,g)*.34):vPt>4.5?vec3(.006):vec3(.095,.078,.070)*(.6+.8*g);
        c=shade(al,N,V,vW,0.,.9,bill?.30:.06,vec3(0.,0.,1.),0.);if(bill){float k=pow(sat(dot(reflect(-V,N),normalize(vec3(.1,1.,.3)))),7.);c+=(uZen+uHor*.3+uGlow*.2)*k*.055;} }
      c=born(c,vW,a,.5);if(a<.5)discard;gl_FragColor=vec4(c,1.);
      #endif
      }`);
  }

  const cast = shadowRig(U, own, o, pair, 1.5, mobile);
  o.userData = { ...o.userData, ...own, castShadow: cast, materials: pair };
  return o;
}

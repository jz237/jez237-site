// The body of the dozing beast: a long brass skin of overlapping plates laid along a spine of eighteen points, and a head, ears, lids and paws that hang from bones. With it come its hanging bed and its patchwork blanket.
// One mesh, one draw. The site moves the points and the bones, the shader does the rest. Made once and used again in the next hollow.
import * as THREE from '../../../vendor/three.module.min.js';
import { KIT } from '../enemy-models.js';
import { inView } from '../../world/props-batch.js';
const { surf, lathe, ball, ringZ, tube, crv, T, RX, RY, RZ, S, X, TAU } = KIT, v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), { sin, cos, PI, min, max, abs, sqrt, floor } = Math;
export const POINTS = 18, HEAD = 0, EARL = 1, EARR = 3, LIDL = 5, LIDR = 6, PAWL = 7, PAWR = 8, HAUNCH = 9, TUFT = 10, BED = 11, FOOT = 12, BONES = 13;
export const GIRTH = [.92, 1.02, 1.36, 1.58, 1.66, 1.70, 1.80, 1.86, 1.36, .66, .47, .42, .39, .36, .33, .30, .27, .2];
export const EYE = [.80, .42, .70], EYER = .58;
const SKIN = 0, QUILT = 1, RIGID = 2, ROPE = 3; // how a vertex moves
const PLATE = 0, CLOTH = 1, BRASS = 2, LID = 3, BALL = 4, EARIN = 5, DARK = 6, WIRE = 7, WICKER = 8, PILLOW = 9, CORD = 10; // what it is made of
function make() {
  const pos = [], nrm = [], uv = [], aB = [], idx = [], add = (g, m, mode, bone, kind, wf) => { const b = pos.length / 3, p = v3(), n = v3(), N3 = m ? new THREE.Matrix3().getNormalMatrix(m) : null, turn = m && m.determinant() < 0; for (let i = 0; i < g.p.length / 3; i++) { p.fromArray(g.p, i * 3); n.fromArray(g.n, i * 3); const w = wf ? wf(p.x, p.y, p.z) : 0; if (m) { p.applyMatrix4(m); n.applyMatrix3(N3).normalize(); } pos.push(p.x, p.y, p.z); nrm.push(n.x, n.y, n.z); uv.push(g.uv[i * 2], g.uv[i * 2 + 1]); aB.push(mode, bone, w, kind); } for (let i = 0; i < g.idx.length; i += 3) turn ? idx.push(b + g.idx[i], b + g.idx[i + 2], b + g.idx[i + 1]) : idx.push(b + g.idx[i], b + g.idx[i + 1], b + g.idx[i + 2]); };
  const grid = (nu, nv, f) => { const g = { p: [], n: [], uv: [], idx: [] }; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j, j / nv); g.p.push(q[0], q[1], q[2]); g.n.push(q[3] || 0, q[4] || 0, 0); g.uv.push(i / nu, j / nv); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = j * (nu + 1) + i; g.idx.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } return g; };
  // ---- the skin. position: place along the spine 0..17, angle, how far it stands off | normal: slope of the plate, place within the plate
  { const rows = [], N = 34; for (let k = 0; k < N; k++) { const a = -.35 + (k / N) ** 1.0 * 17.2, b = -.35 + (k + 1) / N * 17.2, h = .17 + .05 * (k % 2); rows.push([a, .0, 0, 0], [a + (b - a) * .45, h * .55, h, .45], [b, h, h * 1.4, .97], [b + .02, h * .25, 0, 1]); } rows.push([17, -.6, 0, 1]); add(grid(18, rows.length - 1, (u, j) => [max(0, min(17, rows[j][0])), u * TAU, rows[j][1], rows[j][2], rows[j][3]]), null, SKIN, 0, PLATE); }
  // ---- the blanket, laid over its back and hanging down outside
  add(grid(26, 16, (u, j, v) => [2.5 + u * 3.9, v, 0]), null, QUILT, 0, CLOTH);
  // ---- the head looks along +Z, up is +Y. Broad between the ears, small of nose
  const W = crv([[.55, .50, .50, -1.75], [.92, .86, .86, -1.45], [1.22, 1.14, 1.02, -.80], [1.30, 1.28, 1.02, -.10], [1.16, 1.10, .92, .55], [.80, .62, .74, 1.12], [.54, .34, .56, 1.62], [.40, .22, .40, 1.98], [.20, .10, .20, 2.18], [.02, 0, .02, 2.22]]);
  add(surf(30, 26, (u, v) => { const [w, up, dn, z] = W(v), a = u * TAU, c = cos(a), q = sin(a), sq = 1 + .05 * cos(a * 4); const cheek = .16 * Math.exp(-(((z - .85) / .45) ** 2)) * max(0, -q * .4 + .5) * abs(c); return [c * (w + cheek) * sq, q * (q > 0 ? up : dn) * sq, z]; }), null, RIGID, HEAD, BRASS);
  add(ball([.21, .16, .17], [0, .06, 2.20], 14, 8), null, RIGID, HEAD, DARK); add(ringZ(.27, .035, 0, 18, 5), X(T(0, .0, 2.02), RX(-.1)), RIGID, HEAD, BRASS); // the nose, and the ring it sits in
  for (const s of [1, -1]) {
    // eyes, their sockets and the lower lid
    const E = X(T(s * EYE[0], EYE[1], EYE[2]), RY(s * .60), RX(-.10)); add(ball(EYER * .94, [0, 0, 0], 20, 14), E, RIGID, HEAD, BALL); add(ringZ(EYER * 1.02, .085, -.02, 24, 7), E, RIGID, HEAD, BRASS);
    add(surf(16, 5, (u, v) => { const a = (u - .5) * PI, f = -PI * .30 - v * PI * .3, r = EYER * 1.05; return [sin(a) * r, sin(f) * cos(a) * r, cos(f) * cos(a) * r]; }), E, RIGID, HEAD, LID);
    // the upper lid turns about its own X, and carries lashes
    const L = s > 0 ? LIDL : LIDR; add(surf(18, 10, (u, v) => { const a = (u - .5) * PI, f = -PI * .31 + v * PI * .82, r = EYER * 1.10; return [sin(a) * r, sin(f) * cos(a) * r, cos(f) * cos(a) * r]; }), null, RIGID, L, LID);
    for (let i = 0; i < 7; i++) { const a = (i / 6 - .5) * 2.0, f = -PI * .30, r = EYER * 1.10, p = [sin(a) * r, sin(f) * cos(a) * r, cos(f) * cos(a) * r]; add(tube([[p[0] * .98, p[1] * .98, p[2] * .98], [p[0] * 1.22, p[1] * 1.28, p[2] * 1.24], [p[0] * 1.55, p[1] * 1.22, p[2] * 1.42]], .030, 4, 6), null, RIGID, L, DARK); }
    // a long ear, hollow like a leaf: it bends halfway up
    const ear = back => surf(12, 18, (u, v) => { const x = u * 2 - 1, w = .70 * sin(PI * min(1, v * .90 + .10) ** .72) ** .8 * (1 - .15 * v) + .05, y = v * 4.5, cup = (1 - x * x) * .42 * (1 - v * .55), q = back ? -.05 : 0; return [x * w, y, -cup + q + .10 * sin(v * 5)]; }), wf = (x, y) => { const t = max(0, min(1, (y - 1.5) / 1.5)); return t * t * (3 - 2 * t); }; const B = s > 0 ? EARL : EARR; add(ear(false), null, RIGID, B, EARIN, wf); add(ear(true), null, RIGID, B, BRASS, wf); add(ringZ(.34, .09, 0, 18, 6), X(T(0, .10, -.12), RX(PI / 2)), RIGID, B, BRASS);
    // whiskers and a small tuft at the cheek
    for (let i = 0; i < 4; i++) add(tube([[s * .38, -.10 - i * .05, 1.72 - i * .08], [s * (1.0 + i * .06), -.05 - i * .13, 1.70 - i * .10], [s * (1.75 + i * .05), -.30 - i * .22, 1.35 - i * .14]], .014, 3, 7), null, RIGID, HEAD, WIRE); for (let i = 0; i < 4; i++) { const a = -.35 - i * .38; add(surf(6, 5, (u, v) => { const x = (u * 2 - 1) * .13 * sin(PI * min(1, v + .08)), y = v * .95; return [x, y, .10 * (1 - (u * 2 - 1) ** 2) + v * v * -.18]; }), X(T(s * 1.12, -.10 - i * .20, .10 + i * .10), RY(s * 1.35), RZ(PI + s * a * .2), RX(.75)), RIGID, HEAD, BRASS); }
    // forepaw: a boot with three toes
    const P = s > 0 ? PAWL : PAWR; add(ball([.62, .46, .72], [0, 0, 0], 16, 10), null, RIGID, P, BRASS); add(ringZ(.55, .08, 0, 20, 6), X(T(0, .18, -.50), RX(.35)), RIGID, P, BRASS); add(tube([[0, .10, -.4], [0, .35, -1.2], [0, .30, -2.3]], .50, 12, 8), null, RIGID, P, BRASS);
    for (let i = -1; i < 2; i++) { add(ball([.24, .24, .34], [i * .36, -.12, .58 - abs(i) * .08], 10, 7), null, RIGID, P, BRASS); add(ball([.06, .06, .17], [i * .38, -.20, .92 - abs(i) * .08], 7, 5), null, RIGID, P, DARK); }
  }
  for (let i = 0; i < 3; i++) add(ringZ(.60 - i * .16, .045, 0, 24, 5, { wide: 1 }), X(T(0, 1.18 + i * .02, -.45 + i * .42), RX(PI / 2 - .10 + i * .18), S(1, .62, 1)), RIGID, HEAD, BRASS); // engraved crown
  // ---- haunch: one great round plate like a shield, and the foot beneath it. +X is outward
  add(ball([.62, 1.55, 1.75], [0, 0, 0], 22, 14), null, RIGID, HAUNCH, BRASS); for (let i = 0; i < 3; i++) add(ringZ(1.22 - i * .36, .055, 0, 30, 5), X(T(.42 + i * .10, 0, 0), RY(PI / 2), S(1, .92, 1)), RIGID, HAUNCH, BRASS); add(ball([.16, .22, .22], [.62, 0, 0], 12, 8), null, RIGID, HAUNCH, DARK);
  add(ball([.52, .36, 1.15], [0, 0, .5], 14, 9), null, RIGID, FOOT, BRASS); for (let i = -1; i < 2; i++) add(ball([.20, .20, .28], [i * .30, -.05, 1.58 - abs(i) * .1], 8, 6), null, RIGID, FOOT, BRASS);
  // ---- the tuft at the end of the tail: leaves of brass round a small lamp. +Z is away from the tail
  add(ball(.26, [0, 0, .25], 12, 8), null, RIGID, TUFT, BALL); for (let k = 0; k < 11; k++) { const a = k / 11 * TAU, out = k % 2 ? .62 : .42, L = k % 2 ? 1.25 : 1.6; add(surf(5, 7, (u, v) => { const x = (u * 2 - 1) * .16 * sin(PI * (v * .92 + .08)), r = .10 + out * sin(v * 2.0), q = .07 * (1 - (u * 2 - 1) ** 2); return [cos(a) * (r + q) - sin(a) * x, sin(a) * (r + q) + cos(a) * x, -.1 + v * L]; }), null, RIGID, TUFT, BRASS); }
  // ---- the bed: a round basket with a cushion in it. Its middle is the top of the cushion
  const RB = 7.3; add(surf(72, 9, (u, v) => { const a = u * TAU, r = RB * (.16 + .86 * sin(v * PI * .5) ** .8), y = -1.75 + 2.05 * v ** 2.4; return [sin(a) * r, y, cos(a) * r]; }), null, RIGID, BED, WICKER);
  add(surf(84, 9, (u, v) => { const a = u * TAU, b = v * TAU, tw = .10 * sin(u * TAU * 21 + b * 2), r = RB + .12 + cos(b) * (.34 + tw); return [sin(a) * r, .42 + sin(b) * (.34 + tw), cos(a) * r]; }), null, RIGID, BED, WICKER);
  add(surf(56, 10, (u, v) => { const a = u * TAU, r = v * (RB - .18), puff = .30 * (1 - v ** 6) - .55 * Math.exp(-((r - 4.0) ** 2) / 3.2) - .10 * abs(sin(a * 7)) * v * v * (1 - v ** 8); return [sin(a) * r, puff + .10, cos(a) * r]; }), null, RIGID, BED, PILLOW);
  for (let k = 0; k < 4; k++) { const a = TAU * (k + .5) / 4; add(ringZ(.42, .10, 0, 16, 6), X(T(sin(a) * (RB + .15), .75, cos(a) * (RB + .15)), RY(a)), RIGID, BED, BRASS); add(grid(6, 16, (u, j, v) => [u * TAU, v, 0]), null, ROPE, k, CORD); }
  const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', pos, 3); f('normal', nrm, 3); f('uv', uv, 2); f('aB', aB, 4); g.setIndex(idx); return g;
}
const SPINE = /* glsl */`
vec4 sp(float x){int i=int(min(floor(x),${POINTS - 2}.));float f=x-float(i);vec4 a=uP[max(i-1,0)],b=uP[i],c=uP[i+1],d=uP[min(i+2,${POINTS - 1})];return .5*(2.*b+(c-a)*f+(2.*a-5.*b+4.*c-d)*f*f+(3.*b-a-3.*c+d)*f*f*f);}
void frame(float x,out vec4 p,out vec3 t,out vec3 u,out vec3 o){p=sp(x);t=normalize(sp(min(x+.06,${POINTS - 1}.)).xyz-sp(max(x-.06,0.)).xyz+1e-5);int i=int(min(floor(x),${POINTS - 2}.));vec3 n=mix(uN[i],uN[i+1],x-float(i));o=normalize(cross(t,n));u=cross(o,t);}`;
const VERT = /* glsl */`
float mode=aB.x;vMat=aB.w;vK=vec4(position,aB.z);vS=0.;
if(mode<.5){vec4 p;vec3 t,u,o;frame(position.x,p,t,u,o);float th=position.y,c=cos(th),q=sin(th),br=uFx.x*smoothstep(.8,3.,position.x)*smoothstep(8.6,6.,position.x);vec3 rd=u*c+o*q;float belly=1.-.10*smoothstep(-.3,-1.,c),r=max(p.w*(1.+.075*br)*belly+position.z*min(1.,p.w),.01);pos=p.xyz+rd*r;nrm=normalize(rd+t*normal.x*1.1);vK=vec4(position.x,c,normal.y,q);vS=br;}
else if(mode<1.5){vec4 p;vec3 t,u,o;frame(position.x,p,t,u,o);float v=position.y,br=uFx.x*smoothstep(.8,3.,position.x)*smoothstep(8.6,6.,position.x),th=mix(-1.15,1.75,min(v/.72,1.)),fall=max(v-.72,0.)/.28,ed=abs(uv.x-.5)*2.,wv=sin(position.x*5.2)*.5+sin(position.x*11.+1.)*.25,r=p.w*(1.+.075*br)+.38+.05*wv*(.3+fall);vec3 rd=u*cos(th)+o*sin(th);
pos=p.xyz+rd*r+o*fall*(.10+.10*wv+.05*sin(uTime*.9+position.x))-vec3(0.,1.,0.)*fall*(1.05+.12*wv);nrm=normalize(mix(rd,o,fall)+t*cos(position.x*5.2)*.35*(.3+fall));vK=vec4(position.x,v,ed,0.);}
else if(mode<2.5){int b=int(aB.y+.5);mat4 m=uB[b];vec4 w=m*vec4(position,1.);vec3 n=mat3(m)*normal;if(aB.z>0.){mat4 k=uB[b+1];w=mix(w,k*vec4(position,1.),aB.z);n=mix(n,mat3(k)*normal,aB.z);}pos=w.xyz;nrm=normalize(n);}
else{int k=int(aB.y+.5);vec3 a=uRa[k].xyz,b=uRb[k].xyz,d=b-a;float L=length(d),t=position.y;d/=L;vec3 u=normalize(cross(d,vec3(.31,.02,.95))),v=cross(d,u),rd=u*cos(position.x)+v*sin(position.x);pos=a+(b-a)*t-vec3(0.,1.,0.)*sin(t*PI)*L*.045+rd*.13;nrm=rd;vK=vec4(position.x,t*L,0.,0.);}`;
const SURF = /* glsl */`
int k=int(vMat+.5);float n=vnoise(vObj*3.1+vMat),m=vfbm(vPos*1.7),f=sat(dot(s.normal,V));vec3 au=mix(vec3(.90,.50,.14),vec3(.50,.22,.055),smoothstep(.35,.75,m)),ver=vec3(.10,.34,.29);
if(k==0){float c=vK.y,w=vK.z,x=vK.x,ang=atan(vK.w,c);float seam=smoothstep(.20,.0,w),lip=smoothstep(.80,.97,w),rib=pow(.5+.5*cos(ang*14.),18.)*(1.-lip)*step(.2,c),riv=smoothstep(.10,.05,length(vec2(fract(ang*14./6.2832+.5)-.5,(w-.88)*1.6)));
 float under=smoothstep(-.25,-.75,c);vec3 hide=mix(vec3(.16,.06,.035),vec3(.30,.13,.07),vnoise(vec3(x*3.,ang*3.,1.)));
 s.albedo=mix(au*mix(.22,.80,smoothstep(.0,.75,w)),ver*.5,(seam*.7+rib*.4)*smoothstep(.3,.7,n)*.7);s.albedo=mix(s.albedo,vec3(1.,.70,.30),lip*.85);s.albedo=mix(s.albedo,hide,under);s.metal=mix(.82,.0,under);s.rough=mix(mix(.36,.55,m),.26,lip);s.rough=mix(s.rough,.8,under);s.normal=normalize(s.normal+(vec3(m,vnoise(vPos*6.),vnoise(vPos*6.+7.))-.5)*.20);
 s.albedo*=1.-.45*rib;s.emissive=mix(uGlowC,vec3(1.,.30,.08),uFx.y)*seam*seam*(.03+.55*max(vS,0.)+1.3*uFx.y)*(1.-under)*smoothstep(9.5,6.,x)+au*pow(1.-f,3.)*.22*(1.-under)+vec3(1.,.55,.2)*riv*.05;}
else if(k==1){vec2 q=vec2((vK.x-2.5)/3.9*9.,vK.y*6.);vec2 id=floor(q),g=fract(q);float h=h12(id+3.),h2=h12(id+9.);vec3 c1=uCloth,c2=vec3(.62,.10,.08),c3=vec3(.82,.62,.34),c4=vec3(.06,.20,.34),c=h<.28?c1:h<.52?c2:h<.78?c3:c4;float pat=h2<.33?step(.5,fract((g.x+g.y)*3.)):h2<.66?smoothstep(.20,.16,length(fract(g*2.)-.5)):step(.6,fract(g.x*4.))*step(.6,fract(g.y*4.));c=mix(c,h2<.5?c*.45:mix(c,vec3(.9,.8,.6),.6),pat*.75);
 vec2 e=min(g,1.-g);float ed=min(e.x,e.y),st=smoothstep(.10,.07,ed)*smoothstep(.03,.05,ed)*step(.4,fract((e.x<e.y?g.y:g.x)*7.));float puff=smoothstep(.0,.28,ed),hem=smoothstep(.93,.95,vK.y)+smoothstep(.96,.975,vK.z)+smoothstep(.03,.015,vK.y);float wv=.5+.5*sin(q.x*70.)*sin(q.y*70.);
 s.albedo=mix(c*(.55+.45*puff),vec3(.95,.86,.66),st);s.albedo=mix(s.albedo,vec3(.80,.52,.20),sat(hem));s.albedo*=.75+.35*wv*(1.-smoothstep(14.,30.,vDepth));s.metal=.0;s.rough=.92;s.sss=.35;s.emissive=s.albedo*.035;}
else if(k==2){float wear=smoothstep(.2,.8,m);s.albedo=mix(au,ver,smoothstep(.62,.85,n)*.35);s.metal=.82;s.rough=mix(.30,.50,wear);s.normal=normalize(s.normal+(vec3(m,vnoise(vPos*7.),vnoise(vPos*7.+7.))-.5)*.12);float fr=smoothstep(.05,.02,abs(fract(vObj.z*2.3+.2*sin(vObj.x*3.))-.5))*smoothstep(-.2,.3,vObj.y);s.albedo*=1.-.35*fr;s.emissive=uGlowC*(.05*fr);}
else if(k==3){s.albedo=mix(vec3(.62,.30,.14),vec3(.90,.56,.24),pow(1.-f,2.));float ln=smoothstep(.10,.04,abs(fract(vUv.y*5.)-.5));s.albedo*=1.-.35*ln;s.metal=.7;s.rough=.34;}
else if(k==4){vec3 q=normalize(vObj-uEyeAt*vec3(sign(vObj.x),1.,1.));if(aTuft>.5){s.albedo=vec3(.2);s.emissive=mix(uGlowC,vec3(1.,.8,.5),.4)*(.6+2.5*uFx.y+.5*uFx.x);}else{vec3 g=normalize(vec3(uGaze.x*sign(1.),uGaze.y,1.));vec3 ax=normalize(vec3(sign(vObj.x)*.56,.04,.82)+vec3(uGaze.x,uGaze.y,0.)*.35);float r=acos(clamp(dot(q,ax),-1.,1.)),pu=mix(.20,.40,uFx.z),ir=.82;float sp=.5+.5*sin(atan(q.y,q.x*sign(vObj.x)-.6)*26.);vec3 hot=mix(vec3(1.,.50,.07),vec3(1.,.10,.03),uFx.y);
 s.albedo=vec3(.05,.03,.02);s.rough=.06;s.metal=0.;float iris=smoothstep(ir,ir-.06,r)*smoothstep(pu,pu+.07,r);s.emissive=hot*iris*(.7+.8*sp)*(1.1+1.4*uFx.y)+hot*.08+vec3(1.)*smoothstep(.13,.07,length(vec2(q.x*sign(vObj.x)-.42,q.y-.42)))*.9;}}
else if(k==5){float x=vUv.x*2.-1.,vein=smoothstep(.10,.02,abs(abs(x)-.42*sin(vUv.y*3.))) +smoothstep(.06,.0,abs(x));float ex=abs(x);s.albedo=mix(vec3(.17,.035,.035),vec3(.52,.18,.12),smoothstep(.1,.85,ex))*(.75+.5*n);s.albedo=mix(s.albedo,vec3(.80,.44,.16),smoothstep(.84,.90,ex));s.metal=.15;s.rough=.55;s.sss=.3;s.emissive=mix(uGlowC,vec3(1.,.45,.25),.5)*(vein*(.05+.9*uFx.w))*(1.-smoothstep(.8,.9,ex));}
else if(k==6){s.albedo=vec3(.045,.032,.035);s.metal=.2;s.rough=.22;}
else if(k==7){s.albedo=vec3(.9,.72,.42);s.metal=.9;s.rough=.25;s.emissive=vec3(1.,.7,.35)*.06;}
else if(k==8){float a=vUv.x*72.,b=vUv.y*9.,w=sin(a*PI+floor(b)*PI)*.5+.5,st=abs(fract(b)-.5)*2.;s.albedo=mix(vec3(.10,.055,.03),vec3(.42,.26,.12),w*(1.-st*.6))*(.7+.6*n);s.metal=0.;s.rough=.85;s.normal=normalize(s.normal+vec3(0.,(fract(b)-.5)*.8,0.)+(w-.5)*.4*cross(s.normal,vec3(0.,1.,0.)));}
else if(k==9){vec2 q=vObj.xz;float r=length(q),a=atan(q.x,q.y),btn=smoothstep(.10,.0,abs(fract(a*14./6.2832)-.5)),wv=vnoise(vec3(q*9.,0.));s.albedo=mix(uCloth*.42,uCloth*.24,btn*smoothstep(2.,6.,r))*(.7+.6*wv);s.albedo=mix(s.albedo,vec3(.60,.40,.16),smoothstep(.12,.05,abs(r-6.6)));s.metal=0.;s.rough=.95;s.sss=.3;}
else{float tw=.5+.5*sin(vK.y*16.+vK.x*2.);s.albedo=mix(vec3(.16,.09,.05),vec3(.50,.33,.16),tw);s.metal=0.;s.rough=.9;}`;
let geo = null; const spare = [];
export class Body {
  constructor(G) {
    this.G = G; geo ||= make(); this.p = Array.from({ length: POINTS }, () => new THREE.Vector4()); this.n = Array.from({ length: POINTS }, () => v3(0, 1, 0)); this.b = Array.from({ length: BONES }, () => new THREE.Matrix4()); this.ra = Array.from({ length: 4 }, () => new THREE.Vector4()); this.rb = Array.from({ length: 4 }, () => new THREE.Vector4());
    // fx: breath, anger, how wide the pupils are, how much the ears hear
    this.fx = new THREE.Vector4(0, 0, .5, 0); this.gaze = new THREE.Vector2(); this.glow = new THREE.Color(); this.cloth = new THREE.Color();
    const un = `uniform vec4 uP[${POINTS}],uRa[4],uRb[4],uFx;uniform vec3 uN[${POINTS}],uGlowC,uCloth;uniform mat4 uB[${BONES}];uniform vec2 uGaze;`, w = v => ({ value: v });
    this.mesh = new THREE.Mesh(geo, G.gfx.gMaterial({ name: 'site-sleeper', side: THREE.DoubleSide, attributes: 'in vec4 aB;', varyings: 'float vMat;vec4 vK;float vS;float aTuft;', uniformsGLSL: un, uniforms: { uP: w(this.p), uN: w(this.n), uB: w(this.b), uRa: w(this.ra), uRb: w(this.rb), uFx: w(this.fx), uGaze: w(this.gaze), uGlowC: w(this.glow), uCloth: w(this.cloth) }, vertexHead: SPINE, vertex: VERT + `aTuft=aB.y>${TUFT - .5}&&aB.y<${TUFT + .5}?1.:0.;`, head: `const vec3 uEyeAt=vec3(${EYE.map(x => x.toFixed(3)).join(',')});`, surface: SURF })); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false;
  }
  static take(G) { const b = spare.pop() || new Body(G); G.gfx.gScene.add(b.mesh); b.mesh.visible = true; b.free = false; return b; }
  give() { if (this.free) return; this.free = true; this.G.gfx.gScene.remove(this.mesh); spare.push(this); }
  show(at, r, on = true) { this.mesh.visible = on && at.distanceTo(this.G.gfx.camera.position) < 210 && inView(at, r); return this.mesh.visible; }
  // The same line the shader draws, for what has to sit on the body: place, along, up, outward
  at(x, p, t, u, o) { const P = this.p, i = min(floor(x), POINTS - 2), f = x - i, a = P[max(i - 1, 0)], b = P[i], c = P[i + 1], d = P[min(i + 2, POINTS - 1)]; for (const k of XYZ) { p[k] = .5 * (2 * b[k] + (c[k] - a[k]) * f + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f * f + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f * f); if (t) t[k] = .5 * (c[k] - a[k] + 2 * (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * f + 3 * (3 * b[k] - a[k] - 3 * c[k] + d[k]) * f * f); } if (t) { t.normalize(); o.crossVectors(t, u.lerpVectors(this.n[i], this.n[i + 1], f)).normalize(); u.crossVectors(o, t); } return b.w + (c.w - b.w) * f; }
}
const XYZ = ['x', 'y', 'z'];

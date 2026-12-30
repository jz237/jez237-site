// The turncoat's cloth: one drawing for all its coats, the fallen ones and the buttons it throws. The one hanging outermost is short, the innermost long, so that all three hems are seen.
// coats(G).put(o) shows one for this frame, flush() sends them off. o: { pos, quat, scale, which 0 outer | 1 | 2 inner | 3 a button alone, arms -1 drawn back .. 1 flung forward, wide 0..1 front thrown open, vel (own space), seed,
// tint THREE.Color what strikes it, dyed 0..1 how far that has climbed from the hem, proof 0..1 how much of it is still proof, flash, gone 0..1 eaten away, bare: its two buttons are in the air }
import * as THREE from '../../vendor/three.module.min.js';
const CAP = 40, { sin, cos, PI, pow, abs, max, min, sign } = Math, TAU = PI * 2, FACTS = ['iA', 'iQ', 'iB', 'iC', 'iD', 'iE'];
const mix = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { v = min(1, max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
export const BUTTON = [.30, -.12, .62];
// part: 0 skirt and body, 1 right sleeve, 2 left sleeve, 3 lapels, 4 the two great buttons. stuff: 0 cloth, 1 lining, 2 brass
function build() {
  const P = [], Nn = [], U = [], C = [], I = []; const add = (nu, nv, f, part, stuff, fall = v => v) => { const b = P.length / 3, e = 2e-3, a = new THREE.Vector3(), c = new THREE.Vector3(); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv; P.push(...f(u, v)); const v0 = max(0, v - e), v1 = min(1, v + e), x0 = f(u - e, v), x1 = f(u + e, v), y0 = f(u, v0), y1 = f(u, v1); a.set(x1[0] - x0[0], x1[1] - x0[1], x1[2] - x0[2]); c.set(y1[0] - y0[0], y1[1] - y0[1], y1[2] - y0[2]); a.cross(c).normalize(); Nn.push(a.x || 0, a.y || 0, a.z || 0); U.push(u, v); C.push(part, fall(v, u), stuff, u); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const k = b + j * (nu + 1) + i; I.push(k, k + 1, k + nu + 2, k, k + nu + 2, k + nu + 1); } };
  // the body: round from one front edge to the other, square in the shoulder, narrow in the waist, wide at the hem. y runs 1.14 to -1 and is stretched for the longer ones
  const W = v => v < .16 ? mix(.30, 1.14, ss(0, .16, v)) : v < .55 ? mix(1.14, .80, ss(.16, .55, v)) : mix(.80, 1.42, pow((v - .55) / .45, 1.15)), Dp = v => v < .16 ? mix(.28, .46, ss(0, .16, v)) : v < .55 ? mix(.46, .44, ss(.16, .55, v)) : mix(.44, .98, pow((v - .55) / .45, 1.1)), Yv = v => v < .16 ? mix(1.17, .90, pow(v / .16, 1.6)) : mix(.90, -1, (v - .16) / .84), gap = v => .10 + .30 * ss(.55, 1, v) + .22 * ss(.30, .0, v);
  const skin = k => (u, v) => { const g = gap(v), a = g + u * (TAU - g * 2), fold = 1 + ss(.42, 1, v) * (.085 * cos(a * 11) + .05 * sin(a * 5 + 1)), sx = sin(a), cz = cos(a), sq = pow(abs(sx), .72) * sign(sx); return [sq * W(v) * fold * k, Yv(v) - .10 * pow(abs(sx), 3) * ss(.02, .16, v) * ss(.4, .1, v), cz * Dp(v) * fold * k]; };
  add(64, 20, skin(1), 0, 0); add(48, 14, (u, v) => skin(.955)(1 - u, v), 0, 1);
  // a half belt behind, with two buttons
  add(10, 3, (u, v) => { const a = PI + (u - .5) * 1.5; return [sin(a) * .88, -.02 - v * .20, cos(a) * .53]; }, 0, 2, () => .5);
  for (const s of [1, -1]) {
    // the sleeve hangs from the shoulder, a little away from the body, widening to a great cuff that is turned back
    const arm = t => [s * (1.02 + .34 * t + .05 * sin(t * 3)), .74 - 1.62 * t, .02 + .18 * t * t], R = t => .245 + .05 * t + .03 * sin(t * 14) * (1 - t), tube = (r, t0, t1) => (u, v) => { const t = mix(t0, t1, v), c = arm(t), a = -u * TAU * s; return [c[0] + cos(a) * r(t), c[1] + .06 * cos(a) * s, c[2] + sin(a) * r(t)]; };
    add(20, 14, tube(R, 0, 1), s > 0 ? 1 : 2, 0, v => .2 + v * .7); add(16, 4, (u, v) => tube(t => R(t) * .9, .55, 1)(1 - u, v), s > 0 ? 1 : 2, 1, v => .6 + v * .3); add(20, 4, tube(t => R(t) + .035 + .09 * (1 - (t - .74) / .26), .74, .99), s > 0 ? 1 : 2, 1, v => .75 + v * .2); add(20, 1, tube(t => .43 - (t - .73) * 5, .73, .755), s > 0 ? 1 : 2, 2, () => .75);
    // the lapel: as wide as a sail, turned back so that the lining shows, notched, edged with cord
    const L = (u, v) => { const x0 = .17 + .03 * v, wide = v < .22 ? mix(.30, .52, v / .22) : v < .27 ? mix(.52, .74, (v - .22) / .05) : .74 * pow(1 - (v - .27) / .73, .85), y = 1.18 - v * 1.52; return [s * (x0 + u * wide), y + u * .10, .47 + .16 * ss(0, .5, v) * (1 - u * .55) + .07 * sin(u * PI) - .22 * ss(.25, 0, v)]; };
    add(9, 18, s > 0 ? L : (u, v) => L(1 - u, v), 3, 1, v => v * .5); add(4, 26, (u, v) => { const p = L(1, v), a = u * TAU; return [p[0] + cos(a) * .022, p[1] + sin(a) * .015, p[2] + sin(a) * .022]; }, 3, 2, v => v * .5);
    // epaulette, and the row of small buttons down that edge
    add(12, 5, (u, v) => { const a = u * TAU, r = .26 * (1 - v * v * .999); return [s * (1.03 + cos(a) * r), .90 + .11 * v, sin(a) * r * .9]; }, 0, 2, () => .1); for (let i = 0; i < 9; i++) { const b = i / 8 * PI - PI / 2, x = s * (1.03 + cos(b) * .27), z = sin(b) * .25; add(4, 2, (u, v) => { const a = u * TAU; return [x + cos(a) * .020 + s * .03 * v, .90 - v * .24, z + sin(a) * .020]; }, 0, 2, () => .15); }
    for (let i = 0; i < 3; i++) { const y = -.36 - i * .20, a = .10 + .30 * ss(.55, 1, .16 + (.9 - y) / 1.9 * .84) + .16, v0 = .16 + (.90 - y) / 1.90 * .84, c = [sin(a) * W(v0) * s, y, cos(a) * Dp(v0) + .03]; add(10, 3, (u, v) => { const q = u * TAU, r = .058 * sin(min(1, v * 1.2) * PI * .5 + .001); return [c[0] + cos(q) * r, c[1] + sin(q) * r, c[2] + .035 * (1 - v)]; }, 0, 2, () => v0); }
    // the great button that it throws: a rim, a dish, four holes' worth of cross
    const c = [BUTTON[0] * s, BUTTON[1], BUTTON[2]], prof = v => v < .3 ? [.02 + v / .3 * .07, .012] : v < .5 ? [.09 + (v - .3) * .15, .012 + (v - .3) * .13] : v < .75 ? [.12 + (v - .5) * .12, .038] : [.15 * (1 - (v - .75) * 3.9), -.022]; add(18, 9, (u, v) => { const q = u * TAU, [r, z] = prof(v); return [c[0] + cos(q) * r, c[1] + sin(q) * r, c[2] + z]; }, 4, 2, () => s > 0 ? 0 : 1);
  }
  // the collar stands up behind
  add(24, 5, (u, v) => { const a = .62 + u * (TAU - 1.24), r = .31 + .13 * v; return [sin(a) * r * 1.05, 1.14 + .34 * v * (.65 + .35 * cos((u - .5) * PI)), cos(a) * r]; }, 0, 1, () => 0); add(24, 5, (u, v) => { const a = .62 + (1 - u) * (TAU - 1.24), r = .335 + .13 * v; return [sin(a) * r * 1.05, 1.14 + .34 * v * (.65 + .35 * cos((u - .5) * PI)), cos(a) * r]; }, 0, 0, () => 0);
  const g = new THREE.InstancedBufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); f('position', P, 3); f('normal', Nn, 3); f('uv', U, 2); f('aC', C, 4); g.setIndex(I); return g;
}
const HEAD = /* glsl */`vec3 turnQ(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);} vec3 rx(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x,v.y*c-v.z*s,v.y*s+v.z*c);} vec3 rz(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x*c-v.y*s,v.x*s+v.y*c,v.z);} vec3 ry(vec3 v,float a){float c=cos(a),s=sin(a);return vec3(v.x*c+v.z*s,v.y,-v.x*s+v.z*c);}`;
// iA pos scale | iQ quaternion | iB which, arms, wide, bare | iC tint, dyed | iD proof, flash, gone, seed | iE velocity in its own space
const VERT = /* glsl */`
int part=int(aC.x+.5);float w0=iB.x,h=aC.y,sd=iD.w;vA=aC;
if(w0>2.5){float s=aC.w*0.+h;vec3 c=vec3(mix(${BUTTON[0].toFixed(3)},-${BUTTON[0].toFixed(3)},h),${BUTTON[1].toFixed(3)},${BUTTON[2].toFixed(3)});if(part!=4||h>.5)pos=vec3(0.);else pos=(pos-c)*4.;}
else{
 if(part==4&&iB.w>.5)pos=vec3(0.,0.,-.2);
 float girth=1.-.085*w0,len=1.+.36*w0;if(part==0&&pos.y<.55)pos.y=.55+(pos.y-.55)*(.86+.34*w0);pos.xz*=girth;nrm.y*=1.;(void)len;
 float dr=h*h;if(part==1||part==2){float sg=part==1?1.:-1.;vec3 pv=vec3(1.02*sg*girth,.74,.02);float a=iB.y,b=.10*sin(uTime*1.7+sd*20.+sg);pos-=pv;float t=smoothstep(.2,.9,h);
   pos=rz(pos,sg*(.10+.55*abs(a)+.35*iB.z+.05*sin(uTime*2.3+sd*9.)));pos=rx(pos,-a*1.75*(a>0.?1.:.72)+b*t);nrm=rx(rz(nrm,sg*(.10+.55*abs(a)+.35*iB.z)),-a*1.75*(a>0.?1.:.72));pos+=pv;pos.z*=1.;pos*=vec3(1.-.02*w0,1.,1.);}
 else{float sg=pos.x>0.?1.:-1.;float front=smoothstep(.1,.7,pos.z)*smoothstep(1.1,.5,pos.y);if(part!=4||true){float o=iB.z*front*(.25+.75*dr);vec3 p2=pos-vec3(sg*.85*girth,0.,0.);p2=ry(p2,sg*o*1.25);pos=mix(pos,p2+vec3(sg*.85*girth,0.,0.),front);}
   float ang=atan(pos.x,pos.z);pos.xz*=1.+dr*(.05*sin(ang*3.+uTime*2.1+sd*30.)+.035*sin(ang*7.-uTime*3.7+sd*11.));pos+=-clamp(iE.xyz*.030,-.9,.9)*dr+vec3(0.,0.,.05*sin(uTime*1.9+sd*17.+pos.y*2.)*dr);if(part==3)pos.z+=.07*(1.-w0*.3)+.10*iB.z*uv.x;}
}
pos=turnQ(iQ,pos*iA.w)+iA.xyz;nrm=turnQ(iQ,nrm);M=mat4(1.);vB=iB;vT=iC;vD=iD;`.replace('(void)len;', 'pos.y+=0.*len;');
const SURF = /* glsl */`
int stuff=int(vA.z+.5);float w0=vB.x,h=vA.y,far=smoothstep(45.,10.,vDepth);vec2 q=vUv;if(vD.z>.001){float d=vnoise(vec3(q*8.,vD.w*30.+vA.x))*.7+vnoise(vec3(q*27.,3.))*.3;if(d<vD.z*1.15)discard;s.emissive+=vT.rgb*4.*smoothstep(.08,0.,d-vD.z*1.15);}
float nv=sat(dot(s.normal,V)),n1=vnoise(vec3(q*vec2(9.,5.),w0*7.));vec3 em=vec3(0.);
// three cloths: night blue with a chalk stripe, oxblood in herringbone, and an old gold that is all vines
vec3 c;if(stuff==0){vec2 g=vec2(q.x*46.,q.y*22.);if(w0<.5||w0>2.5){float st=smoothstep(.10,.03,abs(fract(q.x*30.)-.5));c=mix(vec3(.060,.085,.165),vec3(.60,.62,.60),st*.55*far+.02);}
 else if(w0<1.5){float zz=abs(fract(q.y*26.+abs(fract(q.x*16.)-.5)*3.)-.5);c=mix(vec3(.255,.045,.050),vec3(.42,.11,.085),smoothstep(.20,.30,zz)*far);}
 else{float vn=abs(sin(q.x*50.+sin(q.y*16.)*1.8));float lf=smoothstep(.55,.75,vnoise(vec3(q.x*26.,q.y*17.,2.)));c=mix(vec3(.52,.37,.15),vec3(.13,.20,.13),max(smoothstep(.22,.06,vn),lf*.8)*far);}
 c*=.80+.4*n1;s.rough=.82;s.sss=.18;s.metal=0.;float rim=pow(1.-nv,3.);c+=c*rim*1.1;}
else if(stuff==1){vec3 a=w0<.5?vec3(.62,.44,.20):w0<1.5?vec3(.46,.50,.52):vec3(.40,.16,.14);float dm=smoothstep(.42,.62,vnoise(vec3(q*vec2(17.,13.),5.)));c=a*(.62+.38*dm)*(.8+.3*n1);s.rough=.34+.3*dm;s.sss=.2;}
else{c=vec3(.96,.66,.28)*(.75+.35*vnoise(vPos*7.));s.metal=1.;s.rough=.25;}
if(!gl_FrontFacing)c*=.6;
// what strikes it climbs from the hem, thread by thread. What it is proof against covers it whole, and goes out from the hem up
float y=h,dy=vT.w,pf=vD.x,wv=.05*sin(q.x*40.)+.04*vnoise(vec3(q*30.,1.));float up=smoothstep(1.-dy*.75-.03,1.-dy*.75+.05,y+wv)*step(.01,dy);float net=smoothstep(.16,.05,abs(fract((q.x+q.y*.35)*38.)-.5))+smoothstep(.16,.05,abs(fract((q.x-q.y*.35)*38.)-.5));float hemline=smoothstep(.945,.96,y)*(stuff==0?1.:0.);
c=mix(c,c*.35+vT.rgb*.42,up*(stuff==2?.2:.8));em+=vT.rgb*up*(.30+1.7*net*far+hemline*1.5);float pr=smoothstep(1.-pf,1.-pf-.10,y+wv-.02)*step(.01,pf);em+=vT.rgb*pr*(.10+.95*net*mix(.5,1.,far)+.8*pow(1.-nv,2.));
c=mix(c,vec3(.9,.62,.27),hemline*.7);em+=vec3(1.,.72,.34)*hemline*.05;em+=mix(vec3(1.,.95,.88),vT.rgb,.35)*vD.y*(.9+2.2*pow(1.-nv,2.));s.albedo=c;s.emissive+=em;
`;
const made = new WeakMap(), V = new THREE.Vector3();
export function coats(G) {
  let S = made.get(G); if (S) return S; const g = build(), A = {}; for (const n of FACTS) { A[n] = new THREE.InstancedBufferAttribute(new Float32Array(CAP * 4), 4); A[n].setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, A[n]); } g.instanceCount = 0;
  const m = new THREE.Mesh(g, G.gfx.gMaterial({ name: 'coat', side: THREE.DoubleSide, attributes: 'in vec4 aC,iA,iQ,iB,iC,iD,iE;', varyings: 'vec4 vA; vec4 vB; vec4 vT; vec4 vD;', vertexHead: HEAD, vertex: VERT, surface: SURF })); m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.name = 'coat'; G.gfx.gScene.add(m); let n = 0;
  S = { mesh: m, tris: g.index.count / 3, put(o) { if (n >= CAP) return; const f = (k, a, b, c, d) => A[k].setXYZW(n, a, b, c, d), t = o.tint; f('iA', o.pos.x, o.pos.y, o.pos.z, o.scale); f('iQ', o.quat.x, o.quat.y, o.quat.z, o.quat.w); f('iB', o.which, o.arms || 0, o.wide || 0, o.bare ? 1 : 0); f('iC', t.r, t.g, t.b, o.dyed || 0); f('iD', o.proof || 0, o.flash || 0, o.gone || 0, o.seed || 0); const v = o.vel || V.set(0, 0, 0); f('iE', v.x, v.y, v.z, 0); n++; }, flush() { g.instanceCount = n; m.visible = n > 0; if (n) for (const k of FACTS) A[k].needsUpdate = true; n = 0; }, clear() { n = 0; g.instanceCount = 0; m.visible = false; } }; made.set(G, S); return S;
}

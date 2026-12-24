// Road signs, each made the way its time made signs.
import * as THREE from 'three';
import { U, mat, v3, LANE } from './common.js';
import { merge } from './world.js';
const u = value => ({ value });
const box = (w, h, d, x = 0, y = 0, z = 0) => { const q = new THREE.BoxGeometry(w, h, d); q.translate(x, y, z); return q; };
const SD = `uniform sampler2D tS;vec3 sd(vec2 uv){return texture2D(tS,uv).xyz;}float ed(float d,float px){return smoothstep(.5-px,.5+px,d);}float beamY(vec3 p){float h=smoothstep(1.4,7.,p.y);return mix(1.18,.42,h)*(.86+.28*vn(p.xy*vec2(.55,.8)))*mix(.88,1.,smoothstep(0.,.012,abs(fract(p.x/1.22+.31)-.5)));}`;
const pxw = `float px=clamp(fwidth(d.x)*.75,.004,.35);`;

/** Fluorescent-orange prismatic sheeting over aluminium, black screened legend. */
function sheeting(t, w, h, o = {}) {
  return mat({
    uniforms: { tS: u(t), uGain: (o.gain = u(o.g || 9)), uRL: (o.rl = u(0)) }, uni: SD + 'uniform float uGain,uRL;', side: THREE.DoubleSide,
    vert: 'vC=vec4(position,normal.z);',
    surf: `vec2 m=(vUv-.5)*vec2(${w.toFixed(2)},${h.toFixed(2)});vec3 d=sd(vUv);${pxw}if(d.z<.5)discard;
 float face=step(.5,vC.w);float near_=smoothstep(7.,1.2,length(vP-uCam));
 float ink=max(ed(d.x,px),ed(d.y,px));
 // sheeting: sealed hexagonal cells, laid in 1.2 m rolls, a few of them bruised
 vec2 q=m*vec2(230.,200.);vec2 r_=vec2(1.,1.732);vec2 a=mod(q,r_)-r_*.5,b=mod(q-r_*.5,r_)-r_*.5;vec2 g=dot(a,a)<dot(b,b)?a:b;vec2 ga=abs(g);float hx=max(dot(ga,vec2(.5,.866)),ga.x);float cell=smoothstep(.40,.47,hx);vec2 cid=q-g;float ch=h21(cid);
 float grime=fbm(m*vec2(3.1,1.1)+7.);float run=smoothstep(.55,.9,fbm(vec2(m.x*9.,m.y*.7)+3.))*smoothstep(-.2,.5,m.y/${h.toFixed(2)}+.4);
 float scr=smoothstep(.988,.996,vn(vec2(m.x*3.+m.y*40.,m.y*1.3)))*.5;float edge=smoothstep(.5,.62,d.z);
 vec3 org=vec3(1.,.225,.012)*(.93+.14*grime);org=mix(org,org*.55,run*.35);org=mix(org,org*.90,cell*near_*.6);
 // screened ink sits on top: a hair of relief and brush-thin pinholes
 float pin=near_*step(.992,h21(floor(m*620.)));ink*=1.-pin*.7;
 s.al=mix(org*.85,vec3(.012),ink);s.r=mix(.32,.42,ink);s.cl=${o.old ? '0.' : '.5'}*(1.-ink);${o.old ? 's.r=.85;s.al=mix(s.al,mix(vec3(.30,.20,.13),vec3(.09,.045,.025),fbm(m*5.)),smoothstep(.50,.72,fbm(m*vec2(1.3,1.9)+4.)+.25*vn(m*17.))*.8);ink*=1.-.55*smoothstep(.45,.7,fbm(m*3.+9.));' : ''}
 s.n=normalize(s.n+vec3((vn(m*2.3)-.5)*.05,(vn(m*2.3+9.)-.5)*.05,0.)+vec3(g*.022*near_*(1.-ink),0.));
 vec3 L;vec3 E=headAt(vP,L)*headShadow(vP+s.n*.05);float obs=pow(max(dot(L,V),0.),3.);
 float ret=(1.-ink)*(1.-.45*run)*(1.-cell*.35*near_)*(1.-scr)*mix(1.,.72+.5*ch,near_);
 s.em=face*E*org*ret*uGain*obs*beamY(vP);${o.leg ? `s.al=mix(s.al,vec3(.80,.80,.76)*(.9+.1*vn(m*60.)),ink);s.em+=face*E*vec3(.86,.87,.84)*ink*obs*beamY(vP)*(1.-.4*run)*uGain*${(o.leg).toFixed(1)};` : ''}float own=uRL>0.?carShadow(vP,jit):1.;s.em+=face*org*(1.-ink)*uEnvI*textureLod(uEnv,s.n,6.).rgb*.20*mix(1.,own,.9);if(uRL>0.)s.em+=face*uLCol*org*ret*uRL*own;
 s.al=mix(vec3(.42,.43,.44)*(.8+.3*vn(m*60.)),s.al,face*edge);if(face*edge<.5){s.m=.9;s.r=.42;}`
  });
}
const steel = () => mat({ attr: '', uni: '', surf: `vec2 q=vec2(vP.x+vP.z,vP.y);float sp=vn(q*38.)*.6+vn(q*140.)*.4;float rust=smoothstep(.62,.80,fbm(q*vec2(6.,2.2)))*.7;s.al=mix(vec3(.46,.47,.48)*(.75+.4*sp),vec3(.20,.075,.03),rust);s.m=1.-rust*.8;s.r=mix(.42,.9,rust);` });
const timber = tex => mat({ uniforms: { tA: u(tex.wood.diff), tN: u(tex.wood.nor) }, uni: 'uniform sampler2D tA,tN;', surf: `vec2 q=vec2(vP.x+vP.z,vP.y)*.8;vec3 a=texture2D(tA,q.yx).rgb;s.al=a*a*.9;s.n=tn(tN,q.yx,s.n,normalize(cross(vec3(0.,1.,.01),s.n)+1e-4),1.);s.r=.75-.25*uWet;` });

function bolts(list, z) { const L = []; for (const [x, y, r = .022] of list) { const a = new THREE.CylinderGeometry(r, r, .012, 6); a.rotateX(Math.PI / 2); a.translate(x, y, z + .010); const w = new THREE.CylinderGeometry(r * 1.55, r * 1.6, .004, 20); w.rotateX(Math.PI / 2); w.translate(x, y, z + .002); L.push(a, w); } return merge(L); }

export function buildSigns(tex) {
  const T = tex.sign, S = {}; const st = steel(), tm = timber(tex);
  const make = (name, w, h, bottom, o = {}) => {
    const g = new THREE.Group(); const fm = sheeting(T[name], w, h, o); const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 1, 1), fm); f.position.set(0, bottom + h / 2, .014); const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), fm); back.position.set(0, bottom + h / 2, .006); g.add(f, back);
    const posts = o.posts || [0]; for (const x of posts) { const m = new THREE.Mesh(o.wood ? box(.14, bottom + h * .96 + 1.2, .09) : box(.10, bottom + h * .97 + 1.2, .07), o.wood ? tm : st); m.position.set(x, (bottom + h * .96 - 1.2) / 2, -.045); g.add(m); }
    if (o.rails) for (const y of o.rails) { const m = new THREE.Mesh(box(w * .97, .07, .045), st); m.position.set(0, bottom + h * y, -.0); g.add(m); }
    const B = []; for (const x of posts) for (const y of o.bolts || [.12, .88]) B.push([x + (o.bx || 0), bottom + h * y]); g.add(new THREE.Mesh(bolts(B, .014), st)); g.userData = { gain: o.gain }; g.visible = false; S[name] = g; return g;
  };
  make('loop', 2.75, 2.75, 1.15, { posts: [0], wood: true, bolts: [.16, .84], g: 10 });
  make('person', 9.6, 4.0, 1.9, { posts: [-3.1, 3.1], rails: [.2, .8], bolts: [.1, .5, .9], g: 11 });
  make('city', 17.92, 6.4, 2.4, { posts: [-6.2, 0, 6.2], rails: [.15, .5, .85], bolts: [.08, .5, .92], g: 13 });
  // Chapter 8: letters cut right through the plate
  {
    const w = 5.2, h = 1.896, b = 1.5; const g = new THREE.Group(); const m = mat({ uniforms: { tS: u(T.bylight) }, uni: SD, side: THREE.DoubleSide, vert: 'vC=vec4(position,normal.z);', surf: `vec2 m=(vUv-.5)*vec2(${w.toFixed(2)},${h.toFixed(2)});vec3 d=sd(vUv);${pxw}if(d.z<.5)discard;if(d.x>.5)discard;float lip=smoothstep(.40,.495,d.x);vec3 org=vec3(1.,.25,.018);float bd=ed(d.y,px);s.al=mix(org*.62,vec3(.02),bd);s.al=mix(s.al,vec3(.6,.58,.55),lip*.6);s.m=lip*.8;s.r=.35;s.n=normalize(s.n+vec3((vn(m*2.)-.5)*.05,(vn(m*2.+4.)-.5)*.05,0));s.em=org*(1.-bd)*(textureLod(uEnv,s.n,5.5).rgb*uEnvI*.30+uLCol*.006)+uLCol*lip*.10;` });
    for (const z of [.012, 0, -.012]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); f.position.set(0, b + h / 2, z); g.add(f); }
    for (const x of [-1.9, 1.9]) { const p = new THREE.Mesh(box(.10, b + 1.1, .07), st); p.position.set(x, b / 2 - .45, -.05); g.add(p); } g.visible = false; S.bylight = g;
  }
  // an overhead gantry with an amber lamp matrix
  {
    const w = 40, h = 10, b = 6.8; const g = new THREE.Group(); const uOn = u(1);
    const m = mat({ uniforms: { tS: u(T.every), uOn }, uni: SD + 'uniform float uOn;', side: THREE.DoubleSide, vert: 'vC=vec4(position,normal.z);', surf: `vec2 m=(vUv-.5)*vec2(${w.toFixed(1)},${h.toFixed(1)});float P_=.118;vec2 c=(floor(m/P_)+.5)*P_;vec2 f=(m-c)/P_;vec3 d=texture2D(tS,c/vec2(${w.toFixed(1)},${h.toFixed(1)})+.5).xyz;float lit=smoothstep(.49,.53,d.x);float h0=h21(floor(m/P_));lit*=step(.006,h0)*(.86+.14*h0);float r=length(f);float px=length(fwidth(m))/P_;float dot_=mix(smoothstep(.36,.22,r)*2.35,.60,smoothstep(.35,1.1,px));
 s.al=vec3(.008);s.r=.35;float lens=smoothstep(.40,.34,r)*(1.-smoothstep(.3,1.,px));s.n=normalize(s.n+vec3(f*lens*.8,0.));vec3 am=mix(vec3(1.,.36,.03),vec3(1.,.62,.22),smoothstep(.2,.0,r)*(1.-smoothstep(.3,1.,px)));s.em=step(.5,vC.w)*uOn*lit*am*dot_*5.2;s.em+=step(.5,vC.w)*uOn*(1.-lit)*vec3(1.,.36,.03)*.004;` });
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); f.position.set(0, b + h / 2, .26); g.add(f); const bk = new THREE.Mesh(box(w + .3, h + .3, .5), mat({ surf: 's.al=vec3(.03);s.r=.5;' })); bk.position.set(0, b + h / 2, 0); g.add(bk);
    const tr = []; for (const x of [-20.8, 20.8]) for (const z of [-.75, -.1]) { const c = new THREE.CylinderGeometry(.24, .30, 18.6, 16); c.translate(x, 8.6, z - .5); tr.push(c.toNonIndexed()); }
    for (const y of [8.2, 15.4]) for (const z of [-.75, -.1]) { const c = new THREE.CylinderGeometry(.13, .13, 41.6, 12); c.rotateZ(Math.PI / 2); c.translate(0, y, z - .5); tr.push(c.toNonIndexed()); }
    for (let i = 0; i < 14; i++) { const x = -20.8 + 41.6 * (i + .5) / 14; const c = new THREE.CylinderGeometry(.06, .06, 7.8, 8); c.rotateZ((i & 1 ? 1 : -1) * .39); c.translate(x, 11.8, -.6); tr.push(c.toNonIndexed()); }
    g.add(new THREE.Mesh(merge(tr), st)); g.visible = false; g.userData = { uOn }; S.every = g;
  }
  // letters made of nothing but light: slices through a glow, no face, no post
  {
    const w = 26, h = 5.2; const g = new THREE.Group(); const uA = u(0), uW = u(0); const N = 14;
    const m = mat({ uniforms: { tS: u(T.light), uA, uW }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, noShadow: true, noFog: true, uni: SD + 'uniform float uA,uW;', vert: 'vC=vec4(position,0.);', surf: `s.al=vec3(0.);s.ao=0.;s.r=1.;`, post: `float d=sd(vUv).x;float core=smoothstep(.47,.56,d);float rim=exp(-pow(abs(d-.5)*9.,1.4));float halo=smoothstep(.0,.5,d);float fl=.82+.22*vn(vec2(vUv.x*60.,uClock*.6));c=vec3(1.,.90,.74)*uA*fl*(core*.42+rim*.42+halo*halo*.020)*${(14 / N).toFixed(3)}*.9;` });
    for (let i = 0; i < N; i++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); f.position.set(0, 4.6, -i * .055); f.renderOrder = 15; f.userData = { castHead: false, castLight: false }; g.add(f); } g.visible = false; g.userData = { uA, uW }; S.light = g;
  }
  // ---------- the signs of the earlier miles
  const panel = (name, w, h, bottom, m, o = {}) => { const g = new THREE.Group(); for (const [z, k] of [[.016, 1], [0, 0]]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h, o.seg || 1, o.seg || 1), m); f.position.set(0, bottom + h / 2, z); g.add(f); } for (const x of o.posts || []) { const pw = o.pw || .10; const q = new THREE.Mesh(box(pw, bottom + h * .97 + 1.2, pw * .7), o.wood ? tm : st); q.position.set(x, (bottom + h * .97 - 1.2) / 2, -.05 - pw * .3); g.add(q); } if (o.rails) for (const y of o.rails) { const q = new THREE.Mesh(box(w * .97, .07, .045), st); q.position.set(0, bottom + h * y, -.022); g.add(q); } if (o.bolts) { const B = []; for (const x of o.bx || o.posts) for (const y of o.bolts) B.push([x, bottom + h * y]); g.add(new THREE.Mesh(bolts(B, .018), st)); } g.visible = false; S[name] = g; return g; };
  const face = (name, w, h, surf, o = {}) => mat({ side: THREE.DoubleSide, uniforms: { tS: u(T[name]), ...(o.uniforms || {}) }, uni: SD + (o.uni || ''), vert: 'vC=vec4(position,normal.z);' + (o.vert || ''), surf: `vec2 m=(vUv-.5)*vec2(${w.toFixed(2)},${h.toFixed(2)});vec3 d=sd(vUv);${pxw}if(d.z<.5)discard;float face=step(.5,vC.w);float near_=smoothstep(7.,1.2,length(vP-uCam));` + surf });
  // the title: plain black letters on bare aluminium, mill marks and all
  panel('title', 15, 5.625, 2.1, face('title', 15, 5.625, `float ink=ed(d.x,px);float seam=smoothstep(.006,.002,abs(fract(m.x/3.+.5)-.5)*3.);float br=vn(vec2(m.x*1.2,m.y*420.))*.6+vn(vec2(m.x*5.,m.y*1500.))*.4;float spg=vn(m*1.7)*.5+vn(m*6.)*.3+vn(m*19.)*.2;float run=smoothstep(.6,.95,fbm(vec2(m.x*5.,m.y*.5)));s.al=mix(vec3(.60,.61,.62)*(.80+.25*spg)*(1.-.30*run),vec3(.010),ink);s.m=mix(1.,0.,ink);s.r=mix(.34+.12*br+.10*spg,.38,ink);s.n=normalize(s.n+vec3((vn(m*.9)-.5)*.035,(vn(m*.9+7.)-.5)*.035+(br-.5)*.06*near_,0));s.al*=1.-.7*seam;vec3 L;vec3 E=headAt(vP,L)*headShadow(vP+s.n*.06);s.em+=face*(1.-ink)*E*vec3(.62,.63,.64)*.16*(.75+.4*spg)*(1.-.35*run);s.em+=face*ink*E*.0016;`), { posts: [-5.6, -1.9, 1.9, 5.6], pw: .16, rails: [.12, .5, .88], bolts: [.07, .3, .5, .7, .93] });
  // a milestone: V-cut capitals, green paint three thousand winters old, lichen
  {
    const g = new THREE.Group(); const shp = new THREE.Shape(); shp.moveTo(-.72, -.6); shp.lineTo(.72, -.6); shp.lineTo(.70, 1.55); shp.quadraticCurveTo(.66, 2.02, 0, 2.06); shp.quadraticCurveTo(-.66, 2.02, -.70, 1.55); const q = new THREE.ExtrudeGeometry(shp, { depth: .30, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 5, curveSegments: 24 });
    const m = mat({ side: THREE.DoubleSide, uniforms: { tS: u(T.stone), tK: u(tex.rock.diff), tN: u(tex.rock.nor) }, uni: SD + 'uniform sampler2D tK,tN;', vert: 'vC=vec4(position,normal.z);P+=N*(vn(position.xy*3.)+vn(position.yz*3.+4.)-1.)*.035;', surf: `vec2 uv=(vC.xy-vec2(0.,1.02))/1.46+.5;float f=step(.6,vC.w)*step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);vec2 q=vC.xy*.9+vC.z;vec3 k=texture2D(tK,q).rgb;s.al=k*k*vec3(.95,.92,.86)*.75;s.n=tn(tN,q,s.n,normalize(cross(vec3(0.,1.,.01),s.n)+1e-4),.9);s.r=.82-.25*uWet;float pit=vn(vC.xy*46.);s.al*=.75+.4*pit;
 if(f>.5){float e=.0012;float c=sd(uv).x;vec2 gr=vec2(sd(uv+vec2(e,0.)).x-sd(uv-vec2(e,0.)).x,sd(uv+vec2(0.,e)).x-sd(uv-vec2(0.,e)).x);float in_=smoothstep(.49,.53,c);vec2 gd=gr/max(length(gr),1e-4);s.n=normalize(mix(s.n,normalize(vec3(gd*1.55,.62)+vec3(vn(vC.xy*60.+gd*3.)-.5,vn(vC.xy*60.+4.)-.5,0.)*.45),in_));float paint=in_*smoothstep(.22,.55,fbm(vC.xy*13.)+.18);s.al=mix(s.al*mix(1.,.55,in_),vec3(.035,.20,.075)*(.7+.6*pit),paint);s.ao*=mix(1.,.55,in_);s.al*=mix(1.,.55,in_*smoothstep(.62,.80,c));}
 float li=smoothstep(.60,.70,fbm(vC.xy*4.2+9.));s.al=mix(s.al,mix(vec3(.34,.36,.20),vec3(.42,.24,.06),step(.55,vn(vC.xy*7.)))*(.7+.5*pit),li*.75*(1.-f*.6));float moss=smoothstep(.55,.0,vC.y+.35*vn(vC.xy*9.));s.al=mix(s.al,vec3(.035,.055,.018),moss*.8);` }); const o = new THREE.Mesh(q, m); o.position.z = -.2; g.add(o); g.visible = false; S.stone = g;
  }
  // a board lettered by hand: you can see where the brush was loaded and where it ran dry
  panel('wood', 5.6, 1.75, 1.25, face('wood', 5.6, 1.75, `float pl=floor(m.y/.35+.5);float gap=smoothstep(.010,.004,abs(m.y/.35+.5-pl)*.35);vec2 q=vec2(m.x*.55+pl*3.7,m.y*1.4);vec3 a=texture2D(tA,q).rgb;s.al=a*a*vec3(.95,.86,.74);s.n=tn(tN,q,s.n,vec3(1.,0.,0.),1.);float gr=vn(vec2(m.x*4.,m.y*120.+pl*9.));vec3 grn=vec3(.020,.115,.052);float base=smoothstep(.16,.40,fbm(m*vec2(1.6,9.)+pl)+.12*gr);s.al=mix(s.al,grn*(.75+.4*gr),base);
 float ink=ed(d.x,px),bd=ed(d.y,px);float st_=vn(vec2(m.x*5.+m.y*1.2,m.y*85.+m.x*2.))*.55+vn(vec2(m.x*9.,m.y*210.))*.45;float load=.5+.5*sin(m.x*6.3+floor(m.x*1.9)*2.1);float dry=smoothstep(.12,.34,st_+.36*load);float wh=max(ink,bd*.95)*mix(1.,dry,.55)*smoothstep(.10,.28,fbm(m*3.3)+.10);s.al=mix(s.al,vec3(.72,.66,.50)*(.80+.28*st_),wh);s.n=normalize(s.n+vec3(0.,(st_-.5)*.5*wh*near_,0.));s.r=mix(.8,.42,max(base*.6,wh))-.15*uWet;s.al*=1.-.9*gap;`, { uniforms: { tA: u(tex.wood.diff), tN: u(tex.wood.nor) }, uni: 'uniform sampler2D tA,tN;' }), { posts: [-1.9, 1.9], pw: .15, wood: true, bolts: [.12, .88] });
  // porcelain enamel fired on steel. It chips where the bolts were tightened, and rust runs from every chip.
  const enamel = (name, w, h, bolt, o = {}) => face(name, w, h, `float ink=ed(d.x,px),bd=ed(d.y,px);${o.bd === 0 ? 'bd=0.;' : ''}vec2 bc=vec2(${bolt.x.toFixed(2)},${bolt.y.toFixed(2)});vec2 qb=abs(m)-bc;float db=length(qb);float ang=atan(qb.y,qb.x);float cq=db-(.055+.07*vn(vec2(ang*1.7+floor(m.x)*3.,floor(m.y)*5.))+.022*vn(vec2(ang*9.,3.))+.008*vn(vec2(ang*31.,1.)));float ch=smoothstep(.0025,-.0025,cq);float lip=smoothstep(.012,.0,abs(cq-.004))*step(0.,cq);float ring=smoothstep(.05,.0,cq)*step(0.,cq);float e1=min(${(w / 2).toFixed(2)}-abs(m.x),${(h / 2).toFixed(2)}-abs(m.y));ch=max(ch,smoothstep(.004,-.004,e1-.05*smoothstep(.62,.9,vn(m*3.1))));ch=max(ch,smoothstep(.80,.83,vn(m*2.3+5.)*.7+vn(m*9.)*.35));
 vec3 gr_=vec3(.012,.135,.070);vec3 wh=vec3(.80,.79,.72);s.al=mix(gr_,wh,max(ink,bd));s.r=.07+.10*fbm(m*2.);s.cl=1.;float craze=smoothstep(.03,.0,abs(vn(m*7.+vn(m*3.)*3.)-.5))*near_;s.al*=1.-.25*craze;s.n=normalize(s.n+vec3((vn(m*1.3)-.5)*.05,(vn(m*1.3+3.)-.5)*.05,0));
 float halo=smoothstep(.0,.5,vn(m*8.));vec3 rust=mix(vec3(.17,.055,.018),vec3(.035,.026,.024),smoothstep(.35,.65,vn(m*31.)*.6+vn(m*90.)*.4));s.al=mix(s.al,s.al*.45,ring*.5);s.al=mix(s.al,vec3(.010,.012,.014),lip*.85);s.n=normalize(s.n+vec3(normalize(qb+1e-4)*sign(m)*lip*.9,0.));s.al=mix(s.al,rust*(.7+.6*vn(m*160.)),ch);s.n=normalize(s.n+vec3(vn(m*140.)-.5,vn(m*140.+5.)-.5,0.)*ch*.9*near_);s.r=mix(s.r,.85,ch);s.cl*=1.-ch;float drip=0.;for(int i=0;i<4;i++){float yy=bc.y*(i<2?1.:-1.);float xx=bc.x*(mod(float(i),2.)<.5?1.:-1.);float dx=abs(m.x-xx+.03*sin(m.y*9.));drip=max(drip,smoothstep(.07,.0,dx)*step(m.y,yy)*exp((m.y-yy)*1.5));}s.al=mix(s.al,s.al*vec3(.62,.36,.20),drip*.65*vn(vec2(m.x*60.,m.y*2.)));${o.x || ''}`, o);
  panel('orders', 7.2, 2.39, 1.7, enamel('orders', 7.2, 2.39, { x: 3.25, y: .98 }), { posts: [-3.25, 0, 3.25], bolts: [.09, .91], bx: [-3.25, 3.25] });
  const uLit = u(0), uDim = u(1); panel('good', 9.6, 5.4, 1.5, enamel('good', 9.6, 5.4, { x: 4.45, y: 2.42 }, { bd: 0, uniforms: { uLit, uDim }, uni: 'uniform float uLit,uDim;', x: `float keep=ed(d.y,px);vec3 LL;vec3 E=headAt(vP,LL)*headShadow(vP+s.n*.06);s.em+=face*wh*ink*(1.-ch)*(E*.10*mix(1.,.0,0.)*uDim+vec3(1.,.95,.84)*.34*uDim*uLit+vec3(1.,.86,.60)*keep*(1.-uDim)*.95);s.al*=mix(1.,mix(.10,.45,keep*ink),1.-uDim);s.em+=face*(1.-ink)*gr_*vec3(1.,.95,.84)*.55*uLit*mix(.18,1.,uDim);` }), { posts: [-4.45, 4.45], pw: .16, bolts: [.052, .948] }); S.good.userData = { uLit, uDim };
  // neon: bent tube, blacked-out returns, one tired electrode
  { const w = 8.4, h = 2.888, b = 2.6; const uOn = u(0); const g = panel('neon', w, h, b, face('neon', w, h, `s.al=vec3(.012,.018,.016)*(.7+.6*fbm(m*3.));s.r=.45;float t=d.x;float tube=smoothstep(.42,.52,t);float r=clamp((1.-t)/.52,0.,1.);float prof=sqrt(max(1.-r*r,0.));float fl=.90+.10*vn(vec2(uClock*7.,floor(m.x*.8)));float hum=1.-.55*step(.93,vn(vec2(uClock*3.1,2.)))*step(1.9,m.x);float p=uOn*fl*hum;vec3 g_=vec3(.16,1.,.42);s.al=mix(s.al,vec3(.30,.34,.31),tube);s.r=mix(s.r,.06,tube);s.cl=tube;s.em=face*p*(g_*(tube*(1.3+3.2*prof)+pow(d.y,5.)*.16+pow(d.y,1.6)*.018)+vec3(1.)*tube*pow(prof,3.)*1.5);`, { uniforms: { uOn }, uni: 'uniform float uOn;' }), { posts: [-3.2, 3.2], pw: .14, rails: [.1, .9] }); g.userData = { uOn };
    const L = []; for (let i = 0; i < 26; i++) { const c = new THREE.CylinderGeometry(.013, .017, .075, 10); c.rotateX(Math.PI / 2); c.translate(-3.7 + (i % 13) * .62, b + (i < 13 ? .30 : .70) * h + .28 * Math.sin(i * 5.1), .045); L.push(c); } g.add(new THREE.Mesh(merge(L), mat({ surf: 's.al=vec3(.5,.55,.55);s.r=.1;s.cl=1.;' }))); const tr = new THREE.Mesh(box(.5, .32, .2), st); tr.position.set(3.2, b - .5, -.1); g.add(tr); }
  // white means now
  const wsheet = (name, w, h, o = {}) => { const m = sheeting(T[name], w, h, o); for (const k of [m, m.userData.shadow]) k.fragmentShader = k.fragmentShader.replace('vec3 org=vec3(1.,.225,.012)*(.93+.14*grime);', `vec3 org=vec3(${o.c || '.86,.87,.85'})*(.90+.16*grime);`); return m; };
  panel('today', 5.03, 2.0, 1.75, wsheet('today', 5.03, 2.0, { g: .8 }), { posts: [-1.6, 1.6], rails: [.2, .8], bolts: [.10, .90] });
  panel('nobody', 8.4, 6.016, 2.3, wsheet('nobody', 8.4, 6.016, { g: 8, c: '1.,.225,.012' }), { posts: [-2.9, 2.9], pw: .15, rails: [.12, .5, .88], bolts: [.06, .35, .65, .94] });
  // the oldest sign there will ever be: orange gone to chalk, still standing
  panel('theend', 8.4, 3.5, 2.0, wsheet('theend', 8.4, 3.5, { g: 1.2, c: '.66,.27,.10', old: 1 }), { posts: [-2.6, 2.6], pw: .13, rails: [.2, .8], bolts: [.10, .5, .90] });
  const bo = { g: 5, c: '1.,.24,.012' }; panel('blank', 6.4, 4.0, .46, wsheet('blank', 6.4, 4.0, bo), { posts: [-2.1, 2.1], pw: .12, rails: [.2, .8], bolts: [.08, .92] }); S.blank.userData = { gain: bo.gain, rl: bo.rl };
  // ---------- small boards, one phrase each, read in rhythm as you pass: the only voice the film has
  const LOOK = { bare: { c: '.60,.61,.62', g: .55 }, green: { c: '.012,.17,.075', g: 5, leg: 1.1 }, white: { c: '.86,.87,.85', g: 1.2 }, orange: { c: '1.,.225,.012', g: 8 } };
  const small = (n, look, w = 4.6, asp = 460 / 1280, b = 1.25) => { const h = w * asp; const o = { ...LOOK[look] }; panel(n, w, h, b, wsheet(n, w, h, o), { posts: [-w * .30, w * .30], pw: .10, wood: look !== 'bare', bolts: [.12, .88] }); S[n].userData = { gain: o.gain }; };
  for (const n of ['d1', 'd2', 'd4']) small(n, 'bare', 5.2); for (const n of ['y1', 'y2', 'y3']) small(n, 'green', 4.2); for (const n of ['y4', 'y5']) small(n, 'green', 3.2, 460 / 900); for (const n of ['l1', 'l2']) small(n, 'green', 5.4); for (const n of ['t1', 't2', 'n1']) small(n, 'white', 5.2); small('o1', 'orange', 6.4); for (const n of ['q1', 'q2', 'q3']) small(n, 'orange', 3.7, 540 / 1280, .95); small('s1', 'green', 4.2); panel('s2', 6.2, 6.2 * 460 / 1536, .12, wsheet('s2', 6.2, 6.2 * 460 / 1536, { g: 1.2, c: '.66,.27,.10', old: 1 }), { posts: [], pw: .1, bolts: [.12, .88], bx: [-2.6, 2.6] });
  { const g = new THREE.Group(); [['k1', 'green'], ['k2', 'white'], ['k3', 'orange']].forEach(([n, l], i) => { small(n, l, 4.8, 460 / 1280, 1.0); const q = S[n]; delete S[n]; q.visible = true; q.position.y = (2 - i) * 1.80; if (i < 2) q.children.forEach((c, k) => { if (k > 1 && c.geometry.type === 'BoxGeometry') c.visible = false; }); g.add(q); }); g.visible = false; S.key = g; }
  const all = new THREE.Group(); for (const k in S) all.add(S[k]); all.traverse(o => { o.frustumCulled = false; });
  return { group: all, S };
}

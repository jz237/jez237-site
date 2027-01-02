// The Weeping Garden breathes. Its water climbs and sinks through the rooms in long breaths; geysers throw whatever flies over them at the roof;
// bell flowers drink lamplight and give it back once; drowned flowers open when the water leaves them. The great plants stand here too, and the rain falls here, both ways.
// For others (the Gardener): G.twists.current.k is how full the hollow is (0..1), .level where the water stands, .hold(k) keeps it at a height and .hold(null) lets it breathe again.
import * as THREE from '../../../vendor/three.module.min.js';
import { clamp, damp, rng } from '../../core/noise.js';
import { shape, shapeFar } from '../../world/props-geo.js';
import { Batch, inView } from '../../world/props-batch.js';
import { VOLUME } from '../../render/glsl.js';
import { LAMP_GLSL, LAMP_UNIFORMS } from '../../render/particles.js'; import { say, PLAIN } from '../signs-say.js';
const BUD = say('fire', 'Shoot it awake', { who: 'task' }), LOTUS_OPEN = say('fire', 'Shoot or touch it', { who: 'task' }), EBB = say('shut', 'Wait for low tide');
const V = () => new THREE.Vector3(), UP = V().set(0, 1, 0), A = V(), B = V(), C = V(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), TAU = Math.PI * 2, ease = t => t * t * (3 - 2 * t), $ = (r, g, b) => new THREE.Color(r, g, b);
const LOW = -5, HIGH = 18, CALM = .22, BREATH = [['low', 24], ['rise', 14], ['high', 22], ['fall', 14]]; // metres below and above the level in the map; where it rests during the last fight; seconds
const ROSE = $(1, .30, .56), LEAF = $(.55, 1, .40), GOLD = $(1, .66, .26), SEA = $(.20, 1, .62), WHITE = $(.86, 1, .92);
const ROOT = 0, PAD = 1, CAP = 2, BELL = 3, LOTUS = 4, RAFT = 5, VENT = 6, SHOAL = 7, SOFT = { kindle: .5, nova: .6 }, SINGERS = { mote: 1, cantor: 1, canticle: 1, chorister: 1 }; // fire is weak under water, and nothing that sings can be heard there
// What stands where: k shape, v variants, n how many, s size, y [lowest, highest] n.y, stand, gap to its own kind, room: clear metres it needs ahead of it, wide: share of its size kept off the flight lanes
const GROW = [
  { id: BELL, k: 'bellflower', v: 2, n: 9, min: 5, s: [15, 27], y: [-1, -.5], stand: 'hang', gap: 34, wide: .30, share: .60, far: 230 },
  { id: ROOT, k: 'rootrank', v: 3, n: 17, s: [15, 36], y: [-1, -.45], stand: 'hang', gap: 25, wide: .33, share: .60, far: 230, solid: 1 },
  { id: PAD, k: 'padshelf', v: 3, n: 26, s: [9, 20], y: [-.55, .55], stand: 'wall', gap: 17, wide: .5, share: .5, far: 200 },
  { id: CAP, k: 'rosecap', v: 2, n: 15, s: [7, 17], y: [.45, 1], stand: 'up', gap: 20, wide: .42, share: .5, far: 210, solid: 1 },
  { id: CAP, k: 'rosecluster', v: 2, n: 34, s: [2.6, 7.5], y: [-.2, 1], stand: 'lean', gap: 9, wide: .5, share: .5, far: 160 }];
export function createTide(G) {
  const gfx = G.gfx, S = { items: [], lamps: [], solid: [], bells: [], lotus: [], vents: [], rafts: [], shoals: [] }, batches = new Map(), ship = { value: new THREE.Vector4(0, -999, 0, 0) }; let level = null, L = null, base = 0, mat, jetMat, rain, rings, on = false, seed = null;
  const T = { parts: S, k: 0, level: 0, moving: 0, held: null, hold(k) { T.held = k; } }; let at = 0, clock = 0, wet = false, mine = null, loop = null, drip = 0, far = 0, near = [];
  // ---- how the great plants look ----
  const garden = () => mat ||= gfx.gMaterial({
    name: 'garden', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, attributes: 'in vec4 aA,aB,aI;', varyings: 'vec4 vI; vec4 vD;', uniformsGLSL: 'uniform vec4 uShip; uniform vec4 uLiquid;', uniforms: { uShip: ship, uLiquid: gfx.U.uLiquid },
    vertex: /* glsl */`vI=aI; float zone=aB.w,along=aA.w; if(zone>9.5){zone-=10.; float o=smoothstep(0.,1.,clamp(aI.w*1.35-.35*fract(color.z*7.13),0.,1.)); pos=mix(position,aA.xyz,o); nrm=normalize(mix(normal,aB.xyz,o)+1e-4);}
 if(zone>6.5){ float a=aA.y+uTime*aB.x*(1.+.3*sin(uTime*.3+aA.y)); vec3 t=vec3(-sin(a),0.,cos(a)),sd=vec3(cos(a),0.,sin(a)); float wag=.030*sin(uTime*9.*aB.x*3.+position.z*42.+aA.y*9.)*smoothstep(.02,-.10,position.z); pos=vec3(cos(a)*aA.x,aA.z+.10*sin(a*2.+aA.y),sin(a)*aA.x)+(t*position.z+vec3(0.,position.y,0.)+sd*(position.x+wag))*aA.w; nrm=normalize(sd*normal.x+vec3(0.,normal.y,0.)+t*normal.z); }
 vD=vec4(along,vUv.x,vUv.y,zone);`,
    world: /* glsl */`float sz=length(M[1].xyz),K=floor(aI.z+.01),soft=color.x,ph=vSeed*31.; w.xz+=vec2(sin(uTime*.52+ph),cos(uTime*.43+ph*1.7))*sz*max(-pos.y,0.)*(K>2.5&&K<3.5?.030:K<.5?.006:0.);
 if(soft>0.){ w.xyz+=vec3(sin(uTime*.9+ph+w.y*.3+color.z*9.),sin(uTime*1.1+ph+w.x*.2)*.6,cos(uTime*.8+ph+w.z*.3))*soft*sz*.010; vec3 aw=w.xyz-uShip.xyz; float dd=length(aw),push=smoothstep(8.5+uShip.w*.06,2.,dd)*soft; w.xyz+=normalize(aw+vec3(0.,-2.2,0.))*push*min(5.5,sz*.34); }`,
    surface: /* glsl */`
float zone=vD.w,al=vD.x,lit=vI.y,open=vI.w,K=floor(vI.z+.01),id=vCol.z,shade=vCol.y; vec3 n=s.normal,air=giAt(vPos),rose=uGlow2,leaf=uGlow; float nv=sat(dot(n,V)),edge=1.-nv,wetK=smoothstep(1.5,-1.5,vPos.y-uLiquid.x); vec3 pn=vec3(vnoise(vPos*2.7),vnoise(vPos*2.7+17.),vnoise(vPos*2.7+41.))-.5;
if(zone<.5){ // root: long fibres, moss in the hollows, light climbing inside
 float f=vnoise(vec3(vD.y*34.+id*40.,vPos.y*.55,id*9.)),g=vnoise(vec3(vD.y*90.,vPos.y*1.3,id*31.)),mo=smoothstep(.50,.74,vnoise(vPos*.42+9.)+.25*n.y);
 s.albedo=mix(vec3(.050,.034,.026),vec3(.30,.205,.125),f*.65+g*.35)*mix(.62,.85,step(1.2,shade)); s.albedo=mix(s.albedo,mix(vec3(.03,.08,.02),vec3(.14,.24,.05),g),mo*.85); s.rough=mix(.42,.95,mo); s.normal=normalize(n+vec3(f-.5,0.,g-.5)*.85+pn*.3); s.sss=.15+.5*mo;
 float vein=smoothstep(.80,.93,f)*(1.-mo),run=pow(.5+.5*sin(vPos.y*.34-uTime*1.3+id*20.),7.); s.emissive=leaf*lit*vein*(.05+.95*run+.35*uBeat);
}else if(zone<1.5){ // leaf: light comes through it, and its veins fork toward the rim
 float r=al,q=vD.y,lv=r<.36?9.:r<.68?18.:36.,v0=abs(fract(q*lv+.5)-.5)*2.,ve=smoothstep(.16+.10*r,.02,v0)*(1.-.35*r),net=smoothstep(.10,.0,abs(vnoise(vec3(vPos.xz*2.6,id*9.))-.5))*.5,rim=smoothstep(.90,.985,r),mott=vnoise(vec3(vPos.xz*.75,id*13.));
 vec3 lf=mix(vec3(.012,.085,.034),vec3(.13,.34,.060),mott*.55+.45*r*r); lf=mix(lf,vec3(.50,.17,.24),rim*.75+.35*smoothstep(.62,.8,mott)*r); s.albedo=mix(lf,vec3(.42,.56,.22),ve*.6)*(1.-.35*net); s.rough=.20+.25*mott; s.sss=1.; s.normal=normalize(n+vec3(ve-.5,0.,net-.25)*.30+pn*.14);
 s.emissive=lf*giAt(vPos-n*3.5)*1.15*(1.-ve*.35)+leaf*lit*(ve*(.050+.42*pow(.5+.5*sin(r*7.-uTime*1.1+id*9.),6.))+.02*net)+rose*rim*lit*.10;
}else if(zone<2.5){ // petal
 float v=al,q=vD.y,st=abs(fract(q*(K>3.5?9.:36.))-.5)*2.,vn=smoothstep(.75,1.,st)*(1.-v*.55),bl=vfbm(vec3(q*9.,v*3.,id*7.)); vec3 bud,wide,g; bool in_=!gl_FrontFacing;
 if(K<3.5){ bud=mix(vec3(.050,.030,.13),vec3(.22,.085,.30),v*v); wide=mix(vec3(.86,.66,.40),vec3(.90,.82,.74),smoothstep(.2,.9,v)); wide=mix(wide,vec3(.88,.36,.50),smoothstep(.80,1.,v)*.8); g=mix(vec3(1.,.62,.20),vec3(1.,.50,.42),smoothstep(.45,1.,v)); }
 else{ bud=mix(vec3(.16,.26,.10),vec3(.55,.20,.32),v); wide=mix(vec3(.95,.84,.72),vec3(.92,.30,.52),smoothstep(.25,1.,v)); g=mix(vec3(1.,.70,.32),rose,smoothstep(.0,.6,v))*.42; }
 s.albedo=mix(bud,wide,open)*(.72+.42*bl)*(1.-.30*vn); s.rough=.34; s.sss=1.; s.normal=normalize(n+vec3(st-.5,0.,bl-.5)*.22); float run=pow(.5+.5*sin(v*8.-uTime*1.6+id*9.),4.);
 float seam=K<3.5?smoothstep(.22,.03,abs(fract(q*6.+.5)-.5)*2.):0.; s.albedo=mix(s.albedo,vec3(.50,.34,.62),seam*(1.-open)*.6);
 s.emissive=s.albedo*giAt(vPos-n*3.)*.8+mix(vec3(.46,.24,1.),g,open)*lit*(mix((seam*.55+vn*.10)*(.12+.88*run)+.012,(.030+.60*pow(1.-v,2.2)+.34*vn*(.35+.65*run)+.30*smoothstep(.93,1.,v))*(in_?1.7:.42),open)+edge*edge*edge*.12);
}else if(zone<3.5){ // cap: skin over a lamp
 float ribs=.5+.5*cos(vD.y*6.2832*18.+sin(al*7.+id*9.)*.5),mot=vfbm(vObj*6.+id*5.),br=.78+.22*sin(uTime*.8+id*20.+ph_),run=pow(.5+.5*sin(al*9.-uTime*1.5+id*12.),5.),thin=pow(ribs,2.5)*smoothstep(.10,.75,al);
 s.albedo=mix(mix(vec3(.085,.010,.040),vec3(.34,.045,.13),mot),vec3(.80,.30,.36),thin*.55+.35*smoothstep(.93,1.,al)); s.rough=.16+.30*mot; s.sss=1.; s.normal=normalize(n+pn*.12+(ribs-.5)*.20*V); s.emissive=mix(vec3(1.,.16,.34),rose,mot)*lit*br*(.018+thin*(.10+.55*al*al+.40*run)+.55*smoothstep(.90,1.,al)+.10*edge*edge*edge);
}else if(zone<4.5){ // lit flesh: gills, stems, throats, stamens
 float gl=.5+.5*cos(vD.y*6.2832*44.),br=.80+.20*sin(uTime*.8+id*20.+ph_); vec3 h=K<.5?mix(leaf,vec3(.7,1.,.45),.3):K>5.5?mix(leaf,vec3(.4,1.,.8),.55):K>2.5?vec3(1.,.70,.30):rose; if(shade>1.5){ float in2=sat((al-.55)/.45); s.albedo=mix(vec3(.13,.10,.055),vec3(.02,.03,.012),smoothstep(.1,.6,in2))*(.5+.8*gl); if(K>5.5)s.albedo=h*.25; s.emissive=h*lit*(.012+(K<.5?1.5*pow(in2,3.):1.9*in2*in2))*(.55+.45*gl)*(1.+.8*uBeat); }
 else if(shade<.7){ s.albedo=mix(vec3(.46,.12,.20),vec3(.98,.66,.62),gl); s.emissive=mix(rose,vec3(1.,.56,.42),.35)*lit*br*(.06+.85*gl*gl)*mix(1.35,.45,al); }
 else{ s.albedo=mix(vec3(.80,.60,.54),vec3(.92,.44,.50),al*2.)*(.75+.5*vnoise(vec3(vD.y*22.,vPos.y*1.2,id*7.))); s.albedo*=mix(vec3(.34,.22,.22),vec3(1.),smoothstep(.0,.26,al)); s.emissive=h*lit*br*(.010+.17*smoothstep(.14,.36,al)*(.6+.4*gl)); if(K>2.5&&K<4.5)s.emissive=h*lit*(.10+1.1*open); } s.rough=.38; s.sss=1.;
}else if(zone<5.5){ vec3 h=K<1.5?mix(leaf,vec3(1.),.35):K>4.5&&K<5.5?rose:vec3(1.,.74,.34); s.albedo=h*.6; s.rough=.08; s.sss=.8; s.emissive=h*(K<1.5?.12+air*2.:vec3(lit*(K>2.5&&K<4.5?.25+3.4*open:1.8))); 
}else if(zone<6.5){ // travertine: rims laid down by the water, one a year
 float b=vnoise(vec3(vPos.xz*.5,vPos.y*7.)),g=vnoise(vPos*3.2); s.albedo=mix(vec3(.36,.30,.21),vec3(.80,.72,.56),b); s.albedo=mix(s.albedo,vec3(.10,.26,.13),smoothstep(.50,.75,g)*.7); s.rough=.12+.3*g; s.normal=normalize(n+pn*.55+vec3(0.,b-.5,0.)*.5); s.emissive=mix(leaf,vec3(.4,1.,.8),.5)*lit*(smoothstep(.45,.95,al)*.18+smoothstep(.60,.70,g)*.05);
}else{ float hd=smoothstep(.1,.9,vD.z); s.albedo=mix(vec3(.10,.30,.26),vec3(.75,.95,.80),hd)*.5; s.rough=.15; s.sss=.8; s.emissive=mix(mix(leaf,vec3(.2,1.,.8),.6),rose,step(.78,id))*lit*(.12+.85*hd*hd)*(.75+.25*sin(uTime*2.+id*40.)); }
s.albedo*=1.-.35*wetK; s.emissive+=vec3(1.,.8,.6)*vI.x*.5;`.replaceAll('ph_', 'vSeed*6.')
  });
  const batch = (k, sd, f) => { const id = k + sd; let b = batches.get(id); if (!b) batches.set(id, b = new Batch(gfx.gScene, shape(k, sd), garden(), 12, f || 200, shapeFar(k, sd))); return b; };
  // ---- water thrown up ----
  const jets = () => {
    let b = batches.get('jet'); if (b) return b; const g = new THREE.CylinderGeometry(1, 1, 1, 18, 26, true); g.translate(0, .5, 0); const q = g.toNonIndexed(); g.dispose();
    jetMat = gfx.fxMaterial({ name: 'geyser', attributes: 'in vec4 aI;', varyings: 'vec4 vI; vec3 vL;', vertexHead: VOLUME + LAMP_GLSL, uniformsGLSL: LAMP_UNIFORMS, uniforms: { uLampPos: gfx.U.uLampPos, uLampDir: gfx.U.uLampDir, uLampCol: gfx.U.uLampCol },
      vertex: /* glsl */`vI=aI; float y=position.y,a=atan(position.z,position.x),r=mix(.30,.70,pow(y,.7))+1.1*pow(y,4.)*aI.x; r*=1.+.16*sin(a*3.+y*9.-uTime*9.+aI.w*20.)*y+.09*sin(a*7.-y*16.-uTime*15.); r*=mix(.75,1.,aI.x); pos.xz=position.xz*r; pos.y=y*max(aI.x,.16)+.05*pow(y,6.)*sin(a*5.+uTime*7.)*aI.x; vec3 wp=(M*vec4(pos,1.)).xyz; vL=giAt(wp)*2.2+lampAt(wp);`,
      fragment: /* glsl */`float y=vUv.y,p=vI.x,f=abs(dot(normalize(vNrm.xz+1e-4),normalize(V.xz+1e-4))); vec2 q=vec2(vUv.x*7.,y*5.*(.4+p)); float a=vnoise(vec3(q.x*2.,q.y*1.4-uTime*(2.+7.*p),vI.w*9.)),b=vnoise(vec3(q.x*6.,q.y*4.-uTime*(4.+13.*p),vI.w*5.)),foam=smoothstep(.40,.80,a*.62+b*.46+.05*p); foam*=foam*(3.-2.*foam)*smoothstep(1.02,.55,y+.45*a*y); float body=smoothstep(.02,.65,f)*mix(pow(1.-y,2.2)*.8,smoothstep(1.,.72,y),smoothstep(.1,.5,p))*smoothstep(0.,.03,y)*soft(1.6)*smoothstep(1.5,6.,vDepth);
vec3 g=mix(uGlow,vec3(.45,1.,.85),.6); float idle=1.-smoothstep(.05,.35,p); body*=mix(.55+.45*smoothstep(.0,.5,b),1.,.4); c.rgb=(min(vL,vec3(1.4))*(.05+.42*foam)+g*(.05+.40*foam)*pow(1.-y,2.)*min(vI.y,1.6))*body*mix(1.,.55,idle); c.a=body*(.10+.55*foam)*(1.-idle*.85);` });
    b = new Batch(gfx.fScene, q, jetMat, 8, 190); batches.set('jet', b); return b;
  };
  // ---- the rain ---- every drop is worked out from its number and the clock, so it costs nothing but its drawing
  const drops = () => {
    if (rain) return; const quad = () => { const g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(2, 2); for (const k in p.attributes) g.setAttribute(k, p.attributes[k]); g.setIndex(p.index); return g; }, u = { uLampPos: gfx.U.uLampPos, uLampDir: gfx.U.uLampDir, uLampCol: gfx.U.uLampCol, uLiquid: gfx.U.uLiquid }, ug = LAMP_UNIFORMS + 'uniform vec4 uLiquid; uniform float uPx;', px = { value: .001 };
    rain = new THREE.Mesh(quad(), gfx.fxMaterial({ name: 'rain', vertexHead: VOLUME + LAMP_GLSL, uniformsGLSL: ug, uniforms: { ...u, uPx: px }, varyings: 'vec3 vL; float vUp;',
      vertex: /* glsl */`float id=float(gl_InstanceID),R=30.; vec3 h=h33(vec3(id*1.17+.3,id*.77+5.1,id*.31+2.7)); vec2 xz=h.xz*2.*R; xz=uEye.xz+mod(xz-uEye.xz+R,2.*R)-R; float up=smoothstep(.50,.53,vnoise(vec3(xz*.042,3.))),veil=smoothstep(.36,.62,vnoise(vec3(xz*.11,9.))); up=step(.5,up);
float sp=mix(-(13.+5.*h.y),1.6+2.6*fract(h.y*7.3),up),y=h33(h*71.).x*2.*R+uTime*sp; y=uEye.y+mod(y-uEye.y+R,2.*R)-R; vec3 p=vec3(xz.x,y,xz.y); p.xz+=up*vec2(sin(uTime*1.3+id),cos(uTime*1.1+id*2.))*.22; float ds=distance(p,uEye),fade=smoothstep(R,R*.6,ds)*smoothstep(1.2,3.2,ds)*smoothstep(.0,.8,sdf(p))*veil*step(uLiquid.x,p.y);
vec3 to=(uEye-p)/max(ds,.01),ax=vec3(0.,1.,0.),rt=normalize(cross(ax,to)+1e-4); if(up>.5)ax=normalize(cross(to,rt)); float sz=mix(.011+.007*h.y,.035+.055*h.y*h.y,up),wd=max(sz,ds*uPx*.8); fade*=min(1.,sz/wd+.25); vUp=up; vL=(giAt(p)*mix(5.5,3.,up)+lampAt(p)*mix(3.2,1.2,up)+vec3(.002,.006,.003))*fade; pos=p+rt*position.x*wd+ax*position.y*(up>.5?wd:.34+.20*h.y); if(fade<.01)pos=vec3(0.,-9999.,0.);`,
      fragment: /* glsl */`vec2 q=vUv*2.-1.; if(vUp<.5){ float k=(1.-abs(q.x))*smoothstep(1.,.2,abs(q.y))*(.55-.45*q.y); c.rgb=vL*k*.85; }else{ float r=length(q); if(r>1.)discard; float rim=smoothstep(.45,.95,r)*smoothstep(1.,.93,r),hi=smoothstep(.30,.0,length(q-vec2(-.32,.38))); c.rgb=vL*(rim*1.1+hi*3.+.16)+mix(uGlow,vec3(1.),.4)*(rim*.05+hi*.10)*dot(vL,vec3(1.)); c.a=.10*rim; }` }));
    rings = new THREE.Mesh(quad(), gfx.fxMaterial({ name: 'rain-rings', vertexHead: VOLUME + LAMP_GLSL, uniformsGLSL: ug, uniforms: { ...u, uPx: px }, varyings: 'vec3 vL; float vT;',
      vertex: /* glsl */`float id=float(gl_InstanceID),R=34.,o=h11(id*1.31),t0=uTime*.85+o,cy=floor(t0),t=t0-cy; vec2 h=vec2(h11(id*2.17+cy*7.7),h11(id*3.31+cy*5.1)),xz=h*2.*R; xz=uEye.xz+mod(xz-uEye.xz+R,2.*R)-R; vec3 p=vec3(xz.x,uLiquid.x+.05,xz.y); float ds=distance(p,uEye),veil=smoothstep(.36,.62,vnoise(vec3(xz*.11,9.))),fade=step(.35,sdf(p))*smoothstep(R,R*.5,ds)*veil*(1.-t)*(1.-t); vT=t; vL=(giAt(p+vec3(0.,1.5,0.))*2.4+lampAt(p)*.8+.004)*fade; float sz=.10+1.05*sqrt(t)*(.6+.8*o); pos=p+vec3(position.x,0.,position.y)*sz; if(fade<.01)pos=vec3(0.,-9999.,0.);`,
      fragment: /* glsl */`float r=length(vUv*2.-1.); float w=.07+.08*vT,k=.62*smoothstep(w,.0,abs(r-.86))+.22*smoothstep(w,.0,abs(r-.50))*step(.25,vT)+smoothstep(.22,.0,r)*smoothstep(.16,.0,vT)*3.; c.rgb=vL*k; c.a=.12*k*smoothstep(0.,.02,dot(vL,vec3(1.)));` }));
    for (const m of [rain, rings]) { m.frustumCulled = false; m.renderOrder = 6; m.visible = false; } rain.userData.px = px;
  };
  // ---- planting ----
  const nearest = (x, y, z) => { let b = null, bd = 1e9; for (const n of level.nodeList) { const d = Math.hypot(n.pos[0] - x, n.pos[1] - y, n.pos[2] - z) - n.r; if (d < bd) { bd = d; b = n; } } return b; };
  function plant() {
    const W = G.world, P = W.points, n = P.length / 8, r = rng(level.seed ^ 0x71DE), dens = clamp(gfx.q.props ?? 1, .45, 1), order = new Uint32Array(n); for (let i = 0; i < n; i++) order[i] = i; for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)), t = order[i]; order[i] = order[j]; order[j] = t; }
    const segs = []; for (const e of level.edges) for (let i = 1; i < e.pts.length; i++) segs.push([e.pts[i - 1], e.pts[i]]); for (const c of G.director?.chimes || []) if (c.site?.lines) segs.push(...c.site.lines); const old = G.props.scatter?.items || [];
    const lane = (x, y, z) => { let b = 1e9; for (const [p, q] of segs) { const ax = q[0] - p[0], ay = q[1] - p[1], az = q[2] - p[2], t = clamp(((x - p[0]) * ax + (y - p[1]) * ay + (z - p[2]) * az) / (ax * ax + ay * ay + az * az)); b = Math.min(b, (x - p[0] - ax * t) ** 2 + (y - p[1] - ay * t) ** 2 + (z - p[2] - az * t) ** 2); } return Math.sqrt(b); };
    const keep = [...level.chimes.map(c => [c.pos, 12]), ...level.wells.map(c => [c.pos, 10, 1]), ...level.caches.map(c => [c.pos, 6]), [level.gate?.pos, 20], [level.exitGate?.pos, 20], [level.exit.pos, 10, 1], [level.start.pos, 9]].filter(k => k[0]);
    const barred = (x, y, z, R) => keep.some(([p, d, col]) => (col ? Math.hypot(p[0] - x, p[2] - z) < d + R && Math.abs(p[1] - y) < 45 : Math.hypot(p[0] - x, p[1] - y, p[2] - z) < d + R)), crowded = (x, y, z, size, gap, id) => S.items.some(o => Math.hypot(o.x0 - x, o.y0 - y, o.z0 - z) < (o.id === id ? gap : (o.size + size) * .36)) || old.some(o => o.size > 2.5 && Math.hypot(o.bx - x, o.by - y, o.bz - z) < (o.size + size) * .30);
    for (const E of GROW) {
      const want = Math.max(E.min || 0, Math.round(E.n * dens * clamp(level.nodeList.length / 11, .6, 1))); let got = 0; for (let t = 0, i = Math.floor(r() * n); t < n && got < want; t++, i++) {
        const q = order[i % n] * 8, x = P[q], y = P[q + 1], z = P[q + 2], nx = P[q + 3], ny = P[q + 4], nz = P[q + 5]; if (ny < E.y[0] || ny > E.y[1]) continue; if (E.id !== PAD && E.id !== CAP && y < base + HIGH + 6) continue; if (E.id === PAD && y < base + LOW + 3) continue;
        const wall = E.stand === 'wall', dir = E.stand === 'hang' ? A.set(0, -1, 0) : wall ? A.set(nx, 0, nz).normalize() : E.stand === 'up' ? A.set(nx, ny, nz).lerp(UP, .86).normalize() : A.set(nx, ny, nz).lerp(UP, .45).normalize(); let free = W.raycast(B.set(x + nx * 1.4, y + ny * 1.4, z + nz * 1.4), dir, 80); if (free < 0) free = 80;
        const size = Math.min(E.s[0] + (E.s[1] - E.s[0]) * Math.pow(r(), 1.25) * (got < want * .3 ? 1.6 : 1), E.s[1], (free + 1.4) * E.share); if (size < E.s[0]) continue; const big = E.id === BELL || E.id === ROOT; if (crowded(x, y, z, size, E.gap * (.65 + .5 * size / E.s[1]), E.id)) continue; if (barred(x, y, z, size * .4)) continue;
        // nothing may hang in the way: three spheres along its length keep clear of every lane
        let ok = true; for (const h of [.3, .62, .95]) { const cx = x + dir.x * size * h + (wall ? 0 : 0), cy = y + dir.y * size * h + (wall ? size * .42 : 0), cz = z + dir.z * size * h; if (lane(cx, cy, cz) < 4.2 + size * E.wide * (wall ? .7 : 1)) { ok = false; break; } if (big && h < .9 && W.sd(cx, cy, cz) < size * E.wide * .55) { ok = false; break; } } if (!ok) continue; if (E.id === BELL && (level.warden && Math.hypot(level.warden.pos[0] - x, level.warden.pos[2] - z) < level.warden.r)) continue;
        put(E, r, x, y, z, nx, ny, nz, dir.clone(), size, got++);
      }
    }
    lotuses(r, P, n, order, lane, barred); vents(r, P, n, order, lane, barred); afloat(r, dens); for (const i of S.items) light(i);
  }
  function put(E, r, x, y, z, nx, ny, nz, dir, size, idx) {
    const it = { E, id: E.id, size, x0: x, y0: y, z0: z, dx: dir.x, dy: dir.y, dz: dir.z, m: new THREE.Matrix4(), i: [0, .5, E.id + r() * .9, 0], x: 0, y: 0, z: 0, rad: size * 1.05, hide: false, seat: .5 }, hang = E.stand === 'hang', wall = E.stand === 'wall', yaw = r() * TAU;
    if (hang) { const c = nearest(x, y, z).pos; Q.setFromAxisAngle(UP, E.id === ROOT ? Math.atan2(c[0] - x, c[2] - z) + (r() - .5) * .6 : yaw); } else if (wall) Q.setFromAxisAngle(UP, Math.atan2(-nz, nx)); else Q.setFromUnitVectors(UP, dir).multiply(Q2.setFromAxisAngle(UP, yaw));
    const sink = hang ? .02 : wall ? .03 : .04; it.m.compose(B.set(x - nx * size * sink, y - ny * size * sink, z - nz * size * sink), Q, C.setScalar(size)); it.x = x + dir.x * size * .48; it.y = y + dir.y * size * .48 + (wall ? size * .4 : 0); it.z = z + dir.z * size * .48; S.items.push(it); batch(E.k, 11 + idx % (E.v || 1) * 7, E.far).add(it);
    if (E.id === ROOT) for (const q of [-.27, -.14, 0, .14, .27]) { A.set(q, 0, -.16 * q * q).applyQuaternion(Q); const l = size * (.98 - Math.abs(q) * 1.15) * .92; S.solid.push({ it, x: x + A.x * size, y, z: z + A.z * size, dx: 0, dy: -1, dz: 0, l, r: size * .042 }); }
    if (E.solid && E.id === CAP) S.solid.push({ it, x, y, z, dx: dir.x, dy: dir.y, dz: dir.z, l: size * .74, r: size * .13 }, { it, x: x + dir.x * size * .9, y: y + dir.y * size * .9, z: z + dir.z * size * .9, dx: 0, dy: 1, dz: 0, l: .01, r: size * .33 });
    if (E.id === BELL) { it.open = 0; it.aim = 0; it.warm = 0; it.i[1] = .7; it.lit = .7; const pos = V().set(x, y - size * .62, z); it.t = { pos, radius: size * .24, alive: true, kind: 'prop', prop: true, byHand: true, says: () => it.aim ? PLAIN : BUD, hit: () => { if (it.aim) return 'absorb'; it.warm += .22; it.flash = 1; G.audio.play('lamp', { pos, gain: .3, rate: 1.3 }); return 'worked'; } }; S.bells.push(it); G.targets.push(it.t); }
    return it;
  }
  function lotuses(r, P, n, order, lane, barred) {
    const lo = base + LOW - .5, hi = base + LOW + 12; let got = 0; for (let t = 0; t < n && got < 4; t++) {
      const q = order[t] * 8, x = P[q], y = P[q + 1], z = P[q + 2]; if (P[q + 4] < .72 || y < lo || y > hi || barred(x, y, z, 1) || lane(x, y + 3, z) < 7 || S.items.some(o => Math.hypot(o.x0 - x, o.y0 - y, o.z0 - z) < (o.id === LOTUS ? 46 : o.size * .3 + 6))) continue; if (G.world.sd(x, y + 7, z) < 5.5) continue;
      const it = put({ id: LOTUS, k: 'lotus', v: 1, stand: 'up', far: 170 }, r, x, y, z, P[q + 3], P[q + 4], P[q + 5], A.set(0, 1, 0).clone(), 5.2 + r() * 1.8, got++); it.open = it.aim = 0; it.lit = .5; it.full = true; const pos = V().set(x, y + it.size * .4, z); it.t = { pos, radius: it.size * .34, alive: true, kind: 'prop', prop: true, byHand: true, says: () => !it.full ? PLAIN : it.aim < 1 ? EBB : LOTUS_OPEN, hit: () => { it.flash = 1; if (!it.full) return 'absorb'; if (it.aim < 1) { teach('lotus', 'It is shut against the water', 'Come back when the tide is low.'); return 'absorb'; } gather(it); return 'worked'; } }; S.lotus.push(it); G.targets.push(it.t);
    }
  }
  function vents(r, P, n, order, lane, barred) {
    const warden = level.warden; let got = 0; for (let t = 0; t < n * 2 && got < 7; t++) {
      const q = order[n - 1 - t % n] * 8, x = P[q], y = P[q + 1], z = P[q + 2], calm = t < n; if (P[q + 4] < (calm ? .82 : .70) || barred(x, y, z, 6)) continue; if (warden && Math.hypot(warden.pos[0] - x, warden.pos[2] - z) < warden.r + 6) continue; if (S.vents.some(o => Math.hypot(o.x0 - x, o.y0 - y, o.z0 - z) < 48) || S.items.some(o => Math.hypot(o.x0 - x, o.z0 - z) < o.size * (o.id === ROOT || o.id === BELL ? .4 : .5) + 5 && Math.abs(o.y0 - y) < 70)) continue;
      const room = G.world.raycast(A.set(x, y + 3, z), UP, 90, 2.6); if (room < 30) continue; let bad = false; for (let h = 6; h < room; h += 6) if (G.world.sd(x, y + h, z) < 5) { bad = true; break; } if (bad) continue;
      const size = 3.0 + r() * .7, it = put({ id: VENT, k: 'geyser', v: 1, stand: 'up', far: 190 }, r, x, y, z, 0, 1, 0, A.set(0, 1, 0).clone(), size, got++); it.tall = Math.min(room - 3, 58); it.lit = 1; it.t0 = 3 + r() * 9; it.phase = 'rest'; it.pow = 0; it.jet = { m: new THREE.Matrix4().compose(B.set(x, y + size * .2, z), Q.identity(), C.set(size * 1.5, it.tall, size * 1.5)), x, y: y + it.tall / 2, z, rad: it.tall * .6, i: [0, 1, 0, r()] }; S.vents.push(it); jets().add(it.jet);
    }
  }
  // rafts of leaves that ride the water, and the schools that come with it
  function afloat(r, dens) {
    const W = G.world, s = level.size, o = level.origin, top = base + HIGH, low = base + LOW; let a = 0, b = 0; const wantA = Math.round(26 * dens), wantB = 7;
    for (let t = 0; t < 2600 && (a < wantA || b < wantB); t++) {
      const x = o[0] + r() * s[0], z = o[2] + r() * s[2], d = W.sd(x, top, z), e = W.sd(x, base, z);
      if (a < wantA && Math.max(d, e) > 7) { const size = 2.4 + 4.2 * r() * r(); if (Math.max(d, e) > size + 3 && !S.rafts.some(q => Math.hypot(q.x - x, q.z - z) < (q.size + size) * 1.25)) { const it = { id: RAFT, size, x, y: base, z, rad: size * 1.5, i: [0, .7, RAFT + r() * .9, 0], hide: false, ph: r() * 9, m: new THREE.Matrix4().compose(A.set(x, base, z), Q.setFromAxisAngle(UP, r() * TAU), C.setScalar(size)) }; S.rafts.push(it); batch('waterpad', 11 + a % 2 * 7, 190).add(it); a++; } }
      const y = low + 6 + r() * (HIGH - LOW - 12), f = W.sd(x, y, z); if (b < wantB && f > 9 && !S.shoals.some(q => Math.hypot(q.x - x, q.z - z) < 40)) { const R = Math.min(f - 2.5, 11), it = { id: SHOAL, size: R, x, y, z, y0: y, rad: R * 1.4, i: [0, 0, SHOAL + r() * .9, 0], hide: true, m: new THREE.Matrix4().compose(A.set(x, y, z), Q.identity(), C.setScalar(R)), lp: V().set(x, y, z), col: SEA, power: 90, reach: R + 16, fade: 0 }; S.shoals.push(it); batch('shoal', 11, 120).add(it); b++; }
    }
  }
  function light(i) {
    const E = i.id, up = E === ROOT || E === BELL ? -1 : 1, lamp = E === BELL || E === LOTUS || E === VENT || E === ROOT && i.size > 17 || E === CAP && i.size > 4.6; i.lit ??= E === CAP ? .85 + .4 * Math.min(1, i.size / 12) : E === ROOT ? 1 : .8; i.i[1] = i.lit; if (!lamp) return;
    i.col = E === CAP ? ROSE : E === BELL ? $(.52, .36, 1) : E === LOTUS ? ROSE : E === VENT ? SEA : LEAF; i.lp = V().set(i.x0 + i.dx * i.size * (E === CAP ? .55 : E === BELL ? .9 : E === ROOT ? 1.02 : .8), i.y0 + i.dy * i.size * (E === CAP ? .55 : E === BELL ? .9 : E === ROOT ? 1.02 : .8), i.z0 + i.dz * i.size * (E === CAP ? .55 : E === BELL ? .9 : E === ROOT ? 1.02 : .8)); if (E === CAP) i.lp.y += 0; if (up < 0) i.lp.y -= .6;
    i.power = E === CAP ? 60 + i.size * 17 : E === BELL ? 70 : E === ROOT ? 24 + i.size * 3.4 : 70; i.reach = E === CAP ? 15 + i.size * 1.6 : E === BELL ? 26 : E === ROOT ? 26 : 18; i.glow = E === CAP ? .12 + i.size * .024 : E === ROOT ? .06 + i.size * .004 : .10; gfx.addGlow(i.lp, i.col, i.glow); S.lamps.push(i);
  }
  // ---- rules ----
  const teach = (id, text, sub, tone = 'info') => { const P = G.save.progress.seen ||= {}, k = 'tide-' + id; if (seed.has(id) || P[k] || G.state !== 'play') return; seed.add(id); if (!G.demo) P[k] = 1; G.events.emit('toast', { text, sub, tone, time: 6 }); };
  function collide(p, r, vel) {
    for (let k = 0; k < S.solid.length; k++) {
      const c = S.solid[k]; if (c.it.hide) continue; const x = p.x - c.x, y = p.y - c.y, z = p.z - c.z, t = clamp(x * c.dx + y * c.dy + z * c.dz, 0, c.l), dx = x - c.dx * t, dy = y - c.dy * t, dz = z - c.dz * t, R = c.r + r, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= R * R || d2 < 1e-6) continue;
      const d = Math.sqrt(d2), s = (R - d) / d; p.x += dx * s; p.y += dy * s; p.z += dz * s; const into = vel ? -(vel.x * dx + vel.y * dy + vel.z * dz) / d : 0; if (into > 0) { const q = into * 1.2 / d; vel.x += dx * q; vel.y += dy * q; vel.z += dz * q; }
    }
  }
  function gather(it) { if (!it.full) return; it.full = false; const g = G.pickups.drop, p = B.copy(it.t.pos); G.audio.play('refill', { pos: p, gain: .8 }); G.fx.burst(p, GOLD, 26, 9, { size: .07 }); gfx.wave(p, ROSE, { speed: 30, life: 1.6, strength: .8, wide: 4 }); for (let i = 0; i < 3; i++) g('shard', V().copy(p), V().set(Math.cos(i * 2.1) * 6, 9 + i, Math.sin(i * 2.1) * 6)); g('hull', V().copy(p), V().set(2, 10, -2)); g('light', V().copy(p), V().set(-3, 9, 3)); }
  function bloom(it) {
    it.aim = 1; it.warm = 1; it.flash = 1; const p = B.copy(it.t.pos); G.audio.play('chime-ring', { pos: p, gain: .55, rate: 1.5 }); G.audio.play('refill', { pos: p, gain: .7 }); gfx.wave(p, GOLD, { speed: 38, life: 2.2, strength: 1, wide: 5 }); G.fx.flash(p, GOLD, 320, 34, .8); G.fx.burst(p, GOLD, 40, 10, { size: .07 }); it.col = GOLD; it.power = 230; it.reach = 44; gfx.addGlow(it.lp, GOLD, .55); G.player.refuel(45); for (let i = 0; i < 3; i++) G.pickups.drop('light', V().copy(it.lp), V().set(Math.cos(i * 2.1) * 5, -4, Math.sin(i * 2.1) * 5));
    teach('bell', 'The bell gives the light back', 'Each flower does it once, then stays open to show the way.', 'good');
  }
  function turn(name) { // the moment the water starts to move
    const p = A.set(G.player.pos.x, base, G.player.pos.z), up = name === 'rise'; G.audio.play(up ? 'tide-rise' : 'tide-fall', { gain: .9 }); gfx.wave(p, up ? SEA : LEAF, { speed: 34, life: 4, strength: .8, wide: 8 });
    if (up) teach('rise', 'The tide is rising', 'Low rooms will flood. Under water you are slower, and fire burns weakly.'); else teach('fall', 'The tide draws back', 'Drowned flowers open on the low floors. Fly down and take what they keep.');
  }
  function breathe(dt) {
    const still = G.director?.phase, hold = T.held ?? (still === 'warden' ? CALM : still === 'done' ? T.k : null); let k = T.k; if (hold !== null) { k += clamp(hold - k, -dt * .06, dt * .06); T.moving = Math.abs(hold - k) > .002 ? 1 : 0; clock = 0; at = k > .5 ? 2 : 0; }
    else { const [name, len] = BREATH[at]; clock += dt; if (name === 'rise' || name === 'fall') { const e = ease(clamp(clock / len)), want = name === 'rise' ? e : 1 - e; k = name === 'rise' ? Math.max(k, want) : Math.min(k, want); T.moving = 1; } else { k = damp(k, at ? 1 : 0, .5, dt); T.moving = 0; } if (clock >= len) { clock = 0; at = (at + 1) % 4; if (at % 2) turn(BREATH[at][0]); } }
    T.k = k; T.level = base + LOW + (HIGH - LOW) * k; far = damp(far, T.moving, 1.5, dt); G.props.liquid.raise(T.level + .12 * Math.sin(gfx.time * .7)); gfx.U.uLiqGlow.value.set(...L.glow).multiplyScalar(1 + .9 * far);
  }
  function under() {
    const now = G.player.under && G.player.alive, N = G.mods?.now; if (now) { G.player.slow = Math.min(G.player.slow, .84); gfx.lamp.on *= .62; }
    if (N && now) { mine ||= {}; for (const k in SOFT) { const id = 'dmg:' + k; if (N[id] !== mine[k] || mine[k] === undefined) N[id] = mine[k] = (N[id] ?? 1) * SOFT[k]; } } else if (mine) { mine = null; G.mods.recompute(); }
    if (now && !wet) teach('under', 'You are under the tide', 'Songs do not carry here, so many machines fall quiet. Kindle and nova are weaker.'); wet = now; if (!G.enemies?.list) return;
    for (const e of G.enemies.list) if (e.alive && SINGERS[e.type] && e.pos.y < T.level - 2) e.cool = Math.max(e.cool || 0, .7);
  }
  function geysers(dt) {
    const p = G.player.pos, v = G.player.vel; for (const g of S.vents) {
      const dx = p.x - g.x0, dz = p.z - g.z0, dy = p.y - g.y0, h = Math.hypot(dx, dz), R = g.size * 1.35, over = h < R && dy > -1 && dy < g.tall * .8 && G.player.alive, d = Math.hypot(h, dy); g.t0 -= dt;
      if (d < 34 && dy > 0 && g.phase === 'rest' && G.world.clear(p, A.set(g.x0, g.y0 + 2, g.z0), 0)) teach('geyser', 'A geyser breathes here', 'Fly over its mouth and it will throw you to the roof.');
      if (g.phase === 'rest') { g.pow = damp(g.pow, .05 + .02 * Math.sin(gfx.time * 2 + g.x0), 3, dt); if (g.t0 <= 0 && (over || d < 110 && g.t0 < -g.wait)) { g.phase = 'tell'; g.t0 = over ? .32 : .8; G.fx.dust?.(A.set(g.x0, g.y0 + 1, g.z0), UP, 1.6, 4, [.7, .85, .78]); } }
      else if (g.phase === 'tell') { g.i[1] = 1 + 3 * (1 - clamp(g.t0)); g.pow = damp(g.pow, .16, 9, dt); if (g.t0 <= 0) { g.phase = 'blow'; g.t0 = 1.9; g.spray = 0; A.set(g.x0, g.y0 + 1.2, g.z0); if (d < 120) { G.audio.play('geyser', { pos: A.clone(), gain: 1 }); G.fx.sparks(A, UP, 34, { kind: 'drop', color: [.7, .95, .85], speed: 44, spread: .16, life: 1.5, size: .05 }); if (d < 40) G.player.shake(.16 * (1 - d / 40)); } if (Math.abs(T.level - g.y0) < g.tall) G.fx.splash?.(A, .9); } }
      else if (g.phase === 'blow') { g.pow = damp(g.pow, 1, 9, dt); g.i[1] = 3; if (over) { const want = Math.min(56, 2.6 * (g.tall - 1 - dy)); if (v.y < want) v.y += Math.min(want - v.y, 230 * dt); v.x -= dx * 1.2 * dt; v.z -= dz * 1.2 * dt; if (!g.took) { g.took = true; G.player.shake(.3); G.events.emit('geyser', { pos: A.set(g.x0, g.y0, g.z0) }); } }
        for (const e of G.enemies?.list || []) if (e.alive && (e.r ?? 2) < 3.2 && Math.hypot(e.pos.x - g.x0, e.pos.z - g.z0) < R && e.pos.y > g.y0 && e.pos.y < g.y0 + g.tall * .8) e.vel.y = Math.max(e.vel.y, 26);
        if ((g.spray -= dt) <= 0 && d < 120) { g.spray = .09; A.set(g.x0, g.y0 + g.tall * .9 * g.pow, g.z0); G.fx.sparks(A, null, 5, { kind: 'drop', color: [.6, .9, .8], speed: 9, life: 1.8, size: .045 }); G.fx.sparks(A.set(g.x0, g.y0 + 1.5, g.z0), UP, 4, { kind: 'drop', color: [.7, .95, .85], speed: 48, spread: .12, life: 1.2, size: .045 }); } if (g.t0 <= 0) { g.phase = 'rest'; g.t0 = 1.3; g.wait = 7 + (g.x0 * 7.3 % 5 + 5) % 5; g.took = false; } }
      if (g.phase === 'rest') g.i[1] = damp(g.i[1], 1, 2, dt); g.jet.i[0] = g.pow; g.jet.i[1] = .6 + g.pow * 1.6;
    }
  }
  function flowers(dt) {
    const p = G.player.pos, l = gfx.lamp; for (const b of S.bells) {
      if (b.hide) continue; if (!b.aim) { const d = A.subVectors(b.t.pos, p).length(); let lit = false; if (d < 58 && G.state === 'play') { A.multiplyScalar(1 / Math.max(d, .1)); const wide = Math.max(.9, 1 - .6 * (b.size * .3 / Math.max(d, b.size * .5)) ** 2 - .012); if (A.dot(l.dir) > wide && l.on > .2) { b.look = (b.look || 0) - dt; if (b.look <= 0) { b.look = .2; b.seen = G.world.clear(p, b.t.pos, .3); } lit = b.seen; } if (d < 46 && lit) teach('bud', 'A bell flower is asleep', 'Rest your lamp on it, or shoot it, and it opens.'); }
        b.warm = clamp(b.warm + (lit ? dt * .85 : -dt * .22)); if (lit && (b.tick = (b.tick || 0) - dt) <= 0) { b.tick = .3; G.audio.play('lamp', { pos: b.t.pos, gain: .16 + .2 * b.warm, rate: 1 + b.warm }); } if (b.warm >= 1) bloom(b); }
      const to = b.aim ? 1 : .13 * b.warm; b.vo = (b.vo || 0) + ((to - b.open) * 26 - (b.vo || 0) * 6) * dt; b.open += b.vo * dt; b.i[3] = clamp(b.open, 0, 1.15); b.i[1] = damp(b.i[1], b.aim ? 1.15 : .7 + 1.6 * b.warm, 3, dt); b.flash = Math.max(0, (b.flash || 0) - dt * 2.5); b.i[0] = b.flash;
    }
    for (const b of S.lotus) { if (b.hide) continue; const dry = T.level < b.y0 + 2; if (dry !== !!b.aim) { b.aim = dry ? 1 : 0; const d = b.t.pos.distanceTo(p); if (dry && d < 70) G.audio.play('refill', { pos: b.t.pos, gain: .35, rate: .8 }); } b.open = damp(b.open, b.aim, 1.1, dt); b.i[3] = b.open; b.i[1] = damp(b.i[1], (b.full ? 1.1 : .35) * (.45 + .55 * b.open), 2, dt); b.flash = Math.max(0, (b.flash || 0) - dt * 2.5); b.i[0] = b.flash; if (b.open > .8 && b.full && b.t.pos.distanceTo(p) < 11) gather(b); }
    for (const f of S.shoals) { const top = T.level - 2.4, y = Math.min(f.y0, top - f.size * .3), ok = y > f.y0 - 7 && T.level > f.y0 - 4; f.fade = clamp(f.fade + (ok ? dt : -dt) * .7); f.hide = f.fade <= 0; if (f.hide) continue; f.y = damp(f.y, y, 1.2, dt); f.m.elements[13] = f.y; f.lp.y = f.y; f.i[1] = f.fade * 1.1; }
    for (const f of S.rafts) { f.y = L.y + .06; f.m.elements[13] = f.y; f.m.elements[12] = f.x + Math.sin(gfx.time * .13 + f.ph) * 1.1; f.m.elements[14] = f.z + Math.cos(gfx.time * .11 + f.ph) * 1.1; }
    if ((at2 = (at2 + 1) % 20) === 0) for (const f of S.rafts) f.hide = G.world.sd(f.x, L.y, f.z) < f.size * 1.15 + 1;
  }
  let at2 = 0;
  // the rock under a plant is gone: so is the plant
  G.events.on('carve', ({ op }) => { if (!level || G.level !== level || !op) return; for (const i of S.items) { if (i.hide || Math.hypot(i.x0 - op.x, i.y0 - op.y, i.z0 - op.z) > op.r * 1.4 + 3) continue; const h = i.id === PAD ? 1.6 : .6, wall = i.id === PAD, s = G.world.sd(i.x0 - (wall ? i.dx : 0) * h, i.y0 - (wall ? 0 : i.dy) * h, i.z0 - (wall ? i.dz : 0) * h); if (op.fill ? s > -3 : s < .9) continue; fell(i); } });
  function fell(i) { i.hide = true; if (i.t) i.t.alive = false; if (i.jet) i.jet.hide = true; if (i.glow) { gfx.addGlow(i.lp, i.col, -i.glow); i.glow = 0; } A.set(i.x, i.y, i.z); if (G.state !== 'loading') { G.fx.burst(A, i.col || LEAF, 26, 8, { size: .07 }); G.fx.debris?.(A, 6, 7, i.col || LEAF); } }
  gfx.preRender.push(() => {
    if (!on) return; if (G.level !== level) { T.reset(); return; } const cam = gfx.camera, E = cam.position, t = gfx.time, bass = gfx.U.uBass.value, n = gfx.q.particles <= 64 ? 900 : gfx.q.particles <= 128 ? 2000 : 3200, u = rain.userData.px; ship.value.set(G.player.pos.x, G.player.pos.y, G.player.pos.z, G.player.speed || 0); Batch.view(cam, G.world.sight); for (const b of batches.values()) b.cull(E);
    u.value = 2 * Math.tan(cam.fov * Math.PI / 360) / gfx.h; rain.geometry.instanceCount = n; rain.visible = E.y > L.y - 4; rings.geometry.instanceCount = n >> 2; rings.visible = Math.abs(E.y - L.y) < 40 && E.y > L.y;
    near.length = 0; for (const i of S.lamps) { if (i.hide) continue; const d = i.lp.distanceTo(E); if (d > 130 || !inView(i.lp, i.reach * .8)) continue; i.d = d; near.push(i); } for (const i of S.shoals) if (!i.hide) { const d = i.lp.distanceTo(E); if (d < 90 && inView(i.lp, i.reach)) { i.d = d; near.push(i); } } near.sort((a, b) => a.d - b.d);
    for (let k = 0; k < near.length && k < 10; k++) { const i = near[k], f = clamp((130 - i.d) / 40) * (i.id === SHOAL ? i.fade : i.id === BELL ? .5 + .5 * Math.min(1, i.open) + i.warm * .6 : i.id === LOTUS ? .3 + i.open : i.id === VENT ? .7 + i.pow * 1.6 : 1); gfx.addLight(i.lp, i.col, i.power * f * (.88 + .24 * bass + .08 * Math.sin(t * .8 + i.x)), i.reach, k < 2); }
  });
  const listen = dt => { const p = G.player.pos, out = p.y > T.level; if (!loop && G.state === 'play') loop = G.audio.loop?.('rain-loop', { gain: 0 }) || {}; loop?.set?.({ gain: out ? .34 : .10 }); if ((drip -= dt) <= 0) { drip = .25 + Math.random() * 1.1; if (out) { const a = Math.random() * TAU, d = 5 + Math.random() * 16; G.audio.play('rain-drop', { pos: A.set(p.x + Math.cos(a) * d, p.y - 3, p.z + Math.sin(a) * d).clone(), gain: .3 + .4 * Math.random(), rate: .8 + Math.random() * .7 }); } } };
  return Object.assign(T, {
    load(l) {
      T.reset(); level = l; L = l.liquid; if (!L) { level = null; return; } base = L.y; seed = new Set(); drops(); gfx.fScene.add(rain, rings); plant(); G.colliders.push(collide); at = 0; clock = 9; T.k = 0; T.held = null; gfx.U.uLiquid.value.w = base + HIGH; G.props.liquid.range(base + LOW, base + HIGH); on = true; breathe(0); flowers(0); for (const f of S.rafts) f.hide = G.world.sd(f.x, L.y, f.z) < f.size * 1.15 + 1;
      for (const b of batches.values()) b.mesh.visible = b.items.length > 0;
    },
    update(dt) { if (!on || !level || !(dt > 0)) return; breathe(dt); under(); geysers(dt); flowers(dt); listen(dt); },
    reset() {
      if (L) L.y = base; if (mine) { mine = null; G.mods?.recompute(); } for (const b of batches.values()) b.clear(); for (const k in S) S[k].length = 0; near.length = 0; loop?.stop?.(.5); loop = null; on = false; level = L = null; wet = false; far = 0; T.k = T.moving = 0; T.held = null; for (const m of [rain, rings]) if (m) { m.removeFromParent(); m.visible = false; }
    }
  });
}

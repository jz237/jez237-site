// The great set pieces: three chimes, the two sung-glass gates, wells of light, reliquaries, and the shaft of day at the end.
import * as THREE from '../../vendor/three.module.min.js';
import { clamp, damp, lerp } from '../core/noise.js';
import { shape } from './props-geo.js'; import { crystalMaterial, artifactMaterial } from './props-mats.js'; import { Batch, inView } from './props-batch.js'; import { kitOf, bodyOf } from './chimes/index.js'; import { ROOM, roomGlow } from './chimes/matter.js';
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V3(0, 1, 0), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = V3(), B = V3(), S = V3(), WELL = new THREE.Color(1, .80, .48), DAY = new THREE.Color(1, .93, .80), WHITE = new THREE.Color(1, .97, .92), POSE = { R: 1, x: 0, y: 0, yaw: 0, z: 0 }, PAIR = [V3(), V3()], NONE = {};
const unit = () => ({ m: new THREE.Matrix4(), x: 0, y: 0, z: 0, rad: 1, i: [0, 0, 0, 0], hide: false });
const put = (u, p, q, s, rad) => { u.m.compose(p, q, S.setScalar(s)); u.x = p.x; u.y = p.y; u.z = p.z; u.rad = rad; };
// March through a ball of air and light the places where the sound stands still
const WAVE = /* glsl */`
vec3 ro=uEye-vC.xyz,rd=-V;float R=vC.w,b=dot(ro,rd),q=dot(ro,ro)-R*R,D=b*b-q;if(D<=0.)discard;D=sqrt(D);float t0=max(-b-D,0.),t1=min(-b+D,sceneDist(suv));if(t1<=t0)discard;
float j=fract(ign(gl_FragCoord.xy)+uTime*5.17),st=(t1-t0)/14.,amp=vI.x,sing=vI.y;vec3 acc=vec3(0.),hue=${ROOM.hue};float sw=sin(uTime*4.2);
for(float i=0.;i<14.;i++){vec3 p=ro+rd*(t0+(i+j)*st);float r=length(p),h=length(p.xz),k=r/R;float w=sin(h*1.18-.6)*cos(p.y*.86)*mix(.72+.28*sw,1.,.35);float sheet=smoothstep(.13,.0,abs(abs(w)-.50));sheet*=sheet;float ring=smoothstep(.16,.0,abs(fract(r*.115-uTime*.42)-.5))*smoothstep(.2,.5,k);float f=smoothstep(1.,.35,k)*smoothstep(1.2,3.4,h);float core=exp(-h*h*.16)*smoothstep(7.8,5.,abs(p.y-1.))*(.5+.5*cos(p.y*2.9+sw*.4));acc+=st*(mix(hue,vec3(1.),.12)*(sheet*f*.075+ring*f*.012*sing)+mix(hue,vec3(1.,.95,.85),.5)*core*core*.16*(.35+sing));}
c=vec4(acc*amp*(1.+.9*uBeat),0.);`;
// A standing column of slow light, for the wells (KIND 0) and the way out (KIND 1). Each family of wells has its own: threads of dust, bubbles, a gas flame, snow, a double
// helix, the spokes of a clock, fireflies, crawling lightning. vI is how bright it is and its colour; the way out takes a colour too.
const LIGHT = { brass: [0, 1, .70, .34], geode: [0, 1, .72, .32], nave: [1, .42, .88, 1], kiln: [2, .36, .46, 1], rime: [3, .74, .88, 1], heart: [4, 1, .34, .40], orrery: [5, .62, .95, .90], garden: [6, .78, 1, .42], shatter: [7, .62, .56, 1] };
const COLUMN = /* glsl */`
vec2 rc=uEye.xz-vC.xz,rh=-V.xz;float a=dot(rh,rh)+1e-5,b=dot(rc,rh);float R=vC.w,q=dot(rc,rc)-R*R,D=b*b-a*q;if(D<=0.)discard;D=sqrt(D);float t0=max((-b-D)/a,0.),t1=min((-b+D)/a,sceneDist(suv));if(t1<=t0)discard;t1=min(t1,t0+R*5.);
float j=fract(ign(gl_FragCoord.xy)+uTime*5.17),st=(t1-t0)/12.;vec3 acc=vec3(0.);
for(float i=0.;i<12.;i++){vec3 p=uEye-V*(t0+(i+j)*st);if(p.y<vY.x||p.y>vY.y)continue;vec2 d=p.xz-vC.xz;float r=length(d)/R,h=(p.y-vY.x)/(vY.y-vY.x);
#if KIND==0
 float an=atan(d.y,d.x),e=smoothstep(.0,.06,h)*smoothstep(1.,.55,h),t=uTime;vec2 g=vec2(0.);int k=int(uWell+.5);
 if(k==0){float s1=sin(an*3.+p.y*.45-t*.9),s2=sin(an*5.-p.y*.30+t*.6);float str=smoothstep(.72,1.,s1)*smoothstep(1.,.45,r)*smoothstep(.15,.5,r)+.6*smoothstep(.80,1.,s2)*smoothstep(1.,.6,r)*smoothstep(.35,.7,r);float n=vnoise(vec3(d*.7,p.y*.35-t*1.1));g=vec2(str*.24+smoothstep(1.,.0,r)*n*.050,pow(vnoise(vec3(d*2.6,p.y*2.6-t*2.4)),14.)*2.6+exp(-r*r*14.)*.085);}
 else if(k==1){vec3 q=vec3(d*.62,p.y*.62-t*1.15);q.xy+=.18*sin(q.z*1.3+vec2(0.,1.6));vec3 o=h33(floor(q)+3.1);float l=length(fract(q)-.32-.36*o),R1=.14+.20*o.x;g=vec2(smoothstep(.10,.0,abs(l-R1))*step(.42,o.y)*.42*smoothstep(1.,.7,r)+(1.-r)*.040,smoothstep(.09,.0,length(fract(q)-.32-.36*o-vec3(-.4,.2,.5)*R1))*step(.42,o.y)*.5+exp(-r*r*9.)*.030);}
 else if(k==2){float n=vnoise(vec3(d*.55,p.y*.22-t*1.7)),m=vnoise(vec3(d*1.5+7.,p.y*.55-t*3.1));float x=r-(.78-.52*h)+(n-.5)*.75+(m-.5)*.25;g=vec2(smoothstep(.17,.0,abs(x))*.34,smoothstep(.0,-.35,x)*pow(m,3.)*.30+pow(vnoise(vec3(d*2.4,p.y*1.6-t*4.)),14.)*2.);}
 else if(k==3){float c=vnoise(vec3(cos(an)*2.6,sin(an)*2.6+p.y*.03,t*.13));vec3 q=vec3(d*.95,p.y*.95+t*1.0);q.xy+=.35*sin(q.z*.7+vec2(t*.3,1.));vec3 o=h33(floor(q)+1.7);g=vec2(smoothstep(.50,.80,c)*smoothstep(1.,.5,r)*.17+(1.-r)*.022,smoothstep(.20,.0,length(fract(q)-.25-.5*o))*step(.55,o.z)*.85);}
 else if(k==4){float a=an-p.y*.42+t*.55,l=length(vec2(sin(a)*r,r*r>.02?abs(r)-.62:.6)),ru=smoothstep(.16,.02,abs(fract(p.y*.36)-.5));g=vec2(smoothstep(.30,.0,l)*.40+ru*smoothstep(.16,.0,abs(sin(a))*r)*step(r,.62)*.34+exp(-r*r*7.)*.030,smoothstep(.12,.0,l)*.55*(.5+.5*sin(p.y*.9-t*3.)));}
 else if(k==5){float tick=floor(t)+smoothstep(.0,.16,fract(t)),a=an+tick*.2618;g=vec2(smoothstep(.30,.0,abs(sin(a*6.))*r)*smoothstep(1.,.35,r)*smoothstep(.10,.3,r)*.13,smoothstep(.10,.0,abs(r-.80))*smoothstep(.12,.0,abs(fract(p.y*.17+tick*.05)-.5))*.65+exp(-r*r*30.)*.16);}
 else if(k==6){float a=an+p.y*.26-t*.28;vec3 q=vec3(d*.52,p.y*.52-t*.22);q+=.30*sin(q.zxy*1.7+t*vec3(.31,.27,.23));vec3 id=floor(q),o=h33(id+5.3);float bl=.5+.5*sin(t*(.9+o.x)+o.y*6.28);g=vec2(smoothstep(.55,.0,abs(sin(a*.5))*r*2.)*smoothstep(1.,.75,r)*smoothstep(.35,.6,r)*.15+(1.-r)*.02,smoothstep(.20,.0,length(fract(q)-.25-.5*o))*step(.35,o.z)*bl*bl*1.5);}
 else{vec2 u=d/R;for(float b=0.;b<3.;b++){vec2 q=vec2(vnoise(vec3(p.y*.30,t*.55,b*7.+1.)),vnoise(vec3(p.y*.30,t*.55,b*7.+4.)))-.5+.32*(vec2(vnoise(vec3(p.y*1.3,t*1.1,b*7.+2.)),vnoise(vec3(p.y*1.3,t*1.1,b*7.+5.)))-.5);float l=length(u-q*1.5);g+=vec2(exp(-l*l*22.)*.09,exp(-l*l*190.)*1.1);}g.x+=(1.-r)*.012;}
 acc+=st*e*(vI.yzw*g.x+mix(vI.yzw,vec3(1.),.45)*g.y);
#else
 float w=mix(1.,.42,h);float rr=r/w;float an=atan(d.y,d.x);float ray=.45+.75*vnoise(vec3(cos(an)*2.4,sin(an)*2.4,uTime*.10+rr*.5))+.35*vnoise(vec3(cos(an)*7.,sin(an)*7.,uTime*.16));float dust=pow(vnoise(vec3(d*1.7,p.y*1.7-uTime*.5)),12.)*14.;float f=smoothstep(1.,.25,rr);acc+=st*f*(vI.yzw*ray*.075+vec3(1.)*dust*.05)*(.55+.75*h);
#endif
}
c=vec4(acc*vI.x*(1.+.25*uBass)*mix(.45,1.,smoothstep(0.,R*1.5,t0)),0.);`;
// a companion ring takes the light of its chime as it fills
const lamp = (h, o, blaze) => { h.i[0] = o.state === 'asleep' ? o.show * .9 : 1; h.i[1] = .9 + blaze * 2.2; h.i[2] = o.hue + o.tone; };
export class SetPieces {
  constructor(G) { this.G = G; this.live = false; this.batches = []; this.chimes = []; this.gates = []; this.wells = []; this.cages = []; this.exit = null; this.targets = []; this.solid = this.solid.bind(this); }
  init() {
    const g = this.G.gfx, sc = g.gScene; this.old = {}; this.gold = artifactMaterial(g, { name: 'gate', base: [.80, .55, .25], patina: [.07, .13, .12], age: .45, stone: [.11, .105, .12] }); this.cage = new Batch(sc, shape('cage'), this.gold, 8, 170);
    const fx = (o) => g.fxMaterial({ side: THREE.BackSide, depthTest: false, attributes: 'in vec4 aI;', ...o }), ball = new THREE.IcosahedronGeometry(1.08, 2), tube = new THREE.CylinderGeometry(1.06, 1.06, 1, 20, 1);
    this.wave = new Batch(g.fScene, ball, fx({ name: 'chime-wave', varyings: 'vec4 vI; vec4 vC;' + ROOM.vary, uniformsGLSL: ROOM.glsl, uniforms: roomGlow(g), vertex: 'vI=aI; ' + ROOM.vertex + ' vC=vec4(M[3].xyz,length(M[0].xyz));', fragment: WAVE }), 3, 200);
    const col = k => fx({ name: 'column-' + k, defines: { KIND: k }, uniformsGLSL: 'uniform float uWell;', uniforms: { uWell: this.wellKind ||= { value: 0 } }, varyings: 'vec4 vI; vec4 vC; vec2 vY;', vertex: 'vI=aI; float hh=length(M[1].xyz)*.5; vC=vec4(M[3].xyz,length(M[0].xyz)); vY=vec2(M[3].y-hh,M[3].y+hh);', fragment: COLUMN }); this.column = new Batch(g.fScene, tube, col(0), 4, 220); this.shaft = new Batch(g.fScene, tube, col(1), 2, 320); this.waves = [this.wave, this.column, this.shaft];
    // the opening the daylight falls through
    this.sky = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(Math.PI / 2), g.fxMaterial({ name: 'sky', uniformsGLSL: 'uniform float uOn;', uniforms: { uOn: 0 }, fragment: 'vec2 p=vUv*2.-1.;float r=length(p),n=vnoise(vec3(p*3.,uTime*.1));float d=smoothstep(1.,.15,r+n*.22);c=vec4((vec3(1.,.95,.86)*pow(d,1.6)*16.+vec3(.45,.68,1.)*d*3.)*uOn,d*.9*uOn);' })); this.sky.visible = false; g.fScene.add(this.sky);
  }
  // Which chimes, gate and wells this hollow has (see chimes/index.js). The brass ones of the first release are still here, for a hollow that names no others
  choose(spec) {
    const g = this.G.gfx, sc = g.gScene, old = this.old, kit = key => { const id = bodyOf(spec, key); return id === 'brass' ? null : kitOf(g, id); }, C = kit('chimeBody'), D = kit('gateBody'), W = kit('wellBody');
    if (!C && !old.chime) { const brass = artifactMaterial(g, { name: 'chime', base: [.86, .56, .22], patina: [.085, .085, .080], age: .45, gauge: true }), gem = old.gem = crystalMaterial(g, 'gem'); old.chime = { body: new Batch(sc, shape('fork'), brass, 3, 260), ring: new Batch(sc, shape('hoop'), brass, 9, 260), heart: new Batch(sc, shape('heartglass'), gem, 3, 260), mote: new Batch(sc, shape('mote'), gem, 40, 200) }; }
    if (!D && !old.frame) { old.frame = new Batch(sc, shape('frame'), this.gold, 3, 260); this.glass = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 64).rotateX(-Math.PI / 2), this.membrane()); m.visible = false; m.frustumCulled = true; m.renderOrder = -5; g.fScene.add(m); return m; }); }
    if (!W) old.basin ||= new Batch(sc, shape('basin'), this.gold, 5, 200);
    const c = C ? C.chime() : old.chime, d = D?.gate(); this.F = C?.F || null; this.poses = C?.F.poses || NONE; this.deep = C?.F.deep ?? .95; this.fork = c.body; this.hoop = c.ring; this.heart = c.heart; this.mote = c.mote; this.frame = d ? d.wall : old.frame; this.film = d?.film || null; this.basin = W ? W.basin() : old.basin; this.newWell = W ? 1 : 0; const lit = LIGHT[W ? bodyOf(spec, 'wellBody') : 'brass'] || LIGHT.brass; this.wellKind.value = lit[0]; this.wellHue = new THREE.Color(...lit.slice(1)); this.wellLamp = this.wellHue.clone().lerp(WHITE, .25);
    this.batches = [this.fork, this.hoop, this.heart, this.mote, this.frame, this.basin, this.cage]; this.waves = this.film ? [this.film, this.wave, this.column, this.shaft] : [this.wave, this.column, this.shaft];
  }
  // Iris blades of glass, held shut by a note. Hits ring it; opening burns a hole outward from the middle.
  membrane() {
    return this.G.gfx.fxMaterial({
      name: 'gate-glass', uniformsGLSL: 'uniform float uOpen,uRad,uKnock,uIn; uniform vec4 uAt; uniform vec3 uGold;', uniforms: { uOpen: 0, uRad: 14, uKnock: 0, uIn: .8, uAt: new THREE.Vector4(), uGold: new THREE.Color(1, .72, .36) },
      fragment: /* glsl */`
vec2 p=vObj.xz;float r=length(p)/uIn,a=atan(p.y,p.x),R=length(p)*uRad;float n=vnoise(vec3(p*uRad*.35,uTime*.3)),n2=vnoise(vec3(p*uRad*1.3,uTime*.5));
float hole=uOpen*1.75-.25,eg=r-hole+(n-.5)*.30+.05*sin(R*3.-uTime*9.);if(uOpen>.001&&eg<0.)discard;float burn=uOpen>.001?smoothstep(.16,.0,eg):0.;
float sp=a*9./6.28318+log(max(r,.03))*1.15+uTime*.012,id=floor(sp),f=fract(sp);float seam=min(f,1.-f)*6.28*max(R,.6)/9.*.75;float k=h11(mod(id,9.)+3.);
float still=sin(R*1.55)*cos(a*6.)*.5+sin(R*2.3-uTime*2.2)*.25;float ring=sin(R*2.4-uTime*16.)*exp(-uKnock*1.6)*exp(-abs(R-uKnock*22.)*.18)*uAt.w; float chl=smoothstep(.10,.0,abs(still))*.5;
vec3 N=normalize(vNrm);if(dot(N,V)<0.)N=-N;vec2 tilt=vec2(cos(id*2.4+a),sin(id*1.7+a))*(.05+.06*k);vec2 off=tilt*.45+(vec2(n,n2)-.5)*.05+normalize(p+1e-4)*(ring*.05+still*.008);vec2 o2=(viewMatrix*vec4(off.x,0.,off.y,0.)).xy+tilt*.2;float back=sceneDist(suv)-vDepth;
vec2 u=suv+o2*.6/(1.+vDepth*.05);if(sceneDist(u)<vDepth)u=suv;vec3 bg=vec3(sceneAt(u+o2*.02).r,sceneAt(u).g,sceneAt(u-o2*.02).b);float nv=sat(dot(N,V)),fr=pow(1.-nv,2.5);vec3 irid=.55+.45*cos(6.28*(k*.35+r*.6+nv*.8+still*.1)+vec3(0.,2.1,4.2));
vec3 hue=mix(uGlow2,uGlow,smoothstep(.2,.95,r+.2*k));vec3 tint=mix(vec3(.75),hue,.55);vec3 col=bg*tint*(.42+.25*k)+giAt(vPos+N*3.)*irid*(.10+.5*fr);
float line=smoothstep(.10,.02,seam),halo=smoothstep(.9,.0,seam);col+=mix(hue,uGold,.65)*(line*(1.1+1.4*uBeat)+halo*.06);col+=hue*(chl*.13*(.6+uBass)+abs(ring)*1.6);float eye=smoothstep(.115,.10,r),er=smoothstep(.02,.0,abs(r-.115))+.7*smoothstep(.012,.0,abs(r-.155));col=mix(col,uGold*.02,eye*.7);col+=uGold*er*(1.6+1.5*uBeat);col+=hue*eye*exp(-r*r*700.)*3.;
col+=mix(hue,vec3(1.,.95,.85),.6)*burn*burn*7.;float al=mix(.97,.4,burn)*soft(.6);c=vec4(col*soft(.6),al);`
    });
  }
  load(level) {
    const G = this.G; if (!this.wave) this.init(); this.level = level; this.choose(level.spec); const P = level.palette, W = G.world; this.colA = new THREE.Color(...P.glow); this.colB = new THREE.Color(...P.glow2); this.old.gem?.uniforms.uRock.value.setRGB(...P.rockA);
    // a room with glow colours of its own lends them to the chime or the well that stands in it
    const Z = level.zones || [], room = id => Z.findIndex(z => z.id === id), own = (k, key) => new THREE.Color(...(Z[k]?.look?.[key] || P[key]));
    level.chimes.forEach((c, i) => {
      const rm = room(c.node);
      const o = { i, pos: V3(...c.pos), charge: 0, show: 0, state: 'asleep', k: 0, sing: 0, jolt: 0, hue: i % 2, yaw: i * 1.3 + .4, spin: i, lit: 0, fork: this.fork.add(unit()), heart: this.heart.add(unit()), wave: this.wave.add(unit()), hoops: [0, 1, 2].map(() => this.hoop.add(unit())), motes: Array.from({ length: 9 }, () => this.mote.add(unit())) }; o.col = own(rm, o.hue ? 'glow2' : 'glow').lerp(WHITE, .22); o.tone = 2 * (rm + 1); this.chimes.push(o);
      if (this.F) { o.heart.i[0] = 1; for (const m of o.motes) m.i[0] = 1; }
      o.target = { pos: o.pos, radius: 4.4, alive: true, kind: 'chime', i, hit: (amount, point) => this.strike(o, amount, point) }; this.targets.push(o.target); G.targets.push(o.target);
    });
    [level.gate, level.exitGate].forEach((g, i) => { if (!g) return; const o = { pos: V3(...g.pos), dir: V3(...g.dir).normalize(), want: 0, open: 0, knock: 9, i, unit: this.frame.add(unit()), glass: this.film ? null : this.glass[i], q: new THREE.Quaternion() }; const [r, far] = this.fit(o.pos, o.dir, g.r); o.r = r; o.far = far; o.q.setFromUnitVectors(UP, o.dir);
      if (this.film) { const X = V3().crossVectors(UP, o.dir); if (X.lengthSq() < .01) X.set(1, 0, 0); X.normalize(); o.q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, o.dir, V3().crossVectors(X, o.dir))); /* these stand upright: -z is up */ const w = far / r; put(o.unit, o.pos, o.q, r, r * 2.4); o.unit.i = [w, .5, i, 0]; o.sheet = this.film.add(unit()); put(o.sheet, o.pos, o.q, far, r * 2.4); o.sheet.i = [0, 9, i, w]; this.gates.push(o); return; }
      put(o.unit, o.pos, o.q, r, r * 1.4); o.unit.i = [0, .5, i, 0]; const m = o.glass; m.position.copy(o.pos); m.quaternion.copy(o.q); m.scale.setScalar(far); m.updateMatrixWorld(); m.visible = true; const u = m.material.uniforms; u.uRad.value = far; u.uIn.value = r * .92 / far; u.uOpen.value = 0; this.gates.push(o); });
    for (const w of level.wells) { const p = V3(...w.pos), y0 = this.floor(p, -1), y1 = this.floor(p, 1), o = { pos: p, y0, y1, r: 4.6, on: 0, unit: this.column.add(unit()), base: this.basin.add(unit()) }; o.unit.m.compose(V3(p.x, (y0 + y1) / 2, p.z), Q.identity(), S.set(o.r, y1 - y0, o.r)); Object.assign(o.unit, { x: p.x, y: (y0 + y1) / 2, z: p.z, rad: (y1 - y0) / 2 + 5, i: [1, ...this.wellHue.toArray()] }); put(o.base, V3(p.x, this.seat(p, 5.3) + .5, p.z), Q.identity(), 5.3, 7); o.base.i = [this.newWell, 2.4, this.newWell * 2 * (room(w.node) + 1), 0]; o.lp = V3(p.x, lerp(y0, y1, .35), p.z); G.gfx.addGlow(o.lp, this.wellLamp, .5); G.gfx.addGlow(B.set(p.x, lerp(y0, y1, .7), p.z), this.wellLamp, .25); this.wells.push(o); }
    for (const c of level.caches) { const o = { pos: V3(...c.pos), open: 0, t: Math.random() * 6, half: [this.cage.add(unit()), this.cage.add(unit())] }; this.cages.push(o); }
    { const p = V3(...level.exit.pos), y0 = this.floor(p, -1), y1 = this.floor(p, 1), o = this.exit = { pos: p, y0, y1, on: 0, want: 0, glow: 0, unit: this.shaft.add(unit()), base: this.basin.add(unit()) }; o.unit.m.compose(V3(p.x, (y0 + y1) / 2, p.z), Q.identity(), S.set(11, y1 - y0, 11)); Object.assign(o.unit, { x: p.x, y: (y0 + y1) / 2, z: p.z, rad: (y1 - y0) / 2 + 12, i: [0, 1, .90, .74] }); put(o.base, V3(p.x, this.seat(p, 8.4) + 1.6, p.z), Q.identity(), 8.4, 11); o.base.m.scale(S.set(1, .9, 1)); o.base.i = [this.newWell, .15, 0, 0]; this.sky.position.set(p.x, y1 - .8, p.z); this.sky.scale.setScalar(6.5); this.sky.updateMatrixWorld(); this.sky.visible = true; }
    G.colliders.push(this.solid); this.live = true; this.pose(0);
  }
  // Metres to the rock straight up or down
  floor(p, s) { const h = this.G.world.raycast(p, A.set(0, s, 0), 60); const y = p.y + s * (h < 0 ? 20 : h); const L = this.level.liquid; return s < 0 && L ? Math.max(y, Math.min(p.y - 4, L.y)) : y; }
  // A ring of stone rests on the lower part of an uneven floor
  seat(p, r) { const L = [this.floor(p, -1)]; for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28318; B.set(p.x + Math.cos(a) * r, p.y, p.z + Math.sin(a) * r); if (this.G.world.sd(B.x, B.y, B.z) > 1) L.push(this.floor(B, -1)); } L.sort((a, b) => a - b); return L[Math.floor(L.length * .35)]; }
  // How wide is the tunnel here? The frame sits just inside the narrow parts, the glass reaches the widest.
  fit(p, d, r) { const x = V3().crossVectors(d, Math.abs(d.y) > .9 ? V3(1, 0, 0) : UP).normalize(), y = V3().crossVectors(x, d), L = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.28318, h = this.G.world.raycast(p, A.copy(x).multiplyScalar(Math.cos(a)).addScaledVector(y, Math.sin(a)), r * 2.4); L.push(h < 0 ? r * 2.4 : h); } L.sort((a, b) => a - b); const mid = L[12]; return [clamp(mid * .96, 7, r * 1.15), clamp(L[27] + 1.5, mid, r * 2.1)]; }
  strike(o, amount, point) { const G = this.G; o.jolt = Math.min(1.6, o.jolt + .25 + amount * .02); if (o.state === 'singing') return 'absorb'; G.events.emit('chime-hit', { i: o.i, amount }); const p = point || o.pos; if (!o.cool || G.time - o.cool > .12) { o.cool = G.time; G.fx.ring?.(p, UP, o.col, 3 + 5 * o.charge, .5); } return 'hurt'; }
  setChime(i, { charge, state } = {}) {
    const o = this.chimes[i], G = this.G; if (!o) return; if (charge !== undefined) o.charge = clamp(charge); if (!state || state === o.state) return; const was = o.state; o.state = state;
    if (state === 'waking') { o.jolt = 1.6; G.fx.flash?.(o.pos, o.col, 900, 60, .9); G.fx.burst?.(o.pos, o.col, 30, 16, { size: .6 }); this.F?.wake?.(G, o); } if (state === 'singing') { o.jolt = 1.6; G.fx.flash?.(o.pos, WHITE, 1200, 70, .9); G.fx.burst?.(o.pos, o.col, 60, 26, { size: .7 }); this.F?.sing?.(G, o); if (!o.lit) { o.lit = 1.5; G.gfx.addGlow(o.pos, o.col, o.lit); } }
    if (state !== 'singing' && was === 'singing' && o.lit) { G.gfx.addGlow(o.pos, o.col, -o.lit); o.lit = 0; }
  }
  setGate(i, v) { const g = this.gates[i]; if (!g) return; v = clamp(v); if (v > .5 && g.want <= .5) { g.knock = 0; this.G.gfx.shock(g.pos, g.r * 2.4, .05, .9); this.G.fx.flash?.(g.pos, this.colB, 700, 45, .9); this.G.fx.shards?.(g.pos, 22, this.colB, 16); } g.want = v; }
  setExit(on) { const o = this.exit; if (!o) return; o.want = on ? 1 : 0; const g = on ? 2.6 : 0; if (o.glow !== g) { this.G.gfx.addGlow(A.set(o.pos.x, lerp(o.y0, o.y1, .7), o.pos.z), DAY, g - o.glow); o.glow = g; } }
  // Chimes and shut gates are solid
  solid(p, r, vel) {
    for (const o of this.chimes) { const x = p.x - o.pos.x, y = p.y - o.pos.y, z = p.z - o.pos.z; if (y < -8 - r || y > 7.5 + r) continue; const c = Math.cos(o.yaw), s = Math.sin(o.yaw), lx = x * c - z * s, lz = x * s + z * c, wide = y > -3.6 ? 2.6 + Math.max(0, y - 4) * .25 : .9, deep = this.deep, qx = clamp(lx, -wide + .7, wide - .7), dx = lx - qx, dy = y < -7.4 ? y + 7.4 : y > 7 ? y - 7 : 0, d = Math.hypot(dx, dy, lz), R = deep + r; if (d >= R) continue; if (d < 1e-3) { p.x += s * R; p.z += c * R; continue; } const k = (R - d) / d, mx = dx * k, mz = lz * k; p.x += mx * c + mz * s; p.z += -mx * s + mz * c; p.y += dy * k; if (vel) { const nx = (dx * c + lz * s) / d, ny = dy / d, nz = (-dx * s + lz * c) / d, v = vel.x * nx + vel.y * ny + vel.z * nz; if (v < 0) { vel.x -= nx * v * 1.3; vel.y -= ny * v * 1.3; vel.z -= nz * v * 1.3; } } }
    for (const g of this.gates) { const dx = p.x - g.pos.x, dy = p.y - g.pos.y, dz = p.z - g.pos.z, h = dx * g.dir.x + dy * g.dir.y + dz * g.dir.z, T = 1.1 + r; if (h > T || h < -T) continue; const l = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - h * h)), f = g.r * .88; if (l > g.far + 1) continue; if (g.open > .55 && l < f - r * .6) continue; if (g.open > .55 && !(this.film && l >= f + r)) { const k = Math.min(1, (l - (f - r * .6)) / Math.max(l, .01)); if (l < f + r) { p.x -= (dx - g.dir.x * h) * k; p.y -= (dy - g.dir.y * h) * k; p.z -= (dz - g.dir.z * h) * k; } continue; }
      const s = h >= 0 ? 1 : -1, m = T * s - h; p.x += g.dir.x * m; p.y += g.dir.y * m; p.z += g.dir.z * m; if (vel) { const v = (vel.x * g.dir.x + vel.y * g.dir.y + vel.z * g.dir.z) * s; if (v < 0) { vel.x -= g.dir.x * v * s * 1.35; vel.y -= g.dir.y * v * s * 1.35; vel.z -= g.dir.z * v * s * 1.35; if (g.knock > .25 && v < -6) g.knock = 0; } } }
  }
  pose(dt) {
    const t = this.G.gfx.time, F = this.F, own = this.poses, eye = this.G.gfx.camera.position; for (const o of this.chimes) { const tone = F ? o.tone : 0;
      const wake = o.state === 'asleep' ? o.show * .22 : 1; o.show = damp(o.show, o.charge, 7, dt); o.k = damp(o.k, wake, o.state === 'asleep' ? 3 : 1.6, dt); o.sing = damp(o.sing, o.state === 'singing' ? 1 : 0, 1.6, dt); o.jolt *= Math.exp(-3.2 * dt); o.spin += dt * (.05 + o.k * .55 + o.sing * .8 + o.jolt * 1.5);
      const k = o.k, bob = Math.sin(t * .6 + o.i * 2) * .22 * (.3 + k), shake = o.jolt * .035, c = A.copy(o.pos); c.y += bob; Q.setFromEuler(E.set(Math.sin(t * 31) * shake, o.yaw + (F?.turns ? o.spin * F.turns : 0), Math.sin(t * 37 + 1) * shake, 'XYZ')); put(o.fork, c, Q, 1, 8.4); const blaze = o.sing + o.jolt * .5 + (o.state === 'waking' ? .25 + .25 * Math.sin(t * 9) : 0); o.fork.i[0] = o.state === 'asleep' ? o.show : 1; o.fork.i[1] = blaze; o.fork.i[2] = o.hue + tone; o.fork.i[3] = k; F?.live?.(this.G, o, dt, eye.distanceToSquared(o.pos) < 9000, PAIR);
      B.copy(c); B.y += .9; if (own.heart) { E.order = 'XYZ'; own.heart(o, t, k, E); Q.setFromEuler(E); } else Q.setFromAxisAngle(UP, o.spin * 1.3); put(o.heart, B, Q, own.swell ? own.swell(o, t, k) : 1.05, 3.4); o.heart.i[1] = .06 + o.show * .6 + k * .5 + o.sing * 1.5 + o.jolt * .7; o.heart.i[2] = o.hue + tone;
      for (let j = 0; j < 3; j++) { const h = o.hoops[j]; if (own.ring) { own.ring(o, j, t, k, POSE); B.copy(c); B.y += POSE.y; Q.setFromEuler(E.set(POSE.x, POSE.yaw, POSE.z, 'YXZ')); put(h, B, Q, POSE.R, POSE.R * 1.1); lamp(h, o, blaze); continue; } const sg = j & 1 ? -1 : 1, R = lerp([2.7, 3.3, 3.9][j], [5.2, 6.6, 8.2][j], k), y = lerp([-4.5, -4.9, -5.2][j], [-2.2, 1.1, 4.4][j], k), tl = lerp([.32, -.22, .42][j], [.18, -.42, .26][j] + Math.sin(t * .4 + j) * .12, k); B.copy(c); B.y += y; Q.setFromEuler(E.set(tl, o.spin * sg * (.6 + j * .25), tl * .6 * sg, 'XZY')); put(h, B, Q, R, R * 1.1); if (F) lamp(h, o, blaze); else { h.i[0] = o.state === 'asleep' ? o.show * .9 : 1; h.i[1] = blaze * .8; h.i[2] = o.hue; } }
      for (let j = 0; j < o.motes.length; j++) { const m = o.motes[j], a = o.spin * (j % 2 ? -.5 : .7) + j * 2.399, R = lerp(1.6 + (j % 3) * .5, 6 + (j % 4) * 1.5, k), y = lerp(-5.6 - (j % 3) * .25, -3.4 + (j * 1.37) % 9, k) + Math.sin(t * .8 + j) * .4 * k; B.set(c.x + Math.cos(a) * R, c.y + y, c.z + Math.sin(a) * R); put(m, B, Q.setFromEuler(E.set(j + t * .3 * k, a, j * .7, 'XYZ')), .9 + (j % 3) * .45, 1.2); m.i[1] = .05 + k * .7 + o.sing * .9 + o.jolt * .5; m.i[2] = (j % 3 === 0 ? 1 - o.hue : o.hue) + tone; }
      B.copy(o.pos); B.y += .6; put(o.wave, B, Q.identity(), 15.5, 16.5); o.wave.i[0] = clamp(o.show * .35 + o.k * .30 + o.sing * .75 + o.jolt * .35, 0, 1.5) * (o.show + o.k + o.jolt > .03 ? 1 : 0); o.wave.i[1] = clamp(o.sing + o.jolt * .3, 0, 1); o.wave.i[2] = o.hue + o.tone; o.wave.hide = o.wave.i[0] < .02;
    }
    for (const c of this.cages) for (const s of [0, 1]) { const u = c.half[s], y = (s ? -1 : 1) * (.12 + c.open * 1.9); B.copy(c.pos); B.y += y + Math.sin(c.t) * .15; Q.setFromEuler(E.set(s ? Math.PI : 0, c.t * .25 * (s ? -1 : 1) + c.open * 1.5, 0, 'XYZ')); put(u, B, Q, 2.5 + c.open * .35, 4.5); u.i[1] = .5 + c.open * 2; }
  }
  update(dt) {
    if (!this.live) return; const G = this.G, P = G.player, p = P.pos; this.pose(dt);
    for (const g of this.gates) { g.open += clamp(g.want - g.open, -dt * 1.1, dt * .8); g.knock += dt; if (g.sheet) { const s = g.sheet, u = g.unit; s.i[0] = u.i[3] = g.open; s.i[1] = g.knock; s.hide = g.open > .97; u.i[1] = .7 + (1 - Math.min(1, g.knock)) * 2.4 + Math.sin(g.open * Math.PI) * 2.2 + g.open * .5; continue; } const u = g.glass.material.uniforms; u.uOpen.value = g.open; u.uKnock.value = g.knock; u.uAt.value.w = g.knock < 2.5 ? 1 : 0; g.glass.visible = g.open < .995; g.unit.i[1] = .5 + (1 - Math.min(1, g.knock)) * 2 + g.open * 1.2; }
    for (const w of this.wells) { const d = Math.hypot(p.x - w.pos.x, p.z - w.pos.z), inside = d < w.r + .8 && p.y > w.y0 - 1 && p.y < w.y1 + 1 && P.alive; if (inside && dt > 0) { if (!w.on && P.light < P.lightMax - 6) G.audio.play('refill', { pos: w.lp, gain: .8 }); P.refuel(26 * dt); P.heal(6 * dt); } w.on = inside; w.k = damp(w.k || 0, inside ? 1 : 0, 3, dt); w.unit.i[0] = 1 + w.k * .7; w.base.i[1] = 1.6 + w.k * 1.6; }
    for (const c of this.cages) { c.t += dt; const near = p.distanceTo(c.pos) < 15 && P.alive; c.open = damp(c.open, near || c.stay ? 1 : 0, 2.6, dt); if (c.open > .9) c.stay = true; }
    const x = this.exit; x.on = damp(x.on, x.want, 1.4, dt); x.unit.i[0] = .035 + .965 * x.on; x.base.i[1] = .15 + x.on * 3; this.sky.material.uniforms.uOn.value = .05 + .95 * x.on;
  }
  render(cam) {
    if (!this.live) return; const E0 = cam.position, g = this.G.gfx, U = g.U; for (const b of this.batches) b.cull(E0); for (const b of this.waves) b.cull(E0);
    for (const o of this.chimes) { const d = o.pos.distanceTo(E0); if (d > 190 || !inView(o.pos, 40)) continue; const near = clamp((190 - d) / 50), n = near * (8 + 60 * o.show + 90 * o.k + 520 * o.sing * (1 + .35 * U.uBeat.value) + 140 * o.jolt); B.copy(o.pos); B.y += 1; g.addLight(B, o.col, n, 26 + 30 * o.sing + 12 * o.k, o.sing > .2 && d < 90); if (o.sing > .05 && d < 110) { B.y += 7.5; g.addLight(B, WHITE, 130 * o.sing * near, 30); } }
    for (const o of this.gates) if (o.open < .9 && o.pos.distanceTo(E0) < 90 && inView(o.pos, 25)) { for (const s of [1, -1]) { B.copy(o.pos).addScaledVector(o.dir, 5 * s); if (A.subVectors(E0, o.pos).dot(o.dir) * s > 0) g.addLight(B, this.colB, 55 * (1 - o.open), 20); } }
    for (const w of this.wells) { const d = w.lp.distanceTo(E0); if (d < 130 && inView(w.lp, 30)) g.addLight(w.lp, this.wellLamp, (130 + 90 * (w.k || 0)) * clamp((130 - d) / 40), 32, d < 60); }
    for (const c of this.cages) if (c.pos.distanceTo(E0) < 60) g.addLight(c.pos, WELL, 25 + 70 * c.open, 18);
    const x = this.exit; if (x.pos.distanceTo(E0) < 200) { B.set(x.pos.x, x.y1 - 5, x.pos.z); g.addLight(B, DAY, 60 + 1440 * x.on, 62, true); B.y = lerp(x.y0, x.y1, .25); if (x.on > .02) g.addLight(B, DAY, 260 * x.on, 34); }
  }
  reset() { this.live = false; if (!this.wave) return; for (const b of [...this.batches, ...this.waves]) b.clear(); if (this.glass) for (const m of this.glass) m.visible = false; this.sky.visible = false; for (const t of this.targets) t.alive = false; this.targets.length = this.chimes.length = this.gates.length = this.wells.length = this.cages.length = 0; this.exit = null; }
}

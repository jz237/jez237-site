// The Faces. A theatre of black curtains hung with porcelain masks, each as large as the ship. They turn to look at you, and faster when you are not looking. Shoot one: it shuts its eyes and cracks along its gold;
// go on, and it turns its face to the wall. When the chime sings they all sing. Behind them one face stands as tall as a house, mended with gold, and it opens its eyes only when you come close.
import { THREE, Mold, V3, mix, clamp, smooth, col, bell, damp, quiet, shipOut, chimeOf, HEAD, TAU, works, turn, crisp } from './stair-far-kit.js'; import { felt, lining } from './stair-lining.js'; import { halos } from './stair-near-kit.js';
// The house curtain: black satin with a silver thread in it, hung in pleats all the way round; a red valance with a gold fringe above, and a hem
const PLEATS = 34, CURTAIN = { open: 8, ragged: 1.6, head: 'const float PL=34.;', surface: /* glsl */`
float az=vCol.x*PL,el=vCol.y,f=fract(az)-.5,k=.5+.5*cos(f*6.28318),fine=vfbm(vec3(vCol.x*300.,vObj.y*.35,3.)),nv2=pow(1.-nv,2.);vec3 al,N=n;float gold=0.;
float sc=vCol.x*17.,sf=fract(sc)-.5,e0=.72-.17*(1.-4.*sf*sf)-.02*sin(sc*6.28318*3.),d=el-e0;
if(d>0.){ // the valance: every swag falls in curved folds from its two pins
 float ar=length(vec2(sf*1.15,(el-.90)*2.2)),w=sin(ar*46.);al=mix(vec3(.20,.008,.020),vec3(.58,.030,.045),.5+.5*w)*(.75+.4*fine);N=normalize(n+vec3(0.,w*.28,0.));float pin=length(vec2((abs(sf)-.5)*2.6,(el-.80)*2.));gold=smoothstep(.055,.045,pin);gold=max(gold,smoothstep(.007,.004,abs(d-.030)));gold=max(gold,step(1.18,el)*step(.5,fract(el*22.)));}
else if(d>-.075){float th=abs(fract(vCol.x*PL*22.)-.5);if(d<-.045-.02*h11(floor(vCol.x*PL*22.)))gold=0.;gold=smoothstep(.40,.25,th)*step(-.045-.025*h11(floor(vCol.x*PL*22.)),d);al=vec3(.02,.016,.03);}
else{al=mix(vec3(.016,.012,.032),vec3(.078,.064,.125),k*k)*(.7+.6*fine);
 // the thread: lozenges with a small eye in each, only where the cloth comes forward
 vec2 c=vec2(vCol.x*PL*2.,vObj.y*.30);vec2 q=vec2(c.x+c.y,c.x-c.y),g=abs(fract(q)-.5);float th=smoothstep(.030*(1.+vDepth*.02),.0,.5-max(g.x,g.y)),dot2=smoothstep(.10,.06,length(fract(q)-.5))-smoothstep(.055,.03,length(fract(q)-.5));gold=0.;al=mix(al,vec3(.62,.64,.78)*(.35+.65*k),max(th,dot2)*.8*(.4+.6*smoothstep(90.,20.,vDepth)));al*=1.-.55*exp(-max(-d-.075,0.)*14.);
 if(el<-.92){float r=sin(el*70.);al=mix(vec3(.12,.010,.018),vec3(.30,.020,.030),.5+.5*r);}else if(el<-.86)gold=step(.3,abs(fract(vCol.x*PL*12.)-.5)*2.);}
s.albedo=mix(al,vec3(1.,.66,.26),gold);s.metal=gold*.9;s.rough=mix(.40,.28,gold);s.sss=.25;s.normal=normalize(N+(vec3(vnoise(vPos*1.3),vnoise(vPos*1.3+5.),vnoise(vPos*1.3+9.))-.5)*.16);
s.emissive=giAt(vPos+n*2.5)*mix(al*2.2+vec3(.05,.05,.09),vec3(1.,.66,.26)*.5,gold)*(pow(1.-nv,1.4)*.9+.10);` };
// A face in its own space: x -1..1, y -1.32 (chin) .. 1.28 (crown), looking down +z. open: the eyes, smile -1..1, gape: the mouth
const wide = y => y > .15 ? .95 * Math.sqrt(Math.max(0, 1 - ((y - .15) / 1.13) ** 2)) : .95 * Math.max(0, 1 - ((.15 - y) / 1.47) ** 2.3) ** .60;
function relief(x, y, { open, smile, gape }) {
  const X = Math.abs(x), my = -.55 + smile * x * x * 1.5, brow = .40 + .10 * bell(X - .34, .22) - .06 * smile * bell(X - .2, .2); let z = 0;
  z += .07 * bell(x, .55) * bell(y - .80, .42); z += .085 * bell(y - brow, .085) * smooth(.05, .16, X) * smooth(.74, .52, X); z -= .135 * bell(X - .36, .20) * bell(y - .20, .135); z += .070 * bell(X - .36, .135) * bell(y - .195, .075) * (1.2 - .5 * open);
  const t = clamp((.36 - y) / .60), cut = smooth(-.315, -.225, y); z += (.05 + .235 * t ** 1.35) * bell(x, .075 + .055 * t) * cut * smooth(.52, .34, y); z += .075 * bell(X - .125, .055) * bell(y + .205, .055);
  z += (.085 + .05 * smile) * bell(X - .47, .19) * bell(y + .10 - .06 * smile, .20); z -= .05 * bell(X - .40, .12) * bell(y + .52, .2); z -= .025 * bell(x, .035) * bell(y + .385, .07);
  const lw = .235 + .05 * smile, u = clamp(1 - (x / lw) ** 2); z += .095 * Math.sqrt(u) * bell(y - my - .050 - gape * .5, .040) * (1 - .3 * bell(x, .03)); z += .110 * u ** .7 * bell(y - my + .062 + gape * .5, .050); z -= .045 * bell(y - my, .016 + gape * .3) * smooth(1.1, .8, X / lw);
  z -= .055 * bell(x, .16) * bell(y + .80 + gape * .4, .05); z += .115 * bell(x, .17) * bell(y + 1.02 + gape * .3, .15); return z;
}
export function face(nu, nv, m) {
  const M = new Mold(), dens = y => 1 + 2.6 * bell(y + .56, .15) + 1.8 * bell(y - .24, .22) + 1.4 * bell(y + .20, .12), Y = [-1.3199], N = 400, A = [0]; for (let i = 1; i <= N; i++) A.push(A[i - 1] + dens(-1.32 + 2.6 * (i - .5) / N)); let k = 0; for (let j = 1; j <= nv; j++) { const q = A[N] * j / nv; while (k < N - 1 && A[k + 1] < q) k++; Y.push(Math.min(1.2799, -1.32 + 2.6 * (k + (q - A[k]) / (A[k + 1] - A[k])) / N)); }
  M.grid(nu, nv, (u, v, o) => { const s = u * 2 - 1, e = Math.sign(s) * Math.abs(s) ** 1.22, y = Y[Math.round(v * nv)], x = e * wide(y), dome = .66 * Math.max(0, 1 - Math.abs(e) ** 2.5) ** .62 * Math.max(0, 1 - (Math.abs(y - .02) / 1.34) ** 3.2) ** .55; o.set(x, y, dome + relief(x, y, m) * smooth(1, .78, Math.abs(e)) * smooth(0, .12, dome)); }, () => [m.open, m.smile, m.gape]); return M.build();
}
const MOODS = [{ open: .85, smile: .10, gape: 0 }, { open: .62, smile: .62, gape: .055 }, { open: .55, smile: -.55, gape: .02 }, { open: 1.25, smile: 0, gape: .10 }];
const porcelain = (K, eye) => K.mat('porcelain', () => K.gfx.gMaterial({ name: 'stair-face', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, attributes: 'in vec4 aI;', varyings: 'vec4 vI;vec3 vX;vec3 vY;vec3 vZ;', uniformsGLSL: 'uniform vec3 uE;', uniforms: { uE: col(eye) },
  // the jaw drops when it sings
  vertex: 'vI=aI;float jw=smoothstep(-.50,-.62,pos.y+pos.x*pos.x*.2)*aI.w;pos.y-=jw*.16;pos.z-=jw*.05;vX=normalize(M[0].xyz);vY=normalize(M[1].xyz);vZ=normalize(M[2].xyz);', head: HEAD + /* glsl */`
vec2 cells(vec2 p,out vec2 id){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;id=vec2(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=vec2(h12(i+g+3.1),h12(i+g+17.7)),r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=i+g;}else b=min(b,d);}return vec2(sqrt(a),sqrt(b)-sqrt(a));}`, surface: /* glsl */`
vec3 P=vObj,n=s.normal;vec2 q=P.xy;float X=abs(q.x),sd=vI.z,big=step(1.5,sd),k=fract(sd),lid=vI.x,smile=vCol.y,gp=vCol.z+vI.w*.085,near=smoothstep(60.,8.,vDepth),far=1.+vDepth*.004;
vec3 vd=vec3(dot(V,vX),dot(V,vY),dot(V,vZ));float nv=sat(dot(n,V)),front=step(0.,dot(V,vZ));
// eyes: almond holes, or crescents when it laughs; the mouth: a slit that opens
vec2 e=vec2(X-.36,q.y-.20-.10*(X-.36));float sh=max(0.,smile)*1.1;e.y-=sh*(.03-e.x*e.x*2.2);e.y+=(1.-lid)*(.030-e.x*e.x*1.7);float hw=.165,hh=max(.0001,.092*vCol.x*lid)*(1.-.45*sh),ed=(abs(e.y)-hh*(1.-e.x*e.x/(hw*hw)))*.85;ed=max(ed,abs(e.x)-hw);
float my=-.55+smile*q.x*q.x*1.5,mw=.20+.05*smile,md=abs(q.y-my+.012)-gp*max(0.,1.-q.x*q.x/(mw*mw));if(gp<.004)md=1.;
float hole=min(ed,md);if(front<.5&&hole<0.)discard;
// a piece is gone from the great one
if(big>.5){vec2 g=q-vec2(-.60,.83);float a=atan(g.y,g.x),r=length(g)-.235-.055*sin(a*3.+1.)-.045*sin(a*5.)-.02*sin(a*11.);if(r<0.)discard;hole=min(hole,r*.9+.004);}
vec2 id;vec2 c1=cells(q*(big>.5?1.55:1.25)+k*31.,id),id2;float seam=c1.y+.03*(vnoise(vec3(q*7.,k*9.))-.5),mend=big>.5?1.:step(.62,k)*.8,crk=smoothstep(.032*far,.006,seam)*max(mend,smoothstep(.0,.35,vI.y-.25*h12(id)));vec2 c2=cells(q*13.+k*7.,id2);float fine=smoothstep(.05,.0,c2.y)*near*.30*smoothstep(.42,.62,vnoise(vec3(q*2.2,k*5.)));
vec3 white=mix(vec3(.78,.76,.74),vec3(.90,.89,.88),vfbm(P*2.+k*9.)),paint=vec3(0.);float on=0.,gold=0.;
// lips, brows, rouge, and one mark that is this mask's alone
float up=q.y-my,lw=.235+.05*smile,u=1.-q.x*q.x/(lw*lw),lp=up>0.?up-(.075+gp*.9)*(sqrt(max(u,0.))-.24*exp(-q.x*q.x*900.)):-up-(.095+gp*.9)*sqrt(max(u,0.));float lips=smoothstep(.012,-.006,lp)*step(0.,u);vec3 red=mix(vec3(.50,.010,.022),vec3(.02,.018,.024),step(.72,fract(k*7.3)));
float by=q.y-(.445+.12*exp(-pow((X-.36)/.2,2.)))-.02*sin(k*40.),bw=.020*smoothstep(.66,.30,X)+.004,brow=smoothstep(.008,-.004,abs(by)-bw)*smoothstep(.12,.17,X)*smoothstep(.68,.62,X);float line=smoothstep(.026,.012,abs(ed-.012))*step(-.03,q.y-.05);
float rg=length(vec2(X-.50,(q.y+.16)*1.1)),kind=floor(k*6.);float rouge=kind==1.?smoothstep(.135,.125,rg):exp(-rg*rg*28.)*.55;
on=max(lips,max(brow,line*.9));paint=mix(vec3(.02,.018,.022),red,lips);white=mix(white,vec3(.62,.05,.06),rouge*.75*(1.-big));
if(big<.5){
if(kind==0.){float d=abs(e.x)*3.4+abs(q.y-.20)*1.05-.44;float m=smoothstep(.02,-.01,d)*step(0.,q.x);paint=mix(paint,vec3(.03,.028,.036),m*(1.-on));on=max(on,m);}
if(kind==2.){vec2 t=q-vec2(-.36,-.10);float d=length(t*vec2(1.,.75))-.045*(1.-t.y*5.);gold=max(gold,smoothstep(.01,-.005,d)*step(-.12,t.y)*step(t.y,.16));}
if(kind==3.){vec2 t=q-vec2(0.,.84);float a=atan(t.y,t.x),r=length(t),d=r-.085-.10*pow(.5+.5*cos(a*8.),3.);gold=max(gold,smoothstep(.012,-.006,d)*smoothstep(.055,.065,r)+smoothstep(.045,.038,r));}
if(kind==4.){float m=smoothstep(.01,-.01,q.x+.05*sin(q.y*5.));white=mix(white,vec3(.030,.028,.036),m);paint=mix(paint,vec3(.80,.78,.76),m);}
if(kind==5.){vec2 t=vec2(X-.50,q.y+.18);float a=atan(t.y,t.x),r=length(t),d=abs(fract(r*13.-a/6.28318)-.5)*.077-.010;on=max(on,smoothstep(.006,-.004,d)*smoothstep(.17,.15,r));}}
float rim=max(smoothstep(.925,.945,abs(vUv.x*2.-1.)),smoothstep(.985,.99,abs(vUv.y*2.-1.)));gold=max(max(gold,rim*step(.35,k+big)),crk);
s.albedo=mix(white,paint,on);s.albedo=mix(s.albedo,s.albedo*vec3(.42,.38,.36),fine);s.rough=mix(.13,.34,vnoise(P*3.)*.6);s.metal=0.;s.sss=.55;s.normal=normalize(n+grit(P*3.)*.05);
vec3 en=env(vPos,s.normal,V);s.emissive=en*(.025+.42*pow(1.-nv,4.));s.albedo=mix(s.albedo,vec3(1.,.66,.26)*(.75+.4*vnoise(P*14.)),gold);s.metal=gold;s.rough=mix(s.rough,.26,gold);s.emissive=mix(s.emissive,s.albedo*en*.5+vec3(1.,.62,.24)*.02,gold);
// light leaks out round the holes, through the thin of the porcelain
float lk=exp(-max(hole,0.)*26.)*(.25+.75*lid+vI.w);s.emissive+=uE*lk*(.16+.10*uBeat)*(1.-gold*.6);
if(hole<0.){vec2 w=q-vd.xy/max(vd.z,.25)*.36;bool eye=ed<md;float d=eye?length(w-vec2(sign(q.x)*.36,.20)):length((w-vec2(0.,-.58))*vec2(.8,1.)),em=exp(-d*d*46.),c=exp(-d*d*420.);vec3 li=uE*(.10+em*(1.6+.9*uBeat)+c*7.)+vec3(1.,.55,.40)*c*2.5;s.albedo=vec3(.01);s.rough=1.;s.sss=0.;s.metal=0.;s.emissive=li*(eye?smoothstep(.0,.45,lid):.25+vI.w)*smoothstep(0.,.012,-hole);}
if(front<.5){s.albedo=vec3(.10,.05,.05);s.rough=.8;s.metal=0.;s.emissive=uE*.10*lk;}` }));
export function faces(K, p) {
  const r = K.rnd, Z = K.zone.rad, R = Math.min(Z[0], Z[2]), eye = p.eye || [1, .34, .07], mat = porcelain(K, eye), q = V3(), w = V3(), UP = V3(0, 1, 0), L = [];
  // the great one leans out of the wall on the side where nobody flies
  const a = quiet(K, R * .6, R * .95, [-6, 2, 10]), ca = Math.cos(a), sa = Math.sin(a), d0 = Math.min(K.wall(ca, sa, 2), R * 1.05), top = K.roof(ca * R * .7, sa * R * .7, 0), low = K.floor(ca * R * .7, sa * R * .7, 0), S0 = clamp(Math.min(R * .36, (top - low) / 2.75, quiet.gap * .72), 4, 11.5), B = V3(ca * (d0 - S0 * .34), clamp((top + low) / 2, -8, 8), sa * (d0 - S0 * .34));
  const put = (at, s, big) => { const m = { at, s, big, base: at.clone().multiplyScalar(-1).setY(-at.y * .55).normalize(), look: V3(), lid: big ? 0 : 1, hurt: 0, sing: 0, shut: 0, sulk: 0, jolt: 0, hits: 0, seed: r() * .999 + (big ? 2 : 0), ph: r() * 9 }; m.look.copy(m.base); m.want = m.base.clone(); L.push(m); return m; }, G0 = put(B, S0, true);
  const cloth = felt(K, { nu: 144, nv: 44, gap: 1.0, soft: 3, tight: .7 }); lining(K, 'curtain', { ...cloth, nu: PLEATS * 10, nv: 34, fold: (g, e) => { const c = Math.cos(e), t = g / TAU * PLEATS; return (.55 * Math.cos(t * TAU) + .22 * Math.sin(t * TAU * 2 + e * 5) + .55) * smooth(.18, .75, c) * (e > .62 ? .55 : 1) + (e > .5 && e < .95 ? .5 * smooth(.5, .62, e) : 0); } }, CURTAIN);
  // the others: here and there over the curtains, close together where there is room
  for (let i = 0, n = 170; i < n && L.length < 25; i++) { const y = mix(-.62, .80, (i * .618034 + r() * .02) % 1), t = i * 2.39996 + .4, h = Math.sqrt(1 - y * y); K.world(0, 0, 0, w); q.set(Math.cos(t) * h, y * Z[1] / R, Math.sin(t) * h).normalize(); const l = cloth.of(q), s = r.range(2.7, 4.5) * clamp(R / 28, .6, 1.1), at = q.clone().multiplyScalar(l - s * .62 - .9); if (at.length() < 15 || K.lane(at.x, at.y, at.z) < s * 1.1 + 5.5 || L.some(o => o.at.distanceTo(at) < (o.s * (o.big ? 1.18 : 1) + s) * 1.02)) continue; put(at, s, false); }
  // one draw for each mood
  const small = L.slice(1), draws = [], X = V3(), Y = V3(), M4 = new THREE.Matrix4();
  const pose = list => (i, o) => { const m = list[i]; X.crossVectors(UP, m.look).normalize(); Y.crossVectors(m.look, X); M4.makeBasis(X, Y, m.look); o.quaternion.setFromRotationMatrix(M4); o.position.copy(m.at).addScaledVector(m.base, -m.jolt * m.s * .5); if (!m.big) o.position.y += Math.sin(m.ph) * .08 * m.s; o.scale.setScalar(m.s); };
  const add = (geo, list) => { if (!list.length) { geo.dispose(); return; } const A = new THREE.InstancedBufferAttribute(new Float32Array(list.length * 4), 4); A.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('aI', A); const f = pose(list); draws.push({ list, A, f, mesh: K.many(geo, mat, list.length, f, { moves: true }) }); };
  MOODS.forEach((m, i) => add(face(24, 40, m), small.filter((_, j) => j % 4 === i))); add(face(56, 88, { open: 1.0, smile: .06, gape: 0 }), [G0]);
  // solid, and to be shot at
  let sound = 0; const chip = col([.9, .88, .86]), hit = m => (amount, point) => { m.shut = m.big ? 1.2 : 2.2; m.jolt = Math.min(.5, m.jolt + .25); m.hurt = Math.min(1, m.hurt + .22); m.hits++; if (m.hits > 4 && !m.big) { m.sulk = 8; m.hits = 0; } if (sound <= 0) { sound = .12; K.sound('mask-clink', .7, 4.2 / (m.s + 1.2)); K.sound('hit', .25, 1.7); } if (point) K.G.fx.shards?.(point, 5, chip, 7); };
  for (const m of L) { const { at, s } = m; if (K.lane(at.x, at.y, at.z) > s * 1.05 + 6.6) K.ball(at.x, at.y, at.z, s * (m.big ? .95 : .85)); K.target(at.x, at.y, at.z, s * 1.05, { hit: hit(m) }); }
  // footlights: a ring of shells round the bottom of the house, burning upward into the faces
  const shells = []; for (let i = 0; i < 26; i++) { const g = (i + .5) / 26 * TAU, e = -.72, l = cloth.at(g, e) - 1.9, c = Math.cos(e) * l, x = Math.cos(g) * c, y = Math.sin(e) * l, z = Math.sin(g) * c; if (K.lane(x, y, z) > 8.4) shells.push([x, y, z, g]); }
  if (shells.length) { const M = new Mold(); M.grid(18, 6, (u, v, o) => { const t = (u - .5) * Math.PI, q = v * (1 + .07 * Math.cos(t * 16)); o.set(Math.sin(t) * q * 1.25, Math.cos(t) * q * 1.35 - .1, .55 * (1 - v * v) - .5); }, (u, v) => [0, .45 + .5 * Math.abs(Math.cos((u - .5) * Math.PI * 8)), 0]); turn(M, crisp([[0, -.5], [.95, -.5], [.95, -.3], [.6, -.15], [0, -.1]], .02), 16, () => [0, .8, 0]); M.add(new THREE.SphereGeometry(.30, 10, 8), new THREE.Matrix4().makeTranslation(0, .25, -.42), [3, 1, 0]); K.many(M.build(), works(K, 'footlight', { a: [1, .72, .34], b: [.08, .03, .02], e: [1, .62, .28], k: [.22, .3, 1, 3.2] }), shells.length, (i, o) => { const [x, y, z, g] = shells[i]; o.position.set(x, y, z); o.rotation.set(0, Math.PI / 2 - g, 0, 'YXZ'); o.rotateX(.35); o.scale.setScalar(1.15); }); halos(K, 'foot', shells.length, (i, o) => { const [x, y, z, g] = shells[i]; o.position.set(x - Math.cos(g) * .5, y + .3, z - Math.sin(g) * .5); o.scale.setScalar(2.6); }, [1, .58, .26], .55); for (let i = 0; i < 4; i++) { const g = a + Math.PI / 4 + i * Math.PI / 2; K.light(Math.cos(g) * R * .50, -Z[1] * .58, Math.sin(g) * R * .50, [1, .60, .32], .75, 34); } }
  const key = K.light(B.x + G0.base.x * S0 * 1.9, B.y + S0 * .8, B.z + G0.base.z * S0 * 1.9, p.key || [.74, .82, 1], .9, 40), glow = K.light(B.x + G0.base.x * S0 * .8, B.y + S0 * .1, B.z + G0.base.z * S0 * .8, eye, .1, 26); K.fill(B.x * .9, B.y, B.z * .9, eye, .35);
  const ship = V3(), P0 = V3(), cam = K.gfx.camera, cf = V3(); let sung = 0;
  return { update(dt, S) {
    sound -= dt; const C = chimeOf(K), song = C?.state === 'singing' ? 1 : C?.state === 'waking' ? .45 : 0; sung = damp(sung, song, 1.2, dt); const inside = shipOut(K) < 14; cf.set(0, 0, -1).applyQuaternion(cam.quaternion); ship.copy(K.G.player.pos).sub(K.at);
    for (let i = 0; i < L.length; i++) { const m = L[i]; m.ph += dt * (.5 + .2 * (i % 3)); m.jolt *= Math.exp(-5 * dt); m.shut -= dt; m.sulk -= dt; m.hurt = Math.max(0, m.hurt - dt * .02); P0.copy(ship).sub(m.at); const d = P0.length(); P0.multiplyScalar(1 / Math.max(d, .1));
      // where it would look: at the ship, but no neck turns all the way; when it sulks, at the wall
      if (m.sulk > 0) m.want.copy(m.base).multiplyScalar(-1).addScaledVector(UP, .1).normalize(); else if (inside) { const c = P0.dot(m.base), lim = m.big ? .94 : .30; m.want.copy(P0); if (c < lim) { m.want.addScaledVector(m.base, -c); const l = m.want.length() || 1; m.want.multiplyScalar(Math.sqrt(1 - lim * lim) / l).addScaledVector(m.base, lim); } } else m.want.copy(m.base);
      // seen, it creeps; unseen, it is already looking
      w.copy(m.at).add(K.at).sub(cam.position).normalize(); const seen = smooth(.80, .95, w.dot(cf)); m.look.lerp(m.want, 1 - Math.exp(-dt * mix(6, m.sulk > 0 ? 3 : 1.1, seen))); if (m.look.lengthSq() < .2) m.look.crossVectors(UP, m.want); m.look.normalize();
      const blink = Math.sin(S.time * .37 + m.seed * 40) > .992 ? 0 : 1, open = m.shut > 0 ? 0 : m.big ? smooth(R * 1.25, R * .72, d) : blink; m.lid = damp(m.lid, open, m.big ? 1.6 : 9, dt); m.sing = sung * (.25 + .75 * S.beat) * (.6 + .4 * Math.sin(m.seed * 30 + S.time * 2.1)); }
    for (const D of draws) { const A = D.A.array; for (let i = 0; i < D.list.length; i++) { const m = D.list[i], o = i * 4; A[o] = m.lid; A[o + 1] = m.hurt; A[o + 2] = m.seed; A[o + 3] = m.sing; } D.A.needsUpdate = true; D.mesh.put(D.f); }
    key.power = .75 + .15 * S.beat; glow.power = (.10 + .9 * G0.lid) * (.7 + .5 * S.beat);
  } };
}

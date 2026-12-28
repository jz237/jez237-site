// What the chimes, gates and wells of each hollow are made of. A family lists its matters in order; the red of a vertex colour says which one a part is made of,
// green how polished or exposed it is, blue how much light is let into it. Each family compiles only its own few matters, with its colours written straight into the shader.
import * as THREE from '../../../vendor/three.module.min.js';
const f = v => { const s = String(+v.toFixed(5)); return /[.e]/.test(s) ? s : s + '.'; }, v3 = c => `vec3(${c.map(f).join(',')})`;
// In scope for every matter: P (metres, sticks to the thing), n, e (polish), wake 0..1, lit (light let in here, now), fill 0..1, blaze, hue, vR (own space), vM (motion data), vUv, vA vB vX (crystal axis)
export const metal = ({ base = [.86, .56, .22], pat = [.085, .085, .080], age = .45, dust = 1, shine = .14 } = {}) => `
float g1=vfbm(P*.9),g2=vnoise(P*6.),hm=vnoise(P*9.)*.6+vnoise(P*21.)*.4,dirt=smoothstep(.42,.70,g1+.25*n.y-e*.28+(g2-.5)*.22+${f(age * .35 - .18)}),drip=smoothstep(.55,.75,vnoise(vec3(P.x*2.2,P.y*.25,P.z*2.2)))*${f(age)};
dirt=max(dirt*mix(.45,1.,1.-wake),(1.-wake)*${f(dust)}*smoothstep(-.1,.7,n.y+g2*.4)*.95); vec3 mm=${v3(base)}*(.55+.55*e+.25*(g2-.5));
s.albedo=mix(mm,${v3(pat)}*(.6+.8*g2),max(dirt,drip*.6*(1.-e))); s.metal=1.-max(dirt,drip*.5)*.92; s.rough=mix(mix(.34,${f(shine)},e)+.12*(hm-.5),.86,dirt); float far=smoothstep(8.,30.,vDepth); s.rough=max(s.rough,.12+.16*far); s.normal=normalize(n+(vec3(hm,vnoise(P*9.+5.),vnoise(P*9.+11.))-.5)*.10*(1.-far));`;
// rough rock; e near 1 is a cut and polished face, which shows its bands
export const stone = ({ a = [.05, .045, .05], b = [.2, .18, .18], band = null, bump = .6 } = {}) => `
float g1=vfbm(P*.8),g2=vnoise(P*4.5); s.albedo=mix(${v3(a)},${v3(b)},sat(g1*1.1+g2*.35-.3)); s.rough=.80-.15*g2; s.normal=normalize(n+(vec3(g2,vnoise(P*4.5+7.),vnoise(P*4.5+3.))-.5)*${f(bump)}*(1.-e*.8));
${band ? `{float q=vUv.y*7.+g1*2.6,k=fract(q),id=floor(q); vec3 bc=mix(${v3(band[0])},${v3(band[1])},h11(id+3.)); bc*=.7+.5*smoothstep(.0,.25,k)*smoothstep(1.,.75,k); s.albedo=mix(s.albedo,bc,smoothstep(.5,.9,e)); s.rough=mix(s.rough,.16,smoothstep(.5,.9,e)); s.sss=.3*e;}` : ''}`;
// gem (0) or ice (1): each pixel looks into its own crystal and finds the lit axis there (after crystalMaterial in props-mats.js)
export const crystal = ({ ice = 0, body = [1, 1, 1], rock = [.1, .09, .1], glow = 1 } = {}) => `
vec3 ax=vB-vA; float L=max(length(ax),1e-3),R=max(vX.x,.02),K=vX.y; ax/=L; vec3 W0=vPos-vA; float h=dot(W0,ax)/L; float gr=vnoise(vec3(h*L*2.5/R,vUv.x*9.+K*40.,K*7.))-.5; vec3 N=normalize(n+ax*gr*.16*smoothstep(1.,.7,h)),rd=refract(-V,N,.66); if(dot(rd,rd)<.1)rd=-V;
float b=dot(rd,ax),t=clamp((b*dot(ax,W0)-dot(rd,W0))/max(1.-b*b,.06),0.,R*3.); vec3 q=W0+rd*t; float u=dot(q,ax)/L,dc=length(q-ax*u*L)/R,core=exp(-dc*dc*3.2)*smoothstep(1.02,.25,u)*smoothstep(-.12,.10,u)*(.7+.6*vnoise(vec3(u*L*1.6/R,K*30.,uTime*.12)));
float veil=0.; for(float i=0.;i<2.;i++){vec3 z=(W0+rd*R*(.3+.8*i))/R; veil+=smoothstep(.56,.80,vnoise(z*1.6+K*50.+i*9.))*(1.-i*.3)*.7; veil+=smoothstep(.05,.0,abs(fract(dot(z,normalize(h33(vec3(K*9.,i,3.))-.5))*.8+K*5.)-.5))*.35;}
vec3 ex=W0+rd*R*1.7; ex-=ax*dot(ex,ax); vec3 sx=normalize(cross(ax,abs(ax.y)>.9?vec3(1,0,0):vec3(0,1,0))),sy=cross(sx,ax); float back=h11(floor((atan(dot(ex,sy),dot(ex,sx))/6.28318+.5)*6.)*7.3+K*91.),nv=sat(dot(N,V)),fr=pow(1.-nv,3.),base=smoothstep(.22,.02,h),li=lit*${f(glow * .55)}; vec3 amb=giAt(vPos-n*R*.8+rd*1.5);
${ice ? `vec3 bd=mix(vec3(.10,.30,.46),vec3(.78,.92,1.),sat(veil*.75+back*.30+fr*.4)); float fro=smoothstep(.45,.9,n.y+vnoise(P*1.4)-.4)*mix(.95,.5,wake); s.albedo=mix(bd*${v3(body)}*.55,vec3(.85,.92,.97),max(fro,base*.6)); s.rough=mix(.05+.12*sat(gr+.4),.7,fro); s.sss=.85; s.emissive=hue*li*(core*(1.+uBass)+veil*core*.6+back*.05)+mix(hue,vec3(1.),.55)*li*pow(core,3.)*.6+bd*amb*(.55+.6*back+.7*veil)*(1.-fro*.6)+vec3(.7,.9,1.)*fr*amb*.6;`
  : `vec3 bd=mix(hue*hue*.55+.015,mix(vec3(1.),hue,.45),sat(veil*.6+back*.35+fr*.5)); s.albedo=mix(bd*bd*${v3(body)}*.22,${v3(rock)},base*.8); s.rough=.055+.10*sat(gr+.3)+base*.4; s.sss=.55*(1.-base); s.emissive=hue*li*(core*(.55+.8*uBass)*(.45+.9*back)+back*.05+veil*(.05+core*.6))*(1.-base*.5)+mix(hue,vec3(1.),.30)*li*pow(core,4.)*.75+bd*amb*(.12+.45*back+.3*veil)*(1.-base)+mix(hue,vec3(1.),.5)*fr*(amb*.45+li*.05);`} s.normal=N;`;
// fired earth: slip rings left by the wheel, soot, and hairline cracks the heat shows through. e is raw broken edge, which glows
export const clay = ({ a = [.24, .085, .040], b = [.46, .21, .11], heat = 1 } = {}) => `
float g1=vfbm(P*.7),g2=vnoise(P*7.),wheel=vnoise(vec3(1.,P.y*5.,1.))*.6+.4*g2; s.albedo=mix(${v3(a)},${v3(b)},sat(g1*1.3-.15+wheel*.25)); float soot=smoothstep(.45,.75,vfbm(P*.45+9.)+.18*n.y); s.albedo*=1.-.75*soot; float glaze=smoothstep(.55,.62,vnoise(vec3(P.x*1.3,P.y*.35,P.z*1.3)+3.))*(1.-e); s.albedo=mix(s.albedo,vec3(.025,.07,.075),glaze*.8); s.rough=mix(.75,.12,glaze); s.normal=normalize(n+vec3(0.,wheel-.5,0.)*.35+(vec3(g2,vnoise(P*7.+4.),vnoise(P*7.+8.))-.5)*.25);
vec3 cp=P*.95; vec3 ci=floor(cp),cf=fract(cp); float d1=9.,d2=9.; for(int i=0;i<27;i++){vec3 g=vec3(i%3,(i/3)%3,i/9)-1.; vec3 r=g+h33(ci+g)-cf; float d=dot(r,r); if(d<d1){d2=d1;d1=d;}else d2=min(d2,d);} float ck=smoothstep(.055,.0,sqrt(d2)-sqrt(d1))*(1.-e*.7); s.albedo*=1.-.8*ck; float ht=${f(heat)}*(ck*.75+e*(.85+.3*vnoise(P*3.-vec3(0.,uTime*.8,0.)))); s.albedo*=1.-.6*e; s.emissive+=mix(blackbody(min(ht*(.35+.40*min(lit,1.5)),.72)),hue*ht*.6,.25)*min(lit,5.)*.85;`;
// rock run to liquid, crusting over where it sleeps
export const melt = ({ crust = .5 } = {}) => `
vec3 q=P*1.4+vec3(0.,-uTime*.35,0.); float a=vfbm(q+vfbm(q*.7+uTime*.1)*1.6),k=smoothstep(${f(crust)},${f(crust - .22)},a+.25*(1.-min(lit,1.))); float ht=sat(k*(.55+.45*vnoise(q*2.6))+.12); s.albedo=mix(vec3(.03,.024,.022),vec3(.05,.01,0.),k); s.rough=mix(.85,.35,k); s.normal=normalize(n+(vec3(a,vnoise(q*2.),vnoise(q*2.+5.))-.5)*.8*(1.-k)); s.emissive+=mix(blackbody(ht*1.05)*2.2,hue*ht*2.4,.35)*(.10+min(lit,5.)*.8);`;
// living things. e: how thin and lit from behind, vUv: x across, y along
export const petal = ({ a = [.32, .06, .16], b = [.95, .55, .62], vein = 13, freck = 1 } = {}) => `
float v=vUv.y,x=vUv.x-.5,vn=pow(1.-abs(fract((x+x*v*.35)*${f(vein)}+.5)-.5)*2.,5.)*smoothstep(1.,.35,v)+pow(max(0.,1.-abs(x)*26.),2.)*.8,fk=${f(freck)}*smoothstep(.70,.78,vnoise(vec3(vUv.x*24.,v*30.,2.)))*smoothstep(.75,.15,v); s.albedo=mix(${v3(a)},${v3(b)},smoothstep(.0,.9,v)*(.75+.25*vnoise(P*2.))); s.albedo=mix(s.albedo,hue*.7,.14); s.albedo*=1.-.45*vn-.55*fk; s.albedo*=mix(.45,1.,wake); s.rough=.42; s.sss=.95; s.normal=normalize(n+vec3(vn-.3,0.,vn-.3)*.18); s.emissive+=mix(hue,vec3(1.),.15)*(vn*.50+fk*.25+smoothstep(.93,1.,v)*.5+.05)*min(lit,4.)*.6;`;
export const leaf = ({ a = [.030, .060, .022], b = [.10, .26, .055] } = {}) => `
float g=vfbm(P*1.4),v=vUv.y,rb=pow(1.-abs(fract(v*9.-abs(vUv.x-.5)*3.)-.5)*2.,6.)*e; s.albedo=mix(${v3(a)},${v3(b)},sat(g*1.2-.1+rb*.6))*mix(.6,1.,wake); s.rough=.5; s.sss=.35+.5*e; s.normal=normalize(n+(vec3(g,vnoise(P*8.),vnoise(P*8.+4.))-.5)*.35); s.emissive+=hue*rb*.10*min(lit,3.);`;
// blown glass with something alight in it. e 0: clear ball, 1: the filament pattern of caught lightning
export const bulb = ({ tint = [.5, .8, .8], bolt = 0 } = {}) => `
float nv=sat(dot(n,V)),fr=pow(1.-nv,2.5); vec3 rd=refract(-V,n,.75); float core=pow(nv,3.),sw=vfbm(vR*2.2+rd*.9+vec3(0.,-uTime*.35,uTime*.2)); s.albedo=${v3(tint)}*.10; s.rough=.05; s.sss=.6; float br=0.; ${bolt ? 'vec3 z=vR*1.5+rd*.7; float w=vnoise(z*1.6+uTime*1.1)-.5,w2=vnoise(z*3.1-uTime*1.7+4.)-.5; br=smoothstep(.10,.0,abs(w+w2*.35))*(.4+.6*nv)*(.6+.6*step(.4,h11(floor(uTime*13.))));' : ''}
s.emissive+=mix(hue,vec3(1.),.35)*(core*(.55+.9*sw)+br*2.2+.04)*lit*.85+mix(hue,vec3(1.),.6)*fr*(giAt(vPos+n*2.)*.9+lit*.10);`;
// a pearl that shines dark: night colours sliding round it, and a slow fire deep inside
export const pearl = () => `
float nv=sat(dot(n,V)),fr=pow(1.-nv,2.),g=vfbm(P*1.6+uTime*.03); vec3 ir=.5+.5*cos(6.28318*(fr*.9+g*.35+n.y*.15)+vec3(0.,2.1,4.2)); s.albedo=vec3(.018,.015,.020)+ir*.05*fr; s.metal=.35; s.rough=.10; vec3 rd=refract(-V,n,.7); float sw=vfbm(vR*2.4+rd*1.1+vec3(0.,uTime*.22,0.)),sl=smoothstep(.47,.62,sw)*smoothstep(.15,.8,nv); s.emissive+=(hue*sl*1.5+mix(hue,vec3(1.),.5)*pow(sl,4.)*3.)*lit*.55+ir*giAt(vPos+reflect(-V,n)*4.)*(.10+.9*fr)+mix(hue,ir,.4)*fr*.35*min(lit,2.);`;
// drawn wire that light runs along
export const wire = ({ base = [1, .66, .28], run = 2.2 } = {}) => `
float pul=pow(.5+.5*sin(vUv.y*${f(run * 6)}-uTime*2.6+vUv.x),12.),g=vnoise(P*5.); s.albedo=${v3(base)}*mix(.30,1.,wake)*(.7+.5*g); s.metal=.95; s.rough=mix(.55,.16,wake*.7+e*.3); s.emissive+=mix(hue,vec3(1.),.2)*(e*.18+pul*(.4+e))*min(lit,6.)*wake;`;
// sand the lightning drank: a gritty skin over dark glass, split by cracks that keep the light
export const fulgurite = ({ sand = [.40, .34, .26], glass = [.020, .055, .058], skin = .5 } = {}) => `
float g1=vfbm(P*1.1),g2=vnoise(P*8.),sk=smoothstep(${f(skin - .10)},${f(skin + .10)},g1+.35*(g2-.5)+.12*n.y)*(1.-e); s.albedo=mix(${v3(glass)},${v3(sand)}*(.5+.8*g2),sk); s.rough=mix(.07,.88,sk); s.sss=.4*(1.-sk); s.normal=normalize(n+(vec3(g2,vnoise(P*8.+4.),vnoise(P*8.+9.))-.5)*mix(.12,.8,sk)); float w=vnoise(P*1.7+3.)-.5+.35*(vnoise(P*4.3)-.5),ck=smoothstep(.055,.0,abs(w))*(1.-.7*smoothstep(7.,22.,vS)),fr=pow(1.-sat(dot(n,V)),3.); s.emissive+=mix(hue,vec3(1.),.35)*(ck*(1.3-sk*.5)+(1.-sk)*.10+e*.25*smoothstep(.4,.7,vnoise(P*2.6-vec3(0.,uTime*1.4,0.))))*lit*.55+(1.-sk)*fr*giAt(vPos+n*2.)*.8;`;
// lime cups that sea things live in, and the pale shell of a font
export const shell = ({ a = [.20, .21, .17], b = [.62, .60, .50] } = {}) => `
float g=vnoise(P*3.),rb=.5+.5*sin(vUv.x*6.28318*9.); s.albedo=mix(${v3(a)},${v3(b)},sat(vUv.y*.8+rb*.35*e+g*.4-.2)); s.rough=.72; s.sss=.35; s.normal=normalize(n+(vec3(rb,g,vnoise(P*6.))-.5)*.30); s.albedo*=1.-.7*smoothstep(.85,1.,vUv.y)*(1.-e); s.emissive+=hue*smoothstep(.9,1.,vUv.y)*(1.-e)*.12*min(lit,3.);`;
// night-blue enamel sown with gold stars
export const enamel = ({ a = [.010, .030, .11], gold = [1, .68, .26] } = {}) => `
float g=vfbm(P*1.3); vec3 c=P*2.4,i=floor(c),r=fract(c)-.5-(h33(i)-.5)*.6; float st=smoothstep(.13,.06,length(r))*step(.55,h13(i+4.)),sp=pow(max(0.,1.-abs(r.x)*9.),2.)*smoothstep(.34,.0,abs(r.y))*step(.80,h13(i+4.)); st=max(st,sp); s.albedo=mix(${v3(a)}*(.6+g),${v3(gold)}*.9,st); s.metal=st; s.rough=mix(.12,.25,st); s.emissive+=mix(hue,vec3(1.),.3)*st*.30*min(lit,3.);`;
export const plain = ({ a = [.05, .08, .03], b = [.12, .20, .07], sss = .7 } = {}) => `float g=vnoise(P*2.); s.albedo=mix(${v3(a)},${v3(b)},g)*(.6+.6*e); s.rough=.45; s.sss=${f(sss)}; s.emissive+=hue*e*.08*min(lit,3.);`;

// A thing may stand in a room that has glow colours of its own (gfx.roomGlow, see props-mats.js `roomed`): the hue in aI.z carries the room as well, hue + 2 x (its number + 1), 0 for the hollow's own
export const roomGlow = gfx => { const R = gfx.roomGlow ||= { a: { value: Array.from({ length: 14 }, () => gfx.U.uGlow.value.clone()) }, b: { value: Array.from({ length: 14 }, () => gfx.U.uGlow2.value.clone()) } }; return { uRoomA: R.a, uRoomB: R.b }; };
export const ROOM = { glsl: 'uniform vec3 uRoomA[14],uRoomB[14];', vary: ' vec3 vGa; vec3 vGb;', vertex: '{int rm=int(floor(aI.z*.5+.01)); vI.z=aI.z-2.*float(rm); vGa=uRoomA[rm]; vGb=uRoomB[rm];}', hue: 'mix(vGa,vGb,vI.z)' };
const HEAD = /* glsl */`
#define RIG(R_,C_,T_) {mat3 r_=R_;vec3 c_=C_,t_=T_;pos=r_*(pos-c_)+c_+t_;nrm=r_*nrm;pA=r_*(pA-c_)+c_+t_;pB=r_*(pB-c_)+c_+t_;}
float ez(float o,float d){o=clamp(o*1.4-d*.4,0.,1.);return o*o*(3.-2.*o);}
mat3 rotA(vec3 u,float a){float c=cos(a),s=sin(a),k=1.-c;return mat3(u.x*u.x*k+c,u.x*u.y*k+u.z*s,u.x*u.z*k-u.y*s,u.x*u.y*k-u.z*s,u.y*u.y*k+c,u.y*u.z*k+u.x*s,u.x*u.z*k+u.y*s,u.y*u.z*k-u.x*s,u.z*u.z*k+c);}
`;
// matters: list of the strings above. body: the standing part of a chime, with its charge drawn on it from foot to head; otherwise rings, hearts, gates and basins.
// aI for a body: (charge, blaze, hue, how far awake) · for the rest: (fill, or a gate's reach in radii, glow, hue, how far a gate is open)
// move: GLSL that may shift pos, nrm (and a crystal's ends pA, pB) using aM and uTime
export function chimeMaterial(gfx, { name, matters, move = '', body = false, gauge = '(vR.y+7.4)/14.6' }) {
  return gfx.gMaterial({
    name: 'chime-' + name + (body ? '' : '-trim'), side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, attributes: 'in vec4 aA,aB,aI,aM;', varyings: 'vec4 vI; vec4 vM; vec3 vR; vec3 vA; vec3 vB; vec3 vX; float vS;' + ROOM.vary, uniformsGLSL: ROOM.glsl, uniforms: roomGlow(gfx), vertexHead: HEAD,
    vertex: /* glsl */`vI=aI; ${ROOM.vertex} vM=aM; vS=length(M[0].xyz); vec3 pA=aA.xyz,pB=aB.xyz; float t=uTime; vR=pos;
${body ? 'float k=aI.w,blaze=aI.y;' : 'float open=aI.w; if(aM.w>8.5){pos.xz*=mix(1.02,max(aI.x,1.12),aM.x)/max(length(pos.xz),.01); vR=pos;} else if(aM.w>.5)'} { ${move} }
vA=(M*vec4(pA,1.)).xyz; vB=(M*vec4(pB,1.)).xyz; vX=vec3(aA.w*vS,aB.w,vS);`,
    surface: /* glsl */`
vec3 hue=${ROOM.hue},n=s.normal,P=vR*vS+vI.z*17.; float e=vCol.g,inl=vCol.b,blaze=vI.y,wake,fill,lit; int mt=int(vCol.r+.5);
${body ? `{float c=vI.x,g=clamp(${gauge},.0,1.),run=.55+.45*sin(g*46.-uTime*6.); fill=smoothstep(c+.005,c-.03,g); float front=smoothstep(.05,.0,abs(g-c))*step(.01,c)*step(c,.99); lit=fill*(1.2+1.3*run*step(.05,inl)+blaze*3.5+2.*uBeat*inl)+front*7.+.02; wake=max(vI.w,c*.5);}`
      : 'fill=min(vI.x,1.); wake=fill; lit=fill*blaze*(1.3+1.2*uBeat*step(.05,inl))+.02;'}
${matters.map((m, i) => `${i ? 'else ' : ''}if(mt==${i}){${m}}`).join('\n')}
if(inl>.05){s.albedo=mix(s.albedo,vec3(.02),inl);s.metal*=1.-inl;s.rough=mix(s.rough,.12,inl);s.emissive+=mix(hue,vec3(1.),.25)*inl*lit*1.1;}`
  });
}
// The light that hangs in a shut gate, one sheet for each. aI: (open, seconds since it was struck, hue, reach in radii). `look` fills vec3 col and float al from:
// p (in gate radii, p.y is up), r, R metres from the middle, a angle, kn, open, hue, gold, wob (slow noise), ring (the shiver of a blow), refr(offset) = the scene bent behind it
export function filmMaterial(gfx, { name, look, move = '' }) {
  return gfx.fxMaterial({
    name: 'gate-' + name, attributes: 'in vec4 aI,aM;', varyings: 'vec4 vI; vec4 vM; vec3 vR; float vS;', vertexHead: HEAD + 'vec3 pA,pB;', vertex: `vI=aI; vM=aM; vS=length(M[0].xyz)/aI.w; float open=aI.w>0.?aI.x:0.,t=uTime; vR=pos; { ${move} }`,
    head: 'float ez(float o,float d){o=clamp(o*1.4-d*.4,0.,1.);return o*o*(3.-2.*o);} vec3 refr(vec2 o){vec2 u=suv+o/(1.+vDepth*.05);if(sceneDist(u)<vDepth)u=suv;return vec3(sceneAt(u+o*.02).r,sceneAt(u).g,sceneAt(u-o*.02).b);}',
    fragment: /* glsl */`
vec2 p=vec2(vR.x,-vR.z)*(vM.w>.5?1.:vI.w); float open=vI.x,kn=vI.y,r=length(p),R=r*vS,a=atan(p.y,p.x); vec3 hue=mix(uGlow,uGlow2,vI.z),gold=vec3(1.,.72,.36),N=normalize(vNrm); if(dot(N,V)<0.)N=-N;
float wob=vnoise(vec3(p*vS*.35,uTime*.3)),ring=kn<2.5?sin(R*2.4-uTime*16.)*exp(-kn*1.6)*exp(-abs(R-kn*22.)*.18):0.; vec3 col=vec3(0.); float al=0.;
${look}
col+=hue*abs(ring)*1.4*step(open,.9); al*=soft(.5); c=vec4(col*soft(.5),al);`
  });
}

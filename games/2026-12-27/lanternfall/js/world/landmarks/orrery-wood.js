// The cabinet maker's bench, beside the clockmaker's one in orrery-kit.js: polished veneer, painted carving, leaves, and the beam that falls through a keyhole.
// A vertex colour means: r = worn edge, g = matter (0 wood, 1/4 paint one, 2/4 paint two, 3/4 inner light, 1 brass), b = way of the grain and which board it was cut from.
// The grain runs up, along z, along x, or curls round itself; a wood that asks for boards has them in place of the last.
export const UP = 0, ACROSS = 1, ALONG = 2, BURL = 3;
export const wood = (dir = 0, id = 0, r = 0) => [r, 0, (dir + .05 + .9 * (id - Math.floor(id))) / 4], PAINT1 = [0, .25, 0], PAINT2 = [0, .5, 0], LAMP = [0, .75, 0], GOLD = [0, 1, 0];
// cut from a plate: the faces of its bevel are worn
export const board = (dir, id) => { const a = wood(dir, id), b = wood(dir, id, 1), c = wood(dir, id, .25); return (p, n) => { const z = Math.abs(n.z); return z > .95 ? a : z > .2 ? b : c; }; };
export const painted = c => (p, n) => { const z = Math.abs(n.z); return z > .95 || z < .2 ? c : [.9, c[1], c[2]]; };
export const timber = (K, key, { dark = [.030, .011, .006], mid = [.135, .052, .022], pale = [.34, .165, .075], one = [.55, .40, .22], two = [.05, .20, .08], lamp = [1, .7, .36], gold = [.80, .52, .22], rough = .30, boards = 0, extra = '', head = '', uniforms = {}, uniformsGLSL = '', varyings = '', vertex = '' } = {}) => K.mat(key, () => { const C = c => new K.THREE.Color(...c); return K.gfx.gMaterial({ name: 'orrery-' + key, side: K.THREE.DoubleSide, defines: { HAS_COLOR: 1 }, head, varyings, vertex,
  uniformsGLSL: 'uniform vec3 uW0,uW1,uW2,uP1,uP2,uLm,uGd; uniform vec4 uK; uniform float uLit;' + uniformsGLSL, uniforms: { uW0: C(dark), uW1: C(mid), uW2: C(pale), uP1: C(one), uP2: C(two), uLm: C(lamp), uGd: C(gold), uK: new K.THREE.Vector4(rough, boards, 0, 0), uLit: 1, ...uniforms }, surface: /* glsl */`
vec3 P=vObj,n=s.normal; float worn=sat(vCol.r),kind=floor(vCol.g*4.+.5),bb=vCol.b*4.,dir=floor(bb),id=fract(bb),far=sat(vDepth/70.);
vec3 q=dir<.5?P:dir<1.5?P.xzy:P.yxz; float tone,groove=0.,lum=1.;
if(dir>2.5&&uK.y<=0.){vec3 u=P*.30+id*19.; u+=1.5*vec3(vfbm(u),vfbm(u+7.3),vfbm(u+3.9)); float e=vfbm(u*1.5); tone=.5+.5*sin(e*34.); tone=mix(tone,1.-smoothstep(.0,.35,abs(vnoise(u*2.6)-.5)*2.),.35)*.85+.12*vnoise(P*5.);}
else{ if(dir>2.5){float y=P.y/uK.y,b=floor(y),f=fract(y); id=h11(b*1.7+3.); q=P.yxz; q.y+=P.z; groove=smoothstep(.10,.02,f)+.5*smoothstep(.9,1.,f); lum=.75+.45*id; n=normalize(n+vec3(0.,.22*(f-.5),0.));}
 q+=id*vec3(31.7,17.3,53.1); float w=vfbm(vec3(q.x*.17,q.y*.034,q.z*.17)),r=(q.x+q.z)*.62+w*7.5; float line=.5+.5*sin(r*4.6),fine=vnoise(vec3(q.x*8.,q.y*.45,q.z*8.)),pore=vnoise(vec3(q.x*21.,q.y*1.1,q.z*21.));
 tone=.50*line*line+.42*smoothstep(.25,.75,w)+mix(.24*fine+.14*pore,.19,far)-.08; }
vec3 al=mix(uW0,uW1,smoothstep(0.,.55,tone)); al=mix(al,uW2,smoothstep(.55,1.05,tone)); al*=lum*(.82+.36*h11(id*77.)); al*=1.-.85*groove; al=mix(al,uW2*1.25,worn*.55);
s.rough=uK.x+.16*(1.-tone)+.3*groove-.08*worn; float g=vfbm(P*.6+3.),f=vnoise(P*4.);
if(kind==1.||kind==2.){vec3 p=vCol.r>1.5?vec3(.62,.035,.020):kind==1.?uP1:uP2; if(vCol.r>1.5)worn=0.; al=mix(p*(.55+.75*g+.25*f),mix(al,p,.35)*1.25,worn*.6); s.rough=.55; s.sss=.25;}
if(kind==4.){al=mix(uGd*(.72+.4*f),uGd*vec3(.30,.26,.22),smoothstep(.50,.78,g)*(1.-worn)*.75); al=mix(al,uGd*1.3,worn*.6); s.metal=1.; s.rough=.22+.16*f;}
s.albedo=al; s.normal=normalize(n+(vec3(f,vnoise(P*4.+5.),vnoise(P*4.+11.))-.5)*.035);
if(kind==3.){float e=pow(sat(abs(dot(n,V))),1.1); s.albedo=uLm*.12; s.rough=.18; s.emissive=mix(uLm,vec3(1.),.2*e)*uLit*(.45+.9*e)*(.8+.35*f)*(.92+.16*uBeat);}
${extra}` }); });
// a carved leaf: rises from its stalk along y, folded on its rib and curling over
export function leaf(K, l, w, { lobes = 3.5, curl = .35, fold = .35, n = 14, bite = .30 } = {}) {
  const { THREE } = K, P = [], U = [], I = [], C = [-1, -.55, 0, .55, 1]; for (let i = 0; i <= n; i++) { const t = i / n, h = w * Math.pow(Math.sin(Math.PI * Math.min(1, .04 + .96 * Math.pow(t, .78))), .75) * (1 - bite + bite * Math.abs(Math.cos(t * Math.PI * lobes))) + .001, ang = curl * 2.2 * t * t; for (const c of C) { const back = Math.abs(c) === 1 ? .16 * l / n * 2 : 0; P.push(c * h, l * t * Math.cos(ang * .5) - back, l * t * Math.sin(ang * .5) - fold * Math.abs(c) * h + (c ? 0 : .06 * w)); U.push(c, t); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j; I.push(a, a + 1, a + 5, a + 1, a + 6, a + 5); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
export const leafy = c => (p, n, u) => Math.abs(u) > .9 ? [.75, c[1], c[2]] : Math.abs(u) < .1 ? [.45, c[1], c[2]] : c;
// The light of a keyhole on whatever stands in its way. uKo: middle of the hole, uKx: out through it, uKz: across, uKd: the way the light travels, uKr: size of the round part, foot of the slot, its half widths
export const KEYLIGHT = K => ({ uniformsGLSL: 'uniform vec3 uKo,uKx,uKz,uKd,uKc; uniform vec4 uKr;', uniforms: { uKo: new K.THREE.Vector3(), uKx: new K.THREE.Vector3(1, 0, 0), uKz: new K.THREE.Vector3(0, 0, 1), uKd: new K.THREE.Vector3(-1, -1, 0), uKc: new K.THREE.Color(.55, .76, 1), uKr: new K.THREE.Vector4(7, 14, 3, 5) },
  head: 'float keyhole(vec2 p){float h=clamp(-p.y/uKr.y,0.,1.),w=mix(uKr.z,uKr.w,h); return min(length(p)-uKr.x,max(abs(p.x)-w,max(p.y,-p.y-uKr.y)));}\nvec3 keylight(vec3 p,vec3 n){vec3 q=p-uKo; float o=dot(q,uKx); if(o>-.4)return vec3(0.); float t=o/dot(uKd,uKx); q-=uKd*t; float soft=.18+t*.022,m=1.-smoothstep(-soft,soft,keyhole(vec2(dot(q,uKz),q.y))); return uKc*m*sat(dot(n,-uKd))/(1.+t*.012);}\n',
  extra: 's.emissive+=mix(s.albedo,vec3(.10),s.metal*.3)*keylight(vPos,s.normal)*5.5;' });

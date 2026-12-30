// What the rooms of the Hollow on the Table are made with: the toy box of The First Bell and, on top of its matters, those of a maker's bench: kraft card, fluted edges, brushed steel, graphite, turned brass, glue, print, pencil lacquer, glass.
import { THREE, Toy, V, TAU, clamp, lerp, smooth, mix, hash, lump, place, frame, spline, toy, live, strike, songOf, freeAt, PAINT, WOOD, PLUSH, GOLD, PANE, STONE, WOOL, GLAZE, LAMP, GEM, PAPER, GRIT } from './firstbell-near-kit.js';
import { shell, veil, clearBehind } from './firstbell-shell.js'; import { shipIn, waysOf, chimeOf, inside } from './almanac-far-kit.js';
export { THREE, Toy, V, TAU, clamp, lerp, smooth, mix, hash, lump, place, frame, spline, live, strike, songOf, freeAt, shell, veil, clearBehind, shipIn, waysOf, chimeOf, inside, PAINT, WOOD, PLUSH, GOLD, PANE, STONE, WOOL, GLAZE, LAMP, GEM, PAPER, GRIT };
export const CARD = 20, STEEL = 21, LEAD = 22, FLUTE = 23, GLUE = 24, PRINT = 25, LACQUER = 26, BRASS = 27, CLOTH = 28;
export const KRAFT = [.52, .36, .20], YELLOW = [.92, .52, .035], brass = [.80, .50, .19], steel = [.56, .59, .62], PINE = [.80, .56, .31];
export const calm = K => !!K.G.save?.settings?.reducedFlash, damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
// In scope: s, k, A, P, lit, q1, q2, q3, grit, nv, near, vUv (metres, unless the maker says otherwise), vF.w (a number of the piece's own)
const EXTRA = /* glsl */`
if(k==20){ // kraft card: short fibres lying every way, the flutes under the skin, soft where it was handled
 vec2 u=vUv; float f1=vnoise(vec3(u*vec2(1.3,9.),vF.w*7.)),f2=vnoise(vec3((u.x+u.y)*2.2,(u.x-u.y)*8.,vF.w*3.)),fl=sin(u.x*6.4); s.albedo=A*(.74+.30*f1+.20*f2)*(.82+.30*q1); s.albedo=mix(s.albedo,A*.42,smoothstep(.80,.90,f1)*.45*near); s.albedo=mix(s.albedo,A*1.6,smoothstep(.80,.92,f2)*.40*near); s.albedo*=1.+.05*fl*near; s.rough=.90; s.sss=.25; s.normal=normalize(n+vec3(f1-.5,f2-.5,.5-f1)*.16*near); s.emissive=A*lit*(1.+hit); }
else if(k==21){ // steel, brushed along
 float b=vnoise(vec3(vUv.x*38.,vUv.y*.35,vF.w*9.)),b2=vnoise(vec3(vUv.x*9.,vUv.y*.12,vF.w*5.)),ru=smoothstep(.66,.80,q1*.6+q2*.35+.12*q3)*uWorn; s.albedo=mix(A*(.72+.30*b+.18*b2),vec3(.22,.085,.035)*(.6+.8*q2),ru); s.metal=1.-ru*.95; s.rough=mix(.20+.16*b+.10*q2,.85,ru); s.normal=normalize(n+vec3(b-.5,0.,.5-b)*.16); s.emissive=A*lit; }
else if(k==22){ s.albedo=vec3(.075,.078,.088)*(.7+.7*q2); s.metal=.55; s.rough=.36+.2*q3; s.normal=normalize(n+grit*.2); }
else if(k==23){ // the cut edge of corrugated card: two skins and the wave between them. uv: along in metres, across 0..1
 vec2 u=vUv; float hgt=max(vF.w,.3)*3.,ph=u.x/hgt*6.2832,w=.5+.36*sin(ph),sk=min(u.y,1.-u.y); float on=max(smoothstep(.12,.08,sk),smoothstep(.13,.07,abs(u.y-w)*.8)); on=mix(.55,on,smoothstep(.45,.1,vDepth*.0016/hgt*2.)); s.albedo=mix(A*.10,A*(.9+.25*q3),on); s.rough=.95; s.normal=normalize(n+grit*.2); s.emissive=A*lit*on; }
else if(k==24){ // glue: clear honey, with light in its depth and a bubble or two
 float m=vfbm(P*.7+vF.w*7.),bu=smoothstep(.76,.84,vnoise(P*2.7)); vec3 rf=refract(-V,n,.75); s.albedo=A*.35; s.rough=.06+.05*q2; s.sss=1.; s.emissive=A*(giAt(vPos+rf*3.)*(.7+.6*m)+giAt(vPos+n*3.)*pow(1.-nv,2.)*.8)+A*lit*(.35+.7*m*nv)*(1.+2.*hit)+A*bu*.05; }
else if(k==25){ // print: words nobody can read, set in columns
 vec2 u=vUv; float row=floor(u.y*1.55),f=fract(u.y*1.55),col=floor(u.x/9.),cx=u.x-col*9.; float len=h12(vec2(row,col)+vF.w*13.)<.16?4.2:8.1; float w=vnoise(vec3(u.x*2.3,row*7.+col*3.,vF.w)),ink=smoothstep(.30,.42,f)*smoothstep(.78,.66,f)*step(.5,cx)*step(cx,len)*smoothstep(.30,.40,w); ink*=smoothstep(.9,.25,vDepth*.0016*1.55*2.); float fb=vnoise(vec3(u*vec2(3.,17.),2.)); s.albedo=mix(A*(.84+.2*fb)*(.9+.14*q1),vec3(.07,.062,.055),ink*(.62+.3*q3)); s.rough=.92; s.sss=.5; s.normal=normalize(n+grit*.10); s.emissive=A*lit; }
else if(k==26){ // lacquer on a pencil: thick and yellow, with the marks of somebody's teeth and the wood under them
 float w=q1*.55+q2*.35+.12*q3,chip=smoothstep(.64,.67,w)*uWorn; float g=vnoise(vec3(vUv.x*9.,vUv.y*.4,3.)); s.albedo=mix(A*(.86+.18*q2),vec3(.70,.47,.25)*(.7+.5*g),chip); s.rough=mix(.16+.08*q3,.85,chip); s.normal=normalize(n+grit*.05+grit*.4*chip); s.emissive=A*lit; }
else if(k==27){ // brass turned on a lathe: rings, thumb marks, green in the corners
 float r=vnoise(vec3(vUv.y*21.,2.,vF.w)),st=smoothstep(.56,.74,q1*.7+q2*.4)*uWorn; s.albedo=mix(A*(.80+.28*r),A*vec3(.42,.36,.28),st*.8); s.metal=1.-.35*st; s.rough=.17+.10*r+.30*st; s.normal=normalize(n+vec3(0.,(r-.5)*.12,0.)+grit*.05); s.emissive=A*lit; }
else if(k==28){ // book cloth: a weave with the light on its ridges
 vec2 u=vUv*7.; float a=abs(sin(u.x*3.1416)),b=abs(sin(u.y*3.1416)),wv=mix(.7,mix(a,b,step(.5,fract((floor(u.x)+floor(u.y))*.5))),smoothstep(.5,.1,vDepth*.012)); s.albedo=A*(.55+.55*wv)*(.8+.35*q1); s.rough=.85; s.normal=normalize(n+vec3(a-.5,b-.5,.5-a)*.25*near); s.emissive=A*lit; }
`;
export const matter = (K, key, o = {}) => toy(K, key, { worn: .7, ...o, extra: EXTRA + (o.extra || '') });
// a flat board of corrugated card: skins above and below, flutes to be seen in its edges. The board lies in the xz plane of `m`
export function board(t, m, w, d, th, col = KRAFT, own = 0, lid = null) {
  t.at(m).ink(col, CARD, 0, 0, own).sheet(1, 1, (u, v, o) => o.set((u - .5) * w, th / 2, (v - .5) * d), { uv: (u, v) => [u * w, v * d] }).ink(lid || col, CARD, 0, 0, own + .3).sheet(1, 1, (u, v, o) => o.set((.5 - u) * w, -th / 2, (v - .5) * d), { uv: (u, v) => [u * w, v * d] }); const E = (L, f) => t.ink(col, FLUTE, 0, 0, th).sheet(1, 1, (u, v, o) => f((u - .5) * L, (v - .5) * th, o), { uv: (u, v) => [u * L, v] });
  E(w, (a, b, o) => o.set(a, b, d / 2)); E(-w, (a, b, o) => o.set(a, b, -d / 2)); E(d, (a, b, o) => o.set(-w / 2, b, a)); E(-d, (a, b, o) => o.set(w / 2, b, a)); return t.at(null);
}
// a pencil from its foot to its point along +y, L long, R thick: six sides, sharpened, painted, with a brass sleeve and a chewed end
export function pencil(t, m, L, R, col = YELLOW, { chewed = true } = {}) {
  const hexa = a => { const q = ((a % (TAU / 6)) + TAU / 6) % (TAU / 6) - TAU / 12; return R * .92 / Math.max(.88, Math.cos(q)) ; }, ring = (y0, y1, n, r, o = {}) => t.sheet(24, n, (u, v, q) => { const a = u * TAU, y = lerp(y0, y1, v), k = r(a, v, y); q.set(Math.cos(a) * k, y, Math.sin(a) * k); }, { wrap: true, uv: (u, v) => [u * TAU * R, lerp(y0, y1, v)], ...o }), c = L - R * 5.2;
  t.at(m).ink(col, LACQUER, 0, 0, .2); ring(R * 3.4, c, 26, (a, v, y) => { const e = (c - y) / R; const bite = chewed ? .24 * R * Math.max(0, lump(a * 1.4 + 3, y / R * 1.1, 2)) * smooth(9, 3.4, y / R) : 0; return hexa(a) - bite; }); // the paint
  ring(c - R * .1, L - R * 1.3, 8, (a, v, y) => { const w = clamp((y - c) / (R * 5.2)); return Math.min(hexa(a) + .01, R * 1.02 * (1 - w) + R * .02); }, { f: () => [WOOD, 0, 0, .4], col: () => PINE }); ring(L - R * 1.35, L, 4, (a, v) => R * .27 * (1 - v) + .02 * R, { f: () => [LEAD, 0, 0, 0] });
  t.ink(brass, BRASS).lathe([[R * .98, R * 1.0], [R * 1.05, R * 1.1], [R * 1.05, R * 1.5], [R * .97, R * 1.6], [R * .97, R * 1.9], [R * 1.05, R * 2.0], [R * 1.05, R * 2.6], [R * .97, R * 2.7], [R * .97, R * 3.0], [R * 1.05, R * 3.1], [R * 1.05, R * 3.5], [R * .9, R * 3.55]], 24).ink([.74, .25, .22], PLUSH).lathe([[0, -R * .3], [R * .6, -R * .26], [R * .9, 0], [R * .93, R * .3], [R * .93, R * 1.05]], 20, { wob: (a, y) => 1 + .05 * Math.sin(a * 3 + 1) }); return t.at(null);
}
// what a cotton reel is: two flanges and the thread between them, wound in y turns
export function reel(t, m, R, H, col, own = .1) {
  const e = H * .14, r = R * .80; t.at(m).ink(PINE, WOOD, 0, 0, own).lathe([[R * .22, 0], [R * .92, 0], [R, e * .3], [R, e * .75], [R * .9, e], [r * .9, e]], 32).lathe([[r * .9, H - e], [R * .9, H - e], [R, H - e * .75], [R, H - e * .3], [R * .92, H], [R * .22, H]], 32); const n = 14; t.ink(col, WOOL, 0, 0, 0).sheet(32, n * 4, (u, v, o) => { const a = u * TAU, y = lerp(e, H - e, v), k = r + .035 * R * Math.abs(Math.sin(v * n * Math.PI)) + .02 * R * Math.sin(a * 2 + v * 9); o.set(Math.cos(a) * k, y, Math.sin(a) * k); }, { wrap: true, uv: (u, v) => [v * n / 3, u * 3] }); return t.at(null);
}
// The direction out of the middle with most room between a thing there and the ways: at(a) -> places in metres that have to be free. Ties go to the one nearest `like`
export function quiet(K, at, { like = 0, n = 72, not = [] } = {}) { let best = like, b = -1e9; for (let i = 0; i < n; i++) { const a = like + i / n * TAU; let m = 99; for (const [x, y, z] of at(a)) m = Math.min(m, K.lane(x, y, z)); for (const q of not) m -= 40 * Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(a - q[0]), Math.cos(a - q[0]))) / q[1]); const s = Math.min(m, 26) - .8 * Math.abs(Math.atan2(Math.sin(a - like), Math.cos(a - like))); if (s > b) { b = s; best = a; } } return best; }

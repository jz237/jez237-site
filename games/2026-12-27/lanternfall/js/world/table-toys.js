// The eleven toys: in every small room of the likeness lies the great thing of that room, made as small. One geometry, one draw, under 5000 triangles.
//   toysOf(level, toSmall) -> BufferGeometry | null, in the metres of the world (toSmall(THREE.Vector3) puts a place of the great hollow into the small one). The caller owns it and disposes of it.
//     position normal uv color aF (matter, light, sway, a number: see firstbell-near-kit.js) and aH: xyz = where the part is hinged, w = 16 * way of moving + number of the toy in TOYS
//     ways of moving: 0 none, 1 a lid that opens about z, 2 stands up out of the page (y), 3 tips about x and z, 4 its light burns as high as its number says
//   toyMatter(gfx) -> the matter to draw it with. uniforms.uToy.value[TOYS.indexOf('b')] = 0..1: how far the thing has moved (start: the lid open, b: the castle up, table: the crumb of light); uniforms.uTip.value: how far the tray leans, radians
import { THREE, Toy, V, TAU, hash, place, spline, toy, PAINT, WOOD, GOLD, PAPER, GLAZE, LAMP, WOOL } from './landmarks/firstbell-near-kit.js';
export const TOYS = ['start', 'plan', 'table', 'a', 'b', 'c', 'w1', 'cache', 'cache2', 'warden', 'exit'];
import { PAINT as PAINTED } from './likeness-mesh.js';
const CARD = [.52, .36, .20], YEL = [.95, .62, .06], BLUE = [.035, .15, .46], CHALK = [.72, .84, .95], BRASS = [.86, .58, .20], INK = [.05, .035, .03];
// every toy round its own middle, in small metres; hinge(x, y, z, way) marks what is made after it
const MAKE = {
  // a box lid propped open by a match that has been struck
  start(t, hinge) {
    t.ink(CARD, PAPER).box(0, -1.62, 0, 4.4, .16, 4.4, .05); for (const [x, z, w, d] of [[-2.1, 0, .16, 4.4], [0, 2.1, 4.1, .16], [0, -2.1, 4.1, .16]]) t.box(x, -.95, z, w, 1.3, d, .03);
    hinge(-2.2, -.28, 0, 1); t.ink([.70, .50, .28], PAPER).box(0, -.16, 0, 4.7, .18, 4.7, .06); for (const [x, z, w, d] of [[2.3, 0, .1, 4.7], [0, 2.3, 4.6, .1], [0, -2.3, 4.6, .1]]) t.ink(CARD, PAPER).box(x, -.36, z, w, .42, d, .02); t.ink([.80, .20, .10], PAPER).box(.2, -.05, 0, 2.6, .05, 1.3, .0);
    hinge(0, 0, 0, 0); t.ink([.84, .62, .36], WOOD).tube([V(1.35, -1.55, .5), V(2.0, .55, .75)], .10, 4, { ends: true }); t.ink([.10, .05, .04], PAINT).add(new THREE.IcosahedronGeometry(.19, 1).scale(1, 1.3, 1).translate(2.02, .62, .76));
  },
  // a slip of blue paper, two corners curled, the hollow drawn on it
  plan(t) {
    const F = (u, v, o) => { const x = (u - .5) * 5.4, z = (v - .5) * 3.6, c = Math.max(0, x * .5 + z * .75 - 1.75), d = Math.max(0, -x * .5 - z * .75 - 1.75); o.set(x - c * .3 + d * .3, -1.3 + c * c * 1.5 + d * d * 1.5 + .05 * Math.sin(x * 1.7), z - c * .3 + d * .3); }; t.ink(BLUE, PAPER).sheet(14, 10, F);
    const P = V(), line = L => t.ink(CHALK, PAPER, .5).tube(L.map(([a, b]) => { F(a, b, P); return V(P.x, P.y + .05, P.z); }), .035, 3); for (let r = 0; r < 5; r++) { const a = [.5, .22, .3, .74, .72][r], b = [.5, .3, .72, .3, .7][r], s = r ? .07 : .13; line(Array.from({ length: 9 }, (_, i) => [a + Math.cos(i / 8 * TAU) * s, b + Math.sin(i / 8 * TAU) * s * 1.45])); if (r) line([[a + (.5 - a) * .25, b + (.5 - b) * .25], [a + (.5 - a) * .55, b + (.5 - b) * .55]]); }
    t.ink(BRASS, GOLD).lathe([[0, -1.22], [.2, -1.2], [.24, -1.1], [.08, -1.0], [.07, -.7], [.17, -.6], [0, -.48]], 8);
  },
  // the table itself, and on it, smaller still, the whole hollow once more, with a crumb of light over it: places out of the level, so it is the truth
table(t, hinge, level, N) {
    const k = 1 / 49, Y = -3.43 + .3, TOP = -5.0, W = [.20, .085, .036], at = q => V((q[0] - N.pos[0]) * k, Y + q[1] * k, (q[2] - N.pos[2]) * k); t.ink(W, WOOD).box(0, TOP - .16, 0, 9.4, .32, 9.4, .09); for (const x of [-1, 1]) { for (const z of [-1, 1]) t.at(place(x * 3.9, TOP - 1.1, z * 3.9)).lathe([[.14, -1.0], [.30, -.9], [.16, -.6], [.30, -.1], [.18, .4], [.34, .8]], 6); t.at(null).box(0, TOP - .55, x * 3.9, 7.4, .5, .13, 0).box(x * 3.9, TOP - .55, 0, .13, .5, 7.4, 0); }
    for (const e of level.edges || []) { if (e.kind === 'exit') continue; const L = []; for (let i = 0; i < 6; i++) L.push(at(e.pts[Math.round(i / 5 * (e.pts.length - 1))])); t.ink([.74, .50, .26], PAPER, .16).tube(L, Math.max(.15, e.r * k * .8), 4); }
    for (const n of level.nodeList || []) { const c = PAINTED[n.id] || CARD, p = at(n.pos), r = Math.max(.24, (n.rad[0] + n.rad[2]) / 2 * k * .92), h = Math.max(.2, n.rad[1] * k), m = Math.max(...c); t.at(place(p.x, p.y, p.z)).ink([.62, .42, .22], PAPER, .10).lathe([[r * .25, -h], [r * .75, -h * .72], [r, 0], [r * 1.02, h * .3]], 10).ink(c.map(v => v / m * .8), PAPER, .75).lathe([[0, -h * .8], [r * .7, -h * .62], [r * .9, h * .1], [r * .92, h * .3]], 10).ink([1, .70, .30], LAMP, 2.6).lathe([[r * .90, h * .30], [r * 1.06, h * .33]], 10).at(null); t.ink([.62, .42, .22], WOOD).tube([V(p.x, p.y - h * .9, p.z), V(p.x, TOP, p.z)], .045, 3); }
    hinge(0, Y + 1.5, 0, 4); t.ink([1, .80, .36], LAMP, 5).add(new THREE.IcosahedronGeometry(.17, 1).translate(0, Y + 1.5, 0)); hinge(0, 0, 0, 0); },
  // a tray with a bead in it
  a(t, hinge) { hinge(0, -1.2, 0, 3); t.ink([.58, .30, .14], WOOD).box(0, -1.2, 0, 3.8, .14, 3.8, .04); for (const [x, z, w, d] of [[-1.9, 0, .2, 4], [1.9, 0, .2, 4], [0, 1.9, 3.6, .2], [0, -1.9, 3.6, .2]]) t.box(x, -.96, z, w, .5, d, .05); t.ink([.78, .16, .08], PAINT); for (const [x, z] of [[-.9, -.9], [1, -.2], [-.2, 1.1]]) t.at(place(x, -1.12, z)).lathe([[.5, 0], [.52, .07], [.42, .08], [.34, -.02], [0, -.03]], 9); t.at(null).ink([.30, .75, .95], GLAZE, .5).add(new THREE.SphereGeometry(.3, 12, 8).translate(.55, -.8, .75)); hinge(0, 0, 0, 0); },
  // the castle that stands up when the great one does
  b(t, hinge) {
    for (const s of [-1, 1]) { t.ink([.55, .10, .12], PAPER).box(s * 1.4, -1.66, 0, 2.8, .08, 3.6, .0); t.ink([.90, .82, .66], PAPER).sheet(5, 1, (u, v, o) => o.set(s * (.05 + u * 2.55), -1.5 + .3 * Math.sin(Math.min(1, u * 1.5) * Math.PI) * (1 - u * .6), (v - .5) * 3.3)); }
    hinge(0, -1.4, 0, 2); const wall = (x, z, w, h, col, n) => { const o = [[-w / 2, 0], [w / 2, 0], [w / 2, h]]; for (let i = 0; i < n; i++) { const a = w / 2 - w * (i + .5) / n, q = w / n / 4; if (i < n) o.push([a + q, h], [a + q, h - .16], [a - q, h - .16], [a - q, h]); } o.push([-w / 2, h]); t.ink(col, PAPER, .06).at(place(x, -1.4, z)).plate(o, [], .05, 0).at(null); };
    wall(0, .7, 2.6, 1.1, [.86, .52, .50], 5); wall(0, .1, 1.7, 1.9, [.80, .42, .44], 3); for (const x of [-1.2, 1.2]) { wall(x, .35, .62, 1.7, [.90, .60, .54], 2); t.ink([.10, .22, .46], PAPER).at(place(x, .28, .35)).lathe([[.42, 0], [0, .85]], 5).at(null); } t.ink([.10, .22, .46], PAPER).at(place(0, .46, .1)).lathe([[.55, 0], [0, 1.1]], 5).at(null); t.ink([1, .74, .30], LAMP, 2.4).box(0, -.02, .15, .26, .42, .06, 0); hinge(0, 0, 0, 0);
  },
  // the piece with the moon on it
  c(t) { const o = [], side = (x0, y0, x1, y1, k) => { const dx = x1 - x0, dy = y1 - y0; for (let i = 0; i < 9; i++) { const s = i / 9, b = k * (Math.abs(s - .5) < .2 ? Math.sqrt(Math.max(0, .04 - (s - .5) ** 2)) * 1.5 : 0); o.push([x0 + dx * s - dy * b, y0 + dy * s + dx * b]); } }; side(-1.3, -1.3, 1.3, -1.3, 1); side(1.3, -1.3, 1.3, 1.3, -1); side(1.3, 1.3, -1.3, 1.3, -1); side(-1.3, 1.3, -1.3, -1.3, 1); t.at(place(0, .1, 0, -.28, -.5)).ink([.07, .27, .31], PAPER).plate(o, [], .34, .07); t.ink([1, .88, .58], PAPER, .9).at(place(0, .1, 0, -.28, -.5).multiply(place(.1, .15, .2, Math.PI / 2))).lathe([[.72, 0], [.7, .04], [0, .05]], 14).at(null); },
  // a glass, and in it a brush
  w1(t) { t.ink([.32, .16, .52], GLAZE, .35).lathe([[0, -1.7], [1.0, -1.7], [1.1, -1.5], [1.24, .1], [0, .12]], 16); t.ink([.66, .76, .82], GLAZE, .10).lathe([[1.27, .1], [1.36, 1.0], [1.42, 1.02], [1.3, .1]], 16); const M = place(.1, .1, 0, .12, .4, -.36); t.at(M).ink([.72, .12, .06], PAINT).lathe([[.06, 3.0], [.16, 2.2], [.15, .9], [.13, .7]], 8); t.ink(BRASS, GOLD).lathe([[.14, .7], [.18, .5], [.17, .2]], 8); t.ink([.95, .72, .12], PAINT, .2).lathe([[.17, .2], [.26, -.2], [.16, -.8], [0, -1.2]], 8).at(null); },
  // a spyglass
  cache(t) { const M = place(0, -.4, 0, .5, .7, Math.PI / 2); t.at(M).ink([.16, .06, .04], PAINT).lathe([[.52, -1.5], [.52, .0]], 12); t.ink(BRASS, GOLD).lathe([[0, -1.56], [.6, -1.6], [.62, -1.35], [.53, -1.3]], 12).lathe([[.52, -.05], [.57, 0], [.57, .15], [.43, .16], [.43, 1.0], [.48, 1.02], [.48, 1.15], [.34, 1.16], [.34, 1.9], [.44, 1.95], [.40, 2.1], [.2, 2.12], [0, 2.05]], 10); t.ink([.45, .75, 1], LAMP, .8).lathe([[.45, -1.63], [0, -1.72]], 12).at(null); },
  // a scrap of newspaper, crumpled
  cache2(t) { t.ink([.64, .62, .55], PAPER).sheet(10, 8, (u, v, o) => { const x = (u - .5) * 3, z = (v - .5) * 2.5, i = Math.round(u * 10), j = Math.round(v * 8); o.set(x * .86, -1.2 + hash(i * 3 + j * 17, 1) * .75 + .22 * x * x * .3, z * .86 + hash(i + j * 5, 2) * .2); }); for (let r = 0; r < 7; r++) t.ink(INK, PAPER).at(place((r % 2 - .5) * 1.1, -.42 + .02 * r, -.9 + r * .28, .1, 0, (r % 2 - .5) * -.2)).box(0, 0, 0, .9 - .3 * hash(r, 5), .03, .1, 0).at(null); },
  // the jointed figure, asleep in the pose of the great one: sitting, its head on its arms
  warden(t) {
    const W = [.72, .50, .27], bone = (a, b, r, q = r * .7) => { const A = V(...a), B = V(...b), n = 5; t.ink(W, WOOD).tube(Array.from({ length: n }, (_, i) => V().lerpVectors(A, B, i / (n - 1))), s => q + (r - q) * Math.sin(Math.min(1, s * 1.15 + .12) * Math.PI), 6); }, ball = (p, r, c = W) => t.ink(c, WOOD).add(new THREE.SphereGeometry(r, 7, 5).translate(...p));
    t.ink([.05, .24, .15], PAPER).box(0, -1.7, 0, 4.6, .08, 3.6, .02); ball([0, -1.25, .75], .42); bone([0, -1.15, .7], [0, -.15, .1], .46, .3); ball([0, -.05, .02], .2); t.ink(W, WOOD).add(new THREE.SphereGeometry(.36, 11, 8).scale(.82, 1.15, .9).rotateX(1.15).translate(0, -.02, -.52));
    for (const s of [-1, 1]) { ball([s * .5, -.2, .1], .17); bone([s * .5, -.2, .1], [s * .95, -.75, -.5], .16, .1); ball([s * .95, -.75, -.5], .12); bone([s * .95, -.75, -.5], [s * -.15, -.52, -.72], .13, .08); ball([s * .3, -1.3, .6], .2); bone([s * .3, -1.3, .6], [s * .62, -.72, -.75], .21, .12); ball([s * .62, -.7, -.78], .14); bone([s * .62, -.7, -.78], [s * .6, -1.55, -1.05], .16, .09); t.ink(W, WOOD).box(s * .6, -1.6, -1.25, .22, .14, .5, 0); }
  },
  // a parcel
  exit(t) { t.ink([.62, .42, .23], PAPER).at(place(0, -.7, 0, 0, .35)).box(0, 0, 0, 3.0, 1.9, 2.3, .1); t.ink([.86, .80, .66], WOOL); const h = .97, w = 1.52, d = 1.17; t.tube([V(-w, 0, 0), V(-w, h, 0), V(0, h + .03, 0), V(w, h, 0), V(w, 0, 0), V(w, -h, 0)], .05, 5).tube([V(0, 0, -d), V(0, h, -d), V(0, h + .03, 0), V(0, h, d), V(0, 0, d), V(0, -h, d)], .05, 5); for (const s of [-1, 1]) t.tube(spline([[0, h + .05, 0], [s * .5, h + .45, .18], [s * .72, h + .16, .1], [0, h + .05, 0]], 8), .045, 4); t.ink([.86, .20, .13], PAPER).box(.95, .55, d + .02, .5, .55, .03, 0).at(null); }
};
export function toysOf(level, toSmall) {
  const t = new Toy(), H = [], p = V(), nodes = level.nodeList || []; let n = 0; TOYS.forEach((id, k) => {
    const N = nodes.find(q => q.id === id); if (!N) return; toSmall(p.set(...N.pos), p); const one = new Toy(), h = []; let now = [0, 0, 0, 0]; const mark = () => { while (h.length < one.size) h.push(now); }; MAKE[id](one, (x, y, z, w) => { mark(); now = [x, y, z, w]; }, level, N); mark();
    const rad = Math.min(...N.rad) / 7, s = id === 'table' ? 1 : Math.min(1.15, rad / 2.75), at = place(p.x, p.y - (id === 'table' ? .3 : 0), p.z, 0, 0, 0, s); t.graft(one, at); for (const q of h) H.push(p.x + q[0] * s, at.elements[13] + q[1] * s, p.z + q[2] * s, q[3] * 16 + k); n++; }); if (!n) return null; const g = t.build(); g.setAttribute('aH', new THREE.Float32BufferAttribute(H, 4)); g.name = 'toys'; return g;
}
const MOVE = /* glsl */`
{ float way=floor(aH.w/16.+.01); float num=uToy[int(aH.w-way*16.+.5)]; vec3 o=aH.xyz;
 if(way>.5&&way<1.5){ float a=mix(.24,1.08,num),c=cos(a),d=sin(a); vec2 q=pos.xy-o.xy; pos.xy=o.xy+vec2(c*q.x-d*q.y,d*q.x+c*q.y); nrm.xy=vec2(c*nrm.x-d*nrm.y,d*nrm.x+c*nrm.y); }
 else if(way>1.5&&way<2.5){ pos.y=o.y+(pos.y-o.y)*max(num,.02); pos.z+=(1.-num)*(position.y-o.y)*.9; }
 else if(way>2.5&&way<3.5){ vec3 q=pos-o; q.y+=q.z*-sin(uTip.x)+q.x*sin(uTip.y); pos=o+q; }
 else if(way>3.5) vF.y*=num; }`;
export function toyMatter(gfx) { const m = toy({ mat: (k, f) => f(), gfx }, 'small', { worn: .5, attributes: 'in vec4 aH;', vertex: MOVE, uniformsGLSL: `uniform float uToy[${TOYS.length}]; uniform vec2 uTip;`, uniforms: { uToy: { value: TOYS.map(id => id === 'table' ? 1 : 0) }, uTip: { value: new THREE.Vector2() } } }); return m; }

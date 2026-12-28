// The hollows. Each is a hand-placed graph of chambers and tunnels; compileLevel turns it into shapes for the world worker.
import { rng, clamp } from '../core/noise.js';
// node: [id, x, y, z, radius | [rx,ry,rz], role]   roles: start hub chime warden exit cache well
// edge: [a, b, tunnelRadius, bow]                  bow bends the tunnel sideways, in metres
export const HOLLOWS = [
  { id: 'geode', sites: ['chime', 'chime', 'echo'], name: 'The Geode Mouth', sub: 'Hollow I', warden: 'carillon', sculpt: 'geode', seed: 1101, size: [360, 200, 360],
    line: 'Every wall down here is a throat, and something is humming.',
    palette: { rockA: [.085, .075, .13], rockB: [.30, .25, .33], rockC: [.52, .29, .20], cover: [.36, .33, .38, .5], cut: [.62, .38, .85], glow: [.52, .20, 1.0], glow2: [1.0, .50, .14], fog: [.060, .050, .115], fogDensity: 0.0034, amb: [.010, .009, .018], mats: ['strata', 'geodeskin', 'crystalcut'], lift: [.96, .98, 1.06] },
    nodes: [['start', -140, 62, -130, 20, 'start'], ['fork', -78, 40, -84, [30, 22, 30], 'hub'], ['gallery', -20, 6, -20, [52, 36, 48], 'hub'], ['a', -128, -14, 6, 27, 'chime'], ['b', 66, 46, -110, [30, 26, 34], 'chime'], ['c', 98, -34, 4, [30, 32, 28], 'chime'], ['w1', -84, -52, 88, 22, 'well'], ['cache', 20, -66, -88, 14, 'cache'], ['cache2', 136, 36, 70, 13, 'cache'], ['warden', 26, -14, 112, [50, 44, 46], 'warden'], ['exit', 146, 70, 146, 20, 'exit']],
    edges: [['start', 'fork', 10, 8], ['fork', 'gallery', 12, -12], ['fork', 'a', 9, 14], ['fork', 'b', 10, -18], ['gallery', 'a', 10, 8], ['gallery', 'c', 11, 10], ['b', 'c', 9, 16], ['a', 'w1', 8, -10], ['w1', 'gallery', 8, 12], ['gallery', 'warden', 11, 0, 'gate'], ['warden', 'exit', 11, 14, 'exit']] },
  { id: 'nave', sites: ['ember', 'chime', 'thief'], name: 'The Drowned Nave', sub: 'Hollow II', warden: 'precentor', sculpt: 'nave', seed: 2207, size: [380, 200, 360], liquid: { y: -34, kind: 'water', color: [.018, .15, .19], glow: [.03, .32, .34] },
    line: 'The water remembers the shape of a hymn. Do not let it teach you.',
    palette: { rockA: [.075, .105, .11], rockB: [.30, .31, .25], rockC: [.11, .19, .14], cover: [.075, .135, .06, .85], cut: [.55, .75, .66], glow: [.06, .85, .74], glow2: [1.0, .56, .16], fog: [.018, .062, .080], fogDensity: 0.0034, amb: [.005, .012, .015], mats: ['pale', 'moss', 'strata'], lift: [.94, 1.04, 1.02] },
    nodes: [['start', -150, 58, 0, 19, 'start'], ['nave1', -78, 14, 0, [54, 42, 30], 'hub'], ['nave2', 28, 4, -6, [62, 54, 36], 'hub'], ['a', -62, -34, -104, [32, 28, 32], 'chime'], ['b', -44, 26, 108, [30, 30, 32], 'chime'], ['c', 86, -52, 96, [34, 30, 30], 'chime'], ['w1', 20, 52, -102, 21, 'well'], ['cache', -140, -52, 66, 14, 'cache'], ['cache2', 104, 60, 54, 13, 'cache'], ['warden', 116, -24, -78, [48, 42, 52], 'warden'], ['exit', 160, 66, -148, 19, 'exit']],
    edges: [['start', 'nave1', 11, 6], ['nave1', 'nave2', 17, 0], ['nave1', 'a', 10, 16], ['nave1', 'b', 10, -14], ['nave2', 'c', 11, 12], ['b', 'c', 9, -18], ['a', 'w1', 9, 10], ['w1', 'nave2', 9, -8], ['nave2', 'warden', 12, 0, 'gate'], ['warden', 'exit', 11, -12, 'exit']] },
  { id: 'kiln', sites: ['siege', 'snarl', 'ember'], name: 'The Kiln', sub: 'Hollow III', warden: 'auger', sculpt: 'kiln', seed: 3313, size: [360, 220, 380], liquid: { y: -58, kind: 'melt', color: [1, .28, .05], glow: [.55, .15, .02] },
    line: 'Something is still firing the pots. It has been doing so for nine thousand years.',
    palette: { rockA: [.036, .034, .040], rockB: [.115, .098, .096], rockC: [.150, .060, .036], cover: [.20, .185, .180, .75], cut: [.35, .20, .14], glow: [1.0, .27, .04], glow2: [.10, .55, 1.0], fog: [.080, .036, .026], fogDensity: 0.0036, amb: [.014, .008, .007], mats: ['basalt', 'ash', 'basalt'], lift: [1.06, .98, .92] },
    nodes: [['start', 0, 80, -158, 19, 'start'], ['drop', 0, 34, -112, [28, 34, 28], 'hub'], ['floor', 0, -26, -20, [64, 38, 54], 'hub'], ['a', -118, 6, -74, [30, 30, 30], 'chime'], ['b', 120, -4, -66, [32, 28, 34], 'chime'], ['c', -96, -40, 78, [34, 28, 34], 'chime'], ['w1', 92, 40, 30, 20, 'well'], ['cache', -148, 58, 10, 13, 'cache'], ['cache2', 20, 66, 40, 14, 'cache'], ['warden', 54, -20, 118, [56, 46, 50], 'warden'], ['exit', -70, 82, 160, 19, 'exit']],
    edges: [['start', 'drop', 11, 0], ['drop', 'floor', 13, 10], ['drop', 'a', 9, 12], ['drop', 'b', 9, -12], ['floor', 'b', 11, 14], ['floor', 'c', 11, -10], ['a', 'c', 9, 16], ['b', 'w1', 9, 8], ['w1', 'floor', 8, -14], ['floor', 'warden', 12, 0, 'gate'], ['warden', 'exit', 11, 16, 'exit']] },
  { id: 'rime', sites: ['mirror', 'echo', 'pilgrim'], name: 'The Rime Organ', sub: 'Hollow IV', warden: 'organ', sculpt: 'rime', seed: 4421, size: [360, 240, 360],
    line: 'Cold enough that sound falls out of the air. Listen for it landing.',
    palette: { rockA: [.16, .30, .42], rockB: [.46, .60, .70], rockC: [.20, .34, .40], cover: [.80, .86, .92, 1], cut: [.70, .90, 1.0], glow: [.14, .52, 1.0], glow2: [1.0, .46, .26], fog: [.045, .080, .125], fogDensity: 0.0032, amb: [.010, .016, .026], vein: .5, mats: ['ice', 'snow', 'ice'], lift: [.95, 1.0, 1.08] },
    nodes: [['start', 142, 88, 0, 19, 'start'], ['well', 86, 40, 0, [30, 52, 30], 'hub'], ['pipes', 0, -14, 0, [54, 64, 54], 'hub'], ['a', 92, -56, -92, [32, 28, 32], 'chime'], ['b', 34, 62, 112, [32, 26, 30], 'chime'], ['c', -76, 48, -92, [30, 34, 32], 'chime'], ['w1', 96, -40, 84, 21, 'well'], ['cache', 0, 92, -40, 13, 'cache'], ['cache2', -20, -90, 100, 14, 'cache'], ['warden', -108, -40, 56, [50, 54, 50], 'warden'], ['exit', -148, 88, 140, 19, 'exit']],
    edges: [['start', 'well', 11, 6], ['well', 'pipes', 13, 0], ['well', 'a', 9, 14], ['well', 'b', 10, -12], ['pipes', 'a', 10, -10], ['pipes', 'c', 11, 12], ['b', 'c', 9, 34], ['a', 'w1', 9, 22], ['w1', 'pipes', 9, -10], ['pipes', 'warden', 12, 0, 'gate'], ['warden', 'exit', 11, 14, 'exit']] },
  { id: 'heart', sites: ['thief', 'mirror', 'siege'], name: 'The Unlit Heart', sub: 'Hollow V', warden: 'unlit', sculpt: 'heart', seed: 5531, size: [380, 220, 380],
    line: 'Here is what the others were singing to keep asleep.',
    palette: { rockA: [.013, .013, .020], rockB: [.042, .038, .050], rockC: [.055, .026, .030], cover: [.10, .095, .11, .35], cut: [.95, .66, .28], glow: [1.0, .56, .15], glow2: [.34, .52, 1.0], fog: [.040, .036, .056], fogDensity: 0.0024, amb: [.008, .007, .012], vein: .28, mats: ['obsidian', 'filigree', 'gold'], lift: [1.02, .98, 1.0] },
    nodes: [['start', 0, 78, 158, 20, 'start'], ['nar', 0, 40, 108, [28, 26, 28], 'hub'], ['ring1', -92, 10, 62, [30, 30, 30], 'hub'], ['ring2', 92, 10, 62, [30, 30, 30], 'hub'], ['a', -138, -36, -34, [32, 30, 32], 'chime'], ['b', 138, -36, -34, [32, 30, 32], 'chime'], ['c', 0, -72, 84, [36, 24, 36], 'chime'], ['w1', 0, 56, 22, 20, 'well'], ['cache', -140, 62, 110, 13, 'cache'], ['cache2', 140, 62, 110, 13, 'cache'], ['ante', 0, -20, 20, [26, 26, 24], 'hub'], ['warden', 0, -10, -84, [62, 58, 58], 'warden'], ['exit', 0, 84, -162, 20, 'exit']],
    edges: [['start', 'nar', 11, 0], ['nar', 'ring1', 10, 12], ['nar', 'ring2', 10, -12], ['ring1', 'a', 10, 10], ['ring2', 'b', 10, -10], ['ring1', 'c', 9, -12], ['ring2', 'c', 9, 12], ['nar', 'w1', 9, 0], ['w1', 'ante', 9, 0], ['ring1', 'ante', 9, 0], ['ring2', 'ante', 9, 0], ['ante', 'warden', 12, 0, 'gate'], ['warden', 'exit', 11, 10, 'exit']] }
];
const R3 = r => Array.isArray(r) ? r : [r, r, r];
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], sub = (a, b) => add(a, b, -1), len = a => Math.hypot(...a), nrm = a => { const l = len(a) || 1; return a.map(v => v / l); };
export function compileLevel(spec, quality = {}) {
  const r = rng(spec.seed), vox = quality.vox || 1.6, n = spec.size.map(s => Math.ceil(s / vox) + 1), origin = spec.size.map(s => -s / 2);
  const nodes = {}, prims = [], edges = [];
  for (const [id, x, y, z, rad, role] of spec.nodes) {
    const N = nodes[id] = { id, pos: [x, y, z], r: Math.min(...R3(rad)), rad: R3(rad), role, links: [] };
    prims.push({ k: 'ell', c: N.pos, r: N.rad, blend: 9 });
    if (role !== 'start' && role !== 'exit') for (let i = 0; i < (N.r > 34 ? 6 : 3); i++) { const d = r.dir(), q = r.range(.3, .5); prims.push({ k: 'ell', c: [0, 1, 2].map(a => N.pos[a] + d[a] * N.rad[a] * .72), r: N.rad.map(v => v * q), yaw: r() * 6, blend: 8 }); }
  }
  for (const [a, b, tr, bow = 0, kind] of spec.edges) {
    const A = nodes[a], B = nodes[b], d = sub(B.pos, A.pos), L = len(d), side = nrm([-d[2], (r() - .5) * L * .3, d[0]]), pts = [], K = Math.max(6, Math.ceil(L / 11));
    for (let i = 0; i <= K; i++) { const t = i / K, w = Math.sin(t * Math.PI); pts.push(add(add(A.pos, d, t), side, bow * w + (kind ? 0 : Math.sin(t * 9 + r() * .4) * 1.6 * w))); }
    for (let i = 0; i < K; i++) prims.push({ k: 'cap', a: pts[i], b: pts[i + 1], ra: tr * (1 + .12 * Math.sin(i * 1.7)), rb: tr * (1 + .12 * Math.sin((i + 1) * 1.7)), blend: 6 });
    const e = { a, b, r: tr, kind: kind || 'way', pts, len: 0 }; for (let i = 1; i < pts.length; i++) e.len += len(sub(pts[i], pts[i - 1])); edges.push(e); A.links.push(e); B.links.push(e);
  }
  // Side pockets that no tunnel names get a crawlway of their own to the nearest room, clear of the warden's chamber
  const r2 = rng(spec.seed ^ 0xCAC4E), W0 = Object.values(nodes).find(n => n.role === 'warden'); for (const N of Object.values(nodes)) if (!N.links.length) {
    let best = null, bd = 1e9; for (const o of Object.values(nodes)) { if (o === N || ['warden', 'exit', 'start', 'cache'].includes(o.role)) continue; const d = sub(o.pos, N.pos), L = len(d); let near = 1e9; for (let i = 0; i <= 12; i++) near = Math.min(near, len(sub(add(N.pos, d, i / 12), W0.pos).map((v, a) => v / (W0.rad[a] + 13)))); const c = L - o.r + (near < 1 ? 400 : 0); if (c < bd) { bd = c; best = o; } }
    const d = sub(best.pos, N.pos), L = len(d), side = nrm([-d[2], (r2() - .5) * L * .5, d[0]]), K = Math.max(5, Math.ceil(L / 10)), bow = r2.sign() * Math.min(9, L * .12), pts = []; for (let i = 0; i <= K; i++) { const t = i / K; pts.push(add(add(N.pos, d, t), side, bow * Math.sin(t * Math.PI))); }
    for (let i = 0; i < K; i++) prims.push({ k: 'cap', a: pts[i], b: pts[i + 1], ra: 6.2, rb: 6.2, blend: 4 }); const e = { a: N.id, b: best.id, r: 6.2, kind: 'way', crawl: true, pts, len: 0 }; for (let i = 1; i < pts.length; i++) e.len += len(sub(pts[i], pts[i - 1])); edges.push(e); N.links.push(e); best.links.push(e);
  }
  const list = Object.values(nodes), by = role => list.filter(q => q.role === role), W = by('warden')[0];
  // Pillars, spurs and shelves inside the big rooms
  for (const N of list) if (N.r > 21 && N.role !== 'warden') { const c = N.r > 34 ? 6 : 2; for (let i = 0; i < c; i++) { const t = r() * 6.28, q = r.range(.42, .8), x = N.pos[0] + Math.cos(t) * N.rad[0] * q, z = N.pos[2] + Math.sin(t) * N.rad[2] * q; if (list.some(o => o !== N && Math.hypot(o.pos[0] - x, o.pos[2] - z) < 12)) continue; const lean = [r.range(-9, 9), 0, r.range(-9, 9)], H = N.rad[1] * 1.15; prims.push({ solid: 1, k: 'cap', a: [x, N.pos[1] - H, z], b: [x + lean[0], N.pos[1] + H * (r() < .55 ? 1 : r.range(-.2, .4)), z + lean[2]], ra: r.range(3, 6.5), rb: r.range(1.6, 4.5), rough: 1.4 }); } }
  for (const N of list) if (N.r > 17) { const c = Math.round(N.r * (N.role === 'warden' ? .25 : .55)); for (let i = 0; i < c; i++) { const t = r() * 6.28, q = Math.sqrt(r()) * .85, x = N.pos[0] + Math.cos(t) * N.rad[0] * q, z = N.pos[2] + Math.sin(t) * N.rad[2] * q, top = r() < .6, H = N.rad[1] * Math.sqrt(Math.max(.05, 1 - q * q)), y = N.pos[1] + (top ? H + 3 : -H - 3), l = r.range(.25, .8) * H * (top ? 1 : .7) + 5, w = r.range(1.6, 4.2); prims.push({ solid: 1, k: 'cap', a: [x, y, z], b: [x + r.range(-3, 3), y + (top ? -l : l), z + r.range(-3, 3)], ra: w, rb: .35, rough: .8, blend: 4 }); } }
  for (const N of list) if (N.r > 26 && N.role !== 'warden') for (let i = 0; i < 2; i++) { const t = r() * 6.28, y = N.pos[1] + r.range(-.45, .55) * N.rad[1], k = r.range(.3, .7), a = [N.pos[0] + Math.cos(t) * N.rad[0] * 1.1, y, N.pos[2] + Math.sin(t) * N.rad[2] * 1.1], b = [N.pos[0] + Math.cos(t + 1 + k * 2) * N.rad[0] * 1.1, y + r.range(-14, 14), N.pos[2] + Math.sin(t + 1 + k * 2) * N.rad[2] * 1.1]; prims.push({ solid: 1, k: 'cap', a, b, ra: r.range(2.2, 4.5), rb: r.range(2.2, 4.5), rough: 1.6, blend: 6 }); }
  for (const p of spec.solids || []) prims.push({ solid: 1, rough: 1, ...p });
  // Keep the flight line of every tunnel open whatever the sculpting did
  const clear = []; for (const e of edges) for (let i = 0; i < e.pts.length - 1; i++) clear.push({ k: 'cap', a: e.pts[i], b: e.pts[i + 1], ra: 4.6, rb: 4.6 });
  for (const N of list) clear.push({ k: 'ell', c: N.pos, r: [6, 6, 6] });
  // The way in, and the way home: a shaft that climbs from the first chamber toward the day
  { const p = by('start')[0].pos, top = Math.min(p[1] + 44, spec.size[1] / 2 - 12), mid = [p[0] + 2.5, (p[1] + top) / 2, p[2] - 2]; if (top > p[1] + 8) clear.push({ k: 'cap', a: p, b: mid, ra: 11, rb: 9 }, { k: 'cap', a: mid, b: [p[0] - 1, top, p[2] + 1], ra: 9, rb: 7.5 }); }
  // The gate stands where its tunnel meets the warden's chamber
  const ge = edges.find(e => e.kind === 'gate'), xe = edges.find(e => e.kind === 'exit'), stand = (e, from) => { const p = e.a === from.id ? e.pts : [...e.pts].reverse(); for (let i = 1; i < p.length; i++) if (Math.hypot(...[0, 1, 2].map(a => (p[i][a] - from.pos[a]) / from.rad[a])) > 1.12) return { pos: p[i], dir: nrm(sub(p[Math.min(i + 1, p.length - 1)], p[i - 1])), r: e.r * 1.25 }; };
  const s = by('start')[0], first = s.links[0], fp = first.a === s.id ? first.pts : [...first.pts].reverse(), ex = by('exit')[0];
  return { spec, id: spec.id, name: spec.name, seed: spec.seed, sculpt: spec.sculpt, sculptAmp: spec.sculptAmp ?? 1.35, vox, n, origin, size: spec.size, prims, clear, scatter: spec.scatter ?? .16, palette: spec.palette, liquid: spec.liquid || null,
    nodes, nodeList: list, edges, start: { pos: s.pos, dir: nrm(sub(fp[2], s.pos)) }, chimes: by('chime').map((q, i) => ({ pos: q.pos, r: q.r, node: q.id, kind: spec.sites?.[i] || 'chime' })), wells: by('well').map(q => ({ pos: q.pos, r: q.r, node: q.id })), caches: by('cache').map(q => ({ pos: q.pos, r: q.r, node: q.id })),
    warden: { kind: spec.warden, pos: W.pos, rad: W.rad, r: W.r, node: W.id }, gate: stand(ge, W), exitGate: stand(xe, W), exit: { pos: ex.pos, r: ex.r, node: ex.id, path: xe.a === 'warden' ? xe.pts : [...xe.pts].reverse() }, protect: [{ x: W.pos[0], y: W.pos[1], z: W.pos[2], r: Math.max(...W.rad) + 14 }] };
}
// Endless "Fathoms": the same machinery with a generated graph.
export function fathomSpec(seed, depth) {
  const r = rng((seed ^ Math.imul(depth + 1, 0x9E3779B1)) >>> 0), base = HOLLOWS[(depth + Math.floor(r() * 2)) % HOLLOWS.length], size = [360, 210, 360], nodes = [], edges = [], ang = r() * 6.28;
  const at = (t, d, y) => [Math.cos(t) * d, y, Math.sin(t) * d];
  const S = at(ang, 142, 60), W = at(ang + Math.PI + r.range(-.2, .2), 110, r.range(-24, 8)), X = at(ang + Math.PI + r.range(.75, 1.0) * r.sign(), 152, 72);
  nodes.push(['start', ...S, 19, 'start'], ['fork', ...at(ang + .1, 82, 30), 24, 'hub'], ['hall', r.range(-14, 14), r.range(-14, 6), r.range(-14, 14), [r.range(30, 36), r.range(30, 40), r.range(30, 36)], 'hub']);
  [['a', ang + 1.15], ['b', ang - 1.15], ['c', ang + 1.95 * r.sign()]].forEach(([id, t], i) => nodes.push([id, ...at(t + r.range(-.12, .12), r.range(106, 128), [r.range(-50, -20), r.range(20, 50), r.range(-12, 12)][i]), r.range(26, 32), 'chime']));
  nodes.push(['warden', ...W, [48, 44, 48], 'warden'], ['exit', ...X, 19, 'exit'], ['cache', ...at(ang + r.range(-.5, .5), 60, -66), 13, 'cache']);
  edges.push(['start', 'fork', 10, 8], ['fork', 'hall', 12, r.range(-12, 12)], ['fork', 'a', 9, 14], ['fork', 'b', 9, -14], ['hall', 'a', 10, 8], ['hall', 'b', 10, -8], ['hall', 'c', 10, r.range(-14, 14)], ['hall', 'warden', 12, 0, 'gate'], ['warden', 'exit', 11, 10, 'exit']);
  const kinds = ['chime', 'siege', 'ember', 'snarl', 'mirror', 'echo', 'thief', 'pilgrim'], sites = []; while (sites.length < 3) { const k = kinds.splice(Math.floor(r() * kinds.length), 1)[0]; sites.push(k); }
  return { ...base, sites, seed: seed ^ (depth * 7919), size, nodes, edges, name: 'Fathom ' + (depth + 1), sub: base.name, fathom: depth + 1 };
}

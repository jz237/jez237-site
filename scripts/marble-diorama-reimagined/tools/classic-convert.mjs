// Turns the layouts of the older game (../marble-diorama/src/native-courses/*.json, read only) into the small text modules
// the classics are built from. node tools/classic-convert.mjs [--check]   (--check only compares, writes nothing)
//
// Old lengths are divided by 1.1 (cell 1.1 -> 1, marble 0.55 -> 0.5). A cell keeps its column and row: it covers x in
// [column, column + 1] and z in [row, row + 1]. Heights: y = (old + 1) / 1.1 + 2, which puts the lowest floor of every board
// (always old -1) at exactly 2 above the plinth and every corner on an exact eighth. Angles: an old angle a turned +x toward
// +z, a new yaw (degrees) turns +x toward -z, so yaw = -a.
import { readFile, writeFile } from 'node:fs/promises'; import { fileURLToPath } from 'node:url'; import { pack, unpack } from '../src/courses/classic/data/pack.mjs';
export const NAMES = ['practice', 'beginner', 'intermediate', 'aerial', 'silly', 'ultimate'];
const OLD = fileURLToPath(new URL('../../marble-diorama/src/native-courses/', import.meta.url)), OUT = fileURLToPath(new URL('../src/courses/classic/data/', import.meta.url)), S = 1.1;
export const source = async (name) => JSON.parse(await readFile(OLD + name + '.json', 'utf8'));
const r3 = (v) => { const q = Math.round(v * 1000) / 1000; return Object.is(q, -0) ? 0 : q; };
/** Everything about one board in new units: { w, d, X, Y, Z } where X(old x) etc. convert positions. */
export function frame(old) { const T = old.parts.find((p) => p.id === 'source-terrain'); return { T, w: Math.round(T.w / S), d: Math.round(T.d / S), X: (x) => x / S + T.w / S / 2, Y: (y) => (y + 1) / S + 2, Z: (z) => z / S + T.d / S / 2 }; }
/** Cells with heights in whole eighths. Throws when a height is not on an eighth (it always is). */
export function eighths(cells, F) { return cells.map(([c, r, ...h]) => [c, r, ...h.map((v) => { if (v === null) return null; const e = F.Y(F.T.y + v) * 8, q = Math.round(e); if (Math.abs(e - q) > 1e-6) throw new Error('height off the grid: ' + e); return q; })]); }

function convert(name, old) {
  const F = frame(old), { T } = F, E = eighths(T.cells, F), at = new Map(E.map((c) => [c[0] + ',' + c[1], c])), P = (o) => [r3(F.X(o.x)), r3(F.Y(o.y)), r3(F.Z(o.z))];
  const ground = (x, z) => { const c = at.get(Math.floor(x) + ',' + Math.floor(z)); if (!c) return null; const [a, b, d, e] = c.slice(2), u = x - Math.floor(x), v = z - Math.floor(z); if (u > v ? b === null : d === null) return null; return (u > v ? a + (b - a) * u + (e - b) * v : a + (e - d) * u + (d - a) * v) / 8; };
  const cam = old.nativeCamera, spot = ([c, r]) => { const x = c - cam.columnOrigin + 0.5, z = r - cam.rowOrigin + 0.5; return [x, ground(x, z), z]; };
  // creature nodes: [column, row, index of the next node]; followed from the first until one comes round again
  const loop = (N) => { const seen = []; let k = 0; while (!seen.includes(k)) { seen.push(k); k = N[k][2]; } return { path: seen.map((i) => spot(N[i])), from: seen.indexOf(k) }; };
  const shapes = [], packed = pack(E, shapes), out = { name, w: F.w, d: F.d, rows: packed.rows };
  out.starts = old.starts.map(P); // centre of the marble
  const g = old.goal; out.goal = { pos: P(g), w: r3(g.width / S), d: r3(g.depth / S), yaw: r3((-(g.angle || 0) * 180) / Math.PI), poles: old.finishFlags.poles.map(P) };
  const gate = ({ axis, constant, start, end, low, high }) => [axis, constant, start, end, low, high]; out.gates = old.navigation.gates.map(gate);
  if (T.tunnels) out.tunnels = T.tunnels.map((t) => ({ x: t.columns[0], z: t.rows[0], w: t.columns[1] - t.columns[0], d: t.rows[1] - t.rows[0], floor: r3(F.Y(T.y + t.floor)), ceiling: r3(F.Y(T.y + t.ceiling)) }));
  const A = T.animation;
  if (A?.frames) { // only the cells that ever change
    const F2 = A.frames.map((f) => eighths(f, F)), key = (c) => c[0] + ',' + c[1], change = new Set(); F2.forEach((f) => f.forEach((c) => { if (at.get(key(c)).some((v, i) => v !== c[i])) change.add(key(c)); }));
    const tl = A.timeline; out.moving = { frames: F2.map((f) => pack(f.filter((c) => change.has(key(c))), shapes).rows), rate: tl?.rate ?? 1, ticks: tl?.durationTicks ?? A.secondsPerFrame * F2.length, events: tl?.events ?? F2.map((_, i) => [1 + i * A.secondsPerFrame, i]), loop: tl?.loop ?? true, ...(tl?.condition ? { condition: tl.condition } : {}), regions: A.activationRegions };
  } else if (A) out.wave = { x: A.column, z: A.row, w: 4, d: 21, y: r3(F.Y(T.y + A.base)), rate: A.rate, every: 48 };
  out.rails = old.parts.filter((p) => p.profile === 'rail').map((p) => { const a = -(p.angle || 0), l = p.d / 2, dir = [Math.sin(-a) * -1, Math.cos(a)], e = (s) => [r3(F.X(p.x + dir[0] * l * s)), r3(F.Y(p.y - p.h / 2 + p.rise * (s + 1) / 2)), r3(F.Z(p.z + dir[1] * l * s))]; return { from: e(-1), to: e(1), r: r3(p.w / S / 2) }; });
  out.pipes = old.parts.filter((p) => p.kind === 'tube').map((p) => ({ id: p.id.replace('native-', ''), r: r3(p.radius / S), color: p.material, bonus: p.traversalBonus, flow: r3(p.flowSpeed / S), flare: p.flare ? { r: r3(p.radius / S), throat: r3(p.flare.throat / S), length: r3(p.flare.length / S) } : undefined, path: p.path.map(P), ...(p.fork ? { fork: { at: p.fork.at, merge: !!p.fork.merge, path: p.fork.path.map(P) } } : {}) }));
  const enemies = old.enemies || [], C = (out.creatures = []);
  for (const e of enemies) {
    if (e.nativeSteelie) { const N = e.nativeSteelie.nodes, p = N.map(spot); C.push({ kind: 'steelie', pos: spot(N[0]), nodes: p, links: N.map((n) => [...new Set(n.slice(2))]), region: e.nativeSteelie.region }); }
    if (e.nativeSlinky) C.push({ kind: 'slinky', ...loop(e.nativeSlinky.nodes), region: e.nativeSlinky.region });
  }
  // pools: `routes` holds every round once; a pool of region r picks one of its choices, and one choice may let several out
  if (old.acidSequence) { const R = Object.keys(old.acidSequence.routes), groups = new Map(); out.routes = R.map((k) => loop(old.acidSequence.routes[k])); for (const e of old.acidSequence.entries) { const c = e.choices.map((q) => q.map((k) => R.indexOf(String(k)))), k = JSON.stringify([e.region, c]); if (groups.has(k)) groups.get(k).entries++; else { const o = { kind: 'acid', region: e.region, entries: 1, choices: c }; groups.set(k, o); C.push(o); } } }
  if (old.birdSequence) for (const [c, r] of [[57, 63], [55, 63], [49, 58], [47, 58], [41, 58]]) { const p = spot([c, r]), y = r3(F.Y(((16344 - 16384) * cam.heightScale) + T.y)); let z = p[2]; while (z > 0 && !(ground(p[0], z - 1) > y)) z--; C.push({ kind: 'bird', from: [p[0], y, p[2]], to: [p[0], y, z] }); }
  if (old.miniatureSequence) C.push({ kind: 'room', x: 89 - cam.columnOrigin, z: 90 - cam.rowOrigin, w: 16, d: 16, y: ground(89 - cam.columnOrigin + 3.5, 90 - cam.rowOrigin + 3.5), forms: ['steelie', 'steelie', 'steelie', 'acid', 'acid', 'acid', 'slinky', 'slinky', 'slinky'] });
  const M = (out.machines = []), part = (id) => old.parts.find((p) => p.id === id);
  if (old.hammerSequence) old.hammerSequence.parts.forEach((id, i) => { const p = part(id); M.push({ kind: 'hammer', pos: P(p), reach: r3(p.w / S), w: r3(p.d / S), h: r3(p.h / S), delay: [30, 0, 30, 0][i], stroke: 32, wait: 60 }); });
  if (old.vacuumSequence) old.vacuumSequence.parts.forEach((id, i) => { const p = part(id), z = old.zones[i]; M.push({ kind: 'vacuum', pos: P(p), h: r3(p.h / S), w: r3(p.d / S), d: r3(p.w / S), dir: [Math.round(z.direction.x), 0, Math.round(z.direction.z)], region: 30 + i }); });
  if (old.pegSequence) old.pegSequence.parts.forEach((id, i) => { const p = part(id); M.push({ kind: 'peg', bed: Math.floor(i / 12), i: i % 12, pos: P(p), r: r3(p.w / S / 2), rise: r3(p.h / S) }); });
  if (old.paddleSequence) { const p = part(old.paddleSequence.part); M.push({ kind: 'paddle', pos: P(p), w: r3(p.w / S), d: r3(p.d / S), delay: 15 }); }
  for (const k of ['pipes', 'rails', 'creatures', 'machines']) if (!out[k].length) delete out[k];
  out.shapes = shapes.join(';'); return { out, E, F };
}
export function build(name, old) {
  const { out, E } = convert(name, old), { name: n, w, d, shapes, rows, ...rest } = out, back = unpack(rows, shapes); // what was written must read back exactly
  const want = [...E].sort((a, b) => a[1] - b[1] || a[0] - b[0]); if (back.length !== want.length || back.some((c, i) => c.some((v, k) => v !== (k < 2 || want[i][k] === null ? want[i][k] : want[i][k] / 8)))) throw new Error(name + ': packing is not exact');
  const lines = Object.entries(rest).map(([k, v]) => `  ${k}: ${Array.isArray(v) && typeof v[0] === 'object' && !Array.isArray(v[0]) ? '[\n' + v.map((o) => '    ' + JSON.stringify(o) + ',\n').join('') + '  ]' : JSON.stringify(v)},\n`).join('');
  return `// Written by tools/classic-convert.mjs from the older game's ${name} board. Do not edit: change the tool and run it again.\nexport default {\n  name: ${JSON.stringify(n)}, w: ${w}, d: ${d},\n${lines}  shapes: ${JSON.stringify(shapes)},\n  rows: ${JSON.stringify(rows)},\n};\n`;
}
if (process.argv[1]?.endsWith('classic-convert.mjs')) for (const name of NAMES) {
  const text = build(name, await source(name)), file = `${OUT}${name}.mjs`; if (process.argv.includes('--check')) { const same = (await readFile(file, 'utf8')).replaceAll('\r', '') === text; console.log(name, same ? 'up to date' : 'DIFFERENT'); if (!same) process.exitCode = 1; } else { await writeFile(file, text); console.log(name, text.length, 'bytes'); }
}

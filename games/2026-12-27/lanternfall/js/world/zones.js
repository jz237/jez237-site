// Rooms with a character: turns `rooms` and `tunnel` of a hollow's spec into zones, and says how much any point belongs to one. Worker safe, no three.js.
import { rng, clamp, smooth } from '../core/noise.js';
import { FORMS, SHAPES } from './forms.js';
export const MAX_ZONES = 12, OPEN_ZONES = 13; // the second where there is a sky: rooms out there are names and marks, and no look of theirs goes into the rock. No more than 13: the lists of glow colours (gfx.roomGlow, uRoomA) have 14 places, the first for no room
const add = (a, b) => a.map((v, i) => v + b[i]);
// The size and the outline of a room, asked for by compileLevel while it lays the room out
export const roomSize = (room, rad) => room?.rad ? room.rad.slice() : room?.shape ? SHAPES[room.shape]?.rad(rad) || rad : rad;
// Air shapes for the room, or null when it should stay as the hollow makes it
export const roomAir = (room, pos, rad) => room && (room.shape || room.form) ? (SHAPES[room.shape || 'plain'] || SHAPES.plain).air(pos, rad) : null;
const formOf = f => !f ? null : typeof f === 'string' ? { name: f } : f;
export function compileZones(spec, nodes) {
  const zones = [], rooms = spec.rooms || {}, most = spec.land ? OPEN_ZONES : MAX_ZONES;
  for (const id in rooms) { const N = nodes[id], R = rooms[id]; if (!N || !R) continue; if (zones.length >= most) { console.warn('rooms: only ' + most + ' can have a character; left out: ' + id); break; }
    const f = formOf(R.form) || (R.shape ? { name: 'plain' } : null); if (f && !FORMS[f.name]) { console.warn('rooms: no form called ' + f.name); f.name = 'plain'; }
    // the machinery of a chime, a well or a gate needs clear space round the middle
    const court = N.role === 'chime' || N.role === 'well' ? 13 : Math.min(N.r > 34 ? 12 : 10, N.r * .42);
    zones.push({ i: zones.length, id, name: R.name || '', pos: N.pos, rad: N.rad, r: N.r, role: N.role, boxy: !!SHAPES[R.shape]?.boxy, form: f && { court, lane: 6.4, grain: .55, rough: 0, seed: (spec.seed * 31 + zones.length * 977 + 13) >>> 0, ...f }, look: R.look || null, air: R.air || null, eco: R.eco ? (Array.isArray(R.eco) ? { list: R.eco, mix: 0 } : { mix: 0, ...R.eco }) : null, motes: R.motes || null, light: R.light ? [].concat(R.light) : null, landmark: R.landmark ? [].concat(R.landmark).map(l => typeof l === 'string' ? { use: l } : l) : null });
  }
  const T = spec.tunnel; if (T && (T.look || T.air)) zones.push({ i: zones.length, id: '*', name: '', between: true, pos: [0, 0, 0], rad: [1, 1, 1], r: 1, look: T.look || null, air: T.air || null }); // everything that is no room
  return zones;
}
// Stone and hollows a room asks for by hand, in metres from its own middle
export function roomPrims(spec, nodes) { const out = []; for (const id in spec.rooms || {}) { const N = nodes[id], R = spec.rooms[id]; if (!N || !R) continue; for (const [list, solid] of [[R.solids, 1], [R.carves, 0]]) for (const p of list || []) { const q = { rough: solid ? 1 : 0, ...p }; if (solid) q.solid = 1; for (const k of ['a', 'b', 'c']) if (p[k]) q[k] = add(N.pos, p[k]); out.push(q); } } return out; }
// The same room turned about its middle by an angle (as rotation.y turns): stone, light and landmark together. A fathom turns its first and last rooms so that what was laid out for the view along the way still is
export function turned(R, a) {
  const c = Math.cos(a), s = Math.sin(a), rot = v => v && [v[0] * c + v[2] * s, v[1], v[2] * c - v[0] * s], deg = a * 180 / Math.PI, prim = p => ({ ...p, ...(p.c && { c: rot(p.c), yaw: (p.yaw || 0) + a }), ...(p.a && { a: rot(p.a), b: rot(p.b) }) });
  return { ...R, ...(R.solids && { solids: R.solids.map(prim) }), ...(R.carves && { carves: R.carves.map(prim) }), ...(R.light && { light: [].concat(R.light).map(l => ({ ...l, ...(l.at && { at: rot(l.at) }), ...(l.dir && { dir: rot(l.dir) }) })) }),
    ...(R.landmark && { landmark: [].concat(R.landmark).map(l => typeof l === 'string' ? l : { ...l, ...(l.at && { at: rot(l.at) }), ...(l.yaw != null && { yaw: l.yaw + deg }), ...(l.sky != null && { sky: l.sky - deg }), ...(l.sea && { sea: [l.sea[0] - deg, ...l.sea.slice(1)] }) }) }) };
}
// Metres outside the ellipsoid of a zone (negative inside)
export function outside(z, x, y, w) { const a = x - z.pos[0], b = y - z.pos[1], c = w - z.pos[2], r = z.rad; if (z.boxy) { const i = Math.abs(a) - r[0] + 6, j = Math.abs(b) - r[1] + 6, k = Math.abs(c) - r[2] + 6; return Math.hypot(Math.max(i, 0), Math.max(j, 0), Math.max(k, 0)) + Math.min(Math.max(i, j, k), 0) - 6; } const p = a / r[0], q = b / r[1], s = c / r[2], k0 = Math.sqrt(p * p + q * q + s * s), k1 = Math.sqrt((p / r[0]) ** 2 + (q / r[1]) ** 2 + (s / r[2]) ** 2); return k1 < 1e-9 ? -z.r : k0 * (k0 - 1) / k1; }
const O = { i: -1, w: 0 };
// Which zone a point belongs to and how much (0..1). It fades to nothing at the border between two rooms, with a little bare strip between them (one triangle of rock must never span two rooms), so they never have to be mixed with each other. Returns a shared object.
export function locate(zones, x, y, z, out = O) {
  let a = 1e9, b = 1e9, i = -1, between = -1; for (let k = 0; k < zones.length; k++) { const q = zones[k]; if (q.between) { between = k; continue; } const m = (q.boxy ? Math.hypot(q.rad[0], q.rad[1], q.rad[2]) : Math.max(q.rad[0], q.rad[1], q.rad[2])) + 30, dx = x - q.pos[0], dy = y - q.pos[1], dz = z - q.pos[2]; if (dx * dx + dy * dy + dz * dz > m * m) continue; const d = outside(q, x, y, z); if (d < a) { b = a; a = d; i = k; } else if (d < b) b = d; }
  let w = i < 0 ? 0 : (1 - smooth(5, 16, a)) * clamp((b - a - 3) / 6); if (between >= 0 && a > 16) { i = between; w = i < 0 ? 0 : smooth(16, 24, a); } out.i = w > 0 ? i : i < 0 ? 0 : i; out.w = w; return out;
}
// Fathoms: dresses the rooms of a random graph in the characters of the hollow they borrow from. A room gets one that was made for the same kind of place, and now and
// then another room's stone, so that no two depths are alike. Uses its own dice: the graph itself must not change.
export function fathomRooms(base, nodes, seed, forms = GUESTS) {
  const R = base.rooms; if (!R) return undefined; const r = rng(seed ^ 0x5A17), role = Object.fromEntries(base.nodes.map(n => [n[0], n[5]])), out = {}, kind = q => q === 'hub' || q === 'chime' ? 'room' : q, pool = {}, all = Object.keys(R).filter(id => role[id]);
  for (const id of all) (pool[kind(role[id])] ||= []).push(id); for (const k in pool) { const L = pool[k]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } } /* dealt by hand: a sort with dice in it comes out differently in different browsers, and a seed is there to be shared */ let guest = r() < .7 ? 1 : 2;
  const gears = base.id === 'orrery' && pool.room?.includes('dial'); if (gears) pool.room.splice(pool.room.indexOf('dial'), 1); // the great machine keeps the hall
  for (const n of nodes) { if (gears && n[0] === 'hall') { out.hall = { ...R.dial, from: 'dial', form: { name: 'plain', court: 27 } }; continue; } const L = pool[kind(n[5])]; if (!L?.length) continue; const id = L.shift(); L.push(id); const made = Object.values(out).some(o => o.from === id), src = R[id], q = { ...src, from: id };
    // sizes belong to the hollow's own map; hand-placed stone and machines go where the room is much the same size
    delete q.rad; const was = base.nodes.find(b => b[0] === id)[4], now = n[4], m = v => Array.isArray(v) ? Math.min(...v) : v; if (m(now) < m(was) * .75) { delete q.solids; delete q.carves; }
    if (made || (guest > 0 && n[5] !== 'warden' && src.form && r() < .4 && !src.form.mine)) { if (!made) guest--; q.form = r.pick(forms); if (made) { delete q.landmark; delete q.name; } delete q.solids; delete q.carves; } out[n[0]] = q; }
  return out;
}
const GUESTS = ['ribs', 'columns', 'terraces', 'honeycomb', 'bubbles', 'slabs', 'blades', 'spiral', 'arches', 'stalactites', 'facets', 'waves', 'islands', 'roots', 'scales', 'crater', 'hall', 'bellows', 'vortex', 'shelves'];

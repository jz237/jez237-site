// What the six classics are built from. classic('practice', meta) returns the exact original board in a CourseBuilder,
// ready to be finished by hand: machines, creatures, crystals, checkpoints and the autopilot's way. Read HOWTO.md first.
import { CourseBuilder, R, rounded } from '../../sim/builder.mjs'; import { add, sub, mul, norm, dist, rng } from '../../sim/math.mjs'; import { unpack } from './data/pack.mjs';
import practice from './data/practice.mjs'; import beginner from './data/beginner.mjs'; import intermediate from './data/intermediate.mjs'; import aerial from './data/aerial.mjs'; import silly from './data/silly.mjs'; import ultimate from './data/ultimate.mjs';
export const BOARDS = { practice, beginner, intermediate, aerial, silly, ultimate };
const TITLE = { practice: 'Practice', beginner: 'Beginner', intermediate: 'Intermediate', aerial: 'Aerial', silly: 'Silly', ultimate: 'Ultimate' }, TICK = 1 / 20;

/** The board as it stands at rest: [[column, row, h00, h10, h01, h11], ...] in units. */
export const boardCells = (name) => unpack(BOARDS[name].rows, BOARDS[name].shapes);

export function classic(name, meta = {}) {
  const D = BOARDS[name], cells = boardCells(name), at = new Map(cells.map((c) => [c[0] + ',' + c[1], c])), cell = (x, z) => at.get(Math.floor(x) + ',' + Math.floor(z));
  const height = (c, x, z) => { if (!c) return null; const u = x - c[0], v = z - c[1], [a, b, d, e] = c.slice(2); if (u > v ? b === null : d === null) return null; return u > v ? a + (b - a) * u + (e - b) * v : a + (e - d) * u + (d - a) * v; };
  const floor = (x, z) => height(cell(x, z), x, z), hang = (x, z, up = 0) => { const y = floor(x, z); if (y === null) throw new Error(`${name}: no floor at ${x}, ${z}`); return [x, y + up, z]; };
  const b = new CourseBuilder({ id: 'classic-' + name, name: TITLE[name], classic: TITLE[name], theme: 'classic', palette: name, blurb: `The ${TITLE[name]} course, tile for tile.`, time: 60, grace: 10, par: { gold: 30, silver: 40, bronze: 55 }, spawn: D.starts[0], spawn2: D.starts[1], baseY: 0, killY: 0.7, camera: { dist: 26, pitch: 41 }, softLandings: false, ...meta });

  // ---------- the board ----------
  // Tiles that take part in a slow change of the ground stand at the lowest they ever go; ground() puts the moving blocks on top.
  const frames = D.moving && D.moving.frames.map((f) => new Map(unpack(f, D.shapes).map((c) => [c[0] + ',' + c[1], c]))), low = new Map(cells.map((c) => [c[0] + ',' + c[1], c]));
  if (frames) for (const k of frames[0].keys()) { const all = frames.map((f) => f.get(k)); low.set(k, [all[0][0], all[0][1], ...[2, 3, 4, 5].map((i) => Math.min(...all.map((c) => c[i])))]); }

  const kit = {
    b, name, data: D, cells, floor, hang, cell,
    /** Builds floor and sides. opts go to b.cells(): mat(cell) picks another slot for a tile ('floor2', 'floor3', 'deep', 'ice'...). Called by classic() itself unless meta.bare is set. */
    board(opts = {}) { kit.chunks = b.cells({ cells: [...low.values()], base: b.meta.baseY, tunnels: D.tunnels || [], from: [Math.floor(D.starts[0][0]), Math.floor(D.starts[0][2])], ...opts }); return kit; },

    // ---------- ground that moves ----------
    /** The changing tiles of Practice, Beginner and Ultimate as blocks that rise out of the board and sink back, exactly to the original heights.
     *  period (s) replaces the original round; shift (s) starts it later; travel (s) = how long a block of Ultimate takes to rise or sink. */
    ground({ period, shift = 0, travel = 0.5, mat = 'floor2' } = {}) {
      if (!frames) return []; const M = D.moving, T = period ?? (M.ticks / M.rate), keysOf = [...frames[0].keys()], up = (f, k) => Math.max(...[2, 3, 4, 5].map((i) => f.get(k)[i] - low.get(k)[i])), blocks = [];
      if (name === 'ultimate') { // each quarter of the last path is up for three frames and gone for one
        const groups = new Map(); for (const k of keysOf) { const s = frames.map((f) => (up(f, k) > 0.01 ? 1 : 0)).join(''); if (!groups.has(s)) groups.set(s, []); groups.get(s).push(k); }
        const step = T / frames.length; for (const [s, list] of [...groups].sort()) { const top = frames[s.indexOf('1')], drop = Math.max(...list.map((k) => up(top, k))) + 0.06, gone = s.indexOf('0'), t0 = gone * step, K = [[t0 - 0.001 < 0 ? 0 : t0, 0, 0, 0], [t0 + travel, 0, -drop, 0, 'ease'], [t0 + step - travel, 0, -drop, 0], [t0 + step, 0, 0, 0, 'ease']]; blocks.push({ list, top, keys: K, look: 'quarter', order: gone }); }
      } else { // one wedge that comes up slanting, bit by bit
        const top = frames.reduce((p, f) => (keysOf.reduce((s, k) => s + up(f, k), 0) > keysOf.reduce((s, k) => s + up(p, k), 0) ? f : p)), max = Math.max(...keysOf.map((k) => up(top, k))), at01 = frames.map((f) => Math.max(...keysOf.map((k) => up(f, k))) / max), E = M.events.map(([t, f]) => [(t / M.rate) * 1, at01[f]]), y = (f) => -max * (1 - f) - (f ? 0 : 0.06), K = [[0, 0, y(E[0][0] < 0.01 ? E[0][1] : 0), 0]]; let was = 0;
        E.forEach(([t, f], i) => { if (f === was) return; const next = (E[i + 1]?.[0] ?? 1e9) - t, prev = i ? t - E[i - 1][0] : 1e9, d = Math.min(next, prev, 0.5); K.push([t, 0, y(was), 0], [t + d, 0, y(f), 0]); was = f; });
        blocks.push({ list: keysOf, top, keys: K.filter((k, i) => !i || k[0] > K[i - 1][0] - 1e-9), look: 'wedge', order: 0 });
      }
      return blocks.map((q) => { const C = q.list.map((k) => q.top.get(k)), x = C.reduce((s, c) => s + c[0] + 0.5, 0) / C.length, z = C.reduce((s, c) => s + c[1] + 0.5, 0) / C.length, y0 = Math.min(...C.flatMap((c) => c.slice(2))), o = [Math.round(x), y0, Math.round(z)]; return b.mover({ id: q.look + q.order, shape: { type: 'cells', cells: C.map((c) => [c[0] - o[0], c[1] - o[2], ...c.slice(2).map((h) => h - y0)]), depth: Math.max(1, y0 - Math.min(...q.list.map((k) => low.get(k)[2])) + 0.3), at: [o[0], o[2]] }, pos: o, mat, look: q.look, motion: { type: 'keys', keys: q.keys, period: T, phase: -shift / T } }); });
    },
    /** Intermediate: crests that run down the lane and push a marble before them. every (s) = one new crest, speed in units/s. */
    waves({ every = 2.4, speed = 5, h = 3.75, len = 4, short = 0, mat = 'wave' } = {}) { // short: how much before the end of the lane a crest lies down
      const W = D.wave, run = W.d - len - short, go = run / speed, n = Math.ceil((go + 0.9) / every), T = n * every, z0 = W.z + len / 2 + 0.3, sunk = -h - 0.5, rise = 0.45, lead = rise * speed;
      return Array.from({ length: n }, (_, k) => b.mover({ id: 'wave' + k, shape: { type: 'ridge', w: W.w - 0.12, len, h }, pos: [W.x + W.w / 2, W.y - 0.02, z0], mat, look: 'wave', motion: { type: 'keys', period: T, phase: k / n, keys: [[0, 0, sunk, 0], [rise, 0, 0, lead, 'land'], [go - rise, 0, 0, run - lead - 0.6], [go, 0, sunk, run - 0.6, 'fall'], [go + 0.05, 0, sunk - 0.01, 0]] } }));
    },

    // ---------- things that stand on the board ----------
    /** Practice: the ten round rails of the original. */
    rails(o = {}) { for (const r of D.rails || []) { b.rail({ pts: [r.from, r.to], r: r.r, raw: true, ...o }); for (const pos of [r.from, r.to]) b.deco({ kind: 'knob', pos, r: r.r * 1.32 }); } return kit; },
    /** One of the original pipes (see kit.data.pipes): glass tube, funnel at the top, a push along the way. Tested by tests/classic.test.mjs. Returns {id, main, branch, length}. */
    pipe(id, o = {}) { return PIPES[id](kit, D.pipes.find((p) => p.id === id), o); },
    pipes(o = {}) { return (D.pipes || []).map((p) => kit.pipe(p.id, o)); },
    /** Flags and gate: the original finish line, one tile deep. In Practice everything beyond the flags counts, as it did there: the gutter from x 64 on and the ledges beside it. */
    finish() {
      const g = D.goal, turn = Math.abs(g.yaw) === 90, w = turn ? g.d : g.w, d = turn ? g.w : g.d, box = name === 'practice' ? { x: 64, z: 56, w: 9, d: 5 } : { x: g.pos[0] - w / 2, z: g.pos[2] - d / 2, w, d };
      const low = Math.min(g.pos[1] - 1, floor(box.x + box.w / 2, box.z + box.d / 2) ?? 99) - 0.4; /* Intermediate: the way in lies three units below the posts */ b.goal({ box: { x: box.x, y: low, z: box.z, w: box.w, h: g.pos[1] + 2.6 - low, d: box.d }, look: 'gate', yaw: g.yaw }); b.goalZone.poles = g.poles.map(([x, , z]) => { const near = [[x, z], [x - 0.3, z - 0.3], [x + 0.3, z + 0.3], [x - 0.3, z + 0.3], [x + 0.3, z - 0.3]].map(([u, v]) => floor(u, v)).filter((y) => y !== null); return [x, near.length ? Math.max(...near) : g.pos[1] - 1, z]; }); return kit; // poles: feet of the two flagstaffs
    },

    // ---------- machines (Aerial) ----------
    machines(kind) { return (D.machines || []).filter((m) => !kind || m.kind === kind); },
    /** Mallet that stands upright and slams down across the path. t0 = when it strikes, period in s. Original: strike and rise 1.6 s, rest 3 s, every other one 1.5 s later. */
    hammer(m, { period = 4.6, strike = 0.22, lie = 0.35, back = 1.0, t0 = 1 + m.delay * TICK, mat = 'mallet' } = {}) {
      const up = -Math.PI / 2; return b.mover({ shape: { type: 'mallet', len: m.reach, w: m.w - 0.06, h: m.h, r: 0 }, pos: [m.pos[0] + 0.12, m.pos[1] + 0.03, m.pos[2]], mat, look: 'mallet', motion: { type: 'turn', axis: 'z', period, phase: -t0 / period, keys: [[0, up], [strike, 0, 'fall'], [strike + lie, 0], [strike + lie + back, up, 'ease'], [period - 0.35, up], [period - 0.1, up + 0.12, 'ease']] } });
    },
    /** Hood that rises out of the wall and sucks a marble over the edge. on = part of the round that it blows.
     *  wake: [boxes] = as in the original: it sleeps until a marble is in one of these stretches of road, and what comes right up to its mouth is swallowed. */
    vacuum(m, { period = 5, on = 0.55, phase = 0, force = 13, reach = 3.4, mat = 'hood', wake = null, gulp = 0.85 } = {}) {
      const [dx, , dz] = m.dir, x = m.pos[0], y = m.pos[1], z = m.pos[2], yaw = (Math.atan2(dx, dz) * 180) / Math.PI, T = period, off = -m.h - 0.4;
      const hood = b.mover({ shape: { type: 'hood', w: m.w - 0.2, h: m.h, d: m.d + 0.15, r: 0 }, pos: [x - dx * 0.12, y - 0.05, z - dz * 0.12], yaw, mat, look: 'hood', wake: wake && { boxes: wake.map((q) => ({ y: y - 1, h: 5, ...q })), rise: 0.8, fall: 0.9, sink: -off }, motion: wake ? [] : { type: 'keys', period: T, phase, keys: [[0, 0, 0, 0], [on * T, 0, 0, 0], [on * T + 0.6, 0, off, 0, 'ease'], [T - 0.7, 0, off, 0], [T - 0.05, 0, 0, 0, 'ease']] } });
      const w = dx ? reach : m.w - 0.4, d = dz ? reach : m.w - 0.4, box = { x: dx > 0 ? x + 0.4 : dx < 0 ? x - 0.4 - w : x - w / 2, y: y - 0.3, z: dz > 0 ? z + 0.4 : dz < 0 ? z - 0.4 - d : z - d / 2, w, h: 2.4, d };
      if (wake) { hood.zone = b.zone({ kind: 'wind', box, force: [-dx * force, 1, -dz * force], with: hood.id }); if (gulp) { const q = m.w - 1.6; b.zone({ kind: 'hazard', cause: 'gulp', with: hood.id, box: { x: dx > 0 ? x + 0.3 : dx < 0 ? x - 0.3 - gulp : x - q / 2, y: y - 0.3, z: dz > 0 ? z + 0.3 : dz < 0 ? z - 0.3 - gulp : z - q / 2, w: dx ? gulp : q, h: 2, d: dz ? gulp : q } }); } return hood; }
      hood.zone = b.wind({ box, force: [-dx * force, 1, -dz * force], period: T, on, phase }); return hood;
    },
    /** One of the 36 pegs. order(i) -> seconds of delay within the round. */
    peg(m, { period = 2.4, delay = 0, rise = 1.1, mat = 'peg' } = {}) {
      const T = period, y = m.pos[1] - (m.bed ? 0.009 : 0.009); return b.mover({ shape: { type: 'cyl', r: m.r, h: m.rise }, pos: [m.pos[0], y - m.rise / 2 - 0.05, m.pos[2]], mat, look: 'peg', motion: { type: 'keys', period: T, phase: -delay / T, keys: [[0, 0, 0, 0], [0.16, 0, rise, 0, 'land'], [0.5, 0, rise, 0], [0.75, 0, 0, 0, 'ease']] } });
    },
    /** A bed as the original works it: three pegs in a line (a row, a column or a slant) shoot up for half a second, then 0 to 2.4 s of rest, then another line.
     *  The lines are drawn once from `seed` and repeat after `round` seconds, so that everybody meets the same bed. rest = longest pause. Returns the movers; the strokes are in .strokes: [[second, [peg, ..]], ..]. */
    lines(bed, { seed = 'pegs' + bed, round = 24, rise = 2.375, rest = 2.4, mat = 'peg' } = {}) {
      const rand = rng(seed), P = kit.machines('peg').filter((m) => m.bed === bed), S = [], pick = (n) => Math.floor(rand() * n); let t = 0.4, was = -1;
      while (t < round - 0.8) { let p = pick(4); if (p === was) p = (p + 1) % 4; was = p; const row = pick(p ? 2 : 4), col = p === 1 ? pick(3) : 0; S.push([t, p === 3 ? [2, 4, 6].map((i) => i + row * 3) : [0, 1, 2].map((j) => row * 3 + col + j * [1, 3, 4][p])]); t += 0.7 + (pick(4) / 3) * rest; }
      const M = P.map((m) => { const mine = S.filter(([, L]) => L.includes(m.i)).map(([s]) => s); return b.mover({ shape: { type: 'cyl', r: m.r, h: m.rise }, pos: [m.pos[0], m.pos[1] - 0.009 - m.rise / 2 - 0.05, m.pos[2]], mat, look: 'peg', motion: mine.length ? { type: 'keys', period: round, keys: mine.flatMap((s) => [[s, 0, 0, 0], [s + 0.2, 0, rise, 0, 'land'], [s + 0.5, 0, rise, 0], [s + 0.7, 0, 0, 0, 'ease']]) } : [] }); }); M.strokes = S; return M;
    },
    /** A whole bed of twelve: pattern 'row' | 'column' | 'zigzag' | 'all'. */
    pegs(bed, { period = 2.4, pattern = 'row', phase = 0, ...o } = {}) { return kit.machines('peg').filter((m) => m.bed === bed).map((m) => { const c = m.i % 3, r = Math.floor(m.i / 3), k = pattern === 'row' ? r / 4 : pattern === 'column' ? c / 3 : pattern === 'zigzag' ? ((r + c) % 4) / 4 : 0; return kit.peg(m, { period, delay: (k + phase) * period, ...o }); }); },
    /** The red flipper: throws a marble that rolls onto it so that it lands on `to` (marble centre) after t seconds; hold = seconds it is caught first. The original catches it for 0.75 s and throws it high over the ledge behind, back to the black marble's floor. */
    paddle({ to = [53.5, 12, 54.4], t = 1.35, hold = 0, mat = 'paddle' } = {}) { const m = kit.machines('paddle')[0], w = m.w, d = m.d; b.launch({ box: { x: m.pos[0] - w / 2 + 0.2, y: m.pos[1] - 0.3, z: m.pos[2] - d / 2 + 0.2, w: w - 0.4, h: 1.3, d: d - 0.4 }, to, t, hold }); return b.mover({ shape: { type: 'box', size: [w, 0.1, d] }, pos: [m.pos[0], m.pos[1] + 0.01, m.pos[2]], mat, look: 'paddle', ghost: true }); },

    // ---------- creatures ----------
    creatures(kind) { return (D.creatures || []).filter((c) => !kind || c.kind === kind); },
    /** Black steel ball: hunts inside a box around its original places (area overrides it). */
    steelie(c, { area, speed = 5.5, ...o } = {}) { const X = c.nodes.map((n) => n[0]), Z = c.nodes.map((n) => n[2]), x = Math.min(...X) - 1, z = Math.min(...Z) - 1; b.actor({ kind: 'steelie', look: 'steelie', pos: add(c.pos, [0, 0.55, 0]), area: area || { x, z, w: Math.max(...X) + 1 - x, d: Math.max(...Z) + 1 - z }, speed, ...o }); return kit; },
    /** Green slinky: hops from one original spot to the next and swallows a marble it touches. crawl: true = as in the original, end over end from tile to tile
     *  (0.8 s each there); hunt: {} = it leaps at a marble that rolls by three to five tiles away (see Hopper in sim/actors.mjs). */
    slinky(c, { crawl = false, hop = crawl ? 0.8 : 0.95, height = crawl ? 0.55 : 1.5, phase = 0, ...o } = {}) { const P = c.path.slice(c.from); b.actor({ kind: 'hopper', look: 'slinky', path: crawl ? P.flatMap((p, k) => { const q = P[(k + 1) % P.length], n = Math.max(1, Math.round(dist(p, q))); return Array.from({ length: n }, (_, i) => add(p, mul(sub(q, p), i / n))); }) : P, loop: true, hop, height, phase, ...o }); return kit; },
    /** Green acid: slides along an original round and dissolves a marble. route = index into kit.data.routes (see c.choices). */
    acid(route, { speed = 2.2, r = 0.8, phase = 0, ...o } = {}) { const q = D.routes[route]; b.actor({ kind: 'ink', look: 'acid', path: tidy(q.path.slice(q.from)), loop: true, speed, r, phase, ...o }); return kit; },
    /** Silly: a little bird that sweeps along its lane, then flies back high above. */
    bird(c, { speed = 9, phase = 0, shove = 5, ...o } = {}) { const u = add(c.from, [0, 0.4, 0]), v = add(c.to, [0, 0.4, 0]); b.actor({ kind: 'glider', look: 'bird', path: [u, v, add(v, [0, 5, -3]), add(u, [0, 6, 3])], loop: true, speed, phase, shove, ...o }); return kit; },
    /** Silly: tiny steelies, acids and slinkies in the maze room, each in a free patch of floor. Squashing one gives `bonus` seconds and `points`. */
    minis({ bonus = 3, speed = 1.5, points } = {}) {
      const r = D.creatures.find((c) => c.kind === 'room'), y = r.y, flat = (x, z) => { const c = at.get(x + ',' + z); return c && c.slice(2).every((h) => h === y); }, used = new Set(), spots = [], put = (look, i, whole) => { // the biggest free rectangle in this ninth of the room, or anywhere in it for one whose ninth is all walls and slopes
        const ax = whole ? r.x : r.x + (i % 3) * 5, az = whole ? r.z : r.z + Math.floor(i / 3) * 5, n = whole ? 16 : 6; let best = null; for (let x = ax; x < ax + n; x++) for (let z = az; z < az + n; z++) for (let w = 1; w <= 6; w++) for (let d = 1; d <= 6; d++) { if (best && w * d <= best.w * best.d) continue; if (x + w > r.x + r.w || z + d > r.z + r.d) continue; let ok = true; for (let i2 = x; ok && i2 < x + w; i2++) for (let j = z; j < z + d; j++) if (!flat(i2, j) || used.has(i2 + ',' + j)) { ok = false; break; } if (ok) best = { x, z, w, d }; }
        if (!best) return false; for (let x = best.x; x < best.x + best.w; x++) for (let z = best.z; z < best.z + best.d; z++) used.add(x + ',' + z); spots.push(best); const m = 0.4; b.actor({ kind: 'mini', look: 'mini-' + look, pos: [best.x + best.w / 2, y, best.z + best.d / 2], area: { x: best.x + m, z: best.z + m, w: best.w - 2 * m, d: best.d - 2 * m }, bonus, speed, points }); return true; }; r.forms.map((look, i) => put(look, i) ? null : look).forEach((look) => look && put(look, 0, true));
      return spots;
    },

    // ---------- for the autopilot and for hand work ----------
    /** Waypoints by place only, the floor finds the height: way([x, z, speed?, more?], ...). */
    way(...P) { for (const [x, z, v = 6, o = {}] of P) b.wp(o.y !== undefined ? [x, o.y, z] : hang(x, z), { v, r: 1, ...o }); return kit; },
    /** Crystals lying `up` above the floor at x, z. */
    crystals(...P) { for (const [x, z, up = 0.8] of P) b.crystal(hang(x, z, up)); return kit; },
    /** Checkpoint over a stretch of floor; a marble comes back at `spawn` [x, z] (default the middle). */
    checkpoint({ x, z, w, d }, spawn = [x + w / 2, z + d / 2], kind = 'checkpoint') { const p = hang(...spawn, R + 0.4), ys = []; for (let i = 0; i <= w; i++) for (let j = 0; j <= d; j++) { const y = floor(Math.min(x + i, x + w - 0.01), Math.min(z + j, z + d - 0.01)); if (y !== null) ys.push(y); } const y0 = Math.min(...ys); b[kind]({ box: { x, y: y0 - 0.2, z, w, h: Math.max(...ys) - y0 + 2.6, d }, spawn: p }); return kit; },
    /** The same without a word or a point: see haven in sim/builder.mjs. */
    haven: (at, spawn) => kit.checkpoint(at, spawn, 'haven'),
  };
  // On a slope the centre of the marble stands a little higher over the tile than half a unit; the start itself is the original one.
  if (!meta.bare) kit.board(meta.cells || {}); kit.finish();
  // Machines are added after the whole board, so their turn in the assembly would come after its end and they would never land: they take a turn within it, the nearest to the start first.
  const build = b.build.bind(b); b.build = () => { const c = build(), [lo, hi] = c.orderRange, M = [...c.movers, ...c.props], S = c.spawn, far = (m) => Math.hypot(m.pos[0] - S[0], m.pos[2] - S[2]), L = Math.max(1, ...M.map(far)); for (const m of M) m.order = lo + (hi - lo) * (0.35 + (0.65 * far(m)) / L); return c; };
  return kit;
}
/** Leaves out points that lie on the straight way between their neighbours. */
function tidy(P) { return P.filter((p, k) => { const a = P[(k + P.length - 1) % P.length], b = P[(k + 1) % P.length]; if (P.length < 4) return true; const u = norm(sub(p, a)), v = norm(sub(b, p)); return u[0] * v[0] + u[1] * v[1] + u[2] * v[2] < 0.9999; }); }

// ---------- pipes ----------
// The original path is the axis of the bore, whose bottom lies level with the floor at every mouth, so nothing steps. Marbles fall down a
// shaft unhurt (a 'launch' zone steers them down the middle), pads push them along the level stretches and an updraught lifts them.
/** Pads along a way: a marble never goes slower than `speed` in there. free: seconds for which each pad makes the marble deaf to the keys, for a mouth that opens against the way one came. */
function flow(b, P, speed, every = 2, free = 0) { for (let k = 1; k < P.length; k++) { const a = P[k - 1], c = P[k], l = dist(a, c), n = Math.max(1, Math.round(l / every)); for (let j = 0; j < n; j++) { const p = add(a, mul(sub(c, a), (j + 0.4) / n)); b.boost({ box: { x: p[0] - 0.8, y: p[1] - 0.8, z: p[2] - 0.8, w: 1.6, h: 1.6, d: 1.6 }, dir: norm(sub(c, a)), speed, free }); } } }
/** A soft fall down a shaft: whatever enters the mouth at yTop is steered down the middle, lands unhurt at yLow and is slowed to about 8 on the way. */
function shaft(b, [x, , z], r, yTop, yLow) {
  const g = 28, h = yTop - 1 - yLow, deep = h > 6, low = yLow + (deep ? 2.8 : 0), H = yTop - 1 - low, brake = Math.min(6, H * 0.6), up = Math.max(0, (g * H - 32) / brake); b.launch({ box: { x: x - r, y: yTop - 1.6, z: z - r, w: 2 * r, h: 1.1, d: 2 * r }, to: [x, yLow, z], t: 1.03 * Math.sqrt((2 * h) / g) });
  b.wind({ box: { x: x - r, y: low, z: z - r, w: 2 * r, h: brake, d: 2 * r }, force: [0, up, 0] }); for (let y = low + 0.4; y < low + brake + 1; y += 1.4) b.boost({ box: { x: x - r, y, z: z - r, w: 2 * r, h: 1, d: 2 * r }, dir: [0, -1, 0], speed: 6 }); // the pads see to it that a slow marble does not hang on the cushion
  if (deep) b.launch({ box: { x: x - r, y: yLow + 1.7, z: z - r, w: 2 * r, h: 0.9, d: 2 * r }, to: [x, yLow, z], t: 0.27 }).free = 0.8; // held once more just above the bend, so that the landing counts as a soft one, and deaf to the keys round the bend, or a turbo held against the wall keeps it there
}
const near = (L, p) => L.reduce((a, q) => (dist(q, p) < dist(a, p) ? q : a)), box = (a, b, m) => { const lo = [0, 1, 2].map((i) => Math.min(a[i], b[i]) - m), hi = [0, 1, 2].map((i) => Math.max(a[i], b[i]) + m); return { x: lo[0], y: lo[1], z: lo[2], w: hi[0] - lo[0], h: hi[1] - lo[1], d: hi[2] - lo[2] }; };
/** Two pipes that share a mouth: the second one starts (or ends) on the axis of the first, both walls are trimmed where they meet. */
function forked(b, main, branch, joint, o) { const at = near(rounded(main, o.bend), joint), B = [at, ...branch]; b.pipe({ ...o, pts: main, cut: [{ pts: B }] }); b.pipe({ ...o, pts: B, cut: [{ pts: main }], collars: [0, 1], bore: null }); return B; }
const PIPES = {
  /** Beginner: down the hole at 56..58 / 64..68, out of the wall onto the upper switchback at x 62. */
  'upper-pipe'({ b, floor }, p, { speed = 7, mat = 'pipe' } = {}) {
    const r = p.r, y = floor(55.5, 65.5), main = [[57, y - 1.4, 65.5], [57, 14.6, 65.5], [59.5, 13.9, 65.5], [61.5, 13.13, 65.5], [62, 12.92, 65.5]]; b.hopper({ x: 56, z: 64, w: 2, d: 4, y, to: [57, 65.5], r, deep: 1.4 }); b.pipe({ pts: main, r, bend: 1.9, mat }); shaft(b, main[0], r, y, 15.4); flow(b, main.slice(2), speed, 2, 0.15); return { main };
  },
  /** Beginner: both ends of the switchbacks (z 76, x 74.5 and 80.5) lead into one pipe that comes out at 77.5 / 84. */
  'lower-pipes'({ b }, p, { speed = 7.5, mat = 'pipe' } = {}) {
    const r = p.r, way = (x) => [[x, 12.875, 74.6], [x, 12.875, 75.9], [x, 7.7, 77.6]], end = [[77.5, 7.2, 79.4], [77.5, 6.875, 82], [77.5, 6.875, 83.9]], main = [...way(74.5), ...end], at = near(rounded(main, 1.3), [77.5, 7.2, 79.4]), other = [...way(80.5), at], o = { r, mat, bend: 1.3 }; b.pipe({ ...o, pts: main, cut: [{ pts: other }] }); b.pipe({ ...o, pts: other, cut: [{ pts: main }], collars: [1, 0] });
    for (const x of [74.5, 80.5]) { for (const q of [-1, 1]) b.rail({ pts: [[x + q * 1.36, 11.875, 73.3], [x + q * 1.22, 11.875, 74.2], [x + q * 0.98, 11.875, 74.75]], r: 0.14, h: 0.42 }); /* rails lead into the mouth */ flow(b, [[x, 12.4, 74.8], [x, 12.4, 75.8]], 4); b.launch({ box: { x: x - 1, y: 11.2, z: 75.9, w: 2, h: 1.8, d: 0.7 }, to: [x, 7.55, 77.5], t: 0.66 }); flow(b, [[x, 7.4, 77.8], [77.5, 7.1, 79.3]], speed, 1.5); } flow(b, [[77.5, 7, 78.6], ...end], speed); return { main, branch: other };
  },
  /** Intermediate: down from the acid floor (hole 70..73 / 72..76) and through the tunnel to the green floor, coming out at 71.5 / 67.5. */
  'orange-pipe'({ b, floor }, p, { speed = 8, mat = 'pipe' } = {}) {
    const y = floor(69.5, 73.5), r = 1.12, main = [[71.5, y - 1.6, 73.5], [71.5, 15.12, 73.5], [71.5, 15.12, 67.6]]; b.hopper({ x: 70, z: 72, w: 3, d: 4, y, to: [71.5, 73.5], r: 1.4, deep: 1.6 }); b.pipe({ pts: main, r, bend: 2.1, bore: [1.4, r], mat }); shaft(b, main[0], 1.4, y, 16.6); flow(b, [[71.5, 14.6, 72], [71.5, 14.6, 68]], speed, 2, 0.4); b.boost({ box: { x: 70.4, y: 13.8, z: 67.4, w: 2.2, h: 1.6, d: 0.9 }, dir: [0, 0, -1], speed, free: 0.4 }); return { main }; // it comes out up the screen, against everything before it: whoever still holds the key down is carried clear of the rim all the same
  },
  /** Silly: hangs over the corner of the green room at 88.5 / 88.5, sucks a marble up and sets it down on the maze path at 85.5 / 85 or 91.5 / 85, by turns. */
  'red-transfer'({ b }, p, { every = 1.6, lift = 13, mat = 'pipe' } = {}) {
    const r = 1.02, y = 19.5 + r, main = [[88.5, 13.1, 88.5], [88.5, y, 88.5], [85.5, y, 88.5], [85.5, y, 85.1]], leg = [[91.5, y, 88.5], [91.5, y, 85.1]], branch = forked(b, main, leg, [88.5, y, 88.5], { r, bend: 1.4, bore: [1.5, r], mat });
    b.wind({ box: { x: 87.1, y: 11.6, z: 87.1, w: 2.8, h: y - 0.9 - 11.6, d: 2.8 }, force: [0, 28 + lift, 0] }); // enough to lift it, gentle at first
    b.well({ pos: [88.5, 13.2, 88.5], r: 2, pull: 16 });
    for (const [k, s] of [[0, -1], [1, 1]]) b.wind({ box: { x: 87.4, y: y - 0.9, z: 87.4, w: 2.2, h: 2, d: 2.2 }, force: [s * 40, 12, 0], period: every * 2, on: 0.5, phase: k / 2 }); for (const x of [85.5, 91.5]) { const s = x < 88 ? -1 : 1; flow(b, [[88.5 + s * 1.3, y - 0.4, 88.5], [x - s * 0.6, y - 0.4, 88.5]], 6.5); flow(b, [[x, y - 0.4, 88.7], [x, y - 0.4, 85.4]], 6.5, 1.6); } return { main, branch };
  },
  /** Ultimate: down the hole in the dish at 13 / 19 and up again onto the path at 20 / 19 or 20 / 27, by turns. */
  'gold-transfer'({ b }, p, { every = 1.6, speed = 9, mat = 'pipe' } = {}) {
    const r = p.r, rise = (z) => [[16.6, 6.1, z], [17.1, 12, z], [20, 10.55, z]], main = [[13, 9.98, 19], [13, 6.1, 19], ...rise(19)], leg = [[13, 6.1, 22], [14.6, 6.1, 27], ...rise(27)], branch = forked(b, main, leg, [13, 6.1, 19], { r, bend: 1.25, mat });
    b.pipe({ pts: [[14.06, 5.15, 20.06], [14.06, 7.05, 20.06]], r: 0.2, collar: null }); // a round post where the two bores part: a marble would slip through a bare edge
    shaft(b, main[0], r, 10.6, 6.7); const y = 5.7; for (const [k, F] of [[0, [34, 6, 0]], [1, [0, 6, 34]]]) b.wind({ box: { x: 12, y: 5, z: 18, w: 2, h: 2.2, d: 2 }, force: F, period: every * 2, on: 0.5, phase: k / 2 }); flow(b, [[14.2, y, 19], [16.4, y, 19]], speed); flow(b, [[13, y, 20.4], [13, y, 22.4], [14.3, y, 26], [16.3, y, 27]], speed);
    for (const z of [19, 27]) { b.wind({ box: box([16.8, 6.4, z], [17.1, 11.2, z], 0.95), force: [2, 46, 0] }); flow(b, [[17.6, 11.6, z], [19.5, 10.6, z]], 5); flow(b, [[19.7, 9.9, z], [21, 10.6, z]], 6.5); } return { main, branch };
  },
};

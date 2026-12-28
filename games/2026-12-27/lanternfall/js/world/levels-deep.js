// The Undersong: five hollows below the Heart. Same format as levels.js; each also carries its own twist (game/twists.js), its cast, and its gifts.
const solid = (a, b, ra, rb = ra, rough = 1) => ({ k: 'cap', a, b, ra, rb, rough }), ringOf = (n, r, y, f, off = 0) => Array.from({ length: n }, (_, i) => { const t = off + i * Math.PI * 2 / n; return f(Math.cos(t) * r, y, Math.sin(t) * r, t, i); });
export const DEEP = [
  { id: 'orrery', sites: ['snarl', 'siege', 'thief'], name: 'The Orrery', sub: 'Hollow VI', warden: 'escapement', sculpt: 'orrery', twist: 'gears', seed: 6607, size: [380, 220, 380],
    line: 'Under the Heart, someone was keeping time. They never said for whom.',
    palette: { rockA: [.050, .040, .034], rockB: [.23, .16, .085], rockC: [.060, .095, .115], cover: [.30, .21, .09, .35], cut: [1.0, .74, .34], glow: [1.0, .62, .20], glow2: [.16, .74, 1.0], fog: [.044, .046, .061], fogDensity: .0030, amb: [.013, .010, .008], vein: .6, mats: ['filigree', 'gold', 'strata'], lift: [1.04, 1.0, .95] },
    lamp: [.50, .84, 1], threat: [1, .10, .30], air: [0, 0, .45, .9],
    gifts: ['temper:prism', 'temper:nova'], voices: [null, null, 'temper:darts'],
    cast: [['winder', 1.6], ['burr', 2.4], ['gong', 2], ['lithic', 1.4], ['toller', 1.3], ['mote', 2], ['shrike', 1.6], ['stalk', 1.2], ['reliquary', .7]],
    nodes: [['start', -153, 60, -143, 19, 'start'], ['lock', -96, 44, -92, [26, 24, 26], 'hub'], ['dial', 0, 14, 0, [66, 17, 66], 'hub'], ['pit', 12, -28, 0, [54, 17, 54], 'hub'], ['a', -132, -22, 34, [32, 30, 32], 'chime'], ['b', 72, 58, -120, [32, 28, 32], 'chime'], ['c', 10, -64, 122, [36, 28, 32], 'chime'], ['w1', -62, 66, 58, 20, 'well'], ['cache', 128, -52, -96, 13, 'cache'], ['cache2', -148, 58, 120, 13, 'cache'], ['warden', 130, 0, 68, [56, 50, 56], 'warden'], ['exit', 158, 76, 159, 19, 'exit']],
    edges: [['start', 'lock', 10, 6], ['lock', 'dial', 12, 0], ['lock', 'a', 9, 16], ['lock', 'b', 10, -14], ['dial', 'a', 11, 0], ['dial', 'b', 11, 12], ['dial', 'c', 11, -8], ['a', 'c', 9, 20], ['a', 'w1', 9, 8], ['w1', 'dial', 9, 6], ['dial', 'pit', 9, 17], ['dial', 'warden', 12, 0, 'gate'], ['warden', 'exit', 11, -12, 'exit']] },
  { id: 'garden', sites: ['pilgrim', 'ember', 'echo'], name: 'The Weeping Garden', sub: 'Hollow VII', warden: 'gardener', sculpt: 'garden', twist: 'tide', seed: 7717, size: [380, 210, 380], liquid: { y: -44, kind: 'water', color: [.012, .080, .064], glow: [.05, .28, .17] },
    line: 'It rains here, upward and down. Everything that drinks it learns to hum.',
    palette: { rockA: [.055, .075, .050], rockB: [.19, .20, .13], rockC: [.17, .085, .12], cover: [.085, .17, .055, 1], cut: [.98, .52, .72], glow: [.40, .96, .36], glow2: [1.0, .28, .56], fog: [.016, .044, .034], fogDensity: .0021, amb: [.004, .009, .008], vein: .8, mats: ['moss', 'strata', 'pale'], lift: [.98, 1.05, .98] },
    lamp: [1, .77, .52], threat: [1, .24, .04], air: [.95, 0, 0, .5],
    gifts: ['temper:kindle', 'temper:singularity'], voices: [null, null, 'temper:halo'],
    cast: [['sower', 1.8], ['weaver', 2.2], ['chorister', 1.8], ['tick', 2], ['stalk', 1.8], ['cantor', 1.6], ['mote', 2.4], ['canticle', 1], ['reliquary', .9]],
    nodes: [['start', 158.5, 35, 22, 19, 'start'], ['eaves', 92, 42, 22, [30, 26, 30], 'hub'], ['bower', 10, -1, 16, [62, 50, 54], 'hub'], ['a', 104, -34, -74, [34, 28, 32], 'chime'], ['b', -14, 46, -116, [34, 30, 32], 'chime'], ['c', 62, -40, 122, [32, 28, 32], 'chime'], ['w1', -86, 52, 94, 21, 'well'], ['cache', 148, -42, 60, 13, 'cache'], ['cache2', -134, 66, -112, 13, 'cache'], ['warden', -128, -18, -14, [52, 48, 56], 'warden'], ['exit', -152, 78, 148, 19, 'exit']],
    edges: [['start', 'eaves', 10, 0], ['eaves', 'bower', 13, 8], ['eaves', 'a', 10, 14], ['eaves', 'b', 9, -20], ['bower', 'a', 10, -8], ['bower', 'b', 11, 10], ['bower', 'c', 11, 8], ['a', 'c', 9, 30], ['c', 'w1', 9, -14], ['w1', 'bower', 9, 8], ['bower', 'warden', 12, 0, 'gate'], ['warden', 'exit', 11, 16, 'exit']] },
  still({ id: 'shatter', sites: ['mirror', 'siege', 'pilgrim'], name: 'The Glass Sea', sub: 'Hollow VIII', warden: 'tempest', sculpt: 'shatter', twist: 'storm', seed: 8819, size: [400, 200, 360],
    line: 'Lightning fell here until the sand forgot it was sand.',
    palette: { rockA: [.10, .15, .17], rockB: [.34, .36, .32], rockC: [.09, .21, .25], cover: [.92, .84, .68, .7], cut: [.62, 1.0, .92], glow: [.14, .92, .96], glow2: [1.0, .66, .24], fog: [.110, .108, .098], fogDensity: .0034, amb: [.030, .031, .030], vein: .45, mats: ['obsidian', 'ash', 'crystalcut'], lift: [.97, 1.02, 1.03] },
    lamp: [1, .74, .34], threat: [1, .14, .40], air: [0, .15, .1, 1.6],
    gifts: ['temper:arc', 'temper:seedstone'], voices: [null, null, 'temper:tidebow'],
    cast: [['fulgur', 1.8], ['shrike', 2.4], ['mirror', 1.8], ['twin', 1], ['toller', 1.4], ['chorister', 1.2], ['mote', 2.2], ['canticle', 1.2], ['burr', 1]],
    nodes: [['start', -165, 40, 0, 19, 'start'], ['breach', -108, 26, -6, [32, 28, 34], 'hub'], ['sea', -10, -6, 0, [74, 40, 58], 'hub'], ['a', -76, -36, -102, [34, 26, 34], 'chime'], ['b', 54, 48, -106, [32, 28, 34], 'chime'], ['c', -48, 34, 116, [34, 28, 32], 'chime'], ['w1', 58, -52, 98, 21, 'well'], ['cache', -158, -48, 62, 13, 'cache'], ['cache2', 146, 60, -92, 13, 'cache'], ['warden', 138, -6, 24, [52, 50, 56], 'warden'], ['exit', 168, 70, 142, 19, 'exit']],
    edges: [['start', 'breach', 11, 6], ['breach', 'sea', 15, 0], ['breach', 'a', 10, 12], ['breach', 'c', 10, -14], ['sea', 'a', 10, 10], ['sea', 'b', 11, 10], ['sea', 'c', 11, -8], ['a', 'b', 9, -24], ['sea', 'w1', 10, 8], ['w1', 'c', 9, 12], ['sea', 'warden', 13, 0, 'gate'], ['warden', 'exit', 11, -14, 'exit']] }, [
    // the great breaker of the sea, hollow enough to fly down
    ...wave([25, -26, -23], [1, 0, .10], [-.10, 0, 1], 64, 15, 22, 105),
    // and the arch it is first seen through
    ...arch([-79, 1, -4], [.06, 0, 1], 17.5, 31, 2.7)
  ]),
  { id: 'stair', sites: ['twin', 'echo', 'mirror'], name: 'The Mirror Stair', sub: 'Hollow IX', warden: 'other', sculpt: 'stair', twist: 'dark', seed: 9923, size: [320, 360, 320],
    line: 'Go down far enough and the way down starts to look like you.',
    palette: { rockA: [.012, .014, .020], rockB: [.070, .076, .092], rockC: [.034, .030, .052], cover: [.16, .17, .20, .25], cut: [.84, .88, 1.0], glow: [.62, .70, 1.0], glow2: [.72, .20, 1.0], fog: [.014, .015, .026], fogDensity: .0050, amb: [.0028, .003, .0055], vein: .22, mats: ['obsidian', 'crystalcut', 'filigree'], lift: [.98, .98, 1.06] },
    lamp: [1, .80, .50], threat: [.52, 1, .34], air: [0, .3, .2, .7],
    gifts: ['temper:auger', 'temper:tether'], voices: [null, null, 'temper:chorus'],
    cast: [['watcher', 2], ['hush', 2.2], ['twin', 1.6], ['mirror', 2], ['stalk', 1.8], ['shrike', 1.6], ['chorister', 1.2], ['mote', 1.6], ['tick', 1.4]],
    nodes: [['start', 96, 146, 96, 19, 'start'], ['land1', 40, 108, 44, [32, 28, 32], 'hub'], ['a', -76, 92, 62, [32, 28, 32], 'chime'], ['shaft', -10, 26, -8, [44, 64, 44], 'hub'], ['b', 100, 32, -52, [32, 28, 32], 'chime'], ['w1', -98, 34, -48, 21, 'well'], ['land2', 2, -82, 18, [36, 27, 36], 'hub'], ['c', 96, -58, 66, [32, 28, 32], 'chime'], ['cache', 116, 96, -100, 13, 'cache'], ['cache2', -112, -44, 84, 13, 'cache'], ['warden', -56, -112, -78, [56, 44, 54], 'warden'], ['exit', 112, -76, -122, 19, 'exit']],
    edges: [['start', 'land1', 10, 6], ['land1', 'a', 10, 12], ['land1', 'shaft', 12, 0], ['a', 'shaft', 10, 14], ['shaft', 'b', 11, 8], ['shaft', 'w1', 9, 10], ['shaft', 'land2', 13, 0], ['b', 'c', 9, 24], ['w1', 'land2', 9, 26], ['land2', 'c', 10, 10], ['land2', 'warden', 12, 0, 'gate'], ['warden', 'exit', 11, 14, 'exit']] },
  still({ id: 'firstbell', sites: ['thief', 'constellation', 'twin'], name: 'The First Bell', sub: 'Hollow X', warden: 'firstsinger', sculpt: 'firstbell', twist: 'stars', seed: 10133, size: [400, 260, 400], scatter: .13,
    line: 'It was never asleep. It was listening for someone who would come all this way to ask.',
    palette: { rockA: [.030, .028, .060], rockB: [.30, .27, .36], rockC: [.34, .22, .10], cover: [.62, .56, .46, .4], cut: [1.0, .92, .74], glow: [1.0, .86, .56], glow2: [.50, .44, 1.0], fog: [.050, .046, .086], fogDensity: .0022, amb: [.014, .013, .024], vein: 1, mats: ['gold', 'pale', 'obsidian'], lift: [1.02, 1.0, 1.04] },
    lamp: [1, .88, .62], threat: [1, .10, .55], air: [0, 0, 0, .8],
    gifts: ['temper:vesper', 'temper:lamp'], voices: [null, null, 'temper:stillwater'],
    cast: [['pendle', 1.8], ['canticle', 1.5], ['twin', 1.2], ['hush', 1.4], ['gong', 1.3], ['reliquary', 1.2], ['toller', 1.2], ['mirror', 1.2], ['shrike', 1.4], ['chorister', 1.2], ['mote', 2]],
    nodes: [['start', 0, 96, 166, 20, 'start'], ['porch', 0, 58, 112, [30, 26, 28], 'hub'], ['sky', 0, 0, 28, [88, 66, 60], 'hub'], ['a', -142, 18, 28, [34, 32, 34], 'chime'], ['b', 142, 18, 28, [34, 32, 34], 'chime'], ['c', 0, -88, 92, [38, 26, 34], 'chime'], ['w1', -84, -66, -52, 21, 'well'], ['w2', 84, 72, -36, 20, 'well'], ['cache', -148, 86, 120, 13, 'cache'], ['cache2', 148, -78, 116, 13, 'cache'], ['warden', 0, -6, -114, [70, 62, 60], 'warden'], ['exit', 0, 102, -176, 18, 'exit']],
    edges: [['start', 'porch', 11, 0], ['porch', 'sky', 14, 0], ['porch', 'a', 10, -30], ['porch', 'b', 10, 30], ['sky', 'a', 12, 0], ['sky', 'b', 12, 0], ['sky', 'c', 11, 0], ['c', 'w1', 9, 14], ['w1', 'sky', 9, 0], ['w2', 'sky', 9, 0], ['w2', 'b', 9, 8], ['sky', 'warden', 13, 0, 'gate'], ['warden', 'exit', 12, 8, 'exit']] }, [ // islands hanging in the great void
    ...ringOf(6, 52, 0, (x, y, z, t, i) => solid([x - 5, (i % 3 - 1) * 24 - 6, z + 28], [x + 5, (i % 3 - 1) * 24 + 7, z + 28], 6 + i % 3 * 2, 2.5, 2.4), .35)
  ])
];
// Stone that belongs to one map only: a fathom borrows the look of a hollow, not its landmarks, so the list is kept out of the copy
function still(spec, solids) { return Object.defineProperty(spec, 'solids', { value: solids }); }
// A wave of glass that stopped as it broke. c: middle of the hollow, along: the way its crest runs, face: the way it falls; the lip closes from angle a0 to a1 (degrees) along its length
function wave(c, along, face, len, R, a0, a1) { const out = [], n = Math.round(len / 5.5); for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(Math.PI * (.12 + .76 * t)) ** .5, k = R * w, s = (t - .5) * len, o = [0, 1, 2].map(a => c[a] + along[a] * s), from = 250, to = a0 + (a1 - a0) * t, m = 6; let p = null; for (let j = 0; j <= m; j++) { const q = (from + (to - from) * j / m) * Math.PI / 180, e = 1 + .10 * j / m, P = [0, 1, 2].map(a => o[a] + face[a] * Math.cos(q) * k * e + (a === 1 ? Math.sin(q) * k * 1.08 - (1 - w) * R * .7 : 0)); if (p) out.push({ k: 'cap', a: p, b: P, ra: 4.6 - 3.1 * (j - 1) / m, rb: 4.6 - 3.1 * j / m, rough: .5, blend: 3.5 }); p = P; } } return out; }
// A band of glass from floor to floor
function arch(c, across, half, high, r) { const out = []; let p = null; for (let j = 0; j <= 10; j++) { const q = Math.PI * j / 10, P = [c[0] - across[0] * Math.cos(q) * half, c[1] + Math.sin(q) ** .8 * high - 8, c[2] - across[2] * Math.cos(q) * half]; if (p) out.push({ k: 'cap', a: p, b: P, ra: r * (1.5 - .5 * Math.sin(q)), rb: r * (1.5 - .5 * Math.sin(q)), rough: .7, blend: 4 }); p = P; } return out; }

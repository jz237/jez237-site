// The evening of a second verse. Same rock, same great things in the rooms, another hour: verses.js asks for it, and it gives back changed copies of the palette, the passages and the rooms. No three.js, and nothing of the first verse is touched.
// Every colour is [colour it leans to, how far 0..1, how bright]. Leaning keeps the brightness a thing had, so a dark room stays dark and a white one white; the third number changes it.
// rock: stone and what covers it | glow, glow2: seams and growth | fog, amb: the air | thick, haze: how much of it | tint, expo: the picture as a whole (the only thing that reaches a painted sky)
// shaft, lamp: the lights of the rooms, `lamp` also the steady ones | motes: what drifts or falls, in every room | head: the headlight without a glass | rooms: a room of its own mind, same fields, laid over these. null: it stays as it was (the morning at the end of X)
// dusk: the painted skies and the lights the great things carry, times this | landmark: numbers for the great thing itself (rooms only) | more: lights added to a room (fields of `light` in the dress) | sea: the colour deep water has, where a room does not say its own
const FALL = {
  // plankton: it was always there, but one needs the dark for it
  sparks: { style: 1, count: 1, share: .30, drift: [.10, .24, -.07], sway: 1.9, size: .015, rare: .070, lit: .9, color: [.7, 1, .95], self: [.06, .85, 1], self2: [.25, 1, .55] },
  // snow driven sideways
  driven: { style: 3, count: 1.7, share: .75, drift: [5.6, -3.0, 2.8], sway: .8, size: .022, rare: .066, lit: 2.4, color: [.96, .90, 1], self: [.6, .5, 1], self2: [1, .85, .6], streak: 1.4 },
  // moon dust: pale, slow, straight down
  silver: { style: 0, count: 1.25, share: .34, drift: [.05, -.55, .03], sway: .7, size: .017, rare: .056, lit: 2.0, color: [.80, .90, 1], self: [.42, .62, 1], self2: [.85, .92, 1] },
  // rain
  rain: { style: 3, count: 1.5, share: 0, drift: [1.6, -19, .9], sway: .05, size: .021, rare: .03, lit: 20, color: [.74, .96, 1], self: [.4, .9, 1], self2: [.4, .9, 1], streak: 9 },
  // sand that has let go of the ground and goes round
  sand: { style: 2, count: 1.4, share: .10, drift: [1.6, .75, 1.1], sway: 2.6, size: .022, rare: .024, lit: 2.0, color: [1, .74, .50], self: [1, .46, .12], self2: [1, .70, .30] },
  // the last sparks of the lamps that went out, still on their way down
  embers: { style: 2, count: .9, share: .55, drift: [.12, -.62, .08], sway: 1.5, size: .012, rare: .028, lit: .8, color: [.6, .6, .8], self: [1, .48, .10], self2: [1, .72, .30] }
};
export const EVENINGS = {
  // moonlight through deep water; the candles are out
  nave: { rock: [[.30, .62, .70], .55, .80], glow: [[.05, .80, 1], .8, 1], glow2: [[.30, 1, .62], .8, 1], fog: [[.05, .42, .55], .85, .80], amb: [[.12, .55, .75], .85, .8], thick: 1.25, tint: [.72, 1.02, 1.12], expo: .80, shaft: [[.55, 1, .88], .9, 1.15], lamp: [[.12, .62, .85], .85, .55], motes: 'sparks', head: [1, .80, .52], sea: [[.02, .40, .52], .7, 2.4], rooms: { nave1: { landmark: { lit: .36 }, expo: .72 }, w1: { landmark: { out: true } } } },
  // thunder over snow: violet slate, with the light of a sulphur sky low down
  rime: { rock: [[.62, .46, .86], .62, .72], glow: [[.62, .22, 1], .85, 1], glow2: [[1, .66, .20], .8, 1], fog: [[.46, .26, .72], .85, .95], amb: [[.52, .34, .80], .85, .75], thick: 1.35, tint: [1.10, .84, 1.02], expo: .80, shaft: [[1, .72, .34], .9, 1.1], lamp: [[.72, .34, 1], .8, .85], motes: 'driven', head: [1, .82, .50], rooms: { start: { expo: .42, tint: [1.06, .84, 1.08] }, well: { rock: [[.62, .52, .86], .5, .8], tint: [1.04, .88, 1.02], expo: .92, more: [{ kind: 'lamp', at: [.35, -.45, .2], color: [1, .62, .20], power: 1.4, r: 32 }] } } },
  // moonrise in a red place: pewter, indigo and silver
  heart: { rock: [[.36, .48, .92], .80, 1.1], glow: [[.58, .76, 1], .75, .9], glow2: [[1, .80, .52], .6, .9], fog: [[.16, .26, .70], .90, .95], amb: [[.26, .38, .90], .90, 1.1], thick: .9, tint: [.80, .96, 1.24], expo: .95, shaft: [[.70, .84, 1], .95, 1.5], lamp: [[.40, .56, 1], .85, 1], motes: 'silver', head: [.92, .94, 1] },
  // rain at the end of the day: bottle green, brass where the sky is open
  garden: { rock: [[.30, .56, .50], .62, .62], glow: [[.20, 1, .72], .7, 1], glow2: [[1, .72, .18], .8, 1], fog: [[.10, .46, .44], .85, .85], amb: [[.16, .56, .56], .85, .7], thick: 1.5, tint: [.76, 1.03, .96], expo: .66, shaft: [[.86, 1, .52], .85, .8], lamp: [[.18, .78, .72], .8, .6], motes: 'rain', head: [1, .84, .56], dusk: [.40, .62, .60], rooms: { start: { dusk: [.060, .135, .165], expo: .36, tint: [.74, .94, 1.04], shaft: [[.62, .92, .90], .85, .5], lamp: [[1, .70, .26], .8, .7] } } },
  // the sun has gone down behind the sand
  shatter: { rock: [[.92, .42, .26], .68, .66], glow: [[1, .34, .16], .8, 1], glow2: [[.86, .36, 1], .7, 1], fog: [[.80, .24, .16], .88, .85], amb: [[.72, .30, .36], .88, .75], thick: 1.2, tint: [1.16, .82, .80], expo: .72, shaft: [[1, .46, .16], .95, 1.3], lamp: [[1, .36, .30], .8, .8], motes: 'sand', head: [.80, .92, 1], dusk: [1.05, .66, .60], rooms: { start: { amb: [[.42, .24, .72], .9, 1.1], tint: [1.10, .85, .88], lamp: [[.60, .34, .90], .8, .9], landmark: { top: [.26, .07, .20], low: [1.30, .34, .10], day: [1, .62, .40], aqua: [1, .42, .36] } }, breach: { rock: [[.60, .28, .58], .8, .9], glow: [[.16, .84, .80], .8, 1], fog: [[.42, .10, .46], .9, .75], amb: [[.52, .22, .66], .9, .9], thick: .75, tint: [1.02, .88, 1.02], expo: .9, lamp: [[.90, .24, .62], .85, .9], more: [{ kind: 'lamp', at: [-.35, -.3, -.3], color: [1, .50, .14], power: 1.5, r: 38 }] } } },
  // the blue hour after every lamp has been let go out
  firstbell: { rock: [[.20, .34, .78], .72, .66], glow: [[1, .62, .22], .5, .9], glow2: [[.24, .56, 1], .8, 1], fog: [[.08, .20, .58], .90, .75], amb: [[.14, .28, .76], .90, .65], thick: 1.15, tint: [.66, .86, 1.28], expo: .66, shaft: [[.44, .66, 1], .9, .9], lamp: [[.30, .46, 1], .8, .5], motes: 'embers', head: [1, .74, .40], dusk: [.50, .62, .95], rooms: { exit: null, start: { dusk: [.13, .30, .95], lamp: [[.30, .46, 1], .9, .6] } } }
};
const L = c => c[0] * .3 + c[1] * .6 + c[2] * .1, lean = (c, [to, k, b = 1]) => { const l = L(c) / L(to); return [0, 1, 2].map(i => (c[i] + (to[i] * l - c[i]) * k) * b); }, has = (c, r) => c && r ? [...lean(c, r), ...c.slice(3)] : c, map = (o, f) => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, f(v, k)]));
const by = (v, k) => v == null ? v : +(v * k).toPrecision(4), times = (a, b) => a && a.map((v, i) => v * b[i]);
const full = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const stone = (o, E) => o && full({ ...o, rockA: has(o.rockA, E.rock), rockB: has(o.rockB, E.rock), rockC: has(o.rockC, E.rock), cover: has(o.cover, E.rock), glow: has(o.glow, E.glow), glow2: has(o.glow2, E.glow2) });
const airy = (a, E) => a && full({ ...a, fog: has(a.fog, E.fog), fogDensity: by(a.fogDensity, E.thick ?? 1), haze: by(a.haze, E.haze ?? 1), amb: has(a.amb, E.amb), lift: a.lift && times(a.lift, E.tint), water: has(a.water, E.water), exposure: by(a.exposure ?? 1, E.expo) });
export function evening(spec) {
  const E = EVENINGS[spec.id]; if (!E) return {}; const P = spec.palette, still = E.motes && (typeof E.motes === 'string' ? FALL[E.motes] : E.motes);
  const pick = (o, k) => full(Object.fromEntries(k.map(k => [k, o[k]]))), own = r => ({ ...r, look: { ...pick(P, ['rockA', 'rockB', 'rockC', 'cover', 'glow', 'glow2']), ...r.look }, air: { ...pick(P, ['fog', 'fogDensity', 'amb']), lift: P.lift || [1, 1, 1], exposure: 1, ...r.air } }), room = (r, id) => { if (E.rooms?.[id] === null) return own(r); const e = { ...E, ...E.rooms?.[id] }, m = e.motes && (typeof e.motes === 'string' ? FALL[e.motes] : e.motes); return { ...r, look: stone(r.look, e), air: airy(r.air || {}, e), motes: m || r.motes, landmark: r.landmark && [r.landmark].flat().map((l, i) => ({ ...(typeof l === 'string' ? { use: l } : l), ...(e.dusk && { dusk: e.dusk }), ...(!i && e.landmark) })), light: [...[r.light || []].flat().map(l => { const q = l.kind === 'shaft' ? e.shaft : e.lamp; return { ...l, color: lean(l.color || r.look?.glow || P.glow, [q[0], q[1]]), power: (l.power ?? 1) * q[2] }; }), ...(e.more || [])] }; };
  const T = spec.tunnel, t = { ...E, ...E.rooms?.['*'] };
  return { evening: { head: E.head, motes: still }, ...(E.sea && spec.liquid && { liquid: { ...spec.liquid, color: has(spec.liquid.color, E.sea) } }), palette: { ...stone(P, E), ...airy(P, E), lift: times(P.lift || [1, 1, 1], E.tint) }, ...(T && { tunnel: { ...T, look: stone(T.look, t), air: airy(T.air, t) } }), rooms: map(spec.rooms, room) };
}

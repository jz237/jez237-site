// The one clock. t: film seconds from the first light. Everything in the film reads from here.
export const PEOPLE = 8.3e9, EARTH_R = 6371000, EARTH_AREA = 4 * Math.PI * EARTH_R ** 2, EYE = 215, FIRST = 52290; // metres
export const T = { cross: 264, full: 8 * Math.log2(EARTH_AREA), due: 392, select: 400, two: 416, hill: 500, back: 545, end: 600 };
let beat = 8; // seconds per doubling (only the free mode changes it)
export const setBeat = (s) => (beat = s), getBeat = () => beat;
export const doublings = (t) => Math.max(0, t) / 8;
export const lightsAt = (t) => Math.min(EARTH_AREA, 2 ** doublings(t));
// Arc radius on the sphere of the lit cap; equals sqrt(n/pi) while the ground is flat enough to call flat.
export const radiusOf = (n) => { const x = 1 - n / (2 * Math.PI * EARTH_R ** 2); return n < 1e13 ? Math.sqrt(n / Math.PI) * (1 + n / (24 * Math.PI * EARTH_R ** 2)) : EARTH_R * Math.acos(Math.max(-1, x)); };
export const radiusAt = (t) => radiusOf(lightsAt(t));
export const timeOfRadius = (r) => 8 * Math.log2(Math.max(1, 2 * Math.PI * EARTH_R ** 2 * (1 - Math.cos(r / EARTH_R))));
export const timeAt = (x, z) => timeOfRadius(Math.hypot(x, z + FIRST)); // when the light reaches a place on the map
// Where the film's world stands. Film time runs 0..600; the count runs back in chapter 10.
const TIDE = [[545, 390.858], [547, 390.1], [549, 384.5], [551, 371], [553, 338], [554.6, 298], [556.2, 273], [558.2, 264.4], [560.4, 258.5], [563.4, 249], [566.6, 232], [569.6, 198], [572.6, 130], [576, 88]]; // one breath out: fast over the planet, slow over the bay
function tide(f) { const K = TIDE, n = K.length; if (f >= K[n - 1][0]) return K[n - 1][1]; let i = 0; while (i < n - 2 && f >= K[i + 1][0]) i++; const sl = (k) => (k < 0 || k >= n - 1 ? 0 : (K[k + 1][1] - K[k][1]) / (K[k + 1][0] - K[k][0])), m = (k) => { const a = sl(k - 1), b = sl(k); return k === 0 || k === n - 1 || a * b <= 0 ? 0 : (2 * a * b) / (a + b); }, h = K[i + 1][0] - K[i][0], u = (f - K[i][0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * K[i][1] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * K[i + 1][1] + (u3 - u2) * h * m(i + 1); }
export function worldTime(f) { if (f < T.due) return Math.min(f, T.full); return f < T.back ? T.full : Math.min(T.full, tide(f)); }
export const ageAt = (t) => 4 + Math.max(0, t) / 24; // one year every 24 seconds
export const pulseAt = (f) => (f >= T.due && f < T.select ? 0 : Math.exp(-((f % 8) ** 2) * 1.6) );
export const LINES = [[0, '1', 'one mind'], [80, '1,024', 'about one large high school'], [160, '1 million', 'a city'], [184, '8 million', 'New York City'], [224, '268 million', '3% of everyone alive'], [240, '1 billion', '1 in 8 of us'], [256, '4.3 billion', 'half of us'], [264, '8.6 billion', 'more than everyone alive'], [320, '1 trillion', 'more than 100 for every person'], [T.full, '', 'Every square meter of Earth']];

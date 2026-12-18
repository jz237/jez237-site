// These Blender loops start at frame one and end on the last distinct
// sample. Three holds the first pose from time zero to that first key.
// Supply the preceding sample at zero, keeping duration and phase intact.
// Clips are shared by every individual, so prepare each only once.
const ready = new WeakSet();
export function closeCycle(clip) {
  if (ready.has(clip)) return clip;
  ready.add(clip);
  for (const track of clip.tracks) {
    const { times, values } = track;
    const last = times.length - 1;
    if (last < 1 || times[0] <= 0 || Math.abs(times[last] - clip.duration) > 1e-5) continue;
    if ((clip.name === 'idle' || clip.name === 'rest') && easeBreath(track, clip.duration)) continue;
    // The short wingbeat is sampled in just 13 poses. Round its turns
    // between authored samples without changing a single keyed pose.
    if (
      clip.name === 'flap' &&
      track.ValueTypeName === 'quaternion' &&
      times.length > 3 &&
      times.every((t, i) => Math.abs(t - (i + 1) * times[0]) < 1e-5)
    ) {
      roundStroke(track);
      continue;
    }
    const stride = track.getValueSize();
    const t = new Float32Array(times.length + 1);
    t.set(times, 1);
    const v = new Float32Array(values.length + stride);
    v.set(values.subarray(values.length - stride), 0);
    v.set(values, stride);
    track.times = t;
    track.values = v;
  }
  return clip;
}

// A short periodic cubic, normalized on the unit sphere. Orient the
// quaternion double cover locally so interpolation takes the short arc.
function roundStroke(track) {
  const n = track.times.length,
    values = track.values;
  const steps = 5;
  const t = new Float32Array(n * steps + 1);
  const v = new Float32Array(t.length * 4);
  const sign = (i, j) => {
    let dot = 0;
    for (let k = 0; k < 4; k++) dot += values[4 * i + k] * values[4 * j + k];
    return dot < 0 ? -1 : 1;
  };
  for (let i = 0; i < n; i++) {
    const p = (i + n - 2) % n,
      a = (i + n - 1) % n,
      b = i,
      q = (i + 1) % n;
    const first = sign(a, p),
      next = sign(a, b),
      last = next * sign(b, q);
    for (let s = 0; s < steps; s++) {
      const u = s / steps,
        uu = u * u,
        uuu = uu * u;
      const j = i * steps + s;
      t[j] = (i ? track.times[i - 1] : 0) * (1 - u) + track.times[i] * u;
      let norm = 0;
      for (let k = 0; k < 4; k++) {
        const x =
          first * values[4 * p + k] * (-0.5 * u + uu - 0.5 * uuu) +
          values[4 * a + k] * (1 - 2.5 * uu + 1.5 * uuu) +
          next * values[4 * b + k] * (0.5 * u + 2 * uu - 1.5 * uuu) +
          last * values[4 * q + k] * (0.5 * uuu - 0.5 * uu);
        v[4 * j + k] = x;
        norm += x * x;
      }
      const scale = 1 / Math.sqrt(norm);
      for (let k = 0; k < 4; k++) v[4 * j + k] *= scale;
    }
  }
  t[n * steps] = track.times[n - 1];
  v.set(v.subarray(0, 4), 4 * n * steps);
  track.times = t;
  track.values = v;
}

// Idle and sleeping clips include breathing and weight shifts with
// periods that differ from the clip length. A single extra frame
// would still snap the forelegs back into position. Where the final
// pose disagrees with the incoming velocity, rejoin the beginning
// across the last part of the breath. Keep the original duration.
function easeBreath(track, duration) {
  const { times, values } = track;
  const length = track.getValueSize(),
    rotation = track.ValueTypeName === 'quaternion';
  if (times.length < 3 || length !== (rotation ? 4 : 3)) return false;
  const step = times[0],
    frames = 18;
  const cut = duration - frames * step;
  if (cut <= step) return false;
  const interpolant = track.createInterpolant();
  const sample = (t) => interpolant.evaluate(t).slice();
  const tail = sample(cut - step),
    a = sample(cut),
    b = sample(step),
    first = sample(2 * step);
  const sign = (p, q) => {
    if (!rotation) return 1;
    let dot = 0;
    for (let i = 0; i < 4; i++) dot += p[i] * q[i];
    return dot < 0 ? -1 : 1;
  };
  const end = values.subarray(values.length - length);
  const s = sign(b, end),
    r = sign(b, first);
  let error = 0;
  for (let k = 0; k < length; k++) error += (2 * b[k] - r * first[k] - s * end[k]) ** 2;
  if (error < (rotation ? 1e-7 : 1e-9)) return false;
  let kept = 0;
  while (times[kept] < cut - 0.00001) kept++;
  const t = new Float32Array(kept + frames + 2);
  const v = new Float32Array(t.length * length);
  t.set(times.subarray(0, kept), 1);
  v.set(values.subarray(0, kept * length), length);
  // Cubic Hermite over the interval from cut to the first authored
  // key after the wrap, with tangents from the adjacent samples.
  const before = sign(a, tail),
    after = sign(a, b);
  for (let i = 0; i <= frames; i++) {
    const j = i + kept + 1;
    const u = i / (frames + 1),
      weight = u * u * (3 - 2 * u);
    t[j] = duration - (frames - i) * step;
    let norm = 0;
    for (let k = 0; k < length; k++) {
      const left = a[k] - before * tail[k],
        right = r * first[k] - b[k];
      const value =
        a[k] * (1 - weight) + after * b[k] * weight + (frames + 1) * u * (1 - u) * ((1 - u) * left - u * after * right);
      v[j * length + k] = value;
      norm += value * value;
    }
    if (rotation) {
      const scale = 1 / Math.sqrt(norm);
      for (let k = 0; k < length; k++) v[j * length + k] *= scale;
    }
  }
  v.set(v.subarray(v.length - length), 0);
  track.times = t;
  track.values = v;
  return true;
}

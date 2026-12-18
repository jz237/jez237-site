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

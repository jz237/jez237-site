// A switch can itself be interrupted. Three's crossFadeFrom fades a
// single source from full weight even if that clip just started. Keep
// every visible contribution and fade the entire mixture together.
const stride = (name) => name === 'walk' || name === 'run';

export function playClip(d, name, fade, speed) {
  const next = d.actions[name];
  if (!next || next === d.current) {
    if (next) next.timeScale = speed;
    return next;
  }
  const blending = d.current && fade > 0;
  const sources = [];
  let total = 0;
  let phase;
  for (const a of Object.values(d.actions)) {
    if (!a.isScheduled() || a === next) continue;
    const weight = a.getEffectiveWeight();
    if (!blending || weight <= 0) {
      a.stop();
      continue;
    }
    if (stride(name) && stride(a.getClip().name)) phase = a.time / a.getClip().duration;
    sources.push({ a, weight });
    total += weight;
  }
  // Keep the playhead of an outgoing action if it becomes the target
  // again. Rewinding a visible pose would move a planted leg at once.
  const from = blending && next.isScheduled() && next.enabled ? next.getEffectiveWeight() : 0;
  if (!from) {
    next.reset();
    if (phase != null) next.time = phase * next.getClip().duration;
  }
  next.timeScale = speed;
  next.setEffectiveWeight(total ? from : 1).play();
  d.blend = total ? { sources, duration: fade, t: 0 } : null;
  d.current = next;
  d.currentName = name;
  return next;
}

export function mixClips(d, dt) {
  const b = d.blend;
  if (b && dt > 0) {
    b.t = Math.min(b.duration, b.t + dt);
    const t = b.t / b.duration;
    const out = (1 - t) * (1 - t) * (1 + 2 * t);
    let old = 0;
    // Keep both foot clocks together through a short stop too. A
    // second interruption may bring the older stride back into view.
    const { walk, run } = d.actions;
    if (walk?.isScheduled() && run?.isScheduled()) {
      const lead = d.current === run ? run : walk;
      const other = lead === run ? walk : run;
      other.timeScale = (lead.timeScale * other.getClip().duration) / lead.getClip().duration;
    }
    for (const { a, weight } of b.sources) {
      if (t === 1) {
        a.stop();
        continue;
      }
      a.setEffectiveWeight(weight * out);
      old += weight * out;
    }
    d.current.setEffectiveWeight(Math.max(0, 1 - old));
    if (t === 1) d.blend = null;
  }
  d.mixer.update(dt);
}

// The trunk and tail ride the same transfer of weight as the legs.
// When the animal settles, finish the final sway on the outgoing clock.
export function strideWave(d, dt) {
  const { walk, run } = d.actions;
  const w = walk?.isScheduled() ? walk.getEffectiveWeight() : 0;
  const r = run?.isScheduled() ? run.getEffectiveWeight() : 0;
  if (!w && !r) {
    d.stridePower = 0.3;
    return null;
  }
  const drive = Math.min(1, d.speed / Math.max(0.01, d.clipSpeed('walk')) + 0.3);
  d.stridePower = drive + ((d.stridePower ?? drive) - drive) * Math.exp(-12 * dt);
  const clock = r > w ? run : walk;
  const duration = clock.getClip().duration;
  return {
    phase: (clock.time % duration) / duration,
    weight: w + r,
    walk: w * d.stridePower,
    amp: (d.sp.gaitSwing ?? 0.075) * d.stridePower * (w + r * 0.6),
  };
}

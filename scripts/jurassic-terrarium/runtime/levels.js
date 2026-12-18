// Mixer settings are local to this browser and never sent to the site.
export const defaults = { master: 100, calls: 82, habitat: 70, detail: 70, steps: 36 };
const key = 'jt-mix-1';
export function loadLevels() {
  const levels = { ...defaults, muted: false, resume: { ...defaults } };
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    levels.muted = saved?.muted === true;
    for (const k of Object.keys(defaults)) {
      const value = saved?.[k];
      if (Number.isInteger(value) && value >= 0 && value <= 100) levels[k] = value;
      const last = levels[k] || saved?.resume?.[k];
      if (Number.isInteger(last) && last >= 1 && last <= 100) levels.resume[k] = last;
    }
  } catch {}
  return levels;
}

export function saveLevels(levels) {
  for (const k of Object.keys(defaults)) if (levels[k]) levels.resume[k] = levels[k];
  try {
    localStorage.setItem(key, JSON.stringify(levels));
  } catch {}
}

export function applyChannels(library, levels, instant = false) {
  const t = library.engine.ac.currentTime;
  for (const [name, bus] of Object.entries(library.buses)) {
    const value = levels[name] / defaults[name];
    if (instant) bus.gain.value = value;
    else {
      bus.gain.cancelScheduledValues(t);
      bus.gain.setTargetAtTime(value, t, 0.026);
    }
  }
}

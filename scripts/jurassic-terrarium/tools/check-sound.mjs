// Run in the generated page. Exercise the real decoder and audio outputs
// without changing the device volume or depending on a speaker being present.
export async function checkSound(page) {
  await page.evaluate(() => {
    const audio = window.__wg.ctx.audio;
    audio.setMuted(false);
    audio.resume();
  });
  await page.waitForFunction(
    () => {
      const v = window.__dinos.voice;
      const lib = v.prepare(0);
      if (!lib) return false;
      for (const k of ['marsh', 'storm', 'rain']) lib.request(k);
      if (lib.failures.size) throw new Error('Could not load ' + [...lib.failures].join(', '));
      return Object.keys(lib.buffers).length === 7;
    },
    null,
    { timeout: 30000 },
  );
  return page.evaluate(async () => {
    const m = window.__dinos;
    const { audio, camera, THREE } = m.ctx;
    const v = m.voice,
      lib = v.library;
    const toggle = document.querySelector('.jt-mix-launch');
    const panel = document.getElementById('jt-mix');
    const original = { ...v.levels };
    toggle.click();
    const switchSteps = panel.querySelector('[data-channel="steps"]');
    switchSteps.click();
    if (panel.hidden || v.levels.steps || v.levels.calls !== original.calls || v.levels.habitat !== original.habitat)
      throw new Error('Channel mute is not independent');
    switchSteps.click();
    if (v.levels.steps !== original.steps) throw new Error('Channel did not restore its previous volume');
    // Sample the engine's actual ambience output. A separate slider
    // gain used to leave several seconds of audible wind after mute.
    const switchHabitat = panel.querySelector('[data-channel="habitat"]');
    switchHabitat.click();
    await new Promise((resolve) => setTimeout(resolve, 380));
    if (v.levels.habitat || audio.engine.beds.gain.value > 0.001) throw new Error('Weather still audible after mute');
    switchHabitat.click();
    if (v.levels.habitat !== original.habitat) throw new Error('Weather level not restored');
    toggle.click();
    if (!panel.hidden) throw new Error('Mixer did not close');
    const lengths = Object.values(lib.buffers).map((b) => b.duration);
    if (lengths.some((t) => t <= 5 || !Number.isFinite(t))) throw new Error('Short audio file');
    const overlaps = [];
    // The air and the moving leaves share a download but play different
    // sections. Check the actual Web Audio loop boundaries on this device.
    const { canopy, leaves } = m.ambience.loops;
    if (!canopy || !leaves || leaves.src.buffer !== canopy.src.buffer || canopy.src.loopEnd > leaves.src.loopStart)
      throw new Error('Missing independent forest layers');
    for (const { src } of [canopy, leaves]) {
      const b = src.buffer;
      const first = Math.round(src.loopStart * b.sampleRate);
      const end = Math.round(src.loopEnd * b.sampleRate);
      if (!src.loop || first <= 0 || end - first < 8 * b.sampleRate || end >= b.length)
        throw new Error('Invalid forest loop range');
      for (let i = 0; i < b.numberOfChannels; i++) {
        const a = b.getChannelData(i);
        overlaps.push(Math.abs(a[first] - a[end - 1]));
      }
    }
    for (const name of ['stream', 'marsh', 'rain']) {
      const b = lib.get(name);
      for (let i = 0; i < b.numberOfChannels; i++) {
        const a = b.getChannelData(i);
        overlaps.push(Math.abs(a[0] - a[a.length - 1]));
      }
    }
    const keep = v.out,
      log = [],
      reset = v.cool,
      steps = v.levels.steps,
      lightning = v.storm.next,
      habitat = v.levels.habitat,
      spray = v.storm.spray;
    try {
      v.cool = {};
      v.out = function (...args) {
        const [, when, level, pan, bus, dist, duration, source] = args;
        if (!source?.buffer || !(level > 0) || !Number.isFinite(when + level + pan + dist + duration))
          throw new Error('Unplayable recording');
        log.push({ level, pan, bus, duration, when });
        return keep.apply(this, args);
      };
      const point = (x, z) => new THREE.Vector3(x, 0, -z).applyMatrix4(camera.matrixWorld);
      const far = point(0, 16),
        near = point(0, 2);
      const following = m.guide.follow;
      for (let i = 0; i < 40; i++) v.play('step', far, 3, 'ground', following);
      if (log.length) throw new Error('Distant footsteps leaked through');
      v.levels.steps = 0;
      v.play('step', near, 2, 'ground', following);
      if (log.length) throw new Error('Footsteps set to Off');
      v.levels.steps = steps;
      for (let i = 0; i < 20; i++) v.play('step', near, 2, 'ground', following);
      if (log.length !== 1 || log[0].bus !== 'steps' || log[0].level > 0.09) throw new Error('Footstep gate');
      // A long neck can put the mouth on the opposite side from the feet.
      const head = new THREE.Object3D();
      head.position.copy(point(-0.5, 2));
      head.updateMatrixWorld(true);
      const d = { root: { position: point(0.5, 2) }, headBone: head, sp: { id: 'trex' } };
      v.play('roar', d.root.position, 3, 'ground', d);
      v.play('splash', point(0.5, 2));
      if (log.length !== 3 || !(log[1].pan < 0 && log[2].pan > 0) || log[1].duration < 1) throw new Error('Stereo routing');
      const e = lib.engine;
      const now = e.ac.currentTime;
      v.storm.next = 0;
      e.play('crack', { strength: 1 });
      if (log.length !== 3) throw new Error('Duplicate lightning crack');
      e.play('rumble', { strength: 1, delay: 0.18, pan: 0.32 });
      e.play('thunder', { strength: 0.5 });
      if (log.length !== 4 || log[3].bus !== 'habitat' || log[3].when < now + 0.17 || log[3].pan !== 0.32)
        throw new Error('Lightning timing or duplication');
      v.storm.spray = 0;
      v.levels.habitat = 0;
      e.play('squish', { volume: 0.66 });
      if (log.length !== 4) throw new Error('Muted rain');
      v.levels.habitat = habitat;
      for (let i = 0; i < 3; i++) e.play('squish', { volume: 0.66 });
      if (log.length !== 5 || log[4].bus !== 'habitat' || log[4].level > 0.11)
        throw new Error('Overlapping cloud sounds');
      const tracking = [...v.active.values()].find((t) => t?.subject === d);
      if (!tracking || tracking.pan?.value >= 0) throw new Error('Mouth did not anchor call');
      const tone = tracking.tone.value;
      head.position.copy(point(6, 16));
      head.updateMatrixWorld(true);
      await new Promise((resolve) => setTimeout(resolve, 470));
      if (tracking.pan?.value <= 0 || tracking.volume.value > 0.7 || tracking.tone.value >= tone)
        throw new Error('Moving call did not follow subject');
      const count = log.length;
      audio.setMuted(true);
      v.play('peep', near);
      if (log.length !== count || v.engine) throw new Error('Mute did not block calls');
    } finally {
      v.levels.steps = steps;
      v.storm.next = lightning;
      v.storm.spray = spray;
      v.levels.habitat = habitat;
      v.out = keep;
      v.cool = reset;
    }
    const seam = Math.max(...overlaps);
    if (!Number.isFinite(seam) || seam > 0.065) throw new Error('Loop seam ' + seam);
    return { seam, files: lengths.length };
  });
}

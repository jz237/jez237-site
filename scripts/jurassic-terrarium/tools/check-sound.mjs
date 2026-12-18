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
      lib.request('marsh');
      if (lib.failures.size) throw new Error('Could not load ' + [...lib.failures].join(', '));
      return Object.keys(lib.buffers).length === 5;
    },
    null,
    { timeout: 30000 },
  );
  return page.evaluate(async () => {
    const m = window.__dinos;
    const { audio, camera, THREE } = m.ctx;
    const v = m.voice,
      lib = v.library;
    const lengths = Object.values(lib.buffers).map((b) => b.duration);
    if (lengths.some((t) => t <= 5 || !Number.isFinite(t))) throw new Error('Short audio file');
    const overlaps = [];
    for (const name of ['canopy', 'stream', 'marsh']) {
      const b = lib.get(name);
      for (let i = 0; i < b.numberOfChannels; i++) {
        const a = b.getChannelData(i);
        overlaps.push(Math.abs(a[0] - a[a.length - 1]));
      }
    }
    const keep = v.out,
      log = [],
      reset = v.cool;
    try {
      v.cool = {};
      v.out = function (...args) {
        const [, when, level, pan, bus, dist, duration, source] = args;
        if (!source?.buffer || !(level > 0) || !Number.isFinite(when + level + pan + dist + duration))
          throw new Error('Unplayable recording');
        log.push({ level, pan, bus, duration });
        return keep.apply(this, args);
      };
      const point = (x, z) => new THREE.Vector3(x, 0, -z).applyMatrix4(camera.matrixWorld);
      const far = point(0, 16),
        near = point(0, 2);
      const following = m.guide.follow;
      for (let i = 0; i < 40; i++) v.play('step', far, 3, 'ground', following);
      if (log.length) throw new Error('Distant footsteps leaked through');
      for (let i = 0; i < 20; i++) v.play('step', near, 2, 'ground', following);
      if (log.length !== 1 || log[0].bus !== 'steps' || log[0].level > 0.09) throw new Error('Footstep gate');
      v.play('roar', point(-0.5, 2), 3);
      v.play('splash', point(0.5, 2));
      if (log.length !== 3 || !(log[1].pan < 0 && log[2].pan > 0) || log[1].duration < 1) throw new Error('Stereo routing');
      audio.setMuted(true);
      v.play('peep', near);
      if (log.length !== 3 || v.engine) throw new Error('Mute did not block calls');
    } finally {
      v.out = keep;
      v.cool = reset;
    }
    const seam = Math.max(...overlaps);
    if (!Number.isFinite(seam) || seam > 0.065) throw new Error('Loop seam ' + seam);
    return { seam, files: lengths.length };
  });
}

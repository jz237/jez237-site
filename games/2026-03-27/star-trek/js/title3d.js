// The title: the ship hangs over a sea of gold dust before a star that has all but gone out. Every few seconds it
// rings; the ring runs out over the sea, the star answers with a little warmth, and then it cools again.
import * as THREE from '../vendor/three-bellwether.min.js';
import { createFlakes, createShell, takeStage, leaveStage, aim, borrowShip, clamp01, lerp, smooth, inOut, approach } from './atlas3d.js';

const EVERY = 8, SPEED = 30, STAR_R = 19, SHIP = { x: -9, y: 20.5, z: 60 };          // seconds between tolls; sea speed; the great dying star

export function createTitle(stage) {
  const root = new THREE.Group(); root.name = 'title'; root.visible = false;
  const flakes = createFlakes({ time: stage.env.timeUniform }, { count: stage.quality === 'low' ? 140 : 620, size: .5, seed: 21 }); root.add(flakes.mesh);
  flakes.uniforms.box.value.set(95, 42, 95); flakes.uniforms.centre.value.set(0, 38, 10); flakes.uniforms.drift.value.set(1.1, -1.5, .5); flakes.uniforms.light.value = .8;
  const shell = createShell({ time: stage.env.timeUniform }); shell.setRadius(STAR_R * 1.0); shell.group.rotation.set(.3, 0, .16); root.add(shell.group);
  // Fire on her sea-side, moonless blue on the other, so the bronze reads against the dark.
  const warm = new THREE.PointLight('#ff9a4a', 0, 0, 1.1), cool = new THREE.DirectionalLight('#8fa8ff', 0); warm.position.set(4, 10, 34); cool.position.set(-60, 40, 90); stage.scene.add(warm, cool, cool.target);   // always present, dark when unused: a change in the number of lights would rebuild every lit material
  const key = stage.env.lights?.key, key0 = key?.intensity ?? 1; let ship = null, on = false, t = 0, next = 0, waves = [], id = 1, warmth = 0, dive = null; const pending = [];
  const ready = borrowShip(stage).then(s => { ship = s; if (on) board(); });
  const pos = new THREE.Vector3(), look = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
  function board() { ship.release(); root.add(ship.object3d); ship.object3d.visible = true; ship.scale(1.16); ship.hull(.9, .2); }
  const title = {
    ready, object3d: root, inUse: false, /** Called with 'toll' each time she rings (play a soft bell here) and 'answer' when the star warms. */ onCue: null,
    /** Put the scene on stage. The sky bakes over the next few frames, so keep rendering. */
    begin({ seed = 4, palette = 'indigo', starClass = 'ember' } = {}) {
      takeStage(title, () => title.end()); stage.post.fadeColor?.value.set('#04060f'); if (!on) { on = true; title.inUse = true; root.visible = true; if (ship) board(); }
      stage.env.setSystem({ seed, palette, starClass, star: { r: STAR_R * .93, need: 10, kindle: 1 }, planets: [], look: { seed, density: 1, silence: .12 } });
      stage.env.show({ arena: 1, star: 1, planets: 0, sky: 1, rings: .5, figures: 1, gloom: .12 }, true); stage.env.setShip(SHIP.x, SHIP.z, .35); stage.env.setVoids([]);
      stage.post.fade.value = 1; stage.post.paper.value = 0; stage.rig.manual = true; t = 0; next = 1.6; waves = []; pending.length = 0; warmth = 0; dive = null; stage.setWaves([], 0);
    },
    /** Ring now (the player pressed something). */
    toll(power = 1) { ship?.strike(power); waves.push({ id: id++, team: 'bell', x: SHIP.x, z: SHIP.z, tick0: t * 60, speed: SPEED, maxR: 98, power: 2, gen: 0, src: 'toll' }); if (waves.length > 5) waves.shift(); pending.push(t + (SHIP.z - STAR_R) / SPEED); next = t + EVERY; try { title.onCue?.('toll'); } catch (e) { console.warn(e); } },
    /** Sail into the star: about 1.6 s, ending in the dark. Then call end(). */
    depart() { if (!on) return Promise.resolve(); title.toll(1.4); return new Promise(done => { dive = { t: 0, done }; }); },
    skip() { if (dive) dive.t = 9; },
    update(dt) {
      if (!on) return; dt = Math.min(dt, .1); t += dt;
      if (t > next && !dive) title.toll(1);
      waves = waves.filter(w => (t * 60 - w.tick0) / 60 * SPEED < 100); stage.setWaves(waves, t * 60);
      while (pending.length && pending[0] < t) { pending.shift(); warmth = Math.min(1, warmth + .75); stage.env.star.beat(1); try { title.onCue?.('answer'); } catch (e) { console.warn(e); } }
      warmth *= Math.exp(-dt * .34); const breath = .5 + .5 * Math.sin(t * .5); stage.env.setStar({ kindle: 1.2 + breath * .5 + warmth * 6.5, need: 10 });
      shell.uniforms.heat.value = .2 + breath * .07 + warmth * .62; shell.uniforms.lift.value = warmth * .55; shell.group.rotation.y = t * .012; shell.update();
      warm.intensity = 12 + warmth * 110; cool.intensity = .3; if (key) key.intensity = 2.3;
      if (!dive) stage.post.fade.value = 1 - smooth(.1, 1.7, t);
      const W = stage.width / Math.max(1, stage.height), tall = W < .85, d = dive ? inOut(clamp01((dive.t += dt) / 1.7)) : 0, sway = stage.reducedMotion ? 0 : 1, in0 = 1 - inOut(clamp01(t / 5.5));
      // Low over the sea: the star stands on the horizon to one side, the ship before it, room for words on the other.
      const wide = clamp01((W - .85) / .9);
      a.set(SHIP.x + (tall ? 3 : lerp(7, -1, wide)) + Math.sin(t * .05) * 4 * sway, tall ? 17 : 12.5 + Math.sin(t * .09) * 1.4 * sway, SHIP.z + (tall ? 62 : 44) + in0 * 26); b.set(tall ? -13 : lerp(-6, -24, wide), tall ? 11 : 19.5, 0);
      pos.copy(a).lerp(v0.set(SHIP.x + 1, 17, 40), d); look.copy(b).lerp(v0.set(0, 6, 0), d); aim(stage, pos, look, { t, breathe: .35, fov: tall ? 56 : lerp(50, 42, wide) - d * 8 });
      if (ship) { const S = ship.model.state; if (S.ring < .42) S.ring = .42 + breath * .1; /* the bell never quite stops glowing */ const bob = Math.sin(t * .6) * .5, sail = d * 34; ship.motion(sway * 2 + sail, -sail, 0); ship.place(SHIP.x - sail * .1, SHIP.y - 2.5 + bob - d * 6, SHIP.z - sail, -.42 - d * 1.0 + Math.sin(t * .11) * .1 * sway); ship.update(dt); }
      if (dive) { stage.post.fade.value = smooth(.55, 1, d); if (dive.t >= 1.75) { const q = dive; dive = null; stage.post.fade.value = 1; t = Math.max(t, 5); q.done(); title.end(); } }
    },
    end() { if (!on) return; on = false; title.inUse = false; leaveStage(title); root.visible = false; if (key) key.intensity = key0; warm.intensity = cool.intensity = 0; if (ship && ship.object3d.parent === root) ship.release(); stage.setWaves([], 0); stage.post.fade.value = 0; stage.camera.fov = 36; stage.camera.updateProjectionMatrix(); stage.rig.manual = false; stage.env.setStar({ r: 9, kindle: 0, instant: true }); stage.env.show({ arena: 1, star: 1, planets: 1, sky: 1, rings: 1, figures: 1, gloom: 0 }, true); },
    dispose() { title.end(); stage.scene.remove(root, warm, cool, cool.target); flakes.dispose(); shell.dispose(); },
  };
  const v0 = new THREE.Vector3();
  stage.scene.add(root);
  return title;
}

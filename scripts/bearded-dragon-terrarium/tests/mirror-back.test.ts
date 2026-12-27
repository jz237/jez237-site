import test from 'node:test';
import assert from 'node:assert/strict';
import {stage} from './stage-fixture';

const ahead = (at: any, p: any) => (p.x - at.x) * Math.sin(at.yaw) + (p.z - at.z) * Math.cos(at.yaw);

test('stood with its back to the dragon in the middle of a display, the mirror is no rival until it has walked round to the glass', {timeout: 90000}, async () => {
  let turned = 0;
  for (const seed of [50, 51, 52, 53, 54, 55]) {
    const s = stage(seed, [.05, .29, -.3], .5), {stand} = s.mirror, threat = () => {if (s.b.rival) s.b.rival.answer = 'threat';}; s.pick('mirror');
    assert.ok(await s.run(80, () => {threat(); return s.b.rival?.phase === 'bob';}), 'it bobs'); await s.run(.6);
    // Every place where it would then be behind the board: the first one that is free.
    const I = s.rig.inputs, {surface, nav, rig} = s; let at: any = null;
    for (const far of [.13, .16, .20, .24]) for (let k = 0; k < 24 && !at; k++) {
      const yaw = k * Math.PI / 12, x = I.x + Math.sin(yaw) * far, z = I.z + Math.cos(yaw) * far, c = Math.cos(yaw), n = Math.sin(yaw);
      if (x < -.4 || x > .36 || z < .05 || z > .42) continue;
      const t: any = {x, z, yaw, y: surface.heightAt(x, z), width: .24}; t.bottom = t.y + .006; t.top = t.bottom + .18;
      if ([rig.snout, ...rig.spinePoints(), ...rig.pawPlaces].some((p: any) => (stand as any).gap(t, p.x, p.z) < .05)) continue;
      if (Array.from({length: 11}, (_, i) => rig.tailPoint(i)).some((p: any) => (stand as any).gap(t, p.x, p.z) < .02)) continue;
      if (![[.17, 0], [.20, .1], [.20, -.1]].every(([o, q]) => nav.reachable(x + n * o + c * q, z + c * o - n * q))) continue;
      if (stand.put(t)) at = t;
    }
    if (!at) continue;
    turned++; assert.ok(ahead(at, rig.snout) < 0, 'it is behind the board'); let t = 0;
    const came = await s.run(45, () => {
      t += 1 / 60; threat();
      if (ahead(at, rig.snout) < 0 && ahead(at, I) < 0) {
        if (t > .1) assert.ok(!/own image|glass|Showing its side/.test(s.b.status), `${seed}, ${t.toFixed(1)} s: ${s.b.status}`);
        if (t > 1.8) assert.ok(I.display < .1, `${seed}, ${t.toFixed(1)} s: its beard is still out ${I.display}`);
        if (t > 2.5) assert.ok(I.beardDark < .15, `${seed}, ${t.toFixed(1)} s: its beard is still black ${I.beardDark}`);
      }
      return s.b.rival?.phase === 'bob';
    });
    assert.ok(came, `${seed}: it walks round and answers its image there (${s.b.status})`); assert.ok(ahead(at, rig.snout) > .012 && s.b.rival.sees(s.b) === 'itself', 'before the glass'); s.sound('' + seed);
  }
  assert.ok(turned >= 3, `${turned} times it stood behind the board`);
});

test('where the visitor taps the mirror turns its face to them, if it can stand there so', {timeout: 30000}, async () => {
  let back = 0, n = 0;
  for (const x of [-.4, -.25, -.1, .05, .2, .35]) for (const z of [.08, .16, .24]) for (const side of [-.5, 0, .5]) {
    const s = n % 9 ? null : stage(60, [.05, .44, 0], .5); if (s) kept = s; n++;
    const cam = {x: side, z: 1.3}, at = kept!.mirror.stand.choose({x, z}, cam); if (at && ahead(at, cam) < 0) back++;
  }
  assert.ok(back <= n * .08, `${back} of ${n} show their back`);
});

test('tapped near the front glass, it stands only where the dragon has room before it, and is answered', {timeout: 90000}, async () => {
  for (const [at, cam, tap] of [[[.35, .40, 5.45], [-.834, 1.239], [.112, .407]], [[.10, .43, 5.28], [-.76, 1.21], [-.067, .452]], [[-.10, .40, 1.94], [.718, .707], [.223, .478]]] as [[number, number, number], number[], number[]][]) for (const seed of [1, 2]) {
    const s = stage(seed, at, .5); s.app.camera.position.set(cam[0], .35, cam[1]); s.pick('mirror'); await s.run(.1); s.mirror.bring({x: tap[0], y: 0, z: tap[1]});
    assert.ok(await s.run(45, () => s.b.rival?.phase === 'bob' || s.rig.digging?.kind === 'wave'), `${tap}, ${seed}: it answers (${s.b.status})`); assert.equal(s.b.rival.sees(s.b), 'itself'); s.sound('front');
  }
});
let kept: ReturnType<typeof stage> | null = null;

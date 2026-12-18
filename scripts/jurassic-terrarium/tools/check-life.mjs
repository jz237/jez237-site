// Test the generated demo locally with a fresh, non-persistent Playwright profile.
// node tools/check-life.mjs [--phone] [--channel chrome]
import { chromium } from 'playwright';
import { checkSound } from './check-sound.mjs';
import { checkHatch } from './check-hatch.mjs';
import { checkRoutes, checkPassing, checkYield } from './check-routes.mjs';
import { checkLeaves } from './check-leaves.mjs';
import { checkMeals } from './check-meal.mjs';
import { checkPortrait } from './check-portrait.mjs';
import { checkFlightFrame } from './check-flight-frame.mjs';
import { checkVisits } from './check-visits.mjs';
import { existsSync } from 'node:fs';
import { extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const channel = process.argv.indexOf('--channel');
const phone = process.argv.includes('--phone');
const root = fileURLToPath(new URL('../../../demos/jurassic-terrarium/', import.meta.url));
const browser = await chromium.launch({
  channel: channel > -1 ? process.argv[channel + 1] : undefined,
  headless: true,
  args:
    process.platform === 'win32' ? ['--enable-gpu', '--use-angle=d3d11'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const page = await browser.newPage({
  viewport: phone ? { width: 390, height: 844 } : { width: 1400, height: 820 },
  isMobile: phone,
  hasTouch: phone,
});
const errors = [];
const origin = 'http://terrarium.local';
const types = {
  '.html': 'text/html',
  '.mp3': 'audio/mpeg',
  '.js': 'text/javascript',
  '.glb': 'model/gltf-binary',
  '.skin': 'application/octet-stream',
  '.json': 'application/json',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text().slice(0, 350));
});
await page.route('**/*', (route) => {
  const url = new URL(route.request().url());
  if (url.origin !== origin) return route.abort();
  const file = join(root, decodeURIComponent(url.pathname) === '/' ? 'index.html' : decodeURIComponent(url.pathname));
  if (!file.startsWith(root.endsWith(sep) ? root : root + sep) || !existsSync(file)) return route.fulfill({ status: 404 });
  return route.fulfill({ path: file, contentType: types[extname(file)] || 'application/octet-stream' });
});
const ready = () =>
  page.waitForFunction(() => window.__dinos?.loadDone && document.body.classList.contains('ready'), null, { timeout: 100000 });
const jump = (delta, steps = 8) =>
  page.evaluate(
    ([delta, steps]) => {
      const m = window.__dinos;
      m.nest.t = m.nest.hatchAt + delta;
      for (let i = 0; i < steps; i++) m.update(1 / 30);
      m.guide.refresh();
    },
    [delta, steps],
  );
const status = () =>
  page.evaluate(() => {
    const m = window.__dinos;
    return {
      parent: m.mother.displayName,
      gen: m.family.generation,
      count: m.dinos.length,
      young: m.family.young.map((d) => [d.displayName, d.parent.displayName, d.k, d.youngAge]),
      selected: m.guide.follow?.identity,
      err: window.__wg.errors,
    };
  });
try {
  await page.addInitScript(() => {
    window.openingStages = [];
    new MutationObserver(() => {
      const status = document.querySelector('#veil [role=status]');
      if (status && status.textContent !== window.openingStages.at(-1)) window.openingStages.push(status.textContent);
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto(origin + '/?quality=low&view=valley&paused');
  await ready();
  assert.equal((await status()).count, 9);
  const ranges = await page.evaluate(() => {
    const m = window.__dinos;
    const ground = m.walkers.filter((d) => !d.parent && d.root.visible).map((d) => d.pos.x);
    const sky = m.dinos.filter((d) => d.sp.flyer).map((d) => d.pos.x);
    const width = 2 * m.ctx.box.halfW;
    return {
      left: Math.min(...ground) / width,
      right: Math.max(...ground) / width,
      zones: new Set(ground.map((x) => Math.floor((x / width + 0.5) * 6))).size,
      flight: (Math.max(...sky) - Math.min(...sky)) / width,
    };
  });
  assert.ok(ranges.left < -0.32 && ranges.right > 0.32 && ranges.zones >= 4, 'Both meadows should be in use on arrival');
  assert.ok(ranges.flight > 0.27, 'The two flyers should launch over separate slopes');
  const arrival = await page.evaluate(() => {
    const screen = document.querySelector('#veil');
    return {
      stages: window.openingStages,
      hidden: screen.inert && screen.getAttribute('aria-hidden') === 'true',
      interactive: !document.querySelector('#ui').inert,
      complete: screen.style.getPropertyValue('--jt-step') === '1',
    };
  });
  assert.deepEqual(arrival, {
    stages: ['Shaping the valley…', 'Growing the forest…', 'Gathering the herd…', 'Lighting the valley…'],
    hidden: true,
    interactive: true,
    complete: true,
  });
  console.log('Opening milestones and input handoff passed.');
  const surfaces = () =>
    page.evaluate(() => {
      const { ctx, flora } = window.__dinos;
      const pixels = ctx.modules.clouds.shared.uNoise.value.image.data;
      let hash = 2166136261;
      for (const value of pixels) hash = Math.imul(hash ^ value, 16777619);
      const ground = ctx.uniforms.uJtTurf.value.image.data;
      let dirt = 2166136261;
      for (const value of ground) dirt = Math.imul(dirt ^ value, 16777619);
      const sheet = flora.atlas.image;
      const marks = performance
        .getEntriesByType('mark')
        .filter((e) => e.name.endsWith('-worker'))
        .map((e) => e.name);
      return { hash, dirt, bytes: ground.length, size: sheet.width, cloud: pixels.length, marks };
    });
  const baked = await surfaces();
  assert.ok(baked.marks.includes('jt-terrain-worker') && baked.marks.includes('jt-cloud-worker'), JSON.stringify(baked));
  assert.ok(baked.marks.includes('jt-soil-worker'));
  assert.equal(baked.bytes, 512 * 512 * 4);
  assert.equal(baked.size, 1024);
  assert.equal(baked.cloud, 48 ** 3 * 4);
  const opening = await page.evaluate(() => {
    const m = window.__dinos,
      c = m.ctx,
      v = new c.THREE.Vector3();
    const giant = m.walkers.find((d) => d.sp.tooBig);
    const feet = giant.feet.legs.map((leg) => {
      const p = leg.contact.getWorldPosition(v);
      const error = Math.abs(p.y - leg.neutral.y - m.footing.height(p.x, p.z));
      const water = m.waterSurface(p.x, p.z);
      const mesh = giant.skinMesh, { aBind, skinIndex } = mesh.geometry.attributes;
      const ankle = mesh.skeleton.bones.indexOf(leg.c);
      const toe = mesh.skeleton.bones.indexOf(leg.contact);
      let gap = Infinity;
      for (let i = 0; i < aBind.count; i++) {
        const bone = skinIndex.getX(i);
        if ((bone !== toe && bone !== ankle) || aBind.getY(i) * giant.model.scale.x > 0.045) continue;
        m.weather.vert(giant, i, v);
        gap = Math.min(gap, v.y - m.footing.height(v.x, v.z));
      }
      return { error, planted: leg.down && leg.lockW === 1, water, gap };
    });
    const rim = c.scene.getObjectByName('valley-verge');
    const p = rim.geometry.attributes.position;
    const g = c.modules.terrain.grid;
    let seam = 0;
    for (let i = 0; i < g.nx; i++) {
      const j = (g.nz + i) * 5,
        k = g.pos.length - 3 * (1 + i);
      seam = Math.max(seam, Math.abs(p.getX(j) - g.pos[k]), Math.abs(p.getY(j) - g.pos[k + 1]), Math.abs(p.getZ(j) - g.pos[k + 2]));
    }
    // Cast independent rays against the actual indexed mesh. A height from
    // the simulation's terrain field can mask a gap at a triangle diagonal.
    const ray = new c.THREE.Raycaster();
    ray.ray.direction.set(0, -1, 0);
    let rooted = 0;
    for(const kind of ['grass','flowers','reeds','cattails']) {
      const geom = c.modules.vegetation[kind].geometry, roots = geom.attributes.aRoot;
      const count = Math.min(roots.count,geom.instanceCount);
      for (let i = 0; i < 4; i++) {
        v.fromBufferAttribute(roots,Math.floor(count*(i+.5)/4));
        ray.ray.origin.set(v.x, 8, v.z);
        const hit=ray.intersectObject(c.modules.terrain.mesh, false)[0];
        if(hit && hit.point.y > v.y && hit.point.y - v.y < .006) rooted++;
      }
    }
    const prints = m.contact.prints.im.material.uniforms, shade = m.contact.blob.im.material.uniforms;
    const aligned = prints.uMeshY.value === shade.uMeshY.value && prints.uMeshY.value.image.width === g.nx;
    return { feet, seam, rooted, aligned, head: giant.headBone.getWorldPosition(v).project(c.camera).toArray() };
  });
  assert.equal(opening.seam, 0);
  assert.equal(opening.rooted, 16);
  assert.ok(opening.aligned);
  assert.equal(opening.feet.length, 4);
  assert.ok(
    opening.feet.every((f) => f.planted && f.error < 0.022 && f.water == null && Math.abs(f.gap) < 0.012),
    JSON.stringify(opening.feet),
  );
  assert.ok(
    opening.head.every((n) => Math.abs(n) < 1),
    JSON.stringify(opening.head),
  );
  console.log('Initial framing, planted forefeet and continuous bank passed.');
  const stable = await page.evaluate(() => {
    const m = window.__dinos;
    if (m.dinos.some((d) => d.skinU.uColour.value.w !== 0 || d.skinU.uLegFlex.value.w !== 0)) return false;
    const pose = () =>
      m.dinos.flatMap((d) => [d.root, ...d.skinMesh.skeleton.bones].flatMap((b) => [...b.position, ...b.quaternion, ...b.scale]));
    m.update(1 / 30);
    const solved = pose();
    for (let i = 0; i < 6; i++) m.update(0);
    const still = pose();
    if (solved.some((n, i) => !Number.isFinite(n) || n !== still[i])) return false;
    m.update(1 / 30);
    const resumed = pose();
    return resumed.every(Number.isFinite) && resumed.some((n, i) => n !== still[i]);
  });
  assert.equal(stable, true, 'clean first frame, pause and resume for every adult');
  await page.waitForFunction(() => {
    const b = window.__dinos.backdrop;
    return [b.nearMat, b.farMat].every((mat) => mat.map.image?.width === 2048);
  });
  await page.evaluate(() => {
    const m = window.__dinos;
    m.guide.view('case');
    m.guide.camera.update(0);
    m.ctx.cameraRig.update(0);
  });
  await page.waitForFunction(() => {
    const m = window.__dinos;
    // Willow can still exceed the near-detail threshold in a wide case view.
    return m.distant >= m.dinos.length - 1 && m.dinos.every((d) => d.lowDetail || d.sp.tooBig);
  });
  // Simulate several frames with no intervening draw. The close-up target,
  // warm breath and dropped food all need the current position of the muzzle.
  await page.evaluate(() => {
    const m = window.__dinos;
    m.guide.select(m.dinos.find((d) => d.sp.flyer));
  });
  await page.getByRole('button', { name: 'Close-up' }).click();
  await page.waitForFunction(() => window.__dinos.guide.follow?.lowDetail === false);
  console.log('Lightweight backgrounds, distant herd and return to full detail passed.');
  const landmarks = await page.evaluate(() => {
    const m = window.__dinos,
      r = m.ctx.cameraRig,
      g = m.guide,
      camera = m.ctx.camera;
    let maxError = 0,
      maxOffset = 0;
    r.update(0);
    for (let i = 0; i < 150; i++) {
      m.update(1 / 30);
      r.update(1 / 30);
      camera.updateMatrixWorld();
      const p = g.follow.headBone.getWorldPosition(g.follow.pos.clone()).project(camera);
      maxOffset = Math.max(maxOffset, Math.abs(p.x), Math.abs(p.y));
      if (i % 30 !== 29) continue;
      for (const d of m.dinos) {
        const mesh = d.skinMesh,
          index = mesh.geometry.userData.jtSkin.snoutIdx;
        const before = m.weather.vert(d, index, d.pos.clone());
        d.root.updateMatrixWorld(true);
        const after = mesh.getVertexPosition(index, d.pos.clone()).applyMatrix4(mesh.matrixWorld);
        maxError = Math.max(maxError, before.distanceTo(after));
      }
    }
    return { maxError, maxOffset };
  });
  assert.ok(landmarks.maxError < 0.0001, 'snout must agree with the rendered skeleton ' + JSON.stringify(landmarks));
  assert.ok(landmarks.maxOffset < 0.95, 'flying subject left the frame ' + JSON.stringify(landmarks));
  const packed = await page.evaluate(async () => {
    const m = window.__dinos,
      c = m.ctx,
      r = c.cameraRig;
    r.shake(0.18);
    r.update(0);
    const p = c.camera.position.clone();
    r.update(0);
    const stable = c.camera.position.distanceToSquared(p) === 0 && !r.shakeAmount;
    for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
    let drawn = 0,
      all = 0,
      broken = 0;
    for (const b of m.drawBatches) {
      if (b.active || b.streams.some((s) => s.owner[s.key] !== s.src)) broken++;
      if (!b.mesh.visible || !b.available) continue;
      drawn += b.front;
      all += b.available;
      if (b.mesh.count !== b.available || b.front > b.available) broken++;
      const unique = new Set();
      for (let i = 0; i < b.front; i++) {
        const n = b.order[i];
        if (n >= b.available || unique.has(n)) broken++;
        unique.add(n);
        for (const s of b.streams) {
          const k = s.src.itemSize;
          for (let j = 0; j < k; j++) if (s.src.array[n * k + j] !== s.packed.array[i * k + j]) broken++;
        }
      }
    }
    return { stable, drawn, all, broken };
  });
  assert.ok(packed.stable && packed.all > 400 && packed.drawn < packed.all && !packed.broken, JSON.stringify(packed));
  console.log('Still camera and visible plant positions, colours and bending passed.', packed);
  await page.getByRole('button', { name: 'Full body' }).click();
  await page.getByRole('button', { name: 'Stop following' }).click();
  await jump(-6);
  if (phone) {
    // The delayed weather coach used to cover both sighting buttons on a first visit.
    await page.locator('.wg-coach').waitFor({state:'attached'});
    for (const selector of ['.jt-jump', '.jt-sighting [data-a=dismiss]']) {
      assert.ok(await page.locator(selector).evaluate(el=>{
        const box=el.getBoundingClientRect();
        return el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
      }), 'Cannot tap '+selector);
    }
  }
  await page.locator('.jt-jump').click();
  assert.equal((await status()).selected, 'nest');
  await page.getByRole('button', { name: 'Close-up' }).click();
  const hatch = await page.evaluate(checkHatch);
  assert.ok(hatch.close && hatch.shoots === 0 && hatch.pieces === 9 && !hatch.floating, JSON.stringify(hatch));
  assert.ok(hatch.samples > 120 && hatch.clipped === 0 && hatch.raised > 50, JSON.stringify(hatch));
  assert.ok(
    hatch.stages.every((s) => Object.values(s).every(Boolean)),
    JSON.stringify(hatch),
  );
  await page.getByRole('button', { name: 'Whole nest' }).click();
  console.log('Nest floor, open sight line, first steps and shell contact passed.', hatch.samples);
  await jump(12);
  await page.locator('[data-a=details]').click();
  await page.locator('[data-a=young]').click();
  assert.equal((await status()).selected, 'triceratops-2-0');
  // A paused simulation must still clear foreground foliage when changing subjects.
  await page.waitForFunction(() => window.__dinos.flora.viewClear.value.w >= 0.23);
  await jump(135);
  // A returning juvenile uses the same pigment, profile, growing horns
  // and frill. A migrated animal must vanish from the live sighting links.
  const portrait = () =>
    page.evaluate(() => {
      const m = window.__dinos;
      return m.dinos
        .filter((d) => d.generation === 2)
        .map((d) => ({
          name: d.displayName,
          mark: d.skinU.uMark.value.toArray(),
          pace: d.mind.pace,
          trait: d.mind.trait,
          shape: d.skinMesh.morphTargetInfluences[0],
          respiration: d.feet.rate,
        }));
    });
  const saved = await status();
  const features = await portrait();
  assert.equal(new Set(features.map((d) => d.mark.join(','))).size, 3);
  assert.equal(new Set(features.map((d) => d.pace)).size, 3);
  assert.ok(features.every((d) => d.shape > 0.1 && d.shape < 1));
  assert.equal(saved.count, 12);
  assert.equal(saved.young[0][0], 'Pip');
  await page.evaluate(() => window.__dinos.family.save());
  await page.reload();
  await ready();
  assert.deepEqual((await status()).young, saved.young);
  assert.deepEqual(await portrait(), features);
  const tab = page.locator('[data-tab=guide]');
  if (await tab.getAttribute('aria-expanded') !== 'true') await tab.click();
  const picker = page.locator('[data-more=triceratops]');
  await picker.click();
  assert.equal(await page.locator('#jt-roster-triceratops [data-individual]').count(), 6);
  await picker.focus();
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.individual), 'triceratops-1-0');
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.more), 'triceratops');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  assert.equal((await status()).selected, 'triceratops-1-0');
  assert.equal(await page.evaluate(() => document.activeElement.dataset.a), 'details');
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => {
    const m = window.__dinos;
    const v = m.guide.camera.landmarksOf(m.guide.follow).head.clone().project(m.ctx.camera);
    return document.elementFromPoint((1 + v.x) * innerWidth / 2, (1 - v.y) * innerHeight / 2) === m.ctx.renderer.domElement;
  });
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Close-up' }).click();
  await page.evaluate(() => {
    const m = window.__dinos;
    m.guide.signal('visitor', 'Hazel is nearby', m.mother, 3);
    m.guide.view('saver');
  });
  assert.equal((await status()).selected, undefined);
  await page.keyboard.press('Escape');
  assert.equal((await status()).selected, 'triceratops-1-0');
  assert.ok(await page.evaluate(() => window.__dinos.guide.camera.portrait));
  await page.evaluate(() => {
    const m = window.__dinos;
    m.guide.view('saver');
    // The director itself can pick this adult. Even if the camera stays
    // paused while time advances, an automatic shot cannot stall migration.
    m.interact.docu.cutTo({ d: m.mother, kind:'portrait', shots:['track'], caption: m.mother.sp.common, score: 1 });
  });
  await jump(456);
  const stats = await page.evaluate(() => {
    const m = window.__dinos;
    const last = new Map();
    const herdRanges = () => m.family.adults.map((d) => [d.mind.home.x, d.mind.home.z]);
    const start = herdRanges();
    let maxTurn = 0,
      minHeight = Infinity,
      peak = 0;
    for (let i = 0; i < 960; i++) {
      m.update(1 / 30);
      const film = m.interact.docu;
      if (m.family.departing > 1 && (film.story?.d?.leaving || film.story?.partner?.leaving)) throw Error('filming retiring herd');
      peak = Math.max(peak, m.dinos.length);
      for (const d of m.dinos) {
        const v = d.pos;
        if (!Number.isFinite(v.x + v.y + v.z + d.heading)) throw Error('invalid pose');
        if (d.sp.flyer) minHeight = Math.min(minHeight, v.y - m.ctx.terrain.height(v.x, v.z));
        const dh = d.heading - (last.get(d) ?? d.heading);
        maxTurn = Math.max(maxTurn, 30 * Math.abs(Math.atan2(Math.sin(dh), Math.cos(dh))));
        last.set(d, d.heading);
      }
    }
    m.family.save();
    return { maxTurn, minHeight, peak, separateRanges: JSON.stringify(start) === JSON.stringify(herdRanges()) };
  });
  assert.ok(stats.separateRanges, 'Siblings should inherit distinct ranges after leaving the nest');
  assert.ok(stats.maxTurn <= 3.11);
  assert.ok(stats.minHeight > -0.04);
  assert.equal(stats.peak, 12);
  assert.equal((await status()).gen, 2);
  await page.keyboard.press('Escape');
  assert.equal((await status()).selected, undefined);
  assert.equal(await page.evaluate(() => window.__dinos.guide.camera.mode), 'valley');
  console.log('Named herd selection, visible head, film return and migration during screensaver passed.');
  const adults = await portrait();
  assert.ok(adults.every((d, i) => d.shape === 0 && d.respiration < features[i].respiration));
  assert.ok(
    await page.evaluate(() => {
      const m = window.__dinos,
        j = m.guide.journal;
      return j.recent.every((e) => e.target === j.subject || m.dinos.includes(e.target));
    }),
  );
  await page.reload();
  await ready();
  assert.equal((await status()).parent, 'Pip');
  const returned = await portrait();
  for (const [i, d] of returned.entries()) assert.ok(Math.abs(adults[i].respiration - d.respiration) < 1e-5);
  const identity = ({ name, mark, pace, trait }) => [name, mark, pace, trait];
  assert.deepEqual(returned.map(identity), features.map(identity));
  console.log('Individual markings, growth and returning adults passed.');
  await jump(12);
  const next = await status();
  assert.equal(next.young[0][0], 'Juniper');
  assert.equal(next.count, 12);
  assert.deepEqual(next.err, []);
  const behavior = await page.evaluate(() => {
    const m = window.__dinos,
      e = m.ecology,
      r = m.predator,
      guardian = m.mother;
    const step = (n) => {
      for (let i = 0; i < n * 25; i++) m.update(0.04);
    };
    // Present a small scrap under the nose. A normal meat offering summons the
    // hunter automatically, but a dropped scrap must be discovered.
    for (const d of m.walkers) {
      d.rest();
      d.timer = 60;
    }
    r.heading = r.prevHeading = -1;
    r.full = 0.14;
    const at = r.pos.clone();
    at.x += Math.sin(r.heading) * r.length * 0.48;
    at.z += Math.cos(r.heading) * r.length * 0.48;
    at.y = m.ctx.terrain.height(at.x, at.z) + 0.02;
    const food = m.feeding.add('meat', at, { source: m.dinos.find((d) => d.sp.flyer), remains: true });
    const scavenged = e.scavenge(r);
    step(12);
    const full = r.full;
    const grazer = m.walkers.find((d) => d.sp.id === 'stegosaurus');
    const patch = e.plants.find(
      (p) =>
        p.kind === 'fern' &&
        p.H > 0.07 &&
        p.y > 0.05 &&
        m.ctx.terrain.lakeMask(p.x, p.z) < 0.15 &&
        !p.growth &&
        grazer.layer.walkable(p.x, p.z) &&
        Math.hypot(p.x - r.pos.x, p.z - r.pos.z) > 3,
    );
    grazer._forage = patch;
    grazer.full = 0.13;
    grazer.oneShot('graze');
    grazer.current.time = grazer.current.getClip().duration * 0.46;
    // Place the muzzle over the patch independently of the random spawn pose.
    const v = grazer.headBone.getWorldPosition(at.clone());
    const reach = grazer.length * grazer.grow * 0.108;
    grazer.root.position.x += patch.x - v.x - Math.sin(grazer.heading) * reach;
    grazer.root.position.z += patch.z - v.z - Math.cos(grazer.heading) * reach;
    e.harvest(grazer);
    const cropped = patch.growth;
    if (!cropped) throw new Error('The grazer did not crop the selected plant');
    e.regrow(3, { spring: 1 });
    const grew = patch.growth > cropped && cropped < 1;
    e.regrow(400, { spring: 1 });
    const recovered = patch.growth === 1;
    for (const d of m.walkers) {
      d.rest();
      d.soc = null;
      d.perf = null;
      d.timer = 66;
    }
    guardian.pos.set(-1, 0, 0.66);
    for (const d of m.family.young) {
      d.pos.set(-1.38, 0, 0.95);
      d._emerging = 0;
    }
    r.pos.set(-0.04, 0, 0.6);
    r.full = 0.1;
    r.huntCool = 0;
    r.mind.repelled = 0;
    r.prey = grazer;
    r.state = 'hunt';
    r.huntT = 16;
    e.beginHunt(r, grazer);
    e.observe();
    return {
      scavenged,
      bites: food.bites,
      full,
      grew,
      recovered,
      defence: m.duel?.def?.sp.id,
      protected: m.family.young.filter((d) => d._coverUntil > e.t).length,
    };
  });
  assert.ok(behavior.scavenged && behavior.bites > 0 && behavior.full > 0.2, JSON.stringify(behavior));
  assert.ok(behavior.grew && behavior.recovered, JSON.stringify(behavior));
  assert.equal(behavior.defence, 'triceratops');
  assert.equal(behavior.protected, 3);
  console.log('Grazing, regrowth, scavenging and herd defence passed.', behavior);
  // Exercise both the authored clips and the procedural T. rex bow. Test at
  // several spots because a tree, ledge or another walker can occupy a bank.
  const drinking = await page.evaluate(() => {
    const m = window.__dinos;
    const result = {};
    const v = new m.ctx.THREE.Vector3(),
      h = v.clone();
    for (const code of ['trex', 'triceratops', 'stegosaurus', 'brachiosaurus']) {
      const d = m.walkers.find((o) => o.sp.id === code && !o.parent);
      m.shore(d);
      const sites = [...m._banks].find(([key]) => key.startsWith(code + '-'))[1];
      let best = 0;
      for (const s of sites
        .slice()
        .sort((a, b) => a.score - b.score)
        .slice(0, 12)) {
        d.pos.set(s.x, 0, s.z);
        d.heading = d.prevHeading = s.face;
        d._sip = d._sipAdjust = d.bankLift = d.bankTurn = d.speed = d.yawRate = 0;
        d._floor = d._face = d.perf = d.soc = d._tear = d.prey = d._look = null;
        d.timer = 5.2;
        d.state = code === 'trex' || code === 'brachiosaurus' ? 'drinking' : 'oneshot';
        d.restorePose();
        d.current?.stop();
        d.current = null;
        d.play(code === 'trex' ? 'idle' : 'drink', 0);
        const frames = Math.round((code === 'trex' ? 5.2 : d.current.getClip().duration) * 24);
        let wet = 0;
        for (let i = 0; i < frames * 0.7; i++) {
          d.timer -= 1 / 24;
          d.finish(1 / 24);
          const tip = m.weather.vert(d, d.skinMesh.geometry.userData.jtSkin.snoutIdx, v);
          const sy = m.waterSurface(v.x, v.z);
          d.headBone.getWorldPosition(h);
          const forward = (tip.x - h.x) * Math.sin(d.heading) + (tip.z - h.z) * Math.cos(d.heading);
          if (i > frames * 0.31 && d._atWater && sy != null && Math.abs(tip.y - sy) < 0.024 && forward > 0) wet++;
        }
        best = Math.max(best, wet);
        if (best >= 10) break;
      }
      result[code] = best;
    }
    return result;
  });
  for (const [code, n] of Object.entries(drinking)) assert.ok(n >= 10, code + ' muzzle missed the water ' + n);
  console.log('Forward-facing mouth contact at the waterline passed.', drinking);
  // A new print should follow a species and limb all the way into the
  // instanced atlas, fill with rain, then clear without leaving a ghost.
  const tracks = await page.evaluate(() => {
    const m = window.__dinos,
      c = m.contact,
      T = m.ctx.terrain;
    const path = window.__jtPathLines[0].filter(
      ([x, z]) =>
        T.slope(x, z) < 0.25 && T.riverMask(x, z) < 0.3 && T.lakeMask(x, z) < 0.3 && m.footing.height(x, z) <= T.height(x, z) + 0.01,
    );
    const ids = [],
      indices = [];
    for (const id of ['trex', 'triceratops', 'stegosaurus', 'brachiosaurus']) {
      const d = m.walkers.find((o) => o.sp.id === id && !o.parent);
      for (const leg of d.feet.legs.filter((l) => l.side > 0)) {
        const [x, z] = path[Math.floor((path.length * (ids.length + 0.5)) / 7)];
        const i = c.printNext;
        leg.mark = null;
        c.footprint(d, { x, z }, Math.PI, leg, true);
        ids.push(leg.mark?.kind);
        indices.push(i);
      }
    }
    c.update(0.55);
    const live = indices.every((i) => c.prints.attr.array[i * 4] > 0);
    const life = m.ctx.modules.life.env,
      old = life.rain;
    life.rain = 0.8;
    c.update(5);
    const wet = indices.every((i) => c.prints.attr.array[i * 4 + 3] > 0.08);
    life.rain = old;
    c.update(610);
    return { ids, live, wet, gone: indices.every((i) => !c.printList[i] && !c.prints.attr.array[i * 4]) };
  });
  assert.deepEqual(tracks, { ids: [0, 1, 2, 3, 4, 5, 6], live: true, wet: true, gone: true });
  console.log('All seven track shapes, rain fill and erosion passed.');
  const banks = await page.evaluate(() => {
    const m = window.__dinos, c = m.ctx, W = c.modules.water;
    const { position, aFlow, aSide } = W.river.ribbon.geometry.attributes;
    const ray = new c.THREE.Raycaster().ray, v = new c.THREE.Vector3(), at = new c.THREE.Vector3();
    let count = 0, edge = 0, overlap = 0, missed = 0, spring = 0, merged = 0;
    for (let i = 0; i < position.count; i += 11) {
      v.fromBufferAttribute(position, i);
      if (Math.abs(aFlow.getY(i)) > .79 || aFlow.getZ(i) > .19) continue;
      if (v.y < W.level + .028 || c.terrain.height(v.x,v.z) > v.y - .04) continue;
      const y = m.waterSurface(v.x,v.z);
      // The first spring vertices fade in. At the lake the ribbon
      // eases down to the pool, which is then the pickable surface.
      if (aSide.getW(i) < .28) {
        if (y == null) spring++;
        else missed++;
        continue;
      }
      if (aSide.getY(i) < 1.07) {
        if (y === W.level) merged++;
        else missed++;
        continue;
      }
      count++;
      if (c.terrain.riverMask(v.x,v.z) < .16) edge++;
      if (W.isLakeWater(v.x,v.z)) overlap++;
      if (y == null || y < W.level + .007) {
        missed++;
        continue;
      }
      v.y = y;
      ray.origin.copy(v).add(at.set(.31,1.7,.22));
      ray.direction.subVectors(v,ray.origin).normalize();
      const d = W._rayRiver(ray,at), target = m.feeding.aim({ ray });
      if (d == null || at.distanceTo(v) > .006 || !target?.water || target.pool || target.p.distanceTo(v) > .006) missed++;
    }
    const dry = m.flora.placements.horsetail.every((p) => (m.waterSurface(p.x,p.z) ?? -10) <= p.y + .048);
    return { count, edge, overlap, missed, dry, spring, merged };
  });
  assert.ok(banks.count > 80 && banks.edge > 15 && banks.overlap > 3 && banks.spring && banks.merged && !banks.missed && banks.dry, JSON.stringify(banks));
  console.log('Angled taps, feeding and stream contact at the banks and outlet passed.', banks);
  const river = await page.evaluate(async () => {
    const m = window.__dinos,
      W = m.ctx.modules.water,
      river = W.river,
      wakes = m.wakes;
    const a = river.poolMesh.geometry;
    const uv = a.attributes.uv,
      xyz = a.attributes.position;
    let bad = 0;
    for (let i = 0; i < xyz.count; i++) {
      if (!Number.isFinite(uv.getX(i) + uv.getY(i) + xyz.getX(i) + xyz.getZ(i) + xyz.getY(i))) bad++;
    }
    const finite = bad === 0 && a.index.array.every((idx) => idx >= 0 && idx < xyz.count);
    const x = 0.05,
      z = 0.29,
      y = m.waterSurface(x, z);
    wakes.patches.length = 0;
    wakes.pulse(x, y, z, 0.063, 0.99);
    const patch = wakes.patches[0];
    if (!patch) throw Error('missing wake in stream at ' + y);
    const before = { ...patch };
    wakes.update(0);
    const paused = JSON.stringify(before) === JSON.stringify(patch);
    for (let i = 0; i < 22; i++) wakes.update(1 / 30);
    const moves = patch.x > before.x + 0.012 && patch.z > before.z + 0.012 && patch.y <= y + 0.005;
    const held = W.fallFrozen;
    W.fallFrozen = 1;
    m.aquatic.update(0.03);
    const frozen = !m.aquatic.plume.points.visible;
    W.fallFrozen = held;
    m.aquatic.update(0.03);
    const thawed = m.aquatic.plume.points.visible;
    for (let i = 0; i < 81; i++) wakes.update(1 / 30);
    m.effects.splash(x, z, y, 1.52);
    m.effects.update(1 / 60, { rain: 0, night: 0 });
    const drops = m.effects.dropMesh.instanceMatrix.array.every(Number.isFinite);
    return { drops, finite, patches: xyz.count > 680, paused, moves, frozen, thawed, gone: !wakes.patches.includes(patch) };
  });
  assert.deepEqual(river, {
    drops: true,
    finite: true,
    patches: true,
    paused: true,
    moves: true,
    frozen: true,
    thawed: true,
    gone: true,
  });
  console.log('Plunge pools, current, freeze and thaw, splash and wake lifetime passed.');
  const fishing = await page.evaluate(() => {
    const m = window.__dinos,
      feed = m.feeding,
      W = m.ctx.modules.water;
    const birds = m.dinos.filter((d) => d.sp.flyer),
      dt = 1 / 30;
    const pos = birds[0].pos.clone(),
      tip = pos.clone(),
      grip = pos.clone();
    for (const f of birds) f.perchT = f.fishT = Infinity;
    const tick = () => {
      for (const bird of birds) bird.update(dt, { night: 0 });
      feed.update(dt);
    };
    // Choose a shallow bank, a hand-held target and an offer pulled away
    // mid-dive. Check the mesh and bill, not just the behavioral state.
    const outcomes = [];
    for (const mode of ['bank', 'hand', 'moved']) {
      const held = mode !== 'bank';
      pos.set(held ? 2.58 : 2.31, W.level, held ? 2.38 : 1.55);
      const item = feed.add('fish', pos, { held });
      if (held) feed.held = item;
      let picked = false,
        pass = false,
        dipped = false,
        moved = false,
        clear = true,
        gripOK = false,
        bird;
      for (let frame = 0; frame < 30 * 92; frame++) {
        tick();
        bird ||= birds.find((d) => d.dive?.food === item);
        const D = bird?.dive;
        if (!D) continue;
        if (mode === 'moved' && !moved && D.leg === 0 && D.u > 0.46) {
          item.p.x -= 1;
          item.g.position.copy(item.p);
          moved = true;
        }
        if (D.leg === 1) {
          pass = true;
          const film=bird.eyeU.uFilm.value;
          if (held && film !== 0) throw Error('A held offer triggered water protection');
          if (!held && D.u>.32 && D.u<.54 && film<.99) throw Error('Uncovered eyes at water contact');
          m.weather.vert(bird, bird.skinMesh.geometry.userData.jtSkin.snoutIdx, tip);
          if (tip.y < W.level + 0.008) dipped = true;
          for (const side of bird._wf.sides) {
            side.tip.getWorldPosition(grip);
            clear &&= grip.y > W.level + 0.002;
          }
          if (D.caught && !picked) {
            picked = !!item.gone && bird.fish.visible && !!bird.fishHold && !feed.held;
            // Compare the fish to the two moving edges at the grip.
            // A point on the fixed jaw-to-nose chord is above an open bill.
            const roof = bird.bill.head.localToWorld(bird.beak.roof.clone());
            const chin = bird.bill.jaw.localToWorld(bird.beak.chin.clone());
            grip.lerpVectors(roof, chin, 0.5);
            const width = roof.distanceTo(chin);
            const centre = bird.fish.getWorldPosition(tip);
            gripOK = centre.distanceTo(grip) < 0.001 && grip.distanceTo(item.g.position) < 0.057 &&
              Math.abs(width - 0.0292 * bird.fish.scale.y) < 0.001;
          }
        }
        if (pass && D.leg === 2) break;
      }
      const missed = mode === 'moved' && moved && !item.gone && !bird?.fishHold;
      if (!item.gone) feed.finish(item);
      for (let i = 0; i < 115; i++) tick();
      if (bird?.eyeU.uFilm.value) throw Error('Inner eyelid stayed shut after takeoff');
      outcomes.push({ pass, clear, picked, gripOK, dipped, missed, clean: !bird?.fish.visible && !feed.foods.includes(item) });
    }
    return outcomes;
  });
  const caught = { pass: true, clear: true, picked: true, gripOK: true, dipped: false, missed: false, clean: true };
  assert.deepEqual(fishing, [{ ...caught, dipped: true }, caught, { ...caught, picked: false, gripOK: false, missed: true }]);
  console.log('Waterline pickup, hand feeding, missed pass and bill clearance passed.');
  // Isolate a single storm cell so that another spontaneous strike cannot
  // make the light envelope test nondeterministic.
  for (const reduce of [false, true]) {
    await page.emulateMedia({ reducedMotion: reduce ? 'reduce' : 'no-preference' });
    await page.waitForFunction((wanted) => window.__dinos.guide.camera.reduced === wanted, reduce);
    const thunder = await page.evaluate(() => {
      const ctx = window.__dinos.ctx,
        W = ctx.world,
        P = ctx.modules.precipitation,
        V = ctx.THREE.Vector3;
      const channel = P.lightning;
      W.flash = 0;
      ctx.cameraRig.shakeAmount = 0;
      ctx.cameraRig.shake(0.15);
      const shake = ctx.cameraRig.shakeAmount > 0;
      P.strike({ start: new V(-0.26, 3.52, 0.14), end: new V(0.95, 0.1, 1.955), strength: 1.03 });
      const bolt = channel.bolts.find((b) => b.active && b.age < 0);
      if (!bolt) throw Error('Missing lightning leader');
      let rises = 0,
        peak = 0;
      for (let j = 0; j < 71; j++) {
        const before = W.flash;
        W.update(1 / 30);
        bolt.update(1 / 30, 0.001);
        if (W.flash > before) rises++;
        peak = Math.max(peak, W.flash);
      }
      const sky = ctx.scene.getObjectByName('Beyond the valley');
      const deck = sky?.children[0]?.material.uniforms.uDeck?.value;
      return {
        rises,
        peak,
        shake,
        still: bolt.still,
        done: !bolt.active && W.flash === 0,
        deck: !!(deck && deck === ctx.modules.clouds.shared.uNoise.value),
      };
    });
    assert.equal(thunder.rises, reduce ? 0 : 1);
    assert.ok(reduce ? thunder.peak === 0 : thunder.peak > 0.12 && thunder.peak <= 0.52);
    assert.equal(thunder.still, reduce);
    assert.equal(thunder.shake, !reduce);
    assert.ok(thunder.done && thunder.deck);
  }
  console.log('Storm light, shared cloud volume and reduced motion passed.');
  // Changing the viewport can recreate either side of the composer.
  // The mist must still see the scene depth, including at the low tier.
  for (const mode of ['valley', 'case']) {
    const size = page.viewportSize();
    await page.setViewportSize({ width: size.height, height: size.width });
    await page.evaluate((mode) => window.__dinos.guide.view(mode), mode);
    await page.waitForFunction(
      ({ mode, width }) => {
        const m = window.__dinos,
          c = m.ctx;
        const U = c.modules.sky.atmosphere.mesh.material.uniforms;
        const depth = U.uValleyDepth.value;
        const canvas = c.renderer.domElement;
        return (
          innerWidth === width &&
          Math.abs(canvas.width / canvas.height - innerWidth / innerHeight) < 0.02 &&
          U.uDepthReady.value === 1 &&
          depth?.isDepthTexture &&
          depth.image.width === canvas.width &&
          depth.image.height === canvas.height &&
          m.atmosphere.group.visible === (mode === 'case') &&
          (mode === 'case' || (!c.post.tiltX.enabled && !c.post.tiltY.enabled))
        );
      },
      { mode, width: size.height },
      { timeout: 15000 },
    );
    assert.equal(await page.evaluate(() => window.__wg.ctx.renderer.getContext().getError()), 0);
  }
  console.log('Light depth, display case and rotated viewport passed.');

  // Isolate the choice at a ford. A parent on dry ground falls asleep
  // while its calf is crossing. Later a sudden local flood lifts the water.
  const crossing = await page.evaluate(() => {
    const m = window.__dinos,
      calf = m.family.young[0],
      rex = m.predator;
    const parent = calf.parent;
    rex.state = 'sleep';
    rex.pos.set(m.den.x, 0, m.den.z);
    m.bolt = null;
    parent.state = 'sleep';
    parent.pos.set(-1.38, 0, 1.5);
    calf.pos.set(0.12, 0, 0.28);
    Object.assign(calf, {
      heading: Math.PI,
      prevHeading: Math.PI,
      swimming: false,
      _floor: undefined,
      _emerging: false,
      birth: null,
      soc: null,
      bedRetry: 0,
      triedParent: 0,
      _napT: 0,
      _dripT: 0,
      _pressed: 0,
    });
    calf.rest(0.05);
    calf.place(0);
    const wetStart = m.waterSurface(calf.pos.x, calf.pos.z) > calf.root.position.y;
    // The visit list for a scrap can survive until the meal has decayed.
    const meal = m.feeding.add('meat', calf.root.position.clone(), { remains: true });
    meal.eaters.push(rex);
    m.feeding.update(1 / 30);
    const calm = calf.state !== 'flee';
    m.feeding.finish(meal);
    const tick = () => {
      m.clock += 1 / 30;
      calf.update(1 / 30, { night: 1, rain: 0, wet: 0, storm: 0 });
    };
    let dry = true,
      rested = 0;
    for (let i = 0; i < 1150 && rested < 90; i++) {
      tick();
      if (calf.state !== 'sleep') {
        rested = 0;
        continue;
      }
      const sy = m.waterSurface(calf.pos.x, calf.pos.z);
      if (calf.swimming || (sy != null && sy > calf.root.position.y)) dry = false;
      rested++;
    }
    const bank = calf.pos.clone();
    const water = m.waterSurface;
    try {
      m.waterSurface = (x, z) => (Math.hypot(bank.x - x, bank.z - z) < 0.17 ? m.ctx.terrain.height(x, z) + 0.17 : water.call(m, x, z));
      for (let i = 0; i < 16; i++) tick();
    } finally {
      m.waterSurface = water;
    }
    return { wetStart, calm, dry, rested, awake: calf.state !== 'sleep' };
  });
  assert.deepEqual(crossing, { wetStart: true, calm: true, dry: true, rested: 90, awake: true });
  console.log('Calf returning to dry ground, abandoned food and rising water passed.');
  // Follow the T. rex all the way through the narrow entrance, rather
  // than testing only the easy angle after it is already asleep.
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto(origin + '/?paused&view=valley&quality=low&hatch=16&seed=91&noWorker');
  await ready();
  const fallback = await surfaces();
  assert.deepEqual(fallback, { ...baked, marks: [] }, 'matching sky voxels, forest floor and plant resolution without workers');
  // Shoot through the actual opening at jaw and eye height on both
  // sides of a turn. A cost grid alone can miss the tip of the snout.
  const arch = await page.evaluate(() => {
    const m = window.__dinos,
      { Raycaster, Vector3 } = m.ctx.THREE;
    const cave = m.group.getObjectByName('den');
    const { x, z, y, mouth } = m.den;
    const ray = new Raycaster(),
      v = new Vector3();
    const blocked = [];
    for (const h of [0.55, 0.8]) {
      for (const offset of [-0.99, -0.76, 0, 0.76, 0.99]) {
        ray.set(v.set(x + offset, y + h, mouth.z + 0.7), new Vector3(0, 0, -1));
        ray.far = ray.ray.origin.z - z + 0.08;
        if (ray.intersectObject(cave, true).length) blocked.push([offset, h]);
      }
    }
    let normals = 0,
      invalid = 0;
    cave.traverse((obj) => {
      if (!obj.isMesh) return;
      const a = obj.geometry.attributes.normal;
      for (let i = 0; i < a.count; i++) {
        normals++;
        if (!(Math.abs(v.fromBufferAttribute(a, i).lengthSq() - 1) < 0.002)) invalid++;
      }
    });
    return { normals, invalid, blocked };
  });
  assert.deepEqual(arch.blocked, [], 'The raised muzzle should clear both sides of the den');
  assert.ok(arch.normals > 0 && !arch.invalid, JSON.stringify(arch));
  const shelter = await page.evaluate(() => {
    const m = window.__dinos,
      g = m.guide,
      f = g.camera,
      { cameraRig: rig, camera } = m.ctx;
    window.__wg.scenario('night');
    window.__wg.simulate(3.5);
    const d = m.predator,
      v = d.pos.clone();
    g.select(d);
    f.closeUp(true);
    f.update(0);
    rig.update(0);
    let inCave = 0,
      clipped = 0,
      lost = 0,
      asleep = 0;
    for (let i = 0; i < 720; i++) {
      m.update(1 / 30);
      rig.update(1 / 30);
      camera.updateMatrixWorld();
      const h = d.headBone.getWorldPosition(v);
      if (f.atEntrance(d)) {
        inCave++;
        if (f.obstruction(camera.position, h, d, true) >= 30) clipped++;
      }
      const p = h.project(camera);
      if (!Number.isFinite(p.x + p.y + p.z) || Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) > 1) lost++;
      if (d.state === 'sleep' && d.inDen()) asleep++;
    }
    const blocked = [];
    for (const subject of m.dinos) {
      if (!subject.root.visible) continue;
      g.select(subject);
      f.closeUp(true);
      f.update(0);
      rig.update(0);
      camera.updateMatrixWorld();
      const { head, nose, eyes } = f.landmarksOf(subject);
      if (eyes?.length !== 2 || eyes.some(({ axis }) => Math.abs(axis.lengthSq() - 1) > 0.0001))
        throw Error('Missing orbital landmarks on ' + subject.displayName);
      if (
        [head, nose, ...eyes.map((e) => e.point)].some((pt) => {
          const p = v.copy(pt).project(camera);
          return !Number.isFinite(p.x + p.y + p.z) || Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) > 1;
        })
      )
        blocked.push(subject.displayName);
    }
    return { inCave, clipped, lost, asleep, blocked };
  });
  assert.ok(shelter.inCave > 200 && shelter.clipped < shelter.inCave * 0.08 && shelter.asleep > 30, JSON.stringify(shelter));
  assert.equal(shelter.lost, 0, 'Lost the T. rex at the cave entrance');
  assert.deepEqual(shelter.blocked, [], 'Head, eyes or snout out of frame in close-up');
  console.log('Den entrance, turn and group close-ups passed.', shelter);
  const film = await page.evaluate(() => {
    const m = window.__dinos,
      g = m.guide,
      { camera, cameraRig: rig } = m.ctx;
    const original = rig.update,
      lens = camera.fov,
      saved = g.follow;
    const clips = [],
      lost = [];
    const v = saved.root.position.clone();
    g.view('film');
    const a = m.interact.docu;
    const test = (d, partner = null) => {
      for (const shot of ['track', 'push', 'crane', 'tele']) {
        a.cutTo({ d, partner, kind: 'portrait', score: 1, shots: [shot], caption: d.sp.common });
        rig.update(0);
        camera.updateMatrixWorld();
        const cast = partner ? [d, partner] : [d];
        for (const who of cast) {
          const { head, nose } = g.camera.landmarksOf(who);
          const points = [head, nose, ...(who._wf?.sides || []).map((side) => side.tip.getWorldPosition(v.clone()))];
          for (const p of points) {
            const q = v.copy(p).project(camera);
            if (!Number.isFinite(q.x + q.y + q.z) || Math.abs(q.x) > 1 || Math.abs(q.y) > 0.84 || Math.abs(q.z) > 1)
              lost.push([who.displayName, shot, q.toArray()]);
          }
        }
        clips.push(a.story.shot);
      }
    };
    for (const id of ['trex', 'triceratops', 'stegosaurus', 'brachiosaurus', 'pteranodon']) test(m.dinos.find((d) => d.sp.id === id));
    const calf = m.dinos.find((d) => d.parent);
    test(calf.parent, calf);
    const pair = [calf.parent, calf].every((d) => a.capEl.textContent.includes(d.displayName));
    const f = m.dinos.find((d) => d.sp.flyer);
    const prior = f.fishHold;
    f.fishHold = 1;
    a.cutTo(a.candidates().find((e) => e.d === f));
    const caught = a.capEl.textContent.includes('carrying a catch');
    f.fishHold = 0;
    a.scan = 0;
    a.direct(0);
    const current = !a.capEl.textContent.includes('carrying a catch') && a.capEl.textContent.includes(a.story.caption);
    f.fishHold = prior;
    m.interact.exitPhoto();
    g.view('saver');
    rig.update(0);
    const hidden = getComputedStyle(a.capEl).display === 'none';
    m.interact.exitPhoto();
    return {
      clips: clips.length,
      lost,
      pair,
      caught,
      current,
      hidden,
      restored: camera.fov === lens && rig.update === original && g.follow === saved,
    };
  });
  assert.deepEqual(film, { clips: 24, lost: [], pair: true, caught: true, current: true, hidden: true, restored: true });
  console.log('Documentary frame bounds, family shots, captions and screensaver passed.');
  const calls = await page.evaluate(() => {
    const m = window.__dinos;
    return ['trex', 'triceratops', 'brachiosaurus', 'stegosaurus'].map((id) => {
      const d = m.walkers.find((a) => a.sp.id === id);
      const v = new m.ctx.THREE.Vector3();
      const head = d.headBone.getWorldPosition(v.clone());
      const u = d.skinU.uCall;
      const { aNeck, aSoft } = d.skinMesh.geometry.attributes;
      let mask = 0, peak = 0, travel = 0, paused = true;
      for (let i = 0; i < aNeck.count; i++) mask = Math.max(mask, aNeck.getX(i) * (0.16 + 0.84 * aSoft.getY(i)));
      // Hold the clip pose fixed to isolate motion caused by the call.
      m.voice.play('rumble', d.root.position, 1);
      for (let i = 0; i < 108; i++) {
        d.skinFrame(1 / 60);
        travel = Math.max(travel, d.headBone.getWorldPosition(v).distanceTo(head));
        const pulse = u.value;
        peak = Math.max(peak, pulse * mask);
        d.skinFrame(0);
        paused &&= pulse === u.value;
      }
      return { id, travel, peak, paused, end: u.value };
    });
  });
  for (const c of calls) assert.ok(c.travel < 1e-6 && c.peak > 0.003 && c.peak < 0.08 && c.paused && c.end === 0, JSON.stringify(c));
  console.log('Calls move the throat without shifting the skull on all four walkers.');
  const allowance = await page.evaluate(checkYield);
  assert.ok(allowance.every((v) => v > 0.1 && v < 2.031), JSON.stringify(allowance));
  console.log('A calf can sidestep two adults without being pushed beyond its reach.', allowance);
  // Standing at the entrance facing inwards used to give an uninterrupted
  // ray to the head but show only the tail. Check the selected side view.
  const rear = await page.evaluate(() => {
    const m = window.__dinos,
      f = m.guide.camera,
      r = m.ctx.cameraRig,
      d = m.predator;
    m.guide.view('valley');
    d.pos.set(m.den.x, 0, m.den.mouth.z + 0.81);
    d.heading = Math.PI;
    d.rest(0.1);
    d.place(0);
    d.root.updateMatrixWorld(true);
    m.guide.select(d);
    f.closeUp(false);
    f.update(0);
    r.update(0);
    return Math.cos(d.heading - r.theta);
  });
  assert.ok(rear > -0.78, 'The tail hides the head on approach to the den');
  const portraitGuard = await page.evaluate(checkPortrait);
  assert.ok(portraitGuard.every((r) => Object.values(r).every(Boolean)), JSON.stringify(portraitGuard));
  console.log('Foreground crossings, shared meshes and manual close-ups passed.');
  await page.goto(origin + '/?paused&view=valley&quality=low&hatch=12&seed=91');
  await ready();
  const visits = await page.evaluate(checkVisits);
  assert.equal(visits.blocked, null);
  assert.equal(visits.crowded, null);
  assert.ok(visits.play?.touched > 8 && visits.play.clearance > 0.092, JSON.stringify(visits));
  assert.ok(visits.bow?.touched > 8 && visits.bow.clearance > 0.28, JSON.stringify(visits));
  assert.ok(visits.spar?.recoil > 0.045 && visits.spar.windup < 0.02, JSON.stringify(visits));
  console.log('Calf contact, parent reach, sparring distance and recoil passed.', visits);
  const framing = await page.evaluate(checkFlightFrame);
  assert.ok(framing.manual && framing.wide > 90 && framing.near > 82 && framing.air > 30, JSON.stringify(framing));
  assert.ok(framing.peak < 1 && !framing.held && !framing.lost, JSON.stringify(framing));
  assert.ok(framing.preen > 70 && framing.skim > 9 && framing.taken > 30, JSON.stringify(framing));
  assert.ok(!framing.interrupt && !framing.clipped, JSON.stringify(framing));
  console.log('Landing, preening, launch, manual framing and documentary pass verified.', framing);
  await page.goto(origin + '/?paused&view=valley&quality=low&hatch=12&seed=91');
  await ready();
  const routes = await page.evaluate(checkRoutes);
  assert.ok(routes.clear && routes.blocked, 'A diagonal crossed a blocked corner');
  for (const trip of routes.result) assert.ok(trip.arrived && trip.worst < 2 && trip.left < 0.118, JSON.stringify(trip));
  console.log('Blocked diagonals, forest, log and ford routes passed.', routes.result);
  const crossings = await page.evaluate(checkPassing);
  for (const pass of crossings) {
    assert.ok(pass.clean && pass.arrived === 2 && pass.shift < 0.65 && pass.closest > 0.102, JSON.stringify(pass));
  }
  console.log('Crossing herds arrived without blocking one another or changing shared routes.', crossings);
  const meals = await page.evaluate(checkMeals);
  for (const v of meals) {
    assert.equal(v.bites.length, v.mode === 'cancel' ? 0 : v.mode === 'scraps' ? 3 : 7, JSON.stringify(v));
    assert.ok(
      v.bites.every((b) => b.gap < 0.058 * b.scale + 0.014 && b.jaw <= 0.072),
      JSON.stringify(v),
    );
    assert.ok(v.jump < 0.09 && v.turn < 0.16 && v.drift < 1e-6 && v.clear, JSON.stringify(v));
    assert.equal(v.cancelled, v.mode === 'cancel');
    if (v.cancelled) assert.equal(v.carried + v.swallowed, 0);
    else {
      assert.ok(v.opened > 0.16 && v.missing === 0 && v.carried >= v.bites.length * 63 && v.gap < 0.022, JSON.stringify(v));
      assert.ok(v.swallowed > 0.045 && v.pulses > 36, JSON.stringify(v));
      assert.ok(v.frames > v.bites.length * 70 && v.edge < .945, JSON.stringify(v));
    }
  }
  console.log('Ground, hand-fed and interrupted bites passed.', meals);
  const leaves = await page.evaluate(checkLeaves);
  for (const v of leaves) {
    assert.equal(v.count,v.species==='brachiosaurus'?8:6);
    assert.equal(v.contacts, v.mode === 'cancel' ? 0 : v.count, JSON.stringify(v));
    if(v.species==='brachiosaurus' && (v.mode==='drop'||v.mode==='release'))assert.ok(v.ax>.016 && v.ax<.11, JSON.stringify(v));
    assert.equal(v.interrupted, ['release', 'cancel'].includes(v.mode), JSON.stringify(v));
    assert.ok(v.clear && !v.missed && v.close <= .032 && v.peak <= .003, JSON.stringify(v));
    assert.ok(v.carried >= v.contacts * 25, JSON.stringify(v));
  }
  console.log('Ground and canopy feeding, moving branch, hand feeding, release and cancellation verified.', leaves);
  if (!phone) console.log('Audio decoding, loop seams, stereo, mute and footstep limits passed.', await checkSound(page));
  const recovery = await page.evaluate(() => {
    // Exercise the real loss listener, even on runners without WEBGL_lose_context.
    document.querySelector('#scene').dispatchEvent(new Event('webglcontextlost', { cancelable: true }));
    const link = document.querySelector('#fatal a');
    const params = new URL(link.href).searchParams;
    return [
      document.activeElement === link,
      document.querySelector('#ui').inert,
      params.get('quality'),
      params.get('skins'),
      params.get('seed'),
      params.get('hatch'),
      params.has('paused'),
    ];
  });
  assert.deepEqual(recovery, [true, true, 'low', '1024', '91', '12', true]);
  console.log('Context loss, focus and a lighter retry with the same habitat passed.');
  assert.deepEqual(errors, []);
  console.log('Nest, camera, hatching, persistence, movement and next generation passed.', stats);
} finally {
  await browser.close();
}

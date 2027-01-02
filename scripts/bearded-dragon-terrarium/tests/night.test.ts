import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from 'three';
import {PICTURE, RIDGE, ridgeAt} from '../lib/Skyline';
import {HEIGHT, LOW, REACH, backdropAt} from '../lib/Backdrop';
import {MOON, moonFace, ridgeOn, starField} from '../lib/NightSky';
import {DAY, NIGHT, Night, glideHours, lampsAt, skyAt} from '../lib/Night';
import {Weather, skyUniforms} from '../lib/Weather';
import {View} from '../lib/View';
import {TANK} from '../lib/Case';

test('the ridge is that of the picture that is shown', () => {
  const file = readFileSync(new URL('../public/desert-panorama-v2.webp', import.meta.url));
  // (VP8: 14 bits each for width and height, after the start code 9d 01 2a.)
  const at = file.indexOf(Buffer.from([0x9d, 0x01, 0x2a])); assert.ok(at > 0 && at < 60);
  assert.deepEqual([file.readUInt16LE(at + 3) & 0x3fff, file.readUInt16LE(at + 5) & 0x3fff], [PICTURE.width, PICTURE.height]);
  assert.equal(RIDGE.length, PICTURE.width);
  // Read off the photograph by eye: column, row of the ridge. Peaks, gaps, the far hills in the middle and on the right.
  for (const [x, y] of [[92, 129], [215, 205], [300, 252], [400, 249], [635, 192], [783, 182], [945, 262], [1077, 265], [1206, 275], [1290, 247], [1540, 185], [1700, 240], [1805, 187], [1985, 245], [2095, 231]])
    assert.ok(Math.abs((1 - ridgeAt((x + .5) / PICTURE.width)) * PICTURE.height - y) < 4, `${x}: ${((1 - RIDGE[x]) * PICTURE.height).toFixed(1)} for ${y}`);
  for (let x = 1; x < RIDGE.length; x++) assert.ok(Math.abs(RIDGE[x] - RIDGE[x - 1]) * PICTURE.height < 9, `a cliff at ${x}`);
});

test('round the corners of the case the ridge goes on without a break', () => {
  let last = ridgeOn(-REACH);
  for (let s = -REACH; s <= REACH; s += .001) {const h = ridgeOn(s); assert.ok(h > .44 && h < .63, `${s}: ${h}`); assert.ok(Math.abs(h - last) < .0085, `a step of ${h - last} at ${s}`); last = h;}
});

test('stars stand in the sky only, a hair in front of the sheet, few of them bright', () => {
  const g = starField().geometry, p = g.attributes.position, star = g.attributes.aStar; assert.ok(p.count > 1500 && p.count < 2600);
  const places: {s: number; x: number; z: number}[] = []; for (let s = -REACH; s <= REACH; s += .004) places.push({s, ...backdropAt(s)});
  let bright = 0;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), near = places.reduce((a, b) => Math.hypot(a.x - x, a.z - z) < Math.hypot(b.x - x, b.z - z) ? a : b), off = Math.hypot(near.x - x, near.z - z);
    assert.ok(off > .0005 && off < .0035, `off the sheet by ${off}`);
    assert.ok(y > Math.min(ridgeOn(near.s - .002), ridgeOn(near.s), ridgeOn(near.s + .002)), `in the hills at ${near.s.toFixed(3)}, ${y.toFixed(3)}`); assert.ok(y < LOW + HEIGHT);
    if (star.getX(i) > .25) bright++;
  }
  assert.ok(bright > 4 && bright < 60, `${bright} bright ones`);
});

test('the moon rises from behind the ridge to where the visitor sees it', () => {
  assert.ok(MOON.under + MOON.r < ridgeOn(MOON.s - .035), 'hidden at first'); assert.ok(MOON.y - MOON.r > ridgeOn(MOON.s) + .005, 'free of the ridge'); assert.ok(MOON.y + MOON.r < LOW + HEIGHT);
  const {x, z} = backdropAt(MOON.s), rail = TANK.h - .037, top = TANK.h + .013, front = TANK.d / 2;
  for (const [w, h] of [[1280, 800], [1920, 1080], [390, 844]]) for (const evening of [0, 1]) {
    const camera = new THREE.PerspectiveCamera(33, 1, .004, 30), target = new THREE.Vector3(), view = new View(camera, target); view.fit(w, h); view.evening = evening; view.begin(.6); view.settle(); camera.lookAt(target); camera.updateMatrixWorld();
    const c = camera.position; let behind = 0;
    for (const up of [-1, 0, 1]) {const y = MOON.y + up * MOON.r, k = (c.z - front) / (c.z - z), at = c.y + (y - c.y) * k; if (at > rail && at < top) behind++;}
    assert.equal(behind, 0, `${w}x${h}, evening ${evening}: behind the front rail`);
    const on = new THREE.Vector3(x, MOON.y, z).project(camera); assert.ok(Math.abs(on.x) < .97 && Math.abs(on.y) < .9, `${w}x${h}: ${on.x}, ${on.y}`);
  }
  const face = moonFace(64).image as unknown as {data: Uint8Array}, lights = [...face.data].filter((_, i) => i % 4 === 0); assert.ok(Math.max(...lights) > 200 && lights.filter(v => v < 30).length > 200, 'a lit part and a dark one');
});

test('by night the default view sinks, and comes back to exactly where it was', () => {
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    const camera = new THREE.PerspectiveCamera(), target = new THREE.Vector3(), view = new View(camera, target); view.fit(w, h); const was = camera.position.clone();
    view.evening = 1; view.settle(); assert.ok(camera.position.y < was.y - .2 && camera.position.y > .4); view.evening = 0; view.settle(); assert.deepEqual(camera.position.toArray(), was.toArray());
  }
});

test('the hours glide, softly, through the dusk slowly, and always arrive', () => {
  const run = (from: number, to: number, calm = false) => {
    let h: number | null = from, t = 0, dusk = 0, last = 0, rate = 0, jolt = 0;
    while (t < 60) {t += 1 / 60; const next: number | null = glideHours(h!, to, t, 1 / 60, calm), step: number = (((next ?? to) - h!) % 24 + 24) % 24; assert.ok(step < .11, `a jump of ${step} h at ${h}`);
      if (t > .1) jolt = Math.max(jolt, Math.abs(step - last)); last = step; rate = Math.max(rate, step); if (Math.abs(Math.abs(h! - 12) - 6.9) < 1.1) dusk += 1 / 60; if (next === null) return {t, dusk, jolt}; h = next;}
    assert.fail(`from ${from} to ${to} it never arrives`);
  };
  const fall = run(11.5, NIGHT), rise = run(NIGHT, DAY); assert.ok(fall.t > 7.5 && fall.t < 10.5, `${fall.t} s`); assert.ok(rise.t > 7 && rise.t < 11, `${rise.t} s`);
  assert.ok(fall.dusk > 4 && rise.dusk > 4); assert.ok(fall.jolt < .012 && rise.jolt < .012, `${fall.jolt}, ${rise.jolt}`); assert.ok(run(11.5, NIGHT, true).t > fall.t * 1.4);
  for (let h = 0; h < 24; h += .37) {run(h, NIGHT); run(h, DAY);}
});

/** What Night needs of the page and the app. */
function stage() {
  const g = globalThis as any; g.matchMedia ??= () => ({matches: false}); g.document ??= {getElementById: () => null};
  const lamp = (x: number) => {const l = new THREE.SpotLight(0xffc37d, 3, 2, .74, .75, 2); l.position.set(x, .7, 0); l.target.position.set(x, .09, 0); l.castShadow = true; return l;};
  const group = new THREE.Group(), sheet = new THREE.Mesh(new THREE.BufferGeometry()), stone = new THREE.Mesh(new THREE.BufferGeometry()); sheet.name = 'printed-backdrop'; sheet.castShadow = stone.castShadow = true;
  const warm = lamp(-.7), daylight = lamp(.6); group.add(sheet, stone, warm, daylight);
  const app: any = {hours: 11.5, pace: 1, weather: new Weather(), view: {evening: 0}, post: {settings: {night: 0}, beyond: new THREE.Color()}, scene: {environmentIntensity: 0}, tools: {add() {}}, ahead: {add() {}}, brain: {mode: 'idle'}, say() {},
    habitat: {group, warm, daylight, bulbs: [new THREE.MeshStandardMaterial({color: 0xffc37d})]}, ambient: new THREE.HemisphereLight(), fill: new THREE.DirectionalLight(), rim: new THREE.DirectionalLight()};
  const night = new Night(app);
  // As applyClimate in main.ts does it.
  const at = (h: number) => {app.hours = h; const d = lampsAt(h); warm.intensity = 3.1 * d; daylight.intensity = 2.15 * d; app.ambient.intensity = .60 - .02 * d; app.ambient.color.setHex(0x86a8dc).lerp(new THREE.Color(0xcbdbe9), d); app.fill.intensity = .05 + .57 * d; app.rim.intensity = .55 + .15 * d; app.scene.environmentIntensity = .12 + .20 * d; night.light(d, app);
    return {warm: warm.intensity, place: warm.position.toArray().join(), all: JSON.stringify([warm, daylight].map(l => [l.position, l.target.position, l.color, l.angle, l.penumbra, l.decay, l.distance, l.shadow.bias, l.shadow.normalBias, l.shadow.radius, l.shadow.focus, l.shadow.camera.near, l.intensity, l.castShadow])
      .concat([[app.ambient.intensity, app.ambient.color, app.fill.intensity, app.rim.intensity, app.scene.environmentIntensity, app.view.evening, app.post.settings.night, sheet.castShadow, app.habitat.bulbs[0].color] as any]))};};
  return {app, night, at, sheet, stone, warm, daylight};
}

test('the lamps become the moon and lamps again only in the dark, and by day nothing of it is left', () => {
  const s = stage(), noon = s.at(11.5).all; let last = s.at(11.5), changes = 0;
  for (let h = 11.5; h < 11.5 + 48; h += .01) {
    const now = s.at(h % 24); if (now.place !== last.place) {changes++; assert.ok(now.warm < .002 && last.warm < .002, `it jumps with light in it at ${h % 24}`);}
    assert.ok(Math.abs(now.warm - last.warm) < .12, `a flash at ${h % 24}`); assert.ok(s.warm.castShadow && s.daylight.castShadow, 'another number of lamps with shadows would make every shader anew'); last = now;
    const day = lampsAt(h % 24) === 1; if (day) {assert.equal(skyUniforms.uStars.value, 0); assert.equal(s.app.post.settings.night, 0); assert.ok(s.sheet.castShadow);}
  }
  assert.equal(changes, 4); assert.equal(s.at(11.5).all, noon); s.at(23); assert.ok(s.warm.intensity > 1 && !s.sheet.castShadow && s.stone.castShadow); assert.equal(s.at(9).all, noon, 'also after a jump');
});

test('the menu offers the night until the stars are out, and then the day', () => {
  const s = stage(); for (const [h, dark] of [[9, false], [17.6, false], [18.1, false], [18.8, false], [20, true], [21.6, true], [0, true], [3, true], [5.9, true], [6.3, false]] as const) {s.app.hours = h; assert.equal(s.night.dark, dark, `at ${h}`);}
  s.app.hours = 18.1; s.night.turn(); assert.ok(s.night.dark); s.night.turn(); assert.ok(!s.night.dark, 'pressed again: the other way');
});

test('light and sky change smoothly, and a cloud takes the moonlight away', () => {
  const s = stage(), u = skyUniforms, read = () => [s.app.ambient.intensity, s.app.ambient.color.r, s.app.ambient.color.b, s.app.fill.intensity, s.app.rim.intensity, s.app.scene.environmentIntensity, s.app.post.settings.night, s.app.view.evening, u.uDeep.value * (lampsAt(s.app.hours) < 1 ? 1 : 0), u.uStars.value, ...u.uGlow.value.toArray(), ...(lampsAt(s.app.hours) < 1 ? [u.uMoon.value.y, u.uMoon.value.w] : [0, 0])];
  for (const [from, to] of [[17.4, 30.6]]) {s.at(from); let last = read(); for (let h = from; h < to; h += .01) {s.at(h % 24); const now = read(); now.forEach((v, i) => assert.ok(Math.abs(v - last[i]) < .04, `number ${i} jumps by ${v - last[i]} at ${h % 24}`)); last = now;}}
  s.at(23); const clear = s.warm.intensity; s.app.weather.cloud = 1; s.at(23); assert.ok(clear > 1 && s.warm.intensity === 0); assert.equal(s.at(11.5).warm, 3.1);
  for (let h = 0; h < 24; h += .1) if (lampsAt(h) > 0) assert.ok(skyAt(h).moon < .01 || lampsAt(h) < .01, `moonlight by lamplight at ${h}`);
});

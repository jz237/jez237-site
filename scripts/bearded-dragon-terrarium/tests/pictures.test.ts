import test from 'node:test';
import assert from 'node:assert/strict';
import {loadPicture} from '../lib/Pictures';

/** A browser as far as loading a picture sees one. */
function browser(t: {after(f: () => void): void}, {agent = 'Chrome/140.0 Safari/537.36', bitmap = true, status = 200} = {}) {
  const calls: any[] = [], small = {name: 'image', width: 4, height: 2}, large = {name: 'bitmap', width: 4, height: 2, closed: false, close() {this.closed = true;}};
  const set = (name: string, value: unknown) => {
    const before = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, {value, configurable: true, writable: true});
    t.after(() => {if (before) Object.defineProperty(globalThis, name, before); else delete (globalThis as any)[name];});
  };
  set('navigator', {userAgent: agent});
  set('fetch', async () => new Response(status === 200 ? 'picture' : null, {status}));
  set('createImageBitmap', async (_blob: Blob, options: unknown) => {calls.push(options); if (!bitmap) throw new TypeError('options'); return large;});
  set('Image', class {onload?: (v: unknown) => void; set src(_url: string) {queueMicrotask(() => this.onload!(0));} name = small.name;});
  return {calls, large};
}

test('a picture is decoded ahead, upside down for WebGL, and makes way for the small file once uploaded', async t => {
  const {calls, large} = browser(t), texture = await loadPicture('a.webp');
  t.mock.timers.enable({apis: ['setTimeout']});
  assert.equal(texture.image, large); assert.equal(texture.version, 1);
  assert.deepEqual(calls, [{imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none'}]);
  texture.onUpdate!(texture);
  assert.equal(large.closed, false, 'kept while the graphics card may still read it');
  t.mock.timers.tick(3000);
  for (let i = 0; i < 5; i++) await Promise.resolve();
  assert.equal((texture.image as any).name, 'image'); assert.equal(large.closed, true);
  assert.equal(texture.flipY, true, 'the file itself is turned by three.js'); assert.equal(texture.version, 1, 'nothing is uploaded again');
});

test('a browser without dependable bitmaps gets the picture as an image', async t => {
  const old = browser(t, {bitmap: false});
  assert.equal(((await loadPicture('a.webp')).image as any).name, 'image'); assert.equal(old.calls.length, 1);
  const safari = browser(t, {agent: 'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Mobile/15E148 Safari/604.1'});
  assert.equal(((await loadPicture('a.webp')).image as any).name, 'image'); assert.equal(safari.calls.length, 0);
  const newer = browser(t, {agent: 'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'});
  assert.equal(((await loadPicture('a.webp')).image as any).name, 'bitmap'); assert.equal(newer.calls.length, 1);
  const droid = browser(t, {agent: 'Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/140.0 Mobile Safari/537.36'});
  await loadPicture('a.webp'); assert.equal(droid.calls.length, 1);
});

test('a preloaded picture still on its way is read in the one way Chromium allows', async t => {
  browser(t);
  Object.assign(globalThis, {fetch: async () => {const r = new Response('picture'); r.blob = () => Promise.reject(new TypeError('Failed to fetch')); return r;}});
  assert.equal(((await loadPicture('a.webp')).image as any).name, 'bitmap');
});

test('a missing picture is reported', async t => {
  browser(t, {status: 404});
  await assert.rejects(loadPicture('a.webp'), /a\.webp: 404/);
});

/**
 * Find the pieces that cannot be seen from outside while the whole body stands assembled in the Realistic finish, and mark them
 * `deep` in manifest.json: the studio leaves those undrawn in that one view (see `buried` in studio.js), which saves a large
 * part of each frame. Run after bake.mjs, then run stamp.mjs. Needs the site served; same environment as verify.mjs.
 *
 * Every see-through piece (skin, membranes) is left out, every other piece is drawn in a colour of its own, and the body is
 * looked at from 160 directions at about half a millimetre a pixel. A piece is deep if no view ever shows more than two pixels.
 */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const url = process.env.STUDIO_URL || 'http://127.0.0.1:8791/demos/anatomy-studio/', DEMO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../demos/anatomy-studio');
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, headless: true, args: process.platform === 'win32' ? ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] : [] });
try {
  const page = await browser.newPage(); page.on('pageerror', e => { console.error(e); process.exitCode = 1; });
  await page.route('**/bury-page', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html>' })); await page.goto(new URL('bury-page', url).href);
  const seen = await page.evaluate(async url => {
    const at = f => new URL(f, url).href, THREE = await import(at('vendor/three.module.min.js')), { GLTFLoader } = await import(at('vendor/GLTFLoader.js')), { MeshoptDecoder } = await import(at('vendor/meshopt_decoder.module.js'));
    const studio = await (await fetch(at('studio.js'))).text(), { finishMaterial } = await import(at(studio.match(/from '\.\/(materials\.js[^']*)'/)[1]));
    const manifest = await (await fetch(at('manifest.json'))).json(), pieces = new Map(manifest.pieces.map((p, i) => [p.id, { p, i }])), scene = new THREE.Scene(), loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder); let clear = 0;
    for (const f of manifest.files) {
      const data = await new Response((await fetch(at(f.path))).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), gltf = await loader.parseAsync(data, ''), meshes = []; gltf.scene.updateMatrixWorld(true); gltf.scene.traverse(o => o.isMesh && meshes.push(o));
      for (const mesh of meshes) { const e = pieces.get(mesh.userData.id) || pieces.get(mesh.parent?.userData.id); if (!e) continue; scene.attach(mesh); finishMaterial(mesh, e.p, 'realistic'); if (mesh.material.transparent || mesh.material.opacity < 1) { scene.remove(mesh); clear++; e.clear = true; continue; } const id = e.i + 1; mesh.material = new THREE.ShaderMaterial({ vertexShader: 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }', fragmentShader: `void main() { gl_FragColor = vec4( ${(id & 255)}.0 / 255.0, ${(id >> 8)}.0 / 255.0, 0.0, 1.0 ); }` }); mesh.frustumCulled = false; }
    }
    const S = 2048, renderer = new THREE.WebGLRenderer(), rt = new THREE.WebGLRenderTarget(S, S, { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter }), px = new Uint8Array(S * S * 4), most = new Uint32Array(manifest.pieces.length + 1), camera = new THREE.OrthographicCamera(-.5, .5, .5, -.5, .01, 8);
    for (let k = 0; k < 160; k++) { const y = 1 - 2 * (k + .5) / 160, a = k * 2.399963, r = Math.sqrt(1 - y * y), dir = new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a));
      for (const h of [.42, 1.32]) { const target = new THREE.Vector3(0, h, 0); camera.position.copy(target).addScaledVector(dir, 4); camera.lookAt(target); renderer.setRenderTarget(rt); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, camera); renderer.readRenderTargetPixels(rt, 0, 0, S, S, px);
        const n = new Uint32Array(most.length); for (let i = 0; i < px.length; i += 4) { const id = px[i] + px[i + 1] * 256; if (id) n[id]++; } for (let i = 0; i < n.length; i++) if (n[i] > most[i]) most[i] = n[i]; } }
    return { clear, deep: manifest.pieces.filter(p => !pieces.get(p.id).clear && most[pieces.get(p.id).i + 1] <= 2).map(p => p.id) };
  }, url);
  const file = path.join(DEMO, 'manifest.json'), manifest = JSON.parse(readFileSync(file, 'utf8')), deep = new Set(seen.deep), by = {};
  for (const p of manifest.pieces) { delete p.deep; if (deep.has(p.id)) { p.deep = 1; by[p.file] = (by[p.file] || 0) + 1; } }
  if (!process.exitCode) writeFileSync(file, JSON.stringify(manifest));
  console.log(`${deep.size} of ${manifest.pieces.length} pieces are never seen from outside (${seen.clear} see-through ones not counted)`, by);
} finally { await browser.close(); }

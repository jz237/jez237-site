// Shared esbuild settings: every bare 'three' import resolves to the WebGPU build so only one copy is bundled, and
// 'three/tsl' to src/view/noise.mjs, which is the same with noise that compiles several times faster.
// With wasmUrl the physics engine's binary stays a separate file (3 MB) instead of 4 MB of base64 inside the script;
// without it (tools, tests) the engine keeps its inlined copy.
import { build } from 'esbuild'; import { fileURLToPath } from 'node:url'; import { readFile } from 'node:fs/promises'; import { resolve } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
export const WASM = root + 'node_modules/@dimforge/rapier3d-compat/dist/rapier_wasm3d_bg.wasm';
const one = { name: 'one-three', setup(b) { b.onResolve({ filter: /^three$/ }, () => ({ path: root + 'node_modules/three/build/three.webgpu.js' })); b.onResolve({ filter: /^three\/tsl$/ }, (a) => (/node_modules/.test(a.importer) || /[\\/]noise\.mjs$/.test(a.importer) ? null : { path: resolve(root, 'src/view/noise.mjs') })); } };
const outside = (url) => ({ name: 'wasm-outside', setup(b) { b.onLoad({ filter: /rapier3d-compat[\\/]dist[\\/]rapier\.mjs$/ }, async ({ path }) => { const s = await readFile(path, 'utf8'), t = s.replace(/module_or_path:\w+\.toByteArray\("AGFzbQ[A-Za-z0-9+/=]*"\)\.buffer/, () => `module_or_path:new URL(${JSON.stringify(url)},document.baseURI)`); if (s.length - t.length < 4e6) throw new Error('Rapier changed how it carries its binary; update tools/bundle.mjs'); return { contents: t, loader: 'js' }; }); } });
export const bundle = (entry, o = {}) => { const { dev, wasmUrl, ...rest } = o; return build({ absWorkingDir: root, entryPoints: [entry], bundle: true, format: 'esm', target: 'es2022', plugins: wasmUrl ? [one, outside(wasmUrl)] : [one], logLevel: 'error', define: { __DEV__: String(!!dev) }, ...rest }); };

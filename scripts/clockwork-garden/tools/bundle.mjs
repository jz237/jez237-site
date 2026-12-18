// Writes dist/: the page to publish. One minified, content-hashed script instead of
// the module tree, the stylesheet, and the import map's src stamps (kept only so the
// baked planting's key still matches). --no-map leaves the source map out.
// --publish copies the result over demos/clockwork-garden (assets are left alone,
// apart from the two baked plantings in dist/assets if tools/bake wrote them).
//   node tools/cachebust.mjs && node tools/bundle.mjs [--publish]
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import { ROOT, SITE, srcStamps, importMapBlock } from './lib.mjs';

const args = process.argv.slice(2);
const dist = path.join(ROOT, 'dist');
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

const result = await build({
  entryPoints: { garden: path.join(ROOT, 'src/main.js') },
  entryNames: '[name].[hash]',
  outdir: dist,
  bundle: true,
  format: 'esm',
  minify: true,
  target: 'es2022',
  sourcemap: args.includes('--no-map') ? false : 'linked',
  sourcesContent: true,
  alias: { three: path.join(ROOT, 'vendor/three/build/three.module.js') },
  plugins: [{
    name: 'three-addons',
    setup(b) {
      b.onResolve({ filter: /^three\/addons\// }, (a) => ({ path: path.join(ROOT, 'vendor/three/addons', a.path.slice('three/addons/'.length)) }));
    },
  }],
  metafile: true,
  logLevel: 'warning',
});
const script = Object.keys(result.metafile.outputs).map((f) => path.basename(f)).find((f) => /^garden\.[A-Z0-9]+\.js$/.test(f));
if (!script) throw new Error('no bundle written');

let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
html = html.replace(/<script type="importmap">[\s\S]*?<\/script>/, importMapBlock(srcStamps()) + `\n  <link rel="modulepreload" href="./${script}" />`);
html = html.replace(/<script type="module" src="[^"]*"><\/script>/, `<script type="module" src="./${script}"></script>`);
fs.writeFileSync(path.join(dist, 'index.html'), html);
fs.copyFileSync(path.join(SITE, 'styles.css'), path.join(dist, 'styles.css'));
console.log(`dist/${script}  ${(fs.statSync(path.join(dist, script)).size / 1024).toFixed(0)} KB`);

if (args.includes('--publish')) {
  for (const f of fs.readdirSync(SITE)) if (/^garden\.[A-Z0-9]+\.js(\.map)?$/.test(f)) fs.rmSync(path.join(SITE, f));
  for (const f of fs.readdirSync(dist)) {
    const from = path.join(dist, f);
    if (fs.statSync(from).isFile() && f !== 'styles.css') fs.copyFileSync(from, path.join(SITE, f));
  }
  console.log('copied to demos/clockwork-garden');
}

// Stamps every module (through the import map) and the stylesheet with a content
// hash in index.html, so a changed file gets a new URL and an unchanged one stays
// cached. The planting's bake is keyed on these stamps (src/explore/nearfield.js).
//   node tools/cachebust.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SITE, stamp, srcStamps, importMapBlock } from './lib.mjs';

const page = path.join(ROOT, 'index.html');
let html = fs.readFileSync(page, 'utf8');
const imports = {
  three: './vendor/three/build/three.module.js',
  'three/addons/': './vendor/three/addons/',
  ...srcStamps(),
};
html = html.replace(/<script type="importmap">[\s\S]*?<\/script>/, importMapBlock(imports));
html = html.replace(/styles\.css\?v=[0-9a-f]+/, `styles.css?v=${stamp(path.join(SITE, 'styles.css'))}`);
html = html.replace(/src="\.\/src\/main\.js[^"]*"/, `src="${imports['./src/main.js']}"`);
fs.writeFileSync(page, html);
console.log(`stamped ${Object.keys(imports).length - 2} modules`);

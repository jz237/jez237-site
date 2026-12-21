// Web delivery: the same application as the one-file edition, with small
// cacheable requests and same-origin fonts. No remote runtime dependencies.
import { build } from 'esbuild';
import { readFile, writeFile, mkdir, access, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const src = fileURLToPath(new URL('.', import.meta.url));
const root = path.resolve(src, '../../demos/the-fourth-dimension');
const read = p => readFile(path.join(src, p), 'utf8');
const digest = b => createHash('sha256').update(b).digest('hex');
const assets = path.join(root, 'assets');
const files = ['grit.jpg','strata.jpg','cirrus.jpg','C-light.jpg','N-light.jpg','O-light.jpg',
  'fonts/cormorant-garamond.woff2','fonts/manrope.woff2',
  ...'air atlas heel leaf masonry nave pivot register roll section strike string water'.split(' ').map(n=>'audio/'+n+'.mp3')];
await Promise.all(files.map(f=>access(path.join(assets,f))));
const css = await read('src/style.css');
const bundle = await build({
  absWorkingDir:src,entryPoints:['src/main.js'],format:'iife',bundle:true,write:false,minify:true,
  target:['es2022'],legalComments:'none',charset:'utf8',logLevel:'warning'
});
const code=bundle.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const licenses=(await Promise.all(['THREE-LICENSE.txt','assets/fonts/cormorant-garamond-OFL.txt','assets/fonts/manrope-OFL.txt'].map(f=>readFile(path.join(root,f),'utf8')))).join('\n');
const escaped=licenses.replaceAll('&','&amp;').replaceAll('<','&lt;');
const version=b=>digest(b).slice(0,14);
const html=(await read('index.html'))
  .replace('<link rel="stylesheet" href="src/style.css">', [
    '<meta name="description" content="A ten-minute interactive film in an impossible museum. Walk through a doorway to the balcony above you, test the staircase and explore a living four-dimensional exhibit.">',
    '<link rel="canonical" href="https://jez237.com/demos/the-fourth-dimension/">',
    '<link rel="preload" as="font" type="font/woff2" crossorigin href="assets/fonts/cormorant-garamond.woff2">',
    '<link rel="preload" as="font" type="font/woff2" crossorigin href="assets/fonts/manrope.woff2">',
    '<link rel="stylesheet" href="src/style.css?v='+version(css)+'">'
  ].join('\n'))
  .replace('<script type="module" src="src/main.js"></script>','<script src="film.js?v='+version(code)+'"></script>')
  .replace('</body>',()=>'<template id="licenses"><pre>'+escaped+'</pre></template></body>');
if(!html.includes('src="film.js?v=')||!html.includes('<template id="licenses">'))throw Error('Check index template');
await mkdir(path.join(root,'src'),{recursive:true});
for (const [name,data] of [['film.js',code],['src/style.css',css],['index.html',html]]) {
  await writeFile(path.join(root,name),data);
  console.log(digest(data),name);
}

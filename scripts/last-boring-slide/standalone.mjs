// Bundle the same player as the site for a no-network presentation from disk.
// Usage: node scripts/last-boring-slide/standalone.mjs "D:/Presentations/My Film.html"
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join, extname, relative, isAbsolute } from 'node:path';
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';

const here = dirname(fileURLToPath(import.meta.url));
const folder = resolve(here, '../../demos/last-boring-slide');
const output = resolve(process.argv[2] || 'The Last Boring Slide.html');
const dest = relative(folder, output);
if (extname(output).toLowerCase() !== '.html' || (!dest.startsWith('..') && !isAbsolute(dest))) {
  throw Error('Supply a .html path outside the web source folder.');
}
const read = (name) => readFileSync(join(folder, name), 'utf8').replace(/^\uFEFF/, '');
const assets = {};
const mime = { '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
for (const directory of ['assets', 'music', 'reel', 'cinema', 'frames']) {
  if (process.env.LBS_RENDER_SOURCE === '1' && ['cinema', 'frames'].includes(directory)) continue;
  for (const name of readdirSync(join(folder, directory)).sort()) {
    const type = mime[extname(name)];
    if (!type || name === 'questions.mp3') continue; // the closing cue is live piano followed by silence
    const path = directory + '/' + name;
    assets[path] = 'data:' + type + ';base64,' + readFileSync(join(folder, path)).toString('base64');
  }
}
for (const name of ['earth-blue-marble.jpg', 'earth-night.jpg']) {
  const key = '../../experiments/blueforest-globe/textures/' + name;
  assets[key] = 'data:image/jpeg;base64,' + readFileSync(join(folder, key)).toString('base64');
}
let count = 0;
const out = read('index.html')
  .replace(
    /<link rel="stylesheet" href="player\.css(?:\?[^"]*)?">/,
    () =>
      '<style>\n' +
      read('player.css') +
      '\n</style>\n<script>window.LBS_ASSETS=' +
      JSON.stringify(assets) +
      ';</script>',
  )
  .replace(/<script src="([\w-]+\.js)(?:\?[^"]*)?"><\/script>/g, (_, file) => {
    count++;
    return '<script>\n' + read(file).replace(/<\/script/gi, '<\\/script') + '\n</script>';
  });
if (count !== 17 || !out.includes('window.LBS_ASSETS=') || /<script src=|<link rel="stylesheet"/.test(out))
  throw Error('Review the updated HTML dependencies.');
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, out);
console.log(
  'Bundled ' +
    Object.keys(assets).length +
    ' local assets into ' +
    output +
    ' (' +
    (Buffer.byteLength(out) / 1e6).toFixed(1) +
    ' MB).',
);

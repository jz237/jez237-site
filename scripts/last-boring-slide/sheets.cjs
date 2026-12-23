// Silent image sequence for a browser with neither WebGL 2 nor H.264 decoding.
// 4 frames/second, 8 seconds per JPEG. No extra downloads on the primary path.
const { execFileSync } = require('node:child_process');
const { mkdirSync, readdirSync } = require('node:fs');
const { join } = require('node:path');
const [source, dest, ...selected] = process.argv.slice(2);
if (!source || !dest)
  throw Error('Expected folder with chapter movies, then a separate folder for review.');
mkdirSync(dest, { recursive: true });
for (const file of readdirSync(source).filter((name) => /^[a-z]+\.mp4$/.test(name))) {
  const key = file.split('.')[0];
  if (selected.length && !selected.includes(key)) continue;
  execFileSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-i',
      join(source, file),
      '-an',
      '-vf',
      'select=not(mod(n\\,6)),scale=416:234:flags=lanczos,format=yuvj420p,tile=4x8',
      '-fps_mode',
      'passthrough',
      '-q:v',
      '7',
      '-start_number',
      '0',
      join(dest, key + '-%02d.jpg'),
    ],
    { windowsHide: true, stdio: 'inherit' },
  );
  console.log(key);
}

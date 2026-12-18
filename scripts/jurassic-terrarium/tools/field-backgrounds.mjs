// Build the Performance-tier mip level from the same paintings as the case.
// Like field-models.mjs, this uses the installed ffmpeg with libwebp.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../../../demos/jurassic-terrarium/models/', import.meta.url));
mkdirSync(join(root, 'light'), { recursive: true });
for (const [file, h] of [
  ['backdrop-far.webp', 650],
  ['backdrop-near.webp', 384],
]) {
  const source = readFileSync(join(root, file));
  const result = spawnSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      'pipe:0',
      '-frames:v',
      '1',
      '-vf',
      'scale=2048:' + h + ':flags=lanczos',
      '-c:v',
      'libwebp',
      '-quality',
      '90',
      '-compression_level',
      '6',
      '-f',
      'webp',
      'pipe:1',
    ],
    { input: source, maxBuffer: 4 * 1024 * 1024, windowsHide: true },
  );
  if (result.error || result.status !== 0) throw result.error || new Error(String(result.stderr));
  const texture = result.stdout;
  assert.ok(texture.length > 10000 && texture.length < source.length);
  assert.equal(texture.toString('ascii', 8, 12), 'WEBP');
  if (file.includes('near')) assert.ok(texture.toString('ascii', 12, 16) === 'VP8X' && texture[20] & 16, 'Missing tree-line alpha');
  writeFileSync(join(root, 'light', file), texture);
  console.log(file, source.length, '->', texture.length);
}

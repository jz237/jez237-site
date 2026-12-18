// Once after cloning: makes this folder servable as the page. Links assets/ to the
// published demo's (demos/clockwork-garden/assets: fonts, scans, the baked planting)
// and copies its stylesheet here. Neither is tracked here: the demo folder owns both.
//   node tools/setup.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, SITE } from './lib.mjs';

const link = path.join(ROOT, 'assets');
if (!fs.existsSync(link)) fs.symlinkSync(path.join(SITE, 'assets'), link, 'junction');
fs.copyFileSync(path.join(SITE, 'styles.css'), path.join(ROOT, 'styles.css'));
console.log('assets linked, styles.css copied');

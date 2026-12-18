// Receives the baked planting from the page and writes assets/nearfield-{high,low}.bin.gz.
//
// The bee-scale planting takes seconds to grow on a desktop and over a minute on a
// phone, so the page loads it pre-built, but only when the bake's key matches the
// import map's stamps (src/explore/nearfield.js). After any change under src/world,
// geometry, core, creatures or materials (or the explore modules listed there):
//
//   1. node tools/cachebust.mjs            stamp the modules (this sets the key)
//   2. node tools/bake-receive.mjs         leave it running
//   3. serve this folder and open, once for each tier,
//        index.html?mode=fly&bake=0&quality=high&garden=fresh
//        index.html?mode=fly&bake=0&quality=low&garden=fresh
//      then run in the console (the first line grows the planting at once: in a window that is
//      not in view the page's own frames do not run, and it would never finish by itself):
//        const nf = __cg.explore().nearfield, tier = __cg.explore().quality.tier === 'low' ? 'low' : 'high';
//        while (!nf.ready) nf.step(500);
//        const gz = await new Response(new Blob([nf.serializeBake(tier)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();
//        await fetch(`http://localhost:8794/nearfield-${tier}.bin.gz`, { method: 'PUT', body: gz });
//   4. node tools/bundle.mjs --publish
//
// (The original project baked with a headless browser; this does the same by hand.)
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { ROOT } from './lib.mjs';

const PORT = 8794;
http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
  const m = /^\/(nearfield-(?:high|low)\.bin\.gz)$/.exec(req.url || '');
  if (req.method !== 'PUT' || !m) { res.writeHead(404); res.end('no'); return; }
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const buf = Buffer.concat(chunks);
    if (buf.length < 1000 || buf[0] !== 0x1f || buf[1] !== 0x8b) { res.writeHead(400); res.end('not gzip'); return; }
    fs.writeFileSync(path.join(ROOT, 'assets', m[1]), buf);
    console.log(`${m[1]}  ${(buf.length / 1024).toFixed(0)} KB`);
    res.writeHead(200); res.end('ok');
  });
}).listen(PORT, '127.0.0.1', () => console.log(`waiting for the bake on http://localhost:${PORT}`));

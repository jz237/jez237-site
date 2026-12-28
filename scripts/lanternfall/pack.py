#!/usr/bin/env python3
"""pack.py STAGED_DIR EMPTY_OUT_DIR : a games Worker build that needs no asset upload.

For a machine whose Cloudflare login can deploy Workers but cannot upload static assets (a cloud session: the proxy
replaces the upload token). STAGED_DIR is the output of workers/jez237-games/stage.py. Every public file the live site
does not already serve byte for byte, and all of Lanternfall, is carried inside the Worker (extra.bin) and left out of
the asset folder; every other asset is already stored at Cloudflare, so `wrangler versions upload` finds nothing to send.
Then: put the version live at 0 %, test it with the Cloudflare-Workers-Version-Overrides header, and move it to 100 %.
A later ordinary stage.py + wrangler deploy puts everything back into the asset store by itself.
"""
import hashlib, json, os, shutil, subprocess, sys
SRC, OUT = map(os.path.abspath, sys.argv[1:3]); LF = 'games/2026-12-27/lanternfall/'; ROOT = subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], text=True).strip()
pub = SRC + '/public'; files = sorted(os.path.relpath(os.path.join(d, f), pub) for d, _, fs in os.walk(pub) for f in fs if f != '_headers')
release = open(pub + '/_headers').read().split('X-Games-Release: ')[1].split()[0]
# BASE: the commit whose games files are in the asset store. Lanternfall is never taken from there.
BASE = sys.argv[3]; changed = set(subprocess.check_output(['git', '-C', ROOT, 'diff', '--name-only', '-z', BASE, release, '--', 'games'], text=True).split('\0'))
take = [f for f in files if f.startswith(LF) or f in changed]; other = [f for f in take if not f.startswith(LF)]
print('outside Lanternfall:', other)
TYPE = {'js': 'text/javascript', 'mjs': 'text/javascript', 'css': 'text/css; charset=utf-8', 'woff2': 'font/woff2', 'txt': 'text/plain; charset=utf-8', 'LICENSE': 'text/plain; charset=utf-8', 'webp': 'image/webp', 'png': 'image/png', 'jpg': 'image/jpeg', 'md': 'text/markdown; charset=utf-8', 'json': 'application/json', 'bin': 'application/octet-stream', 'mp3': 'audio/mpeg', 'wasm': 'application/wasm', 'svg': 'image/svg+xml', 'ogg': 'audio/ogg', 'glb': 'model/gltf-binary'}
index, blob = {}, bytearray()
for f in take:
    b = open(pub + '/' + f, 'rb').read(); ext = os.path.basename(f).rsplit('.', 1)[-1]
    if ext not in TYPE: sys.exit('no content type for ' + f)
    index['/' + f] = [len(blob), len(b), TYPE[ext], '"' + hashlib.md5(b).hexdigest() + '"']; blob += b
headers, on = {}, False
for line in open(pub + '/_headers'):
    if not line.startswith(' '): on = line.strip() == '/games/*'
    elif on and ':' in line: k, v = line.strip().split(':', 1); headers[k] = v.strip()
shutil.copytree(SRC, OUT, copy_function=os.link); shutil.rmtree(OUT + '/public/' + LF)
for f in other: os.unlink(OUT + '/public/' + f)
for f in ('index.js', 'wrangler.json'): os.unlink(OUT + '/' + f)
open(OUT + '/extra.bin', 'wb').write(blob)
open(OUT + '/extra.js', 'w').write("""import blob from './extra.bin';
const FILES = %s, HEADERS = %s;
export function extra(request, pathname) {
  const f = Object.hasOwn(FILES, pathname) && FILES[pathname]; if (!f || (request.method !== 'GET' && request.method !== 'HEAD')) return null;
  const headers = { ...HEADERS, 'Content-Type': f[2], ETag: f[3] };
  if ((request.headers.get('If-None-Match') || '').split(',').some(t => t.trim().replace(/^W\\//, '') === f[3])) return new Response(null, { status: 304, headers });
  return new Response(request.method === 'HEAD' ? null : new Uint8Array(blob, f[0], f[1]), { headers });
}
""" % (json.dumps(index), json.dumps(headers)))
s = open(SRC + '/index.js').read(); mark = "    if (pathname === retired+'/sw.js') {"
if s.count(mark) != 1: sys.exit('index.js has changed: the place for extra() was not found')
open(OUT + '/index.js', 'w').write("import { extra } from './extra.js';\n" + s.replace(mark, "    const added = extra(request, pathname); if (added) return added;\n" + mark))
c = json.load(open(SRC + '/wrangler.json')); c['assets']['run_worker_first'] += ['/' + LF + '*'] + ['/' + f for f in other]; c['rules'] = [{'type': 'Data', 'globs': ['**/*.bin'], 'fallthrough': True}]
if len(c['assets']['run_worker_first']) > 100: sys.exit('too many changed files outside Lanternfall for the routing rules')
json.dump(c, open(OUT + '/wrangler.json', 'w'), indent=1); print(c['vars']['GAMES_TREE'], len(index), 'files', len(blob), 'bytes in the Worker')

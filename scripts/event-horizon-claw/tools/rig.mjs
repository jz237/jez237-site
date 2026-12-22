// Browser rig (runs on a GPU worker). node tools/rig.mjs <script.mjs> [args]
import { chromium } from 'playwright-core';
import http from 'node:http'; import { readFile, mkdir } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path'; import { existsSync } from 'node:fs';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.png': 'image/png', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.woff2': 'font/woff2', '.bin': 'application/octet-stream', '.wasm': 'application/wasm' };
export async function serve(root, prefix = '/', csp = '') {
  const s = http.createServer(async (q, r) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p === '/favicon.ico') { r.writeHead(204); return r.end(); }
    if (!p.startsWith(prefix)) { r.writeHead(404); return r.end(); }
    p = normalize(p.slice(prefix.length)); if (p === '.' || p.endsWith('/')) p = join(p, 'index.html');
    let f = join(root, p); if (p.startsWith('node_modules/') && !existsSync(f)) f = join(root, '..', p);
    try { const b = await readFile(f); r.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream', 'cache-control': 'no-store', ...(csp ? { 'content-security-policy': csp } : {}) }); r.end(b); } catch { r.writeHead(404); r.end(); }
  }); await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); return { url: `http://127.0.0.1:${s.address().port}${prefix}`, close: () => s.close() };
}
export async function browser(o = {}) {
  const win = process.platform === 'win32';
  return chromium.launch({ executablePath: o.exe || process.env.CHROME || (win ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/usr/bin/google-chrome'), headless: o.headless ?? true, ignoreDefaultArgs: ['--enable-unsafe-swiftshader'],
    args: [...(win ? ['--use-angle=d3d11', '--force_high_performance_gpu'] : ['--use-gl=angle', '--use-angle=gl-egl']), '--enable-gpu', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--enable-precise-memory-info', ...(o.args || [])] });
}
export async function open(b, url, { w = 1280, h = 720, dpr = 1, touch = false } = {}) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: touch, isMobile: touch }), p = await c.newPage(), log = [];
  p.on('console', (m) => { if (m.type() !== 'debug') log.push(m.type() + ': ' + m.text().slice(0, 3000)); }); p.on('pageerror', (e) => log.push('PAGEERROR ' + e.message + '\n' + (e.stack || '').slice(0, 800)));
  p.on('response', (r) => { if (r.status() >= 400) log.push('HTTP ' + r.status() + ' ' + r.url()); });
  await p.goto(url, { waitUntil: 'load' }); return { p, log, c };
}
export { mkdir };

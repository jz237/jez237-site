// scripts/talonfall/_server.mjs — Lightweight local static HTTP server + Chrome launcher helper for Talonfall tests
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

// Playwright is not a dependency of this repository. Look for it where it is usually installed:
// TF_PLAYWRIGHT_DIR (a folder holding node_modules), the original Windows tools folder, then global installs.
function loadChromium() {
  const bases = [
    process.env.TF_PLAYWRIGHT_DIR && path.join(process.env.TF_PLAYWRIGHT_DIR, 'package.json'),
    'D:/Projects/.tmp/tf-tools/package.json',
    path.join(path.dirname(process.execPath), '..', 'lib', 'node_modules', 'x.js'),
    path.join(path.dirname(process.execPath), 'node_modules', 'x.js'),
    fileURLToPath(import.meta.url),
  ].filter(Boolean);
  for (const base of bases) {
    for (const name of ['playwright-core', 'playwright']) {
      try { return createRequire(base)(name).chromium; } catch {}
    }
  }
  throw new Error('Playwright not found. Set TF_PLAYWRIGHT_DIR to a folder whose node_modules has playwright or playwright-core.');
}
export const chromium = loadChromium();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, '..', '..');
export const GAME_DIR = path.join(REPO_ROOT, 'games', '2026-12-10', 'talonfall');
// screenshots go to TF_SHOTS if set, otherwise to a folder in the system temp directory
export const OUT_DIR = process.env.TF_SHOTS || path.join(process.env.TEMP || process.env.TMPDIR || '.', 'talonfall_shots');
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.mjs':  'application/javascript; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.mp3':  'audio/mpeg',
  '.webp': 'image/webp',
  '.png':  'image/png',
  '.svg':  'image/svg+xml',
};

export async function startStaticServer(rootDir = REPO_ROOT) {
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    let filePath = path.join(rootDir, decodeURIComponent(cleanUrl));
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(filePath).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  return {
    url: `http://127.0.0.1:${port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

export async function launchBrowser(extraArgs = []) {
  // Which browser: TF_CHROME if set, else the usual Windows Chrome if it is there, else Playwright's own Chromium
  // (Linux, macOS, cloud sessions and CI).
  const winChrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const chromePath = process.env.TF_CHROME || (fs.existsSync(winChrome) ? winChrome : undefined);
  // the v2 renderer is too heavy for software rendering: use the real GPU on Windows unless TF_SOFTWARE=1.
  // Anywhere else there is usually no GPU, so software rendering is the default (TF_SOFTWARE=0 turns it off).
  const software = process.env.TF_SOFTWARE ? process.env.TF_SOFTWARE !== '0' : process.platform !== 'win32';
  return chromium.launch({
    ...(chromePath ? { executablePath: chromePath } : {}),
    headless: true,
    args: (software
      ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox', '--mute-audio']
      : ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio']).concat(extraArgs),
  });
}

// Mock score endpoint so tests NEVER hit real worldwide leaderboards
export async function mockScoreEndpoint(page) {
  let postHits = 0;
  await page.route('https://game-scores.jez237.workers.dev/**', async (route) => {
    const req = route.request();
    if (req.method() === 'POST') {
      postHits++;
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true, rank: 1, total: 1 }) });
    } else {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify([
          { initials: 'JEZ', score: 184200, wave: 4, level: 11, phase: 1, ts: Date.now() },
          { initials: 'KST', score: 142900, wave: 3, level: 9, phase: 0, ts: Date.now() },
          { initials: 'ACE', score: 96500, wave: 2, level: 6, phase: 2, ts: Date.now() },
        ]),
      });
    }
  });
  return { getPostHits: () => postHits };
}

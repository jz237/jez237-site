// Shared by the tools: where things are, and the content stamps.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SITE = path.resolve(ROOT, '..', '..', 'demos', 'clockwork-garden');

// first 10 hex digits of the SHA-256 of the file as Git stores it (LF line ends)
export function stamp(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  return crypto.createHash('sha256').update(text).digest('hex').slice(0, 10);
}

export function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) walk(f, out);
    else if (e.name.endsWith('.js')) out.push(f);
  }
  return out;
}

// the import map's stamped src entries, sorted
export function srcStamps() {
  const imports = {};
  for (const f of walk(path.join(ROOT, 'src')).sort()) {
    const rel = './' + path.relative(ROOT, f).split(path.sep).join('/');
    imports[rel] = `${rel}?v=${stamp(f)}`;
  }
  return imports;
}

export function importMapBlock(imports) {
  const body = Object.entries(imports).map(([k, v]) => `        ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n');
  return `<script type="importmap">\n    {\n      "imports": {\n${body}\n      }\n    }\n  </script>`;
}

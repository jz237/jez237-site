// How the original boards are packed as text (written by tools/classic-convert.mjs, read by ../kit.mjs).
// A cell is [column, row, h00, h10, h01, h11] with heights in eighths of a unit and null where a corner is missing:
// 00 = min x / min z, 10 = +x, 01 = +z, 11 = both; the diagonal that splits a tile always runs from 00 to 11.
// One line per row. In a line: '.nn' skips nn columns, '*nn' repeats the last cell nn times, and any other three signs are
// a cell: its shape (corner heights relative to the first corner, from a small table) and the height of the first corner.
const SIGNS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', V = Object.fromEntries([...SIGNS].map((c, i) => [c, i]));
const two = (n) => SIGNS[n >> 6] + SIGNS[n & 63], num = (s, k) => V[s[k]] * 64 + V[s[k + 1]];
/** cells -> { shapes: 'a,b,c;..', rows: 'line/line/..' }. shapes may be shared between several lists (the frames). */
export function pack(cells, shapes = []) {
  const rows = [], by = new Map(); for (const c of cells) { if (!by.has(c[1])) by.set(c[1], []); by.get(c[1]).push(c); }
  for (let z = 0; z <= Math.max(...by.keys()); z++) {
    let s = '', x = 0, last = '', n = 0; const flush = () => { if (n) s += n > 1 ? '*' + two(n) : last; n = 0; };
    for (const c of (by.get(z) || []).sort((a, b) => a[0] - b[0])) {
      const k = c.slice(3).map((h) => (h === null ? 'x' : h - c[2])).join(','); let i = shapes.indexOf(k); if (i < 0) i = shapes.push(k) - 1; if (i > 63) throw new Error('more shapes than signs');
      const t = SIGNS[i] + two(c[2]); if (c[0] > x) { flush(); s += '.' + two(c[0] - x); last = ''; } if (t === last) n++; else { flush(); s += t; last = t; } x = c[0] + 1;
    }
    flush(); rows.push(s);
  }
  return { shapes, rows: rows.join('/') };
}
/** The other way round, heights in units. */
export function unpack(rows, shapes) {
  const S = shapes.split(';').map((s) => s.split(',').map((v) => (v === 'x' ? null : +v))), out = [];
  rows.split('/').forEach((s, z) => { let x = 0, last = null; for (let k = 0; k < s.length; k += 3) { const n = num(s, k + 1), put = () => out.push([x++, z, last.h / 8, ...last.s.map((d) => (d === null ? null : (last.h + d) / 8))]); if (s[k] === '.') x += n; else if (s[k] === '*') for (let i = 0; i < n; i++) put(); else { last = { s: S[V[s[k]]], h: n }; put(); } } });
  return out;
}

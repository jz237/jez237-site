// node scripts/lanternfall/same-rock.mjs OLD [hollows, as 0,1,7] : is what the page knows of the rock still what it was before somebody made it faster?
// OLD is the folder of an older copy of the game, the one with js in it (git archive COMMIT games/2026-12-27/lanternfall | tar -x -C somewhere; 2de50f75~1 is 1.6.0). For each hollow the rock is built once, and then the old and the new js/world/field.js and sight.js work on copies of it:
//   1. a look from every way, every room and forty places anywhere: the same cells seen, down to the last share, and the same balls in view   2. seventy cuts and fills, large and small, each with a look after it: the same answer, the same rock, the same sight
// Prints what differs and what both cost, and ends with ok.
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), rel = 'games/2026-12-27/lanternfall', now = path.join(here, '../..', rel), arg = process.argv[2]; if (!arg) { console.log('usage: same-rock.mjs FOLDER [hollows]'); process.exit(2); }
const old = path.resolve(arg);
const get = (root, f) => import(pathToFileURL(path.join(root, 'js', f))), side = async root => ({ ...await get(root, 'core/noise.js'), ...await get(root, 'world/field.js'), ...await get(root, 'world/sight.js') }), A = await side(old), B = await side(now);
const { HOLLOWS, compileLevel } = await get(now, 'world/levels.js'); let done; globalThis.self = globalThis; globalThis.onmessage = null; globalThis.postMessage = m => { if (m.type === 'ready') done(m); }; await get(now, 'world/worker.js'); const D = (await get(now, 'world/land/string.js')).default;
const differ = (a, b) => { let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; }, unlike = (a, b) => a.all !== b.all || a.at !== b.at || !a.all && (a.count !== b.count || differ(a.v, b.v) || differ(a.own, b.own) || a.mips.some((m, l) => differ(m.d, b.mips[l].d))) ? 1 : 0, ms = v => v.toFixed(0).padStart(5);
let bad = 0;
for (const h of (process.argv[3] || '0,3,8,13,14').split(',').map(Number)) {
  const L = compileLevel(HOLLOWS[h]), built = new Promise(r => done = r); globalThis.onmessage({ data: { type: 'build', level: { ...L, open: undefined } } }); const rock = await built; let s = h * 77 + 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647;
  const [fa, fb] = [A, B].map(({ Field, seedNoise }) => { seedNoise(L.seed); const f = new Field(L.n, L.vox, L.origin, rock.field.slice(), new Uint8Array(rock.field.length)); f.protect = L.protect || []; if (L.land) f.core = D.core; return f; }), a = new A.Sight(fa), b = new B.Sight(fb), T = [0, 0, 0, 0];
  const look = e => { let t = performance.now(); a.look(e); T[0] += performance.now() - t; t = performance.now(); b.look(e); T[1] += performance.now() - t; return unlike(a, b); };
  let eyes = [...L.edges.flatMap(e => e.pts.filter((_, i) => !(i % 2))), ...L.nodeList.flatMap(n => Array.from({ length: 6 }, () => n.pos.map(v => v + (rnd() * 2 - 1) * n.r * 1.1))), ...Array.from({ length: 40 }, () => L.origin.map((o, k) => o + rnd() * L.size[k]))], looks = 0; for (const e of eyes) looks += look({ x: e[0], y: e[1], z: e[2] }); const first = T.slice(0, 2);
  let balls = 0; for (const e of eyes.slice(0, 60)) { const q = { x: e[0], y: e[1], z: e[2] }; a.look(q); b.look(q); for (let i = 0; i < 200; i++) { const p = L.origin.map((o, k) => o + (rnd() * 1.1 - .05) * L.size[k]), r = .3 + rnd() ** 3 * 60; if (a.sees(...p, r) !== b.sees(...p, r)) balls++; } }
  let answers = 0, after = 0; for (let i = 0; i < 70; i++) {
    const n = L.nodeList[rnd() * L.nodeList.length | 0], p = n.pos.map(v => v + (rnd() * 2 - 1) * n.r * 1.2), op = { x: p[0], y: p[1], z: p[2], r: i % 9 ? 2 + rnd() * 8 : 24, bare: i % 5 === 0 }; if (!(i % 3)) op.rough = .3 + rnd() * .5; if (i % 4 === 3) op.fill = 1;
    let t = performance.now(); const ra = fa.edit({ ...op }); T[2] += performance.now() - t; t = performance.now(); const rb = fb.edit({ ...op }); T[3] += performance.now() - t; if (JSON.stringify(ra) !== JSON.stringify(rb)) answers++; if (ra?.lo) { a.open(ra.lo, ra.hi); b.open(rb.lo, rb.hi); } after += look({ x: p[0] + rnd() * 4, y: p[1] + rnd() * 4, z: p[2] + rnd() * 4 });
  }
  const cells = differ(fa.d, fb.d), cuts = differ(fa.cut, fb.cut), wrong = looks + balls + answers + after + cells + cuts; bad += wrong; console.log(`hollow ${h} ${L.id}: ${eyes.length} looks, ${looks} differ, ${balls} of 12000 balls,${ms(first[0])} ->${ms(first[1])} ms | 70 cuts and fills, ${answers} answers, ${cells} cells, ${cuts} marks and ${after} looks differ,${ms(T[2])} ->${ms(T[3])} ms${wrong ? '  <<<<' : ''}`);
}
console.log(bad ? 'NOT THE SAME' : 'ok'); process.exit(bad ? 1 : 0);

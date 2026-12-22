import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir, readFile, readdir, stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const SLOW = Number(process.env.STUDIO_SLOW) || 1;   // multiplies every wait: CI's small runners render several times slower

const url = process.env.STUDIO_URL || 'http://127.0.0.1:8791/demos/anatomy-studio/';
const shots = process.env.STUDIO_SHOTS || path.join(tmpdir(), 'anatomy-studio-validation'); await mkdir(shots, {recursive: true});
const HERE = path.dirname(fileURLToPath(import.meta.url)), DEMO = path.resolve(HERE, '../../demos/anatomy-studio');
const manifest = JSON.parse(await readFile(path.join(DEMO, 'manifest.json'), 'utf8'));
const MAX = 25 * 1024 * 1024;

// ---- static checks on the built assets
assert.ok(manifest.pieces.length >= 1400 && manifest.pieces.length <= 2600, `piece count ${manifest.pieces.length}`);
assert.ok(manifest.stats.triangles <= 5.2e6, `triangles ${manifest.stats.triangles}`);
for (const f of manifest.files) { const s = await stat(path.join(DEMO, f.path)); assert.equal(s.size, f.bytes, `${f.id} bytes drifted from manifest`); assert.ok(s.size < MAX, `${f.id} exceeds the 25 MiB Cloudflare Pages limit`); }
for (const f of manifest.files.filter(f => f.hi)) { const s = await stat(path.join(DEMO, f.hi.path)); assert.equal(s.size, f.hi.bytes, `${f.id} hi bytes drifted`); assert.ok(s.size < MAX, `hi/${f.id} exceeds 25 MiB`); }
assert.ok(manifest.stats.hiTriangles > manifest.stats.triangles * 1.5, 'full tier carries more detail');
for (const name of ['Liver', 'Stomach', 'Spleen', 'Kidney']) assert.equal(manifest.pieces.find(p => p.name === name).region, 'abdomen', `${name} is filed under the abdomen`);
// budgets: download size must not creep (budget.json says what each number is)
const budget = JSON.parse(await readFile(path.join(HERE, 'budget.json'), 'utf8'));
const textBytes = async dir => { let n = 0; for (const f of await readdir(dir)) if (/\.(js|css|html)$/.test(f)) n += (await readFile(path.join(dir, f), 'utf8')).replace(/\r\n/g, '\n').length; return n; };
const treeBytes = async dir => { let n = 0; for (const e of await readdir(dir, {withFileTypes: true})) n += e.isDirectory() ? await treeBytes(path.join(dir, e.name)) : (await stat(path.join(dir, e.name))).size; return n; };
const sizes = {codeBytes: await textBytes(DEMO), vendorBytes: await treeBytes(path.join(DEMO, 'vendor')), coreStageBytes: manifest.stages.core.reduce((n, id) => n + manifest.files.find(f => f.id === id).bytes, 0), baseModelBytes: manifest.files.reduce((n, f) => n + f.bytes, 0)};
for (const [k, v] of Object.entries(sizes)) assert.ok(v <= budget[k], `${k} is ${v.toLocaleString()}, over its budget of ${budget[k].toLocaleString()} (${budget[k + 'Note']})`);
const ids = new Set(manifest.pieces.map(p => p.id)); assert.equal(ids.size, manifest.pieces.length, 'piece ids must be unique');
const direct = Object.entries(manifest.stats.descriptionRules).filter(([r]) => !['parent', 'path', 'none'].includes(r)).reduce((a, [, n]) => a + n, 0);
assert.ok(direct / manifest.pieces.length >= .85, `direct description coverage ${(direct / manifest.pieces.length * 100).toFixed(1)}%`);
for (const [id, min] of Object.entries({heart: 30, lungs: 25, spine: 55, brain: 60, skull: 60, eye: 10, hand: 35, knee: 15, ribcage: 45, digestive: 40, urinary: 10, face: 30, aorta: 60, pelvis: 10, shoulder: 14, larynx: 28, foot: 38})) assert.ok(manifest.assemblies[id].length >= min, `${id} assembly has ${manifest.assemblies[id].length} members`);
console.log(`static: ${manifest.pieces.length} pieces, ${manifest.stats.triangles.toLocaleString()} triangles, ${(manifest.stats.bytes / 1048576).toFixed(1)} MB, ${(direct / manifest.pieces.length * 100).toFixed(1)}% direct descriptions`);

// ---- browser checks (software WebGL on Linux without a GPU)
const args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl', '--disable-gpu-sandbox'];
const browser = await chromium.launch({executablePath: process.env.CHROME_PATH || undefined, headless: true, args}); { const open = browser.newPage.bind(browser); browser.newPage = async options => { const p = await open(options); p.setDefaultTimeout(30000 * SLOW); return p; }; }
const errors = []; const page = await browser.newPage({viewport: {width: 1280, height: 860}, deviceScaleFactor: 1});
const infos = []; page.on('pageerror', e => errors.push(e.message)); const thirdParty = /googletagmanager|google-analytics|gstatic|doubleclick/; page.on('console', m => { if (m.type() === 'error') { if (!thirdParty.test(m.text())) errors.push(`console: ${m.text()}`); } else if (!/Failed to load/.test(m.text())) infos.push(`${m.type()}: ${m.text()}`); });
page.on('response', r => { if (r.status() >= 400 && r.url().startsWith(new URL(url).origin) && r.url().includes('anatomy-studio')) errors.push(`${r.status()} ${r.url()}`); });
const read = () => page.evaluate(() => window.anatomyStudio.getState());
const ready = p => p.waitForFunction(() => document.body.dataset.ready === 'true', null, {timeout: 240000 * SLOW});
const settled = (amount, p = page) => p.waitForFunction(v => window.anatomyStudio.getState().amount === v, amount, {timeout: 60000 * SLOW});
const full = (p = page) => p.waitForFunction(() => window.anatomyStudio.getState().stage === 'detail' && !window.anatomyStudio.getState().loading, null, {timeout: 240000 * SLOW});
const moved = (min = .01) => page.evaluate(m => window.anatomyStudio.getParts().every(p => Math.hypot(...p.position.map((v, i) => v - p.base[i])) > m || (!p.inAssembly && window.anatomyStudio.getState().assembly)), min);
const restored = () => page.evaluate(() => window.anatomyStudio.getParts().every(p => p.position.every((v, i) => v === p.base[i])));
try {
 await page.goto(`${url}?quality=verify&stage=full`); await ready(page); await full();
 const BODY = manifest.pieces.length; const ORGANS = manifest.pieces.filter(p => (['skeletal', 'visceral', 'heart', 'brain', 'lymphoid', 'vessels', 'nerves'].includes(p.file) || (p.file === 'regions' && p.name === 'Regions of face')) && !/external genitalia/i.test(p.path || '') && p.name !== 'Greater omentum').length;
 const whole = async () => (await read()).mode === 'organs' ? ORGANS : BODY;   // Organs & vessels shows the bones, organs and vessels only; every other finish shows the whole body
 let s = await read(); assert.equal(s.pieces, manifest.pieces.length);
 assert.ok(s.draw.calls > 0 && s.draw.calls <= budget.drawCalls, `draw calls ${s.draw.calls} within ${budget.drawCalls}`); assert.ok(s.draw.triangles <= budget.triangles, `triangles drawn ${s.draw.triangles} within ${budget.triangles}`);
 assert.equal(s.flow.on, false, 'blood flow waits to be asked for'); assert.equal(s.vitals.monitor, false, 'so does the monitor');
 assert.equal(s.mode, 'xray', 'studio opens in X-ray'); assert.equal(s.visible, BODY); assert.deepEqual([...s.files].sort(), manifest.files.map(f => f.id).sort());
 await page.waitForTimeout(400); s = await read(); assert.ok(s.triangles > manifest.stats.triangles * .5 && s.triangles <= manifest.stats.triangles * 1.05, `rendered triangles ${s.triangles}`);
 await page.screenshot({path: path.join(shots, 'assembled.png')});
 // explode: visible intermediate motion, every piece moves, skeleton barely moves, exact reassembly
 await page.locator('#explode-button').click(); await page.waitForFunction(() => window.anatomyStudio.getState().amount > 0, null, {timeout: 30000 * SLOW}); s = await read(); assert.ok(s.amount > 0 && s.amount <= 1, 'explosion animates from the assembled state'); await settled(1);
 assert.ok(await moved(.01), 'every piece must move'); const skel = await page.evaluate(() => window.anatomyStudio.getParts().filter(p => p.file === 'skeletal').map(p => Math.hypot(...p.position.map((v, i) => v - p.base[i])))); assert.ok(Math.max(...skel) < .45, 'skeleton stays near the axis');
 await page.screenshot({path: path.join(shots, 'exploded.png')});
 await page.locator('#reset').click(); await settled(0); assert.ok(await restored(), 'reassembly must restore exact positions'); assert.equal((await read()).visible, await whole());
 // nested assemblies: isolation, framing, primary members separated
 for (const id of Object.keys(manifest.assemblies)) {
  await page.locator(`[data-assembly="${id}"]`).click(); await page.waitForFunction(a => window.anatomyStudio.getState().assembly === a, id, {timeout: 60000 * SLOW}); await settled(1); await page.waitForTimeout(1200);
  s = await read(); assert.equal(s.assembly, id); assert.equal(s.visible, manifest.assemblies[id].length, `${id}: only members visible`);
  const a = await page.evaluate(x => window.anatomyStudio.getAssembly(x), id); assert.equal(a.members.length, manifest.assemblies[id].length);
  const framed = a.rectangles.filter(r => a.framed.includes(r.id)); const inside = framed.filter(r => r.min.every(v => v >= -1) && r.max.every(v => v <= 1)).length; assert.ok(inside >= framed.length * .9, `${id}: ${inside}/${framed.length} framed members inside the frame`);
  const prim = a.rectangles.filter(r => a.primary.includes(r.id)); let bad = 0;
  for (let i = 0; i < prim.length; i++) for (let j = i + 1; j < prim.length; j++) { const p = prim[i], q = prim[j]; const d = Math.hypot(...p.center.map((v, k) => v - q.center[k])); const ox = Math.max(0, Math.min(p.max[0], q.max[0]) - Math.max(p.min[0], q.min[0])), oy = Math.max(0, Math.min(p.max[1], q.max[1]) - Math.max(p.min[1], q.min[1])); const area = ox * oy, small = Math.min((p.max[0] - p.min[0]) * (p.max[1] - p.min[1]), (q.max[0] - q.min[0]) * (q.max[1] - q.min[1])); if (d < .02 || (small > 0 && area / small > .6)) bad++; }
  await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({path: path.join(shots, `assembly-${id}.png`)});
  assert.ok(bad <= Math.max(2, prim.length * .12), `${id}: ${bad} primary pairs still overlap`);
  await page.locator('#leave-assembly').click(); await page.waitForFunction(() => window.anatomyStudio.getState().assembly === null); await settled(0); assert.equal((await read()).visible, await whole()); assert.ok(await restored(), `${id}: leaving restores positions`);
 }
 // zoom detail: a piece that fills the view swaps to the full-resolution tier and back (a brain piece: the skeleton and heart ship at full resolution and have no detail file)
 const camSettled = () => page.waitForFunction(() => !window.anatomyStudio._camera().tween, null, {timeout: 30000 * SLOW});
 await page.evaluate(() => window.anatomyStudio.setDetail(true)); await page.locator('#part-list').selectOption('brain/white-matter-of-telencephalon-l'); await page.locator('#isolate').click(); await page.waitForTimeout(300); await camSettled();
 await page.evaluate(() => window.anatomyStudio.loadHi('brain')); await page.waitForFunction(() => window.anatomyStudio.getState().hiFiles.includes('brain'), null, {timeout: 120000 * SLOW}); await page.evaluate(() => window.anatomyStudio.lodPass());
 const lv = await page.evaluate(() => window.anatomyStudio.getParts().find(p => p.id === 'brain/white-matter-of-telencephalon-l')); if (lv.lod !== 'hi') { const diag = await page.evaluate(() => ({state: window.anatomyStudio.getState(), radius: window.anatomyStudio._radius('brain/white-matter-of-telencephalon-l'), camera: window.anatomyStudio._camera(), lv: window.anatomyStudio.getParts().find(p => p.id === 'brain/white-matter-of-telencephalon-l')})); console.log('LOD DIAG', JSON.stringify(diag), '\n', infos.slice(-14).join('\n')); }
 assert.equal(lv.lod, 'hi', 'zoomed piece uses the full tier'); assert.ok(lv.triangles > manifest.pieces.find(p => p.id === 'brain/white-matter-of-telencephalon-l').triangles, 'full tier adds triangles over the base tier');
 await page.locator('#clear').click(); await page.locator('#reset').click(); await settled(0); await page.waitForTimeout(300); await camSettled(); await page.evaluate(() => window.anatomyStudio.lodPass()); assert.equal((await page.evaluate(() => window.anatomyStudio.getParts().find(p => p.id === 'brain/white-matter-of-telencephalon-l'))).lod, 'lo', 'far piece returns to the base tier'); await page.evaluate(() => window.anatomyStudio.setDetail(false));
 // paired study: the Right toggle swaps to the mirrored member set of the same size
 await page.locator('[data-assembly="hand"]').click(); await page.waitForFunction(() => window.anatomyStudio.getState().assembly === 'hand'); await settled(1);
 const left = await page.evaluate(() => window.anatomyStudio.getAssembly('hand')); await page.locator('[data-side="R"]').click(); await page.waitForFunction(() => window.anatomyStudio.getState().assemblySide === 'R'); await settled(1);
 const right = await page.evaluate(() => window.anatomyStudio.getAssembly('hand')); assert.equal(right.members.length, left.members.length, 'right hand has the same piece count'); assert.ok(right.members.every(id => id.endsWith('-r')) && left.members.every(id => id.endsWith('-l')), 'sides swap'); assert.equal((await read()).visible, right.members.length);
 await page.waitForFunction(() => window.anatomyStudio.getParts().filter(p => p.inAssembly).every(p => Math.hypot(...p.position.map((v, i) => v - p.base[i])) > .005), null, {timeout: 30000 * SLOW}).catch(() => assert.fail('right hand explodes')); await page.waitForTimeout(1500); await page.evaluate(() => window.scrollTo(0, 0)); await page.screenshot({path: path.join(shots, 'assembly-hand-right.png')});
 await page.locator('#leave-assembly').click(); await page.waitForFunction(() => window.anatomyStudio.getState().assembly === null); await settled(0); assert.ok(await restored());
 // filters, search, isolate, finish modes, labels, sequence, keyboard
 await page.locator('#system').selectOption('heart'); assert.equal((await read()).visible, manifest.files.find(f => f.id === 'heart').pieces);
 await page.locator('#system').selectOption('all'); await page.locator('#search').fill('femur');
 const matches = await page.locator('#part-list option').allTextContents(); assert.ok(matches.length > 2 && matches.length < 40 && matches.slice(1).every(l => l.toLowerCase().includes('femur')));
 await page.locator('#search').fill('no-such-piece'); assert.equal(await page.locator('#part-list option').count(), 1); await page.locator('#search').fill('');
 await page.locator('#part-list').selectOption('visceral/liver'); await page.locator('#isolate').click(); await page.waitForTimeout(1100); assert.equal((await read()).visible, 1); assert.ok((await read()).selected.startsWith('Liver'));
 await page.waitForFunction(() => /liver/i.test(document.getElementById('part-description').textContent), null, {timeout: 20000 * SLOW});
 await page.screenshot({path: path.join(shots, 'isolated.png')}); await page.locator('#clear').click(); assert.equal((await read()).visible, await whole());
 for (const mode of ['skin', 'realistic', 'organs', 'coded', 'clay', 'xray']) { await page.locator(`[data-mode="${mode}"]`).click(); assert.equal((await read()).mode, mode); if (mode === 'organs') { const v = await page.evaluate(() => window.anatomyStudio.getParts().filter(p => p.visible).map(p => p.file)); const shown = new Set(v); assert.equal(await page.evaluate(() => window.anatomyStudio.getParts().filter(p => p.visible && p.file === 'visceral' && /penis/i.test(p.name)).length), 0, 'Organs & vessels hides the penis but keeps its veins'); assert.ok(v.length > 300 && ['skeletal', 'visceral', 'heart', 'brain', 'vessels', 'lymphoid', 'nerves', 'regions'].every(f => shown.has(f)) && ['muscular', 'joints'].every(f => !shown.has(f)) && v.filter(f => f === 'regions').length === manifest.pieces.filter(p => p.name === 'Regions of face').length && !(await page.evaluate(() => window.anatomyStudio.getParts().some(p => p.visible && p.name === 'Greater omentum'))), 'Organs & vessels shows exactly the organ and vessel files'); } }
 await page.locator('#label-toggle').click(); await page.waitForFunction(() => document.querySelectorAll('.landmark:not([hidden])').length >= 4, null, {timeout: 30000 * SLOW}); await page.locator('#label-toggle').click();
 await page.locator('#animate').click(); await page.waitForFunction(() => window.anatomyStudio.getState().target > .1, null, {timeout: 90000 * SLOW}); await page.locator('#animate').click(); await page.locator('#reset').click(); await settled(0);
 await page.locator('#viewport').focus(); await page.keyboard.press('e'); await settled(1); await page.keyboard.press('r'); await settled(0);
 await page.keyboard.press('h'); await page.waitForFunction(() => window.anatomyStudio.getState().assembly === 'heart'); await page.keyboard.press('Escape'); await page.waitForFunction(() => window.anatomyStudio.getState().assembly === null); await settled(0);
 // shortcuts with a button focused, typed search, key facts, hide, cross-section, quiz, tour, shareable links and Back
 const modeBefore = (await read()).mode;
 await page.locator('#explode-button').click(); await settled(1); await page.keyboard.press('e'); await settled(0);   // focus is still on the button
 await page.locator('#search').fill('sartorius'); await page.locator('#results button').first().click(); await page.waitForFunction(() => (window.anatomyStudio.getState().selected || '').startsWith('Sartorius'), null, {timeout: 60000 * SLOW});
 await page.waitForFunction(() => document.querySelectorAll('#part-facts dt').length >= 1, null, {timeout: 30000 * SLOW}); await page.waitForFunction(() => /piece=muscular\/sartorius/.test(location.search), null, {timeout: 10000 * SLOW});
 await page.locator('#hide').click(); s = await read(); assert.equal(s.hidden, 1); assert.equal(s.selected, null); await page.locator('#show-hidden').click(); assert.equal((await read()).hidden, 0); await page.locator('#search').fill('');
 // everyday names in search; a second finish beside the first; saving the picture
 for (const [typed, found] of [['thigh bone', 'Femur'], ['kneecap', 'Patella'], ['windpipe', 'Trachea'], ['esophagus', 'Oesophagus']]) { await page.locator('#search').fill(typed); assert.ok((await page.locator('#results button b').first().textContent()).startsWith(found), `"${typed}" finds the ${found}`); }
 await page.locator('#search').fill('');
 // a description that was cut when the model was built offers the rest; a short one does not
 await page.locator('#part-list').selectOption('skeletal/femur-l'); await page.waitForFunction(() => !document.getElementById('part-more').hidden, null, {timeout: 30000 * SLOW}); assert.ok(/^Read more about femur/.test(await page.locator('#part-more').textContent()) && (await page.locator('#part-more').getAttribute('href')).startsWith('https://'));
 await page.locator('#part-list').selectOption('joints/intervertebral-disc-t6-t7'); await page.waitForFunction(() => /intervertebral disc/i.test(document.getElementById('part-title').textContent) && document.getElementById('part-more').hidden, null, {timeout: 30000 * SLOW}); await page.locator('#clear').click();
 // where a name comes from; a note pinned to a piece is cleaned, drawn as a label and carried in the link; measuring between two points
 await page.locator('#part-list').selectOption('skeletal/scaphoid-bone-l'); await page.waitForFunction(() => /boat/.test(document.getElementById('part-origin').textContent), null, {timeout: 30000 * SLOW});
 await page.locator('#pin-text').fill('Most often broken | wrist~bone'); await page.locator('#pin-save').click(); await page.waitForFunction(() => /pins=skeletal\/scaphoid-bone-l~Most/.test(decodeURIComponent(location.search)), null, {timeout: 30000 * SLOW});
 s = await read(); assert.deepEqual(s.pins, [['skeletal/scaphoid-bone-l', 'Most often broken wrist bone']]); assert.equal(await page.locator('.landmark-pin').count(), 1);
 await page.locator('#pin-text').fill(''); await page.locator('#pin-save').click(); assert.deepEqual((await read()).pins, [], 'an empty note unpins'); await page.locator('#clear').click();
 await page.locator('#measure').click(); await page.locator('[data-view="front"]').click(); await page.evaluate(() => window.anatomyStudio._advance(2));
 const span = await page.evaluate(() => { const A = window.anatomyStudio, c = document.querySelector('#viewport canvas').getBoundingClientRect(); const hits = [.24, .42].map(y => A.measureAt(c.left + c.width * .5, c.top + c.height * y)); A._advance(.1); return {hits, ...A.getState().measure, label: document.getElementById('measure-label').textContent}; });
 assert.ok(span.points === 2 && span.metres > .05 && span.metres < 1.2 && /\d (mm|cm)$/.test(span.label), `two points on the body are a sensible distance apart (${JSON.stringify(span)})`);
 await page.locator('#measure').click(); assert.equal((await read()).measure.points, 0); assert.equal((await read()).selected, null, 'measuring does not select'); await page.locator('[data-view="hero"]').click();
 await page.locator('#compare').selectOption('clay'); await page.waitForFunction(() => window.anatomyStudio.getState().compare === 'clay'); assert.equal(await page.locator('#compare-handle').isVisible(), true); await page.locator('#compare-handle').focus(); await page.keyboard.press('ArrowRight');
 await page.locator('#compare').selectOption('off'); assert.equal((await read()).compare, null); assert.equal(await page.locator('#compare-handle').isVisible(), false);
 { const [download] = await Promise.all([page.waitForEvent('download', {timeout: 120000 * SLOW}), page.locator('#save-image').click()]); assert.ok(/^anatomy-studio-.*\.png$/.test(download.suggestedFilename()), 'Save image downloads a PNG'); }
 await page.locator('[data-layer="vessels"]').uncheck(); s = await read(); assert.deepEqual(s.off, ['vessels']); assert.equal(s.visible, (await page.evaluate(() => window.anatomyStudio.getParts().filter(p => p.file !== 'vessels' && p.visible).length))); assert.ok(s.visible < BODY, 'an unchecked system is hidden');
 await page.waitForFunction(() => /hide=vessels/.test(location.search), null, {timeout: 10000 * SLOW}); await page.locator('[data-layer="vessels"]').check(); await page.waitForFunction(() => window.anatomyStudio.getState().off.length === 0);
 await page.locator('#section-axis').selectOption('sagittal'); assert.equal((await read()).section.axis, 'sagittal'); await page.locator('#section-flip').click(); assert.equal((await read()).section.flip, true); await page.locator('#section-axis').selectOption('off'); assert.equal((await read()).section.axis, 'off');
 await page.locator('#quiz-start').click(); s = await read(); assert.ok(s.quiz.active && s.quiz.target, 'quiz asks for a piece'); await page.locator('#quiz-skip').click(); { const q = (await read()).quiz; assert.ok(q.locked || q.asked === s.quiz.asked + 1, `Show me reveals the answer (or, on a slow renderer, has already moved on to the next question): ${JSON.stringify(q)}`); } await page.locator('#quiz-start').click(); assert.equal((await read()).quiz.active, false);
 await page.locator('#tour-body').click(); await page.waitForFunction(() => window.anatomyStudio.getState().tour.active); await page.locator('#tour-next').click(); await page.waitForFunction(() => window.anatomyStudio.getState().system === 'skeletal', null, {timeout: 30000 * SLOW});
 await page.keyboard.press('Escape'); await page.waitForFunction(() => !window.anatomyStudio.getState().tour.active && window.anatomyStudio.getState().system === 'all');
 await page.evaluate(() => window.anatomyStudio.enterAssembly('knee', 'R')); await page.waitForFunction(() => /assembly=knee&side=R/.test(location.search), null, {timeout: 30000 * SLOW}); await page.goBack(); await page.waitForFunction(() => window.anatomyStudio.getState().assembly === null, null, {timeout: 30000 * SLOW});
 // a borrowed description says whose it is; one system can be pulled apart on its own; arrow keys orbit; the naming quiz; capped sections
 await page.locator('#search').fill('posterior cells of ethmoid'); await page.locator('#results button').first().click(); await page.waitForFunction(() => !document.getElementById('part-about').hidden && /Ethmoid bone/.test(document.getElementById('part-about').textContent), null, {timeout: 30000 * SLOW}); await page.locator('#search').fill(''); await page.locator('#clear').click();
 await page.locator('#explode-only').selectOption('heart'); await page.locator('#explode-button').click(); await settled(1);
 assert.deepEqual(await page.evaluate(() => { const ps = window.anatomyStudio.getParts(), moved = p => Math.hypot(...p.position.map((v, i) => v - p.base[i])) > .005; return [ps.filter(p => p.file === 'heart').every(moved), ps.filter(p => p.file !== 'heart').some(moved)]; }), [true, false], 'only the chosen system separates');
 await page.locator('#reset').click(); await settled(0); assert.equal((await read()).only, 'all');
 const camBefore = await page.evaluate(() => window.anatomyStudio._camera().position); await page.locator('#viewport').focus(); await page.keyboard.press('ArrowLeft'); await page.keyboard.press('+');
 assert.ok(Math.hypot(...(await page.evaluate(() => window.anatomyStudio._camera().position)).map((v, i) => v - camBefore[i])) > .1, 'arrow keys and + move the camera');
 await page.locator('#quiz-mode').selectOption('name'); await page.locator('#quiz-start').click(); s = await read(); assert.equal(s.quiz.options.length, 4); assert.equal(s.visible, 1, 'the piece to name is shown alone'); assert.equal(await page.locator('#part-title').textContent(), 'Which piece is this?'); assert.equal(await page.locator('#part-list').inputValue(), '', 'the piece list does not give the answer away');
 await page.locator('#quiz-options button', {hasText: manifest.pieces.find(p => p.id === s.quiz.target).name}).first().click(); assert.equal((await read()).quiz.found, 1); await page.locator('#quiz-end').click(); assert.equal((await read()).quiz.active, false);
 // the other two games: which system a piece belongs to, and naming against the clock; results are kept per system
 await page.locator('#quiz-mode').selectOption('system'); await page.locator('#quiz-start').click(); s = await read(); assert.equal(s.quiz.mode, 'system'); assert.equal(s.quiz.options.length, 4); assert.ok(s.quiz.options.includes(s.quiz.answer), 'the right system is among the four');
 await page.locator('#quiz-options button', {hasText: s.quiz.answer}).first().click(); assert.equal((await read()).quiz.found, 1); await page.locator('#quiz-end').click();
 await page.locator('#quiz-mode').selectOption('timed'); await page.locator('#quiz-start').click(); assert.ok(/60 S LEFT/.test(await page.locator('#quiz-eyebrow').textContent())); await page.evaluate(() => window.anatomyStudio.quizTick(61));
 assert.equal((await read()).quiz.active, false, 'a timed round ends by itself'); assert.ok(/named in 60 seconds/.test(await page.locator('#quiz-note').textContent())); assert.ok(await page.locator('#quiz-progress meter').count() >= 1, 'progress is shown per system'); await page.locator('#quiz-mode').selectOption('find');
 await page.locator('#section-axis').selectOption('sagittal'); await page.waitForFunction(() => { const x = window.anatomyStudio.getState(); return x.section.tested >= x.pieces; }, null, {timeout: 240000 * SLOW}); s = await read(); assert.ok(s.section.closed > 500, 'about half the pieces are watertight'); await page.waitForFunction(() => window.anatomyStudio.getState().section.capped > 0, null, {timeout: 120000 * SLOW}); await page.locator('#section-axis').selectOption('off'); assert.equal((await read()).section.capped, 0);
 const drawn = (await read()).rendered; await page.waitForFunction(v => window.anatomyStudio.getState().rendered > v + 3, drawn, {timeout: 180000 * SLOW});   // let the software renderer settle after the material changes
 await page.evaluate(m => window.anatomyStudio.setMode(m), modeBefore); await page.locator('#reset').click(); await settled(0);
 // all-parts board: every tile in frame, no overlaps, at several viewports
 await page.locator('#all-parts').click({timeout: 180000 * SLOW}); await page.waitForFunction(() => window.anatomyStudio.getState().board, null, {timeout: 180000 * SLOW});   // generous: the software renderer is slow with the X-ray finish's many see-through layers
 const checkBoard = async count => { await page.waitForTimeout(250); const rects = await page.evaluate(() => window.anatomyStudio.getBoardRectangles()); assert.equal(rects.length, count); for (const r of rects) assert.ok(r.min.every(v => v >= -1) && r.max.every(v => v <= 1), `tile ${r.id} outside frame`); for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const a = rects[i], b = rects[j]; assert.ok(a.max[0] <= b.min[0] || b.max[0] <= a.min[0] || a.max[1] <= b.min[1] || b.max[1] <= a.min[1], `tiles ${a.id}, ${b.id} overlap`); } assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false); };
 await checkBoard(BODY); await page.screenshot({path: path.join(shots, 'all-parts.png')});
 await page.locator('#system').selectOption('brain'); await checkBoard(manifest.files.find(f => f.id === 'brain').pieces); await page.locator('#system').selectOption('all');
 for (const size of [{width: 390, height: 844}, {width: 900, height: 600}]) { await page.setViewportSize(size); await checkBoard(BODY); }
 await page.locator('#return-body').click(); assert.equal((await read()).board, false);
 // mobile layout and deep link
 await page.setViewportSize({width: 390, height: 844}); await page.waitForTimeout(800); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'no mobile horizontal overflow'); await page.screenshot({path: path.join(shots, 'mobile.png'), fullPage: true});
 await page.goto(`${url}?quality=verify&assembly=lungs`); await ready(page); await page.waitForFunction(() => window.anatomyStudio.getState().assembly === 'lungs', null, {timeout: 120000 * SLOW}); await settled(1); assert.equal((await read()).visible, manifest.assemblies.lungs.length); await page.screenshot({path: path.join(shots, 'lungs-mobile.png')});
 s = await read(); assert.ok(s.pieces < manifest.pieces.length || s.stage === 'detail', 'mobile default stage is core (or explicitly full)');
 await page.setViewportSize({width: 1280, height: 860}); await page.goto(new URL('manual.html', url).href); assert.equal(await page.locator('h1').count(), 1); assert.ok(await page.locator('a[href*="Z-Anatomy"]').count() >= 1); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
 // reduced motion still animates a deliberate explosion
 // a link that opens straight into a view must start the studio: the view is set while the page is still loading
 for (const mode of ['skin', 'realistic', 'organs', 'coded', 'clay', 'xray']) { const p = await browser.newPage({viewport: {width: 800, height: 600}}); p.on('pageerror', e => errors.push(e.message)); await p.goto(`${url}?quality=verify&stage=core&mode=${mode}`); await p.waitForFunction(() => window.anatomyStudio?.getState().ready || !document.querySelector('#error').hidden, null, {timeout: 120000 * SLOW}); assert.ok(await p.locator('#error').isHidden(), `the studio did not start from a link with mode=${mode}`); assert.equal(await p.evaluate(() => window.anatomyStudio.getState().mode), mode); await p.close(); }
 const reduced = await browser.newPage({viewport: {width: 1024, height: 800}, reducedMotion: 'reduce'}); reduced.on('pageerror', e => errors.push(e.message)); await reduced.goto(`${url}?quality=verify&stage=core`); await ready(reduced);
 await reduced.locator('#explode-button').click(); await reduced.waitForFunction(() => window.anatomyStudio.getState().amount > 0, null, {timeout: 30000 * SLOW}); await settled(1, reduced); assert.ok(await reduced.evaluate(() => window.anatomyStudio.getParts().every(p => Math.hypot(...p.position.map((v, i) => v - p.base[i])) > .01)), 'reduced motion explosion still separates every piece');
 assert.deepEqual(errors, []);
 console.log(`PASS: ${url} — ${manifest.pieces.length} pieces across ${manifest.files.length} files, explosion, exact reassembly, ${Object.keys(manifest.assemblies).length} nested studies (${Object.entries(manifest.assemblies).map(([k, v]) => `${k} ${v.length}`).join(', ')}), budgets, filters, system checkboxes, search by everyday name, word origins, pinned notes, measuring, compare, save image, isolate, finishes, labels, sequence, keyboard, non-overlapping board at three viewports, mobile, deep links, manual, reduced motion. Screenshots: ${shots}`);
} finally { await browser.close(); }

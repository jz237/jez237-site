// Fish Health Check logic, Lab fixes of Nov 27 2026.
import test from 'node:test';
import assert from 'node:assert/strict';
import { assessDiagnosis, assessUrgency } from '../../experiments/fish-health-lab/logic.mjs';
import { carePlanFor } from '../../experiments/fish-health-lab/treatments.mjs';
import { CONDITIONS, FISH_TYPES, SYMPTOMS, BEHAVIORS } from '../../experiments/fish-health-lab/data.mjs';
import { closeupsFor, leadImageFor, fishStripFor } from '../../experiments/fish-health-lab/library-visuals.mjs';

const check = (water, fishType, sign, signs = [], extra = {}) => assessDiagnosis({ water, fishType, primarySign: sign, signs: [sign, ...signs], visualSigns: [sign], ...extra });

test('an answer is not repeated after "plus" in the reason', () => {
  for (const water of ['fresh', 'marine']) for (const fishType of ['', ...FISH_TYPES[water].map(f => f.id)]) for (const sign of SYMPTOMS) for (const b of BEHAVIORS) {
    for (const c of check(water, fishType, sign.id, [b.id]).findings) {
      const picked = c.reason.match(/^You picked “([^”]+)”/)?.[1].toLowerCase().split(' + ') || [];
      const plus = c.reason.match(/”, plus ([^.]+)\./)?.[1].toLowerCase().split(', ') || [];
      assert.deepEqual(plus.filter(p => picked.includes(p)), [], `${water} ${fishType} ${sign.id}+${b.id}: ${c.reason}`);
    }
  }
  assert.match(check('fresh', 'goldfish', 'swollen', ['pinecone', 'appetite']).primary.reason, /^You picked “Swollen body \+ Scales sticking out like a pinecone”, plus eating less or refusing food\./);
});

test('corys and plecos are not told their scales grow back', () => {
  for (const fish of ['cory', 'pleco']) for (const c of CONDITIONS.filter(c => c.scope !== 'marine')) {
    const plan = carePlanFor(c.id, 'fresh', fish);
    assert.doesNotMatch(plan.recovery || '', /scales/i, `${c.id} ${fish}`);
  }
  assert.match(carePlanFor('ulcer', 'fresh', 'goldfish').recovery, /scales grow back slowly/);
  assert.match(carePlanFor('ulcer', 'fresh', 'cory').recovery, /^2–4 weeks; the skin heals over slowly\.$/);
});

test('salinity is judged on the whole number it shows', () => {
  const at = salinity => assessUrgency({ water: 'marine', signs: [], salinity });
  // 1.019 converts to 24.9 and shows as "about 25 ppt": the same answer as a typed 25.
  for (const typed of ['1.019', '25', '25 ppt']) { const r = at(typed); assert.deepEqual(r.urgent, [], typed); assert.match(r.checks.join(' '), /about 25 ppt/, typed); }
  assert.match(at('24').urgent.join(' '), /about 24 ppt is dangerously low/);
  assert.match(at('1.018').urgent.join(' '), /dangerously low/);
  assert.deepEqual(at('1.025').checks, []);
  assert.deepEqual(at('35').checks, []);
  assert.match(at('43').urgent.join(' '), /dangerously high/);
  assert.deepEqual(at('42').urgent, []);
});

test('saltwater nitrite is not called toxic, but still means a water change and no reassurance', () => {
  const at = (water, nitrite) => assessUrgency({ water, signs: [], ammonia: '0', nitrite });
  for (const n of ['1', '2', '5 ppm']) {
    const salt = at('marine', n);
    assert.deepEqual(salt.urgent, [], n);
    assert.equal(salt.level, 'check-water', n);
    assert.match(salt.checks.join(' '), /biological filter is behind.*salt protects their gills.*not an emergency on its own.*water change/, n);
    assert.doesNotMatch(salt.checks.join(' '), /toxic/, n);
    // Freshwater is unchanged.
    assert.match(at('fresh', n).urgent.join(' '), /Nitrite \d+ ppm is toxic/, n);
  }
  assert.match(at('marine', '0.5').checks.join(' '), /^Nitrite is detectable—your biological filter may be struggling/);
  const calm = { water: 'marine', fishType: '', primarySign: 'dots', signs: ['dots'], visualSigns: ['dots'], ammonia: '0', affected: 'one' };
  assert.ok(assessDiagnosis({ ...calm, nitrite: '0' }).naturalNote, 'reassurance with clean water');
  assert.equal(assessDiagnosis({ ...calm, nitrite: '2' }).naturalNote, '', 'no reassurance beside nitrite');
});

test('swimming trouble with deaths, other fish affected, gasping or collapse leads with the water', () => {
  for (const water of ['fresh', 'marine']) for (const fishType of ['', ...FISH_TYPES[water].map(f => f.id)]) {
    assert.equal(check(water, fishType, 'balance').primary.id, 'swim-bladder', `${water} ${fishType}: swimming trouble alone`);
    for (const alarm of [{ signs: ['deaths'] }, { signs: ['several'] }, { signs: ['gasping'] }, { signs: ['collapse'] }, { signs: [], extra: { affected: 'several' } }]) {
      const r = check(water, fishType, 'balance', alarm.signs, alarm.extra);
      const label = `${water} ${fishType} ${JSON.stringify(alarm)}`;
      assert.equal(r.primary.id, 'water', label);
      assert.equal(r.alternatives[0]?.id, 'swim-bladder', label);
      assert.equal(r.primary.urgencyLevel, 'today', label);
    }
  }
});

test('close-ups and lead pictures follow the water of the page', () => {
  const SALT = /clownfish|\btang\b|chromis|damsel|royal gramma|cardinalfish|coral beauty|flame angel|wrasse|goby|blenny|dottyback/i;
  for (const c of CONDITIONS.filter(c => c.scope === 'both' && !['normal'].includes(c.id))) {
    const salt = closeupsFor(c.id, 'marine'), fresh = closeupsFor(c.id, 'fresh');
    assert.ok(salt.length >= 3, `${c.id}: ${salt.length} saltwater close-ups`);
    for (const im of salt) assert.match(im.alt, SALT, `${c.id} saltwater: ${im.alt}`);
    for (const im of fresh) assert.doesNotMatch(im.alt, SALT, `${c.id} freshwater: ${im.alt}`);
    // Same captions in both waters, in the same order.
    assert.deepEqual(salt.map(im => im.caption), fresh.slice(0, salt.length).map(im => im.caption), c.id);
    assert.equal(leadImageFor(c.id, 'marine').water, 'marine', c.id);
    assert.equal(leadImageFor(c.id, 'fresh').water, 'fresh', c.id);
  }
  // With no water named, the usual set (what the guide's source shows).
  assert.match(closeupsFor('lymphocystis')[2].alt, /Clownfish/);
  assert.equal(leadImageFor('flukes').fish, fishStripFor('flukes')[0].fish);
});

test('the alternate-water close-ups point to exactly the 51 reviewed media objects', async () => {
  const { CROPS, FRESH_CROPS } = await import('../../experiments/fish-health-lab/library-marine-images-data.mjs');
  const { readFileSync } = await import('node:fs');
  const receipt = JSON.parse(readFileSync(new URL('./library-saltwater-images-20261127.json', import.meta.url)));
  const urls = [...Object.values(CROPS), ...Object.values(FRESH_CROPS)].map(r => r.url).filter(Boolean).sort();
  assert.equal(urls.length, 51);
  assert.equal(new Set(urls).size, urls.length);
  assert.deepEqual(urls, receipt.map(r => {
    assert.ok(r.r2Key.endsWith('-' + r.sha256.slice(0, 12) + '.jpg'));
    assert.ok(r.bytes > 0 && r.width === 640 && r.height === 640);
    return 'https://media.jez237.com/' + r.r2Key + '?v=' + r.sha256.slice(0, 12);
  }).sort());
});

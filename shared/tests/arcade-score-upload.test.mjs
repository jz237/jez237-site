import test from 'node:test';
import assert from 'node:assert/strict';
import { queueArcadeScore, showPendingScore } from '../arcade-score-upload.mjs';

test('failed, throttled, and unconfirmed uploads keep the original run for retry; success clears it', async () => {
  const persisted = new Map();
  globalThis.localStorage = {getItem: (k) => persisted.get(k), setItem: (k, v) => persisted.set(k, v)};
  const el = () => ({
    style:{}, children:[], setAttribute(){}, replaceChildren(...items){ this.children = items; },
    append(item){ this.children.push(item); }, addEventListener(_event, fn){ this.click = fn; },
  });
  let banner;
  globalThis.document = {createElement:el, body:{append(node){ banner = node; }}};
  const realTimer=globalThis.setTimeout;
  globalThis.setTimeout=(...args)=>{ const t=realTimer(...args); t.unref(); return t; };
  const board = {game:'test-skyhold', fetchedAt:123, global:[]};
  const endpoint = 'https://invalid.test/scores/';
  const bodies = [];
  const outcomes = [new Error('offline'), new Response('{}', {status:429}), Response.json({ok:false}), Response.json({ok:true,rank:1})];
  globalThis.fetch = async (url, options) => {
    assert.equal(url, endpoint + board.game);
    bodies.push(JSON.parse(options.body));
    const result = outcomes.shift();
    if (result instanceof Error) throw result;
    return result;
  };
  await queueArcadeScore(board, endpoint, {initials:'TST',score:23456,level:2});
  const pending=()=>JSON.parse(persisted.get('arcade.score.pending.v1:test-skyhold'));
  assert.equal(pending().length, 1);
  assert.match(banner.children[0].textContent, /not confirmed/);
  for (const notice of [/rate-limited/, /not confirmed/, /World score saved · #1/]) {
    showPendingScore(board, endpoint);
    banner.children.find(n=>n.textContent==='Retry World upload').click({stopPropagation(){}});
    await new Promise(resolve=>setImmediate(resolve));
    assert.match(banner.children[0].textContent, notice);
  }
  assert.equal(new Set(bodies.map(x=>x.submissionId)).size,1);
  assert.deepEqual(pending(),[]);
  assert.equal(board.global,null);
  assert.equal(board.fetchedAt,0);
});

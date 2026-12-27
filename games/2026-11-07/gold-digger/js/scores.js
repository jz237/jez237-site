// High scores: the best ten on this device and the site's shared boards (the game-scores worker), one board for each way to play.
// A score for the world goes into an outbox first and leaves it only when the worker has said yes, so a full minute on the
// worker's clock, a lost connection or a closed tab delays a score but never loses it.
// Test runs (?test, ?autoplay, ?fixed, ?noscores, ?demo, ?playthrough or a WebDriver browser) never post to the real boards.
const API = 'https://game-scores.jez237.workers.dev/scores/';
const INITIALS_KEY = 'gd.initials', SITE_INITIALS = 'jez237_initials', OUT = 'gd.outbox';   // the site-wide key is only a default
const P = new URLSearchParams(location.search);
export const NO_POST = P.has('test') || P.has('autoplay') || P.has('fixed') || P.has('noscores') || P.has('demo') || P.has('playthrough') || !!navigator.webdriver;
export const posted = [];   // what this page sent (the console check reads it)

// ------------------------------------------------------------------ the boards
// diff: one board for each difficulty; row(): what stands beside the initials (the worker keeps whole numbers only)
const RUSH0 = 1e6;   // the rush is a race: a board sorts high to low, so a time is stored as what is left of a million tenths
const clock = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;
export const KINDS = {
  campaign: { name: 'EXPEDITION', diff: true, row: (r) => (r.level ? `DEPTH ${r.level}${r.phase ? ' · ' + (r.phase >= 5 ? 'THE HEART' : r.phase === 4 ? 'GUARDIAN' : 'LEVEL ' + r.phase) : ''}` : '') },
  endless: { name: 'ENDLESS DEEP', diff: true, row: (r) => (r.level ? `LEVEL ${r.level}` : '') },
  daily: { name: 'DAILY DIG', row: (r) => '★'.repeat(Math.max(0, Math.min(3, r.level || 0))) },
  rush: { name: 'BOSS RUSH', diff: true, show: (s) => clock((RUSH0 - s) / 10), row: () => 'ALL FIVE' },
  hoard: { name: "DRAGON'S HOARD", diff: true, row: (r) => (r.level ? "THE KING'S CHEST" : r.phase ? 'GOT AWAY' : 'SINGED') },
  frost: { name: 'FROZEN MINE', diff: true, row: (r) => (r.level ? (r.level > 4 ? 'THE KING IS DOWN' : r.level === 4 ? 'THE SNOW KING' : 'LEVEL ' + r.level) + (r.phase ? ` · ${r.phase} GIFT${r.phase === 1 ? '' : 'S'}` : '') : '') },
  race: { name: 'CLAIM RACE', diff: true, row: (r) => (r.level >= 5 ? 'ALL FIVE BEATEN' : `BEAT ${r.level || 0} OF 5`) },
  drill: { name: 'THE BIG DRILL', row: (r) => (r.phase ? 'THE MOTHER LODE' : r.level ? `DEPTH ${r.level}` : '') },
  cart: { name: 'CART RIDE', show: (s) => s.toLocaleString() + ' M', row: () => '' },
};
export const rushScore = (t) => Math.max(1, RUSH0 - Math.round(t * 10));
export const boardId = (kind, diff, day) => 'gold-digger' + (kind === 'campaign' ? '' : '-' + kind) + (kind === 'daily' ? '-' + day : '') + (KINDS[kind].diff && diff && diff !== 'normal' ? '-' + diff : '');

// ------------------------------------------------------------------ the outbox
const readOut = () => { try { const v = JSON.parse(localStorage.getItem(OUT) || '[]'); return Array.isArray(v) ? v.filter((m) => m && m.game && m.body && Date.now() - m.at < 30 * 864e5) : []; } catch { return []; } };
const saveOut = (v) => { try { localStorage.setItem(OUT, JSON.stringify(v.slice(-20))); } catch { /* private mode: it is still tried once, from memory */ } };
const newId = () => { if (crypto.randomUUID) return crypto.randomUUID(); const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join(''); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; };
async function call(url, o = {}) { const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 8000); try { return await fetch(url, { ...o, signal: ctl.signal }); } finally { clearTimeout(timer); } }
let chain = Promise.resolve(), again = 0;
// send one; true when it need not be tried again. The id lets the worker recognise a score it already has.
async function send(m, said) {
  try {
    const res = await call(API + m.game, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m.body), keepalive: true });
    if (res.ok) { posted.push(m.game); const d = await res.json().catch(() => ({})); said.set(m.body.submissionId, { rank: d.rank || 0, total: d.total || 0 }); return true; }
    return res.status >= 400 && res.status < 500 && res.status !== 429 && res.status !== 408;   // refused for good
  } catch { return false; }
}
const sentRanks = new Map();
export function flush() {
  if (NO_POST) return Promise.resolve();
  return (chain = chain.then(async () => {
    const wait = new Set();   // a board that said "too fast" is left alone until the next round
    for (const m of readOut()) { if (wait.has(m.game)) continue; if (await send(m, sentRanks)) saveOut(readOut().filter((x) => x.body.submissionId !== m.body.submissionId)); else wait.add(m.game); }
    clearTimeout(again); if (wait.size) again = setTimeout(flush, 65000);
  }).catch(() => {}));
}
if (!NO_POST) addEventListener('online', () => flush());
// Scores saved on this device before the outbox existed may never have arrived: the best of each board is offered once.
export function backfill() {
  if (NO_POST) return;
  try {
    const done = JSON.parse(localStorage.getItem('gd.offered') || '[]'), out = readOut();
    for (const diff of ['normal', 'easy', 'hard', 'nightmare']) for (const kind of ['campaign', 'endless']) {
      const id = boardId(kind, diff), r = new Scores(id, kind).local()[0]; if (done.includes(id)) continue; done.push(id);
      if (r && r.score > 0 && !r.id) out.push({ game: id, at: Date.now(), old: 1, body: { initials: r.initials, score: r.score, level: r.level, submissionId: newId() } });
    }
    localStorage.setItem('gd.offered', JSON.stringify(done)); saveOut(out);
  } catch { /* private mode */ }
}
// an old score that is on the world board already is not sent twice
async function dropKnown() {
  for (const m of readOut().filter((x) => x.old)) { const rows = await new Scores(m.game).fetchGlobal(); if (rows && rows.some((r) => r.initials === m.body.initials && r.score === m.body.score)) saveOut(readOut().filter((x) => x.body.submissionId !== m.body.submissionId)); }
}
export async function startScores() { if (NO_POST) return; backfill(); await dropKnown(); await flush(); }

// ------------------------------------------------------------------ one board
export class Scores {
  constructor(game, kind = 'campaign') { this.game = game; this.kind = kind; this.localKey = 'gd.hs.' + game; this.global = null; this.mine = []; }
  show(score) { const f = KINDS[this.kind].show; return f ? f(score) : score.toLocaleString(); }
  label(r) { return r.extra || KINDS[this.kind].row(r); }
  local() { try { const v = JSON.parse(localStorage.getItem(this.localKey) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } }
  saveLocal(rows) { try { localStorage.setItem(this.localKey, JSON.stringify(rows)); } catch { /* private mode */ } }
  qualifies(score) {
    if (!(score > 0)) return false;
    const L = this.local(), W = this.global;
    return L.length < 10 || score > L[L.length - 1].score || !W || W.length < 50 || score > W[W.length - 1].score;
  }
  best() { const L = this.local(); return L.length ? L[0].score : 0; }
  initials() { try { return (localStorage.getItem(INITIALS_KEY) || localStorage.getItem(SITE_INITIALS) || 'AAA').replace(/[^A-Z0-9]/gi, '').slice(0, 3).toUpperCase().padEnd(3, 'A'); } catch { return 'AAA'; } }
  isMine(r) { return this.local().some((l) => l.initials === r.initials && l.score === r.score); }
  async fresh(maxAge = 60000) { if (this.global && Date.now() - (this.fetchedAt || 0) < maxAge) return this.global; return this.fetchGlobal(); }
  // the whole board, best first; null when the worker cannot be reached and nothing was ever loaded
  async fetchGlobal() {
    if (P.has('test') || P.has('fixed')) return (this.global = []);
    try {
      const res = await call(API + this.game, { cache: 'no-store' }); if (!res.ok) throw new Error(String(res.status));
      const data = await res.json(), rows = (Array.isArray(data) ? data : data.scores || []).filter((r) => r && typeof r.score === 'number');
      for (const r of rows) r.initials = String(r.initials || '???').replace(/[^A-Z0-9?]/gi, '').slice(0, 4);
      // the worker's copy can be a minute behind: what this page has just sent stands in it at once
      this.mine = this.mine.filter((m) => Date.now() - m.ts < 180000); for (const m of this.mine) if (!rows.some((r) => r.initials === m.initials && r.score === m.score)) rows.push(m);
      this.global = rows.sort((a, b) => b.score - a.score).slice(0, 50); this.fetchedAt = Date.now();
    } catch { /* offline: what was loaded before still stands */ }
    return this.global;
  }
  // saved here at once; the promise says how the world took it: { state: 'sent' | 'queued' | 'local', rank, total }
  async submit(initials, score, o = {}) {
    initials = (initials || 'AAA').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'AAA'; score = Math.max(0, Math.floor(score));
    try { localStorage.setItem(INITIALS_KEY, initials); localStorage.setItem(SITE_INITIALS, initials); } catch { /* ignore */ }
    const id = newId(), e = { initials, score, level: o.level || 0, phase: o.phase || 0, ts: Date.now(), id };
    this.saveLocal([...this.local(), e].sort((a, b) => b.score - a.score || a.ts - b.ts).slice(0, 10));
    if (NO_POST || o.local) return { state: 'local' };
    const m = { game: this.game, at: Date.now(), body: { initials, score, level: e.level, phase: e.phase, submissionId: id } };
    saveOut([...readOut(), m]); if (!readOut().some((x) => x.body.submissionId === id)) { chain = chain.then(() => send(m, sentRanks)); await chain; } else await flush();
    const r = sentRanks.get(id); if (!r) return { state: readOut().some((x) => x.body.submissionId === id) ? 'queued' : 'local' };
    this.mine.push(e); this.fetchedAt = 0; return { state: 'sent', ...r };
  }
}

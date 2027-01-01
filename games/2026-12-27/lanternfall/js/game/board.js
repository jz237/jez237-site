// The World board: what a flight is worth on the setting it was flown on, whether it may stand beside those of others, the best ones since 1.7, and sending and reading them.
// The sender is the site's own (/shared/arcade-score-upload.mjs): it keeps what did not arrive and shows a box of its own. Nothing is sent before the pilot has said so, and never in flight. The words on the screens are in ui/world.js.
// how: 100 for a second verse + 10 * difficulty + pace, the easiest setting of the whole flight. S.sent[board] = [score, day, tag]: what went out last, with the one before it as a fourth until it has arrived. P.world: see core/save.js
import { HOLLOWS } from '../world/levels.js';
export const ENDPOINT = 'https://game-scores.jez237.workers.dev/scores/', FLOWN = [1, 1.2, 1.5], SWIFT = [1, 1, 1.1];
export const factor = how => FLOWN[how.d] * SWIFT[how.p];
// The easier of a carried setting (10 * d + p, or nothing yet) and this one, in the carried form
export const least = (was, how) => was == null ? 10 * how.d + how.p : 10 * Math.min(Math.floor(was / 10) % 10, how.d) + Math.min(was % 10, how.p);
const MOON = 'lanternfall', NIGHT = MOON + '-night-', FATHOMS = MOON + '-fathoms', FEATS = MOON + '-achievements', KNOWN = 12, FULL = 50, REST = 65e3, PENDING = 'arcade.score.pending.v1:', POSTS = 'lanternfall.posts';
export const RANKS = ['Ember', 'Taper', 'Candle', 'Lantern', 'Beacon', 'Daystar'], clean = s => String(s ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4), nth = n => n.toLocaleString('en-US') + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
// What became of a score that was sent
export const SAY = { sending: 'On its way to the World board', sent: 'It is on the World board', late: 'Kept safe. It goes to the World board a little later.', out: 'Kept here. The first fifty are higher this time.', notToday: 'This night is not today\u2019s. It stays here.' };
const TAG = /^[A-Z0-9]{1,4}$/, isScore = v => Number.isInteger(v) && v >= 0 && v < 1e9, whole = v => Math.max(0, Math.min(999999999, Math.round(v) || 0));
const utc = () => +new Date().toISOString().slice(0, 10).replace(/-/g, ''), day = n => Date.UTC(Math.floor(n / 1e4), Math.floor(n / 100) % 100 - 1, n % 100), DAY = 864e5, near = date => Math.abs(day(date) - day(utc())) <= DAY; // only a first sieve, by the clock of this device
// What no flight can have done. Whoever writes such a row has not flown it, and it would only make the light of all the others short. One hollow: every source of points as often as it pays (MOST in director.js) with the chain at eight all the way comes to about HOLLOW. The best flights so far had a few hundred thousand
const HOLLOW = 5e6, inside = (v, lo, hi) => v === undefined || v >= lo && v <= hi, flown = v => inside(v, 0, 122) && !(v % 10 > 2 || v / 10 % 10 >= 3);
const canBe = (board, q, feats) => board === FEATS ? q.score <= 1000 && q.level >= 0 && q.level <= feats : board === MOON ? q.level >= 1 && q.level <= HOLLOWS.length && q.score <= q.level * HOLLOW : flown(q.wave) && (board === FATHOMS ? inside(q.level, 1, 999) && inside(q.phase, 0, 1e9) && q.score <= (q.level ?? 1) * HOLLOW : board.startsWith(NIGHT) ? inside(q.level, 0, 999) && q.score <= 4 * HOLLOW : inside(q.level, 0, 5) && inside(q.phase, 0, 86400) && q.score <= HOLLOW);
const wait = ms => new Promise(f => setTimeout(f, ms));
export function createBoard(G) {
  const S = G.save.settings, P = G.save.progress, E = G.events, state = {}, cache = {}, stale = {}; let job = null, more = false, anew = false, M = null, asks = 0, over = false, last = null, posts = []; try { const L = JSON.parse(sessionStorage.getItem(POSTS)); if (Array.isArray(L)) posts = L.filter(q => q && Number.isFinite(q.t)); } catch { } // what has just gone out, also over a reload
  // A page somebody plays, not one that tests or drives itself or changes the rock and the clock
  const browser = () => !G.test && !navigator.webdriver && !['test', 'vox', 'pace'].some(k => G.params.has(k)), may = () => browser() && !G.demo && G.state !== 'play' && G.state !== 'loading' && S.world === 'on' && !!S.tag, emit = () => E.emit('board');
  const chosen = f => { G.save.fold(); f(); S.worldAt = Math.max(Date.now(), S.worldAt + 1); G.save.write(); }, hide = () => { if (S.world === 'off') for (const e of document.querySelectorAll('body>aside')) e.hidden = true; }; /* after a no the sender's box must not offer to send */ let born = P.born; addEventListener('storage', e => { if (e.key !== 'lanternfall.v1') return; if (P.born !== born) B.forget(); hide(); emit(); }); // another tab: core/save.js has taken it in already
  const hollow = id => MOON + '-' + id, night = date => NIGHT + date, sum = () => { let score = 0, n = 0; for (const h of HOLLOWS) if (P.world.h[h.id]) { score += P.world.h[h.id][0]; n++; } return { score: whole(score), n }; };

  // ---- the flight
  const B = {
    fair: false, odd: false, how: { d: 1, p: 1 }, state,
    spoil() { B.fair = false; B.odd = true; }, update() { if (!B.odd && G.player.god && G.mode !== 'climb') B.spoil(); },
    get tag() { if (S.tag) return S.tag; try { return clean(localStorage.getItem('jez237_initials')); } catch { return ''; } },
    setTag(s) { s = clean(s); if (!s) return false; chosen(() => { S.tag = s; }); try { localStorage.setItem('jez237_initials', s); } catch { } emit(); return true; },
    get asked() { return S.world === 'off' || B.on; }, get on() { return S.world === 'on' && !!S.tag; } /* a yes without letters is not finished yet */, allow(yes) { chosen(() => { S.world = yes ? 'on' : 'off'; }); hide(); emit(); },
    forget() { born = P.born; last = null; anew = true; if (!job) drop(); }, // the progress has been wiped
    get waiting() { return mine().some(q => q.board !== MOON && q.board !== FEATS && q.score > (S.sent[q.board]?.[0] ?? 0)); },
    flush, line, rows, boards: { moon: () => MOON, hollow, fathoms: () => FATHOMS, night, feats: () => FEATS },
    sum // { score, n }: the best of every hollow added up, and how many there are
  };
  E.on('level-start', () => {
    B.odd = ['vox', 'pace'].some(k => G.params.has(k)); B.fair = browser() && !G.demo && !G.run.carry?.spoilt && G.mode !== 'climb'; B.how = { d: S.difficulty, p: S.pace }; const now = G.mode === 'night' && G.run.hall ? G.run.carry?.now : null; if (now != null) { const v = least(now, B.how); B.how = { d: Math.floor(v / 10), p: v % 10 }; } /* gone on with from a door: the first half of this descent was flown on that */
    if (G.demo) return; over = false; if (G.mode !== 'climb') last = null; for (const k in state) delete state[k];
  });
  E.on('state', ({ state: s }) => { if (s === 'play') { B.how.d = Math.min(B.how.d, S.difficulty); B.how.p = Math.min(B.how.p, S.pace); } });

  // ---- what is written down. `flown` can come up to three times for one flight, so everything here takes the higher one
  const note = (kind, board, was, score, put) => { if (!last || last.board !== board) last = { kind, board, best: false }; if (!isScore(score) || !score || score <= (was?.[0] ?? 0)) return; last.best = true; put(); G.save.write(); };
  const deepest = (score, how) => note('fall', FATHOMS, P.world.f, score, () => { P.world.f = [score, whole((G.run.depth || 0) + 1), whole(G.run.seed), least(G.run.carry?.how, how)]; });
  E.on('flown', ({ result: R, mode, id }) => {
    if (!B.fair || !R) return; if (mode === 'campaign') { const h = id || G.level?.id; if (HOLLOWS.some(q => q.id === h)) note('tally', hollow(h), P.world.h[h], R.score, () => { P.world.h[h] = [R.score, 100 * (R.how.v || 0) + least(null, R.how), whole(R.stats.time), Math.max(0, RANKS.indexOf(R.rank))]; }); } else if (mode === 'fathoms') deepest(R.score, R.how);
  });
  E.on('fell', ({ score, how }) => { over = true; if (B.fair) deepest(score, how); });
  E.on('night-done', ({ result: r, R }) => { const run = G.run; if (!B.fair || !r?.date || run.free || run.mine || run.known?.length !== KNOWN) return; note('night', night(r.date), P.world.n[r.date], R.score, () => { P.world.n[r.date] = [R.score, whole(r.relights), least(R.carry?.how, R.how)]; for (const k of Object.keys(P.world.n).sort().slice(0, -8)) delete P.world.n[k]; }); });

  // ---- sending
  const pending = board => { try { const L = JSON.parse(localStorage.getItem(PENDING + board)); return Array.isArray(L) && L.length > 0; } catch { return false; } };
  // Everything there is to stand somewhere, the kind flown last first
  function mine() {
    const L = [], W = P.world, f = G.feats, s = sum(), falling = G.mode === 'fathoms' && G.state !== 'menu' && !over, hollows = HOLLOWS.filter(h => W.h[h.id]).map(h => { const v = W.h[h.id]; return { board: hollow(h.id), score: v[0], level: v[3], wave: v[1], phase: v[2] }; }), first = hollows.findIndex(q => q.board === last?.board); if (first > 0) hollows.unshift(...hollows.splice(first, 1));
    const deep = W.f.length && !falling /* the fall goes on */ ? [{ board: FATHOMS, score: W.f[0], level: W.f[1], wave: W.f[3], phase: W.f[2] }] : [], nights = Object.keys(W.n).filter(d => near(+d)).sort().reverse().map(d => ({ board: night(d), score: W.n[d][0], level: W.n[d][1], wave: W.n[d][2], date: +d })), moon = s.score ? [{ board: MOON, score: s.score, level: s.n, wave: 0 }] : [], feats = f?.points > 0 ? [{ board: FEATS, score: whole(f.points), level: whole(f.count) }] : [];
    if (last?.kind === 'fall') L.push(...deep.splice(0)); else if (last?.kind === 'night') L.push(...nights.splice(0, 1)); else L.push(...hollows.splice(0, 1), ...moon.splice(0)); L.push(...feats, ...moon, ...deep, ...nights, ...hollows); return L;
  }
  // The two sums grow in small steps: they go out when it is worth a row
  const worth = q => { const was = S.sent[q.board]; if (!was) return true; if (q.score <= was[0]) return false; if (q.board !== MOON && q.board !== FEATS) return true; return q.score >= was[0] * 1.05 || Math.abs(day(utc()) - day(was[1])) >= 7 * DAY || !!cache[q.board]?.list.some(r => !r.mine && r.score > was[0] && r.score < q.score); };
  const wanted = () => mine().map(q => ({ ...q, up: worth(q), kept: pending(q.board) })).filter(q => q.up || q.kept);
  const mod = () => import('../../../../../shared/arcade-score-upload.mjs?v=1' + (asks++ ? '&again=' + asks : '')).catch(() => null); // some browsers remember a failed import for as long as the page lives
  const said = () => document.querySelector('body>aside [role=status]')?.textContent || '', arrived = () => /^(World score saved|Score kept)/.test(said()); // the sender's own last word, true also where nothing can be stored
  // By the clock of the server: the night is dealt by the one of this device
  const today = async date => { const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 7000); /* the rows behind this one are waiting */ try { const r = await fetch(location.pathname, { method: 'HEAD', cache: 'no-store', signal: ctl.signal }), t = Date.parse(r.headers.get('date')); if (!(t > 0)) throw new Error('no date'); return Math.abs(day(date) - Math.floor(t / DAY) * DAY) <= DAY; } finally { clearTimeout(timer); } };
  // Before the sender is loaded, for it reads each list only once: an evening without a connection becomes one row for each board, and the best one
  function tidy() {
    const best = {}; for (const q of mine()) best[q.board] = q.score; if (P.world.f.length) best[FATHOMS] = P.world.f[0]; let wrote = false; const gone = (k, b) => { localStorage.removeItem(k); const s = S.sent[b]; if (!s) return; if (s[3]) S.sent[b] = s[3]; else delete S.sent[b]; wrote = true; }; // it has never arrived, so what had before it is the last again
    try {
      for (const k of Object.keys(localStorage)) {
        if (!k.startsWith(PENDING)) continue; const board = k.slice(PENDING.length); if (board !== MOON && !board.startsWith(MOON + '-')) continue; let L = []; try { L = JSON.parse(localStorage.getItem(k)); } catch { } L = (Array.isArray(L) ? L : []).filter(q => q && isScore(q.score)).sort((a, b) => b.score - a.score); const date = board.startsWith(NIGHT) ? +board.slice(NIGHT.length) : 0;
        if (!L.length) localStorage.removeItem(k); else if (date && !near(date) || best[board] !== L[0].score /* there is a better one, or this one was forgotten in a wipe */) gone(k, board); else if (L.length > 1) localStorage.setItem(k, JSON.stringify([L[0]]));
      }
    } catch { } if (wrote) G.save.write();
  }
  // After a wipe nothing that waited goes out any more. The sender knows its rows by heart, so the next score gets a new one, and the box of the old one goes
  function drop() { anew = false; for (const k in state) delete state[k]; if (M) { M = null; for (const e of document.querySelectorAll('body>aside')) e.remove(); } tidy(); emit(); }
  // The sender tries again only when its own button is pressed. True if there was one, false if it knows of no such row, null if it is busy
  async function poke(board) {
    const word = () => document.querySelector('body>aside [role=status]'), was = word(); M.showPendingScore({ game: board }, ENDPOINT); if (word() === was) /* then the button in the box, if any, belongs to another board */ return /^Uploading/.test(said()) ? null : false; const b = [...document.querySelectorAll('body>aside button')].find(q => q.textContent.startsWith('Retry')); if (!b) return false; b.click(); for (let i = 0; i < 80 && /^Uploading/.test(said()); i++) await wait(100); return true;
  }
  // The service takes three new boards and eight posts a minute from one address
  const early = board => { const t = Date.now(); posts = posts.filter(q => q.t <= t && t - q.t < REST); return posts.length > 5 || posts.some(q => q.board === board) || !S.sent[board] && posts.filter(q => q.fresh).length > 2; };
  const trying = board => { posts.push({ t: Date.now(), board, fresh: !S.sent[board] }); try { sessionStorage.setItem(POSTS, JSON.stringify(posts)); } catch { } state[board] = 'sending'; emit(); }, home = board => { if (S.sent[board]?.length > 3) { S.sent[board] = S.sent[board].slice(0, 3); G.save.write(); } };
  async function run() {
    G.save.fold(); if (!M) tidy(); let n = 0; const list = wanted(); if (!list.length) return; M ||= await mod(); if (!M) { for (const q of list) state[q.board] = 'late'; return; }
    for (const q of list) {
      const b = q.board; if (anew) break; if (n >= 3) { state[b] = 'late'; continue; } if (!may()) break; if (q.date) { if (stale[q.date]) { state[b] = 'notToday'; continue; } }
      if (early(b)) { state[b] = 'late'; continue; } if (q.date) { let ok; try { ok = await today(q.date); } catch { state[b] = 'late'; continue; } if (!ok) { stale[q.date] = 1; state[b] = 'notToday'; continue; } if (anew || !may()) break; }
      trying(b); n++; let got = false; const there = q.kept ? await poke(b) : false;
      if (there !== false) { if (there && arrived()) { home(b); got = !q.up && q.score === S.sent[b]?.[0]; } } // an older one is still on its way: it goes first, the new one next time
      else { // also a row another tab has left behind: the sender of this one has a list of its own, and puts the best over it
        const was = S.sent[b]; S.sent[b] = [q.score, utc(), S.tag, was?.length > 3 ? was[3] : was || 0]; G.save.write(); // from here on the sender keeps it, also over a reload
        try { await M.queueArcadeScore({ game: b }, ENDPOINT, { initials: S.tag, score: q.score, ...(q.level != null && { level: q.level }), ...(q.wave != null && { wave: q.wave }), ...(q.phase != null && { phase: q.phase }) }); got = arrived(); if (got) home(b); } catch { if (was) S.sent[b] = was; else delete S.sent[b]; G.save.write(); } // it can throw before it has stored anything
      }
      state[b] = got ? await placeOf(b) : 'late'; emit();
    }
  }
  // One at a time, also over several tabs
  const alone = async f => { let began = false; const go = () => { began = true; return f(); }; try { const L = navigator.locks; if (L) await L.request('lanternfall-world', { ifAvailable: true }, l => l && go()); else await go(); } catch (e) { console.warn('board', e); if (!began) try { await f(); } catch (e) { console.warn('board', e); } /* a browser that keeps nothing refuses the lock as well */ } };
  function flush() { if (job) { more = true; return job; } if (!may()) return Promise.resolve(); return job = (async () => { do { more = false; await alone(run); } while (more && !anew && may()); job = null; if (anew) drop(); else emit(); })(); }

  // ---- reading
  const num = v => Number.isInteger(v) && Math.abs(v) < 1e9 ? v : undefined;
  async function read(board, fresh) {
    const c = cache[board]; if (c && !fresh && performance.now() - c.t < 6e4) return c.raw; const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 7000);
    try { const r = await fetch(ENDPOINT + board, { cache: 'no-store', signal: ctl.signal }); if (!r.ok) return null; const L = await r.json(); if (!Array.isArray(L)) return null; const raw = L.slice(0, FULL).filter(q => q && TAG.test(q.initials) && isScore(q.score)).map(q => ({ tag: q.initials, score: q.score, level: num(q.level), wave: num(q.wave), phase: num(q.phase), ts: Number.isFinite(q.ts) ? q.ts : 0 })).filter(q => canBe(board, q, G.feats?.list.length || 66)).sort((a, b) => b.score - a.score); raw.full = L.length >= FULL; cache[board] = { t: performance.now(), raw, list: [] }; return raw; } catch { return null; } finally { clearTimeout(timer); }
  }
  // One row for each tag, the best. Our own row is the one we sent, never guessed from the letters: a higher one with the same letters is somebody else and stands by itself
  async function rows(board, fresh) {
    const raw = await read(board, fresh); if (!raw) return { list: [], ok: false }; const s = S.sent[board], sent = s?.length > 3 && !raw.some(q => q.tag === s[2] && q.score === s[0]) ? s[3] /* the last is still on its way: until then the one before it is ours */ : s, own = sent?.[0] > 0 ? sent : null, list = [], have = new Set(); let me = null;
    for (const q of raw) { if (own && q.tag === own[2]) { if (q.score < own[0]) continue; if (q.score === own[0]) { if (!me) list.push(me = { ...q, mine: true }); continue; } } if (have.has(q.tag)) continue; have.add(q.tag); list.push({ ...q, mine: false }); }
    if (own && !me && !pending(board) && !(raw.full && raw.every(q => q.score >= own[0]))) { const q = mine().find(q => q.board === board && q.score === own[0]); me = { tag: own[2], score: own[0], level: q?.level, wave: q?.wave, phase: q?.phase, ts: day(own[1]), mine: true }; let i = 0; while (i < list.length && list[i].score >= own[0]) i++; list.splice(i, 0, me); } // the service is slow to show a new one
    if (cache[board]) cache[board].list = list; return { list, ok: true };
  }
  const placeOf = async board => { const { list, ok } = await rows(board, true), i = list.findIndex(q => q.mine); return !ok ? 'sent' : i < 0 ? 'out' : i + 1; };
  // What there is to say about the flight just over: kind 'tally', 'fall' or 'night'
  function line(kind) {
    if (!B.on || !last?.best || last.kind !== kind) return null; const v = state[last.board], moon = state[MOON]; if (typeof v === 'number') return kind === 'fall' ? `World: ${nth(v)} in the Fathoms` : kind === 'night' ? `World: ${nth(v)} tonight` : `World: ${nth(v)} here${typeof moon === 'number' ? `, ${nth(moon)} overall` : ''}`;
    return SAY[v] || null;
  }
  return B;
}

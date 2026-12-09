// Durable, opt-in retries for ranked runs on the shared arcade score Worker.
const active = new Map();
const queued = new Map();
const key = (board) => 'arcade.score.pending.v1:' + board;
let banner, hideTimer;
function load(board) {
  if (queued.has(board)) return queued.get(board);
  try {
    const rows = JSON.parse(localStorage.getItem(key(board)) || '[]');
    return Array.isArray(rows) ? rows : [];
  } catch { return []; }
}
function save(board, rows) {
  queued.set(board, rows);
  try { localStorage.setItem(key(board), JSON.stringify(rows)); } catch { /* retry still works in this tab */ }
}
function note(message, retry) {
  if (typeof document === 'undefined') return;
  clearTimeout(hideTimer);
  if (!banner) {
    banner = document.createElement('aside');
    Object.assign(banner.style, {position:'fixed', top:'max(12px, env(safe-area-inset-top))', right:'12px',
      zIndex:'2147483647', maxWidth:'min(360px, calc(100vw - 24px))', boxSizing:'border-box', padding:'12px',
      background:'#121b2b', color:'#fff', border:'1px solid #8bc5ff', borderRadius:'8px', font:'14px system-ui'});
    document.body.append(banner);
  }
  banner.hidden = false;
  const text = document.createElement('span');
  text.setAttribute('role','status');
  text.textContent = message;
  banner.replaceChildren(text);
  const button = (label, fn) => {
    const el = document.createElement('button');
    el.type = 'button'; el.textContent = label; el.style.margin = '6px 0 0 8px';
    el.addEventListener('click', (ev) => { ev.stopPropagation(); fn(); });
    banner.append(el);
  };
  if (retry) button('Retry World upload', retry);
  button('Dismiss', () => { banner.hidden = true; });
  if (!retry) hideTimer = setTimeout(() => { banner.hidden = true; }, 6000);
}
export function showPendingScore(board, endpoint) {
  const entry = load(board.game)[0];
  if (entry && !active.has(board.game)) note('A ranked score is waiting to upload.', () => send(board, endpoint, entry));
}
export function queueArcadeScore(board, endpoint, payload) {
  const entry = {...payload, submissionId: crypto.randomUUID()};
  save(board.game, [...load(board.game), entry]);
  return send(board, endpoint, entry);
}
function send(board, endpoint, entry) {
  if (active.has(board.game)) return active.get(board.game);
  const task = (async () => {
    note('Uploading score to World…');
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 7000);
    try {
      const res = await fetch(endpoint + board.game, {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(entry), signal:ctl.signal,
      });
      if (res.status === 429) {
        note('World upload rate-limited. Wait a minute, then retry.', () => send(board, endpoint, entry));
        return;
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const body = await res.json();
      if (body?.ok !== true || !Number.isInteger(body.rank) || (body.rank < 1 && body.rank !== -1)) {
        throw new Error('Unconfirmed upload');
      }
      const remaining = load(board.game).filter((r) => r.submissionId !== entry.submissionId);
      save(board.game, remaining);
      board.fetchedAt = 0;
      board.global = null;
      const message = body.rank === -1 ? 'Score kept locally; it did not place on the World board.' : 'World score saved · #' + body.rank;
      note(message, remaining.length ? () => send(board, endpoint, remaining[0]) : undefined);
    } catch {
      note('World upload not confirmed. Retry this score.', () => send(board, endpoint, entry));
    } finally {
      clearTimeout(timer);
    }
  })().finally(() => active.delete(board.game));
  active.set(board.game, task);
  return task;
}

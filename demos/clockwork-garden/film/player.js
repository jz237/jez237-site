// Plays the sharp copy of the film (hd/, cut into pieces small enough to host) where the browser can; otherwise the page's own <source> files play.
(() => {
  const HD = new URL('hd/', document.currentScript.src), v = document.querySelector('video'), MS = window.ManagedMediaSource || window.MediaSource, TYPE = 'video/mp4; codecs="av01.0.08M.08, mp4a.40.2"', net = navigator.connection;
  if (!v || !MS || !MS.isTypeSupported(TYPE) || (net && (net.saveData || /2g|3g/.test(net.effectiveType)))) return;
  const AHEAD = 24, nap = (ms) => new Promise((r) => setTimeout(r, ms)); let ms, sb, url, list = [], total = 0, on = false, busy = false, off = false, stalls = 0, dog = 0, cur = null, ctl = null;
  const has = (t) => { for (let i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= t && v.buffered.end(i) >= t) return true; return false; };
  // how much is ready to play from here
  const left = () => { for (let i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= v.currentTime + .1 && v.buffered.end(i) >= v.currentTime) return v.buffered.end(i) - v.currentTime; return 0; };
  // the first piece not all here, from the place being watched on (what has been watched may have been let go)
  const next = () => { const t = Math.min(v.currentTime, total - .05); return list.find((s) => { const b = s.at + s.len - .3, a = Math.min(Math.max(t, s.at + .3), b); return s.at + s.len > t && s.at < t + AHEAD && !(has(a) && has(b)); }); };
  const get = async (name, signal) => { const r = await fetch(new URL(name, HD), { signal }); if (!r.ok) throw Object.assign(new Error(name + ' ' + r.status), { gone: true }); return r.arrayBuffer(); };
  const idle = (act) => new Promise((ok, no) => { const done = (f) => (e) => { sb.removeEventListener('updateend', y); sb.removeEventListener('error', n); f(e); }, y = done(ok), n = done(no); sb.addEventListener('updateend', y); sb.addEventListener('error', n); try { act(); } catch (e) { done(no)(e); } });
  const add = async (data) => {
    try { await idle(() => sb.appendBuffer(data)); } catch (e) { if (e.name !== 'QuotaExceededError' || v.currentTime < 12) throw e; await idle(() => sb.remove(0, v.currentTime - 8)); await idle(() => sb.appendBuffer(data)); }
  };
  // nothing to play for eight seconds running: the smaller file will do better
  const calm = () => clearTimeout(dog), watch = () => { calm(); if (!off) dog = setTimeout(() => { if (off || v.paused || v.ended || left() >= .1) return; if (navigator.onLine) plain(); else watch(); }, 8000); };
  const pump = async () => {
    if (!on || busy || off) return; busy = true;
    try {
      let last = null, again = 0;
      for (let s; !off && (s = next());) {
        if (s === last && ++again > 2) throw new Error(s.name + ' does not fill its place'); if (s !== last) { last = s; again = 0; }
        let d; const t0 = performance.now(), c = ctl = new AbortController(); cur = s;
        // a dropped connection: what is already here plays on while it is tried again
        try { d = await get(s.name, c.signal); } catch (e) { if (off) break; last = null; if (c.signal.aborted) continue; if (e.gone || (navigator.onLine && left() < 2)) throw e; await nap(1000); continue; } finally { cur = null; }
        if (off) break; await add(d);
        // slower to arrive than to play, and little in hand
        if (performance.now() - t0 > s.len * 1000 && left() < s.len * 1.5 && next()) { plain(); break; }
      }
      if (!off && ms.readyState === 'open' && has(total - .3) && !next()) ms.endOfStream();
    } catch { plain(); }
    busy = false;
  };
  // back to the single file, at the same place; and if that is cut off too, tried again until it comes
  const plain = () => {
    if (off) return; off = true; calm(); ctl?.abort(); let t = v.currentTime, go = !v.paused && !v.ended; v.removeEventListener('error', plain);
    const load = () => { v.removeAttribute('src'); v.load(); v.addEventListener('loadedmetadata', () => { v.currentTime = t; if (go) v.play().catch(() => {}); }, { once: true }); }; load(); URL.revokeObjectURL(url);
    const again = () => { if (v.error?.code === 2) { t = v.currentTime; go = !v.paused; load(); } else if (v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) load(); }; addEventListener('online', again); setInterval(again, 5000);
  };
  const open = async () => {
    try {
      let at = 0, len = 0; for (const l of new TextDecoder().decode(await get('film.m3u8')).split(/\r?\n/)) if (l.startsWith('#EXTINF:')) len = parseFloat(l.slice(8)); else if (l && l[0] !== '#') { list.push({ name: l, at, len }); at += len; }
      const head = await get('init.mp4'); if (!list.length || v.currentTime > 0 || !v.paused) return;       // already playing the plain file: leave it be
      ms = new MS(); v.disableRemotePlayback = true; url = URL.createObjectURL(ms); v.addEventListener('error', plain); const opened = new Promise((r) => ms.addEventListener('sourceopen', r, { once: true })), start = () => { on = true; watch(); pump(); };
      v.addEventListener('play', start); v.addEventListener('timeupdate', pump); addEventListener('online', pump); for (const e of ['playing', 'pause', 'ended']) v.addEventListener(e, calm);
      v.addEventListener('seeking', () => { if (off) return; on = true; watch(); const n = list.length && total ? next() : null; if (cur && n && n !== cur) ctl.abort(); pump(); }); v.addEventListener('waiting', () => { if (off || !on) return; watch(); if (!v.seeking && v.currentTime > 1 && navigator.onLine && ++stalls > 2) plain(); });
      busy = true; v.src = url; await opened; sb = ms.addSourceBuffer(TYPE); ms.duration = total = at; await add(head); busy = false; if (!v.paused) start(); else pump();
    } catch { if (url) plain(); }
  };
  open();
})();

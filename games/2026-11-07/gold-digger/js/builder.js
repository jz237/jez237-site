// The Cave Builder's screens: the shelf of caves, the drawing board, and the card before and after a cave. Like hub.js it
// brings its own markup and styles. main.js plays the caves (startCave / caveDone); build.js knows what a cave is.
import { SYMS, S, GROUPS, SIZES, LIMIT, at, blank, clone, compile, check, encode, decode, planId, natural, strokes, liftFits, cleanName, NAME_MAX } from './build.js?v=28';
import { drawPlan, iconCanvas, thumb } from './draw2d.js?v=28';
import { CAVES } from './caves.js?v=28';
import { BIOMES } from './config.js?v=28';

const $ = (id) => document.getElementById(id), esc = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
export const fmtS = (t) => { const v = Math.round(t * 10) / 10; return `${Math.floor(v / 60)}:${(v % 60).toFixed(1).padStart(4, '0')}`; };
export const MOST = 24;   // caves on the shelf
const MODES = [['pen', 'PEN'], ['box', 'BOX'], ['fill', 'FILL']];

const CSS = `
#builder { padding: 0; pointer-events: auto; background: #0a0705; display: grid; grid-template: "top top" auto "pal cv" 1fr "msg msg" auto / 236px 1fr; align-items: stretch; justify-content: stretch; } #builder.hidden { display: none; }
#bd-top { grid-area: top; display: flex; flex-wrap: wrap; align-items: center; gap: 7px; padding: max(8px, env(safe-area-inset-top)) max(10px, env(safe-area-inset-right)) 8px max(10px, env(safe-area-inset-left)); background: linear-gradient(180deg, #2a1d12, #17100a); border-bottom: 1px solid var(--edge); }
#bd-name { flex: 1 1 130px; min-width: 110px; max-width: 280px; font: 700 15px 'Barlow Condensed', sans-serif; letter-spacing: .1em; text-transform: uppercase; color: var(--ink); background: rgba(0,0,0,.4); border: 1px solid var(--edge); border-radius: 9px; padding: 8px 10px; } #bd-name:focus, #cl-code:focus { outline: 0; border-color: var(--gold); }
.bb { min-width: 38px; min-height: 36px; padding: 6px 11px; border-radius: 9px; font-size: 13px; font-weight: 700; letter-spacing: .1em; background: rgba(255,255,255,.05); border: 1px solid rgba(255,220,170,.16); color: var(--ink); } .bb:hover, .bb.sel { border-color: var(--gold); } .bb.on { background: rgba(255,198,90,.24); border-color: var(--gold); } .bb.go { background: linear-gradient(90deg, rgba(255,190,80,.42), rgba(255,190,80,.16)); border-color: var(--gold); color: #fff3d8; } .bb[disabled] { opacity: .35; }
.bseg { display: flex; } .bseg .bb { border-radius: 0; margin-left: -1px; } .bseg .bb:first-child { border-radius: 9px 0 0 9px; margin: 0; } .bseg .bb:last-child { border-radius: 0 9px 9px 0; } .bdot { width: 24px; height: 24px; border-radius: 50%; border: 2px solid rgba(255,255,255,.25); padding: 0; } .bdot.on { border-color: #fff; box-shadow: 0 0 0 2px var(--gold); }
#bd-pal { grid-area: pal; overflow-y: auto; padding: 8px; background: #140e09; border-right: 1px solid var(--edge); scrollbar-width: thin; scrollbar-color: rgba(255,198,90,.35) transparent; } #bd-pal h5 { margin: 8px 2px 5px; font-size: 11px; letter-spacing: .28em; color: var(--gold); } .ptools { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; }
.pt { padding: 2px; border-radius: 8px; border: 2px solid transparent; background: rgba(255,255,255,.04); line-height: 0; } .pt canvas { width: 100%; max-width: 36px; aspect-ratio: 1; border-radius: 5px; } .pt:hover { border-color: rgba(255,198,90,.4); } .pt.on { border-color: var(--gold); background: rgba(255,198,90,.2); }
#bd-cvw { grid-area: cv; position: relative; min-width: 0; min-height: 0; overflow: hidden; background: #050302; } #bd-cv { position: absolute; inset: 0; width: 100%; height: 100%; touch-action: none; cursor: crosshair; display: block; }
#bd-tool { position: absolute; left: 10px; top: 10px; pointer-events: none; padding: 5px 11px; border-radius: 8px; background: rgba(0,0,0,.62); font-size: 13px; font-weight: 700; letter-spacing: .12em; color: var(--gold); } #bd-zoom { position: absolute; right: 10px; top: 10px; display: flex; gap: 5px; } #bd-zoom .bb { background: rgba(0,0,0,.6); }
#bd-msg { grid-area: msg; display: flex; flex-wrap: wrap; gap: 4px 16px; align-items: center; padding: 7px 12px max(7px, env(safe-area-inset-bottom)); background: #17100a; border-top: 1px solid var(--edge); font: 500 13px 'Barlow', sans-serif; min-height: 33px; } #bd-msg span::before { content: '●'; margin-right: 6px; } #bd-msg .k1 { color: #9dff8a; } #bd-msg .k0 { color: #ff8a7a; } #bd-msg .k2 { color: #ffd27a; } #bd-msg em { margin-left: auto; color: var(--dim); font-style: normal; }
@media (max-width: 760px) { #builder { grid-template: "top" auto "cv" 1fr "msg" auto "pal" auto / 100%; } #bd-pal { display: flex; gap: 8px; overflow: auto hidden; border-right: 0; border-top: 1px solid var(--edge); padding: 6px 8px max(8px, env(safe-area-inset-bottom)); } #bd-pal h5 { display: none; } .ptools { display: flex; } .pt { flex: 0 0 46px; } .pt canvas { width: 38px; max-width: none; } #bd-msg em { display: none; } #bd-msg { font-size: 12px; } .bb { padding: 6px 9px; font-size: 12px; } }
@media (max-height: 520px) and (min-width: 761px) { #builder { grid-template-columns: 200px 1fr; } }
.shelf { display: grid; grid-template-columns: repeat(auto-fill, minmax(210px, 1fr)); gap: 10px; margin: 6px 0 4px; } .cv { text-align: left; padding: 8px; border-radius: 12px; border: 1px solid rgba(255,220,170,.14); background: rgba(255,255,255,.035); } button.cv:hover, button.cv.sel { border-color: var(--gold); background: rgba(255,198,90,.1); } .thumb { width: 100%; height: auto; border-radius: 8px; display: block; } .cv b { display: flex; justify-content: space-between; gap: 6px; margin-top: 7px; font-size: 14px; letter-spacing: .07em; color: var(--ink); overflow-wrap: anywhere; } .cv b i { font-style: normal; color: var(--gold); white-space: nowrap; letter-spacing: .02em; } .cv b i u { text-decoration: none; opacity: .22; } .cv small { display: block; color: var(--dim); font: 400 13px 'Barlow', sans-serif; margin-top: 2px; line-height: 1.35; letter-spacing: 0; } .cv .chips { margin-top: 7px; display: flex; flex-wrap: wrap; gap: 5px; }
.clrow { display: flex; flex-wrap: wrap; gap: 8px; margin: 6px 0; } #cl-code { flex: 1 1 200px; min-width: 0; font: 500 14px 'Barlow', sans-serif; color: var(--ink); background: rgba(0,0,0,.4); border: 1px solid var(--edge); border-radius: 9px; padding: 9px 12px; } #cl-msg { min-height: 18px; font: 500 13px 'Barlow', sans-serif; color: #ffd27a; }
#cc-pic .thumb { max-height: 38vh; width: auto; max-width: 100%; margin: 8px auto; } .cstars { font-size: 30px; letter-spacing: .2em; text-align: center; color: var(--gold); } .cstars u { text-decoration: none; opacity: .2; } .cgoals { display: grid; gap: 5px; margin: 8px 0; font: 500 14px 'Barlow', sans-serif; } .cgoals div { display: flex; gap: 9px; color: var(--dim); } .cgoals div.y { color: var(--ink); } .cgoals div::before { content: '☆'; color: var(--dim); } .cgoals div.y::before { content: '★'; color: var(--gold); }
#title .sbox.maker { border-color: rgba(120,190,255,.6); background: linear-gradient(160deg, rgba(40,90,150,.45), rgba(10,24,46,.45)); } #title .sbox.maker h4, #title .sbox.maker h4 span { color: #bfe0ff; } #title .sbox.maker .mini { border-color: rgba(150,205,255,.7); } #title .sbox.maker .thumb { margin: 7px 0 9px; }
`;
const HTML = {
  cavelist: `<div class="card xwide"><h2>THE CAVE BUILDER</h2><div class="sub">DRAW A CAVE, BEAT IT YOURSELF, THEN DARE SOMEBODY ELSE TO</div>
<h3>DRAW A NEW ONE</h3><div class="clrow">${SIZES.map(([n, w, h], i) => `<button class="bb${i ? '' : ' go'}" data-act="cave-new" data-size="${i}">${n} <small class="dimx">${w} × ${h}</small></button>`).join('')}<button class="bb" data-act="cave-new" data-size="nat">START FROM A NATURAL CAVE</button></div>
<h3>YOUR SHELF <span id="cl-n" class="dimx"></span></h3><div class="shelf" id="cl-mine"></div><div class="clrow"><input id="cl-code" placeholder="Paste a cave link here" autocomplete="off" spellcheck="false" maxlength="9000" aria-label="cave link"><button class="bb" data-act="cave-paste">OPEN IT</button></div><div id="cl-msg" role="status"></div>
<h3>FROM THE DRAWING OFFICE <span id="cl-stars" class="dimx"></span></h3><div class="shelf" id="cl-made"></div><div class="btns" style="margin-top:14px"><button class="mbtn" data-act="cave-title">BACK TO THE TITLE</button></div></div>`,
  cavecard: `<div class="card wide"><div class="lbl" id="cc-k" style="text-align:center"></div><h2 id="cc-t" style="text-align:center"></h2><div id="cc-body"></div><div id="cc-msg" class="sub" role="status" style="text-align:center;min-height:18px"></div><div class="btns two" id="cc-btns"></div></div>`,
  builder: `<div id="bd-top"><button class="bb" data-act="cave-shelf" title="Back to the shelf (ESC)">◀ SHELF</button><input id="bd-name" maxlength="${NAME_MAX}" aria-label="name of the cave" autocomplete="off" spellcheck="false"><div class="bseg" id="bd-bio" style="gap:6px">${BIOMES.slice(0, 5).map((b, i) => `<button class="bdot" data-bio="${i}" title="${b.name}" aria-label="${b.name}" style="background:${['#c98a54', '#69c0a4', '#a684dd', '#76b4cc', '#dc6a3c'][i]}"></button>`).join('')}</div>
<div class="bseg">${MODES.map(([k, n]) => `<button class="bb" data-bm="${k}">${n}</button>`).join('')}</div><button class="bb" data-act="cave-undo" title="Undo (Ctrl+Z)">↶</button><button class="bb" data-act="cave-redo" title="Redo (Ctrl+Y)">↷</button><button class="bb" id="bd-furn" data-act="cave-furnish" title="Let the game add crates, critters, traders and contracts wherever there is room">FURNISH: OFF</button><button class="bb go" data-act="cave-test" title="Play it (T)">▶ TEST IT</button><button class="bb" data-act="cave-ai" title="Let the AI try it">AI</button><button class="bb" data-act="cave-share">SHARE</button></div>
<div id="bd-pal"></div><div id="bd-cvw"><canvas id="bd-cv" class="clickable"></canvas><div id="bd-tool"></div><div id="bd-zoom"><button class="bb" data-act="cave-zo" aria-label="zoom out">−</button><button class="bb" data-act="cave-fit" aria-label="show all of it">⛶</button><button class="bb" data-act="cave-zi" aria-label="zoom in">+</button></div></div><div id="bd-msg"></div>`,
};
export const CAVE_SCREENS = ['cavelist', 'builder', 'cavecard'];
export function injectBuilder() {
  const st = document.createElement('style'); st.id = 'builder-css'; st.textContent = CSS; document.head.append(st);
  for (const k of CAVE_SCREENS) { const d = document.createElement('div'); d.className = 'screen hidden'; d.id = k; d.innerHTML = HTML[k]; $('ui').insertBefore(d, $('title')); }
  const again = document.createElement('button'); again.className = 'mbtn hidden'; again.id = 'pause-again'; again.dataset.act = 'cave-again'; again.innerHTML = 'START AGAIN<small>Back to the top of this cave</small>'; const c = $('pause-camp'); if (c) c.after(again);
}
const starsOf = (n) => '★'.repeat(n) + `<u>${'★'.repeat(3 - n)}</u>`;

export class Builder {
  // X: { store, show, screen(): name, play(plan, about), sound(name, opts), medal(key), url }
  constructor(X) {
    this.X = X; this.P = null; this.id = null; this.tool = 'air'; this.mode = 'pen'; this.undo = []; this.redo = []; this.view = null; this.cur = null; this.keys = false; this.pics = new Map(); this.ptrs = new Map(); this.dirty = false; this.sure = null;
    const cv = this.cv = $('bd-cv'); this.c = cv.getContext('2d');
    cv.addEventListener('pointerdown', (e) => this.down(e)); cv.addEventListener('pointermove', (e) => this.move(e)); for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, (e) => this.up(e));
    cv.addEventListener('wheel', (e) => { e.preventDefault(); const r = cv.getBoundingClientRect(); this.zoom(Math.exp(-e.deltaY * 0.0014), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    cv.addEventListener('pointerleave', () => { if (!this.ptrs.size && !this.keys) { this.cur = null; this.draw(); } });
    $('bd-name').addEventListener('input', () => { this.P.name = cleanName($('bd-name').value) || 'MY CAVE'; this.touch(false); }); $('bd-name').addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.target.blur(); } });
    $('cl-code').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); this.paste(); } });
    document.addEventListener('click', (e) => { const q = (a) => e.target.closest(`[data-${a}]`); let b; if ((b = q('pt'))) this.pick(b.dataset.pt); else if ((b = q('bio'))) this.biome(+b.dataset.bio); else if ((b = q('bm'))) this.setMode(b.dataset.bm); if (b) b.blur(); });
    addEventListener('resize', () => { if (this.X.screen() === 'builder') { this.view = null; this.draw(); } }); addEventListener('pagehide', () => this.save());
  }
  // ---------------------------------------------------------------- the shelf
  mine() { const a = this.X.store.get('caves', []); return Array.isArray(a) ? a.filter((q) => q && typeof q.code === 'string' && q.id) : []; }
  made() { const m = this.X.store.get('cavemade', {}); return m && typeof m === 'object' ? m : {}; }
  starsMade(o, m = this.made()) { const r = m[o.key]; return r ? (r.out ? 1 : 0) + (r.all ? 1 : 0) + (r.out && r.t <= o.par ? 1 : 0) : 0; }
  pic(code, P, w = 420, h = 200) { let i = this.pics.get(code); if (!i) { i = thumb(P, w, h).toDataURL(); if (this.pics.size > 60) this.pics.clear(); this.pics.set(code, i); } return `<img class="thumb" src="${i}" alt="">`; }
  shelf() {
    const all = this.mine(), m = this.made(); this.sure = null; $('cl-msg').textContent = ''; $('cl-n').textContent = all.length ? `${all.length} OF ${MOST}` : '';
    $('cl-mine').innerHTML = all.map((q) => { const P = decode(q.code); if (!P) return ''; return `<div class="cv">${this.pic(q.code, P)}<b>${esc(P.name)}<i>${q.t ? fmtS(q.t) : ''}</i></b><small>${q.from ? `Sent to you${P.par ? ` · time to beat ${fmtS(P.par)}` : ''}` : P.par ? 'Beaten by you, ready to share' : 'Not beaten yet'}</small><div class="chips"><button class="mini" data-act="cave-play" data-id="${q.id}">PLAY</button><button class="mini" data-act="cave-edit" data-id="${q.id}">${q.from ? 'COPY' : 'DRAW'}</button><button class="mini" data-act="cave-link" data-id="${q.id}">SHARE</button><button class="mini" data-act="cave-bin" data-id="${q.id}" aria-label="throw away">✕</button></div></div>`; }).join('') || '<small class="dimx">Nothing here yet. Your drawings are kept on this device.</small>';
    const got = CAVES.reduce((a, o) => a + this.starsMade(o, m), 0); $('cl-stars').textContent = `${got} OF ${CAVES.length * 3} STARS`;
    $('cl-made').innerHTML = CAVES.map((o) => { const P = strokes(o), r = m[o.key]; return `<button class="cv" data-act="cave-made" data-id="${o.key}">${this.pic(o.key, P)}<b>${esc(o.name)}<i>${starsOf(this.starsMade(o, m))}</i></b><small>${esc(o.about)}${r && r.t ? ` Best ${fmtS(r.t)}.` : ''}</small></button>`; }).join('');
  }
  put(P, o = {}) {
    const all = this.mine(); let id = o.id, q = all.find((a) => a.id === id);
    if (!q) { if (all.length >= MOST) return null; id = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); q = { id }; all.unshift(q); }
    Object.assign(q, { code: encode(P), at: Date.now() }, o.set || {}); this.X.store.set('caves', all); return id;
  }
  find(id) { const q = this.mine().find((a) => a.id === id); return q ? { ...q, P: decode(q.code) } : null; }
  say(t) { const e = $({ cavelist: 'cl-msg', cavecard: 'cc-msg' }[this.X.screen()] || 'bd-tool'); if (e) e.textContent = t; }
  act(a, el) {
    const id = el && el.dataset.id;
    switch (a) {
      case 'cave-new': this.fresh(el.dataset.size); break;
      case 'cave-paste': this.paste(); break;
      case 'cave-title': this.X.show('title'); break;
      case 'cave-shelf': this.leave(); break;
      case 'cave-made': { const o = CAVES.find((q) => q.key === id); if (o) this.card({ src: 'made', key: o.key, P: strokes(o), par: o.par, about: o.about }); break; }
      case 'cave-play': { const q = this.find(id); if (q && q.P) this.card({ src: q.from ? 'sent' : 'mine', id, P: q.P, par: q.from ? q.P.par : 0 }); break; }
      case 'cave-edit': { const q = this.find(id); if (q && q.P) { if (q.from) { if (this.mine().length >= MOST) { this.say('Your shelf is full: throw one away first'); return; } this.open({ ...q.P, par: 0 }, null); } else this.open(q.P, id); } break; }
      case 'cave-link': { const q = this.find(id); if (q && q.P) this.share(q.P); break; }
      case 'cave-bin': if (this.sure !== id) { this.sure = id; el.textContent = 'SURE?'; el.classList.add('warn'); } else { this.X.store.set('caves', this.mine().filter((q) => q.id !== id)); this.shelf(); } break;
      case 'cave-undo': this.step(this.undo, this.redo); break;
      case 'cave-redo': this.step(this.redo, this.undo); break;
      case 'cave-furnish': this.mark(); this.P.f = this.P.f ? 0 : 1; this.touch(); break;
      case 'cave-test': this.save(); this.X.play(this.P, { src: 'draft', id: this.id, P: clone(this.P), par: 0 }); break;
      case 'cave-ai': this.save(); this.X.play(this.P, { src: 'draft', id: this.id, P: clone(this.P), par: 0, auto: true }); break;
      case 'cave-share': this.save(); this.share(this.P); break;
      case 'cave-zi': this.zoom(1.3); break; case 'cave-zo': this.zoom(1 / 1.3); break; case 'cave-fit': this.view = null; this.draw(); break;
      case 'cave-go': this.X.play(this.now.P, { ...this.now }); break;
      case 'cave-watch': this.X.play(this.now.P, { ...this.now, auto: true }); break;
      case 'cave-keep': { const N = this.now, k = this.put(N.P, { set: { from: 1, t: N.best || 0 } }); if (k) { N.id = k; N.kept = true; } this.card(N, N.res); this.say(k ? 'It is on your shelf' : 'Your shelf is full: throw one away first'); break; }
      case 'cave-back': if (this.now && this.now.src === 'draft') this.show(); else this.X.show('cavelist'); break;
      case 'cave-send': this.share(this.now.P); break;
      case 'cave-next': { const i = CAVES.findIndex((o) => o.key === this.now.key), o = CAVES[i + 1]; if (o) this.card({ src: 'made', key: o.key, P: strokes(o), par: o.par, about: o.about }); break; }
    }
  }
  fresh(size) {
    if (this.mine().length >= MOST) { this.say('Your shelf is full: throw one away first'); return; }
    if (size === 'nat') { let P; try { P = natural(1, Math.floor(Math.random() * 5), 1 + Math.floor(Math.random() * 1e6)); } catch { P = blank(1); } this.open(P, null); this.touch(false); } else this.open(blank(+size, 0), null);
  }
  paste() { const P = decode($('cl-code').value); if (!P) { this.say('That is not a whole cave link. Copy all of it and try again.'); return; } $('cl-code').value = ''; this.sent(P); }
  sent(P) { this.card({ src: 'sent', P, par: P.par }); }
  // a cave can only be sent once its builder has got out of it
  async share(P) {
    if (!P.par) { this.say(this.X.screen() === 'builder' ? 'TEST IT AND GET OUT FIRST: THAT PROVES IT CAN BE DONE' : 'Get out of it yourself first: that proves it can be done'); this.X.sound('uiback'); return; }
    const url = this.X.url() + '#cave=' + encode(P), text = `${P.name}: a Gold Digger cave. My time is ${fmtS(P.par)}. Yours?`;
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ title: 'Gold Digger', text, url }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(url); this.say('LINK COPIED. SEND IT TO SOMEBODY'); this.X.sound('uiok'); } catch { prompt('Copy this link:', url); }
  }
  // ---------------------------------------------------------------- the card before and after
  card(N, res = null) {
    const o = this.now = N, P = N.P, made = N.src === 'made', M = compile(P), n = M.spawns.loot.filter((l) => ['gold', 'gem', 'chest'].includes(l.k)).length, best = made ? this.made()[N.key] : N.id ? this.find(N.id) : null; o.res = res; o.best = o.best || (best && best.t) || 0;
    $('cc-k').textContent = res ? (res.auto ? 'THE AI' : res.won ? 'OUT OF THE CAVE' : 'THE CAVE WINS') : made ? `DRAWING OFFICE · ${CAVES.findIndex((q) => q.key === N.key) + 1} OF ${CAVES.length}` : N.src === 'sent' ? 'SOMEBODY SENT YOU A CAVE' : 'ONE OF YOURS'; $('cc-t').textContent = P.name; $('cc-msg').textContent = '';
    const goals = (g) => `<div class="cgoals">${[['Get out', g[0]], [n ? `Take all ${n} treasures` : 'Nothing to take', g[1]], [N.par ? `Beat ${fmtS(N.par)}` : 'No time to beat yet', g[2]]].map(([t, y]) => `<div class="${y ? 'y' : ''}">${t}</div>`).join('')}</div>`, st = made && best ? [best.out, best.all, best.out && best.t <= N.par] : [0, 0, 0];
    let b = '';
    if (res) { const g = [res.won, res.won && res.all, res.won && N.par && res.t <= N.par + 0.05]; b = `<div class="cstars">${starsOf(g.filter(Boolean).length)}</div><div class="stats"><div class="stat"><span>TIME</span><b>${res.won ? fmtS(res.t) : '–'}</b></div><div class="stat"><span>TREASURE</span><b>${res.got} / ${res.of}</b></div><div class="stat"><span>GOLD</span><b>${res.gold.toLocaleString('en-US')}</b></div><div class="stat"><span>${N.src === 'made' ? 'FOREMAN' : 'TO BEAT'}</span><b>${N.par ? fmtS(N.par) : '–'}</b></div></div>${goals(g)}<p style="text-align:center">${res.auto ? (res.won ? 'It can be done. That does not count for you, though.' : 'Even the AI did not get out. Good or bad news, depending on the builder.') : !res.won ? (res.cause ? `Taken by ${esc(res.cause)}.` : 'You gave up on it.') : N.src === 'draft' ? 'It can be done, so you may share it. The time in the link is the one to beat.' : res.best ? 'Your best time in here.' : `Your best is ${fmtS(o.best)}.`}</p>`; }
    else b = `<div id="cc-pic"></div>${N.about ? `<p style="text-align:center">${esc(N.about)}</p>` : ''}${goals(st)}${o.best ? `<p style="text-align:center">Your best time: ${fmtS(o.best)}</p>` : ''}`;
    $('cc-body').innerHTML = b; if (!res) $('cc-pic').append(thumb(P, 640, 260));
    const B = (a, t, s, p) => `<button class="mbtn${p ? ' primary' : ''}" data-act="${a}">${t}<small>${s}</small></button>`, i = made ? CAVES.findIndex((q) => q.key === N.key) : -1, more = made && i < CAVES.length - 1;
    $('cc-btns').innerHTML = (res && res.won && !res.auto && more ? B('cave-next', 'NEXT CAVE', esc(CAVES[i + 1].name), 1) : '') + (N.src === 'draft' ? B('cave-back', 'BACK TO THE BOARD', 'Draw some more', 1) : '') + B('cave-go', res ? 'PLAY IT AGAIN' : 'DOWN YOU GO', res && !res.won && !res.auto ? 'It cannot win twice' : 'Three hearts, three sticks, three flares', !(res && res.won && more) && N.src !== 'draft')
      + (N.src !== 'sent' ? B('cave-watch', 'WATCH THE AI', 'See whether it can') : N.kept || N.id ? '' : B('cave-keep', 'KEEP IT', 'Put it on your shelf')) + (P.par && N.src !== 'made' ? B('cave-send', N.src === 'sent' ? 'PASS IT ON' : 'SHARE IT', 'Copy the link') : '') + (N.src === 'draft' ? '' : B('cave-back', 'BACK', 'To the shelf'));
    this.X.show('cavecard');
  }
  // a cave was played: N is what was given to play(), r = { won, t, got, of, all, gold, cause, auto }
  done(N, r) {
    if (!r.auto) {
      if (N.src === 'made') { const m = this.made(), q = m[N.key] || {}; if (r.won) { r.best = !q.t || r.t < q.t; q.t = r.best ? r.t : q.t; q.out = 1; if (r.all) q.all = 1; m[N.key] = q; this.X.store.set('cavemade', m); N.best = q.t; } if (CAVES.every((o) => (m[o.key] || {}).out)) this.X.medal('cave8'); if (CAVES.every((o) => this.starsMade(o, m) === 3)) this.X.medal('cave24'); }
      else if (r.won) {
        r.best = !N.best || r.t < N.best; if (r.best) N.best = r.t;
        if (N.src === 'sent') { if (N.par && r.t <= N.par + 0.05) this.X.medal('cavepar'); if (N.id && this.find(N.id)) this.put(N.P, { id: N.id, set: { t: N.best } }); }
        else { this.X.medal('cave1'); const q = N.id && this.find(N.id), was = q && q.P && planId(q.P) === planId(N.P) ? q.P.par : 0, par = was ? Math.min(was, r.t) : r.t; N.P.par = par; N.best = par; if (q) this.put(N.P, { id: N.id, set: { t: par } }); if (this.P && N.src === 'draft' && planId(this.P) === planId(N.P)) this.P.par = par; }
      }
    }
    this.card(N, r);
  }
  // ---------------------------------------------------------------- the drawing board
  open(P, id) { this.P = clone(P); this.id = id; this.undo = []; this.redo = []; this.view = null; this.dirty = false; this.told = false; this.keys = false; this.cur = null; this.show(); }
  show() { if (!this.P) { this.X.show('cavelist'); return; } this.X.show('builder'); $('bd-name').value = this.P.name; this.palette(); this.pick(this.tool); this.setMode(this.mode); this.look(); requestAnimationFrame(() => this.draw()); }
  leave() { this.save(); if (this.dirty && !this.told) { this.told = true; this.say('This cave could not be saved: the shelf is full. Press SHELF again to leave without it'); return; } this.told = false; this.X.show('cavelist'); }
  save() { if (!this.P || !this.dirty) return; const id = this.put(this.P, { id: this.id, set: { t: this.P.par || 0 } }); if (id) { this.id = id; this.dirty = false; } }
  palette() {
    const b = this.P.b; if (this.palB === b) return; this.palB = b; const pal = $('bd-pal'); pal.innerHTML = '';
    GROUPS.forEach((g, i) => { const h = document.createElement('h5'), d = document.createElement('div'); h.textContent = g; d.className = 'ptools'; const list = SYMS.filter((q) => q.g === i).map((q) => [q.k, q.name]); if (i === 0) list.splice(0, 2, ['air', 'DIG OUT'], ['rock', 'ROCK']); if (i === 1) list.unshift(['in', 'THE LIFT DOWN: START'], ['out', 'THE WAY OUT']); for (const [k, n] of list) { const e = document.createElement('button'); e.className = 'pt'; e.dataset.pt = k; e.title = n; e.setAttribute('aria-label', n); e.append(iconCanvas(k, b)); d.append(e); } pal.append(h, d); });
  }
  tools() { return [...document.querySelectorAll('#bd-pal .pt')].map((e) => e.dataset.pt); }
  pick(k) { this.tool = k; const s = k === 'in' ? 'THE LIFT DOWN: START' : k === 'out' ? 'THE WAY OUT' : SYMS[S[k]].name; document.querySelectorAll('#bd-pal .pt').forEach((e) => { const on = e.dataset.pt === k; e.classList.toggle('on', on); if (on) e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }); $('bd-tool').textContent = s; }
  setMode(m) { this.mode = m; document.querySelectorAll('[data-bm]').forEach((e) => e.classList.toggle('on', e.dataset.bm === m)); }
  biome(b) { if (b === this.P.b) return; this.mark(); this.P.b = b; this.palette(); this.pick(this.tool); this.touch(); }
  mark() { this.undo.push(clone(this.P)); if (this.undo.length > 80) this.undo.shift(); this.redo = []; }
  step(a, b) { if (!a.length || this.ptrs.size) return; b.push(clone(this.P)); const n = this.P.name; this.P = a.pop(); this.P.name = n; this.dirty = true; this.palette(); this.pick(this.tool); this.look(); this.draw(); }
  // something was drawn: whoever got out of the old cave has to do it again
  touch(drawn = true) { if (drawn) this.P.par = 0; this.dirty = true; clearTimeout(this.saveT); this.saveT = setTimeout(() => this.save(), 1200); if (drawn) { this.look(); this.draw(); } }
  look() {
    const P = this.P; this.M = compile(P); document.querySelectorAll('[data-bio]').forEach((e) => e.classList.toggle('on', +e.dataset.bio === P.b)); $('bd-furn').textContent = `FURNISH: ${P.f ? 'ON' : 'OFF'}`; $('bd-furn').classList.toggle('on', !!P.f);
    document.querySelector('[data-act="cave-undo"]').toggleAttribute('disabled', !this.undo.length); document.querySelector('[data-act="cave-redo"]').toggleAttribute('disabled', !this.redo.length);
    clearTimeout(this.lookT); this.lookT = setTimeout(() => { if (this.X.screen() !== 'builder' || this.P !== P) return; const r = check(P); this.report = r; $('bd-msg').innerHTML = r.list.map((q) => `<span class="k${q.ok}">${q.t}</span>`).join('') + (P.par ? `<span class="k1">You got out in ${fmtS(P.par)}: ready to share</span>` : '') + '<em>Right click digs out · wheel zooms · arrows and SPACE draw too</em>'; }, 160);
  }
  fit() { const r = this.cv.parentElement.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); this.cv.width = Math.max(1, Math.round(r.width * d)); this.cv.height = Math.max(1, Math.round(r.height * d)); this.d = d; const s = Math.min((r.width - 16) / this.P.w, (r.height - 16) / this.P.h); this.view = { s, min: s, x: (r.width - this.P.w * s) / 2, y: (r.height + this.P.h * s) / 2, w: r.width, h: r.height }; }
  hold() { const v = this.view, W = this.P.w * v.s, H = this.P.h * v.s, pad = 40; v.x = W < v.w ? (v.w - W) / 2 : Math.min(pad, Math.max(v.w - W - pad, v.x)); v.y = H < v.h ? (v.h + H) / 2 : Math.max(v.h - pad, Math.min(H + pad, v.y)); }
  zoom(f, px, py) { const v = this.view; if (!v) return; px ??= v.w / 2; py ??= v.h / 2; const s = Math.max(v.min, Math.min(48, v.s * f)), k = s / v.s; v.x = px - (px - v.x) * k; v.y = py - (py - v.y) * k; v.s = s; this.hold(); this.draw(); }
  draw() { if (this.X.screen() !== 'builder' || !this.P) return; if (this.raf) return; this.raf = requestAnimationFrame(() => { this.raf = 0; this.paint(); }); }
  paint() {
    if (!this.P || this.X.screen() !== 'builder') return; if (!this.view) this.fit(); const v = this.view, d = this.d, c = this.c, s = v.s * d; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#050302'; c.fillRect(0, 0, this.cv.width, this.cv.height); drawPlan(c, this.P, s, v.x * d, v.y * d, { grid: v.s > 9, marks: true, M: this.M });
    if (this.cur) { const [x, y] = this.cur, b = this.box0 ? [Math.min(x, this.box0[0]), Math.min(y, this.box0[1]), Math.max(x, this.box0[0]), Math.max(y, this.box0[1])] : this.tool === 'in' || this.tool === 'out' ? [x - 1, y, x, y + 1] : [x, y, x, y]; c.strokeStyle = '#fff3c8'; c.lineWidth = 2 * d; c.strokeRect(v.x * d + b[0] * s, v.y * d - (b[3] + 1) * s, (b[2] - b[0] + 1) * s, (b[3] - b[1] + 1) * s); }
  }
  cellAt(e) { const r = this.cv.getBoundingClientRect(), v = this.view; return [Math.floor((e.clientX - r.left - v.x) / v.s), Math.floor((v.y - (e.clientY - r.top)) / v.s)]; }
  inside(x, y) { return x >= 2 && y >= 2 && x < this.P.w - 2 && y < this.P.h - 2; }
  setCell(x, y, k) { if (!this.inside(x, y)) return false; const i = y * this.P.w + x, v = S[k]; if (this.P.c[i] === v) return false; if (LIMIT[k]) { let n = 0; for (const q of this.P.c) if (q === v) n++; if (n >= LIMIT[k]) { $('bd-tool').textContent = `NO MORE THAN ${LIMIT[k]} OF THOSE`; return false; } } this.P.c[i] = v; return true; }
  // the right button (or DELETE) digs a cell out, and fills an empty one
  toolFor(alt, x, y) { return !alt ? this.tool : at(this.P, x, y) === S.air ? 'rock' : 'air'; }
  begin(x, y, alt) {
    if (!this.view) this.fit(); const k = this.toolFor(alt, x, y); this.keep = clone(this.P); this.kept = this.undo.length; this.mark(); this.stroke = k; this.last = [x, y];
    if (k === 'in' || k === 'out') { const q = k === 'in' ? 's' : 'e'; this.P[q] = liftFits(this.P, q, x, y); this.look(); this.draw(); return; }
    if (this.mode === 'box' && !alt) { this.box0 = [x, y]; this.draw(); return; }
    if (this.mode === 'fill' && !alt && !SYMS[S[k]].th) { this.flood(x, y, k); return; }
    this.setCell(x, y, k); this.M = compile(this.P); this.draw();
  }
  drag(x, y) {
    const k = this.stroke; if (!k) return; if (k === 'in' || k === 'out') { const q = k === 'in' ? 's' : 'e'; this.P[q] = liftFits(this.P, q, x, y); this.M = compile(this.P); this.draw(); return; } if (this.box0 || (this.mode === 'fill' && !SYMS[S[k]].th)) { this.draw(); return; }
    let [a, b] = this.last, ch = false; const n = Math.max(Math.abs(x - a), Math.abs(y - b)); for (let i = 1; i <= n; i++) ch = this.setCell(Math.round(a + (x - a) * i / n), Math.round(b + (y - b) * i / n), k) || ch; this.last = [x, y]; if (ch) this.M = compile(this.P); this.draw();
  }
  end(x, y) {
    if (!this.stroke) return; if (this.box0) { const [a, b] = this.box0; for (let yy = Math.min(b, y); yy <= Math.max(b, y); yy++) for (let xx = Math.min(a, x); xx <= Math.max(a, x); xx++) this.setCell(xx, yy, this.stroke); this.box0 = null; } this.stroke = null; const K = this.keep; this.keep = null;
    const same = K && K.c.every((v, i) => v === this.P.c[i]) && K.s.join() === this.P.s.join() && K.e.join() === this.P.e.join(); if (same) { this.undo.pop(); this.draw(); return; } this.X.sound('uimove', { vol: 0.35 }); this.touch();
  }
  cancel() { if (!this.stroke) return; this.stroke = null; this.box0 = null; this.P = this.keep; this.undo.pop(); this.keep = null; this.M = compile(this.P); this.draw(); }
  flood(x, y, k) { if (!this.inside(x, y)) return; const P = this.P, from = at(P, x, y), v = S[k]; if (from === v) return; const q = [[x, y]]; while (q.length) { const [a, b] = q.pop(); if (!this.inside(a, b) || P.c[b * P.w + a] !== from) continue; P.c[b * P.w + a] = v; q.push([a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]); } this.M = compile(P); this.draw(); }
  down(e) {
    if (this.X.screen() !== 'builder' || !this.view) return; e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); try { this.cv.setPointerCapture(e.pointerId); } catch { /* a made-up pointer */ }
    this.keys = false; this.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (this.ptrs.size === 2) { this.cancel(); this.pinch = this.gap(); return; } if (this.ptrs.size > 2) return;
    if (e.button === 1) { this.pan = true; return; } const [x, y] = this.cellAt(e); this.cur = [x, y]; this.begin(x, y, e.button === 2);
  }
  gap() { const [a, b] = [...this.ptrs.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
  move(e) {
    if (this.X.screen() !== 'builder' || !this.view) return; const p = this.ptrs.get(e.pointerId), v = this.view;
    if (p) { const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; if (this.pan) { v.x += dx; v.y += dy; this.hold(); this.draw(); return; } if (this.ptrs.size >= 2 && this.pinch) { const g = this.gap(), r = this.cv.getBoundingClientRect(); v.x += g.x - this.pinch.x; v.y += g.y - this.pinch.y; this.zoom(g.d / this.pinch.d, g.x - r.left, g.y - r.top); this.pinch = g; return; } }
    const [x, y] = this.cellAt(e); if (this.cur && this.cur[0] === x && this.cur[1] === y) return; this.cur = [x, y]; if (p && this.stroke) this.drag(x, y); else this.draw();
  }
  up(e) { if (!this.ptrs.has(e.pointerId)) return; this.ptrs.delete(e.pointerId); this.pan = false; if (this.pinch) { if (!this.ptrs.size) this.pinch = null; return; } if (e.type === 'pointercancel') this.cancel(); else { const [x, y] = this.view ? this.cellAt(e) : this.cur; this.end(x, y); } if (e.pointerType === 'touch') { this.cur = null; this.draw(); } }
  // keyboard and gamepad: a cursor of its own. Returns true when the key was for the board
  key(k, e) {
    if (e && (e.ctrlKey || e.metaKey)) { if (k === 'KeyZ') this.act(e.shiftKey ? 'cave-redo' : 'cave-undo'); else if (k === 'KeyY') this.act('cave-redo'); return true; }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[k];
    if (d) { if (!this.view) this.fit(); const [x, y] = this.keys && this.cur ? this.cur : this.cur || [this.P.s[0], this.P.s[1]], n = this.cur || this.keys ? [Math.max(2, Math.min(this.P.w - 3, x + d[0])), Math.max(2, Math.min(this.P.h - 3, y + d[1]))] : [x, y]; this.keys = true; this.cur = n; const v = this.view, X = v.x + (n[0] + 0.5) * v.s, Y = v.y - (n[1] + 0.5) * v.s; if (X < 30) v.x += 30 - X; if (X > v.w - 30) v.x -= X - v.w + 30; if (Y < 30) v.y += 30 - Y; if (Y > v.h - 30) v.y -= Y - v.h + 30; this.draw(); return true; }
    if ((k === 'Space' || k === 'Enter' || k === 'Delete' || k === 'Backspace') && !this.ptrs.size) { if (!this.cur) this.cur = this.P.s.slice(); const [x, y] = this.cur; this.keys = true; if (this.box0) { this.end(x, y); return true; } this.begin(x, y, k === 'Delete' || k === 'Backspace'); if (!this.box0) this.end(x, y); return true; }
    if (k === 'KeyQ' || k === 'KeyE' || k === 'BracketLeft' || k === 'BracketRight') { const t = this.tools(), i = t.indexOf(this.tool), n = k === 'KeyQ' || k === 'BracketLeft' ? -1 : 1; this.pick(t[(i + n + t.length) % t.length]); return true; }
    if (/^Digit[123]$/.test(k)) { this.setMode(MODES[+k.slice(5) - 1][0]); return true; } if (k === 'KeyT') { this.act('cave-test'); return true; } if (k === 'Equal') { this.zoom(1.3); return true; } if (k === 'Minus') { this.zoom(1 / 1.3); return true; }
    return true;
  }
  // the box on the title's noticeboard
  box() { const m = this.made(), got = CAVES.reduce((a, o) => a + this.starsMade(o, m), 0), o = CAVES.find((q) => this.starsMade(q, m) < 3) || CAVES[CAVES.length - 1], n = this.mine().length; return `<div class="sbox maker"><h4>THE CAVE BUILDER<span>EIGHT CAVES</span></h4><p>Draw a cave of your own, get out of it alive, and send the link to somebody who thinks they are good at this. Eight caves are ready to play.</p>${this.pic(o.key, strokes(o))}<button class="mini" data-act="caves">${n || got ? `${got} OF ${CAVES.length * 3} STARS · ${n} OF YOUR OWN` : 'TO THE DRAWING BOARD'}</button></div>`; }
}

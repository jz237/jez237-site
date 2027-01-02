import * as THREE from 'three';
import type {DesertTerrarium} from '../main';
import type {Journal} from './Journal';
import {MOMENTS, NOTES} from './JournalNotes';
import type {Moment} from './Moments';

/** Kept clear round the dragon when the case moves aside for the page (px). */
const ROOM = 90;
const day = (t: number) => new Date(t).toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric'});
const hour = (t: number) => new Date(t).toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'});

function make<K extends keyof HTMLElementTagNameMap>(tag: K, more: Partial<HTMLElementTagNameMap[K]> = {}, ...inside: (Node | string)[]) {
  const e = Object.assign(document.createElement(tag), more); e.append(...inside); return e;
}

/**
 * The journal as the visitor reads it: beside the case, or on a phone over the
 * lower part of the screen. The case lives on behind it, moved a little aside if
 * the dragon would otherwise be under the page.
 */
export class JournalPage {
  private panel?: HTMLElement;
  private body!: HTMLElement;
  /** What stays above it while it is scrolled: the title, or the way back. */
  private top!: HTMLElement;
  /** The one that is shown large. */
  private one: Moment | null = null;
  private asking = false;
  private scrolled = 0;
  /** What was new when the page was opened, or has come since. */
  private urls = new Map<Moment, string>();
  private button = document.getElementById('journal') as HTMLButtonElement | null;
  private still = matchMedia('(prefers-reduced-motion:reduce)');
  /** How far the picture has moved aside for the page (CSS px), and when that was. */
  private aside = {x: 0, y: 0, at: 0};
  private bare = false;
  private down = {x: 0, y: 0};
  open = false;

  constructor(private app: DesertTerrarium, private journal: Journal) {
    const {button} = this; if (!button) return;
    button.setAttribute('aria-expanded', 'false'); button.onclick = () => this.toggle();
    addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.toLowerCase() === 'j' && !e.repeat) this.toggle();
      if (this.one && this.panel?.contains(document.activeElement) && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {e.preventDefault(); this.turn(e.key === 'ArrowLeft' ? -1 : 1);}
    });
    // A tap beside it puts it away, and does nothing else; who drags to look round keeps it.
    addEventListener('pointerdown', e => {this.down = {x: e.clientX, y: e.clientY};}, {capture: true});
    addEventListener('pointerup', e => {
      if (!this.open || e.target !== app.renderer.domElement || e.button !== 0 || Math.hypot(e.clientX - this.down.x, e.clientY - this.down.y) > 5) return;
      app.watching.woke = true; this.close();
    }, {capture: true});
  }

  toggle() {if (this.open) this.close(true); else this.show();}

  show() {
    // (Moving the furniture takes the whole page.)
    if (this.open || !this.button || document.body.classList.contains('arranging')) return;
    this.app.tools.close(); this.open = true; this.one = null; this.asking = false; this.scrolled = 0; this.bare = document.body.classList.contains('no-ui');
    const panel = this.panel ??= this.build(); panel.hidden = false; this.draw();
    void panel.offsetWidth; panel.classList.remove('off'); document.body.classList.add('reading');
    this.button.setAttribute('aria-expanded', 'true'); this.mark(); panel.focus({preventScroll: true});
  }
  /** `back`: the keyboard goes back to the button, or while that is hidden to the one that brings it back. */
  close(back = false) {
    const {panel} = this; if (!this.open || !panel) return;
    this.open = false; back ||= panel.contains(document.activeElement);
    panel.classList.add('off'); document.body.classList.remove('reading'); this.button!.setAttribute('aria-expanded', 'false');
    setTimeout(() => {if (!this.open) {panel.hidden = true; this.body.replaceChildren(); this.forget();}}, this.still.matches ? 0 : 260);
    this.journal.book.fresh.clear(); this.mark(); if (back) (document.body.classList.contains('no-ui') ? document.getElementById('show')! : this.button!).focus({preventScroll: true});
  }
  /** One step back: the question, the large picture, the page. False if it is not open. */
  back() {
    if (!this.open) return false;
    if (this.asking) this.ask(false); else if (this.one) this.look(null); else this.close(true);
    return true;
  }

  /** A quiet dot on the button while there is something new in it. */
  mark() {
    const {button} = this, n = this.open ? 0 : this.journal.book.fresh.size; if (!button) return;
    button.classList.toggle('new', n > 0);
    if (n) button.setAttribute('aria-label', `Journal, ${n} new ${n > 1 ? 'notes' : 'note'}`); else button.removeAttribute('aria-label');
  }
  /** Something has been added, or has a new picture. */
  refresh(m?: Moment) {
    if (m) this.drop(m);
    if (this.open && (!this.one || this.one === m)) this.draw();
  }

  private drop(m: Moment) {const url = this.urls.get(m); if (url) {this.urls.delete(m); URL.revokeObjectURL(url);}}
  private forget() {for (const m of [...this.urls.keys()]) this.drop(m);}

  private build() {
    const shut = make('button', {className: 'shut', textContent: '✕', onclick: () => this.close(true)}); shut.setAttribute('aria-label', 'Close the journal');
    this.top = make('div', {className: 'top'}); this.body = make('div', {className: 'pages'}); this.body.dataset.scrolls = '';
    const panel = make('aside', {id: 'field-journal', className: 'off', hidden: true, tabIndex: -1}, this.top, shut, this.body);
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Field journal');
    this.button!.setAttribute('aria-controls', panel.id); document.body.append(panel); return panel;
  }

  /** The picture of one, once it has been fetched. */
  private picture(m: Moment, large = false) {
    const box = make('span', {className: 'picture'}), {name} = NOTES[m];
    if (!this.journal.book.notes.seen[m]!.good) {box.classList.add('none'); box.append('Seen, without a picture'); return box;}
    const put = (url: string) => {const img = new Image(); img.alt = large ? `${name}, as you saw it` : ''; img.src = url; box.replaceChildren(img);}, had = this.urls.get(m);
    if (had) put(had);
    else void this.journal.album.get(m).then(blob => {
      if (!this.open) return;
      // (The next chance will be taken for another.)
      if (!blob) {this.journal.book.blank(m); box.classList.add('none'); box.append('The picture is no longer there'); return;}
      let url = this.urls.get(m); if (!url) this.urls.set(m, url = URL.createObjectURL(blob)); put(url);
    });
    return box;
  }

  /** Writes the page anew; the reader stays where they were. */
  private draw() {
    const {body} = this, held = (this.panel!.contains(document.activeElement) ? document.activeElement as HTMLElement : null)?.dataset.is, top = body.scrollTop;
    if (this.one) this.single(this.one); else this.all();
    body.scrollTop = top; if (held) this.at(held)?.focus({preventScroll: true});
  }
  private at(is: string) {return this.panel!.querySelector<HTMLElement>(`[data-is="${is}"]`);}
  private press(is: string, text: string, onclick: () => void, className = '') {const b = make('button', {className, onclick}, text); b.dataset.is = is; return b;}

  private all() {
    const {book} = this.journal, {order, notes} = book, rest = MOMENTS.filter(m => !notes.seen[m]);
    const grid = make('ul', {className: 'seen'}, ...order.map(m => {
      const b = make('button', {onclick: () => this.look(m)}, this.picture(m), make('b', {}, NOTES[m].name), make('small', {}, day(notes.seen[m]!.at)));
      b.dataset.is = m; if (book.fresh.has(m)) {b.classList.add('new'); b.append(make('span', {className: 'said'}, ', new'));}
      return make('li', {}, b);
    }));
    const hints = make('ul', {className: 'unseen'}, ...rest.map(m => make('li', {}, make('b', {}, NOTES[m].name), make('span', {}, NOTES[m].hint))));
    this.top.replaceChildren(make('h2', {}, 'Field journal'));
    this.body.replaceChildren(make('p', {className: 'begun'}, `Begun on ${day(notes.begun)}. ${this.journal.book.lasting ? 'Kept in this browser only.' : 'This browser keeps nothing: it lasts as long as the page is open.'}`),
      ...(order.length ? [grid] : [make('p', {className: 'empty'}, 'What you see the dragon do is noted here, with a picture and a few words about why. Nothing yet; it is enough to watch for a while.')]),
      ...(rest.length ? [make('h3', {}, 'Not yet seen'), hints] : []), ...(order.length ? [this.end()] : []));
  }
  private end() {
    if (!this.asking) return make('footer', {}, this.press('anew', 'Start a new journal', () => this.ask(true), 'quiet'));
    const f = make('footer', {className: 'asking'}, make('p', {id: 'journal-anew'}, 'This removes all notes and pictures from this browser. They cannot be brought back.'),
      make('div', {}, this.press('keep', 'Keep this one', () => this.ask(false)), this.press('yes', 'Start a new one', () => {this.asking = false; void this.journal.anew(); this.forget(); this.draw(); this.body.scrollTop = 0; this.panel!.focus({preventScroll: true});}, 'quiet')));
    f.setAttribute('role', 'group'); f.setAttribute('aria-labelledby', 'journal-anew'); return f;
  }
  private ask(yes: boolean) {this.asking = yes; this.draw(); const b = this.at(yes ? 'keep' : 'anew'); if (yes) this.body.scrollTop = this.body.scrollHeight; b?.focus();}

  /** Shows one large, or with null all of them again. */
  private look(m: Moment | null) {
    const from = this.one; if (m && !from) this.scrolled = this.body.scrollTop;
    this.one = m; this.asking = false; this.draw(); this.body.scrollTop = m ? 0 : this.scrolled;
    (m ? this.at('back') : from && this.at(from))?.focus({preventScroll: true});
  }
  private turn(by: number) {
    const {order} = this.journal.book, to = order[order.indexOf(this.one!) + by]; if (!to) return;
    const held = (document.activeElement as HTMLElement | null)?.dataset.is; this.one = to; this.draw(); this.body.scrollTop = 0;
    const b = this.at(held ?? 'back') as HTMLButtonElement | null; (b && !b.disabled ? b : this.at('back'))?.focus({preventScroll: true});
  }
  private single(m: Moment) {
    const {order, notes} = this.journal.book, {name, text} = NOTES[m], {at, good} = notes.seen[m]!, i = order.indexOf(m);
    const go = (is: string, sign: string, label: string, by: number) => {const b = this.press(is, sign, () => this.turn(by)); b.disabled = !order[i + by]; b.setAttribute('aria-label', label); return b;};
    const save = this.press('save', 'Save picture', () => void this.save(m)), row = make('nav', {}, ...(good ? [save] : []), go('newer', '‹', 'The one after it', -1), go('older', '›', 'The one before it', 1));
    const words = make('div', {className: 'words'}, make('h3', {}, name), make('small', {}, `First seen on ${day(at)}, ${hour(at)}`), make('p', {}, text)); words.setAttribute('aria-live', 'polite');
    this.top.replaceChildren(this.press('back', '← All notes', () => this.look(null), 'quiet'));
    this.body.replaceChildren(make('div', {className: 'one'}, this.picture(m, true), words, row));
  }
  private async save(m: Moment) {
    const blob = await this.journal.album.get(m); if (!blob) return;
    // (Swedes write a date as it is wanted here, 2026-12-26; and it is the visitor's own day.)
    const url = URL.createObjectURL(blob), a = make('a', {href: url, download: `bearded-dragon-${m}-${new Date(this.journal.book.notes.seen[m]?.at ?? Date.now()).toLocaleDateString('sv-SE')}.${blob.type.slice(6).replace('jpeg', 'jpg')}`});
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 20000);
  }

  /** Before each picture: the case makes room for the page. */
  frame() {
    const {aside, app, open} = this; if (!open && !aside.x && !aside.y) return;
    if (open) {
      // The film does not begin while somebody reads.
      app.watching['idle'] = 0;
      if (!this.bare && document.body.classList.contains('no-ui')) return this.close();
    }
    const {camera} = app, W = innerWidth, H = innerHeight, now = performance.now(), dt = Math.min(.1, (now - aside.at) / 1000); aside.at = now;
    // A photograph is of the whole view.
    if (app.post.taps > 64) {camera.clearViewOffset(); return;}
    let x = 0, y = 0;
    if (open) {
      const r = this.panel!.getBoundingClientRect(), sheet = r.width > W * .8, right = sheet ? W : r.left, bottom = sheet ? r.top : H;
      if (app.watching.mode) {x = (W - right) / 2; y = (H - bottom) / 2;} else {
        // Where its middle would be without any of this.
        const {spine, view} = this.dragon(), p = spine.applyMatrix4(view), k = H / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.max(.05, -p.z), px = W / 2 + p.x * k, py = H / 2 - p.y * k;
        x = Math.min(Math.max(0, px + Math.min(ROOM + .12 * k, right * .4) - right), W - right); y = sheet ? Math.min(Math.max(0, py + Math.min(ROOM, bottom * .3) - bottom), H - bottom) : 0;
      }
    }
    const f = this.still.matches ? 1 : 1 - Math.exp(-dt * 5); aside.x += (x - aside.x) * f; aside.y += (y - aside.y) * f;
    if (!open && Math.abs(aside.x) + Math.abs(aside.y) < .4) aside.x = aside.y = 0;
    if (aside.x || aside.y) camera.setViewOffset(W, H, aside.x, aside.y, W, H); else camera.clearViewOffset();
  }
  private dragon() {const {app} = this; app.camera.updateMatrixWorld(); return {spine: app.rig.spinePoints()[1].clone().add(app.raised), view: app.camera.matrixWorldInverse};}
}

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Notebook} from '../lib/Journal';
import {JournalPage} from '../lib/JournalPage';

/** As much of an element as the journal's page asks for. */
class Piece {
  [more: string]: any;
  id = ''; className = ''; hidden = false; dataset: Record<string, string> = {}; children: Piece[] = []; parent: Piece | null = null; scrollTop = 0; told: Record<string, string> = {}; style = {};
  constructor(public tag: string, private page: {activeElement: Piece | null}) {}
  classList = {
    all: () => this.className.split(' ').filter(Boolean), contains: (c: string) => this.classList.all().includes(c),
    add: (c: string) => void this.classList.toggle(c, true), remove: (c: string) => void this.classList.toggle(c, false),
    toggle: (c: string, on = !this.classList.contains(c)) => {this.className = [...this.classList.all().filter(x => x !== c), ...on ? [c] : []].join(' '); return on;},
  };
  append(...more: (Piece | string)[]) {for (const m of more) if (m instanceof Piece) {m.parent = this; this.children.push(m);} else this.text = (this.text ?? '') + m;}
  replaceChildren(...more: (Piece | string)[]) {this.children = []; this.text = ''; this.append(...more);}
  remove() {if (this.parent) this.parent.children = this.parent.children.filter(c => c !== this);}
  contains(e: Piece | null): boolean {return !!e && (e === this || this.children.some(c => c.contains(e)));}
  setAttribute(k: string, v: string) {this.told[k] = v;} removeAttribute(k: string) {delete this.told[k];}
  /** One that cannot be seen takes no focus. */
  focus() {if (!this.unseen?.()) this.page.activeElement = this;} click() {this.onclick?.(); this.clicked?.(this);}
  all(): Piece[] {return [this, ...this.children.flatMap(c => c.all())];}
  querySelector(q: string) {const [, k, v] = /^\[data-(\w+)="(.+)"\]$/.exec(q)!; return this.all().find(e => e.dataset[k] === v) ?? null;}
  /** Only lists such as 'input,.list,[data-scrolls]'. */
  closest(q: string): Piece | null {
    const fits = q.split(',').some(p => p[0] === '.' ? this.classList.contains(p.slice(1)) : p[0] === '[' ? /^\[data-(\w+)\]$/.exec(p)![1] in this.dataset : p === this.tag); return fits ? this : this.parent?.closest(q) ?? null;
  }
}

function page() {
  const g = globalThis as any, before = Object.fromEntries(['document', 'addEventListener', 'matchMedia', 'setTimeout'].map(k => [k, g[k]])), heard: Record<string, ((e: any) => void)[]> = {}, saved: string[] = [];
  const doc: any = {activeElement: null}, make = (tag: string) => {const e = new Piece(tag, doc); e.clicked = (x: Piece) => {if (x.tag === 'a') saved.push(x.download);}; return e;};
  const body = doc.body = make('body'), button = make('button'), show = make('button'), canvas = make('canvas'); button.id = 'journal'; show.id = 'show'; button.unseen = () => body.classList.contains('no-ui'); show.unseen = () => !button.unseen(); body.append(button, show, canvas);
  Object.assign(doc, {createElement: make, getElementById: (id: string) => body.all().find(e => e.id === id) ?? null, addEventListener: (type: string, f: any) => (heard[type] ??= []).push(f)});
  Object.assign(g, {document: doc, matchMedia: () => ({matches: true}), addEventListener: (type: string, f: any) => (heard[type] ??= []).push(f), setTimeout: () => 0});
  const book = new Notebook(null), app: any = {tools: {close() {}}, watching: {}, sound: {touched() {}}, renderer: {domElement: canvas}}, album = {get: async () => new Blob(['x'], {type: 'image/webp'})};
  const send = (type: string, e: any) => {for (const f of heard[type] ?? []) f(e);};
  return {doc, body, button, show, canvas, book, app, send, saved, it: new JournalPage(app, {book, album} as any) as any, done: () => Object.assign(g, before)};
}

test('a finger can scroll the journal, but not the page', async () => {
  const p = page();
  try {
    // (It brings a style sheet along, which node cannot read.)
    const selector = /closest\?\.\('([^']+data-scrolls[^']*)'\)/.exec(readFileSync(new URL('../lib/Phone.ts', import.meta.url), 'utf8'))![1];
    p.book.note('bask', 0, 1); p.it.show(); const {body, top} = p.it, [hint] = body.all().filter((e: Piece) => e.tag === 'span'), [picture] = body.all().filter((e: Piece) => e.dataset.is === 'bask');
    for (const e of [body, hint, picture]) assert.equal(e.closest(selector), body); assert.equal(p.canvas.closest(selector), null); assert.equal(top.closest(selector), null);
    // What stays above it: the title, and in a single note the way back, which has the keyboard.
    assert.equal(top.children[0].text, 'Field journal'); picture.click(); assert.equal(top.children[0].dataset.is, 'back'); assert.equal(p.doc.activeElement, top.children[0]);
    top.children[0].click(); assert.equal(p.doc.activeElement.dataset.is, 'bask');
  } finally {p.done();}
});

test('closed, it gives the keyboard back to what can be seen, and it does not open over the furniture', () => {
  const p = page();
  try {
    p.it.toggle(); assert.ok(p.it.open); assert.ok(p.it.back()); assert.equal(p.doc.activeElement, p.button);
    p.body.classList.add('no-ui'); p.show.focus(); p.it.toggle(); assert.notEqual(p.doc.activeElement, p.show); p.it.back(); assert.equal(p.doc.activeElement, p.show);
    p.body.className = 'arranging'; p.it.toggle(); assert.equal(p.it.open, false);
  } finally {p.done();}
});

test('a tap beside it only closes it, a drag leaves it open', () => {
  const p = page(), tap = (by: number) => {p.send('pointerdown', {clientX: 10, clientY: 10}); p.send('pointerup', {target: p.canvas, button: 0, clientX: 10 + by, clientY: 10});};
  try {p.it.show(); tap(40); assert.ok(p.it.open); assert.ok(!p.app.watching.woke); tap(1); assert.equal(p.it.open, false); assert.ok(p.app.watching.woke, 'the tap is used up');} finally {p.done();}
});

test('a saved picture bears the day on which it was seen here, late in the evening too', async () => {
  const p = page(), zone = process.env.TZ;
  try {
    for (const [tz, at] of [['America/New_York', Date.UTC(2026, 11, 27, 2, 52)], ['Asia/Tokyo', Date.UTC(2026, 11, 25, 20)]] as const) {
      process.env.TZ = tz; p.book.note('bask', .5, 1); p.book.notes.seen.bask!.at = at; await p.it.save('bask'); assert.equal(p.saved.pop(), 'bearded-dragon-bask-2026-12-26.webp', tz);
    }
  } finally {if (zone === undefined) delete process.env.TZ; else process.env.TZ = zone; p.done();}
});

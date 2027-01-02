import type * as THREE from 'three';

/** A pointer over the scene: the ray through it, and the ground, stone or wood it meets (worked out when asked for). */
export interface Touch {event: PointerEvent; ray: THREE.Raycaster; readonly point: THREE.Vector3 | null}

/**
 * Something the visitor can do, offered in one of the menus. `act` happens at
 * once when it is chosen. One that has `tap`, `press` or `move` then stays in
 * hand, and gets the pointer, until another is chosen or it is put away.
 */
export interface Tool {
  id: string;
  group: 'feed' | 'play' | 'view';
  label: string;
  /** A single key that chooses it as well. */
  key?: string;
  /** What to do with it, shown while it is in hand. */
  hint?: string;
  act?(): void;
  /** Lit while this is true (a view that is on, a mirror that stands in the case). */
  on?(): boolean;
  /** False while it cannot be chosen. */
  ready?(): boolean;
  /** A tap; true if that settles it, false to let it stroke the dragon after all. */
  tap?(t: Touch): boolean;
  /** Pressed down: true holds on to the pointer until `release`, and the view stays still. */
  press?(t: Touch): boolean;
  /** The pointer moves over the scene, whether pressed (after `press` held on to it) or not. */
  move?(t: Touch): void;
  /** Let go, or taken away (null). */
  release?(t: Touch | null): void;
  /** Put away for another tool. */
  away?(): void;
  /** The menu it stands in was opened: it may be wanted in a moment, and can get ready. */
  soon?(): void;
}

/** Something that lives in the case beside the dragon. All parts are optional. */
export interface Feature {
  /** Once per step of the simulation, before the dragon decides and moves, and after. */
  before?(dt: number): void;
  after?(dt: number): void;
  /** Just before each picture. */
  draw?(): void;
  /** Just after it, to take back what was only for the picture. `aside`: it is not one for the screen (the journal has drawn it for itself). */
  drawn?(aside?: boolean): void;
  /**
   * Clear or misty things drawn over the finished scene, which `behind` shows,
   * with its distance from the camera in `far`. Only set while there is any.
   */
  overlay?: ((behind: THREE.Texture, far: THREE.Texture) => void) | null;
  /** Nodes that move, shown smoothly between two steps. */
  moving?(): Iterable<THREE.Object3D>;
}

/** What stands where in the menus, whichever feature adds it. */
const ORDER = ['follow', 'film', 'eye', 'replay', 'reset', 'cricket', 'hornworm', 'roach', 'blueberry', 'greens', 'hand', 'knock', 'mist', 'bath', 'mirror', 'ball', 'roll', 'storm', 'arrange'];
const place = (t: Tool) => {const i = ORDER.indexOf(t.id); return i < 0 ? ORDER.length : i;};

/** It stays in hand or on, as against one that is done at once. */
const lasts = (t: Tool) => !!(t.tap || t.press || t.move || t.on);

/** The menus of things to do, and the one in the visitor's hand. */
export class Tools {
  active: Tool | null = null;
  changed: () => void = () => {};
  /** In the order of the menus. */
  readonly all: Tool[] = [];
  private buttons = new Map<Tool, HTMLButtonElement>();
  private open: HTMLElement | null = null;

  add(...tools: Tool[]) {this.all.push(...tools); this.all.sort((a, b) => place(a) - place(b));}
  get(id: string) {return this.all.find(t => t.id === id);}

  /** Chooses a tool, or with null puts the present one away. */
  pick(tool: Tool | string | null) {
    if (typeof tool === 'string') tool = this.get(tool) ?? null;
    if (tool && tool.ready?.() === false) return;
    const stays = !!tool && !!(tool.tap || tool.press || tool.move), next = stays ? tool : tool ? this.active : null;
    if (next !== this.active) {this.active?.release?.(null); this.active?.away?.(); this.active = next;}
    tool?.act?.(); this.refresh();
  }

  key(k: string) {const t = this.all.find(t => t.key?.toLowerCase() === k); if (t) this.pick(t);}

  /** Closes the open menu; false if there is none. Whoever was in it with the keyboard goes back to its button. */
  close(back = false) {
    if (!this.open) return false;
    const head = this.open.previousElementSibling as HTMLElement; back ||= this.open.contains(document.activeElement);
    this.show(null); if (back) head.focus();
    return true;
  }

  /** Fills the menus in the page. */
  build() {
    for (const place of document.querySelectorAll<HTMLElement>('.menu')) {
      const own = this.all.filter(t => t.group === place.dataset.group), label = place.dataset.label!;
      place.hidden = !own.length;
      const head = document.createElement('button'), list = document.createElement('div');
      head.textContent = label; head.setAttribute('aria-haspopup', 'menu'); head.setAttribute('aria-expanded', 'false');
      list.className = 'list'; list.hidden = true; list.setAttribute('role', 'menu'); list.setAttribute('aria-label', label);
      head.onclick = () => this.show(list.hidden ? list : null);
      for (const t of own) {
        const b = document.createElement('button'); b.id = 'tool-' + t.id; b.setAttribute('role', lasts(t) ? 'menuitemcheckbox' : 'menuitem'); b.append(t.label);
        if (t.key) {const k = document.createElement('kbd'); k.textContent = t.key; b.append(k);}
        b.onclick = () => {this.close(true); this.pick(t);};
        list.append(b); this.buttons.set(t, b);
      }
      place.append(head, list);
    }
    addEventListener('pointerdown', e => {if (this.open && !(e.target as Element).closest?.('.menu')) this.show(null);}, {capture: true});
    addEventListener('keydown', e => {
      if (!this.open) return;
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const items = [...this.open.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')], at = items.indexOf(document.activeElement as HTMLButtonElement);
      items[(at + (e.key === 'ArrowDown' ? 1 : at < 0 ? 0 : -1) + items.length) % items.length]?.focus();
    });
    this.refresh();
  }

  private show(list: HTMLElement | null) {
    if (this.open) {this.open.hidden = true; this.open.previousElementSibling!.setAttribute('aria-expanded', 'false');}
    this.open = list;
    if (list) {
      this.refresh(); list.hidden = false; list.previousElementSibling!.setAttribute('aria-expanded', 'true');
      for (const t of this.all) if (t.group === (list.parentElement as HTMLElement).dataset.group && t.ready?.() !== false) t.soon?.();
    }
  }

  /** Shows what is in hand, on, or not to be had just now. */
  refresh() {
    for (const [t, b] of this.buttons) {
      if (lasts(t)) b.setAttribute('aria-checked', String(t === this.active || !!t.on?.()));
      b.disabled = t.ready?.() === false;
    }
    for (const place of this.buttons.size ? document.querySelectorAll<HTMLElement>('.menu') : []) {
      const own = this.all.filter(t => t.group === place.dataset.group), lit = own.find(t => t === this.active), head = place.firstElementChild;
      if (!head) continue;
      head.textContent = lit ? lit.label : place.dataset.label!;
      head.setAttribute('aria-pressed', String(!!lit || place.dataset.group === 'view' && own.some(t => t.on?.())));
    }
    this.changed();
  }
}

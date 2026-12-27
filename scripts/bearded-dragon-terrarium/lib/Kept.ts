/** What is only for trying something out, or for a script that takes pictures (see README). Whoever comes with one of these in the address is not the visitor of other days. */
const TRIED = ['shed', 'away', 'layout', 'trust', 'journal', 'sim', 'frames', 'capture'];
/** Such a visit: nothing of the visitor's is read or changed, by any part. All goes on as ever otherwise, for as long as the page is open. */
export const trying = (query = new URLSearchParams(typeof location === 'undefined' ? '' : location.search)) => TRIED.some(k => query.has(k));
type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** What this browser remembers for the demo, one name for each thing. Nothing leaves the browser. A private window or a full store remembers nothing, and all goes on without. */
export class Kept<T> {
  /** `store` null: nothing is read or kept. */
  constructor(private name: string, private store: Store | null = own()) {}
  /** What was kept, if `fits` accepts it: it may come from an older version of the page, or be damaged. */
  read(fits: (x: any) => boolean): T | null {
    try {const x = JSON.parse(this.store?.getItem(`bearded-dragon-${this.name}`) ?? 'null'); return x !== null && fits(x) ? x : null;} catch {return null;}
  }
  /** False if there was no room for it. */
  write(x: T): boolean {
    try {this.store?.setItem(`bearded-dragon-${this.name}`, JSON.stringify(x)); return !!this.store;} catch {return false;}
  }
  forget() {try {this.store?.removeItem(`bearded-dragon-${this.name}`);} catch {/* Nothing was kept. */}}
  /** Another window has written it, or thrown it away. */
  elsewhere(changed: () => void) {
    if (this.store && typeof addEventListener !== 'undefined') addEventListener('storage', e => {if (e.key === null || e.key === `bearded-dragon-${this.name}`) changed();});
  }
}
function own(): Store | null {try {return typeof localStorage === 'undefined' || trying() ? null : localStorage;} catch {return null;}}

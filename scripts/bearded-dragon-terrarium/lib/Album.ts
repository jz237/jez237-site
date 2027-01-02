/**
 * The journal's pictures, kept in this browser beside the notes (which are in
 * Kept.ts: a picture is too large for that). Where nothing can be kept, or there
 * is no more room, they last as long as the page is open.
 */
export class Album {
  private here = new Map<string, Blob>();
  private db: Promise<IDBDatabase | null> | null = null;

  /** `kept` false: nothing is read or stored. */
  constructor(private kept: boolean, private name = 'bearded-dragon-journal') {}

  private open() {
    return this.db ??= new Promise(done => {
      // (A browser that keeps nothing may refuse even the question.)
      try {
        if (!this.kept || typeof indexedDB === 'undefined') return done(null);
        const ask = indexedDB.open(this.name, 1);
        ask.onupgradeneeded = () => {ask.result.createObjectStore('pictures');};
        ask.onsuccess = () => {const db = ask.result; db.onversionchange = db.onclose = () => {db.close(); this.db = null;}; done(db);};
        ask.onerror = ask.onblocked = () => done(null);
      } catch {done(null);}
    });
  }
  /** One request; null if it fails. */
  private async ask<T>(mode: IDBTransactionMode, what: (s: IDBObjectStore) => IDBRequest<T>): Promise<{ok: boolean; value?: T}> {
    const db = await this.open(); if (!db) return {ok: false};
    return new Promise(done => {
      try {
        const t = db.transaction('pictures', mode), r = what(t.objectStore('pictures'));
        t.oncomplete = () => done({ok: true, value: r.result}); t.onerror = t.onabort = () => done({ok: false});
      } catch {done({ok: false});}
    });
  }

  /** (Bytes, not a Blob: some browsers cannot store those in a private window.) */
  async put(id: string, picture: Blob) {
    this.here.set(id, picture); const {type} = picture, bytes = await picture.arrayBuffer();
    return (await this.ask('readwrite', s => s.put({type, bytes}, id))).ok;
  }
  async get(id: string): Promise<Blob | null> {
    const own = this.here.get(id); if (own) return own;
    const {value} = await this.ask<any>('readonly', s => s.get(id)), {bytes, type} = value ?? {};
    // (Something put there meanwhile is newer.)
    if (this.here.has(id)) return this.here.get(id)!;
    if (!(bytes instanceof ArrayBuffer) || !bytes.byteLength || !/^image\/(webp|jpeg|png)$/.test(type)) return null;
    const picture = new Blob([bytes], {type}); this.here.set(id, picture); return picture;
  }
  /** Another journal lies here now, begun in another window: the pictures at hand are not its own. */
  leave() {this.here.clear();}
  async clear() {this.here.clear(); return (await this.ask('readwrite', s => s.clear())).ok;}
}

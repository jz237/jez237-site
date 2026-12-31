// The words of the open country, in one table, and who may say one when. G.words, made by hud.js. Whoever builds a place, a trouble, the warden or the way home calls it by key and never writes a sentence of its own.
//   say(key, own): it comes `at` seconds after the call, one at a time, once in a save, and not at all if done(key) was called before it could be read. own: { text, sub, at, late (does not count among the five), while() -> bool } for a key that is not in the table (or in place of what stands here); while() is asked again just before it is said
//   done(key): the pilot has found it out alone, so nobody has to say it any more (kept in the save) · told(key): it has been said, or done · drop(key): not now, but another time
// Trouble apart, no visit hears more than ten: five on the way, and the five of the evening always have their place. The name of the hollow, the three steps of the sun and the gate are said by the director (spec.lines), the warden's own line by its card
const AT = 5, EARLY = 5;
// The Nocturne is `she` from the first word about her: nobody hears one before she has been seen
// key: [title, sentence, how it is counted ('trouble', 'late' or nothing), seconds after the call]
export const WORDS = {
  inside: ['', 'You have been inside it all this time', '', 15],
  seen: ['', 'In the sun you have a shadow, and what has a shadow is seen'], shade: ['', 'Nobody knows you are here'],
  wind: ['', 'The wind goes round this country. It will bring you back', '', 1.5], thin: ['', 'The air is too thin to carry you any higher', '', 1.5], rest: ['', 'Sit a while', '', 0],
  page: ['The page', 'Lay your shadow on the hollow notes', 'trouble'], mended: ['The mended side', 'The sun is just behind that wood. Let it in', 'trouble'], cloud: ['The caught cloud', 'Take the cloud by its thread and pull it off the bell', 'trouble'],
  climb: ['', 'The light is climbing, and she climbs after it', 'late'], night: ['', 'She goes to any light that is not yours', 'late', 2], read: ['', 'She only wanted something to read by', 'late', 1],
  curl: ['The Curl', 'One true note, kept for whoever tunes it next', 'late', 1.5], last: ['', 'Somebody will pick it up again', 'late', 1]
};
export function createWords(G) {
  const P = G.save.progress, mark = k => 'say-' + k, wait = [], here = new Set(); let early = 0, gap = 0;
  const told = k => here.has(k) || !!P.seen?.[mark(k)], write = k => { here.add(k); if (!G.demo) { (P.seen ||= {})[mark(k)] = 1; G.save.write(); } }, drop = k => { for (let i = wait.length - 1; i >= 0; i--) if (wait[i].k === k) wait.splice(i, 1); };
  function say(k, own = {}) {
    if (typeof own === 'string') own = { sub: own }; const w = WORDS[k] || []; if (told(k) || wait.some(q => q.k === k)) return false; const text = w.length ? w[0] : own.text || '', sub = w.length ? w[1] : own.sub || ''; if (!text && !sub) return false;
    const free = own.late || w[2] === 'trouble' || w[2] === 'late'; if (!free && early + wait.filter(q => q.early).length >= EARLY) return false; wait.push({ k, text, sub, t: own.at ?? w[3] ?? AT, while: own.while, early: !free }); return true;
  }
  const api = {
    say, told, drop, done(k) { drop(k); if (!told(k)) write(k); }, get waiting() { return wait.map(q => q.k); }, get early() { return early; },
    // held: a title or an open rack has the pilot's eye
    update(dt, held) {
      if (gap > 0) gap -= dt; for (const q of wait) q.t -= dt; if (held || gap > 0) return; const i = wait.findIndex(q => q.t <= 0); if (i < 0) return; const q = wait[i];
      wait.splice(i, 1); if (q.while && !q.while()) return; if (q.early) early++; write(q.k); const time = 3.4 + (q.text.length + q.sub.length) * .034; gap = time + .6; G.events.emit('toast', { text: q.text, sub: q.sub, tone: 'info', time }); G.events.emit('words', { key: q.k });
    },
    clear() { wait.length = 0; gap = 0; }
  };
  G.events.on('level-start', () => { api.clear(); here.clear(); early = 0; }); G.events.on('first-place', () => { if (G.level?.spec.id === 'string') say('inside'); });
  return api;
}

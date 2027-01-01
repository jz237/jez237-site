// Another night: a few short descents through hollows you know, a guest in each, and a morning. This file keeps the account: which night, what is carried from door to door, what is lent, and what is written down in the end.
// The deal is in night-deal.js, the hall of two doors in night-doors.js, the guests' rules in guests*.js, the morning in finale-guests.js. What the screens ask of G.night stands in the list below, one line each.
import { HOLLOWS, MAIN } from '../world/levels.js';
import { createDoors } from './night-doors.js';
import { nightSpec, descent, length, lent, HOSTS, GUESTS } from './night-deal.js';
import { GUEST as WORDS, withGuest } from '../ui/lore.js';
export { nightSpec };
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dateOf = seed => { const y = Math.floor(seed / 1e4), m = Math.floor(seed / 100) % 100, d = seed % 100; return y >= 2020 && y < 2100 && m > 0 && m < 13 && d > 0 && d <= new Date(y, m, 0).getDate() ? seed : 0; }, day = t => t.getFullYear() * 1e4 + (t.getMonth() + 1) * 100 + t.getDate();
const spoken = date => `${date % 100} ${MONTH[Math.floor(date / 100) % 100 - 1]}`, today = () => day(new Date());
export function createNight(G) {
  const doors = createDoors(G), book = () => G.save.progress.night, on = () => G.mode === 'night' && !!G.run, quiet = () => !!G.run?.demo; let result = null, thro = null;
  // The hollows this pilot has kept
  const known = () => { const P = G.save.progress; return HOSTS.filter(id => { const i = MAIN.findIndex(h => h.id === id); return P.best[id] || i >= 0 && i < P.unlocked - 1; }); };
  // The night left at a door, if it can still be flown: a damaged one, or one longer than what it knows of, is forgotten
  const waiting = () => { const n = book().now; if (!n) return null; const K = n.known || known(), left = length(K) - 1 - n.path.length; if (left < (n.hall ? 1 : 0)) return book().now = null; return n; };
  const title = (seed, own) => own || !dateOf(seed) ? 'A night of my own' : 'The night of ' + spoken(dateOf(seed)), used = () => (G.run.used || 0) + Math.max(0, (G.run.carry?.lives ?? 3) - G.director.lives);
  const go = o => { result = null; thro = null; G.start('night', { ...o, depth: o.path.length }); G.events.emit('night-begin', { seed: o.seed, step: o.path.length }); };
  // run.own means to the director: with the pilot's own weapons. free: a night of one's own, without a date
  const begin = ({ seed = today(), own = false, mine = false, path = '', demo, want, known: K } = {}) => { if (own && dateOf(seed)) seed = 1 + Math.floor(Math.random() * 9e5); K ||= known(); go({ seed, path, known: K, carry: null, own: !!mine, mine: !!mine, free: !!own, used: 0, ...(demo && { demo: true }), ...(want && { want }) }); };
  const A = {
    doors, get open() { return length(known()) > 0; },
    tonight(seed = today()) { const K = known(), n = length(K), d = n ? descent(seed, '', K) : null; return { seed, date: dateOf(seed), title: title(seed), steps: n, first: d && { host: d.host, guest: d.guest }, lent: d ? lent(seed, d.guest) : [], all: K.length === HOSTS.length, known: K.length, dark: HOSTS.filter(id => !K.includes(id)) }; },
    get now() { const n = waiting(); if (!n) return null; const K = n.known || known(); return { seed: n.seed, path: n.path, step: n.path.length + (n.hall ? 1 : 0), steps: length(K), date: dateOf(n.seed), own: !!n.free }; },
    begin, go() { const n = waiting(); if (!n) return begin(); go({ seed: n.seed, path: n.path, known: n.known || known(), carry: n.carry || null, own: !!n.mine, mine: !!n.mine, free: !!n.free, used: n.used || 0, hall: !!n.hall }); },
    // The same descent once more, as it began, with three relights: this can always be done
    again() { const r = G.run; let c = r.carry ? r.carry0 : null; if (c && r.hall && c.from != null) { const score = c.start ?? c.from; c = { ...c, score, from: score, start: undefined }; } /* what this descent had earned up to its doors is earned again, however often it is begun anew */ go({ ...r, heaps: r.heaps0, used: used(), carry0: c, carry: c && { ...c, lives: 3 }, hall: false }); },
    leave() { doors.reset(); G.quit(); },
    days() { const t = new Date(), L = []; for (let i = 0; i < 7; i++) { const d = day(new Date(t.getFullYear(), t.getMonth(), t.getDate() - i)); L.push({ seed: d, date: d, title: spoken(d), best: book().days[d] || null }); } return L; },
    get state() { if (!on()) return null; const r = G.run, n = G.level?.spec.night?.seed === r.seed && G.level.spec.night.path === r.path ? G.level.spec.night : nightSpec(r.seed, r.path, r.known).night; return { seed: r.seed, date: r.free ? 0 : dateOf(r.seed), own: !!r.free, mine: !!r.mine, step: n.step, steps: n.steps, path: r.path, host: n.host, guest: n.guest, lent: r.mine ? [] : n.lent, relights: G.level ? used() : r.used || 0 }; },
    get result() { return result; }, get dated() { return on() && G.state !== 'menu' /* the title, the bench and the songbook are the pilot's own again */ && !G.run.mine; }, get goal() { return doors.goal; },
    // For the clipboard: the night, its descents, its morning, and a way to fly it
    card() { const r = result; if (!r) return ''; const name = id => HOLLOWS.find(h => h.id === id)?.name || id; return [`Lanternfall. ${r.title}`, ...r.lines.map(l => `${name(l.host)} ${withGuest(l.guest)}`), `Morning: ${r.dawn}`, `Score ${r.score.toLocaleString('en-US')}${r.relights ? `, ${r.relights} ${r.relights === 1 ? 'relight' : 'relights'}` : ''}`, ...(typeof location === 'undefined' ? [] : [`${location.origin}${location.pathname}?night=${r.seed}`])].join('\n'); },
    // Called by the director as a descent ends: through a door, or home from the last one
    keep(R) {
      const r = G.run, N = book(), n = G.level.spec.night, B = { seed: r.seed, known: r.known, mine: r.mine, free: r.free, used: used() };
      if (thro) { let c = { ...R.carry, light: G.player.light }; c.heaps = r.heaps; if (thro.tomorrow) { thro.next = null; if (!quiet()) N.now = { ...B, path: r.path, hall: true, carry: here({ ...c, start: G.director.from }) }; } else { c = G.boons.take(c, thro.gift); thro.next = { ...B, path: thro.path, carry: c }; if (!quiet()) N.now = clean(thro.next); } if (!quiet()) G.save.write(); return; }
      const lines = Array.from({ length: n.steps }, (_, i) => { const d = descent(r.seed, r.path.slice(0, i), r.known); return { host: d.host, guest: d.guest }; }), date = r.free ? 0 : dateOf(r.seed), was = date ? N.days[date] : null, best = !was || R.score > was[0], first = !N.mornings[n.guest];
      if (!result || result.of !== G.level) { result = { of: G.level, title: title(r.seed, r.free), seed: r.seed, date, own: !!r.free, lines, morning: n.guest, dawn: WORDS[n.guest]?.morning || GUESTS[n.guest].name, score: R.score, relights: B.used, best: !!was && best, first }; if (!quiet()) { N.kept++; N.mornings[n.guest] = 1; N.now = null; } } result.score = R.score;
      if (!quiet() && date && !r.mine && best) N.days[date] = [R.score, r.path, n.guest, B.used]; if (!quiet()) G.save.write();
    },
    // The light of that door has closed over the view
    after(R) {
      const t = thro, r = G.run; thro = null; if (t?.tomorrow) { G.quit(); if (!quiet()) G.menu.open?.('night'); return; }
      if (t) { const go2 = { ...t.next, own: !!r.own, ...(r.demo && { demo: true }), ...(r.want && { want: r.want }) }; go2.heaps = t.next.carry.heaps; go(go2); return; }
      G.events.emit('night-done', { result, R }); G.finale.begin({ replay: true, night: { guest: result.morning, lines: result.lines, title: result.title } });
    },
    load(level) {
      doors.reset(); if (!on()) return; const r = G.run, n = level.spec.night, W = G.weapons; r.carry0 ||= r.carry && JSON.parse(JSON.stringify({ ...r.carry, lives: r.carry.lives, winds: 0 })); r.heaps0 ||= r.heaps && r.heaps.slice?.(); if (!r.mine) for (const id of n.lent) W.unlock(id, true); if (n.rule === 'embers' && !W.list.concat(W.alts).some(w => w.unlocked && (w.id === 'auger' || w.id === 'nova'))) W.unlock('nova', true); doors.load(level);
    },
    update(dt) { doors.update(dt); }, reset() { doors.reset(); thro = null; }
  };
  // what stands in the save: only what another day needs
  const clean = o => JSON.parse(JSON.stringify(o)), here = c => clean({ ...c, hull: Math.max(0, c.hull - 35) });
  doors.onTake = d => { thro = d; if (!d.tomorrow) { G.events.emit('door-taken', { side: d.side, host: d.host, guest: d.guest }); } G.director.leave({ color: d.tomorrow ? DARK : d.col, time: .9 }); };
  const DARK = G.THREE ? new G.THREE.Color(.05, .055, .07) : null;
  // Saved the moment both doors stand open: whoever closes the page here goes on from here
  G.events.on('doors-open', () => { if (!on() || quiet()) return; const r = G.run, D = G.director, P = G.player; book().now = clean({ seed: r.seed, known: r.known, mine: r.mine, free: r.free, used: used(), path: r.path, hall: true, carry: here({ score: D.score + D.stats.wisps * 400 /* as if flown through: its count starts again when one goes on from here */, from: D.from, how: r.carry?.how, now: 10 * G.board.how.d + G.board.how.p, spoilt: G.board.fair ? 0 : 1, v: 17, lives: D.lives, hull: P.hull, light: P.light, dawn: G.powers?.dawn || 0, boons: { ...(r.carry?.boons || {}) }, winds: r.carry?.winds || 0, heaps: r.heaps }) }); G.save.write(); });
  // A night of one's own has no date to find it by again, so it is kept from its first descent on
  G.events.on('level-start', () => { const r = G.run; if (!on() || quiet() || !r.free || r.path || r.hall) return; book().now = clean({ seed: r.seed, known: r.known, mine: r.mine, free: true, used: used(), path: '', hall: false, carry: null }); G.save.write(); });
  // Relights are counted for the whole night, also for whoever leaves this descent half way and goes on later
  const tally = () => { const n = book().now; if (!on() || quiet() || !n || n.hall || n.seed !== G.run.seed || n.path !== G.run.path) return; n.used = used(); G.save.write(); };
  G.events.on('state', ({ state, was }) => { if (state === 'play' && (was === 'dead' || was === 'loading')) tally(); });
  // Going on from a door: the chimes are sung already, and the ship stands in the hall
  G.events.on('level-start', () => { if (!on() || !G.run.hall) return; const D = G.director, l = G.level, V3 = G.THREE.Vector3, s = D.score, P = G.player, hull = P.hull, light = P.light, dawn = G.powers.dawn, c = new V3(...l.warden.pos), g = new V3(...l.gate.pos), w = doors.spot, p = c.clone().addScaledVector(w.face, Math.min(l.warden.r * .62, g.distanceTo(c) * .8)); D.skipTo('gate'); for (let i = 0; i < 20 && G.world.air(p.x, p.y, p.z) < 3; i++) p.lerp(c, .12); D.score = s; P.hull = hull; P.light = light; G.powers.dawn = dawn; /* what the bells gave has been given once already */ D.stats.shards = 0; G.player.place(p, w.face.clone().negate()); G.gfx.cut(); G.enemies.clear(); });
  return A;
}

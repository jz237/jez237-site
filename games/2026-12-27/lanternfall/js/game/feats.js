// Achievements: sixty six of them, a thousand points in all. For the way something was done: they pay no shards and give no power, their points only stand on the World board (board.js).
// Each is given at the moment it happens and written down at once. The word about it waits until nobody is near. Never in a demo, and never in a flight that counts for nobody (G.board.odd).
// The page is a chapter of ui/songbook.js. scripts/lanternfall/feats-check.mjs proves every one of them.
import { h } from '../ui/dom.js'; import { roomsOf } from '../ui/sketchbook.js';
export const GROUPS = [['first', 'First light'], ['down', 'The way down'], ['places', 'One for every place'], ['troubles', 'Troubled chimes'], ['wardens', 'Wardens'], ['light', 'Light and aim'], ['quiet', 'Mercy'], ['pages', 'The sketchbook'], ['nights', 'Nights'], ['fathoms', 'Fathoms'], ['stars', 'Mastery']];
const rooms = G => G.hollows.flatMap(roomsOf);
// id, name, what to do, points, how many it takes (a function where the game itself knows), group, the hollow where one meets it first, hidden until it is had
export const FEATS = [
  // first
  ['heard', 'It Heard You', 'Wake a chime for the first time.', 5, 1, 'first'],
  ['home', 'Out Again', 'Finish a hollow and fly out again with your light still burning.', 10, 1, 'first'],
  ['slip', 'A Step Aside', 'Slip aside just as a shot reaches you, and take its light.', 5, 1, 'first'],
  ['comet', 'Through, Not Round', 'Burn a way through solid rock with the Comet.', 5, 1, 'first'],
  ['daybreak', 'Let It All Go', 'Let Daybreak go, once enough light has gathered for it.', 5, 1, 'first'],
  ['bench', 'Something Kept', 'Buy one piece of work at the bench.', 5, 1, 'first'],
  ['promise', 'A Promise', 'Finish a hollow and keep one of its three vows.', 5, 1, 'first'],
  // down
  ['five', 'Halfway Is Dark', 'Finish five of the ten hollows on the way down.', 10, 5, 'down'],
  ['ten', 'All Ten', 'Finish all ten hollows on the way down.', 35, 10, 'down'],
  ['doors', 'Every Door', 'Finish all five hollows that lie off the main way down.', 25, 5, 'down'],
  ['morning', 'Morning', 'Carry the light all the way up and see what comes after.', 10, 1, 'down', '', 1],
  ['rings', 'Every Ring on the Way Up', 'Take every ring on the climb.', 10, 1, 'down'],
  ['verse', 'The Second Time It Sings', 'Finish a hollow once more in its second verse.', 10, 1, 'down'],
  ['verses', 'Ten Second Verses', 'Finish the second verse of all ten hollows.', 45, 10, 'down'],
  // places
  ['geode', 'Nothing Was Missing', 'Find the one place from which the broken picture is whole.', 10, 1, 'places', 'geode'],
  ['nave', 'A Flame Under Water', 'Carry a living flame to the cold chime.', 10, 1, 'places', 'nave'],
  ['kiln', 'What the Roots Were Drinking', 'Burn out every heart-knot that feeds on the chime.', 10, 1, 'places', 'kiln'],
  ['rime', 'Never Fell', 'See the pilgrim to its chime without a single fall.', 15, 1, 'places', 'rime'],
  ['heart', 'Carried Home', 'Catch a stolen voice and bring it back at your own shoulder.', 10, 1, 'places', 'heart'],
  ['orrery', 'Against the Clock', 'Make the great orrery run backwards.', 10, 1, 'places', 'orrery'],
  ['garden', 'The Garden Breathes Out', 'Let a geyser throw you to the roof three times.', 10, 3, 'places', 'garden'],
  ['shatter', 'Lightning Takes No Side', 'Let the storm break five machines.', 10, 5, 'places', 'shatter'],
  ['stair', 'It Let You Go First', 'Meet the one who went down before you, and part as friends.', 10, 1, 'places', '', 1],
  ['firstbell', 'In Her Order', 'Answer the First Singer note for note.', 15, 1, 'places', 'firstbell'],
  ['almanac', 'Every Leaf', 'Take all twenty four golden leaves on the ride home.', 20, 24, 'places', 'almanac'],
  ['nightline', 'Never Late', 'Stop the gold carriage under the gold arch at the first try, every time.', 10, 1, 'places', 'nightline'],
  ['covered', 'Do Not Wake the House', 'Fly home through the house and wake nobody.', 20, 1, 'places', 'covered'],
  ['table', 'Smaller Than You Were', 'Go into the small hollow that stands on the table.', 10, 1, 'places', 'table'],
  ['string', 'Fourteen Answers', 'On the way home, touch all fourteen things that answer a wing.', 20, 14, 'places', 'string'],
  // troubles
  ['ear', 'Perfect Ear', 'Give an echo its notes back without one mistake.', 15, 1, 'troubles', 'geode'],
  ['thread', 'Not One Thread Wasted', 'Draw a constellation without one wrong line.', 10, 1, 'troubles', 'firstbell'],
  ['asleep', 'It Never Woke', 'Take the bells from a sleeper and leave it dreaming.', 15, 1, 'troubles', 'orrery'],
  ['hands', 'One Pair of Hands', 'Ring both bells of a twin chime yourself, one right after the other.', 20, 1, 'troubles', 'stair'],
  ['ribbon', 'Never Let Go', 'Wind the maypole from beginning to end without letting go.', 10, 1, 'troubles', 'almanac'],
  // wardens
  ['wardens', 'They May Rest', 'Quiet a warden twenty five times.', 10, 25, 'wardens'],
  ['brief', 'A Short Goodbye', 'Quiet a warden within ninety seconds of its waking, at the first try.', 15, 1, 'wardens'],
  ['whole', 'Not a Scratch', 'Quiet a warden without losing any hull, and without a relight on that flight.', 40, 1, 'wardens'],
  // light
  ['between', 'Between the Notes', 'Slip through four shots at once.', 10, 4, 'light'],
  ['stroke', 'One Stroke', 'Silence five machines within half a second.', 10, 5, 'light'],
  ['chain', 'A Chain of Eight', 'Bring your chain up to eight.', 15, 8, 'light'],
  ['kin', 'It Sang With You', 'Win machines over with the Kinsong and let them silence three others.', 15, 3, 'light', 'nightline'],
  ['moonfall', 'Moonfall', 'Fling a machine at a moon and let it break there.', 10, 1, 'light', 'firstbell'],
  ['star', 'Caught Before It Landed', 'Catch a falling star in the air.', 10, 1, 'light', 'firstbell'],
  ['parasol', 'Fair Weather', 'Open the Parasol just as a shot arrives. Do it ten times.', 10, 10, 'light', 'almanac'],
  ['train', 'It Keeps to the Timetable', 'Let a train run over a machine.', 10, 1, 'light', '', 1],
  ['nature', 'Second Nature', 'Find out what else one of your weapons can be.', 10, 1, 'light'],
  ['natures', 'All of Their Natures', 'Find the second nature of every weapon that has one.', 40, G => G.tempers.ids.length, 'light'],
  ['upgrades', 'Nothing Left to Mend', 'Buy every piece of work there is at the bench.', 30, 36, 'light'],
  // quiet
  ['moths', 'They Trust You', 'Hold still in a quiet place until a moth settles on your ship. Do it three times.', 10, 3, 'quiet'],
  ['rest', 'Sit a While', 'Come to a stop beside a well in the open country and sit there.', 5, 1, 'quiet', 'string'],
  ['softly', 'Hardly a Sound', 'Finish a hollow and silence no more than twelve machines yourself.', 25, 1, 'quiet'],
  ['wisps', 'Nobody Left Behind', 'Finish a hollow with every one of its wisps.', 10, 1, 'quiet'],
  // pages
  ['page', 'The First Page', 'Look at something great, in peace, for long enough to draw it.', 5, 1, 'pages'],
  ['pages', 'Half a Sketchbook', 'Draw seventy two pages.', 15, 72, 'pages'],
  ['book', 'The Whole Sketchbook', 'Draw every page there is.', 40, G => rooms(G).length, 'pages'],
  // nights
  ['night', 'Another Night', 'Bring a night to its morning.', 10, 1, 'nights'],
  ['week', 'Seven Nights', 'Bring seven different nights of the calendar to their morning.', 15, 7, 'nights'],
  ['unlit', 'Never Once Relit', 'Fly all four descents of a night without a single relight.', 20, 1, 'nights'],
  ['mornings', 'Eight Mornings', 'See the mornings of all eight guests.', 30, 8, 'nights'],
  // fathoms
  ['fathom3', 'Below the Map', 'Pass the third fathom.', 10, 3, 'fathoms'],
  ['fathom6', 'Where the Line Runs Out', 'Pass the sixth fathom.', 15, 6, 'fathoms'],
  ['fathom9', 'Nobody Has Measured This', 'Pass the ninth fathom.', 40, 9, 'fathoms'],
  // stars
  ['daystar', 'Daystar', 'Earn the highest rank in a hollow.', 15, 1, 'stars'],
  ['merciless', 'They Woke Faster', 'Finish a hollow on Merciless.', 20, 1, 'stars'],
  ['vows', 'A Pilot of Your Word', 'Keep thirty vows.', 20, 30, 'stars'],
  ['swift', 'Before the Dust Settled', 'Finish a hollow within three minutes.', 15, 1, 'stars'],
].map(([id, name, line, pts, of, group, at = '', hidden = 0]) => ({ id, name, line, pts, of, group, at, hidden: !!hidden }));
// What an event of the kind `score` says is enough for these: the words stand in sites/, twists/ and warden-firstsinger.js
const LABEL = { 'Nothing was missing': 'geode', 'Never fell': 'rime', 'Voice brought home': 'heart', 'In her order': 'firstbell', 'Never late': 'nightline', 'Quiet now': 'covered', 'Perfect ear': 'ear', 'Not one thread wasted': 'thread', 'It never woke': 'asleep', 'One pair of hands': 'hands', 'Never let go': 'ribbon', 'Moonfall': 'moonfall', 'Caught a star': 'star' };
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'];
const today = () => { const t = new Date(); return t.getFullYear() * 1e4 + (t.getMonth() + 1) * 100 + t.getDate(); }, own = Object.hasOwn, SHOWN = 3.8;
export function createFeats(G) {
  const P = G.save.progress, E = G.events, BY = Object.fromEntries(FEATS.map(f => [f.id, f])), N = () => P.night || {}, sum = o => Object.values(o || {}).reduce((a, b) => a + (+b || 0), 0), size = o => Object.keys(o || {}).length;
  // Counts that stand in the save already: read again each time, so they cannot drift
  const flownOf = f => G.hollows.reduce((n, L) => n + (f(L) && P.best[L.id] ? 1 : 0), 0), drawn = () => rooms(G).reduce((n, r) => n + (P.pages?.[r.key] || G.sketch?.pages?.has(r.key) ? 1 : 0), 0), natures = () => G.tempers.ids.filter(id => own(P.tempers || {}, id)).length, verses = () => G.main.reduce((n, L) => n + (P.verses?.[L.id]?.rank ? 1 : 0), 0);
  const COUNT = { bench: () => sum(P.upgrades), upgrades: () => sum(P.upgrades), five: () => flownOf(L => !L.aside), ten: () => flownOf(L => !L.aside), doors: () => flownOf(L => L.aside), morning: () => P.morning ? 1 : 0, verse: verses, verses, wardens: () => P.runs, nature: natures, natures, page: drawn, pages: drawn, book: drawn, night: () => N().kept || 0, week: () => size(N().days), mornings: () => size(N().mornings), fathom3: () => P.fathom, fathom6: () => P.fathom, fathom9: () => P.fathom, vows: () => sum(Object.fromEntries(Object.entries(P.vows || {}).map(([k, v]) => [k, size(v)]))) };
  // What else an older save can prove, and only that
  const kept = re => Object.values(P.vows || {}).some(v => Object.keys(v).some(k => re.test(k))), best = f => Object.values(P.best).some(f), star = b => b?.rank === 'Daystar', ONCE = { heard: () => size(P.best), home: () => size(P.best), slip: () => kept(/^graze/), promise: () => kept(/./), nave: () => P.best.nave, kiln: () => P.best.kiln, stair: () => P.best.stair, wisps: () => kept(/^wisps/) || best(star), daystar: () => best(star) || Object.values(P.verses || {}).some(star), swift: () => best(b => b.time > 0 && b.time < 180), unlit: () => Object.values(N().days || {}).some(d => d[3] === 0 && d[1].length === 3) };
  const queue = []; let dirty = false, askT = 0, wait = 0, hurt = false, relit = false, wokeAt = -1, card = null, spared = 0, quiet = 0, up = null; const kills = [-9, -9, -9, -9, -9]; let kill = 0;
  const of = id => { const n = BY[id]?.of ?? 1; return typeof n === 'function' ? n(G) : n; }, write = () => { dirty = false; G.save.write(); };
  // Nothing counts while the ship flies itself, or in a flight that is no fair one
  const off = () => G.demo || !!G.board?.odd, fresh = id => { (P.unread ||= {})[id] = 'feats'; };
  const A = {
    list: FEATS, flight: [], of, has: id => !!P.feats[id], value: id => P.feats[id] ? of(id) : Math.min(of(id), Math.floor(COUNT[id]?.() ?? P.tally[id] ?? 0)),
    get points() { return FEATS.reduce((n, f) => n + (P.feats[f.id] ? f.pts : 0), 0); }, get count() { return FEATS.reduce((n, f) => n + (P.feats[f.id] ? 1 : 0), 0); },
    give(id, quiet, free) { if (!BY[id] || P.feats[id] || !quiet && !free && off()) return false; P.feats[id] = today(); if (quiet) return true; if (G.state !== 'menu') { A.flight.push(id); if (G.mode === 'night') (P.night.told ||= {})[G.run.seed] = [...A.flight]; } fresh('f-' + id); write(); queue.push(BY[id]); E.emit('feat', { id }); return true; },
    // the best so far, and one more each time
    reach(id, n) { n = Math.floor(n); if (P.feats[id] || off() || !(n > (P.tally[id] || 0))) return; const m = of(id); P.tally[id] = Math.min(m, n); dirty = true; if (n >= m) A.give(id); }, add(id, n = 1) { A.reach(id, (P.tally[id] || 0) + n); },
    // Once, at the first start with this version: what the old save can prove is given without a sound, and the title says so in one line
    recall() {
      if (P.feated) return 0; P.feated = 1; let n = 0; for (const f of FEATS) if (COUNT[f.id] ? COUNT[f.id]() >= of(f.id) : ONCE[f.id]?.()) n += A.give(f.id, true) ? 1 : 0; if (n) { fresh('feats'); card = h('div.featcard', { role: 'status', 'aria-live': 'polite' }, h('b', {}, n === 1 ? 'One achievement was yours already.' : `${WORDS[n] || n} achievements were yours already.`), h('span', {}, n === 1 ? 'It is in the songbook, after the marks.' : 'They are in the songbook, after the marks.')); } write(); if (G.state === 'menu') show(); return n;
    },
    load() {
      queue.length = 0; up = null; if (G.mode !== 'climb') A.flight.length = 0; /* the climb belongs to the flight before it, and the page after it tells of both */
      // The descents of a night are told of together, in its morning, also when it was left at a door: its list stands in the save, under its seed
      if (G.mode === 'night' && !G.demo) { const { seed, path, hall, used, free } = G.run, N = P.night, T = N.told || {}, was = (path || hall || used || free) && Array.isArray(T[seed]) ? T[seed].filter(id => BY[id] && P.feats[id]) : []; N.told = { [seed]: was }; const n = N.now?.seed; if (n && n !== seed && Array.isArray(T[n])) N.told[n] = T[n]; A.flight.push(...was); }
      askT = spared = quiet = 0; wait = 2; hurt = relit = false; wokeAt = -1; kills.fill(-9); P.feated = 1; /* after a wipe there is nothing old to look through */
    },
    reset() { queue.length = 0; up = null; },
    // Four times a second: the chain, and the word about what was earned, once nobody is near and the display has said all it had to say. If somebody wakes, the word goes at once; one that could not be read yet comes again
    update(dt) {
      wait -= dt; if (up) { up.t += dt; if (!G.peace.calm) { G.hud.hush?.(); if (up.t < 1.4) queue.unshift(up.f); up = null; } else if (up.t > SHOWN) up = null; } if ((askT -= dt) > 0) return; askT = .25; const b = G.director.stats?.best || 0; if (b >= 2) A.reach('chain', b);
      quiet = G.peace.calm && !G.hud.talking && !G.map.open ? quiet + .25 : 0;
      if (queue.length && wait <= 0 && quiet > 1 && G.state === 'play') { const f = queue.shift(); wait = 6; up = { f, t: 0 }; E.emit('toast', { text: f.name, sub: `Achievement, ${f.pts} points`, tone: 'feat', time: SHOWN }); G.audio.play('vow', { gain: .5 }); }
    }
  };
  // The one quiet card on the title: nine seconds, and never over another page
  function show() { const el = card; if (!el) return; card = null; document.getElementById('ui').append(el); const on = () => !!document.querySelector('#ui .screen.title'), t0 = performance.now(); let seen = 0; const i = setInterval(() => { if (on()) seen ||= performance.now(); el.classList.toggle('on', on() && performance.now() - seen < 9e3); if (seen && (!on() || performance.now() - seen > 1e4) || performance.now() - t0 > 6e4) { clearInterval(i); el.remove(); } }, 100); }
  const count = () => { if (off()) return; for (const id in COUNT) if (!P.feats[id] && COUNT[id]() >= of(id)) A.give(id); };
  E.on('score', e => { const id = LABEL[e.label]; if (id) A.give(id); });
  E.on('chime-singing', ({ i }) => { if (G.run?.hall) return; /* going on from a door they all sing once more */ A.give('heard'); const k = G.director.chimes[i]?.kind; if (k === 'ember') A.give('nave'); if (k === 'snarl') A.give('kiln'); });
  E.on('graze', e => { if (!e.near && !e.cloth) A.give('slip'); }); E.on('comet-end', e => { if (e.bored > 400) A.give('comet'); }); E.on('daybreak', () => A.give('daybreak')); E.on('slip-many', e => A.reach('between', e.n)); E.on('parasol', e => { if (e.clean) A.add('parasol'); });
  E.on('orrery', e => { if (e.state === 'back') A.give('orrery'); }); E.on('geyser', () => A.add('garden')); E.on('ride-ring', e => A.reach('almanac', e.n)); E.on('went-in', () => A.give('table')); E.on('wing-touch', e => A.reach('string', e.n)); E.on('moth', () => A.add('moths')); E.on('rest', e => { if (e.on) A.give('rest'); });
  E.on('enemy-dead', e => {
    // Whose doing it was: the storm, a train and a friend do it by themselves, and `staged` is what a warden's own scene clears away
    const friend = e.kind === 'kin' && G.enemies.list?.some(q => q.friend) /* the voice of Elsewhere strikes under the same name */, mine = !friend && !e.enemy?.staged && !['self', 'storm', 'train'].includes(e.kind); if (!mine && G.director.phase !== 'done') spared++;
    if (e.kind === 'self' || G.arrive?.waiting) return; /* a train may run something over while the pilot only looks */ if (mine) { const t = G.time; kills[kill = (kill + 1) % 5] = t; let n = 0; for (let i = 0; i < 5; i++) if (t - kills[i] <= .5 && t >= kills[i]) n++; if (n > 1) A.reach('stroke', n); }
    if (e.kind === 'storm') A.add('shatter'); else if (e.kind === 'train') A.give('train'); else if (friend) A.add('kin');
  });
  // Wardens. A relight wakes them again, but it does not undo what happened before it
  E.on('warden-start', () => { if (wokeAt < 0) wokeAt = G.director.stats?.time ?? 0; }); E.on('player-hit', e => { if (e.amount > 0 && wokeAt >= 0 && G.wardens.active && G.wardens.current.state !== 'dying') hurt = true; }); E.on('player-dead', () => { hurt = true; if (wokeAt >= 0) relit = true; });
  E.on('warden-dead', () => { if (G.wardens.current?.kind === 'other') A.give('stair'); if (wokeAt < 0) return; if (!relit && G.director.stats.time - wokeAt <= 90) A.give('brief'); if (!hurt) A.give('whole'); });
  // The end of a flight. It can come up to three times for one, each time with at least as much: everything here may be heard twice
  E.on('flown', ({ result: r, mode }) => {
    if (off()) return; count(); if (mode === 'campaign') { const s = r.stats; A.give('home'); if (r.vows?.some(v => v.state === 'kept')) A.give('promise'); if (s.kills - spared <= 12) A.give('softly'); if (s.wispsMax > 0 && s.wisps >= s.wispsMax) A.give('wisps'); if (r.rank === 'Daystar') A.give('daystar'); if (r.how?.d === 2) A.give('merciless'); if (s.time < 180) A.give('swift'); } if (dirty) write();
  });
  E.on('night-done', ({ result: r } = {}) => { count(); if (r?.relights === 0 && r.lines?.length === 4) A.give('unlit'); if (!G.demo && P.night.told) delete P.night.told[G.run?.seed]; }); E.on('climb-done', e => { if (e.rings > 0 && e.taken >= e.rings) A.give('rings'); }); E.on('verse-kept', () => A.give('verse')); E.on('temper', count); E.on('page', count);
  // The bench stands outside every flight, so what the last one was does not matter to it
  E.on('bench', () => { if (G.demo || G.params.has('vox') || G.params.has('pace')) return; for (const id of ['bench', 'upgrades']) if (COUNT[id]() >= of(id)) A.give(id, false, true); });
  E.on('state', e => { if (e.state === 'finale' && P.morning) A.give('morning'); if (e.state === 'menu') { A.flight.length = 0; show(); } if (dirty && e.state !== 'play') write(); });
  return A;
}

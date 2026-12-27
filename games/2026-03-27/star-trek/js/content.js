// BELLWETHER content: Mutes, overtones, star names, choir voices, drift encounters and battle layouts.
// Pure data and seeded generators. No DOM.

export function makeRng(seed) {
  let a = (seed | 0) || 1;
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.int = (n) => Math.floor(f() * n);
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  f.range = (lo, hi) => lo + f() * (hi - lo);
  f.shuffle = (arr) => { const o = arr.slice(); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
  f.state = () => a;
  return f;
}
export function hashSeed(...xs) { let h = 0x811c9dc5; for (const c of xs.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 0x01000193); h ^= h >>> 15; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 13; return h | 0; }

// ------------------------------------------------------------------ the Mute
export const MUTES = {
  mote: { name: 'Mote', plural: 'Motes', blurb: 'A scrap of blank paper that wants to be near you. It bites when it arrives.', tip: 'Fast but careless. Lead it into a planet, or into another mote.' },
  hush: { name: 'Hush', plural: 'Hushes', blurb: 'A folded lantern with nothing inside. It breathes in for a bar, then spreads a ring of silence.', tip: 'Its ring cannot pass a planet. Stand in the shade, or still it before its beat.' },
  needle: { name: 'Needle', plural: 'Needles', blurb: 'One long crease. It holds still, chooses a line, and goes through whatever is on it.', tip: 'It aims at where you are drifting. Steer hard across the line, and let something else stand on it.' },
  shroud: { name: 'Shroud', plural: 'Shrouds', blurb: 'A wide sheet that settles over the others and dulls every blow.', tip: 'Small hits vanish under it. Bring a dyad or better, or strike the shroud itself.' },
  glutton: { name: 'Glutton', plural: 'Gluttons', blurb: 'It eats stones that sing, and grows.', tip: 'A chime makes good bait. When it dies it gives the stones back.' },
  mirrorling: { name: 'Mirrorling', plural: 'Mirrorlings', blurb: 'It stands across the star from you and gives back what it is given.', tip: 'Never lance it. Tolls hurt it more than most.' },
  eaves: { name: 'Eavesdrop', plural: 'Eavesdrops', blurb: 'An ear folded out of a letter that was never sent. It cannot see you. It leaps at the sound of your bell, as soon as the sound arrives.', tip: 'It heads for where you rang, not for where you are. Toll and sail on, or put something hard in between.' },
  snuffer: { name: 'Snuffer', plural: 'Snuffers', blurb: 'A small cone on a long handle. It has no interest in you at all. It is going to the star.', tip: 'If it reaches the star it pinches out the kindling. Stop it on the way in.' },
  caesura: { name: 'The Caesura', boss: true, blurb: 'A pause that learned to walk. It has eaten the middle out of every song on this side of the sky.', tip: 'Its leaves unfold on their own beats. When only the held breath is left, rest with it.' },
  unsung: { name: 'The Unsung', boss: true, blurb: 'All the songs that were never sung, folded into one shape. It is not cruel. It is only very lonely, and very large.', tip: 'First its masks, on their beats. Then it hears only chords. Then it sings back what you sang last.' },
};
export const ELITES = {
  mote: { name: 'Old Moth', text: 'Splits in two when it dies.' },
  hush: { name: 'The Long Hush', text: 'Rings every bar, and often twice.' },
  needle: { name: 'Two-Eyed Needle', text: 'Strikes two lines every bar.' },
  shroud: { name: 'The Pall', text: 'Its cover is half as wide again.' },
  glutton: { name: 'Cairn-Eater', text: 'Belches silence after each stone.' },
  eaves: { name: 'The Big Ear', text: 'Leaps at stones and chimes too.' },
  snuffer: { name: 'The Sexton', text: 'Pinches out twice as much, and goes back for more.' },
  mirrorling: { name: 'Glass Sister', text: 'Answers every toll, not only the first.' },
};

// ------------------------------------------------------------------ overtones
// tags: toll, lance, chime, rest, stone, star, hull, move, chord
export const OVERTONES = [
  { id: 'second_harmonic', name: 'Second Harmonic', rarity: 'rare', tags: ['toll', 'chord'], text: 'Each toll rings again one beat later from wherever you are, at power 1.' },
  { id: 'ghost_note', name: 'Ghost Note', rarity: 'common', tags: ['rest'], text: 'Your first rest each bar rings softly, at power 1.' },
  { id: 'counterpoint', name: 'Counterpoint', rarity: 'rare', tags: ['toll', 'lance'], text: 'A toll and a lance on neighbouring beats each cost 1 less.' },
  { id: 'sympathetic_hull', name: 'Sympathetic Hull', rarity: 'common', tags: ['hull'], text: 'Whenever you are hurt, the hull rings a full toll for free.' },
  { id: 'long_decay', name: 'Long Decay', rarity: 'common', tags: ['toll'], text: 'Tolls carry to the far rim and keep their full strength much further.' },
  { id: 'twin_chimes', name: 'Twin Chimes', rarity: 'rare', tags: ['chime', 'chord'], text: 'Every chime places a second one, mirrored on the other side of the ship.' },
  { id: 'tenuto', name: 'Tenuto', rarity: 'common', tags: ['toll', 'chord'], text: 'Tolls travel a third slower, so stones and later notes can catch them up.' },
  { id: 'kintsugi', name: 'Kintsugi', rarity: 'rare', tags: ['chord', 'hull'], text: 'A kill made with a triad or better mends 1 hull.' },
  { id: 'drawn_breath', name: 'Drawn Breath', rarity: 'common', tags: ['rest', 'toll'], text: 'A toll straight after a rest costs 1 less.' },
  { id: 'struck_string', name: 'Struck String', rarity: 'common', tags: ['lance', 'chord'], text: 'A lance counts as a wave in a chord, and leaves its target ringing for the next one.' },
  { id: 'harp_strings', name: 'Harp Strings', rarity: 'common', tags: ['lance', 'stone'], text: 'A lance gains 2 damage for each stone or chime it passes through.' },
  { id: 'refrain', name: 'Refrain', rarity: 'common', tags: ['toll'], text: 'Play the same four notes as last bar and get 2 extra breath. Four rests do not count.' },
  { id: 'fermata', name: 'Fermata', rarity: 'common', tags: ['toll'], text: 'A toll on beat 4 has 1 more power.' },
  { id: 'anacrusis', name: 'Upbeat', rarity: 'common', tags: ['rest', 'toll'], text: 'Rest on beat 1 and your next toll that bar has 1 more power.' },
  { id: 'deep_chimes', name: 'Deep Chimes', rarity: 'common', tags: ['chime'], text: 'Chimes last 6 bars and ring at power 2.' },
  { id: 'bourdon', name: 'Bourdon', rarity: 'rare', tags: ['chord'], text: 'Waves have half as long again to meet and still make a chord.' },
  { id: 'perfect_third', name: 'Perfect Third', rarity: 'rare', tags: ['chord'], text: 'The third wave of a chord hits for 2 more.' },
  { id: 'overflow', name: 'Overflow', rarity: 'mythic', tags: ['chord'], text: 'When you make a triad, whatever it struck rings too, at power 2.' },
  { id: 'recoil', name: 'Recoil', rarity: 'common', tags: ['lance', 'move'], text: 'A lance shoves the ship the other way. A second engine, if you aim it.' },
  { id: 'silk_sails', name: 'Silk Sails', rarity: 'common', tags: ['move'], text: 'The ship answers the helm half as strongly again.' },
  { id: 'rough_music', name: 'Rough Music', rarity: 'common', tags: ['hull', 'move'], text: 'Striking a planet or the star rings a full toll instead of hurting you.' },
  { id: 'answering_bell', name: 'Answering Bell', rarity: 'rare', tags: ['toll', 'hull'], text: 'Toll just before a ring of silence reaches you and it does nothing.' },
  { id: 'morning_bells', name: 'Morning Bells', rarity: 'common', tags: ['stone'], text: 'Stones that were silenced wake and ring at the end of the bar.' },
  { id: 'shepherd', name: "Shepherd's Call", rarity: 'rare', tags: ['stone', 'chime'], text: 'Each toll draws stones and chimes 5 paces closer to you.' },
  { id: 'candle_choir', name: 'Candle Choir', rarity: 'rare', tags: ['star', 'chord'], text: 'Waves that reach the star close together kindle it twice as much.' },
  { id: 'ember_keeper', name: 'Ember Keeper', rarity: 'common', tags: ['star'], text: 'Nothing can cool the star, and every kill kindles it by 1.' },
  { id: 'deep_lungs', name: 'Deep Lungs', rarity: 'common', tags: ['rest'], text: 'You can hold 2 more breath, enough to save up for a great bar.' },
  { id: 'vigil', name: 'Vigil', rarity: 'rare', tags: ['rest', 'toll'], text: 'Rest for a whole bar and every toll in the next has 1 more power.' },
  { id: 'staccato', name: 'Staccato', rarity: 'rare', tags: ['toll'], text: 'A toll straight after a toll costs 1 less.' },
  { id: 'long_string', name: 'Long String', rarity: 'rare', tags: ['lance'], text: 'A lance goes through every Mute on its line, not only the first.' },
  { id: 'swell', name: 'Swell', rarity: 'common', tags: ['toll', 'move'], text: 'Your tolls shove the Mute away. Mind what is behind them.' },
  { id: 'canon', name: 'Canon', rarity: 'mythic', tags: ['toll', 'chord'], text: 'If you tolled this bar, the next one opens with an echo of it at power 1, for free.' },
  { id: 'opening_bell', name: 'Opening Bell', rarity: 'common', tags: ['toll'], text: 'Your first toll in each battle is free, 1 stronger, and fills the whole sky.' },
  { id: 'cascade', name: 'Cascade', rarity: 'mythic', tags: ['stone', 'chord'], text: 'Each time a wave passes from stone to stone it grows by 1 power.' },
  { id: 'second_wind', name: 'Second Wind', rarity: 'common', tags: ['rest', 'hull'], text: 'At 4 hull or less, each rest returns 2 breath.' },
  { id: 'last_light', name: 'Last Light', rarity: 'mythic', tags: ['hull'], text: 'Once per battle, a killing blow leaves you at 1 hull and rings at power 4.' },
  { id: 'unfolding', name: 'Unfolding', rarity: 'common', tags: ['chord'], text: 'A Mute rings softly as it comes apart, at power 1.' },
  { id: 'world_bells', name: 'World Bells', rarity: 'mythic', tags: ['toll', 'chord'], text: 'Planets no longer block your sound. Your tolls make them ring instead.' },
  { id: 'silvered', name: 'Silvered', rarity: 'rare', tags: ['lance'], text: 'Your lances glance off every planet, not only mirror-moons.' },
  { id: 'change_ringing', name: 'Change Ringing', rarity: 'rare', tags: ['chime', 'chord'], text: 'Hang a chime and every other chime you have rings with it.' },
  { id: 'wind_chimes', name: 'Wind Chimes', rarity: 'rare', tags: ['chime', 'rest'], text: 'Your chimes ring by themselves at the start of every bar.' },
  { id: 'hot_iron', name: 'Hot Iron', rarity: 'common', tags: ['lance', 'toll'], text: 'A lance straight after a toll strikes 2 harder.' },
  { id: 'sounding_board', name: 'Sounding Board', rarity: 'rare', tags: ['lance', 'chord'], text: 'Whatever your lance strikes rings out like a chime, at power 1.' },
  { id: 'antiphon', name: 'Antiphon', rarity: 'rare', tags: ['toll', 'star'], text: 'Your first toll each bar is answered two beats later from across the star, at power 1. Under an echoing sky that answer is 1 stronger.' },
];
export const OVERTONE_BY_ID = Object.fromEntries(OVERTONES.map((o) => [o.id, o]));

// ------------------------------------------------------------------ stars and the choir
export const CRADLE = { name: 'The Cradle', text: 'Where the first bell was cast. Its star is still singing, but it has begun to hold its breath.' };
export const STAR_NAMES = [
  'Harrowlamp', 'Low Marigold', 'Nine Geese', 'Wickerlight', 'The Cooper’s Daughter', 'Palewick', 'Hob’s Kettle', 'Dunmarrow', 'Tansy Minor',
  'The Ferryman’s Pipe', 'Oldenrye', 'Brindle’s Candle', 'Saltmother', 'Thimblefire', 'The Patient Ox', 'Quernstone', 'Amblewick Ember', 'Moss Lantern',
  'The Left-Hand Sister', 'Cinderwren', 'Hollow Barley', 'Merrow’s Button', 'The Late Orchard', 'Pinfold', 'Tallowmere', 'The Unlatched Gate', 'Grandmother Flint',
  'Sparrow’s Oath', 'Copperhythe', 'The Two Millers', 'Inkwell', 'Fallowdeep', 'Wintercress', 'The Drowsing Hound', 'Yarrowgate', 'Little Anvil', 'Threadbare', 'The Goose Girl’s Lamp',
  'Plumbline', 'Honeyfast', 'Rook’s Penny', 'The Quiet Tinker', 'Orrel', 'Sedgewater', 'Bellows End', 'Lastlight Farm', 'The Mended Bowl', 'Fennel Row',
];
export const CHOIR = [
  { id: 'bourdon', kind: 'bourdon', name: 'Orrowen', title: 'who holds the lowest note', overtone: 'bourdon', text: 'You feel this one in the floor before you hear it.' },
  { id: 'glass', kind: 'glass', name: 'Ilse Tamarind', title: 'who sings with a wet finger on the rim', overtone: 'second_harmonic', text: 'A thin bright line, drawn very slowly, that does not shake.' },
  { id: 'formant', kind: 'formant', name: 'Mother Averell', title: 'who sings without words', overtone: 'candle_choir', text: 'It is the sound someone makes while doing the washing, and it fills the sky.' },
  { id: 'musicbox', kind: 'musicbox', name: 'Small Pettibrook', title: 'who counts under her breath', overtone: 'canon', text: 'Quick, tidy and a little off the beat. She has been waiting for company.' },
  { id: 'drum', kind: 'drum', name: 'Dagny Holt', title: 'who keeps the time', overtone: 'counterpoint', text: 'A frame drum, soft as a heart through a coat.' },
  { id: 'reed', kind: 'reed', name: 'The Brothers Quill', title: 'who breathe in turns so the note never ends', overtone: 'staccato', text: 'Two reeds, one note, no gap between them that anyone has ever found.' },
  { id: 'harp', kind: 'harp', name: 'Wenna Loach', title: 'who plucks at the dark', overtone: 'long_string', text: 'She plays as if the strings were very far apart.' },
];

export const BLURBS = {
  mute: ['The star is down to embers. Paper things are circling it.', 'There is no sound here at all until you arrive.', 'A cold star, and shapes folded round it like hands.', 'Something has been eating the stones. The star is watching you.', 'The light is brown and low. You can hear your own ropes.', 'White shapes turn towards you, all at once and without hurry.'],
  elite: ['One of them is larger than the rest, and it has been here a long time.', 'The quiet has a centre here, and it is moving.'],
  caesura: ['The road stops here. Something has folded the quiet into three leaves, and it is holding its breath.'],
  unsung: ['This is where the quiet comes from. It has four faces, and nobody has ever sung to any of them.'],
  swallowed: ['The Silence has already been here. It left something behind.', 'This star is dark on every chart now. You go anyway.'],
};

// ------------------------------------------------------------------ drift encounters
// Effects are deterministic, and `outcome` states them honestly before the player chooses.
// ops: hull, hullMax, silence (layers), overtone (rarity to pick from), lose (random overtone), breath (next battle), score, voice, mendAll
export const ENCOUNTERS = [
  { id: 'lamplighter', title: 'The lamplighter', body: 'A woman in a rowing boat is going from dead star to dead star with a ladder and a tin of oil. She knows it will not work. She says it is Tuesday, and on Tuesdays she does this row.',
    choices: [
      { id: 'help', text: 'Hold the ladder for her', outcome: 'The Silence gains half a step. Choose an overtone.', ops: { silence: 0.5, overtone: 'common' }, after: 'It takes all day. At the top of the last ladder she hums something, and you find you know it.' },
      { id: 'oil', text: 'Ask for a little oil', outcome: 'Mend 3 hull.', ops: { hull: 3 }, after: 'She does your hinges herself, and tuts at the state of them.' } ] },
  { id: 'orphan_bell', title: 'A bell with no ship', body: 'It is no bigger than a teacup and it is hanging in the dark, ringing by itself, very politely, as if it does not want to be a bother.',
    choices: [
      { id: 'take', text: 'Bring it aboard', outcome: 'Gain 1 maximum hull and mend 1.', ops: { hullMax: 1, hull: 1 }, after: 'You hang it by the galley door. It rings when the soup is ready. Nobody taught it that.' },
      { id: 'tune', text: 'Ring back, and let it teach you its note', outcome: 'Choose a rare overtone. Lose 2 hull.', ops: { overtone: 'rare', hull: -2 }, after: 'Its note is higher than you can comfortably reach. Something in the frame gives. You reach it.' },
      { id: 'leave', text: 'Leave it a lantern for company', outcome: 'Start the next battle with full breath.', ops: { breath: 6 }, after: 'It rings twice as you go. You breathe easily for a long time afterwards.' } ] },
  { id: 'cartographer', title: 'The mapmaker’s apology', body: 'An old man is rubbing stars off a chart with a piece of bread. He looks up, ashamed. Somebody has to keep it accurate, he says. Then he looks at your bell, and slowly puts down the bread.',
    choices: [
      { id: 'draw', text: 'Ink one back in together', outcome: 'The Silence falls back one step.', ops: { silence: -1 }, after: 'His hand shakes and the star comes out crooked. He says it is the best one on the sheet.' },
      { id: 'road', text: 'Ask him for the short road', outcome: 'Gain 400 score. The Silence gains half a step.', ops: { score: 400, silence: 0.5 }, after: 'He shows you a fold in the paper where two far places touch. It is not a comfortable way to travel.' } ] },
  { id: 'paper_child', title: 'A small one, alone', body: 'It is one of them, a mote no bigger than a hand. It is not coming at you. It has folded itself into the shape of a bell, badly, and is holding very still to see if you will notice.',
    choices: [
      { id: 'sing', text: 'Ring for it, softly', outcome: 'Choose a rare overtone. Start the next battle with 2 breath.', ops: { overtone: 'rare', breath: 2 }, after: 'It shakes at every note and does not leave. When you go, there is a faint gold crease along its edge.' },
      { id: 'refold', text: 'Show it how a bell is really shaped', outcome: 'Mend 2 hull. The Silence falls back half a step.', ops: { hull: 2, silence: -0.5 }, after: 'It gets it on the fourth try. It makes no sound, of course. It looks delighted all the same.' },
      { id: 'pass', text: 'Pass by quietly', outcome: 'Nothing changes.', ops: {}, after: 'It stays bell-shaped until you are out of sight.' } ] },
  { id: 'rope_market', title: 'The rope market', body: 'Six barges are tied together with washing strung between them. They will trade for anything that makes a noise. There has not been a noise here in some time, and they have a great deal of rope.',
    choices: [
      { id: 'trade', text: 'Trade an overtone for a proper refit', outcome: 'Lose a random overtone. Mend all hull and gain 1 maximum hull.', needs: 'overtone', ops: { lose: 1, hullMax: 1, mendAll: true }, after: 'They pass the sound from barge to barge like a baby. Your rigging has never been so good.' },
      { id: 'play', text: 'Play for them all evening', outcome: 'Gain 500 score. Lose 1 hull.', ops: { score: 500, hull: -1 }, after: 'You ring until a strap goes. They dance on anyway, on the deck, in their socks.' },
      { id: 'buy', text: 'Buy a coil of rope', outcome: 'Mend 2 hull.', ops: { hull: 2 }, after: 'It is good rope. They give you a lemon as well.' } ] },
  { id: 'dry_font', title: 'The listening pool', body: 'A bowl of still water the size of a town, open to the sky. Every sound that ever touched it is written on the surface in fine rings. If you ring here, it will remember you, and it will ask something for the paper.',
    choices: [
      { id: 'deep', text: 'Ring your deepest note', outcome: 'Choose a mythic overtone. Lose 2 maximum hull.', ops: { overtone: 'mythic', hullMax: -2 }, after: 'The ring goes out and does not come back. What comes back is better.' },
      { id: 'drink', text: 'Rest at the edge', outcome: 'Mend 4 hull. The Silence gains half a step.', ops: { hull: 4, silence: 0.5 }, after: 'You sleep without dreaming. In the morning there is one more ring on the water, very small.' } ] },
  { id: 'goat', title: 'There is a goat', body: 'You cannot explain the goat. It is standing on a rock about the size of a table, in the middle of nothing, and it has a bell on. It rings when it chews.',
    choices: [
      { id: 'duet', text: 'Learn its rhythm', outcome: 'Choose an overtone. Lose 1 hull.', ops: { overtone: 'common', hull: -1 }, after: 'It is a surprisingly difficult rhythm. The goat butts you once, for getting it wrong.' },
      { id: 'grass', text: 'Leave it some straw from the packing', outcome: 'Gain 300 score.', ops: { score: 300 }, after: 'It eats the straw, then the label. You feel you have done well.' } ] },
  { id: 'ferry_of_names', title: 'The boat of names', body: 'Its hold is full of folded cards, and on each is the name of someone who used to hear a star that has gone out. The ferryman is reading them aloud, one at a time. He has lost his voice and is still going.',
    choices: [
      { id: 'read', text: 'Read with him until he sleeps', outcome: 'The Silence gains one step. Gain 2 maximum hull and mend 2.', ops: { silence: 1, hullMax: 2, hull: 2 }, after: 'There are a great many. You read them properly, all of them, and the ship sits a little firmer in the dark.' },
      { id: 'toll', text: 'Toll once for all of them', outcome: 'Mend 3 hull. Start the next battle with 3 breath.', ops: { hull: 3, breath: 3 }, after: 'The hold goes warm. The ferryman puts his hat back on.' } ] },
  { id: 'wind_harp', title: 'The wreck that hums', body: 'She was a bell-ship once, like you. Her ribs are open, and the small wind off a dying star has found them and is playing them. It is quite a good tune.',
    choices: [
      { id: 'salvage', text: 'Take what she can spare', outcome: 'Mend 5 hull. Lose 200 score.', ops: { hull: 5, score: -200 }, after: 'You leave the ribs. It seemed wrong to stop the tune.' },
      { id: 'listen', text: 'Learn the tune', outcome: 'Choose a rare overtone. The Silence gains one step.', ops: { overtone: 'rare', silence: 1 }, after: 'It has an odd turn in the middle. You will be humming it for days.' } ] },
  { id: 'letter', title: 'Post for you', body: 'A bottle bumps along the hull. Inside is a letter from the Cradle. Your sister writes that the star flickered on Sunday and everyone went outside to look. She says not to hurry. She has underlined it twice, so you know what she means.',
    choices: [
      { id: 'hurry', text: 'Read it again and make sail', outcome: 'The Silence falls back one step. Lose 1 hull.', ops: { silence: -1, hull: -1 }, after: 'You drive the old frame harder than you should. She lets you.' },
      { id: 'answer', text: 'Write back', outcome: 'Mend 3 hull.', ops: { hull: 3 }, after: 'You tell her about the stars that came back. You do not tell her about the others.' } ] },
];
export const ENCOUNTER_BY_ID = Object.fromEntries(ENCOUNTERS.map((e) => [e.id, e]));

// ------------------------------------------------------------------ difficulty
export const DIFFICULTY = {
  gentle: { id: 'gentle', name: 'Gentle', text: 'For the music and the sights. The sky forgives you.', hull: 11, mendAfter: 0, budget: 1.24, needAdd: 0, bossScale: 0.9, silence: 0.85, scoreMul: 0.7, foundry: 4, eliteAdd: -2, hpAdd: 0, early: { ring: 2, line: 2 }, late: { ring: 2, line: 2 }, last: { ring: 3, line: 2 } },
  true: { id: 'true', name: 'True', text: 'As it was written.', hull: 10, mendAfter: 0, budget: 1.45, needAdd: 2, bossScale: 1.1, silence: 1, scoreMul: 1, foundry: 3, eliteAdd: 0, hpAdd: 1, early: { ring: 2, line: 2 }, late: { ring: 2, line: 2 }, last: { ring: 3, line: 3 } },
  cruel: { id: 'cruel', name: 'Cruel', text: 'The quiet has been waiting for you by name.', hull: 9, mendAfter: 0, budget: 1.55, needAdd: 4, bossScale: 1.4, silence: 1.12, scoreMul: 1.5, foundry: 3, eliteAdd: 2, hpAdd: 2, early: { ring: 2, line: 2 }, late: { ring: 3, line: 3 }, last: { ring: 3, line: 3 } },
};

// ------------------------------------------------------------------ the bells you can sail
// The numbers live in BELL_RULES in sim.js, all but the hull, which a voyage starts with.
export const BELLS = [
  {
    id: 'bellwether', name: 'Bellwether', title: 'the lead bell', hull: 0,
    text: 'One great voice, and a crew who trust it. Good at everything.',
    rules: ['Tolls, lances and chimes just as written.'],
  },
  {
    id: 'carillon', name: 'Carillon', title: 'forty small bells', hull: -2,
    text: 'She was built for weddings. Nothing she says is loud, but she says it from everywhere at once.',
    rules: ['A chime rings as you hang it.', 'Tolls have 1 less power.', '2 less hull.'],
  },
  {
    id: 'tocsin', name: 'Tocsin', title: 'the alarm bell', hull: 3,
    text: 'Cast to wake a city, and never once wrong. She turns like a church.',
    rules: ['Lances strike 2 harder.', 'Tolls carry 65 paces, not 75.', '3 more hull.', 'She answers the helm a tenth less.'],
  },
];
export const BELL_BY_ID = Object.fromEntries(BELLS.map((b) => [b.id, b]));

// ------------------------------------------------------------------ skies: what the weather does to a battle
// `text` is the whole rule in one or two sentences; `tip` is a kindness. The numbers are SKY_RULES in sim.js.
// `need` is added to what the star asks for, because some weather does half the kindling for you. The text says how much, and says it
// first: it is what you weigh on the chart, where a phone shows only four lines at once.
export const SKIES = {
  echo: {
    id: 'echo', name: 'Echoing sky', need: 6,
    text: 'The star needs 6 more kindling. Every toll is answered from across it two beats later, at power 1.',
    tip: 'Toll, then toll again as the answer sets out, and catch something between the two.',
  },
  tide: {
    id: 'tide', name: 'Slow tide', need: 0,
    text: 'Everything loose is carried round the star, a little every bar: the ship, the Mute and the stones.',
    tip: 'Worlds do not move. Let the tide carry them onto one, and mind it does not carry you.',
  },
  comet: {
    id: 'comet', name: 'A comet', need: 0,
    text: 'A comet crosses every third bar. It takes 3 from a Mute and 2 from you, and rings the stones it passes.',
    tip: 'You can see its road well ahead. Leave something white standing on it.',
  },
  twin: {
    id: 'twin', name: 'Twin star', need: 8,
    text: 'The star needs 8 more kindling. A small twin circles it, and kindles by 1 when sound reaches it.',
    tip: 'Hang a chime near its path. Do not sail into it: it is as hard as a world.',
  },
};

// ------------------------------------------------------------------ battle layouts
const LAYOUTS = {
  open: (r) => [],
  lone: (r) => [{ d: r.range(34, 44), a: r.range(0.2, 2.9), r: r.range(7, 9), kind: 'stone' }],
  twins: (r) => { const a = r.range(0, 3.1); return [{ d: 40, a, r: 7.5, kind: 'ice' }, { d: 40, a: a + 3.14, r: 7.5, kind: 'stone' }]; },
  giant: (r) => [{ d: 50, a: r.range(0.6, 2.6), r: 13, kind: 'gas', rings: true }, { d: 72, a: r.range(3.4, 5.6), r: 4.5, kind: 'mirror' }],
  belt: (r) => { const a = r.range(0, 6.28); return [0, 1, 2, 3].map((i) => ({ d: 34 + i * 5, a: a + i * 0.62, r: 3.6 + (i % 2), kind: i % 2 ? 'ice' : 'stone' })); },
  gate: (r) => { const a = 1.57 + r.range(-0.3, 0.3); return [{ d: 33, a: a - 0.62, r: 6, kind: 'stone' }, { d: 33, a: a + 0.62, r: 6, kind: 'stone' }, { d: 62, a: a + 3.14, r: 8, kind: 'gas' }]; },
  mirrors: (r) => { const a = r.range(0, 6.28); return [0, 1, 2].map((i) => ({ d: 46, a: a + i * 2.09, r: 5.5, kind: 'mirror' })); },
  crescent: (r) => { const a = r.range(3.4, 5.9); return [{ d: 52, a: a - 0.5, r: 6, kind: 'ice' }, { d: 56, a, r: 8.5, kind: 'gas', rings: true }, { d: 52, a: a + 0.5, r: 6, kind: 'ice' }]; },
};
const GONGS = {
  triangle: (r) => { const a = r.range(0, 6.28), w = r.pick([1, -1]) * 0.03; return [0, 1, 2].map((i) => ({ d: 33, a: a + i * 2.09, w })); },
  necklace: (r) => { const a = r.range(0, 6.28); return [0, 1, 2, 3].map((i) => ({ d: 58, a: a + i * 0.45, w: 0.02 })); },
  pair: (r) => { const a = 1.57 + r.range(-0.5, 0.5); return [{ d: 38, a: a - 0.65, w: 0 }, { d: 38, a: a + 0.65, w: 0 }]; },
  scatter: (r) => [0, 1, 2, 3].map((i) => ({ d: r.range(26, 70), a: i * 1.57 + r.range(-0.5, 0.5), w: r.range(-0.03, 0.03) })),
  cross: (r) => { const a = r.range(0, 1.5); return [0, 1, 2, 3].map((i) => ({ d: i % 2 ? 60 : 30, a: a + i * 1.57, w: i % 2 ? -0.02 : 0.03 })); },
  line: (r) => { const a = r.range(0.4, 2.7); return [28, 48, 68].map((d) => ({ d, a, w: 0.015 })); },
};
const LAYOUT_BY_TIER = [['lone'], ['lone', 'twins', 'open'], ['twins', 'giant', 'belt', 'gate'], ['giant', 'belt', 'gate', 'mirrors', 'crescent']];
const COST = { mote: 1, hush: 2, needle: 2, shroud: 2, glutton: 2, mirrorling: 2 };
export const PLANET_NAMES = ['Dorrit', 'Old Pim', 'Halloway', 'Bramble', 'Tuppence', 'Marl', 'Oswin', 'Greta', 'Farthing', 'Loam', 'Wick', 'Nettle', 'Cobb', 'Selvage', 'Hester', 'Mungo'];
export const STAR_CLASSES = ['gold', 'amber', 'rose', 'white', 'blue', 'copper'];

function place(r, taken, dMin, dMax, aMin, aMax, rad) {
  for (let k = 0; k < 60; k++) {
    const d = r.range(dMin, dMax), a = r.range(aMin, aMax), x = Math.cos(a) * d, z = Math.sin(a) * d;
    let ok = true; for (const t of taken) if ((t.x - x) ** 2 + (t.z - z) ** 2 < (t.r + rad + 3) ** 2) { ok = false; break; }
    if (ok) { taken.push({ x, z, r: rad }); return { x, z }; }
  }
  const x = r.range(-20, 20), z = -88; taken.push({ x, z, r: rad }); return { x, z };
}

/** Build a complete battle spec. opts: {seed, kind, layer 1..10, difficulty, name, swallowed, choir, tutorial} */
export const TUNE = {
  budget: [0, 5, 7, 10, 16, 16, 19, 21, 21, 21, 21],
  hpAdd: [0, 0, 0, 0, 2, 2, 3, 3, 3, 3, 3],
  first: [0, 2, 4, 5],                           // the most Mutes that stand there when you arrive, on the first layers
  needBase: 10, needPer: 1.7,
};

/**
 * The Eavesdrop and the Snuffer join from their own stream, each taking the place of a Mute of the same weight, so every
 * other thing about a battle is as it was. Three at the very most, never more than two of a kind, and both kinds only far out.
 */
function letIn(mutes, o) {
  const L = o.layer, r = makeRng(hashSeed(o.seed | 0, L, 'guests'));
  if (L < 3) return;
  const kinds = L < 4 ? ['eaves'] : r() < 0.5 ? ['eaves', 'snuffer'] : ['snuffer', 'eaves'];
  const elite = mutes.filter((m) => m.elite), plain = r.shuffle(mutes.filter((m) => !m.elite && COST[m.type] === 2 && m.type !== 'shroud'));
  const swap = (m, type) => { m.type = type; if (m.elite) m.name = ELITES[type].name; };
  if (elite.length && r() < 0.27) swap(elite[0], kinds[0]);
  if (r() > 0.55) return;
  const n = L >= 6 && plain.length >= 4 && r() < 0.5 ? 2 : 1;
  for (let i = 0; i < n && plain.length > 1; i++) swap(plain.pop(), kinds[i % kinds.length]);
}

export function makeSpec(opts) {
  const o = { kind: 'mute', layer: 1, difficulty: 'true', swallowed: false, ...opts };
  const D = DIFFICULTY[o.difficulty] || DIFFICULTY.true, r = makeRng(hashSeed(o.seed | 0, o.kind, o.layer, 'spec'));
  const boss = o.kind === 'caesura' || o.kind === 'unsung', L = o.layer;
  const tier = L <= 1 ? 0 : L <= 3 ? 1 : L <= 6 ? 2 : 3;
  const starR = boss ? 7 : r.range(6.5, 9);
  const layout = boss ? (o.kind === 'caesura' ? 'twins' : 'crescent') : r.pick(LAYOUT_BY_TIER[tier]);
  const names = r.shuffle(PLANET_NAMES), lay = o.tutorial ? () => [{ d: 51, a: 0.534, r: 9, kind: 'stone' }] : LAYOUTS[layout], gl = o.tutorial || L <= 1 ? 'pair' : boss ? 'cross' : r.pick(Object.keys(GONGS));
  const ship = { x: 0, z: 62 };
  const taken = [{ x: 0, z: 0, r: starR + 3 }, { x: ship.x, z: ship.z, r: 9 }];
  const planets = [];
  for (const p of lay(r)) {
    const q = { x: Math.cos(p.a) * p.d, z: Math.sin(p.a) * p.d, r: p.r, kind: p.kind, rings: !!p.rings, name: names[planets.length], seed: r.int(1e6) };
    if (taken.some((t) => (t.x - q.x) ** 2 + (t.z - q.z) ** 2 < (t.r + q.r + 3) ** 2)) { q.x = -q.x; q.z = -Math.abs(q.z); }
    if (taken.some((t) => (t.x - q.x) ** 2 + (t.z - q.z) ** 2 < (t.r + q.r + 3) ** 2)) continue;
    planets.push(q); taken.push(q);
  }
  const gongs = [];
  for (const g of o.tutorial ? [{ d: 36, a: 0.95, w: 0 }, { d: 36, a: 2.2, w: 0 }] : GONGS[gl](r)) {
    let a = g.a, x, z, k = 0;
    do { x = Math.cos(a) * g.d; z = Math.sin(a) * g.d; a += 0.21; k++; } while (k < 30 && taken.some((t) => (t.x - x) ** 2 + (t.z - z) ** 2 < (t.r + 5) ** 2));
    if (k < 30) { gongs.push({ x, z, w: g.w, r: 2.6 }); taken.push({ x, z, r: 2.6 }); }
  }
  // the company of Mutes
  const mutes = [], hpA = boss ? 0 : Math.max(0, TUNE.hpAdd[Math.min(L, 10)] + D.hpAdd);
  const add = (type, extra = {}) => { const late = (extra.bar | 0) > 0; const p = place(r, late ? [] : taken, late ? 84 : 46, late ? 92 : 86, Math.PI + 0.25, 2 * Math.PI - 0.25, 4); mutes.push({ type, x: p.x, z: p.z, ...extra, hpAdd: (extra.hpAdd || 0) + (type === 'mote' ? Math.floor(hpA / 2) : hpA) }); };
  if (o.tutorial) {
    // two motes far apart and two stones set to make an easy dyad; then, in the second bar, a hush that rings at once, with a world to hide behind (sim.js finds its place)
    mutes.push({ type: 'mote', x: -34, z: -42 }, { type: 'mote', x: 16, z: -58 }, { type: 'mote', x: -52, z: -20, bar: 1 }, { type: 'hush', x: 60, z: -20, bar: 1, hpAdd: 2 }, { type: 'mote', x: 50, z: -30, bar: 2 });
  } else if (o.kind === 'caesura') {
    mutes.push({ type: 'caesura', x: 0, z: -42, scale: D.bossScale, name: 'The Caesura' });
    add('mote', { bar: 2 }); if (o.difficulty !== 'gentle') add('hush', { bar: 4 }); if (o.difficulty === 'cruel') { add('mote'); add('needle', { bar: 6 }); }
  } else if (o.kind === 'unsung') {
    mutes.push({ type: 'unsung', x: 0, z: -36, scale: D.bossScale * 1.2, name: 'The Unsung' });
    add('mote', { bar: 2 }); add('glutton', { bar: 3 }); if (o.difficulty !== 'gentle') add('needle', { bar: 4 }); if (o.difficulty === 'cruel') { add('mote', { bar: 3 }); add('shroud', { bar: 5 }); }
  } else {
    let budget = Math.round(TUNE.budget[Math.min(L, 10)] * D.budget) + (o.kind === 'choir' ? 2 : 0);
    const pool = L <= 1 ? ['mote', 'hush'] : L <= 2 ? ['mote', 'hush', 'needle'] : L <= 3 ? ['mote', 'hush', 'needle', 'glutton'] : ['mote', 'hush', 'needle', 'shroud', 'glutton', 'mirrorling'];
    const elites = (o.kind === 'elite' ? 1 : 0) + (o.swallowed ? 1 : 0);
    const epool = r.shuffle(L <= 3 ? ['mote', 'hush', 'needle'] : ['mote', 'hush', 'needle', 'shroud', 'glutton', 'mirrorling']);
    for (let i = 0; i < elites; i++) { add(epool[i], { elite: true, name: ELITES[epool[i]].name, hpAdd: D.eliteAdd }); budget -= o.kind === 'elite' && i === 0 ? 3 : 0; }
    const count = {}, cap = TUNE.first[L] || 99; let first = true, here = elites, hold = budget > 6 ? budget * 0.22 : L >= 2 ? 2 : 0;
    while (budget > 0) {
      let t = r.pick(pool); if (COST[t] > budget) t = 'mote';
      if ((count[t] || 0) >= (t === 'mote' ? 6 : t === 'shroud' ? 1 : t === 'hush' ? (L < 4 ? 2 : 4) : 3)) { if (t === 'mote') break; continue; }
      if (t === 'shroud' && first) continue;
      count[t] = (count[t] || 0) + 1; budget -= COST[t];
      const late = budget < hold && !first ? 2 + (budget < hold * 0.4 ? 2 : 0) : here >= cap ? 2 : 0; if (!late) here++;
      add(t, late ? { bar: late } : {});
      first = false;
    }
    letIn(mutes, o);
  }
  const sky = !boss && !o.tutorial && L > 1 && SKIES[o.sky] ? o.sky : null;
  const need = o.need || (boss ? (o.kind === 'caesura' ? 14 : 18) + D.needAdd : Math.max(8, TUNE.needBase + Math.round(L * TUNE.needPer) + gongs.length + D.needAdd + (o.kind === 'choir' ? 2 : 0) + (sky ? SKIES[sky].need : 0)));
  const cls = o.kind === 'unsung' ? 'white' : r.pick(STAR_CLASSES);
  return {
    seed: hashSeed(o.seed | 0, 'battle'), sky, kind: o.kind, layer: L, difficulty: o.difficulty, name: o.name || 'Harrowlamp', swallowed: !!o.swallowed, tutorial: !!o.tutorial, calm: !!o.tutorial || L <= 2,
    blurb: o.blurb || r.pick(BLURBS[boss ? o.kind : o.swallowed ? 'swallowed' : o.kind === 'elite' ? 'elite' : 'mute']), layout, gongLayout: gl,
    star: { r: starR, gm: 1100 + starR * 90, need, voice: o.voice || null, name: o.name || '', cls }, planets, gongs, mutes, ship, dmg: { ...(o.kind === 'unsung' ? D.last : L > 5 ? D.late : D.early) },
    look: { seed: hashSeed(o.seed | 0, 'look') >>> 0, starClass: cls, hue: r(), density: r.range(0.35, 1), figure: r.int(12), silence: o.swallowed ? 0.8 : Math.min(0.6, L * 0.05), boss },
  };
}

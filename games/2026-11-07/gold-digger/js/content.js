// Version 2 content: everything the caves hold besides rock, gold and monsters. Plain data, shared by the simulation
// (things.js), the renderer (thingviews.js) and the screens (hub.js).

// ------------------------------------------------------------------ cave critters: harmless, quick, caught by touch
// [name, text, move, colour, value]: move = hop / scuttle / flutter / crawl
export const CRITTERS = [
  ['COPPER CRICKET', 'Chirps in time with a pickaxe. Miners say it keeps the count.', 'hop', 0xd0793a, 120],
  ['TIMBER MOUSE', 'Lives in the props and steals biscuits from lunch tins.', 'scuttle', 0x9a8468, 140],
  ['LAMP MOTH', 'Follows lanterns all its life and never catches one.', 'flutter', 0xf0d28a, 180],
  ['BLUECAP SNAIL', 'Carries a glowing mushroom instead of a shell.', 'crawl', 0x5ad8e8, 160],
  ['SPORE FROG', 'Puffs a cloud of glitter when startled.', 'hop', 0x7adf6a, 200],
  ['GLOW FIREFLY', 'One of these is a lantern. A hundred is a sunrise.', 'flutter', 0xaaff7a, 220],
  ['PRISM BEETLE', 'Its back throws a rainbow on the wall.', 'scuttle', 0xc08aff, 240],
  ['QUARTZ GECKO', 'See-through, apart from its lunch.', 'scuttle', 0xe0e8ff, 260],
  ['SHARD BUTTERFLY', 'Wings like church windows. Chimes when it lands.', 'flutter', 0xff9ad8, 300],
  ['PEARL CRAB', 'Trades up to a better shell every spring.', 'scuttle', 0xf0e4dc, 280],
  ['LANTERN NEWT', 'Holds its own light on a stalk, like a tiny miner.', 'crawl', 0x6ad0ff, 300],
  ['TIDE SKATER', 'Walks on water and is rather smug about it.', 'hop', 0x7af0d8, 340],
  ['EMBER SALAMANDER', 'Naps in hot coals. Warm to hold, briefly.', 'crawl', 0xff6a2a, 360],
  ['CINDER MOTH', 'Sheds sparks instead of dust.', 'flutter', 0xffa04a, 400],
  ['MAGMA TOAD', 'Croaks smoke rings.', 'hop', 0xd0402a, 440],
];
export const CRITTERS_PER = 3;

// ------------------------------------------------------------------ mineral specimens, cracked out of geodes
// [name, text, colour, value]: three per depth, the last of each three is rare
export const MINERALS = [
  ['MALACHITE', 'Green rings, like a tree that forgot to grow up.', 0x1fae6a, 400], ['NATIVE COPPER', 'Branching metal, grown not smelted.', 0xe07a3a, 450], ['PEACOCK ORE', 'Every colour of oil on water.', 0x8a5af0, 900],
  ['FLUORITE', 'Glows on its own after a flare goes out.', 0x5af0c0, 500], ['MOSS AGATE', 'A tiny forest sealed in stone.', 0x7ab86a, 550], ['FOXFIRE OPAL', 'The light inside it moves when you do not.', 0x6adfff, 1100],
  ['AMETHYST CLUSTER', 'A whole purple city the size of a fist.', 0xa060ff, 600], ['ROSE QUARTZ', 'The exact pink of a cold nose.', 0xff9ac0, 650], ['STAR SAPPHIRE', 'Turn it, and the star turns to face you.', 0x4a7aff, 1300],
  ['AQUAMARINE', 'Sea water that decided to stay.', 0x7ae0f0, 700], ['HALITE CUBE', 'Perfectly square. Perfectly salty.', 0xf4f0e8, 750], ['DROWNED PEARL', 'Bigger than an eye, and looking back.', 0xe8e0f8, 1500],
  ['FIRE AGATE', 'A campfire frozen halfway through a flicker.', 0xff6a2a, 800], ['OBSIDIAN ROSE', 'Black petals, sharp enough to shave with.', 0x5a4a6a, 850], ['PHOENIX DIAMOND', 'Still hot. Nobody knows why.', 0xffd070, 2000],
];
// ------------------------------------------------------------------ fish, caught with the old rod by the water
export const FISH = [
  ['PALE MINNOW', 'Blind, cheerful, everywhere.', 0xd8e0e8, 200], ['LAMPLIGHT PERCH', 'Swims toward your lantern and regrets it.', 0xf0b050, 350], ['CAVE CATFISH', 'All whiskers and opinions.', 0x7a6a8a, 500],
  ['GLASS EEL', 'Not the biting kind. You can read through it.', 0x9af0e0, 700], ['OLD BOOT', 'Size eleven. The other one is still down there.', 0x6a4a2a, 50], ['THE GILDED CARP', 'Old as the lake, and it knows it.', 0xffd040, 2500],
];

// ------------------------------------------------------------------ power-ups (seconds of effect)
export const BUFFS = {
  midas: { name: 'GOLD FEVER', icon: '✪', col: '#ffd24a', hex: 0xffc83a, dur: 25, desc: 'All gold and gems are worth double' },
  magnet: { name: 'LODESTONE', icon: '⊃', col: '#ff6a6a', hex: 0xff5a5a, dur: 35, desc: 'Gold flies to you' },
  drill: { name: 'STEAM DRILL', icon: '✹', col: '#ffa04a', hex: 0xff8a2a, dur: 25, desc: 'Your pick breaks rock in one swing' },
  ember: { name: 'EVERBURN', icon: '♨', col: '#ff8a4a', hex: 0xff7a3a, dur: 40, desc: 'Your lamp burns no oil' },
  feather: { name: 'FEATHER BOOTS', icon: '≋', col: '#9ae0ff', hex: 0x8ad8ff, dur: 35, desc: 'No fall can hurt you' },
};
export const BUFF_KEYS = Object.keys(BUFFS);

// ------------------------------------------------------------------ the mole trader's wares
export const WARES = {
  oil: { name: 'OIL CAN', cost: 250 }, dyn: { name: 'DYNAMITE ×2', cost: 400 }, flare: { name: 'FLARES ×2', cost: 300 }, heart: { name: 'HEART TONIC', cost: 700 },
  buff: { name: 'MYSTERY TONIC', cost: 450 }, map: { name: 'TREASURE MAP', cost: 600 }, geode: { name: 'UNCUT GEODE', cost: 650 }, hat: { name: 'SPARE HARD HAT', cost: 900 },
};
export const MOLE_LINES = ['Best prices below ground. Only prices below ground.', 'No refunds. No daylight either.', 'You break it, you mined it.', 'I dug here from the other side. Lovely, isn\'t it?', 'Lamp oil, dynamite, gossip. Gossip is free.', 'You look like a digger with gold to lose.'];
export const SIGNS = ['MIND YOUR HEAD', 'NO SINGING NEAR THE STALACTITES', '312 DAYS SINCE THE LAST CAVE-IN. (3 CROSSED OUT)', 'BEWARE OF THE BATS. THE BATS ARE NOT AWARE OF YOU. YET.', 'LOST: ONE BOOT. REWARD: OTHER BOOT', 'THE FOREMAN IS WATCHING. THE FOREMAN IS A SKELETON', 'DO NOT LICK THE CRYSTALS', 'TNT IS NOT A SNACK', 'WISHES GRANTED AT THE SHRINE. EXACT CHANGE ONLY', 'IF THE CRYSTALS SING, SING BACK'];

// ------------------------------------------------------------------ contracts: three jobs a level
// [key, text with # for the number, gold per unit scale, colour]
export const JOBS = {
  smash: { t: 'Smash # crates, barrels or urns', g: 500 }, lamps: { t: 'Light # old lanterns', g: 700 }, critter: { t: 'Catch # cave critters', g: 700 },
  zip: { t: 'Ride a zip line', g: 500 }, cups: { t: 'Pick the right cup at Pete\'s booth', g: 900 },
  gold: { t: 'Gather # gold in this level', g: 600 }, geode: { t: 'Crack # geodes', g: 700 }, chime: { t: 'Solve the singing crystals', g: 1200 },
  rat: { t: 'Rob the pack rat', g: 1000 }, streak: { t: 'Reach a gold streak of #', g: 800 }, explore: { t: 'Light up #% of the level', g: 900 },
  finds: { t: 'Make # discoveries', g: 900 }, kills: { t: 'See off # creatures', g: 700 }, cart: { t: 'Send the ore cart rolling', g: 600 },
  shrine: { t: 'Leave an offering at the shrine', g: 700 }, fish: { t: 'Land a fish', g: 900 }, secret: { t: 'Open a sealed vault', g: 1000 },
  rescue: { t: 'Lead the lost miner to the lift', g: 1200 }, bell: { t: 'Win the foreman\'s gold run', g: 1000 },
  unhurt: { t: 'Finish without losing a heart', g: 1200, end: true }, quick: { t: 'Reach the lift within #', g: 900, end: true }, chute: { t: 'Empty the ore chute', g: 500 }, veins: { t: 'Dig out # gold veins', g: 700 },
};

// ------------------------------------------------------------------ level events, announced on the way down
export const EVENTS = {
  goldrush: { name: 'GOLD RUSH', text: 'The seams run rich today: gold is worth half as much again.' },
  bloom: { name: 'CRITTER BLOOM', text: 'Something has woken the small creatures. They are everywhere.' },
  tremor: { name: 'TREMORS', text: 'The mountain grumbles, and shakes gold out of its ceiling.' },
  market: { name: 'MARKET DAY', text: 'The mole trader is in, and everything is half price.' },
  rats: { name: 'RAT KING\'S HOLIDAY', text: 'Two pack rats are loose, with very full sacks.' },
  lanterns: { name: 'LANTERN FESTIVAL', text: 'Old lanterns line the tunnels. Light them all for a prize.' },
};
// ------------------------------------------------------------------ the Daily Dig: two twists a day
export const MODS = {
  richveins: { name: 'RICH VEINS', text: 'All gold is worth double', good: true }, swarm: { name: 'MENAGERIE', text: 'Three times the critters', good: true },
  powder: { name: 'POWDER DAY', text: 'Six sticks of dynamite and more in every crate', good: true }, tonic: { name: 'TONIC WATER', text: 'Power-ups last twice as long', good: true },
  moon: { name: 'MOON DUST', text: 'You weigh next to nothing: jump twice as high, fall like a feather', good: true },
  glass: { name: 'GLASS MINER', text: 'One heart. No more, no fewer' }, thirsty: { name: 'THIRSTY LAMP', text: 'Your lamp burns twice as fast' },
  batty: { name: 'BATTY', text: 'Twice as many bats' }, haunted: { name: 'HAUNTED', text: 'Pale shades never stop coming' }, cracked: { name: 'LOOSE ROOF', text: 'Twice as many stalactites' },
};
export const MOD_GOOD = Object.keys(MODS).filter((k) => MODS[k].good), MOD_BAD = Object.keys(MODS).filter((k) => !MODS[k].good);

export const COMBO_T = 2.6;       // seconds between pickups before a gold streak breaks
export const comboMul = (n) => 1 + Math.min(20, Math.max(0, n - 2)) * 0.05;   // x1 to x2

// ------------------------------------------------------------------ lost miners: one on every level, each with a trade that
// helps you while they follow. Lead them to the lift and they move into your camp on the surface.
// [name, trade, what they say when you find them, what they say at the lift, clothes, helmet, beard (0 = none)]
export const FOLK = [
  ['OLD TOBIAS', 'lamp', 'I counted eleven hundred steps in the dark. Then I lost count.', 'I can smell rain! Real rain!', 0x9a8a6a, 0xd8a030, 0xd8d4c8],
  ['PEARL WHITLOCK', 'powder', 'Do not mind the ticking. That is only my watch. I think.', 'Supper is on me. Stand back while I light it.', 0xb06a5a, 0xb8322a, 0],
  ['BIG ANSELM', 'brawn', 'Beetles took my lunch. I would like a word with them.', 'You are all right, you are.', 0x7a8a9a, 0x5a6a7a, 0x6a3a1a],
  ['DOC HARLAN', 'medic', 'Sit still. No, wait, I am the one who is lost.', 'Take two biscuits and call me in the morning.', 0xe0dccc, 0xf0ece0, 0x8a8478],
  ['JUNIPER ASH', 'fiddle', 'I kept playing. Something out there kept humming along.', 'Listen! That is wind. I had forgotten the tune.', 0x6a9a6a, 0x3a7a5a, 0],
  ['SILAS CROOK', 'assay', 'That is pyrite. That is pyrite. That, my friend, is not.', 'Sixty percent pure. The sky, I mean.', 0x8a7a9a, 0xa08030, 0x3a3028],
  ['MARGIT STONE', 'scout', 'I mapped all of it, except the way out.', 'North. That way is north. Oh, that is lovely.', 0xa08a5a, 0x6a8a4a, 0],
  ['THE BARON', 'assay', 'I own this mountain. On paper. The paper is wet.', 'I shall mention you in the will.', 0x5a3a5a, 0x2a2a34, 0xa89a88],
  ['TINY MCBRIDE', 'brawn', 'I am not stuck. The tunnel is stuck to me.', 'Fresh air! Get it while it lasts!', 0xa85a3a, 0xe07a2a, 0xb0502a],
  ['SISTER AGNES', 'medic', 'I said a prayer and you came. Later than I asked.', 'Bless you. Now wash your hands.', 0x4a4a5a, 0xd0d0d8, 0],
  ['HOB LANTERN', 'lamp', 'It was my job to keep the lights on. Sorry about that.', 'Look at that. Somebody lit the whole sky.', 0xc89a4a, 0xf0c040, 0x5a4a3a],
  ['COLD-WATER KIT', 'scout', 'I followed the water. The water had no plan either.', 'Dry socks. Tell me there are dry socks.', 0x4a7a9a, 0x3a8ab0, 0],
  ['MAGNUS ROOK', 'powder', 'Good news: I found the powder. Bad news: I found the fire.', 'My eyebrows will grow back. They always do.', 0x6a4a3a, 0x8a2a1a, 0x1a1614],
  ['WREN HOLLOWAY', 'fiddle', 'The rock sings down here, a half step flat.', 'Goodness, I am LOUD up here.', 0xb87a9a, 0x7a4a8a, 0],
  ['THE FIRST FOREMAN', 'brawn', 'Is it Tuesday? I have been on shift since a Tuesday.', 'I am clocking off.', 0x8a8a7a, 0xf0f0f0, 0xf0ece4],
];
export const TRADES = {
  lamp: { name: 'LAMP KEEPER', icon: '✹', col: '#ffc86a', desc: 'Your lamp burns at half the rate' },
  powder: { name: 'POWDER MONKEY', icon: '✷', col: '#ff9a4a', desc: 'Hands you a stick of dynamite now and then' },
  brawn: { name: 'BRUISER', icon: '✊', col: '#ff8a7a', desc: 'Knocks out beetles and bats that come close' },
  medic: { name: 'MINE DOCTOR', icon: '✚', col: '#9dff8a', desc: 'Patches up a heart every so often' },
  fiddle: { name: 'FIDDLER', icon: '♫', col: '#8ad8ff', desc: 'Shades keep away and critters stop to listen' },
  assay: { name: 'ASSAYER', icon: '◎', col: '#ffe08a', desc: 'Gold and gems are worth a quarter more' },
  scout: { name: 'MAPMAKER', icon: '⌖', col: '#c8a2ff', desc: 'Draws the whole level on your map' },
};

// ------------------------------------------------------------------ the camp on the surface: six buildings, three stages each
export const BUILDINGS = [
  { key: 'smithy', name: 'SMITHY', col: '#ff9a5a', stages: ['An anvil under a lean-to', 'A stone forge with a proper chimney', 'Two forges and a water wheel hammer'], fx: (n) => `Gear in the store costs ${n * 6}% less` },
  { key: 'powder', name: 'POWDER SHED', col: '#ff6a5a', stages: ['Three kegs and a tarpaulin', 'A brick shed, well away from the fire', 'A magazine with an iron door'], fx: (n) => `Set out with ${n} more stick${n > 1 ? 's' : ''} of dynamite` },
  { key: 'lamps', name: 'LAMP HOUSE', col: '#ffd27a', stages: ['A bench of lanterns', 'A glazed house full of light', 'A lighthouse for the whole valley'], fx: (n) => `One more flare for each stage, and your lamp burns ${n * 5}% slower` },
  { key: 'cook', name: 'COOKHOUSE', col: '#9dff8a', stages: ['A pot on a hook', 'A cabin that smells of onions', 'A dining hall with two chimneys'], fx: (n) => `Power-ups last ${n * 20}% longer` },
  { key: 'assay', name: 'ASSAY OFFICE', col: '#8ae0ff', stages: ['A set of scales on a crate', 'An office with a safe', 'A bank, more or less'], fx: (n) => `Critters, fish and minerals pay ${n * 15}% more` },
  { key: 'doctor', name: 'INFIRMARY', col: '#ff9ac0', stages: ['A tent with two cots', 'A cabin with clean sheets', 'A small hospital with a garden'], fx: (n) => (n >= 3 ? 'Two hearts mend on every ride down, and you start with an extra life' : `${n === 1 ? 'A heart mends' : 'Two hearts mend'} on every ride down`) },
];
export const BUILD_COST = [800, 2400, 5600];

// ------------------------------------------------------------------ 2.2: the mine dog. [name, back, belly, ears, collar]
export const DOGS = [['NUGGET', 0xb8742e, 0xe8c890, 0x7a4420, 0xc0302a], ['COAL', 0x26221f, 0xa8642c, 0x181513, 0xe0a030], ['SNOWBALL', 0x9c9a98, 0xb8b4ae, 0x5e5a58, 0x2f6fc0], ['DOMINO', 0xa29c92, 0xaaa49a, 0x1c1a19, 0x2f9a4a]];

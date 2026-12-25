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
  gold: { t: 'Gather #  gold in this level', g: 600 }, geode: { t: 'Crack # geodes', g: 700 }, chime: { t: 'Solve the singing crystals', g: 1200 },
  rat: { t: 'Rob the pack rat', g: 1000 }, streak: { t: 'Reach a gold streak of #', g: 800 }, explore: { t: 'Light up #% of the level', g: 900 },
  finds: { t: 'Make # discoveries', g: 900 }, kills: { t: 'See off # creatures', g: 700 }, cart: { t: 'Send the ore cart rolling', g: 600 },
  shrine: { t: 'Leave an offering at the shrine', g: 700 }, fish: { t: 'Land a fish', g: 900 }, secret: { t: 'Open a sealed vault', g: 1000 },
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
  glass: { name: 'GLASS MINER', text: 'One heart. No more, no fewer' }, thirsty: { name: 'THIRSTY LAMP', text: 'Your lamp burns twice as fast' },
  batty: { name: 'BATTY', text: 'Twice as many bats' }, haunted: { name: 'HAUNTED', text: 'Pale shades never stop coming' }, cracked: { name: 'LOOSE ROOF', text: 'Twice as many stalactites' },
};
export const MOD_GOOD = Object.keys(MODS).filter((k) => MODS[k].good), MOD_BAD = Object.keys(MODS).filter((k) => !MODS[k].good);

export const COMBO_T = 2.6;       // seconds between pickups before a gold streak breaks
export const comboMul = (n) => 1 + Math.min(20, Math.max(0, n - 2)) * 0.05;   // x1 to x2

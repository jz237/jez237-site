// Second verses: the ten hollows of the way down once more, on another evening: other troubles, another weather and other company.
// verse(spec) gives back a changed copy and never touches the spec. main.js calls it for G.start('campaign', { index, verse: true }). director.js keeps the result in save.progress.verses[id], never in best[id], pays the 40 shards and sends the event 'verse-kept' {id} the first time.
// sites: the troubles of chimes a, b, c | twist: the weather, never one that needs a hollow built for it (gears, tide, rails) | cast: who comes besides those that live there (director.js adds them to the cast of the first verse, their share next to about 1 to 2.4 for the others)
// opening: who stands in the first room, so that a guest is met before the first chime | line: the words under the title | voices: what a chime gives when it sings, by order of singing (I to IV give the second natures of 1.4)
import { evening } from './evenings.js';
export const VERSES = {
  geode: { twist: 'year', sites: ['align', 'maypole', 'sleeper'], cast: [['skein', 1.7], ['swell', 1.5]], opening: ['skein', ['mote', 4]], line: 'Four seasons went in here, and none of them came out.', voices: [null, null, 'temper:drawstring'] },
  nave: { twist: 'dark', sites: ['shunt', 'sleeper', 'echo'], cast: [['gleaner', 1.2], ['harker', 1.4]], opening: ['harker', ['mote', 4]], line: 'The candles are out. Whatever is left down here goes by ear.', voices: [null, null, 'temper:parasol'] },
  kiln: { twist: 'year', sites: ['maypole', 'twin', 'shunt'], cast: [['swell', 1.8], ['skein', 1.5]], opening: ['swell', ['mote', 5]], line: 'The year has found the kiln. The fire under it has not noticed.', voices: [null, null, 'temper:couplet'] },
  rime: { twist: 'storm', sites: ['thief', 'shunt', 'maypole'], cast: [['harker', 1.2], ['fulgur', 1.4]], opening: ['harker', ['mote', 4]], line: 'The cold has found a louder voice, and it comes down in forks.', voices: [null, null, 'temper:kinsong'] },
  heart: { twist: 'stars', sites: ['sleeper', 'snarl', 'align'], cast: [['pendle', 1.6], ['harker', 1.1]], opening: ['pendle', ['mote', 4]], line: 'Small moons have come in to see where the light went.' },
  orrery: { twist: 'year', sites: ['constellation', 'maypole', 'shunt'], cast: [['skein', 1.6], ['gleaner', 1.2]], opening: ['skein', ['mote', 4]], line: 'The wheels count the year now, and they count it quickly.' },
  garden: { twist: 'storm', sites: ['constellation', 'shunt', 'siege'], cast: [['fulgur', 1.3], ['swell', 1.7]], opening: ['swell', ['mote', 5]], line: 'Rain on the glass leaves. The next light will not be yours.' },
  shatter: { twist: 'stars', sites: ['sleeper', 'ember', 'maypole'], cast: [['pendle', 1.6], ['skein', 1.4]], opening: ['pendle', ['mote', 4]], line: 'The sand has let go of the ground, and goes round and round.' },
  stair: { twist: 'year', sites: ['align', 'thief', 'pilgrim'], cast: [['watcher', 1.4], ['swell', 1.5]], opening: ['swell', ['mote', 4]], line: 'Every landing keeps a month of its own.' },
  firstbell: { twist: 'dark', sites: ['sleeper', 'shunt', 'siege'], cast: [['harker', 1.3], ['watcher', 1.4]], opening: ['harker', ['mote', 4]], line: 'No lamp was ever brought this far twice. Bring yours.', home: 'ride' }
};
export function verse(spec) {
  const { cast: plus, ...v } = VERSES[spec.id] || {};
  return { ...spec, solids: spec.solids /* VIII and X keep theirs where a copy does not see it: without this the great wave was missing */, ...evening(spec), ...v, siteOpts: v.siteOpts || null, sub: spec.sub + ', second verse', cast: spec.cast, plus, opening: v.opening || [], captain: 'bellwether', verse: true, rank: 6, gifts: spec.gifts?.map(() => 'well-core'), voices: v.voices || [null, null, null], home: v.home ?? spec.home };
}

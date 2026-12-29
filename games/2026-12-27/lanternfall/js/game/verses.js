// Second verses: the ten hollows of the way down once more, with other troubles, another twist and other company.
// verse(spec) gives back a changed copy and never touches the spec. STUB: only the marks everybody else goes by (verse: true, rank 6, no gifts, its sub line, a captain) and a ride home for the tenth; twist, sites and cast additions are still the first verse's.
// main.js calls it for G.start('campaign', { index, verse: true }). director.js keeps the result in save.progress.verses[id], never in best[id], pays the 40 shards and sends the event 'verse-kept' {id} the first time.
export const VERSES = {};
export function verse(spec) {
  const v = VERSES[spec.id] || {}, plus = v.cast; /* director.js adds these to the cast of the first verse, which for I to V stands there and not in the spec */
  return { ...spec, ...v, siteOpts: v.siteOpts || (v.sites ? null : spec.siteOpts), sub: spec.sub + ', second verse', cast: spec.cast, plus, opening: v.opening || [], captain: 'bellwether', verse: true, rank: 6, gifts: spec.gifts?.map(() => 'well-core'), voices: [null, null, null], home: spec.id === 'firstbell' ? 'ride' : v.home ?? spec.home };
}

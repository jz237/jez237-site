// The time of year in each room. For now every room stays in the season it wakes in; the twist `year` (twists/year.js) takes this over: it replaces `of` and `turn` while it runs and puts them back in its reset.
// k: where the room is (0 winter, 1 spring, 2 summer, 3 autumn), from: the season it is coming out of, t: 0..1 how far the change has gone (1 = settled)
export const SEASONS = ['winter', 'spring', 'summer', 'autumn'];
export function createSeason(G) {
  const S = { live: false }, rows = [], ears = new Set(), REST = Object.freeze({ k: 0, from: 0, t: 1 });
  // A room's own season: its dress says so (rooms.<id>.season, a name or a number). Without one a hollow has no seasons worth showing and this is null
  const home = z => { const v = z?.season ?? G.level?.spec?.rooms?.[z?.id]?.season, k = typeof v === 'string' ? SEASONS.indexOf(v) : v; return k >= 0 ? k : null; };
  const zoneOf = z => typeof z === 'number' ? G.level?.zones?.[z] : typeof z === 'string' ? G.level?.zones?.find(q => q.id === z) || { id: z } : z;
  // of(zone, its number or its id): the same object every time for one room, so a landmark may keep it
  const of = z => { z = zoneOf(z); if (!z) return REST; let q = rows.find(r => r.id === z.id); if (!q) { const k = home(z) ?? 0; rows.push(q = { id: z.id, k, from: k, t: 1 }); } return q; };
  S.of = of; S.home = z => home(zoneOf(z));
  // on(f): f(room id, {k, from, t}) when a room begins to turn, and once more when it has settled. Returns the way to stop listening
  S.on = f => { ears.add(f); return () => ears.delete(f); };
  S.tell = (id, q) => { for (const f of [...ears]) f(id, q); };
  // turn(zone, to?): the next season, or a certain one. True if the room took it. Without the twist nothing turns
  S.turn = () => false;
  const still = S.turn; S.reset = () => { rows.length = 0; ears.clear(); S.of = of; S.turn = still; S.live = false; };
  return S;
}

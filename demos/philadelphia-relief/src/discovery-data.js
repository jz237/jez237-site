import { CAMERA } from './schema.js?v=philly-2027010101';

export function miles(a, b) {
  const rad = Math.PI / 180;
  const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2
    + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lon - a.lon) * rad / 2) ** 2;
  return 7918 * Math.asin(Math.sqrt(h));
}

export function nearest(origin, list, count = 3) {
  return list.map(row => ({ row, distance: miles(origin, row) }))
    .filter(p => Number.isFinite(p.distance)).sort((a, b) => a.distance - b.distance).slice(0, count);
}

export const distanceLabel = n => n < .1 ? 'under 0.1 mi' : n.toFixed(1) + ' mi';

export function filterOutages(list, origin, range, minimum) {
  return list.filter(r => (!range || miles(origin, r) <= range)
    && (!minimum || (Number.isInteger(r.customers) && r.customers >= minimum)))
    .sort((a, b) => (b.customers ?? -1) - (a.customers ?? -1) || miles(origin, a) - miles(origin, b));
}

export function streetQuery(p) {
  const x = Math.round(p.lon * 100), y = Math.round(p.lat * 100);
  return 'street-work?x=' + x + '&y=' + y;
}

export const MAX_STOPS = 10;
export const cleanTitle = s => typeof s === 'string'
  ? [...s.replace(/[\u0000-\u001f\u007f]/g, ' ').trim()].slice(0, 72).join('') : '';

export function captureStop(p, title) {
  return [cleanTitle(title), +p.lon.toFixed(5), +p.lat.toFixed(5), Math.round(p.dist),
    +p.bearing.toFixed(1), +p.pitch.toFixed(1)];
}

export function readStops(text) {
  if (!text || text.length > 4096) return null;
  try {
    const rows = JSON.parse(text);
    const keys = ['camLon', 'camLat', 'camDist', 'camBearing', 'camPitch'];
    if (!Array.isArray(rows) || rows.length > MAX_STOPS || !rows.every(row =>
      Array.isArray(row) && row.length === 6 && cleanTitle(row[0]) && keys.every((key, i) => {
        const n = row[i + 1], spec = CAMERA[key];
        return Number.isFinite(n) && n >= spec.min && n <= spec.max;
      }))) return null;
    return rows.map(([name, ...coords]) => [cleanTitle(name), ...coords]);
  } catch { return null; }
}

export function tourLink(base, rows) {
  const url = new URL(base);
  url.search = '';
  url.hash = new URLSearchParams({ itinerary: JSON.stringify(rows) }).toString();
  return url.href;
}

export function customTour(rows) {
  return { id: 'personal', name: 'My Philadelphia tour', shots: rows.map((row, index) => {
    const [title, camLon, camLat, camDist, camBearing, camPitch] = row;
    // Pull back between distant close-ups so the trip has geographic context
    // and the renderer need not stream every intervening block.
    const next = rows[(index + 1) % rows.length];
    const separation = miles({ lon: camLon, lat: camLat }, { lon: next[1], lat: next[2] });
    const summit = Math.min(90000, separation * 1800);
    return { preset: 'diorama', hold: 6, travel: 5,
      pullback: summit > Math.max(camDist, next[3]) * 1.5 ? summit : 0,
      override: { camLon, camLat, camDist, camBearing, camPitch },
      caption: { title, text: 'Stop ' + (index + 1) + ' of ' + rows.length } };
  }) };
}

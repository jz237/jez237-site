import { cached, clean, inside, json, upstream } from './_data.js';

const endpoint = 'https://services.arcgis.com/fLeGjb7u4uXqeF9q/arcgis/rest/services/LaneClosure_Master/FeatureServer/0/query';
const route = '/demos/philadelphia-relief/street-work';
const limit = 300;

// Small fixed cells keep cache keys bounded. The provider supplies permitted
// street segments, so display a point halfway along each segment.
export function permitQuery(x, y, day) {
  if (!Number.isInteger(x) || x < -7529 || x > -7494 ||
      !Number.isInteger(y) || y < 3985 || y > 4015) return null;
  const box = [x / 100 - .015, y / 100 - .01, x / 100 + .015, y / 100 + .01]
    .map(n => n.toFixed(4)).join(',');
  const date = "DATE '" + day + "'";
  return endpoint + '?' + new URLSearchParams({
    where: "status='Current' AND occupancytype IN ('Full Closure','Partial Closure')" +
      ' AND effectivedate <= ' + date + ' AND expirationdate >= ' + date,
    geometry: box, geometryType: 'esriGeometryEnvelope', inSR: '4326', outSR: '4326',
    spatialRel: 'esriSpatialRelIntersects', geometryPrecision: '5', f: 'json',
    outFields: 'objectid,address,occupancytype,permittype,permitnumber,purpose,effectivedate,expirationdate',
    orderByFields: 'effectivedate DESC,objectid ASC', resultRecordCount: String(limit),
  });
}

export function permitPoint(feature, day) {
  const a = feature?.attributes, line = feature?.geometry?.paths?.[0];
  const iso = value => Number.isFinite(value) && value > 0 && value < 8640000000000000
    ? new Date(value).toISOString().slice(0, 10) : value;
  const start = iso(a?.effectivedate), end = iso(a?.expirationdate);
  if (!Number.isInteger(a?.objectid) || !clean(a.address) || !Array.isArray(line) || !line.length ||
      ![start, end].every(d => /^\d{4}-\d\d-\d\d$/.test(d)) ||
      start > day || end < day || !line.every(p => Array.isArray(p) && inside(...p))) {
    return null;
  }
  const length = (p, q) => Math.hypot((q[0] - p[0]) * .766, q[1] - p[1]);
  let half = line.reduce((sum, p, i) => i ? sum + length(p, line[i - 1]) : sum, 0) / 2;
  let [lon, lat] = line[0];
  for (const next of line.slice(1)) {
    const d = length(next, [lon, lat]);
    if (half <= d) {
      const fraction = d ? half / d : 0;
      lon += (next[0] - lon) * fraction; lat += (next[1] - lat) * fraction; break;
    }
    half -= d; [lon, lat] = next;
  }
  return { id: String(a.objectid), lon, lat, name: clean(a.address), restriction: clean(a.occupancytype),
    work: clean(a.permittype), purpose: clean(a.purpose), permit: clean(a.permitnumber),
    start, end };
}

export async function onRequest(context) {
  const params = new URL(context.request.url).searchParams;
  const x = Number(params.get('x')), y = Number(params.get('y'));
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/New_York' }).format(new Date());
  const query = permitQuery(x, y, day);
  if (!query) return json({ error: 'Invalid street work area' }, 0, 400);
  return cached(context, route + '?x=' + x + '&y=' + y + '&day=' + day, async () => {
    const doc = await upstream(query, 1572864);
    if (!Array.isArray(doc?.features) || doc.features.length > limit) throw Error('Invalid permit data');
    const rows = doc.features.map(f => permitPoint(f, day)).filter(Boolean);
    if (doc.features.length && !rows.length) throw Error('Invalid permit features');
    return json({ rows, day, checkedAt: Date.now(), limited: !!doc.exceededTransferLimit ||
      rows.length < doc.features.length || rows.length === limit }, 600);
  });
}

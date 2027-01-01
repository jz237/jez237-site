import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {captureStop, customTour, filterOutages, miles, nearest, readStops, streetQuery,
  tourLink} from '../src/discovery-data.js';
import {tourFrame} from '../src/tours.js';
import {onRequest, permitPoint, permitQuery} from '../../../functions/demos/philadelphia-relief/street-work.js';

const center = { lon:-75.1636, lat:39.9526, dist:920, pitch:62, bearing:32 };
const remote = { ...center, lon:-74.88273, lat:40.13682 };
test('distance order, selected outage area and masked counts', () => {
  assert.equal(miles(center,center), 0);
  assert.ok(miles(center,remote)>18 && miles(center,remote)<22);
  const list=[{...remote,customers:300},{...center,customers:null},{...center,lat:39.96,customers:10}];
  assert.deepEqual(nearest(center,list,2).map(r=>r.row),[list[1],list[2]]);
  assert.deepEqual(filterOutages(list,center,0,0),[list[0],list[2],list[1]]);
  assert.deepEqual(filterOutages(list,center,2,5),[list[2]]);
  assert.deepEqual(filterOutages(list,center,2,50),[]);
  assert.equal(list[1].customers,null);
});
test('shared tours round-trip safely and use the regular timeline with a regional pullback', () => {
  const stops=[captureStop(center,'City Hall & 1st + #2'),captureStop(remote,'The Hidden Reef')];
  const url=new URL(tourLink('https://example.org/demos/philadelphia-relief/?old=1#foo',stops));
  assert.equal(url.search,'');
  const rows=readStops(new URLSearchParams(url.hash.slice(1)).get('itinerary'));
  assert.deepEqual(rows,stops);
  const tour=customTour(rows);
  assert.equal(tourFrame(tour,0).patch.camLon,center.lon);
  assert.ok(tourFrame(tour,8.5).patch.camDist>20000);
  assert.equal(tourFrame(tour,11).caption.title,stops[1][0]);
  assert.equal(tourFrame(tour,11).patch.camDist,remote.dist);
  assert.equal(tourFrame(tour,22).index,0);
  for(const invalid of [null,{},[{}],[[null,1,2,3,4,5]],[['Outside',-99,40,200,44,15]],
    [['Bad',-75,40,'200',0,45]], Array(11).fill(stops[0])]) {
    assert.equal(readStops(JSON.stringify(invalid)),null);
  }
  assert.equal(readStops('invalid'),null);
});
test('street permits use a bounded city query, fixed fields and current dates', async () => {
  assert.equal(streetQuery(center),'street-work?x=-7516&y=3995');
  const day='2026-12-31';
  const params=new URL(permitQuery(-7516,3995,day)).searchParams;
  assert.match(params.get('where'),/Full Closure.*Partial Closure/);
  assert.match(params.get('where'),/expirationdate >= DATE '2026-12-31'/);
  assert.equal(params.get('resultRecordCount'),'300');
  assert.equal(permitQuery(-7516.1,3995,day),null);
  assert.equal(permitQuery(-9000,3995,day),null);
  const invalid=await onRequest({request:new Request('https://example.org/street-work?x=0')});
  assert.equal(invalid.status,400);
  const feature={attributes:{objectid:123,address:'Broad St',occupancytype:'Full Closure',
    effectivedate:Date.parse('2026-12-01'),expirationdate:day},
    geometry:{paths:[[[-75.1,39.9],[-75.1,39.91],[-75.1,39.98]]]}};
  const p=permitPoint(feature,day);
  assert.equal(p.start,'2026-12-01');
  assert.equal(p.end,day);
  assert.ok(Math.abs(p.lat-39.94)<1e-5);
  assert.equal(permitPoint(feature,'2027-01-01'),null);
  feature.geometry.paths[0][1]=[-100,42];
  assert.equal(permitPoint(feature,day),null);
});
test('historic pins have unique archive IDs, a local photograph and a city location', async () => {
  const root=new URL('../data/street-photos/',import.meta.url);
  const rows=JSON.parse(await readFile(new URL('index.json',root),'utf8'));
  assert.ok(rows.length>=21);
  assert.equal(new Set(rows.map(p=>p.id)).size,rows.length);
  for(const p of rows){
    assert.match(p.id,/^\d+$/);
    assert.ok(p.name && p.date && miles(p,center)<10);
    const jpg=await readFile(new URL(p.id+'.jpg',root));
    assert.equal(jpg.readUInt16BE(0),0xffd8);
    assert.ok(jpg.length>10000);
  }
});

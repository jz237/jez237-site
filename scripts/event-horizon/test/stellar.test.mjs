import {test} from 'node:test'
import assert from 'node:assert/strict'
import {toDir} from '../src/kerr.js'
import {measureRay} from '../src/probe.js'
import {tidalRadius} from '../src/tidal.js'
import {tissue} from '../src/matter.js'
import {encounter} from '../src/encounter.js'
const t=tissue()
test('giant diameter, mass shell and two distinct self-crossings',()=>{
  assert.ok(tidalRadius>26.62&&tidalRadius<26.65)
  assert.ok(t.error<1e-7)
  assert.ok(t.atlas.every(Number.isFinite))
  const inner=t.events.filter(e=>e.r<8),outer=t.events.filter(e=>e.r>30)
  assert.equal(inner.length,10)
  assert.ok(outer.length>145)
  assert.ok(inner.every(e=>e.beta>.61&&e.beta<.67))
  assert.ok(outer.every(e=>e.beta>.015&&e.beta<.062))
  assert.ok(Math.min(...inner.map(e=>e.t))>Math.max(...outer.map(e=>e.t)))
  assert.ok(t.events.every(e=>Math.abs(e.i-e.j)>4))
})
test('direct guide, retarded equatorial photon and stellar probe agree',()=>{
  for(const sec of [0,8,14,21,26,30,34]){
    const {F,camera,g,r,em}=encounter(sec)
    const hit=measureRay({F,tidal:t,disk:false,lamps:[]},toDir(camera.yaw,camera.pitch),1e-4)
    assert.ok(['GIANT','STREAM'].includes(hit.type))
    assert.ok(Math.abs(hit.g-g)<.00006)
    assert.ok(Math.abs(hit.r-r)<.0001)
    assert.ok(Math.abs(F.t-hit.time-em)<.0001)
  }
  const {F,camera}=encounter(82)
  const hit=measureRay({F,tidal:t,disk:false,lamps:[]},toDir(camera.yaw,camera.pitch),1e-4)
  assert.equal(hit.type,'STREAM')
  assert.ok(hit.r>30&&hit.r<31)
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const bytes=readFileSync(new URL('../assets/spectra.f32',import.meta.url))
const table=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4)
const xyz=(row,i)=>[...table.slice((row*2048+i)*4,(row*2048+i)*4+3)]
test('CIE lookup includes three finite nonnegative spectral rows',()=>{
  assert.equal(table.length,2048*3*4)
  assert.ok(table.every(v=>Number.isFinite(v)&&v>=0))
  const scale=Math.log(6000/400)/Math.log(12500)
  assert.ok(Math.abs(xyz(0,Math.round(2047*scale))[1]-1)<.012)
  assert.equal(xyz(1,555-360)[1],1)
})
test('the moving Balmer edge crosses the visible band in the gas rest frame',()=>{
  const uv=g=>xyz(2,Math.round(g*2000)-1)
  assert.ok(uv(.35)[1]>.1)
  assert.ok(uv(.6)[1]>uv(.35)[1])
  assert.ok(uv(.84)[2]>uv(.84)[0])
  assert.ok(uv(.95)[1]<uv(.7)[1]*.001)
  assert.deepEqual(uv(1.02),[0,0,0])
})

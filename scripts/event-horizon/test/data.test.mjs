import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {packData} from '../tools/pack-data.mjs'
import {unpack,tables,loadData} from '../src/data.js'
import {bank} from '../src/music.js'

const dir=fileURLToPath(new URL('../assets/',import.meta.url))
const packed=packData(dir)
const original=file=>readFileSync(resolve(dir,file))
const compare=files=>{
  for(const {file} of tables)assert.ok(original(file).equals(Buffer.from(files[file])),file)
  assert.equal(bank(files['instrument.pcm']).length,47*24000)
}

test('compressed download retains every bit of all five original files',()=>{
  const raw=Uint8Array.from(gunzipSync(packed))
  compare(unpack(raw.buffer))
  assert.throws(()=>unpack(raw.buffer.slice(0,-1)),/Incomplete/)
  assert.throws(()=>unpack(new Uint8Array(raw.length+8).buffer),/Incomplete/)
})

test('a single streamed request is sufficient for the player',async t=>{
  const request=t.mock.method(globalThis,'fetch',async path=>{
    assert.equal(path,'./flight.bin?v=abc')
    return new Response(packed)
  })
  compare(await loadData('abc'))
  assert.equal(request.mock.calls.length,1)
})

test('separate files still load if the compressed download fails',async t=>{
  const request=t.mock.method(globalThis,'fetch',async path=>{
    if(path.startsWith('./flight.bin'))return new Response(packed.subarray(0,90))
    return new Response(original(path.split('?')[0]))
  })
  compare(await loadData('abc'))
  assert.equal(request.mock.calls.length,6)
})

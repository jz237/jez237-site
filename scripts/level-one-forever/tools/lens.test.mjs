import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Lens} from '../source/lens.js'
import {Journey} from '../source/world.js'

for(const [w,h] of [[390,844],[844,390],[1920,1080],[3440,1440]]){
  test('Reach the boots and return at maximum magnification, '+w+' by '+h,()=>{
    const s=new Journey(),lens=new Lens()
    s.start()
    s.era=4
    lens.fixed=true
    lens.zoom=Math.max(15.9,14.7*h/w)
    lens.frame(s,w/h,1/60,true)
    const top={x:lens.x,y:lens.y}
    lens.panBy(0,-.942/lens.height,false)
    lens.frame(s,w/h,1/60,true)
    assert.ok(Math.abs(lens.y-top.y+.942)<.001)
    assert.ok(Math.abs(lens.x-s.hero.x)<.21)
    assert.ok(lens.settled)
    lens.panBy(0,.942/lens.height,false)
    for(let i=0;i<180;i++)lens.frame(s,w/h,1/60)
    assert.ok(lens.settled)
    assert.ok(Math.abs(lens.x-top.x)<.0001&&Math.abs(lens.y-top.y)<.0001)
  })
}
test('A small correction after zooming stays a small correction',()=>{
  const v=new Lens()
  v.width=16;v.height=9
  v.panBy(.3,.41,true)
  v.width=.8;v.height=.54
  const {peekX,peekY}=v
  v.panBy(-.011,-.01,true)
  assert.ok(peekX-v.peekX>0&&peekX-v.peekX<.01)
  assert.ok(peekY-v.peekY>0&&peekY-v.peekY<.01)
  v.reset()
  assert.deepEqual([v.peekX,v.peekY,v.zoom],[0,0,1])
})
test('A second exposure at the same magnification has identical framing',()=>{
  const s=new Journey(),v=new Lens()
  s.start()
  s.era=4
  // Open the lens in the middle of a change to the look-ahead.
  v.lead=-2.1
  v.base=1.6
  v.fixed=true
  const expose=z=>{
    v.zoom=z
    for(let i=0;i<270;i++){
      v.frame(s,16/9,1/60)
      if(v.settled)return [v.x,v.y,v.z,v.azimuth,v.elevation,v.width,v.height]
    }
    assert.fail('Lens did not settle')
  }
  const first=expose(15.9)
  assert.notDeepEqual(expose(15.9/1.31),first)
  assert.deepEqual(expose(15.9),first)
})

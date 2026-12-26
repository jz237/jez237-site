import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Lens,macroLimit} from '../source/lens.js'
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

for(const aspect of [16/9,32/9,1.01,.88,390/844,.3]){
  test('Zoom continually narrows the field to the selected detail at aspect '+aspect,()=>{
    const s=new Journey(),v=new Lens()
    s.start()
    s.era=4
    v.fixed=true
    for(const phase of ['out','return','end']){
      s.phase=phase;s.t=16
      v.pin={height:.447,width:.831,x:.23,y:.3,z:-.28,az:-1,el:.2}
      const limit=macroLimit(v.pin,aspect)
      let previous=Infinity
      for(let i=0;i<=256;i++){
        v.zoom=limit**(i/256)
        v.frame(s,aspect,1/60,true)
        assert.ok(v.height<previous,phase+' zoom '+v.zoom.toFixed(2)+' reversed direction')
        previous=v.height
      }
      assert.ok(Math.abs(v.height-Math.max(.447,.831/aspect))<1e-6)
      assert.ok(Math.abs(v.x-.23)+Math.abs(v.y-.3)+Math.abs(v.z+.28)<1e-6)
      assert.ok(v.settled)
    }
  })
}
test('Pan across the visor follows the plane of the glass when looking sideways',()=>{
  const s=new Journey(),v=new Lens()
  s.start()
  s.era=4
  v.fixed=true
  v.pin={height:.1,width:.2,x:.23,y:.3,z:-.28,az:Math.PI/2,el:0}
  v.zoom=macroLimit(v.pin,2)
  v.frame(s,2,1/60,true)
  v.panBy(.5,-.5,false)
  v.frame(s,2,1/60,true)
  assert.ok(Math.abs(v.x-.23)+Math.abs(v.y-.25)+Math.abs(v.z+.38)<1e-6)
  v.reset()
  assert.equal(v.pin,null)
})

test('Changing light in a final close-up never advances the pose',()=>{
 const s=new Journey(),v=new Lens()
 s.start()
 s.phase='end';s.era=4;s.stars=31;s.aurora=true;s.t=18;s.time=61.51;s.night=.48
 v.fixed=true;v.zoom=54
 const keeper=JSON.stringify(s.hero)
 for(let bright of [false,true]){
   s.aurora=!bright
   for(let j=0;j<90;j++){
     v.lighting=s.light(1/60,true)
     v.frame(s,16/9,1/60,true)
     assert.equal(v.settled,!v.lighting)
   }
   assert.equal(s.night,bright?0:1)
   assert.equal(JSON.stringify(s.hero),keeper)
   assert.equal(s.time,61.51)
 }
})

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Journey,lands,levelY,terrain,validProgress,starCount,getLesson,getTrial,SQUARE,BOX,SEA} from '../source/world.js'
import {runPlayer} from './path.mjs'

const dt=1/120
function travel({hunt=false,borrow=false,modern=false,step=2}={}){
  const s=new Journey(),route=runPlayer(hunt,modern)
  s.start()
  if(modern)s.setEra(4,'scrub')
  const events=[],saves=[],borrowed=[]
  for(let n=0;n<120*130&&s.phase!=='end';n+=step){
    const state=borrow?{...s,past:s.active}:s
    let {axis,jump,held,era}=route(state)
    if(era!=null){
      if(borrow){s.borrow();borrowed.push(s.borrowed)}
      else s.setEra(era,era===-1?'auto':'dial')
    }
    if(jump)s.jump()
    for(let j=0;j<step;j++){
      s.tick(dt,axis,held)
      if(modern)assert.equal(s.past,4)
      if(s.events.find(e=>['save','end'].includes(e.type)))saves.push(s.save())
      events.push(...s.events);s.events.length=0
    }
    if(s.falls>1)break
  }
  return {s,events,saves,borrowed}
}
test('one route reaches the bell, goes home and wakes the first square',()=>{
  const {s,events}=travel()
  assert.equal(s.phase,'end')
  assert.equal(s.falls,0)
  assert.equal(s.gates,15)
  assert.equal(s.wheel,true)
  assert.ok(s.passed)
  assert.ok(Math.abs(s.hero.x-SQUARE)<.005)
  assert.ok(s.hero.y>BOX+19)
  assert.deepEqual(events.filter(e=>e.type==='era'&&e.story).map(e=>e.value),[1,2,3,4])
  assert.deepEqual(events.filter(e=>['mill','bell','reveal','emerge','call','end'].includes(e.type)).map(e=>e.type),
    ['mill','bell','reveal','emerge','call','end'])
})
test('five stars in one run, one reward for each and a lit sky',()=>{
  const {s,events}=travel({hunt:true})
  assert.equal(s.phase,'end')
  assert.equal(starCount(s.stars),5)
  assert.equal(s.night,1)
  assert.deepEqual(events.filter(e=>e.type==='secret').map(e=>e.i),[0,1,2,3,4])
  assert.deepEqual(events.filter(e=>e.type==='glint').map(e=>e.i),[0,1,2,3,4])
  assert.equal(s.falls,0)
})
for(const step of [1,2,4]){
  test('all nine marked moves can be borrowed with modern art at '+120/step+' Hz input',()=>{
    const {s,borrowed}=travel({modern:true,borrow:true,step})
    assert.equal(s.phase,'end','Stopped at '+s.hero.x+', last ledge '+s.check.i)
    assert.equal(s.gates,15)
    assert.equal(s.falls,0)
    assert.deepEqual(borrowed,[0,1,2,2,3,0,1,2,3])
  })
}
test('different art never changes a jump after takeoff',()=>{
  for(let era=0;era<=4;era++){
    const a=new Journey(),b=new Journey()
    for(let s of [a,b]){s.start();s.setEra(era,'scrub');s.jump()}
    for(let i=0;i<325;i++){
      if(i===4)b.setEra((era+2)%5,'scrub')
      if((era===1||era===3)&&i===55)for(let s of [a,b])s.jump()
      for(let s of [a,b])s.tick(dt,0,true)
      assert.equal(a.hero.y,b.hero.y);assert.equal(a.hero.carry,b.hero.carry)
      if(a.hero.feet>=0)break
    }
    assert.equal(a.hero.feet,0)
    assert.equal(b.hero.feet,0)
    b.tick(dt);assert.equal(b.hero.carry,(era+2)%5)
  }
})
test('a fall retries from the near side of the gap and stores that landing',()=>{
  const s=new Journey()
  s.start()
  let jump=false
  for(let i=0;i<120*11&&!s.falls;i++){
    if(!jump&&s.hero.x>2.82){s.jump();jump=true}
    s.tick(dt,1)
  }
  assert.equal(s.falls,1)
  for(let i=0;i<100;i++)s.tick(dt)
  assert.equal(s.hero.feet,1)
  assert.equal(s.hero.x,lands[1].r-3.04)
  assert.ok(getLesson(s))
  const b=new Journey()
  b.restore(s.save())
  assert.equal(b.hero.x,s.hero.x)
  assert.equal(b.falls,1)
})
test('every stored landing and the moving bridge restore to solid ground',()=>{
  const {saves}=travel({hunt:true})
  assert.ok(saves.length>=24)
  assert.ok(saves.some(x=>x.check.i===26&&x.wheel))
  for(let info of saves){
    assert.ok(validProgress(info))
    const b=new Journey();b.restore(info)
    assert.equal(b.stars,info.stars)
    assert.equal(b.gates,info.gates)
    assert.equal(b.wheel,info.wheel)
    assert.ok(b.hero.y>SEA)
    assert.ok(lands[b.hero.feet]?.checkpoint||b.phase==='return')
    if(info.phase==='return'){
      assert.equal(b.phase,'return')
      assert.equal(b.hero.x,info.flight.x)
      assert.equal(b.hero.y,info.flight.y)
      for(let i=0;i<120*28&&b.phase==='return';i++)b.tick(dt)
      assert.equal(b.phase,'home')
      assert.equal(b.hero.feet,0)
    }
    if(b.phase==='out'){
      const h=b.hero
      assert.equal(h.feet,info.check.i)
      assert.equal(h.x,info.check.x)
      assert.equal(h.y,levelY(lands[h.feet],b.time,b.mill))
    }
  }
})
test('reject damaged checkpoints and decline borrowing away from a challenge',()=>{
  const s=new Journey();s.start()
  const save=s.save()
  for(let info of [false,null,{}, {...save,version:1},{...save,stars:32},{...save,gates:-1},{...save,gates:1.4},{...save,check:{i:26,x:183},wheel:false},{...save,far:NaN},
    {...save,check:{i:0,x:55}},{...save,check:{i:6,x:112}},{...save,phase:'bad'}]){
    assert.equal(validProgress(info),false)
  }
  assert.ok(!getTrial(s)&&!getLesson(s))
  s.borrow();assert.equal(s.borrowed,-1)
  assert.equal(terrain(SQUARE),BOX);assert.equal(terrain(SQUARE,0,0),0)
})

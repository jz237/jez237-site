import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {SandTracks,DEEPEST_PRINT,HIGHEST_RIM,trackTexel,type Footfall} from '../lib/SandTracks';
import {SandGround} from '../lib/SandGround';
import {SandSite} from '../lib/SandSite';
import {Treads} from '../lib/Treads';
import {SurfaceKind} from '../lib/Surface';
import {TANK} from '../lib/Case';
import {habitat} from './locomotion-fixture';
import {at,ledge} from './places';

const plot={x0:-.12,z0:-.12,w:.24,d:.24},bed=()=>new SandTracks(plot,.0012,undefined,()=>1);
/** A right hind foot with one long toe, pointing along `heading`. */
function foot(x:number,z:number,heading:number,extra:Partial<Footfall>={}):Footfall {
  const c=Math.cos(heading),s=-Math.sin(heading),at=(a:number,b:number)=>[x+c*a-s*b,z+s*a+c*b] as const;
  const toes=[[.012,-.010],[.017,-.004],[.024,.002],[.019,.009],[.002,.014]].map(([a,b])=>{const [bx,bz]=at(a*.3,b*.3),[tx,tz]=at(a,b);return {bx,bz,tx,tz,r:.0015};});
  return {front:false,side:1,x,z,heading,along:.008,across:.005,toes,load:1,push:0,back:heading+Math.PI,...extra};
}
/** How far a place lies below what the wind left there (mm). */
const sunk=(t:SandTracks,x:number,z:number)=>(t.restAt(x,z)-t.heightAt(x,z))*1000;

test('a print has a palm, five toes with claws, and a raised rim, exactly where the paw stands',()=>{
  const t=bed(),f=foot(.013,-.021,0);t.print(f);
  assert.ok(sunk(t,f.x,f.z)>.8,`palm ${sunk(t,f.x,f.z)}`);
  for(const {bx,bz,tx,tz} of f.toes){
    assert.ok(sunk(t,tx,tz)>.8,'each toe reaches the sand');assert.ok(sunk(t,(bx+tx)/2,(bz+tz)/2)>.7);
    const l=Math.hypot(tx-bx,tz-bz);assert.ok(sunk(t,tx+(tx-bx)/l*.0013,tz+(tz-bz)/l*.0013)>.3,'the claw pricks beyond the toe');
  }
  // Between two toes the sand still stands, and nothing changes farther away.
  assert.ok(sunk(t,f.x+.021,f.z+.0085)<.35);
  let rim=0;for(let a=0;a<6.28;a+=.05)for(let r=.006;r<.013;r+=.0008)rim=Math.max(rim,-sunk(t,f.x+Math.cos(a)*r,f.z+Math.sin(a)*r));
  assert.ok(rim>.15&&rim<1,`rim ${rim}`);
  for(let a=0;a<6.28;a+=.1)assert.ok(Math.abs(sunk(t,f.x+Math.cos(a)*.04,f.z+Math.sin(a)*.04))<1e-3);
});

test('a print turns with the foot',()=>{
  for(const heading of [0,.6,Math.PI/2,2.5,-1.9]){
    const t=bed(),f=foot(0,0,heading);t.print(f);
    // The longest toe is the deepest thing at its own distance, all the way round.
    let best=0,at=0;for(let a=-Math.PI;a<Math.PI;a+=.02){const v=sunk(t,Math.cos(a)*.0235,-Math.sin(a)*.0235);if(v>best){best=v;at=a;}}
    const off=Math.atan2(Math.sin(at-heading),Math.cos(at-heading));
    assert.ok(best>.8&&Math.abs(off+Math.atan2(.002,.024))<.1,`${heading}: off by ${off}`);
  }
});

test('a harder step goes deeper, the hind foot deeper than the fore foot, and a drive throws sand behind',()=>{
  const depth=(extra:Partial<Footfall>)=>{const t=bed();t.print(foot(0,0,0,extra));return sunk(t,.0085,.0007);};
  assert.ok(depth({load:1.5})>depth({})*1.25);assert.ok(depth({front:true})<depth({})*.9);
  const rim=(push:number,side:number)=>{const t=bed();t.print(foot(0,0,0,{push}));let most=0;for(let x=.0085;x<.014;x+=.0005)most=Math.max(most,-sunk(t,-x*side,0));return most;};
  assert.ok(rim(1,1)>rim(0,1)*1.6);
});

test('marks overlap and rub one another out, within firm bounds',()=>{
  const t=bed(),first=foot(0,0,0);t.print(first);const toe=first.toes[2],before=sunk(t,toe.tx,toe.tz);
  t.print(foot(toe.tx-.001,toe.tz+.008,Math.PI/2));
  const alone=bed();alone.print(foot(toe.tx-.001,toe.tz+.008,Math.PI/2));
  assert.ok(Math.abs(sunk(t,toe.tx,toe.tz)-sunk(alone,toe.tx,toe.tz))<before*.35,'the second foot decides');
  for(let i=0;i<60;i++)t.print(foot(Math.sin(i)*.01,Math.cos(i*3)*.01,i,{load:1.55,push:1}));
  let low=0,high=0;for(let x=-.05;x<.05;x+=.0011)for(let z=-.05;z<.05;z+=.0011){const y=t.heightAt(x,z)*1000;low=Math.min(low,y);high=Math.max(high,y);}
  assert.ok(low>=DEEPEST_PRINT-1e-6&&low<-1.5&&high<=HIGHEST_RIM+1e-6,`${low} to ${high}`);
});

test('prints are plain for minutes, soften, and are gone in the end',()=>{
  const t=bed(),f=foot(0,0,0);t.print(f);
  const toe=f.toes[2],claw=[toe.tx+.0015,toe.tz],start=[sunk(t,toe.tx,toe.tz),sunk(t,claw[0],claw[1])];
  let last=start[0];const left=()=>sunk(t,toe.tx,toe.tz)/start[0];
  for(let s=0;s<300;s+=.5){t.relax(.5);const now=sunk(t,toe.tx,toe.tz);assert.ok(now<=last+1e-6&&last-now<.12,'never a jump');last=now;}
  assert.ok(left()>.45&&left()<.8,`after five minutes ${left()}`);
  for(let s=0;s<9000;s++)t.relax(1);
  assert.equal(t.markedTiles,0);assert.ok(Math.abs(sunk(t,toe.tx,toe.tz))<1e-3);assert.equal(t.wornAt(0,0),0);
});

test('a tail leaves one continuous shallow furrow, and only what changed is sent',()=>{
  const t=bed(),path=(u:number)=>[-.08+u*.16,.012*Math.sin(u*9)] as const;t.takeDirty();
  for(let i=0;i<80;i++)t.drag(...path(i/80),...path((i+1)/80),.0022,1);
  for(let i=1;i<80;i++){const v=sunk(t,...path(i/80));assert.ok(v>.3&&v<1.8,`${i}: ${v}`);}
  let texels=0;
  t.upload({copyTextureToTexture(_a:THREE.Texture,_b:THREE.Texture,box:THREE.Box2,_p:unknown,_s:number,level:number){
    assert.ok(box.max.x*(1<<level)<=t.nx&&box.max.y*(1<<level)<=t.nz);if(!level)texels+=(box.max.x-box.min.x)*(box.max.y-box.min.y);}} as never);
  assert.ok(texels>0&&texels<t.nx*t.nz*.35,`${texels} of ${t.nx*t.nz}`);assert.equal(t.takeDirty().length,0,'and once only');
  // What was sent is what is there, in every level.
  const from=THREE.DataUtils.fromHalfFloat,data=t.texture.mipmaps as unknown as {data:Uint16Array;width:number}[];
  const i=Math.floor((0-plot.x0)/t.texel),j=Math.floor((path(.5)[1]-plot.z0)/t.texel),x=plot.x0+(i+.5)*t.texel,z=plot.z0+(j+.5)*t.texel;
  assert.ok(Math.abs(from(data[0].data[(j*t.nx+i)*2])/1000-t.heightAt(x,z))<1e-6);
  let mean=0;for(let b=0;b<4;b++)for(let a=0;a<4;a++)mean+=from(data[0].data[(((j>>2)*4+b)*t.nx+(i>>2)*4+a)*2])/16;
  assert.ok(Math.abs(from(data[2].data[((j>>2)*data[2].width+(i>>2))*2])-mean)<.003);
});

test('the map covers the floor within its budget, whatever the size of the case',()=>{
  for(const [w,d] of [[1.6,.9],[2.3,1.25]])for(const budget of [9e5,2.4e6]){
    const texel=trackTexel({w,d},budget);assert.ok(texel>=.0012&&w*d/texel**2<=budget*1.001);assert.ok(budget<1e6||texel<.0013);
  }
});

/** Walks straight over open sand and returns every footfall noticed on the way. */
function walk(speed:number,seconds:number){
  const a=habitat(),ground=new SandGround(new THREE.MeshStandardMaterial()),tracks=ground.settle(a.surface,9e5),treads=new Treads(a.rig,a.surface,tracks),I=a.rig.inputs;
  const height=a.surface.height.slice(),normal=a.surface.normal.slice(),falls:Footfall[]=[],planted:THREE.Vector3[]=[];
  Object.assign(I,{x:.08,z:.31,heading:0,clearance:1.15,chestLift:.15});a.rig.reset();
  for(let i=0;i<seconds*60&&I.x<.45;i++){
    I.speed=speed*(1-Math.exp(-i/12));I.x+=I.speed/60;a.rig.update(1/60);treads.step(1/60);
    for(const f of treads.footfalls){falls.push({...f});
      planted.push(...a.lizard.data.limbs.filter(l=>(l.kind==='front')===f.front&&l.side===f.side).map(l=>new THREE.Vector3().setFromMatrixPosition(a.lizard.bones[l.bones.hand].matrix)));}
  }
  return {...a,ground,tracks,treads,falls,planted,height,normal};
}

test('every paw of a real walk leaves its print under itself, and the feet meet the same ground as before',()=>{
  const a=walk(.12,4);
  assert.ok(a.falls.length>=14,`${a.falls.length} prints`);
  for(const front of [true,false])for(const side of [-1,1])assert.ok(a.falls.filter(f=>f.front===front&&f.side===side).length>=3);
  a.falls.forEach((f,i)=>{
    assert.ok(Math.hypot(f.x-a.planted[i].x,f.z-a.planted[i].z)<.009,'the palm lies just ahead of the wrist');
    assert.ok(f.toes.length===5||i<4&&f.toes.length===4,'the first step starts at the foot of the ramp');assert.ok(Math.abs(Math.atan2(Math.sin(f.heading),Math.cos(f.heading)))<1.5,'fingers point ahead and outward');
    assert.ok(Math.sign(f.heading)===-f.side,'each to its own side');
  });
  const long=(front:boolean)=>Math.max(...a.falls.filter(f=>f.front===front).flatMap(f=>f.toes.map(t=>Math.hypot(t.tx-f.x,t.tz-f.z))));
  assert.ok(long(false)>long(true)*1.3,'the hind foot is the longer one');
  const last=a.falls.at(-1)!;assert.ok(a.tracks.wornAt(last.x,last.z)>.5);
  assert.deepEqual(a.surface.height,a.height);assert.deepEqual(a.surface.normal,a.normal);assert.equal(a.surface.sand.version,0);
});

test('hurrying feet press deeper, and standing still adds nothing',()=>{
  const slow=walk(.10,3),fast=walk(.42,1),mean=(f:Footfall[])=>f.slice(4).reduce((s,x)=>s+x.load,0)/(f.length-4);
  assert.ok(mean(fast.falls)>mean(slow.falls)+.2,`${mean(slow.falls)} and ${mean(fast.falls)}`);
  slow.rig.inputs.speed=0;for(let i=0;i<240;i++){slow.rig.update(1/60);slow.treads.step(1/60);}
  slow.tracks.takeDirty();let more=0;
  for(let i=0;i<120;i++){slow.rig.update(1/60);slow.treads.step(1/60);more+=slow.treads.footfalls.length;}
  assert.equal(more,0);assert.ok(slow.tracks.takeDirty().length<4,'only the tail still settles');
});

test('laying out the sand of the whole floor takes some tens of megabytes, not gigabytes',()=>{
  // (Noise that never repeats has a lattice of thousands of cells each way: kept whole, no browser could load the page.)
  const {surface}=habitat(),before=process.memoryUsage().arrayBuffers;
  new SandGround(new THREE.MeshStandardMaterial()).settle(surface,2.4e6);
  const taken=(process.memoryUsage().arrayBuffers-before)/1e6;assert.ok(taken<120,`${taken.toFixed(0)} MB`);
});

test('no marks on stone or wood, nor inside them',()=>{
  const a=habitat(),ground=new SandGround(new THREE.MeshStandardMaterial()),tracks=ground.settle(a.surface,9e5),treads=new Treads(a.rig,a.surface,tracks),I=a.rig.inputs;
  // Standing and shuffling on the warm ledge.
  Object.assign(I,{...at(ledge(0,.04)),heading:0,clearance:1,chestLift:.15});a.rig.reset();
  for(let i=0;i<120;i++){I.x+=.0003;a.rig.update(1/60);treads.step(1/60);assert.equal(treads.footfalls.length,0);}
  assert.equal(tracks.markedTiles,0);
  // Prints pressed everywhere reach the stone's foot and stop there.
  const site=new SandSite(a.surface);
  for(let x=-TANK.w/2;x<TANK.w/2;x+=.02)for(let z=-TANK.d/2;z<TANK.d/2;z+=.02)tracks.print(foot(x,z,x*40+z*90));
  let stone=0,sand=0;
  for(let x=-TANK.w/2+.01;x<TANK.w/2-.01;x+=.009)for(let z=-TANK.d/2+.01;z<TANK.d/2-.01;z+=.009){
    const p=new THREE.Vector3(x,a.surface.groundAt(x,z)+.003,z);
    // (A reading blends the texels round it: nearer the edge than one of them it takes in some sand.)
    if(a.surface.tailContacts.overlapsSolid(p,.0005)&&site.distance(x,z)<.001){stone++;assert.equal(tracks.wornAt(x,z),0);assert.ok(Math.abs(tracks.heightAt(x,z)-tracks.restAt(x,z))<1e-9);}
    else if(a.surface.kindAt(x,z)===SurfaceKind.Ground&&site.distance(x,z)>.006)sand+=Math.abs(tracks.heightAt(x,z)-tracks.restAt(x,z))>1e-5?1:0;
  }
  assert.ok(stone>400&&sand>4000,`${stone} on stone, ${sand} on sand`);
});

test('digging turns old prints over and new ones go into the hollow',()=>{
  const a=habitat(),ground=new SandGround(new THREE.MeshStandardMaterial()),tracks=ground.settle(a.surface,9e5),f=foot(.26,.30,0);
  tracks.print(f);const worn=tracks.wornAt(f.x,f.z);assert.ok(worn>.6);
  const kept=foot(.40,.30,0);tracks.print(kept);const other=tracks.heightAt(kept.x,kept.z);
  for(let i=0;i<5;i++)a.surface.sand.scoop({x:f.x,z:f.z},{x:-1,z:0},1);
  ground.update(a.surface);
  assert.ok(tracks.wornAt(f.x,f.z)<worn*.2,`${tracks.wornAt(f.x,f.z)}`);assert.ok(Math.abs(tracks.heightAt(f.x,f.z)-tracks.restAt(f.x,f.z))<.0011);
  assert.equal(tracks.heightAt(kept.x,kept.z),other);
  // Nothing more is turned while the hollow only settles.
  tracks.print(f);const fresh=tracks.heightAt(f.x,f.z);
  for(let i=0;i<20;i++){a.surface.sand.relax(2);ground.update(a.surface);}
  assert.equal(tracks.heightAt(f.x,f.z),fresh);
  const y=a.surface.heightAt(f.x,f.z);tracks.print(f);assert.equal(a.surface.heightAt(f.x,f.z),y);
});

test('crickets leave specks and a lying belly a smooth hollow',()=>{
  const a=habitat(),ground=new SandGround(new THREE.MeshStandardMaterial()),tracks=ground.settle(a.surface,9e5),treads=new Treads(a.rig,a.surface,tracks),I=a.rig.inputs;
  const c={pos:new THREE.Vector3(.2,a.surface.heightAt(.2,.38),.38),airborne:false,heading:0};
  for(let i=0;i<200;i++){c.pos.x+=.0003;c.pos.y=a.surface.heightAt(c.pos.x,c.pos.z);treads.insect(c);}
  let deepest=0,marked=0,seen=0;for(let x=.19;x<.27;x+=.0008)for(let z=.37;z<.39;z+=.0008){const v=sunk(tracks,x,z);deepest=Math.max(deepest,v);seen++;if(v>.05)marked++;}
  assert.ok(deepest>.05&&deepest<.4&&marked/seen<.12,`${deepest} mm on ${marked/seen}`);
  Object.assign(I,{x:.26,z:.30,heading:0,clearance:0,chestLift:0});a.rig.reset();
  for(let i=0;i<240;i++){a.rig.update(1/60);treads.step(1/60);}
  const middle=a.lizard.bones[a.lizard.bone('spine1')].matrix.elements;
  assert.ok(tracks.wornAt(middle[12],middle[14])>.3&&sunk(tracks,middle[12],middle[14])>.1);
  tracks.takeDirty();for(let i=0;i<120;i++){a.rig.update(1/60);treads.step(1/60);}
  assert.equal(tracks.takeDirty().length,0,'at rest there is nothing to redraw');
});

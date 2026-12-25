import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {TANK} from '../lib/Case';
import {FRONT,GREENS,HIDE,LEDGE,LOG,SIDE,WATER} from '../lib/Layout';
import {groundHeight} from '../lib/Ground';
import {SandGround} from '../lib/SandGround';
import {SurfaceKind} from '../lib/Surface';
import {habitat,Audit} from './locomotion-fixture';
import {dish,hide,ledge,sand,type Place} from './places';

test('the front of the tank is open sand from the dish to the water',()=>{
  const {surface}=habitat();let nearest=Infinity;
  for(let x=-SIDE+.02;x<SIDE-.02;x+=.004)for(let z=FRONT-.36;z<FRONT-.02;z+=.004){
    // (Two flat stones lie in the front corners, beyond where the animal can walk, and a small cactus stands against the end pane by the water.)
    if(surface.kindAt(x,z)===SurfaceKind.Ground||Math.abs(x)>SIDE-.19&&z>FRONT-.10||x>SIDE-.09)continue;
    nearest=Math.min(nearest,FRONT-z);
  }
  assert.ok(nearest>=.295,`${nearest} m between the furniture and the front glass`);
  // Between the two bowls, from the ledge and the hide to the glass.
  for(let x=GREENS.x+.16;x<WATER.x-.16;x+=.004)for(let z=HIDE.z+.20;z<FRONT-.02;z+=.004)
    assert.equal(surface.kindAt(x,z),SurfaceKind.Ground,`clear at ${x}, ${z}`);
});

test('every place it goes to can be reached, and none lies in a pocket it cannot turn in',()=>{
  const a=habitat(),b=a.brain as any,nav=a.nav as any;
  b.dish={centre:new THREE.Vector3(GREENS.x,groundHeight(GREENS.x,GREENS.z),GREENS.z)};
  const drink=b.drinkSpot(),food=b.grazeSpot();
  assert.ok(Math.hypot(drink[0]-WATER.x,drink[1]-WATER.z)<.2&&Math.hypot(food[0]-GREENS.x,food[1]-GREENS.z)<.2);
  const places:Record<string,Place>={bask:b.baskSpot,sleep:b.sleepSpot,drink,food,look:sand(0,.15),left:sand(-.7,.15),right:sand(.7,.15),behind:hide(0,-.27),beside:hide(.30,0)};
  const names=Object.keys(places);
  for(const from of names)for(const to of names)if(from!==to)
    assert.ok(nav.path(places[from][0],places[from][1],places[to][0],places[to][1]),`${from} to ${to}`);
  // The hide stands free: it walks round it on either side.
  for(const [x,z] of [hide(-.30,-.1),hide(-.30,-.27),hide(0,-.27),hide(.27,-.27),hide(.30,-.1)])assert.ok(nav.reachable(x,z),`round the hide at ${x}, ${z}`);
  assert.ok(!nav.reachable(LEDGE.x+.05,LEDGE.z-.2)&&!nav.reachable(LOG.x,LOG.z),'nothing leads in behind the ledge or beneath the driftwood');
});

test('it can dig wherever it means to',()=>{
  const a=habitat(),b=a.brain as any,r=a.rig as any,seen=new Set<string>();
  const random=Math.random;let seed=5;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  try{
    for(let i=0;i<60;i++){
      const from=a.nav.randomPoint(Math.random,{x0:-.6,x1:.8,z0:.1,z1:FRONT-.1})!;
      Object.assign(r.inputs,{x:from[0],z:from[1],heading:Math.random()*6.28,clearance:.45,chestLift:1,headPitch:-.3});r.reset();
      assert.ok(b.goDigging());
      const [x,z]=b.goal,heading=b.faceHeading;seen.add(`${x},${z}`);
      Object.assign(r.inputs,{x,z,heading});r.reset();for(let k=0;k<5;k++)r.update(1/60);
      for(const side of [1,-1])assert.ok(r.canDig('scoop',side)&&r.canDig('kick',side),`room at ${x}, ${z}, facing ${heading}`);
    }
  }finally{Math.random=random;}
  assert.ok(seen.size>8,`${seen.size} different places`);
});

test('it walks all the way round the hide and along the glass',()=>{
  const a=habitat(),b=a.brain as any,r=a.rig,I=r.inputs,audit=new Audit();
  b.chooseActivity=()=>b.setMode('idle','Watching');b.boredom=1e6;
  const [x0,z0]=hide(-.30,.20);Object.assign(I,{x:x0,z:z0,heading:Math.PI/2});r.reset();
  for(const [x,z] of [hide(-.25,-.27),hide(.27,-.27),hide(.30,.15),sand(.6,.12),sand(-.7,.12),dish(.22,-.13),ledge(.62,.34)]){
    assert.ok(b.goTo(x,z,'idle'));b.hurry=true;
    let seconds=0;for(;seconds<60&&b.mode==='travel';seconds+=1/60){b.update(1/60);audit.sample(r,a.surface);}
    assert.ok(Math.hypot(I.x-x,I.z-z)<.06&&seconds<45,`to ${x}, ${z}: at ${I.x}, ${I.z} after ${seconds} s`);
  }
  assert.ok(audit.maxSlide<.0001&&audit.maxLimbError<.00015&&audit.maxJump<.01);
});

test('the sand that is drawn has its vertices on the cells that carry the feet',()=>{
  for(const size of [TANK.w,TANK.d])assert.ok(Math.abs((size-.012)/.004-Math.round((size-.012)/.004))<1e-6,`${size}`);
  const {surface}=habitat(),v=new SandGround(new THREE.MeshStandardMaterial()).mesh.geometry.attributes.position;
  assert.ok(Math.abs(v.getX(0)-surface.x0-surface.cell)<1e-6&&Math.abs(v.getZ(0)-surface.z0-surface.cell)<1e-6);
});

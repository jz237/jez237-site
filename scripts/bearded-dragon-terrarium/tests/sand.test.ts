import test from 'node:test';
import {sandMaterial} from '../lib/SandMaterial';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {Surface,SurfaceKind} from '../lib/Surface';
import {SandGround,LOOSE_TOP} from '../lib/SandGround';
import {SandGrains} from '../lib/SandGrains';
import {DEEPEST,HIGHEST} from '../lib/SandBed';
import {groundHeight,MAX_GROUND_HEIGHT,CAVE,POOL} from '../lib/Ground';
import {LizardRig} from '../lib/LizardRig';
import {TANK} from '../lib/Case';
import {habitat,hardscape,model,Audit,SkinAudit} from './locomotion-fixture';

type Disc={x:number;z:number;r:number};
const open=()=>new Surface(new THREE.Mesh(),[]);
/** Both sides, twice: five scoops made over ten ticks each, then two hind kicks at the spoil. */
function hollow(surface:Surface,x:number,z:number,h:number,{rounds=2,spread=.018,keep=[] as Disc[]}={}) {
  const f=[Math.cos(h),-Math.sin(h)],r=[Math.sin(h),Math.cos(h)],back={x:-f[0],z:-f[1]};let volume=0;
  for(let round=0;round<rounds;round++)for(const side of [-spread,spread]){
    for(let s=0;s<5;s++)for(let tick=0;tick<10;tick++){const a=.012*(s%3-1);
      volume+=surface.sand.scoop({x:x+f[0]*a+r[0]*side,z:z+f[1]*a+r[1]*side},back,.1,keep);}
    for(let k=0;k<2;k++)volume+=surface.sand.scoop({x:x-f[0]*.056+r[0]*side,z:z-f[1]*.056+r[1]*side},back,1,keep,.09);
  }
  return volume;
}
function shape({sand}:Surface) {
  const o=sand.offset,s={low:0,high:0,dug:0,piled:0,slope:0};
  for(let j=0;j<sand.nz-1;j++)for(let i=0;i<sand.nx-1;i++){
    const k=j*sand.nx+i,v=o[k];s.low=Math.min(s.low,v);s.high=Math.max(s.high,v);
    if(v<0)s.dug-=v;else s.piled+=v;
    s.slope=Math.max(s.slope,Math.abs(o[k+1]-v)/sand.cell,Math.abs(o[k+sand.nx]-v)/sand.cell);
  }
  return s;
}
const X=.26,Z=.30;

test('one stroke is shallow and lays what it takes behind the paw',()=>{
  const surface=open(),moved=surface.sand.scoop({x:0,z:0},{x:-1,z:0},1),s=shape(surface),area=surface.cell**2;
  assert.ok(s.low<-.0015&&s.low>-.0025,`depth ${s.low}`);
  assert.ok(Math.abs(moved-s.dug*area)<1e-10&&Math.abs(s.piled/s.dug-1)<.02,`spoil ${s.piled/s.dug} of what was dug`);
  assert.ok(surface.sand.depthAt(0,0)>.0015&&surface.sand.depthAt(-.056,0)<-.0002&&surface.sand.depthAt(.056,0)===0);
  // Ten tenths make one stroke.
  const parts=open();for(let i=0;i<10;i++)parts.sand.scoop({x:0,z:0},{x:-1,z:0},.1);
  assert.ok(Math.abs(parts.sand.depthAt(0,0)-surface.sand.depthAt(0,0))<.0004);
});

test('any amount of digging stays within its bounds, its slope and its volume',()=>{
  const surface=open();
  for(const spread of [.012,.026,.04])hollow(surface,0,.05,.7,{rounds:4,spread});
  const s=shape(surface);
  assert.ok(s.low<-.0055&&s.low>=DEEPEST-1e-8,`deepest ${s.low}`);assert.ok(s.high<=HIGHEST+1e-8&&s.high>.002,`highest ${s.high}`);
  assert.ok(s.slope<.33,`slope ${s.slope}`);
  assert.ok(Math.abs(s.piled/s.dug-1)<.1,`spoil ${s.piled/s.dug} of what was dug`);
});

test('sand under a planted foot does not change at all, and leaves no cliff around it',()=>{
  const surface=habitat().surface,feet=[{x:X+.01,z:Z+.03,r:.012},{x:X-.05,z:Z-.02,r:.014}],sand=surface.sand;
  hollow(surface,X,Z,.2,{rounds:1});
  const before=sand.offset.slice(),level=feet.map(f=>surface.cast(f.x+f.r*.7,f.z-f.r*.7,.2,{y:0,normal:new THREE.Vector3()}).y),version=sand.version;
  hollow(surface,X,Z,.2,{rounds:3,keep:feet});
  assert.ok(sand.version>version);let changed=0,locked=0;
  for(let j=0;j<sand.nz;j++)for(let i=0;i<sand.nx;i++){
    const k=j*sand.nx+i,x=sand.x0+i*sand.cell,z=sand.z0+j*sand.cell;
    if(feet.some(f=>Math.hypot(x-f.x,z-f.z)<=f.r)){locked++;assert.equal(sand.offset[k],before[k]);}
    else if(sand.offset[k]!==before[k])changed++;
  }
  assert.ok(locked>30&&changed>300);
  // Also between cells, right up to the edge of the disc.
  feet.forEach((f,i)=>assert.equal(surface.cast(f.x+f.r*.7,f.z-f.r*.7,.2,{y:0,normal:new THREE.Vector3()}).y,level[i]));
  assert.ok(shape(surface).slope<.33);
});

test('only open sand can be dug: stone, wood, cave, bowls and glass edges stay as they were',()=>{
  const {hard}=hardscape(),surface=new Surface(new THREE.Mesh(),hard),sand=surface.sand;
  const height=surface.height.slice(),top=surface.top.slice(),normal=surface.normal.slice();
  sand.pin({x:X,z:Z,r:.01});
  for(let x=.02-TANK.w/2;x<TANK.w/2-.01;x+=.02)for(let z=.01-TANK.d/2;z<TANK.d/2-.005;z+=.02)sand.scoop({x,z},{x:Math.sin(x*40),z:Math.cos(z*50)},1);
  let fixed=0,dug=0;
  for(let k=0;k<surface.kind.length;k++){
    const i=k%surface.nx,j=(k-i)/surface.nx,x=sand.x0+i*sand.cell,z=sand.z0+j*sand.cell;
    if(surface.kind[k]!==SurfaceKind.Ground||i<2||j<2||i>surface.nx-3||j>surface.nz-3||Math.hypot(x-X,z-Z)<.01){
      fixed++;assert.equal(sand.offset[k],0);
      if(surface.kind[k]!==SurfaceKind.Ground){assert.equal(surface.height[k],height[k]);assert.equal(surface.top[k],top[k]);for(let a=0;a<3;a++)assert.equal(surface.normal[k*3+a],normal[k*3+a]);}
    }else if(sand.offset[k])dug++;
  }
  assert.ok(fixed>20000&&dug>20000,`${fixed} fixed, ${dug} dug`);
  for(const [x,z] of [[CAVE.x,CAVE.z],[POOL.cx,POOL.cz]])assert.equal(sand.offsetAt(x,z),0);
});

test('feet, belly, tail and picture all meet the same dug sand',()=>{
  const surface=habitat().surface,ground=new SandGround(new THREE.MeshStandardMaterial());
  const level=surface.height.slice(),slopes=surface.normal.slice();
  hollow(surface,X,Z,.4);ground.update(surface);
  let deepest=0,highest=-1,slip=0;const hit={y:0,normal:new THREE.Vector3()},n=new THREE.Vector3(),none=new THREE.Vector3();
  for(let x=X-.15;x<X+.09;x+=.0031)for(let z=Z-.08;z<Z+.08;z+=.0033){
    const y=surface.cast(x,z,.2,hit).y,p=new THREE.Vector3(x,y-.02,z);
    assert.ok(Math.abs(y-groundHeight(x,z)-sandAt(surface,x,z))<1e-12);
    assert.ok(Math.abs(surface.heightAt(x,z)-y)<.0001,`grid ${surface.heightAt(x,z)} against ray ${y}`);
    surface.tailContacts.projectPoint(p,p,.003,none);assert.ok(Math.abs(p.y-y-.0035)<1e-12,'the tail rests on the same sand');
    // The grid keeps one normal per cell, so compare them at the cell itself.
    const cx=surface.x0+Math.round((x-surface.x0)/.004)*.004,cz=surface.z0+Math.round((z-surface.z0)/.004)*.004;
    slip=Math.max(slip,surface.normalAt(cx,cz,n).angleTo(surface.cast(cx,cz,.2,hit).normal));
    assert.ok(y<=MAX_GROUND_HEIGHT+HIGHEST);
    deepest=Math.min(deepest,sandAt(surface,x,z));highest=Math.max(highest,sandAt(surface,x,z));
  }
  assert.ok(deepest<-.004&&highest>.001);assert.ok(slip<.03,`the normals differ by ${slip}`);
  const v=ground.mesh.geometry.attributes.position;let seen=0;
  for(let k=0;k<v.count;k++)if(Math.hypot(v.getX(k)-X,v.getZ(k)-Z)<.12){seen++;assert.ok(Math.abs(v.getY(k)-LOOSE_TOP-surface.groundAt(v.getX(k),v.getZ(k)))<1e-6);}
  assert.ok(seen>2000);
  // Once level again, the surface is exactly what it was.
  for(let t=0;t<1500;t+=1)surface.sand.relax(1);
  assert.deepEqual(surface.height,level);assert.deepEqual(surface.normal,slopes);
});
const sandAt=(surface:Surface,x:number,z:number)=>surface.sand.offsetAt(x,z);

test('the fast height bound holds for spoil on the highest dune',()=>{
  const surface=open();
  for(let x=-.7;x<.7;x+=.01)for(let i=0;i<4;i++)surface.sand.scoop({x,z:-.33},{x:0,z:-1},1);
  let top=0,gain=0;
  for(let x=-.7;x<.7;x+=.004)for(let z=-.43;z<-.3;z+=.004){
    top=Math.max(top,surface.groundAt(x,z));gain=Math.max(gain,surface.sand.offsetAt(x,z));
    // A point the bound rejects must really be clear of the sand.
    const p=new THREE.Vector3(x,MAX_GROUND_HEIGHT+HIGHEST+.001,z);assert.ok(surface.groundAt(x,z)+.0005<p.y);
    assert.equal(surface.tailContacts.projectPoint(p,p,.0004,new THREE.Vector3()),false);
  }
  assert.ok(gain>.002&&top<=MAX_GROUND_HEIGHT+HIGHEST,`top ${top}`);
});

test('the same digging gives the same sand',()=>{
  const run=()=>{const s=habitat().surface;hollow(s,X,Z,.3,{keep:[{x:X,z:Z+.04,r:.012}]});for(let t=0;t<90*60;t++)s.sand.relax(1/60,{x:X+.1,z:Z,r:.08});return s;};
  const a=run(),b=run();
  assert.deepEqual(a.sand.offset,b.sand.offset);assert.deepEqual(a.height,b.height);assert.equal(a.sand.version,b.sand.version);
});

test('an old hollow fills in over about ten minutes, but not beneath the animal',()=>{
  const surface=open(),sand=surface.sand,start=()=>shape(surface).low;
  sand.relax(5);assert.equal(sand.version,0,'level sand needs no work');
  hollow(surface,0,0,0);const deep=start(),kept=sand.offset.slice(),on={x:-.02,z:0,r:.18};
  const settled=sand.version;
  for(let t=0;t<1200;t++)sand.relax(1,on);
  assert.deepEqual(sand.offset,kept);assert.equal(sand.version,settled,'nothing to redraw while it lies there');
  const away={x:.10,z:0,r:.10};
  for(let t=0;t<300;t++)sand.relax(1,away);
  assert.ok(start()<deep*.95,'the end under the animal stays');
  for(let j=0;j<sand.nz;j++)for(let i=0;i<sand.nx;i++)if(Math.hypot(sand.x0+i*sand.cell-away.x,sand.z0+j*sand.cell)<=away.r)assert.equal(sand.offset[j*sand.nx+i],kept[j*sand.nx+i]);
  assert.ok(shape(surface).slope<.45);
  for(let t=0;t<200;t++)sand.relax(1);assert.ok(start()<-.0005&&start()>deep*.6,`half way ${start()}`);
  for(let t=0;t<500;t++)sand.relax(1);assert.equal(start(),0);
});

test('the animal walks straight across a finished hollow without climbing',t=>{
  for(const [name,x,z,heading,digging] of [['along',X,Z,0,0],['back',X,Z,Math.PI,1.2],['deep',X,Z,0,1.57]] as const){
    const a=habitat(),r=a.rig as any,I=r.inputs,c=Math.cos(heading),s=-Math.sin(heading);
    for(const spread of name==='deep'?[.012,.026,.04]:[.018])hollow(a.surface,x,z,digging,{rounds:name==='deep'?3:2,spread});
    const depth=shape(a.surface).low;assert.ok(depth<(name==='deep'?-.006:-.005));
    Object.assign(I,{x:x-c*.2,z:z-s*.2,heading,clearance:1.15,chestLift:.15});r.reset();
    const audit=new Audit(),skin=new SkinAudit(a.lizard,true);let i=0;
    for(;i<420&&(I.x-x)*c+(I.z-z)*s<.19;i++){
      I.speed=.10*(1-Math.exp(-i/12));I.x+=c*I.speed/60;I.z+=s*I.speed/60;r.update(1/60);
      assert.equal(r.maneuver,'walk',`${name} at ${I.x}`);
      audit.sample(r,a.surface);if(i%4===0)skin.sample(r,a.surface,i);
    }
    t.diagnostic(JSON.stringify({name,depth,ticks:i,...audit.report(),skin:skin.maxPenetration}));
    assert.ok(i<270,`${name} keeps its pace (${i} ticks)`);assert.ok(audit.steps>=16);
    assert.ok(audit.maxSlide<.0001&&audit.maxFloat<.0005&&audit.maxPenetration<.0005&&audit.maxLimbError<.00015);
    assert.ok(audit.maxJump<.004&&audit.maxHeadJump<.012&&skin.maxPenetration<.003);
  }
});

test('a standing animal can be dug under between its planted feet',()=>{
  const surface=open(),lizard=model(),rig=new LizardRig(lizard,surface),r=rig as any,I=rig.inputs;
  Object.assign(I,{x:0,z:0,heading:0,clearance:.5,chestLift:.3});rig.reset();
  const audit=new Audit(),skin=new SkinAudit(lizard,true);
  for(let i=0;i<60;i++)rig.update(1/60);
  const y=r.bodyY;let changed=0;
  for(let i=0;i<600;i++){
    const side=i%240<120?1:-1,keep=r.legs.map((l:any)=>({x:l.planted.x,z:l.planted.z,r:.014}));
    if(surface.sand.scoop({x:.075,z:side*.02},{x:-1,z:0},1/30,keep))changed++;
    surface.sand.relax(1/60,{x:I.x,z:I.z,r:.18});
    rig.update(1/60);audit.sample(rig,surface);if(i%10===0)skin.sample(rig,surface,i);
  }
  assert.ok(changed>500&&shape(surface).low<-.004);
  assert.ok(audit.maxSlide<.0001&&audit.maxFloat<.0005&&audit.maxPenetration<.0005,JSON.stringify(audit.report()));
  assert.ok(audit.maxJump<.0006&&Math.abs(r.bodyY-y)<.006&&skin.maxPenetration<.003,JSON.stringify({jump:audit.maxJump,rise:r.bodyY-y,skin:skin.worst}));
});

test('thrown grains fly, land on the sand, vanish, and leave the simulation alone',()=>{
  const surface=open(),grains=new SandGrains(surface),again=new SandGrains(surface),p=new THREE.Vector3(),m=new THREE.Matrix4();
  assert.ok(grains.idle&&!grains.mesh.visible);
  hollow(surface,0,0,0);const before=surface.sand.offset.slice();
  for(const g of [grains,again])for(let i=0;i<30;i++){g.spray(new THREE.Vector3(-.04,.076,.02),new THREE.Vector3(-1,0,0),1,14);g.update(1/60);}
  assert.ok(grains.mesh.count<=250&&grains.flying>20&&grains.mesh.visible);
  assert.deepEqual(grains.mesh.instanceMatrix.array,again.mesh.instanceMatrix.array);
  for(let i=0;i<40;i++)grains.update(1/60);
  assert.equal(grains.flying,0);let back=0,lying=0;
  for(let i=0;i<grains.mesh.count;i++){grains.mesh.getMatrixAt(i,m);p.setFromMatrixPosition(m);const size=m.getMaxScaleOnAxis();if(!size)continue;
    assert.ok(size*2>=.00039&&size*2<=.00111,`grain ${size*2}`);assert.ok(Math.abs(p.y-surface.heightAt(p.x,p.z))<.0006);lying++;if(p.x<-.07)back++;}
  assert.ok(lying>200&&back>lying*.4,`${back} of ${lying} thrown backwards`);
  for(let i=0;i<360;i++)grains.update(1/60);
  assert.ok(grains.idle&&!grains.mesh.visible);assert.deepEqual(surface.sand.offset,before);
});

test('prints are shaded in a photo as on the screen, however fine it is; on the screen nothing is changed',()=>{
  const m=sandMaterial({colour:null,slope:null} as any),{uFiner}=m.userData.sand,draw=(target:number|null,screen:number)=>{m.onBeforeRender({domElement:{height:screen},getRenderTarget:()=>target===null?null:{height:target}} as any,null as any,null as any,null as any,null as any,null as any);return uFiner.value;};
  assert.equal(draw(800,800),0);assert.equal(draw(3200,800),2);assert.equal(draw(300,800),0,'the mirror has fewer');assert.equal(draw(null,800),0);assert.equal(draw(800,0)>0,true);
});

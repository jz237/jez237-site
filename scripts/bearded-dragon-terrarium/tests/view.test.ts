import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {View} from '../lib/View';
import {TANK} from '../lib/Case';
import {groundHeight} from '../lib/Ground';
import {mulberry32} from '../lib/Textures';

const DT=1/60,at=(x:number,z=.1,y=.10)=>new THREE.Vector3(x,y,z);
function set(w:number,h:number,x=0) {
  const camera=new THREE.PerspectiveCamera(33,1,.004,30),target=new THREE.Vector3(),view=new View(camera,target);
  view.begin(x);view.fit(w,h);
  const look=()=>{camera.lookAt(target);camera.updateMatrixWorld(true);};look();
  /** Where a point falls in the picture, in pixels. */
  const pixel=(p:THREE.Vector3)=>{look();const q=p.clone().project(camera);return [(q.x+1)/2*w,(1-q.y)/2*h];};
  return {camera,target,view,pixel};
}
const PHONES=[[320,568],[360,740],[375,812],[430,932]];

test('a wide window shows the whole case, a tall one a part of it big enough to watch the dragon',()=>{
  for(const [w,h] of [[1280,800],[1920,1080],[812,375],[1024,768],...PHONES,[768,1024]]){
    const {view,pixel}=set(w,h),corners=[-1,1].flatMap(x=>[0,TANK.h].map(y=>pixel(at(x*TANK.w/2,TANK.d/2,y))));
    const shown=corners.every(([x,y])=>x>0&&x<w&&y>0&&y<h);
    assert.equal(shown,!view.drifting,`${w}x${h}`);assert.equal(view.drifting,w/h<1.15,`${w}x${h}`);
  }
  for(const [w,h] of PHONES){
    const {pixel}=set(w,h),length=pixel(at(.22))[0]-pixel(at(-.22))[0];
    assert.ok(length>w*.4&&length<w*.65,`the dragon is ${length} px long on ${w}`);
  }
});

test('on a phone the view drifts along and keeps the dragon in the picture wherever it goes',()=>{
  for(const [w,h] of PHONES){
    const {view,pixel}=set(w,h,-.76);let x=-.76;
    // The length of the case at its fastest, there and back.
    for(let i=0;i<60*16;i++){x=THREE.MathUtils.clamp(x+(i<60*8?1:-1)*.45*DT,-1,1);view.step(DT,at(x));
      const [px,py]=pixel(at(x));assert.ok(px>w*.04&&px<w*.96&&py>h*.25&&py<h*.80,`${w}: ${px}, ${py} at ${x}`);}
  }
});

/** Largest change of the camera's velocity from one step to the next (m/s). */
function roughness(view:View,camera:THREE.PerspectiveCamera,path:(i:number)=>THREE.Vector3,steps:number) {
  const last=camera.position.clone(),v=new THREE.Vector3(),before=new THREE.Vector3();let worst=0,far=0;
  for(let i=0;i<steps;i++){view.step(DT,path(i));v.copy(camera.position).sub(last).divideScalar(DT);last.copy(camera.position);
    if(i>1)worst=Math.max(worst,v.distanceTo(before));before.copy(v);far=Math.max(far,v.length());}
  return {worst,far};
}

test('the camera glides: no jerk from starts, dashes and stops, nor from a bobbing walk',()=>{
  const random=mulberry32(4);
  let x=-.6;const speeds=[0,.12,.45,0,.3,.05,0];
  // Starts and stops within one step, with the nods and sway of a walk on top.
  const jumpy=(i:number)=>{x+=speeds[Math.floor(i/70)%speeds.length]*DT;return at(x+.003*(random()-.5),.1+.004*Math.sin(i*.7),.10+.004*Math.sin(i*.9));};
  for(const mode of ['home','follow'] as const){
    x=-.6;const {view,camera}=set(375,812,x);if(mode==='follow'){view.follow(true);for(let i=0;i<400;i++)view.step(DT,at(x));}
    const {worst,far}=roughness(view,camera,jumpy,900);
    assert.ok(far>.1,'it does come along');assert.ok(worst<(mode==='home'?.025:.075),`${mode}: ${worst} m/s in one step`);
  }
  // While it only turns its head or breathes, the drifting view does not stir.
  const {view,camera}=set(375,812,0),still=roughness(view,camera,i=>at(.012*Math.sin(i*.05)),600);
  assert.equal(still.far,0);
});

test('a visitor who takes hold has the view at once, and reset brings it back without a jump',()=>{
  for(const [w,h] of [[1280,800],[375,812]]){
    const {view,camera,target}=set(w,h,.2),home=camera.position.clone(),look=target.clone();
    view.touched();assert.equal(view.mode,'free');
    camera.position.set(-1.2,.5,1.1);target.set(-.4,.1,.1);const mine=camera.position.clone();
    for(let i=0;i<120;i++)view.step(DT,at(.2+i*.002));
    assert.ok(camera.position.equals(mine),'nothing pulls at it');
    view.reset();const {worst}=roughness(view,camera,()=>at(.2),420);
    assert.ok(worst<1.2,`${worst} m/s in one step`);
    // (Along the case the drifting view lets the dragon stand a little off its middle.)
    assert.ok(camera.position.clone().sub(home).setX(0).length()<.002&&target.clone().sub(look).setX(0).length()<.002,`${w}: back home`);
    assert.ok(Math.abs(target.x-look.x)<(view.drifting?.09:.002)&&Math.abs(camera.position.x-target.x-home.x+look.x)<.002);
  }
});

test('following comes close enough to fill the picture, and leaves the visitor their own distance and angle',()=>{
  for(const [w,h] of [[1280,800],[375,812]]){
    const {view,camera,target,pixel}=set(w,h);view.follow(true);assert.equal(view.mode,'follow');
    for(let i=0;i<480;i++)view.step(DT,at(.3));
    const length=pixel(at(.52))[0]-pixel(at(.08))[0];assert.ok(length>w*.6&&length<w*1.4,`${w}: ${length} px`);
    assert.ok(target.distanceTo(at(.3))<.002);
    // The visitor zooms out and turns: following goes on from there.
    view.touched();assert.equal(view.mode,'follow');
    camera.position.copy(target).add(new THREE.Vector3(.5,.6,.9));
    for(let i=0;i<300;i++)view.step(DT,at(.3-i*.001));
    assert.ok(camera.position.clone().sub(target).distanceTo(new THREE.Vector3(.5,.6,.9))<1e-6);
    view.follow(false);assert.equal(view.mode,'free');
  }
});

test('a page opened in the background, without a size, finds its view once it has one',()=>{
  const camera=new THREE.PerspectiveCamera(33,1,.004,30),target=new THREE.Vector3(),view=new View(camera,target);
  assert.equal(view.fit(0,0),false);view.begin(-.7);view.step(DT,at(-.7));assert.equal(view.fit(0,600),false);
  assert.ok(view.fit(1280,800));
  assert.ok([...camera.position.toArray(),...target.toArray()].every(Number.isFinite));assert.ok(camera.position.z>2);
});

test('turning the phone refits the default view but not one the visitor has chosen',()=>{
  const {view,camera}=set(375,812,.4),tall=camera.position.clone();
  view.fit(812,375);assert.ok(!view.drifting&&camera.position.x<.1);view.fit(375,812);assert.ok(camera.position.distanceTo(tall)<1e-9);
  view.touched();camera.position.set(0,.3,.9);view.fit(812,375);assert.deepEqual(camera.position.toArray(),[0,.3,.9]);
});

test('turning the phone while following keeps the whole dragon in the picture',()=>{
  const {view,camera,target}=set(1280,800);view.follow(true);for(let i=0;i<400;i++)view.step(DT,at(.1));
  view.fit(375,812);for(let i=0;i<400;i++)view.step(DT,at(.1));
  const half=Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.aspect;
  assert.ok(Math.abs(camera.position.distanceTo(target)*half*2-.44)<.03);
});

test('looking about never leaves the case or goes under the table',()=>{
  const {view,camera,target}=set(1280,800);view.touched();
  target.set(9,-3,-8);camera.position.set(9,-3.5,-5);view.confine();
  assert.ok(Math.abs(target.x)<=TANK.w/2&&target.y>0&&Math.abs(target.z)<=TANK.d/2&&camera.position.y>0);
});

test('a change of picture quality in the same window leaves the camera where it is',()=>{
  const {camera,view}=set(375,812,-.5);
  for(let i=0;i<120;i++)view.step(DT,at(-.5+i*.30*DT));
  const before=camera.position.clone();view.fit(375,812);
  assert.equal(camera.position.distanceTo(before),0);
});

test('inside the case the camera stays above the sand',()=>{
  const {camera,target,view}=set(1280,800);view.follow(true);
  target.set(.1,.09,.2);camera.position.set(.3,.03,.4);view.confine();
  assert.ok(camera.position.y>groundHeight(.3,.4)+.01);
  camera.position.set(0,.03,2);view.confine();assert.ok(Math.abs(camera.position.y-.03)<1e-9,'outside it may look from table height');
});

test('another picture is shown and taken back without the visitor losing the place, whatever limits, turns of the phone and drags come meanwhile',()=>{
  for(const mode of ['home','follow','free'] as const)for(const softly of [true,false]){
    const {camera,target,view}=set(1280,800),dragon=at(.1);let cuts=0,orbits=0;view.onCut=()=>cuts++;view.mayGlide=()=>softly;
    // Controls that would push a camera out of the case again, as the real ones do.
    const orbit=()=>{orbits++;const o=camera.position.clone().sub(target);camera.position.copy(target).add(o.clampLength(.5,4.5));};
    if(mode==='follow')view.follow(true);if(mode==='free')view.touched();
    for(let i=0;i<240;i++)view.move(DT,dragon,orbit);
    if(mode==='free'){camera.position.set(.4,.6,1.4);for(let i=0;i<10;i++)view.move(DT,dragon,orbit);}
    const place=camera.position.clone(),looked=target.clone();
    const guest={position:new THREE.Vector3(.2,.10,.1),quaternion:new THREE.Quaternion().setFromEuler(new THREE.Euler(.2,1,0,'YXZ')),fov:60};
    view.lend(guest);assert.equal(cuts,1);assert.equal(view.mode,mode);
    for(let i=0;i<120;i++){guest.position.x+=.001;view.move(DT,dragon,orbit);
      assert.ok(camera.position.distanceTo(guest.position)<1e-9,'no limit touches the guest');assert.equal(camera.fov,60);assert.ok(view.visitor.distanceTo(place)<.02,'the dragon looks at the visitor, not at the film camera');}
    if(mode!=='free'){view.fit(700,900);view.fit(1280,800);assert.ok(camera.position.distanceTo(guest.position)<1e-9);for(let i=0;i<240;i++)view.move(DT,dragon,orbit);}
    view.giveBack();assert.equal(cuts,softly?1:2);assert.equal(view.away,softly);
    let last=camera.position.clone(),fastest=0;
    for(let i=0;i<90;i++){view.move(DT,dragon,orbit);fastest=Math.max(fastest,camera.position.distanceTo(last));last=camera.position.clone();}
    if(softly)assert.ok(fastest<.16,`flies ${fastest} m in one step`);
    assert.equal(view.away,false);assert.equal(camera.fov,33);assert.equal(view.mode,mode);assert.ok(orbits>200);
    assert.ok(camera.position.distanceTo(place)<.03&&target.distanceTo(looked)<.03,`${mode}: back at the same place`);
  }
});

test('taking hold ends the film, but not a picture that only looks aside; reset and follow always give the view back',()=>{
  const guest={position:at(0),quaternion:new THREE.Quaternion(),fov:50};
  const a=set(1280,800);a.view.lend(guest);a.view.touched();assert.ok(a.view.guest,'the guest decides');assert.equal(a.view.mode,'home');
  a.view.onGrab=()=>a.view.giveBack(true);a.view.touched();assert.equal(a.view.guest,null);assert.equal(a.view.mode,'free');
  for(const act of [(v:View)=>v.reset(),(v:View)=>v.follow(true)]){const b=set(1280,800);b.view.lend(guest);act(b.view);assert.equal(b.view.guest,null);}
});

test('a long way back is even, keeps in the picture what was seen close up, and is cut short by the visitor',()=>{
  const {camera,view,pixel}=set(1280,800),focus=at(-.7,-.2,.12),guest={position:at(-.6,.15,.22),quaternion:new THREE.Quaternion(),fov:30},eye=new THREE.PerspectiveCamera();
  eye.position.copy(guest.position);eye.lookAt(focus);guest.quaternion.copy(eye.quaternion);const move=()=>view.move(DT,focus,()=>{});
  view.lend(guest);for(let i=0;i<5;i++)move();view.giveBack(true,4);
  const was=camera.position.clone();let most=0,last=was.clone();
  for(let i=0;i<4/DT;i++){move();most=Math.max(most,camera.position.distanceTo(last));last.copy(camera.position);
    camera.updateMatrixWorld(true);const q=focus.clone().project(camera);assert.ok(Math.abs(q.x)<1&&Math.abs(q.y)<1,`out of the picture at ${i*DT}`);}
  assert.ok(most<.05,`${most} m in one step`);move();const home=camera.position.clone();for(let i=0;i<30;i++)move();assert.ok(camera.position.distanceTo(home)<1e-3,'it has arrived');
  view.lend(guest);move();view.giveBack(true,4);for(let i=0;i<30;i++)move();const from=camera.position.clone();view.hasten();move();assert.ok(camera.position.distanceTo(from)<.08,'no jump');
  for(let i=0;i<70;i++)move();assert.ok(camera.position.distanceTo(home)<.02,'soon there');void pixel;
});

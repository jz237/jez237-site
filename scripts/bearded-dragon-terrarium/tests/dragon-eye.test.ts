import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {habitat} from './locomotion-fixture';
import {at,dish,hide,sand,type Place} from './places';
import {DragonEye} from '../lib/DragonEye';
import {Sightlines} from '../lib/Sightlines';
import {Cricket} from '../lib/Insects';
import {photoName,photoSize} from '../lib/Photo';
import {mulberry32} from '../lib/Textures';

const DT=1/60;
type Start={name:string;from?:Place;heading?:number;seconds:number;prey?:Place;ready?:(b:any)=>void};
const starts:Start[]=[
  {name:'basking, and down from the ledge',seconds:26,ready:b=>b.goTo(...sand(0,.2),'idle')},
  {name:'walking to the glass',from:sand(-.3,.3),heading:0,seconds:20,ready:b=>b.goTo(...sand(.3,.07),'idle')},
  {name:'going into the hide',from:sand(.45,.2),heading:Math.PI/2,seconds:20,ready:b=>b.goTo(...hide(0,-.02),'sleep')},
  {name:'beside the dish',from:dish(.17,-.02),heading:Math.PI,seconds:12},
  {name:'hunting',from:sand(-.3,.3),heading:0,seconds:24,prey:sand(.3,.3)},
  {name:'hunting along the front glass',from:sand(.3,.1),heading:Math.PI,seconds:24,prey:sand(-.2,.06)},
];
for(const s of starts)test(`through its own eyes, ${s.name}: outside its head and everything else, steady and level`,{timeout:60000},t=>{
  const was=Math.random;Math.random=mulberry32(77);
  try{
    const a=habitat(),b=a.brain as any,I=a.rig.inputs,eye=new DragonEye(a.rig,a.surface,new Sightlines(a.surface));b.boredom=1e6;
    if(s.from){Object.assign(I,{...at(s.from),heading:s.heading,clearance:.95,chestLift:.15,headPitch:.05});a.rig.reset();b.setMode('idle','Watching');}
    for(let i=0;i<30;i++)a.rig.update(DT);
    let c:Cricket|null=null;if(s.prey){c=new Cricket(new THREE.Vector3(s.prey[0],a.surface.heightAt(...s.prey),s.prey[1]));c.airborne=false;b.startHunt(c);}
    s.ready?.(b);eye.start();
    const {mesh,root}=a.lizard as any,skin=mesh.geometry.attributes.position,v=new THREE.Vector3(),look=new THREE.Vector3(),before=new THREE.Quaternion(),rate=new THREE.Quaternion(),camera=new THREE.PerspectiveCamera(64,1.6,.004,30);
    // Only the head's own points: nothing else comes near.
    const head:number[]=[];for(let i=0;i<skin.count;i+=3)if(skin.getX(i)>8)head.push(i);
    let least=Infinity,fastest=0,jerk=0,step=0,chased=0,kept=0;
    for(let i=0;i<s.seconds*60;i++){
      if(c&&!c.eaten)c.update(DT,a.surface,a.nav);b.update(DT);const prey=b.prey&&!b.prey.caught?b.prey.pos:null;eye.step(DT,1.6,b.act,prey);
      const {position:p,quaternion:q,fov}=eye.shown;assert.ok([...p.toArray(),...q.toArray(),fov].every(Number.isFinite));
      assert.ok(p.y>a.surface.groundAt(p.x,p.z)+.006,'above the sand');assert.ok(!a.surface.tailContacts.overlapsSolid(p,.0035),`in stone or wood at ${p.toArray()}`);
      if(i%10===0){root.updateMatrixWorld(true);let nose=Infinity;for(const k of head){mesh.getVertexPosition(k,v).applyMatrix4(mesh.matrixWorld);least=Math.min(least,v.distanceTo(p));nose=Math.min(nose,v.distanceTo(a.rig.snout));}
        assert.ok(nose<.02,'the skin measured is that of the animal as it is now');}
      if(i){const turn=before.angleTo(q)/DT;fastest=Math.max(fastest,turn);if(i>1)jerk=Math.max(jerk,Math.abs(turn-step));step=turn;}
      // No roll: the horizon is level.
      look.set(1,0,0).applyQuaternion(q);assert.ok(Math.abs(look.y)<1e-6);
      if(prey&&b.act==='hunt:fix'){chased++;camera.position.copy(p);camera.quaternion.copy(q);camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();v.copy(prey).project(camera);if(Math.abs(v.x)<.9&&Math.abs(v.y)<.95&&v.z<1)kept++;}
      before.copy(q);
    }
    t.diagnostic(JSON.stringify({name:s.name,least,fastest,jerk,chased,kept}));
    assert.ok(least>.0055,`${least*1000} mm from the skin`);assert.ok(fastest<6,`turns at ${fastest} rad/s`);assert.ok(jerk<.8,`jerks by ${jerk} rad/s in one step`);
    if(chased)assert.ok(kept/chased>.8,`the prey it fixes is in the picture ${kept} of ${chased} steps`);
  }finally{Math.random=was;}
});

test('a drag looks aside, within limits, and the view swings back when it is let go',()=>{
  const a=habitat(),eye=new DragonEye(a.rig,a.surface,new Sightlines(a.surface)),yaw=()=>new THREE.Euler().setFromQuaternion(eye.shown.quaternion,'YXZ').y;
  for(let i=0;i<30;i++)a.rig.update(DT);
  eye.start();for(let i=0;i<60;i++)eye.step(DT,1.6,'idle');const ahead=yaw();
  eye.look(5,0);for(let i=0;i<90;i++)eye.step(DT,1.6,'idle');const aside=Math.abs(Math.atan2(Math.sin(yaw()-ahead),Math.cos(yaw()-ahead)));
  assert.ok(aside>.9&&aside<1.3,`${aside}`);
  eye.pull.held=false;for(let i=0;i<60*6;i++)eye.step(DT,1.6,'idle');assert.ok(Math.abs(yaw()-ahead)<.02);
});

test('a photo is at least twice as fine as the screen as far as the graphics card goes, in the proportions of the window',()=>{
  for(const [w,h,shown,most,small] of [[1280,800,1,16384,false],[1920,1080,1,16384,false],[1920,1080,2,16384,false],[390,844,2,8192,true],[844,390,2,4096,true],[320,568,1,4096,true],[2560,1440,1.5,4096,false],[3840,2160,1,8192,false]] as const){
    const s=photoSize(w,h,shown,most,small),long=Math.max(s.width,s.height);
    assert.ok(long<=Math.min(3840,most),`${w}: ${long}`);assert.ok(Math.abs(s.width/s.height-w/h)<.01);
    // Large already, or as large as is allowed.
    assert.ok(s.ratio>=2*shown-1e-9||long>=3830||s.width*s.height>(small?4.5e6:9e6),`${w}x${h}: ${s.width}x${s.height}`);assert.ok(long>=2000,`${w}: ${long}`);
  }
  assert.equal(photoName(new Date(2026,0,5,9,7,3)),'bearded-dragon-2026-01-05-09.07.03.jpg');
});

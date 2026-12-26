import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {habitat} from './locomotion-fixture';
import {at,type Place} from './places';
import {Director,SHOTS,sceneOf} from '../lib/Director';
import {Sightlines} from '../lib/Sightlines';
import {Cricket} from '../lib/Insects';
import {View} from '../lib/View';
import {TANK} from '../lib/Case';
import {mulberry32} from '../lib/Textures';

const DT=1/60;
/** Other films than usual: SEED=100 node --import tsx --test tests/camera-hunt.test.ts */
const EXTRA=Number(process.env.SEED??0);
export type Start={name:string;from?:Place;heading?:number;seconds:number;seed:number;aspect?:number;calm?:boolean;ready?:(a:Scene)=>void};
type Scene=ReturnType<typeof scene>;

/** The dragon in its case with crickets that live, and a camera view as the page has it. */
function scene({from,heading=0}:Pick<Start,'from'|'heading'>){
  const a=habitat(),b=a.brain as any,I=a.rig.inputs,crickets:Cricket[]=[],home=new View(new THREE.PerspectiveCamera(33,1.6,.004,30),new THREE.Vector3());
  home.begin(0);home.fit(1280,800);b.boredom=1e6;
  if(from){Object.assign(I,{...at(from),heading,clearance:.95,chestLift:.15,headPitch:.05});a.rig.reset();b.setMode('idle','Watching');}
  for(let i=0;i<30;i++)a.rig.update(DT);
  const drop=(p:Place)=>{const c=new Cricket(new THREE.Vector3(p[0],a.surface.heightAt(...p),p[1]));c.airborne=false;crickets.push(c);return c;};
  const sight=new Sightlines(a.surface);
  return {...a,b,crickets,drop,sight,step(){for(const c of crickets)if(!c.eaten)c.update(DT,a.surface,a.nav);b.update(DT);},
    direct:(seed:number)=>new Director({surface:a.surface,sight,rig:a.rig,act:()=>b.act,prey:()=>b.prey,way:()=>b.path.slice(b.pathI),crickets:()=>crickets.filter(c=>!c.eaten),home:(p,t)=>home.home(p,t)},seed)};
}
/** How far the camera is from the skin as it is drawn (m): a few of its points, and very many once those are near. */
function skinGap(a:Scene,p:THREE.Vector3,every=149):number{
  const {mesh,root}=a.lizard as any,v=new THREE.Vector3(),n=mesh.geometry.attributes.position.count,snout=a.rig.snout;let least=Infinity,nose=Infinity;
  root.updateMatrixWorld(true);
  for(let i=0;i<n;i+=every){mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);least=Math.min(least,v.distanceTo(p));nose=Math.min(nose,v.distanceTo(snout));}
  assert.ok(nose<.02,`the skin measured is that of the animal as it lies now: ${nose}`);
  return least<.05&&every>7?skinGap(a,p,7):least;
}
const seeded=async(seed:number,run:()=>void|Promise<void>)=>{const was=Math.random;Math.random=mulberry32(seed);try{await run();}finally{Math.random=was;}};

/** Films each of these places and looks at every picture. */
export const film=(starts:Start[])=>{for(const s of starts)test(`filming ${s.name}: clear sight, no camera in anything, and the grammar of a film`,{timeout:100000},t=>seeded(s.seed+EXTRA,()=>{
  const a=scene(s);s.ready?.(a);
  const d=a.direct(s.seed+EXTRA),aspect=s.aspect??1.6,shots:string[]=[],was=new THREE.Vector3(),turned=new THREE.Quaternion();d.calm=!!s.calm;d.start();
  // Which side of the line from hunter to prey a camera is on; 0 near the line itself.
  const side=(p:THREE.Vector3)=>{const prey=a.b.prey;if(!prey||prey.caught)return 0;const o=a.rig.spinePoints()[1],dx=prey.pos.x-o.x,dz=prey.pos.z-o.z,x=p.x-o.x,z=p.z-o.z,sin=(dx*z-dz*x)/Math.hypot(dx,dz)/Math.hypot(x,z);return Math.abs(sin)<.35?0:Math.sign(sin);};
  let wide=33,blind=0,longest=0,cuts=0,name='',camera=new THREE.PerspectiveCamera(33,aspect,.004,30);
  const head=()=>a.rig.spinePoints()[0].clone().lerp(a.rig.snout,.5),p=new THREE.Vector3();
  for(let i=0;i<s.seconds*60;i++){
    // Slow motion: the animal lives more slowly, the camera does not.
    a.step();const real=DT/d.pace,ran=d.t+real,from=d.shot,act=a.b.act,cut=d.step(real,aspect),{position,quaternion,fov}=d.shown;
    assert.ok(position.toArray().every(Number.isFinite)&&d.pace>.1&&d.pace<=1);
    camera.position.copy(position);camera.quaternion.copy(quaternion);camera.fov=fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
    if(cut){
      cuts++;const now=d.shot!.kind.name;shots.push(now);
      if(from){
        const mid=a.rig.spinePoints()[1],angle=was.clone().sub(mid).angleTo(position.clone().sub(mid)),sizes=[was.distanceTo(mid)*Math.tan(wide*Math.PI/360),position.distanceTo(mid)*Math.tan(fov*Math.PI/360)];
        if(![name,now].some(n=>['case','cricket','paw'].includes(n)))assert.ok(angle>.5||Math.max(...sizes)/Math.min(...sizes)>1.7,`${name} to ${now} is a jump cut: ${angle}, ${sizes}`);
        const before=side(was),after=side(position);if(before&&after&&name!=='cricket'&&now!=='cricket')assert.equal(after,before,`${name} to ${now} crosses the line of the hunt`);
        const hunt=sceneOf(act)==='hunt'||from.kind.name==='strike';
        // Something in the way may end a shot at any time; nothing else before its time, and nothing goes on for ever.
        if(!d.forced)assert.ok(ran>=(hunt?2.6:5)-.02,`${name} for ${ran.toFixed(1)} s`);
        assert.ok(ran<=17,`${name} for ${ran.toFixed(1)} s`);
      }
      name=now;
    }else{
      const moved=position.distanceTo(was);assert.ok(moved<(s.calm?1e-6:.9*real+.002),`${name} leaps ${moved}`);
      assert.ok(turned.angleTo(quaternion)<(s.calm?.0001:4*real),`${name} whips round`);
    }
    was.copy(position);turned.copy(quaternion);wide=fov;
    // Not in sand, stone or wood, nor behind the case.
    if(Math.abs(position.x)<TANK.w/2&&position.z<TANK.d/2&&position.y<TANK.h){assert.ok(position.y>a.surface.groundAt(position.x,position.z)+.003,`${name} in the sand`);assert.ok(!a.surface.tailContacts.overlapsSolid(position,.002),`${name} in stone at ${position.toArray()}`);}
    else assert.ok(position.z>TANK.d/2,`${name} outside at ${position.toArray()}`);
    if(i%6===0){
      const of=d.shot!.kind.of,see=of==='cricket'||of==='pair'&&d.shot!.insect&&!d.shot!.insect.caught?d.shot!.insect!.pos.clone().setY(d.shot!.insect!.pos.y+.004):head(),trunk=a.rig.spinePoints();
      // What a shot is about: the prey, the head, or for the trunk and the whole animal some part of those as well.
      const about=[see,...(of==='head'?[a.rig.snout]:[]),...(of==='flank'||of==='chest'||of==='body'?[trunk[1],trunk[2],trunk[3]]:[])];
      const seen=of==='case'||of==='paw'||about.some(q=>{p.copy(q).project(camera);return Math.abs(p.x)<1.1&&Math.abs(p.y)<1.1&&p.z<1&&a.surface.visibleFrom(position,q);});
      blind=seen?0:blind+real*6;longest=Math.max(longest,blind);
      if(i%12===0&&name!=='case')assert.ok(skinGap(a,position)>.0055,`${name} touches the skin`);
    }
  }
  t.diagnostic(`${cuts} cuts: ${shots.join(' ')}; longest without its subject ${longest.toFixed(2)} s`);
  assert.ok(longest<1.6,`nothing to be seen for ${longest} s`);assert.ok(cuts>=3);
  for(const n of shots)assert.ok(SHOTS.includes(n));
}));};

import * as T from 'three';
import {smooth} from './grain.js';
import {garment} from './garment.js';
import {visible} from './stockroom.js';
import {texture} from './batch.js';
import {prints} from './parcel.js';
import {contacts} from './grounding.js';
import {reach,legs,stand} from './footwork.js';
import {steps} from './delivery.js';

const {sin,cos,PI,hypot}=Math;
const mix=(a,b,k)=>a+(b-a)*k;
const pulse=(t,a,b,c,d)=>smooth(a,b,t)-smooth(c,d,t);

export function pose(pair,parcel,c){
 const [a,b]=pair.map(actor=>actor.pivot);
 const n=c.foot,t=c.at,s=c.stir;
 const gait=legs(a,c),march=gait.live;
 for(const [i,player] of pair.entries()){
  const tick=(s+(i?1.165:2.551))%(i?9.667:11.938);
  const u=tick-(tick>5.3?(i?6.104:6.796):1.647);
  player.lid.value=pulse(u,0,.064,.103,.192)
 }
 stand(b,.006*sin(s*1.234));
 const turn=sin(n*PI)*march,quiet=sin(s*2.41);
 const raise=smooth(steps-4.77,steps-.05,n);
 const give=smooth(.03,1.09,t),claim=smooth(.89,1.67,t);
 const release=smooth(1.03,1.75,t),rest=smooth(1.55,2.76,t);
 const pull=smooth(1.54,2.64,t),nod=pulse(t,2.44,2.99,3.26,3.79);
 const lean=pulse(t,.09,.98,1.39,2.58);
 const returnNod=pulse(t,2.96,3.47,3.51,4.21);
 const glance=pulse(n,0,1.82,3.46,5.51);
 const traffic=pulse(n,7.22,9.08,10.62,13.31);
 const watch=smooth(steps-2,steps,n)-smooth(1.6,2.31,t);
 const bow=-.028-.029*march-.092*lean+.006*quiet;
 const tip=-.013-.053*raise+.069*pull+.01*sin(s*1.89);
 a.back.rotation.set(-turn*.022,0,bow);
 a.head.rotation.set(.019*quiet,.504*glance-.44*traffic+.041*turn+.065*sin(s*1.43),
  -.077-.283*watch-.151*nod-.028*cos(2*n*PI)*march+.014*quiet-bow);
 b.back.rotation.z=tip;
 b.head.rotation.set(-.015*sin(s*1.391),.087*sin(s*1.132)+.153*(1-raise),
  .015-.362*watch-.157*returnNod+.035*quiet-tip);
 // Both pairs of wrists move in the same frame of reference until the
 // weight is off the courier. One hand curls around each outside edge.
 const center=c.x+.39+.042*give+.078*pull;
 const high=mix(gait.belt+.19+.012*quiet,1.289,give)+.069*claim+.004*sin(s*2.13)*pull;
 parcel.position.set(center,high,c.z+mix(a.hip.position.z*.42,-b.hip.position.z,pull));
 parcel.rotation.set(.016*turn,0,.012*quiet*(1-give)+.051*pull);
 const ready=smooth(steps-6.3,steps-1.53,n);
 const meet=smooth(steps-1.8,steps,n);
 for(const key of ['r','l']){
  const r=key==='r'?1:-1;
  const x=center-c.x-.08;
  const y=high-.028;
  const after=x-.164*release-.191*rest;
  const down=y-.118*release-.282*rest;
  const brim=r>0?pulse(t,2.191,2.994,3.292,4.22):0;
  const fold=r>0?pulse(t,2.065,2.785,3.487,4.192):0;
  const curve=4*brim*(1-brim);
  if(r>0)pair[0].mesh.morphTargetInfluences[0]=fold;
  reach(a,key,mix(after+.021*r*rest,.224,brim)+.048*curve,
   mix(down,1.659,brim),bow,mix(-1.294*rest,1.427,fold),
   rest*(r>0?.345:.225)*(1-brim),-.022*raise*(1-rest)-.011*brim);
  const wait=.044+r*.009+.015*quiet;
  const bx=mix(wait,.214,ready);
  const by=mix(1.002+r*.009+.007*quiet,1.206,ready);
  const left=Math.min(.322,c.counter-center-.072);
  const lift=smooth(.42,.957,t);
  reach(b,key,mix(bx,left,meet),mix(by,high-.022+.0031*pull-.085*(1-lift),meet),tip,
   -1.531*(1-ready)-.051*pull,.176*(1-ready),.028*ready-.021*pull)
 }
 return gait
}

export async function portraits(){
 const [patterns,map]=await Promise.all([
  fetch('frocks.json').then(r=>r.json()),texture('scene/relay.webp',false,5)
 ]);
 return async(scene,breathe)=>{
  const pair=[];
  for(const spec of patterns){
   pair.push(garment(spec,map));
   await breathe()
  }
  const root=new T.Group(),parcel=prints(patterns[0].parcel,map);
  root.add(pair[0].mesh,pair[1].mesh,parcel.root);scene.add(root);
  pair[1].mesh.rotation.y=Math.PI;
  const contact=contacts(root,pair);
  function update(c,camera,look){
   const {x,z,counter}=c;
   pair[0].mesh.position.set(x,0,z);pair[1].mesh.position.set(counter,0,z);
   const eye=camera.position,dz=z-eye.z;
   const a=hypot(eye.x-x,dz),b=hypot(eye.x-counter,dz);
   const near=Math.min(a,b);
   root.visible=near<67;
   const target=d=>look.x*(d-eye.x)+look.z*dz;
   const range=Math.min(target(x)>-.2*a?a:Infinity,target(counter)>-.2*b?b:Infinity);
   visible(map,range);
   if(!root.visible)return;
   const gait=pose(pair,parcel.root,c);
   const reach=8.1*Math.min(2.1,63/camera.fov);
   const sun=.671+.395*smooth(-4.49,1.62,x);
   pair[0].mesh.material.color.setScalar(sun);
   pair[1].mesh.material.color.setScalar(1.035);
   pair[0].resolution(a<reach);pair[1].resolution(b<reach);
   parcel.knot.visible=near<reach*.68;
   contact(c,gait,1,1,a<24,b<24)
  }
  return {root,update,pair,parcel}
 }
}

// Swept support points on the goby's trunk, chin and lower lip.
import {settle,restAt} from './src/bed-follow.js';
import {propel,moveSection} from './src/spine.js';
import {perch} from './src/perch.js';
import {dig,watchman,face} from './src/life.js';
import {smooth} from './src/base.js';
import {makeModel} from './src/fish.js';
import {rubbleHeights} from './qa/shell-height.js';
const rocks=process.env.SHELLS?rubbleHeights(w,r):null;
import {scoopAt,sit,rollAt} from './src/scoop.js';
const {goby}=L;
const {position,feature}=makeModel(3,false).body.attributes;
const hz=Number(process.env.HZ)||30,duration=Number(process.env.DURATION)||240,jumps=!!process.env.CUT;
const dir=v(),Q=new T.Quaternion(),point=v(),chin=v(),hull=v();
let points=[],samples=0,coast=0,slam=0;
const stats={trunk:[],snout:[],feeding:[],chin:[]};
for(let i=0;i<position.count;i++){
 const part=feature.getX(i);
 if((part!==0&&part!==3)||feature.getW(i)!==-1)continue;
 const p=v().fromBufferAttribute(position,i);
 if(part===0&&(p.y>-.023||feature.getZ(i)<.827||p.x<-.333))continue;
 if(part===3&&i%5)continue;
 const j=Math.round(feature.getZ(i)*100);
 if(part===0&&j!==100&&j!==95&&j!==83&&j!==90&&j!==99)continue;
 points.push([p,part===3?1:feature.getY(i),feature.getZ(i)]);
}
let low=100,bottom=null,digging=0,sifts=0;
for(let i=0;i<=duration*hz;i++){
 const e=i/hz,p=goby.p.copy(watchman(w,e));
 face(goby.q,dig(w,p,e,dir),rollAt(e));
 sit(goby,e);
 perch(w,p,goby.q,e);
 w.U.time.value=e;
 propel(goby,e,1/hz,jumps||!i,.096,1,0);
 settle(w,goby);
 const chain=goby.uniforms.vertebrae.value;
 const {open:forage}=scoopAt(e);
 const draw=.5+.5*Math.sin(5.91*e+7.36*goby.seed+.526*Math.sin(1.687*e+11.12*goby.seed)+.24*Math.sin(e*.713+3));
 const gape=.0068*(.196+draw)+.0397*forage;
 let bodyGap=1,snout=1,under=1;
 for(const [q,u,r0] of points){
   point.copy(q);
   const open=gape*u*(1.-.693*smooth(.402,.488,q.x)*smooth(.003,.043,Math.abs(q.z)));
   point.y-=.76*open*(1-.47*r0);
   point.x-=open*.315;
   const cover=smooth(.187,.35,point.x)*smooth(.475,.404,point.x)*smooth(.061,-.06,point.y)*smooth(.482,.422,point.x);
   point.y-=cover*(.0021*draw+.0051*forage);
   if(q.x<.242){
     point.y+=restAt(w.U.spineLift.value,q.x);
     point.set(moveSection(chain,q.x,q.z,0),point.y,moveSection(chain,q.x,q.z,1));
   }
   point.multiplyScalar(goby.size).applyQuaternion(goby.q).add(p);
   const gap=point.y-w.reef.sandSkin(point.x,point.z);
   if(rocks)rocks.check(point,e,q.x);
   if(q.x<.376){
     if(gap<bodyGap){bodyGap=gap;hull.copy(q)}
   }else{
     if(gap<snout){snout=gap;chin.copy(q)}
     if(q.x<.449)under=Math.min(under,gap);
   }
   samples++;
 }
 if(bodyGap<low){low=bodyGap;bottom=[round(e),pt(hull)]}
 if(bodyGap<-.0002)coast++;
 if(snout<-.002)slam++;
 if(forage>.97){stats.feeding.push(snout);sifts++;if(snout<.002)digging++}
 stats.trunk.push(bodyGap);stats.snout.push(snout);stats.chin.push(under);
}
function range(a){a.sort((a,b)=>a-b);return [0,.01,.05,.5,.95,.99,1].map(x=>round(a[Math.floor(x*(a.length-1))]*1000))}
console.log({jumps,hz,duration,points:points.length,samples,coast,slam,sifts,digging,bottom});
for(const [name,s] of Object.entries(stats))console.log(name,range(s));

rocks?.report();
if(coast||slam||!sifts||digging/sifts<.96||!Number.isFinite(low))process.exitCode=1;

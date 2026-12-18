// Split upper and lower jaws have identical boundary curves to the
// lining. Exercise the deformation on both sides at 120 times per fish.
import {smooth} from './src/base.js';
for(const fish of L.actors){
 const {geometry:g}=fish.body;
 const {feature,position,normal}=g.attributes;
 let bad=0,invalid=0;
 const table=new Map();
 for(let i=0;i<position.count;i++){
   const f=Math.round(feature.getX(i));
   const xyz=v().fromBufferAttribute(position,i),n=v().fromBufferAttribute(normal,i);
   if(!Number.isFinite(xyz.length()+n.length())||xyz.length()>1)invalid++;
   if(![0,2,3,12,14].includes(f))continue;
   const p={f,point:xyz,drive:feature.getY(i),h:feature.getZ(i),side:feature.getW(i)};
   const id=xyz.toArray().map(x=>Math.round(x*1e5)).join('/');
   if(!table.has(id))table.set(id,[]);
   table.get(id).push(p);
 }
 let worst=0,pairs=0,lips=0,folds=0;
 for(const edge of table.values()){
   const lining=edge.find(x=>x.f===12&&x.h<.001)||edge.find(x=>x.f===14&&x.drive===0);
   if(!lining)continue;
   const outer=edge.find(x=>lining.f===14?x.f===2:[0,3].includes(x.f)&&x.side*lining.side>.5);
   if(!outer){
     if(lining.point.x>.37&&lining.f===12||lining.f===14)bad++;
     continue;
   }
   if(lining.f===12)lips++;else folds++;
   for(let frame=0;frame<120;frame++){
     const t=frame/120,gape=.037*t;
     const bend=sample=>{
        const p=sample.point.clone(),f=sample.f;
        if(f===2||f===14){
          const k=1.-sample.drive,a=.02*t*Math.max(0,Math.sin(Math.PI*sample.h))**.73;
          p.z+=sample.side*a*k*k;p.x+=a*(.315+.17*t)*k;p.y-=.189*a*k;
        }else{
          let open=(f===3?1:sample.drive)*gape;
          if(fish.kind===3)open*=1.-.693*smooth(.402,.488,p.x)*smooth(.003,.043,Math.abs(p.z));
          p.y+=open*(.5*sample.side-.26)*(1.-.47*sample.h*+(f!==12));
          p.x-=open*(.177-.138*sample.side);
          if(fish.browse)p.x+=(f===3?1:sample.drive)*.0098*Math.sin(t*Math.PI);
        }
        return p;
     };
     worst=Math.max(worst,bend(lining).distanceTo(bend(outer))*fish.size);
     pairs++;
   }
 }
 console.log(fish.name,{pairs,lips,folds,bad,invalid,worst,vertices:position.count});
 if(pairs<9000||lips<63||folds<60||bad>4||invalid||worst>.00003)throw Error('Check the mouth or gill seam');
}

// Three curved strips of the lower jaw, the two cheeks and the keel
// serve as support points on the granular bed. The chin follows a scoop
// while the rest of the head stays above the actual sand triangles.
import {v,smooth,clamp,mix} from './base.js';
import {plan,muscle} from './profiles.js';
import {scoopAt} from './scoop.js';

const chart=plan(3),{rows}=chart;
const probes=[];
const hinge=chart.muzzle[0],snout=rows.at(-1)[0];
for(let k=0;k<rows.length-1;k++){
 const a=rows[k],b=rows[k+1];
 const count=a[0]>.318?2:1;
 for(let j=0;j<count;j++){
   const at=j/count;
   const [x,top,bot,half]=a.map((v,i)=>mix(v,b[i],at));
   const yaw=smooth(hinge,snout,x);
   for(const f of (x<.171?[0,.56]:[0,.29,.57,.74])){
     const t=Math.sqrt(1.-f*f);
     const line=mix((top+bot)*.5,mix(chart.muzzle[2],chart.muzzle[1],yaw)-.003*Math.sin(yaw*Math.PI),smooth(hinge-.043,hinge,x));
     const y=mix(clamp(line,bot+.14*(top-bot),top-.14*(top-bot)),bot,t);
     const z=muscle(3,x,y,top,bot,half);
     const chin=smooth(.187,.35,x)*smooth(.475,.404,x)*smooth(.061,-.06,y)*smooth(.482,.422,x);
     probes.push([x,y,z,yaw,t,chin]);
   }
 }
}
const point=v();
export function perch(w,p,q,e){
 const seed=w.life.goby.seed;
 const {open:forage}=scoopAt(e);
 const draw=.5+.5*Math.sin(5.91*e+7.36*seed+.526*Math.sin(1.687*e+11.12*seed)+.24*Math.sin(e*.713+3));
 const gape=.0068*(.196+draw)+.0397*forage;
 const s=w.life.goby.size;
 let lift=-1;
 for(const [x,y,z,u,t,chin] of probes){
   const gap=x>.382?-.00051*forage:x>.319?.00041:.00141-.00045*forage;
   const aperture=u*gape*(1.-.693*smooth(.402,.488,x)*smooth(.003,.043,z));
   const height=y-.76*aperture*(1.-.47*t)-chin*(.0021*draw+.0051*forage);
   for(let side=-1;side<=1;side+=2){
     point.set(x-.315*aperture,height,z*side).multiplyScalar(s).applyQuaternion(q).add(p);
     const need=w.reef.sandSkin(point.x,point.z)+gap-point.y;
     // Transfer the load continuously between neighbouring contact
     // points when the fish shifts its weight across a ridge.
     const rim=.00054;
     const amount=Math.max(0,rim-Math.abs(lift-need));
     lift=Math.max(lift,need)+.25*amount*amount/rim;
     if(z<.00001)break;
   }
 }
 // Ease out as the pectorals lift the head for the next gulp.
 const bias=.00115;
 p.y+=Math.max(0,lift)+.25*bias*(1.-Math.min(1.,Math.abs(lift)/bias))**2;
}

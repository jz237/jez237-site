import {v} from './base.js';

// Refresh one group early each frame. Never reuse a test after the
// original 12 mm travel limit, including camera cuts and fast pans.
// Both the origin and its serial belong to the group, not the lens.
export function sightlines(){
 const groups=Array.from({length:8},()=>({eye:v(1000,0,0),serial:0}));
 let phase=0;
 function advance(eye){
   for(let i=0;i<8;i++){
     const g=groups[i],d=g.eye.distanceToSquared(eye);
     if(d>.000144||(i===phase&&d>.000016)){
       g.eye.copy(eye);g.serial++;
     }
   }
   phase=(phase+1)&7;
 }
 return {advance,groups};
}

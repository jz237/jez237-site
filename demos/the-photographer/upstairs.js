import {basic,mat,texture} from './batch.js';
import {random} from './grain.js';
import {room,painted} from './tenants.js';
import {sash} from './joinery.js';
import {breeze,occupy} from './draught.js';
import {roomLens} from './room-lens.js';

// The retained print still provides the brickwork between the bays.
// Cut real holes in it, keeping the UV coordinates of all four edges.
export function openings({crop:[l,t,r],cut,upper=[]},panel){
 const rows=[...new Set([t,cut,...upper.flatMap(a=>a.slice(2))])].sort((a,b)=>a-b);
 const sorted=upper.slice().sort((a,b)=>a[0]-b[0]);
 for(let i=1;i<rows.length;i++){
  const top=rows[i-1],bottom=rows[i];
  let here=l;
  for(const [from,to,a,d] of sorted){
   if(a>=bottom||d<=top)continue;
   if(from>here)panel(here,top,from,bottom,.039,true);
   here=to
  }
  if(here<r)panel(here,top,r,bottom,.039,true)
 }
}

// Noon on the top floor is already bright. On the first one up from the
// street there are still lamps burning. Two tenants have already left.
export async function upstairs(scene,picture){
 const [homes,cloth]=await Promise.all([
  texture('scene/lodgings.webp',false,6),texture('scene/shades.webp',false,5)
 ]);
 const stock={picture,homes:basic(homes),drape:basic(cloth,{alphaTest:.435}),wood:mat(cloth)};
 const motion=[breeze(stock.drape)],lens=roomLens(stock.homes);
 function open(b,name,i,a,y,w,h,cfg,glass){
  const seed=[...name].reduce((s,c)=>31*s+c.charCodeAt(0),427);
  const roll=random((seed+i*3919)>>>0);
  const box={b,name,i,x:a+w*.5,y,w,h,cfg,roll,stock,glass,motion};
  const plan=room(box);
  sash(box,plan);
  painted(box,plan);
  if(plan.lit)occupy(scene,box,plan)
 }
 function project(pick,t,heals,reduce,camera){
  lens(pick);
  for(const fn of motion)fn(t,heals,reduce,camera,pick)
 }
 return {open,project,pin:(src,n)=>stock.pin?.(src,n)}
}

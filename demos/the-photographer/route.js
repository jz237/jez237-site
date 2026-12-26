// Replan against the actual open tears, rolling stock and lamp posts.
import {terminus} from './cracks.js';
const pitch=.46,x0=-10.58,z0=13.8,cols=47,rows=221;
const xAt=id=>x0+(id%cols)*pitch,zAt=id=>z0-Math.floor(id/cols)*pitch;
export function blocked(world,x,z,margin=.24){
 if(z>13.85||Math.abs(x)>10.58||z < -82.23&&z<terminus(x)+.39)return true;
 if(world.street.slips.open(x,z)||world.traffic?.courier?.occupied(x,z,margin))return true;
 if(Math.abs(x)>6.15)for(const ob of world.furniture.obstacles){
  if(Math.abs(z-ob.z)>1.25)continue;
  if((x-ob.x)**2+(z-ob.z)**2<(ob.r+margin)**2)return true
 }
 for(const v of world.vehicles){
  const u=v.userData;
  if(u.onFilm===false)continue;
  if(Math.abs(v.position.z-z)<u.length*.5+margin&&Math.abs(v.position.x-x)<u.width*.5+margin)return true
 }
 return false
}
export function plan(world,here,goal){
 const cell=(x,z)=>Math.round((x-x0)/pitch)+Math.round((z0-z)/pitch)*cols;
 const source=cell(here.x,here.z),to=cell(goal.x,goal.z);
 const size=cols*rows,closed=new Uint8Array(size),cost=new Float32Array(size).fill(Infinity),prev=new Int32Array(size).fill(-1);
 const room=new Int8Array(size),bad=j=>{
  if(!room[j])room[j]=blocked(world,xAt(j),zAt(j),.43)?1:-1;
  return room[j]===1
 };
 const h=j=>Math.hypot(xAt(j)-goal.x,zAt(j)-goal.z);
 const queue=[{id:source,f:0}];cost[source]=0;
 while(queue.length){
  let pick=0;
  for(let n=1;n<queue.length;n++)if(queue[n].f<queue[pick].f)pick=n;
  const id=queue[pick].id;queue[pick]=queue[queue.length-1];queue.pop();
  if(closed[id])continue;
  if(h(id)<1.52){
   const pts=[];
   for(let j=id;j!==source&&j!==-1;j=prev[j])pts.push({x:xAt(j),z:zAt(j)});
   return pts.reverse();
  }
  closed[id]=1;
  const col=id%cols;
  for(const dy of [-1,0,1])for(const dx of [-1,0,1]){
   if(!(dx||dy)||col+dx<0||col+dx>=cols)continue;
   const next=id+dx+dy*cols;
   if(next<0||next>=size||closed[next]||bad(next))continue;
   if(dx&&dy&&bad(id+dx)&&bad(id+dy*cols))continue;
   const score=cost[id]+pitch*(dx&&dy?1.414214:1);
   if(score>=cost[next])continue;
   prev[next]=id;cost[next]=score;queue.push({id:next,f:score+h(next)});
  }
 }
 return null;
}

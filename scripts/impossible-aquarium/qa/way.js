import {outward,currentShot} from './src/pilot.js';
let best=10,position=0;
const prev=v();let last=0;
const bounds=(p)=>[6-p.length(),gap(p),d(p),
 Math.min(...w.plants.items.map(o=>p.distanceTo(o.center)-o.r))];
const critical=()=>[[10],[10],[10],[10]];
const fish=critical(),eyes=critical(),ray=critical();
function update(p,k,t){
  bounds(p).forEach((x,i)=>{if(x<k[i][0])k[i]=[x,t,...pt(p)]})
}
const temp=v(),clock=v();
let speed=[0],turn=[0],image=[0],maxPitch=0,minDist=[8],marks=[],water=[];
const n=60;
for(let i=0;i<=n*30.4;i++){
  const t=i/n;
  const f=outward(t),{pos,aim,fov}=currentShot(t,1.6),dir=aim.sub(pos).normalize();
  update(f,fish,t);
  update(pos,eyes,t);
  let omega=i>0?180/Math.PI*n*prev.angleTo(dir):0;
  let s=clock.distanceTo(f)*n;
  if(omega>turn[0])turn=[omega,t];
  if(s>speed[0]&&i)speed=[s,t];
  if(t<23.8){
   let dist=pos.distanceTo(f);if(dist<minDist[0])minDist=[dist,t];
   for(let j=0;j<=16;j++)update(temp.lerpVectors(pos,f,j/16),ray,t);
   maxPitch=Math.max(Math.abs(dir.y),maxPitch);
  }
  const m=pos.length()-6;
  if(m*last<0)water.push([t,pt(pos)]);
  last=m;
  if(i%(n*2)===0)marks.push([t,round(m),round(omega),round(dir.y),round(gap(f)),round(f.length())]);
  clock.copy(f);prev.copy(dir);
}
console.log({fish,eyes,ray,turn,speed,minDist,maxPitch,water});console.log(marks)

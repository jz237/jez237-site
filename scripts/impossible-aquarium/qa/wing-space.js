import {manta} from './src/manta.js';
const ray=manta(w);
const plantMap=new Map(),step=.08,index=(a,b,c)=>a*65536+256*b+c;
for(const g of w.plants.list){
 let p=g.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
   const a=v().fromBufferAttribute(p,i);if(a.y<0)continue;
   let k=index(Math.floor(a.x/step),Math.floor(a.y/step),Math.floor(a.z/step));
   if(!plantMap.has(k))plantMap.set(k,[]);
   plantMap.get(k).push(a);
 }
}
const pt1=v(),center=ray.fish.position;
let highest=0,worst=[],rock=9,fin=9,bad=[],near=10,record=[],cameraGap=20,intervals=[];
let g=ray.fish.geometry.attributes.position;
for(let j=1;j<=30.84*30;j++){
 const t=j/30;ray.pose(t);
 if(!ray.fish.visible)continue;
 const {pos,aim}=ray.view(t,1.6,false);
 const h=d(pos);if(h<cameraGap){cameraGap=h;record=[pt(pos),t]}
 let max=0,least=100,closer=20;
 for(let i=0;i<g.count;i+=4){
  pt1.fromBufferAttribute(g,i).applyQuaternion(ray.fish.quaternion).add(center);
  let sl=pt1.length();
  if(sl>highest){highest=sl;worst=[pt(pt1),t,i]}
  max=Math.max(max,sl);
  if(pt1.y<2){
    let stone=d(pt1);least=Math.min(least,stone);rock=Math.min(rock,stone);
  }
  near=Math.min(near,pt1.distanceTo(pos));
  if(pt1.y>2.5)continue;
  let a=Math.floor(pt1.x/step),b=Math.floor(pt1.y/step),c=Math.floor(pt1.z/step);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
    let plant=plantMap.get(index(a+i,b+j,c+k));if(!plant)continue;
    for(let x of plant){
     const r=x.distanceTo(pt1);if(r<fin){fin=r;bad=[pt(x),pt(pt1),t]}closer=Math.min(closer,r);
    }
  }
 }
 if(j%30===0)intervals.push([t,pt(center),round(max),round(closer),round(least)]);
}
console.log({highest,worst,closestPlant:Math.min(step,fin),bad,rock,near,cameraGap,record});
if(highest>=5.98||fin<.02||rock<.05||near<.2||cameraGap<.07)throw Error('Check the manta passage');

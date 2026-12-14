// Measure the animated lip seam where both jaws fold into the mouth.
// These centre points come from the same section rings as the shader.
import {gate,forward,smooth} from './src/base.js';
import {closeUp} from './src/closeups.js';
const hz=Number(process.env.HZ)||120,duration=Number(process.env.DURATION)||180;
const names={1:'probe',7:'graze'};
L.groups.length=0; // the inspection camera does not affect the swimmers
let fail=0;
for(const f of L.actors)if(f.browse){
 const k=f.kind,{patch,info}=f.browse;
 const {table,plants}=patch;
 w.foodStudy=k;
 const {position,feature}=f.body.geometry.attributes;
 const lips=[];
 for(const side of [1,-1]){
   let max=-1,tip=null;
   for(let j=0;j<position.count;j++){
     if(feature.getX(j)!==3||feature.getW(j)!==side||feature.getY(j)>.0001)continue;
     const p=v().fromBufferAttribute(position,j);
     if(p.x>max){max=p.x;tip=p}
   }
   lips.push({side,tip,p:v()});
 }
 const tip=v(),previous=v(),old=v(),quat=new T.Quaternion();
 const study=names[k]&&closeUp({w,e:table.first},names[k],true);
 const cameras=[16/9,390/844].map(a=>new T.PerspectiveCamera(44,a,.001,10));
 let turn=0,move=0,speed=0,rock=4,plantsGap=4,wall=4,camGap=4,error=0,count=0,loads=0,shots=0,frame=0,edge=0,missed=0;
 let widest=0,dry=0,lag=0,min=5;
 let minTime=null,mark=null,hit=null;
 const tested=new Set();
 const eye=f.uniforms.socket.value;
 for(let j=0;j<=hz*duration;j++){
   const e=table.first+j/hz;
   const {U}=w;U.time.value=e;U.film.value=table.first;
   L.update(table.first,e,j?1/hz:0,j===0,false);
   const {x,y,z}=f.uniforms.nibble.value;
   const draw=.5+.5*Math.sin(e*(k===1?6.43:5.73)+7.36*f.seed+.526*Math.sin(1.687*e+11.12*f.seed)+.24*Math.sin(e*.713+k));
   const gape=mix((k===1?.0041:.0046)*(.196+draw),y,x);
   for(const lip of lips){
     const {p,side}=lip;
     p.copy(lip.tip);
     p.x+=x*z-(.177-.138*side)*gape;
     p.y+=(.5*side-.26)*gape;
     p.multiplyScalar(f.size).applyQuaternion(f.q).add(f.p);
     rock=Math.min(rock,d(p));
   }
   tip.lerpVectors(lips[0].p,lips[1].p,.5);
   const face=eye.clone().multiplyScalar(f.size).applyQuaternion(f.q).add(f.p);
   if(Math.abs(info.time)<.5/hz+.0000001){
     const h=tip.distanceTo(info.point);
     error=Math.max(error,h);count++;tested.add(info.site);
     if(h>Math.max(.0001,.000005*120/hz)||info.grip<.657)missed++;
   }
   if(Math.abs(info.time+.067)<.5/hz&&gape*f.size>.004)loads++;
   widest=Math.max(widest,gape*f.size);
   if(j){
     const velo=tip.distanceTo(previous)*hz;
     if(velo>speed){speed=velo;mark=[e,info.time,info.site]}
     turn=Math.max(turn,quat.angleTo(f.q)*hz);
     move=Math.max(move,old.distanceTo(f.p)*hz);
   }
   previous.copy(tip);old.copy(f.p);quat.copy(f.q);
   for(const flower of w.plants.items)plantsGap=Math.min(plantsGap,f.p.distanceTo(flower.center)-flower.r);
   if(study&&j%3===0)for(const cam of cameras){
     const pose=study.view(cam.aspect,e,1/hz,false);
     cam.position.copy(pose.pos);cam.lookAt(pose.aim);cam.fov=pose.fov;
     cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
     camGap=Math.min(camGap,d(pose.pos));
     for(const p of [face,tip,info.point]){
       const q=p.clone().project(cam);
       const a=Math.max(Math.abs(q.x),Math.abs(q.y));
       if(a>edge){edge=a;hit=[e,cam.aspect,pt(p),pt(q)]}
       if(a>1)dry++;
       shots++;
     }
   }
   if(!Number.isFinite(edge+gape+speed+move+turn+rock+widest+error))fail++;
 }
 const record={name:f.name,frames:hz*duration+1,count,loads,sites:tested.size,errorMM:error*1000,missed,rock,plantsGap,camGap,edge,hit,dry,shots,speed,mark,move,turn,widest};
 console.log(JSON.stringify(record));
 if(rock<=0||move>.72||turn>7||!count||!loads||error>.00015||missed||dry||camGap<=0||plantsGap<=.08)fail++;
}
if(fail)process.exitCode=1;

// A share link is self-contained. Framing lives after the # so the web
// server never sees it. No cookies, pointer history, image upload or database.
import {v} from './base.js';
import {mealViews,mealAt} from './forage.js';
import {closeUp} from './closeups.js';
import {feature,runningTime,storyTime} from './programme.js';
import {bendChain} from './spine.js';
const lightKeys=['day','exposure','stars','flash','glow','reveal','surge','accent','amber','moon','uMono'];
const swims=['finPhase','speed','bend','brake','finBeat','effort','tailLag'];
const site='https://jez237.com/demos/impossible-aquarium/';
const tag='#photo=';
const bounds=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
const directions=(a,m)=>a.length===3&&a.every(x=>bounds(x,-m,m));
const cameraLen=12,sceneLen=8+lightKeys.length+3;
const cast=6;

export function viewLink(app,pose,aspect,ev){
 const {w,sky}=app,{U}=w;
 const lens=[...pose.pos.toArray(),...pose.aim.toArray(),pose.fov,pose.focus,pose.iris,pose.shift||0,aspect,ev];
 const world=[app.t,U.time.value,U.film.value,w.roam,app.after==null?-1:app.e-app.after,
    sky.mode==='local'||sky.mode==='set'?sky.minutes:-1,app.manual??-1,app.mode==='play'?1:0,
    ...lightKeys.map(k=>U[k].value),...U.sun.value.toArray()];
 // Preserve the foreground swimmers, including their fin and tail beats.
 // The rest of the school is rebuilt from the independent world clock.
 const chars=w.life.portraits.flatMap(f=>[...f.p.toArray(),...f.q.toArray(),...swims.map(k=>f.uniforms[k].value)]);
 const extras=w.encounters?.snapshot()||[];
 // A postcard may catch a plume halfway out. Record only the few
 // active animals after the ten encounter values.
 const folded=w.garden.spirals.snapshot(U.time.value);
 if(folded.length&&extras.length===10)extras.push(...folded.slice(0,186));
 // Keep earlier links readable. A feeding photograph also records
 // which animal was at the ledge, including when the film was paused.
 const feeding=w.foodStudy||mealAt(app.note);
 // Store a single deflection for the host and the outcome of this
 // catch. Neither value contains a gesture position.
 const host=[U.hearth.value.w,+w.hosts.meal.state.missed];
 // A retreat can move across several tiers. Store only the
 // extensions of the two grids of tissue, without a touch location.
 const shelves=U.reflex.value.flatMap(m=>m.toArray());
 const moving=shelves.some(x=>x>.00001);
 const frill=U.frill.value.toArray(),feather=frill.some(x=>x>.00001);
 // The last nine numbers describe the fan's bend. Leave enough
 // room for short links even with many folded worms elsewhere.
 const sense=w.doris?.snapshot(U.time.value)||[],shy=sense.length===16;
 if((shy||feather)&&extras.length>178)extras.length=178;
 // Age and extension of each sensory organ keep even a half-open
 // gill plume reproducible. No touch coordinates are kept.
 if(shy&&extras.length>160)extras.length=160;
 const floats=[...world,...chars,feeding||0,...host,...(moving||feather||shy?shelves:[]),...(feather||shy?frill:[]),...sense,...extras];
 // Keep only complete worm records when a crowded scene would
 // otherwise push a photo link past 2,000 characters.
 while(floats.length>340)floats.length-=3;
 const a=new Uint8Array(1+8*lens.length+4*floats.length),dv=new DataView(a.buffer);
 a[0]=64+(feature?32:16)+(shy?8:feather?7:moving?6:5);
 lens.forEach((x,i)=>dv.setFloat64(1+8*i,x,true));
 floats.forEach((x,i)=>dv.setFloat32(1+8*lens.length+4*i,x,true));
 return site+tag+btoa(String.fromCharCode(...a)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
}

export function readLink(hash){
 if(!hash.startsWith(tag))return;
 const key=hash.slice(tag.length);
 if(key.length>1960||!/^[a-zA-Z0-9_-]+$/.test(key))return;
 try{
   const a=Uint8Array.from(atob(key.replaceAll('-','+').replaceAll('_','/')),s=>s.charCodeAt(0));
   // Version 1 keeps working with the direct, film and guide links already shared.
   // The extra bit extends the cast while retaining the existing
   // independent short/feature clock and accessory version fields.
   const black=a[0]>=85&&a[0]<=88||a[0]>=101&&a[0]<=104;
   if(black)a[0]-=64;
   const longPhoto=a[0]>=37&&a[0]<=40;
   if(longPhoto)a[0]-=16;
   const trailing=a[0]>=21&&a[0]<=24;
   if(trailing)a[0]-=16;
   const actors=black?9:a[0]>=4?8:cast;
   const animalLen=7+(a[0]===1?4:trailing?swims.length:6);
   const begin=1+cameraLen*8,need=begin+4*(sceneLen+animalLen*actors);
   if((a[0]<1||a[0]>8)||a.length<need||(a.length-begin)%4)return;
   const d=new DataView(a.buffer);
   const lens=Array.from({length:cameraLen},(_,i)=>d.getFloat64(1+i*8,true));
   const state=Array.from({length:(a.length-begin)/4},(_,i)=>d.getFloat32(begin+i*4,true));
   if(!lens.every(Number.isFinite)||!state.every(Number.isFinite))return;
   const [fov,focus,iris,shift,aspect,ev]=lens.slice(6);
   const pos=v(...lens.slice(0,3)),aim=v(...lens.slice(3,6));
   const [at,e,story,roam,after,minutes,manual,play]=state;
   const t=longPhoto===feature?at:feature?runningTime(at):story;
   if(!directions(pos.toArray(),35)||!directions(aim.toArray(),100)||pos.distanceTo(aim)<.0001||
      !bounds(fov,.25,122)||!bounds(focus,.001,120)||!bounds(iris,0,3)||Math.abs(shift)>2||!bounds(aspect,.08,12)||Math.abs(ev)>3)return;
   if(!bounds(at,0,longPhoto?1800:600)||!bounds(story,0,600)||!bounds(e,0,1e8)||!bounds(roam,0,1)||!bounds(after,-1,e)||
       !bounds(minutes,-1,1440)||!bounds(manual,-1,1)||!bounds(play,0,1))return;
   const lighting=state.slice(8,8+lightKeys.length);
   const sun=v(...state.slice(sceneLen-3,sceneLen));
   if(!lighting.every((x,i)=>bounds(x,0,i===1?3:1.01))||!bounds(sun.length(),.99,1.01)||sun.y<.42)return;
   const fish=[];
   for(let i=0;i<actors;i++){
     const k=sceneLen+animalLen*i;
     const p=state.slice(k,k+3),q=state.slice(k+3,k+7),motion=state.slice(k+7,k+animalLen);
     if(!directions(p,6.1)||!bounds(Math.hypot(...q),.99,1.01)||Math.abs(motion[0])>2e9||
       !motion.slice(1,4).every(x=>Math.abs(x)<3)||motion.length>4&&(!bounds(motion[4],0,6.284)||!bounds(motion[5],0,1.101))||trailing&&!bounds(motion[6],-.75,.75))return;
     fish.push({p,q,motion});
   }
   const first=sceneLen+actors*animalLen;
   const feeding=a[0]>=3?state[first]:0;
   if(![0,1,7].includes(feeding))return;
   const [pressure,missed]=a[0]>=5?state.slice(first+1,first+3):[0,0];
   if(!bounds(pressure,0,1.55)||![0,1].includes(missed))return;
   const shelves=a[0]>=6?state.slice(first+3,first+21):[];
   if(a[0]>=6&&(shelves.length!==18||!shelves.every(x=>bounds(x,0,1.55))))return;
   const frill=a[0]>=7?state.slice(first+21,first+30):[];
   if(a[0]>=7&&(frill.length!==9||!frill.every(x=>bounds(x,0,1.55))))return;
   const sense=a[0]===8?state.slice(first+30,first+46):[];
   if(a[0]===8&&(sense.length!==16||!bounds(sense[0],0,6.801)||!sense.slice(1).every(x=>bounds(x,0,1))))return;
   const extras=state.slice(first+(a[0]===8?46:a[0]===7?30:a[0]===6?21:a[0]===5?3:a[0]>=3?1:0));
   if(!extras.every(x=>Math.abs(x)<=1e9))return;
   const folded=a[0]>=4?extras.slice(10):[];
   if(folded.length%3)return;
   for(let i=0;i<folded.length;i+=3){
      if(!Number.isInteger(folded[i])||!bounds(folded[i],0,2047)||!bounds(folded[i+1],0,7)||!bounds(folded[i+2],0,1))return;
   }
   return {pose:{pos,aim,fov,focus,iris,shift},aspect,ev,t,e,story,roam,after,minutes,manual,play,lighting,sun,fish,extras,folded,feeding,pressure,missed,shelves,frill,sense};
 }catch{return}
}
export function applyView(app,shot){
 const {w,sky}=app,{U}=w;
 app.pose=shot.pose;app.t=shot.t;app.e=shot.e;app.mode='pause';app.custom=true;app.draw=false;
 app.intro=shot.story===32&&app.t===0;
 app.note=storyTime(shot.t)!==shot.story&&!app.intro?shot.story:null;
 w.foodStudy=shot.feeding||0;
 if(w.foodStudy){
   const name=w.foodStudy===7?'graze':'probe';
   app.note=mealViews[name];app.study=closeUp(app,name,true);
 }
 if(shot.minutes>=0)sky.use('set',shot.minutes,true);
 else if(shot.manual>=0){sky.use('manual');app.manual=shot.manual}
 else sky.use('film');
 app.after=w.finalSwim=shot.after<0?undefined:shot.e-shot.after;
 w.roam=shot.roam;lightKeys.forEach((k,i)=>U[k].value=shot.lighting[i]);
 U.sun.value.copy(shot.sun).normalize();
 U.dissolve.value=0;
 w.view(app.pose);
 w.life.update(shot.story,shot.e,0,true,!!shot.play);
 w.life.portraits.forEach((f,i)=>{
   if(!shot.fish[i])return;
   const {p,q,motion}=shot.fish[i];
   f.p.fromArray(p);f.q.fromArray(q).normalize();
   f.heading.set(1,0,0).applyQuaternion(f.q);
   motion.forEach((x,j)=>f.uniforms[swims[j]].value=x);
   if(motion.length<7)f.uniforms.tailLag.value=f.uniforms.bend.value;
   f.phase=motion[0];f.paddle=f.uniforms.finBeat.value;
   bendChain(f);
 });
 w.garden.sway.cycle(shot.e,true);
 U.hearth.value.w=shot.pressure||0;
 if(shot.frill?.length)U.frill.value.fromArray(shot.frill);
 if(shot.shelves?.length)U.reflex.value.forEach((m,i)=>m.fromArray(shot.shelves,9*i));
 w.hosts?.contact();w.hosts?.meal.update(shot.e,true,!!shot.missed);
 w.garden.spirals.recall(shot.folded||[],shot.e);
 w.doris?.recall(shot.sense||[],shot.e);
 if(shot.story===600)app.guide?.recall();
 w.encounters?.recall(shot.extras,sky);
}

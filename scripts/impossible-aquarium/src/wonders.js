import {v,up,clamp,smooth,damp} from './base.js';
import {stations,closeUp} from './closeups.js';
import {frame} from './film.js';

// The ambient camera consults the living reef each time it changes its
// subject. Exhaust a bag before replenishing it, with a rolling exclusion
// across the join. The film time and the animals' clock remain independent.
const scenes={
 achilles:'Achilles tang',idol:'Moorish idol',flame:'Flame angelfish',gramma:'Royal gramma',
 mandarin:'Mandarin dragonet',jawfish:'At the burrow',black:'Black tang',pair:'Anemonefish',
 probe:'Copperband feeding',graze:'Grazing the ledge',cleaner:'Cleaning station',goby:'Sand sifter',
 harlequin:'Harlequin shrimp',eels:'Garden eels',feathers:'Feather dusters',spirals:'Christmas tree worms',
 buttons:'Button polyps',stars:'Brittle stars',pods:'Under a brittle star',wall:'The living wall',anemone:'In the current',
 shelves:'Rose coral',mantle:'Sea slug',urchin:'Between the spines',lace:'Sea fan',torch:'Torch coral'
};
const miniature={shelves:'The rose shelf',branches:'Staghorn forest',tentacles:'Anemone garden',lace:'Sea fan polyps'};

function staghorn(w){
 // Locate an exposed colony bordering the central channel. Navigate a
 // corridor between two of its highest tips, clear of neighbouring arms.
 let best=-Infinity,route;
 for(const patch of w.plants.list){
   const m=patch.userData.mouths;
   if(!m||m.length<12)continue;
   const tips=[];
   let top=-Infinity;
   for(let i=0;i<m.length;i+=6){
     top=Math.max(top,m[i+1]);
     if(m[i+4]>.41)tips.push(v().fromArray(m,i));
   }
   if(top<-.74)continue;
   const crest=tips.filter(p=>p.y>=top-.042);
   for(const a of crest){
     if(a.y<top-.021)continue;
     for(const b of crest){
       if(b.y<top-.027)continue;
       const width=a.distanceTo(b);
       if(width<.066||width>.12)continue;
       const c=a.clone().lerp(b,.5),axis=b.clone().sub(a);axis.y=0;axis.normalize();
       const side=v().crossVectors(axis,up);
       if(side.z<0)side.negate();
       let gap=width*.5;
       for(const p of crest){
         if(p.y<c.y-.042)continue;
         const q=p.clone().sub(c);
         q.addScaledVector(side,-clamp(q.dot(side),-.054,.054));
         gap=Math.min(gap,q.length());
       }
       const score=gap*32-1.1*Math.abs(c.x+.82)-Math.abs(c.z)-Math.abs(c.y-.18);
       if(score>best&&w.reef.distance(c.x,c.y,c.z)>.1){route={c,axis,side};best=score}
     }
   }
 }
 return route;
}
export function wonders(app,id){
 const {w}=app,tiny=id==='tiny',titles=tiny?miniature:scenes;
 const keys=Object.keys(titles),seen=new Set(),history=[];
 let subject='',shot,start,end,step=-1,skip=false,route;
 let yaw=0,pitch=0,lift=0,pan=0,zoom=1,power=1;
 const api={id,start:app.e,label:tiny?'Impossible scale':'Endless',perch:tiny,roaming:!tiny,cue,view,next(){skip=true}};
 if(tiny){
   route=staghorn(w);
   if(!route)keys.splice(keys.indexOf('branches'),1);
   api.look=(dx,dy)=>{
     yaw=clamp(yaw-dx*2/innerWidth,-.85,.85);
     pitch=clamp(pitch+dy*2/innerHeight,-.65,.65);
   };
   api.zoom=d=>{power=clamp(power*Math.exp(-d),.48,1.36)};
 }
 function score(key,e){
   const f=w.life[key];
   let n=Math.random();
   if(f?.vel)n+=.28*smooth(.13,.46,f.vel.length());
   if(key==='graze'||key==='probe')n+=1.15*(key==='graze'?w.life.lemon:w.life.copper).browse.info.weight;
   if(key==='spirals'&&w.garden.spirals.animals.some(a=>e-a.start<3))n+=1.2;
   if(key==='pair'&&w.hosts.meal.state.food.visible)n+=1.3;
   if(key==='cleaner')n+=.66*smooth(.001,.05,w.station.cleaner.vel?.length()||0);
   if(key==='jawfish'&&(e+4.2)%17.6>10)n-=.7;
   if(key==='eels'&&w.pools.school.distanceTo(w.life.mandarin.p)<.7)n+=.49;
   return n;
 }
 function choose(e){
   if(tiny)return keys[++step%keys.length];
   if(seen.size===keys.length)seen.clear();
   let best=-Infinity,chosen;
   for(const key of keys){
     if(seen.has(key)||history.includes(key))continue;
     const value=score(key,e);
     if(value>best){chosen=key;best=value}
   }
   seen.add(chosen);history.push(chosen);if(history.length>7)history.shift();
   return chosen;
 }
 function cue(e){
   if(!subject||skip||e>=end){
     if(subject)app.slowCut();
     subject=choose(e);api.subject=subject;api.title=titles[subject];
     skip=false;start=e;end=e+(tiny?18:15+Math.random()*14)*(app.reduced?1.6:1);
     shot=subject in stations?closeUp(app,subject,true,true):null;
     yaw=pitch=lift=pan=0;zoom=power=1;
   }
   // Never carry the film's opening fade into a daylight observation.
   return tiny?183.61:subject==='mantle'?155:shot.cue(e);
 }
 function view(aspect,e,dt,reduced){
   if(!tiny)return shot.view(aspect,e,dt,reduced);
   const t=smooth(-.08,1.08,(e-start)/(end-start));
   const u=(t*2-1)*(reduced?.25:1),arc=Math.cos(u*Math.PI*.5);
   let eye,aim;
   if(subject==='tentacles'){
     eye=w.hosts.frame(v(),.152*u,-.033+.054*arc,.323-.053*arc);
     aim=w.hosts.frame(v(),.082*u+.029,.032,.144);
   }else if(subject==='branches'){
     const {c,axis,side}=route;
     eye=c.clone().addScaledVector(side,-.032*u).addScaledVector(up,.019-.036*arc);
     aim=c.clone().addScaledVector(axis,.047).addScaledVector(up,-.028).addScaledVector(side,-.007);
   }else if(subject==='shelves'){
     eye=v(-.2589+.001*arc,-1.011-.00187*u,-.449+.006*u);
     aim=v(-.23589,-1.0055-.00177*u,-.445+.007*u);
   }else{
     const p=shot.view(aspect,e,dt,reduced);
     aim=p.aim;eye=p.pos.lerp(aim,.12+.21*arc);eye.z+=.0037*u+.0014;
   }
   pan=damp(pan,yaw,7,dt);lift=damp(lift,pitch,7,dt);zoom=damp(zoom,power,7,dt);
   const direction=aim.clone().sub(eye),span=direction.length();
   direction.applyAxisAngle(up,pan).applyAxisAngle(v().crossVectors(direction,up).normalize(),lift);
   const p=frame(eye,eye.clone().add(direction),clamp(57*zoom*Math.max(1,Math.pow(.97/aspect,.65)),29,108),.08,span);
   p.near=.00021;
   return p;
 }
 return api;
}

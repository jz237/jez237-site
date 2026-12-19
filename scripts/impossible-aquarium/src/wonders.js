import {params,rng,v,up,clamp,smooth,damp} from './base.js';
import {eventScore,clinic,planktonRun} from './current.js';
import {stations,closeUp} from './closeups.js';
import {studies,study} from './fieldwork.js';
import {frame} from './film.js';

// The ambient camera consults the living reef each time it changes its
// subject. Exhaust a bag before replenishing it, with a rolling exclusion
// across the join. The film time and the animals' clock remain independent.
const fixed=params.has('tourSeed'),random=fixed?rng(Number(params.get('tourSeed'))||237):Math.random;
const scenes={
 achilles:'Achilles tang',idol:'Moorish idol',flame:'Flame angelfish',gramma:'Royal gramma',
 mandarin:'Mandarin dragonet',jawfish:'At the burrow',black:'Black tang',pair:'Anemonefish',
 probe:'Copperband feeding',graze:'Grazing the ledge',cleaner:'Cleaning station',goby:'Sand sifter',
 harlequin:'Harlequin shrimp',eels:'Garden eels',feathers:'Feather dusters',spirals:'Christmas tree worms',
 buttons:'Button polyps',stars:'Brittle stars',pods:'Under a brittle star',wall:'The living wall',anemone:'In the current',
 shelves:'Rose coral',mantle:'Sea slug',urchin:'Between the spines',lace:'Sea fan',torch:'Torch coral',tang:'Regal tang',clam:'Maxima clam',comb:'Comb jelly',silver:'Silversides',yellow:'Yellow tang',copperband:'Copperband',offering:'A meal for two'
};
const miniature={shelves:'The rose shelf',branches:'Staghorn forest',tentacles:'Anemone garden',lace:'Sea fan polyps',stars:'Striped arms',pods:'The amphipod trail',feathers:'Feather grove',buttons:'Button garden',spirals:'Twin spirals',clam:'The mantle edge'};

const coupled={graze:'yellow',probe:'copperband',cleaner:'tang',jawfish:'goby',gramma:'wall',stars:'pods',pods:'stars',pair:'anemone',anemone:'pair',offering:'pair'};
const dark={den:'Octopus at the den',moray:'Snowflake moray',sunburst:'Feeding sun coral',lanterns:'Flashlight fish',buttons:'Fluorescent garden',stars:'Brittle stars',pods:'Night foragers',comb:'Comb jelly',lace:'Sea fan at night',pair:'In the anemone'};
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
       if(score>best&&w.reef.distance(c.x,c.y,c.z)>.1){
         // Look into the stand, away from the open edge of the colony.
         const centre=patch.geometry.boundingSphere?.center;
         if(centre&&axis.dot(centre.clone().sub(c))<0)axis.negate();
         route={c,axis,side};best=score;
       }
     }
   }
 }
 return route;
}
export function wonders(app,id,first=null){
 const {w}=app,tiny=id==='tiny',night=id==='night',titles=tiny?miniature:night?dark:id==='endless'?{...scenes,...studies,shoal:'Lyretail anthias',release:'Spawning ledge',flyby:'Above the channel',den:'Octopus at the den',moray:'Snowflake moray',moult:'A new shell'}:scenes;
 const spare=v(),boom=v(),axis=v();
 const keys=Object.keys(titles),seen=new Set(),history=[];
 if(night&&keys.includes(first))keys.push(...keys.splice(0,keys.indexOf(first)));
 let cycle=0,drift=1,arcPhase=0;
 let subject='',shot,start,end,step=-1,skip=false,route;
 const visits=Object.create(null);
 let approach=0,lap=0;
 let upcoming=null,second=null,warming=null,loading=false,lastWarm=0,stabilize,hostSoon=false;
 let yaw=0,pitch=0,lift=0,pan=0,zoom=1,power=1;
 const api={id,start:app.e,get size(){return keys.length},label:tiny?'Impossible scale':night?'Night reef':id==='saver'?'Screensaver':'Endless',perch:tiny,roaming:!tiny,cue,view,next(){skip=true}};
 if(tiny){
   route=w.branchRoute??=staghorn(w);
   if(!route)keys.splice(keys.indexOf('branches'),1);
   api.look=(dx,dy)=>{
     yaw=clamp(yaw-dx*2/innerWidth,-.85,.85);
     pitch=clamp(pitch+dy*2/innerHeight,-.65,.65);
   };
   api.zoom=d=>{power=clamp(power*Math.exp(-d),.48,1.36)};
 }
 if(night){
   let dx=0,dy=0,auto=true,gain=1;
   const d=v(),across=v(),high=v(),target=v();
   api.aim=(x,y)=>{dx=x*2-1;dy=1-y*2;auto=false};
   api.look=(x,y)=>{dx=clamp(dx+x*.015,-1,1);dy=clamp(dy-y*.015,-1,1);auto=false};
   api.zoom=x=>{gain=clamp(gain*Math.exp(x),.22,2.3)};
   api.beam=(p,dt,snap)=>{
     const u=w.U.diveLight.value;
     d.subVectors(p.aim,p.pos).normalize();
     across.crossVectors(d,up).normalize();high.crossVectors(across,d);
     const h=Math.tan(p.fov*Math.PI/360);
     if(auto){dx=.23*Math.sin(app.e*.38);dy=.16*Math.cos(app.e*.26)}
     d.addScaledVector(across,h*w.camera.aspect*dx).addScaledVector(high,h*dy);
     target.set(u.x,u.y,u.z);
     if(!snap&&u.w>0&&target.dot(d)>.66)d.lerp(target,Math.exp(-dt*12.2));
     d.normalize();u.set(d.x,d.y,d.z,gain);
   };
 }
 function score(key,e,arrival){
   if(fixed)return random();
   const f=w.life[key];

   // Match the fly-by to the next pass and reserve the darker part
   // of the tide for the more secretive inhabitants.
   const phase=arrival%443;
   if(key==='flyby'){
     const age=w.encounters.ray.age+arrival-e;
     return age>=-19&&age<=15?9:-3;
   }
   if(key==='moray'||key==='den')return phase>=213&&phase<279?5+random():-.53;
   if(key==='moult'){
     const time=clinic(arrival);
     return time>32&&time<105&&phase>280&&phase<396?5:-2;
   }
   if(key==='shoal'&&planktonRun(arrival+12)<24)return 14;
   if(key==='shoal')return arrival%173>=29&&arrival%173<60?10:-4;
   if(key==='release')return arrival%443>=173&&arrival%443<=242?10:-4;
   if(Object.hasOwn(studies,key)&&arrival<90)return -1;
   let n=random()+eventScore(key,arrival);
   if(f?.vel)n+=.28*smooth(.13,.46,f.vel.length());
   if(key==='graze'||key==='probe')n+=1.15*(key==='graze'?w.life.lemon:w.life.copper).browse.info.weight;
   if(key==='spirals'&&w.garden.spirals.animals.some(a=>e-a.start<3))n+=1.2;
   if(key==='pair'&&w.hosts.meal.state.food.visible)n+=1.3;
   if(key==='cleaner')n+=.66*smooth(.001,.05,w.station.cleaner.vel?.length()||0);
   if(key==='jawfish'&&(e+4.2)%17.6>10)n-=.7;
   if(key==='eels'&&w.pools.school.distanceTo(w.life.mandarin.p)<.7)n+=.49;
   return n;
 }
 function choose(e,arrival=subject&&!skip?end:e,previous=subject){
   if(tiny||night)return keys[++step%keys.length];
   if(seen.size===keys.length){seen.clear();cycle++}
   let best=-Infinity,chosen;
   for(const key of keys){
     if(seen.has(key)||history.includes(key))continue;
     const value=score(key,e,arrival)+(key===coupled[previous]?3:0);
     if(value>best){chosen=key;best=value}
   }
   seen.add(chosen);history.push(chosen);if(history.length>Math.min(18,keys.length-1))history.shift();
   return chosen;
 }
 function plan(key){
   if(Object.hasOwn(studies,key)&&!Object.hasOwn(stations,key)){
     if(key==='grove')w.branchRoute??=staghorn(w);
     return {key,lens:study(app,key,cycle)};
   }
   if(key==='moult')return {key,lens:closeUp(app,'cleaner',true,true)};
   if(key==='den'||key==='moray'||key==='flyby'){
     let at;
     return {key,lens:{begin(e){at=e},cue(){return 174.94},view(aspect,e){
       if(key==='den')return w.encounters.den.viewpoint(aspect);
       if(key==='moray')return w.pools.eel.view(aspect,e);
       return w.encounters.ray.view(at==null?5:clamp(3+e-at,3,29.97),aspect,app.reduced);
     }}};
   }
   if(key==='shoal'||key==='release'){
     const shoal=key==='shoal';
     return {key,lens:{begin(){},cue(){return shoal?165:183},view(aspect,e){
       if(!shoal)return w.encounters.spawn.view(aspect);
       const eye=v(-1.62+.07*Math.cos(e*.17),1.43,2.91),aim=v(-2.12,1.19,1.72);
       return frame(eye,aim,clamp(49/aspect,44,86),.134,eye.distanceTo(aim));
     }}};
   }
   return {key,lens:Object.hasOwn(stations,key)?closeUp(app,key,true,true):null};
 }
 // In a fresh Endless visit the second view falls inside the
 // feeding window. That wide angle uses several materials that are
 // absent from the narrow portraits. Submit it once at 8 × 8.
 if(id==='endless')api.feedingView=()=>plan('shoal').lens.view(w.camera.aspect,40);
 function schedule(key){
   const item=plan(key);
   let span=(tiny?24:night?28:32+random()*17)*(app.reduced?1.6:1);
   if(id==='endless'&&['probe','graze','pair','moray','cleaner','comb','offering'].includes(key))span=Math.max(span,43.5);
   item.lap=Math.floor(step/keys.length);
   item.span=key==='flyby'?26.85:span;
   return item;
 }
 function prime(item,e){
   const a=w.camera.aspect;
   let p;
   if(item.lens)p=item.lens.view(a,e,0,app.reduced);
   else if(item.key==='branches')p=frame(route.c.clone().addScaledVector(route.side,.032).addScaledVector(up,.019),route.c.clone().addScaledVector(route.axis,.047),60);
   else if(item.key==='tentacles')p=frame(w.hosts.frame(v(),-.152,-.033,.323),w.hosts.frame(v(),-.053,.032,.144),60);
   else if(item.key==='shelves')p=frame(v(-.2589,-1.01,-.455),v(-.23589,-1.004,-.452),60);
   warming=item;hostSoon=p&&p.pos.distanceToSquared(w.hosts.root)<2.88;
   if(p){w.anticipate(p);loading=true;lastWarm=e}
 }
 function cue(e){
   const left=end-e;
   if(subject&&!skip&&left<(tiny?20:23)&&left>.55&&w.canWarm!==false){
     if(!upcoming)upcoming=schedule(choose(e));
     if(!warming)prime(upcoming,e);
     else if(loading){
       if(e-lastWarm>.048){lastWarm=e;loading=w.warmNext()}
     }else if(hostSoon&&left>2){
       hostSoon=w.hosts.arms.prepare();
     }else if(!second&&left>2&&(tiny||id==='endless')){
       // Reserve the following shot after the nearest view has finished
       // uploading. Roll the reservation forward at each camera cut.
       second=schedule(choose(e,end+upcoming.span,upcoming.key));
       prime(second,e);
     }
   }
   if(!subject||skip||e>=end){
     const next=upcoming||schedule(choose(e));
     if(subject)app.slowCut(!skip&&coupled[subject]===next.key&&!app.reduced);
     subject=next.key;lap=next.lap;api.subject=subject;
     approach=visits[subject]||0;
     visits[subject]=(approach+1)%4;api.title=titles[subject];
     skip=false;start=e;end=e+next.span;
     if(id==='endless'){
       drift=random()<.5?-1:1;
       arcPhase=1.29*random()-.645;
     }
     shot=next.lens;
     if(shot)shot.begin(e);
     upcoming=second;second=warming=null;loading=false;stabilize=null;api.since=e;
     yaw=pitch=lift=pan=0;zoom=power=1;
   }
   // Never carry the film's opening fade into a daylight observation.
   return night?174.94:tiny?183.61:subject==='mantle'?155:shot.cue(e);
 }
 function view(aspect,e,dt,reduced){
   if(night){
     if(subject==='den')return w.encounters.den.viewpoint(aspect);
     if(subject==='moray')return w.pools.eel.view(aspect,e);
     if(subject==='sunburst'){
       const p=w.night.polyps.sites[0].tip;
       return frame(p.clone().add(v(.214,.053,.096)),p.clone(),49,.12,.241);
     }
     if(subject==='lanterns'){
       const drift=reduced?0:Math.sin((e-start)*.223);
       const eye=v(.129+.14*drift,-2.273+.048*drift,3.071+.091*drift);
       const aim=v(.079,-2.237,2.276);
       return frame(eye,aim,clamp(46/aspect,37,81),.119,eye.distanceTo(aim));
     }
   }
   if(!tiny){
     const p=shot.view(aspect,e,dt,reduced);
     if(!reduced&&subject!=='flyby'&&subject!=='den'&&subject!=='moray'){
       const t=(e-start)/(end-start),d=p.aim.distanceTo(p.pos);
       // Keep each approach fixed through the cut, even when both
       // following subjects have already entered the warm-up queue.
       const u=Math.sin(t*Math.PI),angle=drift*(approach%2?-.097:.107)*Math.sin(t*5.4+arcPhase+approach*1.57)*u;
       const push=(approach===1?-.036:approach===2?.058:approach===3?.086:.109)*u*u;
       const z=spare.copy(p.pos).sub(p.aim).applyAxisAngle(up,angle);
       z.multiplyScalar(1.-push);z.y+=.039*d*u*Math.sin(t*6.28+arcPhase+approach*1.57);z.add(p.aim);
       const room=d>.12?smooth(.014,.115,w.reef.distance(z.x,z.y,z.z))*smooth(-.036,-.153,w.gap(z)):1;
       p.pos.lerp(z,room);
       p.focus*=1.-push*room;
       // Smooth the camera arm, independently of the swimmer’s beating
       // head and fins. Keep the aim on the moving subject.
       if(w.life[subject]?.p&&d>.127&&dt>0){
         const arm=boom.copy(p.pos).sub(p.aim);
         if(!stabilize)stabilize=arm.clone();
         stabilize.lerp(arm,1-Math.exp(-dt*5.8)).setLength(arm.length());
         z.copy(stabilize).add(p.aim);
         const weight=smooth(.038,.136,w.reef.distance(z.x,z.y,z.z))*smooth(-.034,-.138,w.gap(z));
         p.pos.lerp(z,weight);
       }
     }
     return p;
   }
   const t=smooth(-.08,1.08,(e-start)/(end-start));
   const u=(t*2-1)*(reduced?.25:1)*(lap%2?-1:1),arc=Math.cos(u*Math.PI*.5);
   let eye,aim;
   if(subject==='tentacles'){
     eye=w.hosts.frame(v(),.152*u,-.033+.054*arc,.323-.053*arc);
     aim=w.hosts.frame(v(),.082*u+.029,.032,.144);
   }else if(subject==='branches'){
     const {c,axis,side}=route;
     eye=c.clone().addScaledVector(side,-.039*u).addScaledVector(up,.039-.029*arc);
     aim=c.clone().addScaledVector(axis,.046).addScaledVector(up,-.021).addScaledVector(side,-.003);
   }else if(subject==='shelves'){
     eye=v(-.2589+.001*arc,-1.011-.00187*u,-.449+.006*u);
     aim=v(-.23589,-1.0055-.00177*u,-.445+.007*u);
   }else if(subject!=='lace'){
     const p=shot.view(aspect,e,dt,reduced);
     aim=p.aim;
     const distance=p.pos.distanceTo(aim);
     eye=p.pos.sub(aim).applyAxisAngle(up,.26*u).multiplyScalar(1.-(subject==='pods'?.16:.29)*arc).add(aim);
     eye.y+=distance*.037*u;
   }else{
     const p=shot.view(aspect,e,dt,reduced);
     aim=p.aim;eye=p.pos.lerp(aim,.12+.21*arc);eye.z+=.0037*u+.0014;
   }
   pan=damp(pan,yaw,7,dt);lift=damp(lift,pitch,7,dt);zoom=damp(zoom,power,7,dt);
   const direction=spare.copy(aim).sub(eye),span=direction.length();
   direction.applyAxisAngle(up,pan).applyAxisAngle(axis.crossVectors(direction,up).normalize(),lift);
   const p=frame(eye,eye.clone().add(direction),clamp(57*zoom*Math.max(1,Math.pow(.97/aspect,.65)),29,108),.08,span);
   if(!reduced){
     // Rack focus once from the near rim to the centre, give it
     // time to settle and drift back as the camera leaves the colony.
     const settle=subject==='pods'||subject==='stars'?.28:subject==='tentacles'?.51:.41;
     const pull=smooth(.055,settle,t)-smooth(.73,.987,t);
     const depth=subject==='branches'?.23:subject==='shelves'?.133:subject==='tentacles'?.094:.071;
     const rack=(pull-.53)*depth;
     p.focus=span*(1.+rack*(subject==='pods'?.43:1));p.iris=subject==='branches'?.124:.108;
   }
   p.near=.00021;
   return p;
 }
 return api;
}

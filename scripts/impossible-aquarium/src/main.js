import * as T from 'three';
import {filaments} from './filaments.js';
import {notice} from './current.js';
import {passage} from './passage.js';
import {runningTime,storyTime,feature} from './programme.js';
import {makeStudies} from './studies.js';
import {stage} from './renderer.js';
import {v,params,clamp,cameraPose,smooth,mix,damp} from './base.js';
import {scatter,settlersCache} from './fragments.js';
import {partnership} from './hosts.js';
import {reefLife,grow} from './garden.js';
import {nursery,transplant,reservations,ledgeModels,buildBeach,detailMaps} from './nursery.js';
import {geology} from './geology.js';
import {wonders} from './wonders.js';
import {visitors} from './visitors.js';
import {pearl} from './pearl.js';
import {remembering} from './memory.js';
import {nocturne} from './night.js';
import {forest} from './forest.js';
import {station} from './shrimp.js';
import {tidepools} from './tidepools.js';
import {newcomers} from './newcomers.js';
import {residents} from './life.js';
import {cues,daylight,director,reducedView,cover,drifting,blend,end,cuts,chapters} from './film.js';
import {plankton} from './drift.js';
import {looseSand} from './grit.js';
import {sift} from './sifter.js';
import {soundtrack} from './sound.js';
import {passages} from './paths.js';
import {sitePose} from './returns.js';
import {piloting} from './pilot.js';
import {diver} from './diver.js';
import {unpackDen} from './lair.js';
import {encounters} from './encounters.js';
import {observatory,parseHour,timeText} from './sky.js';
import {photography} from './photo.js';
import {applyView,readLink} from './postcard.js';
import {grazing} from './turf.js';
import {gooseberries} from './gooseberry.js';
import {benthos} from './benthos.js';
import {nudibranch} from './doris.js';
import {mealAt} from './forage.js';
import {closeUp,stations} from './closeups.js';
import {paint} from './icons.js';
import {wire,$} from './interface.js';

const aspect=()=>innerWidth/innerHeight;
async function boot(){
 document.querySelectorAll('#cover [data-icon]').forEach(el=>paint(el,el.dataset.icon));
 const canvas=$('sea');
 if(!window.WebGL2RenderingContext)throw new Error('This reef needs a browser with WebGL 2 and graphics acceleration.');
 const breathe=label=>{
   if(label)$('notice').textContent=label;
   return globalThis.scheduler?.yield?.()??new Promise(r=>setTimeout(r,0));
 };
 const milestones=[];
 function mark(label){milestones.push([label,Math.round(performance.now())])}
 mark('start');
 let startColony=nursery();
 const building=ledgeModels(),tiles=detailMaps();
 building.then(()=>mark('animals'));tiles.then(()=>mark('tiles'));
 const coats={},pendingPlates=[],charts=makeStudies(coats,m=>pendingPlates.push(m));
 charts.catch(()=>{}); // joined before the first draw
 const w=stage(canvas);
 const {renderer,U}=w;
 w.prepare(true);mark('shaders');
 let colonies;
 let buildSettlers=settlersCache(w);
 const stone=geology(w,data=>{mark('decoded');
   if(!w.mobile&&typeof HIT_TABLE==='string'&&HIT_TABLE&&!navigator.connection?.saveData&&!params.has('procedural'))
     buildSettlers.begin(data,s=>buildBeach(s,reservations({reef:s,mobile:false}),true));
   colonies=Promise.resolve(startColony(w,data)).then(m=>{mark('colonies');return m})},tiles);
 // Start work on the first visible surfaces as soon as rock data
 // arrives. The pilot and the den are independent of that first pass.
 const later=Promise.all([unpackDen(),passages(),reefLife()]);
 later.catch(()=>{});
 const reef=await stone;
 w.reef=reef;mark('stone');
 const beachPieces=buildSettlers(reservations(w),w.mobile?null:buildBeach);
 buildSettlers=null;
 // Feed small groups of decoded textures to the driver while
 // independent workers finish the geometry, yielding between batches.
 function preparePigments(){
   for(let i=0;i<4&&pendingPlates.length;i++)renderer.initTexture(pendingPlates.shift());
 }
 preparePigments();
 await breathe('Growing the reef');
 w.U.coats={value:coats};
 w.U.relic.value=w.U.coats.value.limestone;
 w.reef.sand.material.uniforms.grains={value:w.U.coats.value.aragonite};
 const ledge=await building;
 preparePigments();mark('ledge');w.modelSource=ledge?.source;w.life=residents(w);
 await breathe();
 w.station=station(w);w.forest=forest(w);w.grazing=grazing(w);
 w.night=nocturne(w);w.plankton=plankton(w);
 w.memory=remembering(w);w.pearl=pearl(w);w.sift=sift(w);
 await breathe();
 await reef.pigments;mark('pigments');w.visitors=visitors(w);
 w.arrivals=newcomers(w);
 w.prepare();
 await breathe();
 const [den,lanes,settlers]=await later;
 preparePigments();await breathe('Settling the colonies');
 w.garden=grow(w,settlers);
 w.doris=nudibranch(w);
 w.hosts=partnership(w);
 w.arrivals.responders=w.life.portraits.concat(w.arrivals.members);
 w.life.all.push(...w.arrivals.members);
 w.prepare();
 preparePigments();w.plants=transplant(w,await colonies);
 colonies=startColony=null;
 w.garden.finish();mark('garden');
 w.filaments=filaments(w);
 w.pools=tidepools(w);
 w.benthos=benthos(w,ledge);w.jellies=gooseberries(w);
 w.encounters=encounters(w,den);
 w.prepare();
 await breathe();
 w.fragments=scatter(w,w.reef,await beachPieces);
 w.loose=looseSand(w);
 // Upload the plates together once geometry construction has freed
 // the worker threads. Yield between batches to let the driver drain.
 await charts;mark('maps');
 let batch=0;
 for(const plate of pendingPlates){
   renderer.initTexture(plate);
   if(++batch%6===0)await breathe();
 }
 mark('textures');await breathe('Lighting the water');
 const app={w,t:0,e:0,mode:'cover',manual:null,sound:soundtrack(),reduced:matchMedia('(prefers-reduced-motion: reduce)').matches};
 let rate=1,last=performance.now(),fixed=params.has('still'),go=null,startFade=0,quality='auto',adaptive=1,lastScaleChange=0;
 let spectate=false,stillView=0,regroup=false,idleAge=0,statTime=0,frameSamples=[],total=0,stats={},directorWeight=0,driftStart=0,restore=null;
 app.pose=cover(0,aspect(),app.reduced);
 const lens=passage(app);
 const nav=app.nav=diver(w,app);
 const sky=app.sky=observatory(app);
 const guide=w.guide=app.guide=piloting(app,lanes);
 app.slowCut=(connected=false)=>{
   if(go||!app.study)w.captureView(app.pose);
   else if(!connected)w.remember();
   go={from:app.pose,at:app.e,len:connected?4.85:app.reduced?1.16:1.46,checked:true,fade:!connected,connected};
 };
 app.leavePassage=()=>{go=null;U.dissolve.value=0};
 function resize(initial=false){
   if(app.photo?.active){app.photo.fit();return}
   let budget=w.mobile?940000:2300000;
   let requested=quality==='high'?Math.min(2,devicePixelRatio):Math.min(devicePixelRatio,Math.sqrt(budget/(innerWidth*innerHeight)))*(quality==='low'?.71:adaptive);
   let scale=clamp(requested,.42,2);
   U.low.value=+(quality==='low'||quality!=='high'&&(adaptive<.91||w.mobile));
   w.size(innerWidth,innerHeight,scale);
   lastScaleChange=performance.now();
   if(fixed&&initial!==true){render(0);ui.chart.step()}
 }
 function transition(time,returning=false){
   go={from:app.pose,at:app.e,len:time,checked:false,fade:false};
   if(returning){
     regroup=true;
     go.checked=go.fade=true;go.len=app.reduced?.62:1.37;
     w.captureView(app.pose);
   }
 }
 function breaksPath(p,q){
   if(app.reduced||p.pos.distanceTo(q.pos)>3.48)return true;
   const a=v().subVectors(p.aim,p.pos),b=v().subVectors(q.aim,q.pos);
   if(a.angleTo(b)>1.37)return true;
   const probe=v();
   for(let j=1;j<=16;j++){
     probe.lerpVectors(p.pos,q.pos,j/17);
     if(probe.lengthSq()>35.7)continue;
     const {x,y,z}=probe;
     if(w.reef.distance(x,y,z)<.124||w.reef.sandGap(x,y,z)<.043)return true;
   }
   return false;
 }
 function release(keepInput=false){fixed=false;spectate=false;app.study=null;restore=null;if(!keepInput)nav.release();app.wake();last=performance.now()}
 function pause(){
   if(go)app.custom=true;
   app.mode='pause';go=null;nav.clear();release();
 }
 function free(){
   if(guide.locked||guide.asked)guide.release();
   if(app.mode==='free')return;
   let from=app.mode;
   go=null;release(true);app.mode='free';nav.take(app.pose,from==='cover');
   if(from==='cover'){app.intro=true;app.sound.start()}
 }
 function begin(t=0,hard=false){
   let coverMode=app.mode==='cover'||app.intro&&app.t===0,rewind=app.t>=end;
   const fromNote=app.note!=null;app.note=null;
   app.intro=false;sky.film();
   release();app.draw=false;app.after=null;w.finalSwim=undefined;app.sound.start();nav.clear();app.close();
   if(hard||coverMode||rewind){
     go=null;app.mode='play';app.t=clamp(t,0,end-.001);directorWeight=1;
     // A fresh Watch or Replay starts with the break at the right
     // shoulder timed to the pullback, however long the cover was open.
     // A pause or a return from exploration keeps the living clock.
     if((coverMode||rewind)&&app.t===0)app.e=0;
     else if(feature&&hard)app.e=app.t;
     startFade=app.e+.57;render(0,true);
   }else if(app.mode!=='pause'||app.custom||w.roam>.01){transition(2.16,w.roam>.01||fromNote)}
   app.custom=false;app.mode='play';app.sound.step(app.t,6+w.gap(app.pose.pos),false,true);
 }
 function drift(direct=false){
   if(guide.locked||guide.asked)guide.release();
   app.note=null;
   if(app.mode==='cover')app.intro=true;
   if(!direct)app.sound.start();
   release();nav.clear();app.draw=false;app.mode='drift';driftStart=app.e;
   sky.drift();
   if(!direct){transition(2.4);app.toast('Drift  ·  Local time  '+timeText(sky.local))}
   else go=null;
 }
 function changeMotion(value){
   if(app.reduced===value)return;
   if(app.mode==='drift')driftStart=app.e-(app.e-driftStart)*(app.reduced?.32:1)/(value?.32:1);
   if(app.mode==='play'||app.mode==='cover')transition(.78);
   if(spectate&&value){spectate=false;stillView=0}
   app.reduced=value;
   if(guide.locked)app.slowCut();
 }
 function home(){app.note=null;startFade=0;$('curtain').style.opacity=0;sky.use('film');release();app.close();app.intro=app.custom=false;app.after=w.finalSwim=undefined;go=null;app.draw=false;app.mode='cover';app.t=0;app.manual=null;nav.clear();render(0,true)}
 function toggle(){
   if(app.mode==='play'){pause();app.toast('Film paused  ·  The reef is still alive')}
   else begin(app.t>=end?0:app.t);
 }
 function scrub(t){
   app.note=null;sky.film();go=null;release();nav.clear();app.mode='pause';app.intro=app.custom=app.draw=false;app.after=w.finalSwim=undefined;app.t=t;if(feature)app.e=t;directorWeight=1;render(0,true);ui.update(performance.now(),true);
 }
 Object.assign(app,{toggle,free,changeMotion,jump:t=>begin(t,true),pause,scrub,drift,cover:home,quality:q=>{quality=q;adaptive=1;w.conserve=false;frameSamples.length=0;resize()}});
 const ui=app.ui=wire(app);
 const photo=app.photo=photography(app,resize);
 // When jumping between distant shots, refresh distance-dependent models
 // at the new eye before the first frame, including still-frame captures.
 function updateDetail(t,e){
   w.night.update(t,e);w.forest.update(t,e);w.visitors.update(t,e,0,true);w.sift();
 }
 function render(dt=0,instant=false,present=true){
   const {t,mode}=app;
   const extended=lens.cue(t,app.e,mode,instant);
   const e=extended.clock;
   let playing=mode==='play',coverMode=mode==='cover';
   if(app.study)app.note=app.study.cue(e);
   const story=app.note??(coverMode||app.intro&&t===0?32:extended.story);
   w.ambient=app.study?.roaming?1:0;
   w.endless=app.study?.id==='endless';
   w.touring=w.endless||app.study?.id==='tiny';w.subject=app.study?.subject;
   const dusk=w.endless&&sky.mode==='film'&&app.manual==null?
     smooth(156,190,e%443)*(1-smooth(277,341,e%443)):0;
   // Let the spawning light recede into a short moonlit interval.
   const blueHour=dusk*smooth(217,248,e%443)*(1-smooth(266,304,e%443));
   const autoLight=(extended.sun??daylight(story))*(1-.66*dusk-.148*blueHour);
   const day=sky.sample(autoLight,dt,instant,dusk,blueHour);
   const weight=playing||mode==='pause'||app.after!=null&&mode==='free'&&e-app.after<9.8&&app.pose.pos.y<-5.79?1:0;
   directorWeight=instant?weight:damp(directorWeight,weight,3.34,dt);
   if(instant)w.plankton.clear();
   // The choreography can be relinquished independently of the lens.
   if(playing||instant||coverMode)idleAge=0;else idleAge+=dt;
   const resting=mode==='pause'?13.4:2.48;
   w.roam=app.study?.roaming?1:extended.rest??(coverMode||app.study?.perch?0:smooth(resting,resting+13.71,idleAge));
   w.yellowPerch=app.note===stations.yellow||extended.slot==='yellow'?stations.yellow:null;
   w.foodStudy=mealAt(extended.id?story:app.note);
   if(extended.moon&&sky.mode==='film'&&app.manual==null)U.moon.value=extended.moon;
   cues(w,story,e,day,directorWeight,instant);
   if(w.ambient||app.study?.id==='tiny'){
     U.surge.value=.225+.18*Math.sin(e*.089)+.071*Math.sin(e*.213);
   }
   if(extended.id){
     U.flash.value=U.reveal.value=U.accent.value=0;
   }
   sky.apply();
   if(app.study?.dry)U.rippleClock.value+=e-app.study.start;
   if(app.reduced){U.flash.value*=.32;U.accent.value*=.28}
   U.uMono.value=+params.has('mono');
   w.encounters.prepare(sky,dt,instant,!playing&&!coverMode&&!extended.id);
   if(w.endless&&app.study.subject==='flyby'&&(instant||e-app.study.since<=dt+.001))
     w.encounters.ray.pose(3+e-app.study.since);
   w.morayVisit=w.endless&&app.study.subject==='moray'?e-app.study.since:-1;
   w.moult=w.endless&&app.study.subject==='moult'?e-app.study.since:-1;
   lens.before(extended,t,instant);
   guide.prep(story,e,dt,!playing&&!coverMode);
   // Integrate the schools and residents on a bounded water clock.
   // Keep short frames continuous and split delayed samples so a contact
   // or stroke never consumes a whole missed frame in one calculation.
   const snapLife=instant||regroup||extended.change;
   // Two steps still resolve a 30 Hz screen at 60 Hz. Bound the
   // catch-up cost so one late display frame cannot force four
   // complete rounds of schooling and create another late frame.
   const startFish=performance.now();
   // The shoal already integrates at 30 Hz and travel subdivides
   // acceleration internally. Do not run the whole world twice to
   // recover from an isolated missed refresh.
   const steps=app.study&&!snapLife&&dt>(w.touring?.0334:.021)?2:1;
   for(let i=1;i<=steps;i++){
     const tick=e-(steps-i)*dt/steps;
     w.life.update(story,tick,dt/steps,snapLife,playing||instant,i===steps);
     w.arrivals.update(tick,dt/steps,instant);
   }
   timing.fish=performance.now()-startFish;
   regroup=false;
   notice(w,e,dt,instant);
   w.pools.update(e,instant);
   w.garden.sway.swimmers(e,instant);
   w.garden.sway.cycle(e,instant);
   w.garden.spirals.update(e,instant);
   w.doris.update(e,instant);w.jellies.update(e);
   w.station.update(story,e,dt,instant);w.forest.update(story,e);w.night.update(story,e);w.pearl.update(story,e);w.sift();w.visitors.update(story,e,dt,instant);w.memory.update(story,e,dt,instant,mode==='free'||mode==='drift');w.plankton.update(story,e,dt);
   let p;
   if(coverMode)p=cover(e,aspect(),app.reduced);
   else if(app.study)p=app.study.view(aspect(),e,dt,app.reduced);
   else if(playing||instant&&mode!=='drift')p=extended.id?
     lens.camera(extended,t,aspect(),dt):(app.reduced?reducedView:director)(w,storyTime(t),aspect());
   else if(mode==='free')p=guide.locked?guide.camera(aspect()):nav.move(dt);
   else if(mode==='drift')p=drifting((e-driftStart)*(app.reduced?.32:1),aspect(),w);
   else if(spectate&&w.encounters.ray.age>=0){
     const {age,view}=w.encounters.ray;
     if(stillView&&age>=12.37&&stillView<12.37){
       stillView=18.9;
       go={from:app.pose,at:e,len:1.21,checked:true,fade:true};
       w.captureView(app.pose);
     }
     p=view(stillView||age,aspect());
   }
   else{spectate=false;p=app.pose}
   U.dissolve.value=extended.dissolve;
   if(go){
     if(!go.checked){
       go.checked=true;go.fade=breaksPath(go.from,p);
       if(go.fade){go.len=app.reduced?.62:1.37;w.captureView(go.from)}
     }
     if(go.connected){
       go.connected=false;
       const from=go.from,span=from.pos.distanceTo(p.pos);
       for(let j=1;j<14;j++){
         const q=from.pos.clone().lerp(p.pos,j/14);
         if(w.gap(q)>-.014||w.reef.distance(q.x,q.y,q.z)<Math.min(.061,.092*span)){
           w.remember();go.fade=true;go.len=1.44;break;
         }
       }
     }
     const oldNear=go.from.near||.0003,newNear=p.near||.0003;
     let u=smooth(0,go.len,e-go.at);
     if(go.fade)U.dissolve.value=1.-u;
     else {p=blend(go.from,p,u);if(app.study)p.near=Math.min(oldNear,newNear)}
     if(u>=1)go=null;
   }
   if(restore)p=restore;
   app.pose=p;
   if(startFade>e){$('curtain').style.opacity=smooth(0,.56,startFade-e)*.92}
   else if(startFade){$('curtain').style.opacity='0';startFade=0}
   app.sound.step(t,6+w.gap(p.pos),!playing,instant,p);
   w.view(p);w.pools.micro.update();w.pools.small.update(e,instant);if(instant||extended.change)updateDetail(story,e);
   if(extended.id&&t>=845&&t<970)w.encounters.den.setWatch(119+t-845);
   else w.encounters.update(story,e,dt,instant,!playing&&!coverMode);
   if(w.endless&&app.study.subject==='den'&&(instant||e-app.study.since<=dt+.001))
     w.encounters.den.setWatch(146);
   if(app.study?.beam){
     if(app.study.subject==='den'&&(instant||e-app.study.since<=dt+.001))w.encounters.den.setWatch(151);
     app.study.beam(p,dt,instant);
   }else U.diveLight.value.w=0;
   if(present){
     const startDraw=performance.now();
     w.render();timing.draw=performance.now()-startDraw;
   }
 }
 // Attribute the previous animation callback to a specific stage.
 // A short callback with a long gap can be a driver or scheduler wait.
 const hitches=[],timing={fish:0,other:0,draw:0,frame:0,programs:0};
 let priorSubject='',previousPrograms=0;
 function lateFrame(ms){
   const {fish,other,draw,frame,programs}=timing;
   const longest=Math.max(fish,other,draw);
   const stage=programs?'program':ms-frame>Math.max(longest,22)?'between frames':
     longest===fish?'fish':longest===draw?'render':'world';
   const round=n=>Math.round(n*10)/10;
   if(hitches.length===48)hitches.shift();
   hitches.push({passes:{...w.metrics.cpu},ms,at:app.e,subject:app.study?.subject,stage,priorSubject,
     fish:round(fish),other:round(other),draw:round(draw),frame:round(frame),
     linked:programs,programs:renderer.info.programs.length,draws:renderer.info.render.calls,scale:w.scale});
 }
 let pressure=0,work=10,deviation=1.5,logic=0,quietUntil=0;
 // Use recent submission cost and its variation to admit background
 // work. Pause preparation during expensive turns or a missed refresh.
 function headroom(ms,delay){
   const cost=Math.min(30,timing.frame||10);
   logic+=.1*(Math.min(35,timing.fish+timing.other)-logic);
   if(ms>32||delay>9)quietUntil=performance.now()+175;
   deviation+=.09*(Math.abs(cost-work)-deviation);
   work+=(cost-work)*(cost>work?.17:.065);
   return performance.now()>=quietUntil&&ms<21&&delay<6&&cost<13.6&&work+deviation+delay<14.5;
 }
 function performanceTest(now,ms){
   if(ms>50.1)lateFrame(ms);
   if(ms<.1)return;
   // A long stall on its own should not lower quality. Include very
   // slow frames in the median so sustained stalls can be handled.
   frameSamples.push(ms);total++;
   if(now-statTime<1400||frameSamples.length<5)return;
   const a=frameSamples.sort((a,b)=>a-b),n=a.length,m=a.reduce((x,y)=>x+y,0)/n;
   const median=a[n>>1],p95=a[Math.floor(n*.95)];
   const info=renderer.info.render;
   stats={passes:w.metrics.cpu,gpu:w.metrics.gpu,peak:a[n-1],hitches,fps:1000/m,median,p95,frames:total,scale:w.scale,draws:info.calls,triangles:info.triangles,points:info.points};
   if(!$('diagnostics').hidden){
     $('diagnostics').textContent=[
       'The Impossible Aquarium   /   '+VERSION,'WebGL 2   ·   '+w.gpu,
       app.mode+'   '+app.t.toFixed(2)+' s   /   world '+app.e.toFixed(2)+' s',
       stats.fps.toFixed(1)+' fps    p50 '+median.toFixed(1)+' ms    p95 '+p95.toFixed(1)+' ms',
       ...(hitches.length?['Last delay  '+hitches.at(-1).ms.toFixed(1)+' ms  ·  '+hitches.at(-1).stage]:[]),
       'peak '+stats.peak.toFixed(1)+' ms   ·   '+(app.study?.subject||'film')+'   ·   '+renderer.info.programs.length+' programs',
       canvas.width+' × '+canvas.height+'    '+info.calls+' calls    '+(info.triangles/1e6).toFixed(2)+' M triangles',
       app.pose.pos.toArray().map(x=>x.toFixed(3)).join('  ')+'   /   '+app.pose.fov.toFixed(1)+'°',
       w.life.all.length+' fish · '+w.plankton.history.length+' samples · '+w.U.pulseCount.value+' waves'
     ].join('\n');
   }
   // At less than seven fps there can be fewer than ten samples in
   // the window. Requiring all ten left the heaviest scenes at full
   // resolution forever. Check the fast end of the distribution too.
   const severe=median>54&&a[Math.floor(.2*n)]>37;
   if(!fixed&&quality==='auto'&&now-lastScaleChange>(severe?1800:3700)&&(severe||n>=10)){
     // Retain full diagnostics above. Exclude isolated one-second pauses
     // from normal downscaling and recovery after a tab or device stalls.
     let used=n;
     if(!severe)while(used>1&&a[used-1]>=1000)used--;
     let sum=0;for(let j=0;j<used;j++)sum+=a[j];
     const avg=used===n?m:sum/used;
     const tail=a[Math.floor(used*.95)];
     // An isolated CPU stall gains nothing from a framebuffer resize.
     const gpu=w.metrics.gpuCost;
     const cpuLimited=w.touring&&logic>8&&gpu>0&&gpu<13.8;
     w.cpuLimited=cpuLimited;
     const slow=median>21.7||avg>23.5&&tail>27&&(!w.touring||a[Math.floor(.78*used)]>22);
     // Require two sustained windows before reallocating render
     // targets. During a brief CPU stall a smaller framebuffer only
     // adds to the cost of the next refresh.
     pressure=slow&&!cpuLimited?Math.min(3,pressure+1):0;
     const resizeNow=pressure>=2&&(!app.study||now-lastScaleChange>5800)&&
       (!app.study||app.e-app.study.since>1.3||!app.study.since);
     if(severe&&!cpuLimited&&adaptive>.65){w.conserve=true;adaptive=.64;resize()}
     else if(slow&&!cpuLimited&&adaptive<=.65&&(median>25||avg>24.8))w.conserve=true;
     else if(resizeNow&&adaptive>.65){pressure=0;adaptive=Math.max(.64,adaptive-.12);resize()}
     else if(avg<17.53&&tail<19.4&&adaptive<1&&now-lastScaleChange>12800){adaptive=Math.min(1,adaptive+(w.touring?.12:.06));w.conserve=false;resize()}
   }
   frameSamples.length=0;statTime=now;
 }
 // On a fast display, spread an isolated missed refresh over the
 // following strokes. Keep real callback gaps in the performance log.
 // Sustained low refresh rates use the ordinary two-step integrator.
 let lag=0,cadence=1/60,tracking=null;
 function tourTime(ms){
   const elapsed=Math.min(.067,ms*.001);
   if(tracking!==app.study){tracking=app.study;lag=0;cadence=1/60}
   if(!elapsed||rate!==1){lag=0;return Math.min(.067,ms*.001*rate)}
   // A background stall must not trigger a chain of catch-up solves.
   // The film clock, speed overrides and measured intervals stay intact.
   if(ms>110){lag=0;cadence=1/60;return w.touring?1/30:.067}
   const step=Math.min(elapsed+lag,Math.max(cadence*1.19,.011),w.touring&&w.cpuLimited?1/30:.067);
   lag=Math.min(w.touring?.027:.058,elapsed+lag-step);
   cadence+=.17*(Math.min(.041,elapsed)-cadence);
   return step;
 }
 function loop(now){
   if(photo.active){if(!document.hidden)photo.step(clamp((now-last)*.001,0,.072))}
   else if(!fixed&&!document.hidden){
     const ms=Math.max(0,now-last);
     const dt=app.study?tourTime(ms):Math.min(.149,ms*.001)*rate;
     // Resizing invalidates the canvas. Use the last completed frame's
     // timings to choose the next size, then draw into it before presenting.
     performanceTest(now,ms);
     w.canWarm=headroom(ms,Math.max(0,performance.now()-now))&&now>=uploadAfter;
     w.stream();
     app.e+=dt;
     if(app.mode==='play'){
       app.t=Math.min(end,app.t+dt);
       if(app.t>=end){app.mode='free';go=null;nav.clear();nav.take(app.pose);app.after=w.finalSwim=app.e}
     }
     const before=performance.now();
     priorSubject=app.study?.subject;
     render(dt);
     ui.update(now);
     timing.frame=performance.now()-before;
     timing.other=Math.max(0,timing.frame-timing.fish-timing.draw);
     timing.programs=Math.max(0,renderer.info.programs.length-previousPrograms);
     previousPrograms=renderer.info.programs.length;
   }
   last=now;requestAnimationFrame(loop);
 }
 function seek(t){
   app.note=app.study=null;fixed=true;spectate=false;go=null;restore=null;startFade=0;$('curtain').style.opacity=0;
   nav.clear();app.intro=app.custom=false;app.after=w.finalSwim=undefined;app.t=clamp(t,0,end);app.e=app.t;app.mode='pause';
   app.close();ui.update(performance.now(),true);ui.clean(true);render(0,true);
 }
 function inspect(x,a,f=45,k=0,iris=0,yaw=0,shift=0){
   seek(k);restore=cameraPose(x,a,f,0,iris,shift);app.pose=restore;w.view(restore);updateDetail(U.film.value,app.e);w.encounters.update(U.film.value,app.e,0,true,true);w.render();
 }
 let uploadAfter=0;
 function ready(){
   $('layer').removeAttribute('inert');
   document.body.dataset.ready='yes';
   delete document.body.dataset.wait;
   const queued=document.body.dataset.queue;
   if(queued){
     $(queued).removeAttribute('aria-current');
     $(queued).click();
   }
   $('firstLight').remove();
   previousPrograms=renderer.info.programs.length;
   last=performance.now();statTime=last;uploadAfter=last+(directTour?1350:0);ui.update(last,true);
   requestAnimationFrame(loop);
 }
 const VERSION='1.67.0';
 mark('engine');window.reef={milestones,app,engine:w,version:VERSION,end,feature,runningTime,storyTime,seek,inspect,cover:home,draw(){w.view(app.pose);w.pools.micro.update();w.render()},gpu:w.gpu,cuts,chapters,pose:()=>app.pose,
   play:begin,pause,free,follow:i=>nav.follow(w.life.all[i]),get stats(){return stats},
   speed(s){rate=clamp(s,.05,3)},freeze(state=true){fixed=state;last=performance.now()}};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fixed=true;error(new Error('The graphics context was lost. Refresh to restart the aquarium.'))});
 canvas.addEventListener('webglcontextrestored',()=>location.reload());
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',()=>{tracking=null;last=performance.now();frameSamples.length=0;app.sound.hold(document.hidden||photo.active);nav.release()});
 w.roam=0;w.life.update(32,0,0,true);w.station.update(32,0,0,true);w.forest.update(32,0);w.night.update(32,0);w.pearl.update(32,0);w.visitors.update(32,0,0,true);
 const entry=params.get('view')||'gallery';
 w.bake(fixed||params.has('t')||params.has('shot')||location.hash?'still':entry);
 await breathe();
 const directTour=['tiny','endless','night','saver'].includes(entry)&&!params.has('t')&&!params.has('shot')&&!fixed;
 resize(true);
 if(!directTour){render(0,true,false);w.primeCover()}
 // Prime the first underwater batches while the gallery is hidden. The
 // corallites, moving fans and scallop all come into view on this dive.
 // Match the tide at the two lenses. Keep the clock and the distance
 // bands for the first visible view independent of these draws.
 const warm=[104.25,99.92,90];
 function uploadView(t){
    const old=U.time.value;
    w.camera.userData.prime=true;
    U.time.value=t===90?17.62:t;w.refreshSurface();
    w.view(director(w,t,aspect()));w.prime(t===90);
    w.camera.userData.prime=false;U.time.value=old;
    w.view(app.pose);
 }
 // During the gallery opening, stream distant detail to the GPU across
 // separate frames. Direct visits draw only what their own lens needs.
 function stream(){
    if(document.hidden||fixed||photo.active||app.study||app.mode!=='cover'&&!(app.mode==='play'&&app.t<25))return;
    uploadView(warm.shift());
    if(warm.length)requestAnimationFrame(stream);
 }
 if(fixed)warm.forEach(uploadView);
 else if(!location.search&&!location.hash)requestAnimationFrame(()=>requestAnimationFrame(stream));
 if(!directTour){U.time.value=app.e;w.refreshSurface();w.view(app.pose);w.render()}
 const start=Number(params.get('t')||params.get('shot'));
 if(params.has('t')||params.has('shot')){
   seek(Number.isFinite(start)?start:0);if(!params.has('still')){fixed=false;app.mode='play';ui.clean(false)}
 }
 // Field notes are opt-in observation points. Apart from the manta tilt
 // and later guided swims, the camera simply stays where it was placed.
 const timeQuery=params.get('clock'),hour=parseHour(timeQuery);
 const timed=timeQuery==='local'||hour!=null;
 function visit(vignette,direct=false){
   if(['endless','tiny','night','saver'].includes(vignette)){
     if(guide.locked||guide.asked)guide.release();
     app.close();pause();sky.use('film');
     if(!direct){app.sound.start();app.slowCut()}
     if(direct&&timed)sky.use(hour==null?'local':'set',hour);
     app.custom=true;app.intro=app.draw=false;
     app.after=w.finalSwim=undefined;startFade=0;$('curtain').style.opacity=0;
     app.study=wonders(app,vignette,direct?params.get('subject'):null);
     if(directTour&&direct&&app.study.feedingView){
       w.camera.userData.prime=true;
       w.view(app.study.feedingView());w.prime(false);
       w.camera.userData.prime=false;
     }
     if(vignette==='night')sky.use('set',1365,true);
     if(vignette==='saver'){
       if(direct&&hour!=null)sky.use('set',hour,true);
       else if(direct?timeQuery!=='film':$('saverLocal').checked)sky.drift();
     }
     if(!direct)canvas.focus({preventScroll:true});
     render(0,true);fixed=direct&&params.has('still');ui.clean(vignette==='saver');ui.update(performance.now(),true);
     return true;
   }
   const close=Object.hasOwn(stations,vignette);
   const crown=vignette==='crown',carrier=vignette==='carrier',lantern=vignette==='lanterns';
   const finale=vignette==='guide'||vignette==='follow';
   const bloom=vignette==='spawn',den=vignette==='octopus'||vignette==='den',manta=vignette==='manta'||vignette==='shadow';
   if(!(close||crown||carrier||vignette==='vault'||lantern||bloom||den||manta||finale))return false;
   const t=close?stations[vignette]:finale?600:crown?158:lantern?174.94:vignette==='vault'?459:156;
   sky.use('film');
   if(lantern||manta||bloom)sky.use('set',lantern?1372:bloom?1230:645,true);
   if(direct&&timed)sky.use(hour==null?'local':'set',hour);
   if(direct){
     seek(runningTime(t));
     if(app.e!==t){app.e=t;render(0,true)}
   }
   else{
     app.close();pause();app.sound.start();app.note=t;app.intro=app.custom=app.draw=false;
     w.captureView(app.pose);
     app.after=w.finalSwim=undefined;startFade=0;$('curtain').style.opacity=0;
     if(!close)render(0,true);
   }
   if(close){
     app.note=t;
     app.study=closeUp(app,vignette,direct);
     render(0,true);
   }
   const {ray,den:animal}=w.encounters;
   if(finale)app.pose=(app.reduced?reducedView:director)(w,600,aspect());
   else if(den)app.pose=animal.viewpoint(aspect());
   else if(bloom){
     app.pose=w.encounters.spawn.view(aspect());
     if(!(direct&&timed))w.encounters.spawn.set(8.43);
   }
   else if(manta){
     ray.pose(3.39);spectate=vignette==='manta';stillView=app.reduced?3.39:0;
     app.pose=ray.view(ray.age,aspect(),!spectate);
   }else if(lantern)app.pose=cameraPose([.14,-2.61,3.36],[.12,-2.37,1.92],clamp(41./aspect(),35,78),1.29,.168);
   else if(!close)app.pose=sitePose(w,vignette,aspect());
   app.mode='pause';app.custom=true;w.view(app.pose);updateDetail(t,app.e);
   if(finale){
     app.mode='free';app.after=w.finalSwim=app.e;nav.take(app.pose);
     guide.engage();
     if(vignette==='follow'||!direct)guide.confirm(!direct);
   }
   if(den)animal.setWatch(vignette==='octopus'?131:undefined);
   if(!direct){go={from:app.pose,at:app.e,len:.67,checked:true,fade:true};U.dissolve.value=1}
   w.render();fixed=direct&&params.has('still');ui.clean(false);ui.update(performance.now(),true);
   return true;
 }
 app.visit=view=>visit(view);
 const map=params.has('map');
 const vignette=visit(params.get('view')||(map?'wall':''),true);
 if(map&&vignette&&!params.has('drift'))ui.chart.attach();
 if(params.has('drift')||timed&&app.mode==='cover'){
   drift(true);
   if(hour!=null)sky.use('set',hour,true);
   render(0,true);fixed=params.has('still');
 }else if(timed&&!vignette){
   sky.use(hour==null?'local':'set',hour);
   render(0,true);
 }
 if(params.has('clean'))ui.clean(true);
 function openView(){
   const shot=readLink(location.hash);
   if(!shot){if(location.hash.startsWith('#photo='))app.toast('This view link is incomplete');return}
   if(photo.active)photo.leave();
   seek(shot.t);ui.clean(false);
   cues(w,shot.story,shot.e,shot.lighting[0],1,true);
   applyView(app,shot);
   w.jellies.update(shot.e);w.station.update(shot.story,shot.e,0,true);w.pearl.update(shot.story,shot.e);updateDetail(shot.story,shot.e);
   w.memory.update(shot.story,shot.e,0,true,true);w.plankton.update(shot.story,shot.e,0);
   photo.open(shot);
 }
 openView();window.addEventListener('hashchange',openView);
 if(!fixed&&directTour){
   // Prime the outgoing frame and its texture binding before the
   // camera starts moving. The cut still samples its actual last view.
   w.remember();
   const presented=w.settled();
   // Exercise the moving camera and integrators while the first frame
   // retires. Fixed captures and film seeks never run this pre-roll.
   // Alternate shadow and bounce passes before handing the first
   // moving view to the compositor. Yield between pairs of draws.
   const tour=entry==='tiny'||entry==='endless';
   for(let k=0;k<(tour?8:4);k++){
     app.e+=1/60;
     render(1/60,false,k===3||tour&&k%2===1);
     if(tour&&k%4===3)await breathe();
   }
   await presented;
   // Submit the last full-resolution pass before waiting on its fence.
   // Give the compositor a refresh between live shadow updates.
   w.render();
   await w.settled();
   if(tour&&!document.hidden){
     for(let i=0;i<2;i++){
       await new Promise(done=>{
         const id=requestAnimationFrame(()=>{clearTimeout(timer);done()});
         const timer=setTimeout(()=>{cancelAnimationFrame(id);done()},80);
       });
       app.e+=1/60;render(1/60,false,true);
     }
     await w.settled();
   }
   previousPrograms=renderer.info.programs.length;
 }
 if(params.has('debug'))$('diagnostics').hidden=false;
 ready();
}
function error(e){
 console.error(e);$('layer').setAttribute('inert','');
 document.body.dataset.error='true';document.body.dataset.ready='no';
 $('notice').textContent=/context was lost/.test(e?.message)?
   'The graphics connection was lost. The reef will reload when it returns.':
   /WebGL/i.test(e?.message)?'This reef needs WebGL 2. Turn on graphics acceleration in your browser and try again.':
   'The aquarium could not finish loading. Please try again.';
 $('reload').onclick=()=>location.reload();
}
boot().catch(error);

import * as T from 'three';
import {stage} from './renderer.js';
import {v,params,clamp,cameraPose,smooth,mix,damp} from './base.js';
import {scatter} from './fragments.js';
import {plant} from './coral.js';
import {geology} from './geology.js';
import {visitors} from './visitors.js';
import {pearl} from './pearl.js';
import {remembering} from './memory.js';
import {nocturne} from './night.js';
import {forest} from './forest.js';
import {station} from './shrimp.js';
import {residents} from './life.js';
import {cues,daylight,director,reducedView,cover,drifting,blend,end,cuts,chapters} from './film.js';
import {plankton,sift} from './drift.js';
import {soundtrack} from './sound.js';
import {diver} from './diver.js';
import {wire,$} from './interface.js';

const aspect=()=>innerWidth/innerHeight;
async function boot(){
 const canvas=$('sea');
 if(!window.WebGL2RenderingContext)throw new Error('This reef needs a browser with WebGL 2 and graphics acceleration.');
 const w=stage(canvas);
 const {renderer,U}=w;
 w.reef=await geology(w);
 w.plants=plant(w,w.reef);w.fragments=scatter(w,w.reef);w.life=residents(w);w.station=station(w);w.forest=forest(w);w.night=nocturne(w);w.plankton=plankton(w);w.memory=remembering(w);w.pearl=pearl(w);w.sift=sift(w);w.visitors=visitors(w);
 const app={w,t:0,e:0,mode:'cover',manual:null,sound:soundtrack(),reduced:matchMedia('(prefers-reduced-motion: reduce)').matches};
 let rate=1,last=performance.now(),fixed=params.has('still'),go=null,startFade=0,quality='auto',adaptive=1,timer=0,lastScaleChange=0;
 let scoreClock=0,statTime=0,frameSamples=[],total=0,stats={},directorWeight=0,driftStart=0,restore=null;
 app.pose=cover(0,aspect(),app.reduced);
 const nav=app.nav=diver(w,app);
 function resize(){
   let budget=w.mobile?940000:2300000;
   let requested=quality==='high'?Math.min(2,devicePixelRatio):Math.min(devicePixelRatio,Math.sqrt(budget/(innerWidth*innerHeight)))*(quality==='low'?.71:adaptive);
   let scale=clamp(requested,.42,2);
   U.low.value=+(quality==='low'||quality!=='high'&&(adaptive<.91||w.mobile));
   w.size(innerWidth,innerHeight,scale);
   lastScaleChange=performance.now();
   if(fixed)render(0);
 }
 function transition(time){go={from:app.pose,at:app.e,len:app.reduced?.42:time}}
 function release(){fixed=false;restore=null;nav.release();app.wake();last=performance.now()}
 function pause(){
   app.mode='pause';go=null;nav.clear();release();
 }
 function free(){
   if(app.mode==='free')return;
   let from=app.mode;
   go=null;release();app.mode='free';nav.take(app.pose);
   if(from==='cover'){app.sound.start();nav.take(app.pose)}
 }
 function begin(t=0,hard=false){
   let coverMode=app.mode==='cover',rewind=app.t>=end;
   release();app.draw=false;app.after=null;w.finalSwim=undefined;app.sound.start();nav.clear();app.close();
   if(hard||coverMode||rewind){
     go=null;app.mode='play';app.t=clamp(t,0,end-.001);directorWeight=1;
     startFade=app.e+.57;render(0,true);
   }else if(app.mode!=='pause'){transition(2.16)}
   app.mode='play';app.sound.step(app.t,app.pose.pos.length(),false,true);
 }
 function drift(){release();nav.clear();app.draw=false;app.mode='drift';driftStart=app.e;transition(3.12)}
 function home(){release();app.close();go=null;app.draw=false;app.mode='cover';app.t=0;app.manual=null;nav.clear();render(0,true)}
 function toggle(){
   if(app.mode==='play'){pause();app.toast('Film paused  ·  The reef is still alive')}
   else begin(app.t>=end?0:app.t);
 }
 function scrub(t){
   go=null;release();nav.clear();app.mode='pause';app.draw=false;app.t=t;directorWeight=1;render(0,true);ui.update(performance.now(),true);
 }
 Object.assign(app,{toggle,free,jump:t=>begin(t,true),pause,scrub,drift,cover:home,quality:q=>{quality=q;adaptive=1;resize()}});
 const ui=app.ui=wire(app);
 function render(dt=0,instant=false){
   const {t,e,mode}=app;
   let playing=mode==='play',coverMode=mode==='cover';
   let story=coverMode?32:t,autoLight=daylight(story);
   let day=app.manual??autoLight;
   if(!instant)day=damp(U.day.value,day,3.6,dt);
   const weight=playing||mode==='pause'||app.after!=null&&mode==='free'&&e-app.after<9.8&&app.pose.pos.y<-5.79?1:0;
   directorWeight=instant?weight:damp(directorWeight,weight,3.34,dt);
   if(instant)w.plankton.clear();
   cues(w,story,e,day,directorWeight,instant);
   if(app.reduced){U.flash.value*=.32;U.accent.value*=.28}
   U.uMono.value=+params.has('mono');
   w.life.update(story,e,dt,instant,playing||instant);
   w.station.update(story,e,dt,instant);w.forest.update(story,e);w.night.update(story,e);w.pearl.update(story,e);w.sift();w.visitors.update(story,e,dt,instant);w.memory.update(story,e,dt,instant,mode==='free'||mode==='drift');w.plankton.update(story,e,dt);
   let p;
   if(coverMode)p=cover(e,aspect(),app.reduced);
   else if(playing||instant)p=(app.reduced?reducedView:director)(w,t,aspect());
   else if(mode==='free')p=nav.move(dt);
   else if(mode==='drift')p=drifting((e-driftStart)*(app.reduced?.32:1),aspect());
   else p=app.pose;
   if(go){
     let u=smooth(0,go.len,e-go.at);p=blend(go.from,p,u);
     if(u>=1)go=null;
   }
   if(restore)p=restore;
   app.pose=p;
   if(startFade>e){$('curtain').style.opacity=smooth(0,.56,startFade-e)*.92}
   else if(startFade){$('curtain').style.opacity='0';startFade=0}
   app.sound.step(t,p.pos.length(),!playing,instant);
   w.view(p);w.render();
 }
 function performanceTest(now,ms){
   if(ms<.1)return;
   if(ms<1000)frameSamples.push(ms);total++;
   if(now-statTime<1400||frameSamples.length<5)return;
   const a=frameSamples.sort((a,b)=>a-b),n=a.length,m=a.reduce((x,y)=>x+y,0)/n;
   const median=a[n>>1],p95=a[Math.floor(n*.95)];
   const info=renderer.info.render;
   stats={fps:1000/m,median,p95,frames:total,scale:w.scale,draws:info.calls,triangles:info.triangles,points:info.points};
   if(!$('diagnostics').hidden){
     $('diagnostics').textContent=[
       'The Impossible Aquarium   /   '+VERSION,'WebGL 2   ·   '+w.gpu,
       app.mode+'   '+app.t.toFixed(2)+' s   /   world '+app.e.toFixed(2)+' s',
       stats.fps.toFixed(1)+' fps    p50 '+median.toFixed(1)+' ms    p95 '+p95.toFixed(1)+' ms',
       canvas.width+' × '+canvas.height+'    '+info.calls+' calls    '+(info.triangles/1e6).toFixed(2)+' M triangles',
       app.pose.pos.toArray().map(x=>x.toFixed(3)).join('  ')+'   /   '+app.pose.fov.toFixed(1)+'°',
       w.life.all.length+' fish · '+w.plankton.history.length+' samples · '+w.U.pulseCount.value+' waves'
     ].join('\n');
   }
   if(!fixed&&quality==='auto'&&now-lastScaleChange>3700&&n>=10){
     const slow=median>21.7||m>23.5;
     if(slow&&adaptive>.65){adaptive=Math.max(.64,adaptive-.12);resize()}
     else if(m<17.53&&p95<19.4&&adaptive<1&&now-lastScaleChange>12800){adaptive=Math.min(1,adaptive+.06);resize()}
   }
   frameSamples=[];statTime=now;
 }
 function loop(now){
   if(!fixed&&!document.hidden){
     const ms=Math.max(0,now-last);
     const dt=Math.min(.149,ms*.001)*rate;
     app.e+=dt;
     if(app.mode==='play'){
       app.t=Math.min(end,app.t+dt);
       if(app.t>=end){app.mode='free';go=null;nav.clear();nav.take(app.pose);app.after=w.finalSwim=app.e}
     }
     render(dt);
     ui.update(now);performanceTest(now,ms);
   }
   last=now;requestAnimationFrame(loop);
 }
 function seek(t){
   fixed=true;go=null;restore=null;startFade=0;$('curtain').style.opacity=0;
   nav.clear();app.t=clamp(t,0,end);app.e=app.t;app.mode='pause';
   app.close();ui.update(performance.now(),true);ui.clean(true);render(0,true);
 }
 function inspect(x,a,f=45,k=0,iris=0,yaw=0,shift=0){
   seek(k);restore=cameraPose(x,a,f,0,iris,shift);app.pose=restore;w.view(restore);w.render();
 }
 function ready(){
   document.body.dataset.ready='yes';
   last=performance.now();statTime=last;ui.update(last,true);
   requestAnimationFrame(loop);
 }
 const VERSION='0.7.0';
 window.reef={app,engine:w,version:VERSION,seek,inspect,cover:home,draw(){w.view(app.pose);w.render()},gpu:w.gpu,cuts,chapters,pose:()=>app.pose,
   play:begin,pause,free,follow:i=>nav.follow(w.life.all[i]),get stats(){return stats},
   speed(s){rate=clamp(s,.05,3)},freeze(state=true){fixed=state;last=performance.now()}};
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fixed=true;error(new Error('The graphics context was lost. Refresh to restart the aquarium.'))});
 canvas.addEventListener('webglcontextrestored',()=>location.reload());
 window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',()=>{last=performance.now();frameSamples.length=0;app.sound.hold(document.hidden);nav.release()});
 w.life.update(32,0,0,true);w.station.update(32,0,0,true);w.forest.update(32,0);w.night.update(32,0);w.pearl.update(32,0);w.visitors.update(32,0,0,true);w.bake();
 resize();render(0,true);
 // Draw one close frame before exposing the first moving scene.
 w.view(director(w,90,aspect()));w.render();w.view(app.pose);w.render();
 const start=Number(params.get('t')||params.get('shot'));
 if(params.has('t')||params.has('shot')){
   seek(Number.isFinite(start)?start:0);if(!params.has('still')){fixed=false;app.mode='play';ui.clean(false)}
 }
 if(params.has('clean'))ui.clean(true);
 if(params.has('debug'))$('diagnostics').hidden=false;
 ready();
}
function error(e){
 console.error(e);document.body.dataset.error='true';document.body.dataset.ready='no';
 $('notice').textContent='This 3D reef needs WebGL 2. Enable graphics acceleration and reload. '+(e.message||'');
}
boot().catch(error);

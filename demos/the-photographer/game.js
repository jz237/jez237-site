import {$,clamp,smooth} from './grain.js';
import {build} from './world.js';
import {input} from './input.js';
import {makeWalker} from './walk.js';
import {prepare} from './stockroom.js';
import {elevations} from './fronts.js';
import {album} from './album.js';
import {clues} from './story.js';
import {cabinet} from './vitrine.js';
import {countershot} from './countershot.js';
import {reverse} from './reverse.js';
import {streetSound} from './street-sound.js';

prepare(Object.keys(elevations));
export async function setup({sound,stage,push,opening}){
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const small=matchMedia('(pointer:coarse)').matches||innerWidth<=740;
 const canvas=$('#gl'),tools=$('#tools'),desk=$('#desk'),back=$('#back'),flip=$('#turn'),veil=$('#veil');
 opening.show(stage,push,reduce);
 const world=await build(canvas,small,reduce,push,opening);
 const {camera,traffic}=world;
 const state={phase:'title',clock:0,time:0,zoom:0,paused:false,seenEnd:false,found:new Set(),
  heals:new Float32Array(5),restored:0,contextLost:false};
 let running=false,lastFrame=0,raf=0,hiddenUI=false;
 function change(phase){
  state.phase=stage.dataset.phase=phase;state.clock=0;
  $('#hud').hidden=phase!=='walk'||hiddenUI;$('#help').hidden=phase==='title';$('#skip').hidden=phase!=='intro';
  desk.hidden=phase!=='intro'&&phase!=='title';
  if(phase!=='inspect'){
   $('#memory').hidden=true;
   if(state.drying){state.drying=false;$('#memory').classList.remove('washing')}
  }
  if(!['ending','back'].includes(phase)){back.hidden=true;flip.hidden=true}
 }
 const controls=input({
  active:()=>state.phase==='walk'&&!state.paused,
  tap:(x,y)=>walker.tap(x,y),mute:()=>$('#mute').click(),
  camera:carry,journal:()=>book.journal(),go:()=>walker.go(),
  escape(){
   if(!running)return;
   if(state.paused)book.closePanel();else if(state.phase==='inspect')book.dismiss();
   else if(state.phase==='reel')film.leave();
   else if(state.phase==='study')station.leave();
   else if(state.phase==='back'&&state.fromAlbum)$('#explore').click();
   else book.help()
  },
  confirm(){
   if(state.paused)return;
   if(state.phase==='walk')walker.confirm();else if(state.phase==='inspect')book.dismiss();
   else if(state.phase==='reel')film.leave();
   else if(state.phase==='study')station.leave();
   else if(state.phase==='intro')arrive(true)
  }
 });
 const walker=makeWalker(world,state,controls,sound,examine,reduce);
 state.feet=walker.pos;
 if(sound.ctx&&sound.fx)sound.field=streetSound(sound,world);
 const book=album(state,sound,controls,change,walker.stop,walker.returnToStreet,push.hold,()=>film.start(),(i,source)=>station.open(i,source),()=>station.release());
 const station=cabinet(world,state,controls,change,reduce,sound,book.prints,book.journal);
 function carry(){
  if(state.phase!=='walk'||state.paused||!state.found.has(0))return false;
  walker.stop();station.open(8,false);return true
 }
 $('#carry').onclick=carry;
 $('#booth').onclick=()=>station.open(5);
 const film=countershot(world,state,controls,change,()=>book.dismiss(),reduce,sound);
 const end=reverse(world,sound,state,change,reduce);
 function examine(q){
  if(state.phase!=='walk'||state.paused)return;
  controls.clear();walker.stop();
  if(q.key==='edge'){
   if(state.found.size===5&&!state.seenEnd){
    end.start()
   }
   return
  }
  if(state.found.has(q.i))return;
  state.found.add(q.i);sound.rustleCard();book.note(q);
  if(state.found.size>=3)end.warm();
  if(q.i===4)sound.bell(.085);
  const next=clues.find(c=>!state.found.has(c.i));
  if(next){const im=new Image();im.src='plates/'+next.key+'.jpg'}
 }
 function arrive(skip){
  if(state.phase!=='intro')return;
  push.hold();
  if(skip||sound.active?.key==='intro')sound.hush();
  veil.style.opacity='0';change('walk');controls.clear();
  walker.set(0,4,0,-.042);walker.hud();
  world.retireIntro();$('#skip').blur()
 }
 $('#skip').onclick=()=>arrive(true);
 $('#restart').onclick=()=>location.reload();
 $('#explore').onclick=()=>{
  $('#carry').hidden=false;
  state.seenEnd=true;state.zoom=0;veil.style.opacity=0;change('walk');
  if(!state.fromAlbum){
   // Returning through the back of the print is a second exposure.
   traffic.courier.reset();walker.set(8.24,-10.04,-1.853,.018)
  }
  state.fromAlbum=false;controls.clear();walker.hud();
 };
 function intro(t){
  if(t<7.97)push(t,reduce);else desk.hidden=true;
  if(!reduce&&t>.31&&t<5.1)world.project(t);
  if(!reduce){
   // Rise out of the fibre valley into the buildings on the same vanishing line.
   camera.position.set(0,1.49+.125*smooth(9.3,11.36,t),5.73-1.73*smooth(9.11,11.36,t));
   camera.rotation.set(-.042,0,0,'YXZ');
  }
  if(t>=11.36)arrive(false)
 }
 function tick(now){
  raf=requestAnimationFrame(tick);
  if(!running||state.paused||document.hidden||state.contextLost){lastFrame=now;return}
  const gap=lastFrame?(now-lastFrame)/1000:1/60,dt=Math.min(.083,gap);lastFrame=now;
  state.time+=dt;state.clock+=dt;
  if(state.phase==='intro'&&sound.active?.key==='intro'&&sound.active.played)state.clock=Math.max(state.clock,sound.active.t);
  if(state.phase==='ending'&&sound.active?.key==='final'&&sound.active.played)state.clock=Math.max(state.clock,sound.active.t);
  let progress=0;
  for(let i=0;i<5;i++){
   if(state.found.has(i))state.heals[i]=Math.min(1,state.heals[i]+dt*(reduce?1.24:.326));
   progress+=state.heals[i]
  }
  state.restored=progress/5;
  // Let the emulsion settle in plain sight, including on narrow
  // phones. Pauses and background tabs stop the developing clock.
  if(state.drying&&state.clock>=(reduce?.687:1.622)){
   state.drying=false;$('#memory').classList.remove('washing')
  }
  if(state.phase==='intro')intro(state.clock);
  else if(state.phase==='walk')walker.frame(dt);
  else if(state.phase==='inspect')walker.restore(dt);
  else if(state.phase==='study')station.frame(dt);
  else if(state.phase==='reel')film.frame(state.clock);
  else if(state.phase==='ending')end.frame(state.clock);
  sound.tick(dt,state.restored,camera.position,traffic.tram,state.heals,camera.rotation.y,state);
  if(state.phase==='walk'||state.phase==='inspect'||state.phase==='reel'||state.phase==='study')world.pacing(gap);
  if(state.phase!=='back'&&!(state.phase==='ending'&&state.clock>4.29)&&!(state.phase==='intro'&&!reduce&&state.clock<5.1))world.frame(state)
 }
 function visibility(){
  if(!running)return;
  if(document.hidden&&!state.paused){controls.clear();book.help()}
  lastFrame=0;
 }
 document.addEventListener('visibilitychange',visibility);
 addEventListener('resize',()=>{if(state.contextLost)return;world.resize();if(!running||state.paused)world.frame(state)});
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault();
  if(!state.paused)book.help();
  state.contextLost=true;$('#status').hidden=false;$('#status').textContent='Waiting for the graphics display to recover…'
 });
 canvas.addEventListener('webglcontextrestored',()=>{
  state.contextLost=false;world.refresh();world.frame(state);$('#status').hidden=true
 });
 window.__photo=Object.freeze({ready:true,state(){
  const {phase,time,clock,restored,heals,seenEnd,found,paused}=state;
  return {phase,t:time,clock,restored,heals:Array.from(heals),found:[...found],paused,reduce,
   touch:controls.axis.touch,seenEnd,handheld:state.field?.name||null,windowFrame:state.loft?{...state.loft}:null,reading:state.readAt??null,...world.status(),walk:walker.status(),audio:sound.state()}
 },setUI(visible){
  hiddenUI=!visible;tools.hidden=hiddenUI;
  $('#hud').hidden=state.phase!=='walk'||hiddenUI;
  $('#caption').hidden=hiddenUI
 }});
 return {begin(){
  if(running)return;running=true;
  change('intro');
  const lead=opening.finish();
  if((lead.pause||lead.stopped)&&!state.paused)book.help();
  if(!lead.started)sound.say('intro');
  state.time=state.clock=lead.elapsed||0;
  if(lead.skipped){
   arrive(true);
   if(!state.paused&&!document.hidden){
    if(lead.down)controls.inherit(lead.down);
    if(lead.guide)walker.go()
   }
  }
  sound.street();lastFrame=0;raf=requestAnimationFrame(tick)
 }}
}

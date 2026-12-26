import {$} from './grain.js';
import {exposed} from './stockroom.js';

// This is the real opening, not a progress animation. The picture and
// narration run from the same clock that controls entry into the street.
export function preRoll(stage,push,sound,reduce,status,interrupted,firstLight){
 const skip=$('#skip'),zero=[0,0,0,0,0];
 const lead={elapsed:0,started:false,skipped:false,held:false,down:new Set()};
 const up=e=>lead.down.delete(e.code);
 function blur(){lead.down.clear();lead.guide=false}
 const start=performance.now();
 let req,last=0;
 const help=$('#help'),shade=$('#shade'),resume=$('#resume'),layer=[$('#tools'),skip];
 function toggle(){
  if(!lead.started||lead.skipped||interrupted())return;
  lead.stopped=!lead.stopped;
  if(lead.stopped){
   push.hold();sound.pause(true);
   $('#heading').textContent='The Photographer';
   $('#contents').textContent='The photograph is paused. Resume to step inside, or use Skip intro to go straight to the street.';
   for(const n of layer)n.inert=true;
   shade.hidden=false;resume.textContent='Resume';resume.focus({preventScroll:true})
  }else{
   clear();last=performance.now();if(!lead.held)sound.pause(false)
  }
 }
 function clear(){
  shade.hidden=true;$('#contents').replaceChildren();
  for(const n of layer)n.inert=false
 }
 function omit(){
  if(!lead.started||interrupted())return;
  push.hold();lead.skipped=true;skip.hidden=true;stage.dataset.phase='loading';sound.hush();
  status.textContent='Focusing the street…';status.hidden=false
 }
 function key(e){
  if(!lead.started||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  // Skip can beat the first GPU upload. Retain the *next* intentional
  // gesture rather than dropping it or interpreting Skip as movement.
  if(lead.skipped){
   if(interrupted())return;
   if(['KeyG','KeyE','Space','Enter'].includes(e.code)&&
     (document.activeElement?.tagName!=='BUTTON'||e.code.startsWith('Key'))){
    e.preventDefault();lead.guide=!lead.guide
   }else if(['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'].includes(e.code)){
    e.preventDefault();lead.down.add(e.code);
    if(!e.code.startsWith('Shift'))lead.guide=false
   }else if(e.code==='Escape')blur();
   return
  }
  if(e.code==='Escape'){e.preventDefault();toggle();return}
  if(lead.stopped)return;
  if(['Space','Enter'].includes(e.code)&&document.activeElement?.tagName!=='BUTTON'){
   e.preventDefault();omit()
  }
 }
 function play(t){
  req=requestAnimationFrame(play);
  if(reduce||lead.skipped||lead.held||lead.stopped||interrupted())return;
  if(!lead.started){
   if(!exposed()||t-start<108)return;
   lead.started=true;last=t;stage.dataset.phase='intro';firstLight?.();
   $('#title-card').inert=true;
   skip.hidden=false;skip.addEventListener('click',omit);
   help.hidden=false;help.addEventListener('click',toggle);resume.addEventListener('click',toggle);
   addEventListener('keydown',key);
   addEventListener('keyup',up);addEventListener('blur',blur);
   sound.say('intro')
  }
  const dt=Math.min(Math.max(0,(t-last)/1000),.083);last=t;
  sound.tick(dt,0,null,null,zero,0);
  lead.elapsed=Math.max(lead.elapsed+dt,sound.active?.t||0);
  push(lead.elapsed,false);
  if(lead.elapsed>=4.82){
   push.hold();lead.held=true;sound.pause(true);
   status.textContent='Focusing the street…';status.hidden=false
  }
 }
 req=requestAnimationFrame(play);
 window.__photo={ready:false,state:()=>({
  phase:stage.dataset.phase,clock:lead.elapsed,t:lead.elapsed,frames:0,
  paused:!!lead.stopped||interrupted()||lead.held,audio:sound.state()
 })};
 return ()=>{
  cancelAnimationFrame(req);
  skip.removeEventListener('click',omit);removeEventListener('keydown',key);
  removeEventListener('keyup',up);removeEventListener('blur',blur);
  help.removeEventListener('click',toggle);resume.removeEventListener('click',toggle);
  if(lead.stopped)clear();
  if(lead.held&&!lead.stopped&&!interrupted())sound.pause(false);
  if(lead.skipped||lead.held)status.hidden=true;
  return lead
 }
}

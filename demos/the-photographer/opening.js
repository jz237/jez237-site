// Hold the original frame even if visibility or the WebGL device changes
// between the player's click and the first shader compilation.
import {preRoll} from './preroll.js';
export function guard(canvas,sound,status){
 let finishPreview,hold,exposure;
 function firstLight(){
  // Let the composited print and first caption land before the next
  // work unit. The timer also releases the queue on a background tab.
  exposure=new Promise(done=>{
   const frame=requestAnimationFrame(()=>{clearTimeout(timer);done()});
   const timer=setTimeout(()=>{cancelAnimationFrame(frame);done()},112)
  })
 }
 let interrupted=document.hidden,lost=false,waiting=null,resolve;
 function hidden(){
  if(document.hidden){interrupted=true;hold?.();sound.pause(true)}
 }
 function loss(e){
  e.preventDefault();lost=true;interrupted=true;hold?.();sound.pause(true);
  status.hidden=false;status.textContent='Waiting for the graphics display to recover…';
  if(!waiting)waiting=new Promise(r=>{resolve=r})
 }
 function returned(){
  lost=false;
  // Three has its own listener which must finish restoring the device first.
  setTimeout(()=>{
   if(lost)return;
   status.hidden=true;resolve?.();waiting=resolve=null
  },0)
 }
 document.addEventListener('visibilitychange',hidden);
 canvas.addEventListener('webglcontextlost',loss);
 canvas.addEventListener('webglcontextrestored',returned);
 hidden();
 return {
  show(stage,push,reduce){hold=push.hold;finishPreview=preRoll(stage,push,sound,reduce,status,()=>interrupted||lost||document.hidden,firstLight)},
  async ready(){if(exposure)await exposure;while(waiting)await waiting},
  finish(){
   document.removeEventListener('visibilitychange',hidden);
   canvas.removeEventListener('webglcontextlost',loss);
   canvas.removeEventListener('webglcontextrestored',returned);
   return {pause:interrupted||document.hidden,...finishPreview?.()}
  }
 }
}

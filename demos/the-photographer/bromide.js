import {$,smooth} from './grain.js';
import {portraitHold,durations} from './story.js';

// The portrait we turn towards is the real, enlargeable print. Measure
// its seat on the back page, then let it fill the space above subtitles.
// Nothing has to jump from a full-screen duplicate to the smaller photo.
export function placePortrait(back,reduce){
 const photo=$('#portrait'),then=$('#then'),page=$('#backInner');
 const label=$('#message .label'),name=$('#answer'),why=$('#why');
 const letter=$('#message blockquote'),signed=$('#signed'),controls=$('#message .actions');
 const named=portraitHold+7.523,end=durations.final;
 let box;
 function measure(){
  photo.style.transform='none';
  const r=photo.getBoundingClientRect(),w=innerWidth,h=innerHeight;
  const bottom=w<540?93:Math.max(65,h*.128);
  const top=w<540?72:Math.max(29,h*.082);
  const height=Math.max(h*.43,h-bottom-top);
  return {w,h,x:w/2-r.x-r.width/2,y:top+height/2-r.y-r.height/2,
    s:Math.min(w*.82/r.width,height/r.height)}
 }
 function show(el,start,stop,t){
  el.style.opacity=String(smooth(start,stop,t))
 }
 function expose(t,flip){
  back.hidden=false;
  if(!box||box.w!==innerWidth||box.h!==innerHeight)box=measure();
  const k=smooth(named-1.123,named+.184,t);
  // Let the photograph descend into its place as the narrator names him.
  const u=reduce?(t<named?1:0):1-k;
  const dx=box.x*u,dy=box.y*u;
  const rot=reduce?-5.1*(1-u):u*6.5-5.1;
  const tilt=reduce?0:180*(1-flip);
  photo.style.transform='translate('+dx+'px,'+dy+'px) rotateY('+tilt+'deg) rotate('+rot+'deg) scale('+(1+(box.s-1)*u)+')';
  let density=smooth(7.79,reduce?8.38:7.964,t);
  if(reduce)density*=1-smooth(named-.53,named,t)+smooth(named,named+.53,t);
  photo.style.opacity=String(density);
  page.style.setProperty('--laid',String(reduce?smooth(named,named+.57,t):k));
  show(then,named-.241,named+.49,t);
  // Let the lower corner clear the dateline on tall screens. The same
  // line sits to the right of the print on the landscape mount.
  show(label,named+.184,named+.676,t);
  show(name,named+.199,named+.806,t);
  show(why,named+1.78,named+2.56,t);
  // Leave the last spoken line on its own. Nothing follows the pencil
  // but the writer's hand and, after a beat, the player's way back.
  show(letter,end+.04,end+.66,t);
  show(signed,end+.88,end+1.43,t);
  // One quiet beat after the signature. Don't leave a clearly visible
  // button on inert paper while someone reaches to turn it over.
  if(t<end+2.31){
   if(!reduce)show(controls,end+2.14,end+2.31,t);
   return false
  }
  controls.style.opacity='1';
  photo.style.removeProperty('transform');box=null;
  page.style.removeProperty('--laid');
  return true
 }
 return expose
}

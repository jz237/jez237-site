import {smooth} from './grain.js';
import {entry} from './cracks.js';
// The window moves towards the tip of the first tear only once the
// photograph has filled the view. Keep a safety margin on narrow phones.
const target=[entry[0]/2112-.5,entry[1]/1510-.5];

// Let the browser composite the first five seconds independently of WebGL.
// At the end of this pull the same curve supplies the UVs for the fibre shot.
export function dolly(pic,title,contact,desk){
 let view,anim=[];
 function measure(){
  const style=getComputedStyle(pic);
  const w=pic.clientWidth,h=pic.clientHeight;
  const x=innerWidth*.5-parseFloat(style.left),y=innerHeight*.5-parseFloat(style.top);
  view={w,h,x,y,fit:Math.max(innerWidth/(w*.93),innerHeight/(h*.86)),vw:innerWidth,vh:innerHeight}
 }
 function values(t,reduce){
  const k=reduce?0:smooth(.35,6,t),m=smooth(5.3,7.7,t);
  const size=(1+k*(view.fit-1))*(1+m*4);
  const gain=reduce?0:smooth(5.31,6.82,t);
  const tx=target[0]*gain,ty=target[1]*gain;
  const sx=view.x*k-size*view.w*tx,sy=view.y*k-size*view.h*ty;
  const tr='translate(calc(-50% + '+sx+'px),calc(-50% + '+sy+'px)) rotate('+(-5*(1-k))+'deg) scale('+size+')';
  return {tr,size,tx,ty,opacity:1-smooth(.04,1.25,t),strip:1-k}
 }
 function hold(){
  if(!anim.length)return;
  for(const a of anim)a.cancel();
  anim=[];
  apply(values(push.now,false))
 }
 function apply({tr,opacity,strip}){
  pic.style.transform=tr;title.style.opacity=opacity;contact.style.opacity=strip
 }
 function slide(t){
  const frames=Array.from({length:100},(_,i)=>values(i*5.3/99,false));
  const options={duration:5300,fill:'both',easing:'linear'};
  const run=(element,steps)=>{
   const a=element.animate(steps,options);a.currentTime=t*1000;anim.push(a)
  };
  run(pic,frames.map(v=>({transform:v.tr})));
  run(title,frames.map(v=>({opacity:v.opacity})));
  run(contact,frames.map(v=>({opacity:v.strip})))
 }
 function push(t,reduce){
  push.now=t;
  if(!view||view.vw!==innerWidth||view.vh!==innerHeight){
   hold();measure()
  }
  const frame=values(t,reduce);
  if(!reduce&&t<5.12&&pic.animate){
   if(!anim.length)slide(t);
   // Resuming a suspended audio device can shift the two time bases.
   if(Math.abs(anim[0].currentTime-t*1000)>120){
    for(const a of anim)a.currentTime=t*1000
   }
  }else{hold();apply(frame)}
  title.style.pointerEvents=t?'none':'';
  desk.style.opacity=1-smooth(reduce?1:5.77,reduce?2:6.08,t);
  const ratio=frame.size*Math.exp(1.97*Math.max(0,t-6.08)**2);
  push.center[0]=.5+frame.tx;push.center[1]=.5-frame.ty;
  push.field[0]=view.vw/(view.w*ratio);push.field[1]=view.vh/(view.h*ratio)
 }
 push.now=0;push.hold=hold;push.field=[1,1];push.center=[.5,.5];return push
}

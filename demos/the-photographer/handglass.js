import {clamp,$} from './grain.js';
import {collar} from './brass.js';

// A spot on the original emulsion, independent of angle or viewport.
// Keep the wheel and drag gestures local to this piece of paper.
export function handglass(picture){
 const print=$('#print'),switcher=$('#look'),stage=$('#stage');
 let x=.517,y=.435,power=1,drag=null,pin=false,frame=0,retired=false;
 let rim,g;
 const dot=document.createElement('i');dot.id='aim';dot.hidden=true;
 const lens=document.createElement('canvas');lens.id='cell';
 lens.setAttribute('aria-hidden','true');lens.hidden=true;
 stage.append(dot,lens);switcher.hidden=false;
 const listeners=[];
 function on(el,name,fn,opts){
  el.addEventListener(name,fn,opts);
  listeners.push(()=>el.removeEventListener(name,fn,opts))
 }
 function paper(){
  const b=picture.getBoundingClientRect(),style=getComputedStyle(picture);
  const m=new DOMMatrixReadOnly(style.transform),w=parseFloat(style.width),h=parseFloat(style.height);
  return {u:b.left+b.width*.5,v:b.top+b.height*.5,w,h,c:m.a,s:m.b}
 }
 function under(px,py){
  const {u,v,w,h,c,s}=paper();
  return [clamp(.5+((px-u)*c+(py-v)*s)/w),clamp(.5+((py-v)*c-(px-u)*s)/h)]
 }
 function move(e){
  [x,y]=under(e.clientX,e.clientY);
  request()
 }
 function request(){
  if(!retired&&!frame&&(pin||drag))frame=requestAnimationFrame(draw)
 }
 function draw(){
  frame=0;
  if(!(pin||drag)||retired)return;
  const {u,v,w,h,c,s}=paper(),tx=(x-.5)*w,ty=(y-.5)*h;
  const a=u+c*tx-s*ty,b=v+s*tx+c*ty;
  const W=stage.clientWidth,H=stage.clientHeight,top=$('#tools').getBoundingClientRect();
  const safe=getComputedStyle(lens),side=Math.max(6,parseFloat(safe.getPropertyValue('--glassLeft'))||0,parseFloat(safe.getPropertyValue('--glassRight'))||0);
  const start=$('#start').getBoundingClientRect(),portrait=H>=W;
  const title=$('#title-card').getBoundingClientRect();
  const left=portrait?side:Math.max(side,start.right+4,Math.min(title.right+4,W*.421)),right=W-side;
  const high=Math.max(top.top-12,5);
  const low=portrait?Math.min(H-8,start.top-6,Math.max(title.top-6,top.bottom+149)):
   H-Math.max(7,parseFloat(safe.getPropertyValue('--glassFoot'))||0);
  const r=Math.floor(Math.min((right-left)/2,(low-top.bottom-6)/2,
   portrait?clamp(W*.264,80,160):clamp(H*.204,74,185)));
  if(r<37){lens.hidden=dot.hidden=true;return}
  const pos=(px,py)=>{
   const l=clamp(px,left+r,right-r);
   return [l,clamp(py,Math.max(high,l+r>top.left-3?top.bottom+4:high)+r,low-r)]
  };
  let [cx,cy]=pos(a,b);
  if(drag?.finger){
   // Use the unobstructed side of a fingertip; never switch sides in
   // the middle of a stroke unless the finger catches up with the lens.
   const each=([dx,dy])=>pos(a+dx*(r+38),b+dy*(r+38));
   const space=([px,py])=>Math.hypot(px-drag.px,py-drag.py);
   if(!drag.offset||space(each(drag.offset))<r+8){
    const sides=portrait?[[0,-1],[0,1],[-1,0],[1,0]]:[[-1,0],[1,0],[0,-1],[0,1]];
    drag.offset=sides.find(o=>space(each(o))>r+24)||
     sides.sort((l,r)=>space(each(r))-space(each(l)))[0]
   }
   [cx,cy]=each(drag.offset)
  }
  const px=Math.ceil(r*clamp(devicePixelRatio,1.2,2))*2;
  if(!rim||rim.width!==px){
   rim=collar(px);lens.width=lens.height=px;
   g=lens.getContext('2d')
  }
  Object.assign(lens.style,{width:r*2+'px',height:r*2+'px',
   transform:'translate('+(cx-r)+'px,'+(cy-r)+'px)'});
  const separation=Math.hypot(a-cx,b-cy);
  dot.hidden=separation<=r+5;
  if(!dot.hidden)dot.style.transform='translate('+a+'px,'+b+'px)';
  const R=px/2,srcX=x*print.width,srcY=y*print.height;
  const scale=power*Math.max(2.49*w/print.width,r/132)*R/r;
  g.clearRect(0,0,px,px);
  g.save();g.translate(R,R);g.rotate(Math.atan2(s,c));
  g.imageSmoothingQuality='high';
  // A little falloff right at the edge. Do not resample the field
  // through an intermediate bitmap, especially the pencil inscription.
  for(const [radius,mag] of [[.829,.979],[.797,.988],[.779,.995],[.753,1]]){
   const h=R*radius,span=h/(scale*mag);
   g.save();g.beginPath();g.arc(0,0,h,0,Math.PI*2);g.clip();
   g.fillStyle='#281a10';g.fillRect(-h,-h,h*2,h*2);
   g.drawImage(print,srcX-span,srcY-span,span*2,span*2,-h,-h,h*2,h*2);
   g.restore()
  }
  g.restore();
  g.drawImage(rim,0,0);lens.hidden=false
 }
 function show(stay){
  pin=stay;
  switcher.setAttribute('aria-pressed',String(pin));
  if(pin||drag)request();
  else dot.hidden=lens.hidden=true
 }
 function end(){
  const finger=drag?.id;drag=null;
  if(finger!=null&&picture.hasPointerCapture(finger))picture.releasePointerCapture(finger);
  show(false)
 }
 function size(n){power=clamp(power*n,.64,2.4);request()}
 on(switcher,'click',()=>{if(pin||drag)end();else show(true)});
 on(picture,'contextmenu',e=>e.preventDefault());
 on(picture,'pointerdown',e=>{
  if(e.button!==0||drag)return;
  e.preventDefault();
  picture.setPointerCapture(e.pointerId);
  // Tapping again in the same spot puts the glass away.
  const [nx,ny]=under(e.clientX,e.clientY);
  drag={id:e.pointerId,px:e.clientX,py:e.clientY,finger:e.pointerType==='touch',
   ox:e.clientX,oy:e.clientY,now:performance.now(),stow:pin&&Math.hypot(nx-x,ny-y)<.054};
  move(e)
 });
 on(picture,'pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  drag.px=e.clientX;drag.py=e.clientY;
  if(Math.hypot(drag.ox-drag.px,drag.oy-drag.py)>7)drag.moved=true;
  move(e)
 });
 on(picture,'pointerup',e=>{
  if(drag?.id!==e.pointerId)return;
  const tap=!drag.moved&&performance.now()-drag.now<380;
  const keep=tap?!drag.stow:pin;
  move(e);drag=null;show(keep)
 });
 for(const k of ['pointercancel','lostpointercapture'])
  on(picture,k,e=>{if(drag?.id===e.pointerId)end()});
 on(picture,'wheel',e=>{
  if(!pin&&!drag||e.ctrlKey)return;
  e.preventDefault();move(e);
  size(Math.exp(-clamp(e.deltaY,-120,120)*.0023))
 },{passive:false});
 on(window,'keydown',e=>{
  if(!(pin||drag)||e.altKey||e.metaKey||e.ctrlKey)return;
  const step=e.shiftKey?5:20;
  if(e.key==='Escape')end();
  else if(e.key==='+'||e.key==='=')size(1.18);
  else if(e.key==='-')size(1/1.18);
  else if(e.key==='Home'||e.key==='0'){power=1;x=.517;y=.435}
  else if(e.key==='ArrowLeft')x=clamp(x-step/print.width);
  else if(e.key==='ArrowRight')x=clamp(x+step/print.width);
  else if(e.key==='ArrowDown')y=clamp(y+step/print.height);
  else if(e.key==='ArrowUp')y=clamp(y-step/print.height);
  else return;
  e.preventDefault();request()
 });
 on(window,'resize',request);on(window,'blur',end);
 on(window,'pointerdown',e=>{
  if(!switcher.contains(e.target)&&!picture.contains(e.target))end()
 },true);
 const watcher=new MutationObserver(()=>{
  if(['title','loading'].includes(stage.dataset.phase))return;
  retired=true;watcher.disconnect();cancelAnimationFrame(frame);end();
  for(const cleanup of listeners)cleanup();
  dot.remove();lens.remove();switcher.hidden=true;
  rim=g=null
 });
 watcher.observe(stage,{attributes:true,attributeFilter:['data-phase']})
}

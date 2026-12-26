import {clamp} from './grain.js';
// Show the entire plate on opening. Every zoom keeps the detail being studied
// under the same finger. Pinching and walking never share pointer state.
export function plateView(host,src,alt,aligned){
 const frame=document.createElement('div'),img=new Image();
 frame.className='loupe';frame.tabIndex=0;
 frame.setAttribute('aria-label','Photograph. Tap to zoom. Drag to move. Plus and minus to change scale. Arrow keys to pan.');
 img.draggable=false;img.src=src;img.alt=alt;frame.append(img);
 const hint=document.createElement('div');hint.className='label';
 const pointers=new Map();
 let scale=1,x=0,y=0,tap=null;
 function bound(){
  const w=(img.clientWidth*scale-frame.clientWidth)/2,h=(img.clientHeight*scale-frame.clientHeight)/2;
  x=w>0?clamp(x,-w,w):0;y=h>0?clamp(y,-h,h):0;
  img.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';
  frame.classList.toggle('large',scale>1);
  const label=scale>1?'Drag to explore  ·  Tap to fit':'Tap or pinch to magnify';
  if(hint.textContent!==label)hint.textContent=label;
  aligned?.(frame,img,scale,hint)
 }
 const zoom=(level,l,t)=>{
  const next=clamp(level,1,5),r=frame.getBoundingClientRect();
  const cx=l-r.left-r.width/2,cy=t-r.top-r.height/2;
  x=cx+(x-cx)*next/scale;y=cy+(y-cy)*next/scale;scale=next;bound()
 };
 function pose(){
  const [p,b]=[...pointers.values()];
  return b?[(p.x+b.x)/2,(p.y+b.y)/2,Math.hypot(p.x-b.x,p.y-b.y)]:[p.x,p.y,0]
 }
 frame.onpointerdown=e=>{
  if(e.button!==0)return;
  frame.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  tap=pointers.size===1?[e.clientX,e.clientY]:null
 };
 frame.onpointermove=e=>{
  const p=pointers.get(e.pointerId);if(!p)return;
  const [a,b,c]=pose();
  if(tap&&Math.hypot(e.clientX-tap[0],e.clientY-tap[1])>7)tap=null;
  p.x=e.clientX;p.y=e.clientY;
  const [d,f,g]=pose();x+=d-a;y+=f-b;
  if(c>1&&g>1)zoom(scale*g/c,d,f);else bound()
 };
 frame.onpointerup=e=>{
  if(pointers.has(e.pointerId)&&tap)zoom(scale>1.01?1:2.65,...tap);
  pointers.delete(e.pointerId);tap=null
 };
 frame.onpointercancel=frame.onlostpointercapture=e=>{pointers.delete(e.pointerId);tap=null};
 frame.addEventListener('wheel',e=>{
  e.preventDefault();zoom(scale*Math.exp(-e.deltaY*.0019),e.clientX,e.clientY)
 },{passive:false});
 frame.onkeydown=e=>{
  if(e.key==='ArrowLeft')x+=55;
  else if(e.key==='ArrowRight')x-=55;
  else if(e.key==='ArrowUp')y+=55;
  else if(e.key==='ArrowDown')y-=55;
  else if(['+','='].includes(e.key))scale=Math.min(5,scale*1.5);
  else if(e.key==='-')scale=Math.max(1,scale/1.5);
  else if(e.key==='Enter'||e.key===' ')scale=scale>1?1:2.65;
  else return;
  e.preventDefault();bound()
 };
 host.append(frame,hint);
 const observer=new ResizeObserver(bound);
 if(!img.complete||!img.naturalWidth)frame.dataset.status='Developing…';
 img.onload=()=>{delete frame.dataset.status;bound()};
 img.onerror=()=>{frame.dataset.status='This photograph couldn’t load. Come back to try again.'};
 observer.observe(frame);bound();frame.focus({preventScroll:true});
 return ()=>observer.disconnect()
}

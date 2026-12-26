import {clamp} from './grain.js';
import {plateView} from './loupe.js';

// Two real photographs with the same registration. Clip the outer
// sleeves rather than the images, so the dividing wire stays under the
// finger even when the prints are enlarged and panned together.
export function registerPrints(host){
 const make=(tag,c)=>{
  const el=document.createElement(tag);el.className=c;return el
 };
 const old=make('div','silver'),fresh=make('div','colour');
 const repaired=new Image(),wire=make('div','wire'),tabs=make('nav','pair');
 let layer,img,scale=1,label,fraction=.5,pointer=null,last;
 tabs.setAttribute('aria-label','Compare the two prints');
 wire.setAttribute('role','slider');
 wire.setAttribute('aria-label','Original on the left, restored on the right. Move the divider.');
 wire.setAttribute('aria-valuemin','0');wire.setAttribute('aria-valuemax','100');
 wire.innerHTML='<span aria-hidden="true">‹ ›</span>';
 repaired.draggable=false;repaired.alt='The same street in colour, with both corners and the date intact.';
 repaired.src='plates/mended.webp';fresh.append(repaired);
 const keys=['Original','Compare','Restored'].map((title,i)=>{
  const b=make('button','');
  b.textContent=title;b.onclick=()=>set([1,.5,0][i]);
  tabs.append(b);return b
 });
 host.append(tabs);
 function bounds(){
  const w=Math.min(layer.clientWidth,img.clientWidth*scale);
  const h=Math.min(layer.clientHeight,img.clientHeight*scale);
  return {w,h,side:(layer.clientWidth-w)*.5,top:(layer.clientHeight-h)*.5}
 }
 function place(){
  const {w,h,side,top}=bounds(),k=fraction===1?0:fraction===0?2:1;
  const left=side+w*fraction;
  layer.style.setProperty('--seam',left+'px');
  const show=k===1&&!layer.dataset.status;
  wire.hidden=!show;wire.tabIndex=show?0:-1;
  wire.setAttribute('aria-valuenow',String(Math.round(fraction*100)));
  wire.setAttribute('aria-valuetext',Math.round(fraction*100)+' percent original');
  wire.style.top=top+'px';wire.style.height=h+'px';
  layer.dataset.print=['found','both','mended'][k];
  if(last!==k){
   keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===k)));
   last=k
  }
  if(!layer.dataset.status)label.textContent=k===1?(scale>1?'Drag to pan · Tap to fit':'Slide the line · Tap to zoom'):
   (scale>1?'Drag to pan · Tap to fit':'Tap or pinch to magnify')
 }
 function set(x){
  fraction=clamp(x);
  const focused=document.activeElement===wire;
  place();
  if(focused&&wire.hidden)keys[last].focus({preventScroll:true})
 }
 function split(e){
  const {w,side}=bounds();
  if(w)set(clamp((e.clientX-layer.getBoundingClientRect().left-side)/w,.012,.988))
 }
 wire.onpointerdown=e=>{
  e.stopPropagation();
  if(e.button!==0||pointer!==null)return;
  e.preventDefault();pointer=e.pointerId;wire.setPointerCapture(pointer)
 };
 wire.onpointermove=e=>{
  if(e.pointerId!==pointer)return;
  e.stopPropagation();split(e)
 };
 wire.onpointerup=e=>{
  if(e.pointerId!==pointer)return;
  e.stopPropagation();pointer=null;
  if(fraction<.03||fraction>.97)set(Math.round(fraction))
 };
 wire.onpointercancel=wire.onlostpointercapture=e=>{if(e.pointerId===pointer)pointer=null};
 wire.onkeydown=e=>{
  const jump=e.shiftKey?.01:.05;
  const positions={ArrowLeft:fraction-jump,ArrowRight:fraction+jump,
   ArrowUp:fraction+jump,ArrowDown:fraction-jump,Home:0,End:1,Enter:.5,' ':.5};
  if(!Object.hasOwn(positions,e.key))return;
  e.stopPropagation();e.preventDefault();set(positions[e.key])
 };
 function align(frame,plate,zoom,hint){
  if(!layer){
   layer=frame;img=plate;label=hint;
   layer.classList.add('matched');
   old.append(img);layer.append(old,fresh,wire)
  }
  scale=zoom;
  repaired.style.transform=img.style.transform;
  place()
 }
 const release=plateView(host,'plates/torn.webp',
  'Market Street as found. A scratch cuts through the cab. Two corners are missing.',align);
 repaired.onload=place;
 function missing(){
  keys[1].disabled=keys[2].disabled=true;
  set(1);label.textContent='Restored print unavailable'
 }
 repaired.onerror=missing;
 if(repaired.complete&&!repaired.naturalWidth)missing();
 return ()=>{
  repaired.onload=repaired.onerror=null;img.onload=img.onerror=null;
  release()
 }
}

import {$} from './grain.js';

// The print belongs at Walter's end of the table. Centre it on the same
// porcelain and verticals regardless of the size of the viewing aperture.
export function register(state,can,centre,sound){
 const lift=$('#lift'),card=$('#inHand'),image=card.querySelector('img');
 let raised=false,comparing=false,last='',aperture=null;
 const rim=$('#returnBar'),tools=$('#tools'),tray=$('#study');
 function measure(){
  aperture={w:innerWidth,h:innerHeight,
   top:Math.max(rim.getBoundingClientRect().bottom,tools.getBoundingClientRect().bottom)+8,
   low:tray.getBoundingClientRect().top-33}
 }
 const changed=()=>{aperture=null};
 if(typeof ResizeObserver!=='undefined'){
  const watch=new ResizeObserver(changed);
  for(const node of [rim,tools,tray])watch.observe(node)
 }
 addEventListener('resize',changed);
 function rest(){
  raised=comparing=false;last='';changed();
  card.classList.remove('through','lifted');card.hidden=true;
  lift.setAttribute('aria-pressed','false');lift.textContent='Lift portrait'
 }
 function ready(enabled){
  rest();lift.hidden=!enabled
 }
 function toggle(){
  if(lift.hidden||!can())return;
  if(raised){rest();sound.rustleCard();return}
  const rose=$('#then img');
  if(!rose.complete||!rose.naturalWidth)return;
  centre();image.src=rose.src;raised=true;
  card.hidden=false;card.classList.add('lifted');
  lift.setAttribute('aria-pressed','true');lift.textContent='Put down';
  sound.rustleCard()
 }
 lift.onclick=toggle;
 function frame(span,lens,x,y,touch){
  if(!raised)return;
  const w=innerWidth,h=innerHeight;
  if(aperture?.w!==w||aperture.h!==h)measure();
  const {top,low}=aperture;
  const nominal=h*1.235/span;
  const size=Math.min(nominal,.741*w,Math.max(64,(low-top)*.956));
  // Fit the rotated corners, 25px paper strip and the full touch bars.
  // After deliberately magnifying, the loupe can extend beyond the frame.
  const cy=Math.max(top+.529*size,Math.min(low-.508*size,h*.5+.015*size));
  const high=size*lens;
  const px=(-.023*high-x*w*lens),py=(cy-.5*h)*lens+y*h*lens;
  const css=[high,px,py].map(n=>n.toFixed(2)).join('.');
  if(last!==css){
   last=css;
   card.style.width=(high*1.25)+'px';card.style.height=high+'px';
   card.style.transform='translate3d('+px+'px,'+py+'px,0) translate(-50%,-50%) rotate(-.62deg)';
   card.style.setProperty('--rim',Math.max(4,high*.0194)+'px')
  }
  card.classList.toggle('through',touch||comparing)
 }
 function compare(on){
  comparing=on&&raised&&can();
  if(!comparing)card.classList.remove('through')
 }
 addEventListener('keyup',e=>{if(e.code==='KeyC')compare(false)});
 addEventListener('blur',()=>compare(false));
 document.addEventListener('visibilitychange',()=>compare(false));
 return {ready,frame,toggle,compare}
}

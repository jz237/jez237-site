import {$,touch} from './field.js';
import {clamp} from './shapes.js';
export function controls(canvas,actions){
  const state={keys:new Set(),stick:{x:0,y:0},zoom:false};
  const stride=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'];
  state.walking=()=>stride.some(k=>state.keys.has(k))||Math.hypot(state.stick.x,state.stick.y)>.17;
  const pad=$('stick'),nub=pad.firstElementChild;
  let pan=null,move=null,pinch=null;
  const points=new Map();
  const spread=()=>{const [a,b]=points.values();return Math.max(16,Math.hypot(a.x-b.x,a.y-b.y))};
  const forget=id=>{points.delete(id);if(points.size<2)pinch=null;};
  const resetPad=()=>{move=null;state.stick.x=state.stick.y=0;nub.style.transform='none'};
  const clear=()=>{resetPad();pan=null;points.clear();pinch=null;state.keys.clear();state.zoom=false};
  state.clear=clear;
  const route=event=>{
    if(move!==event.pointerId)return;
    const r=pad.getBoundingClientRect(),x=event.clientX-r.left-r.width*.5,y=event.clientY-r.top-r.height*.5;
    let lim=r.width*.312,den=Math.max(lim,Math.hypot(x,y));
    state.stick.x=x/den;state.stick.y=-y/den;
    nub.style.transform='translate('+x/den*lim+'px,'+y/den*lim+'px)';
  };
  pad.onpointerdown=e=>{if(move!==null)return;move=e.pointerId;pad.setPointerCapture(move);route(e)};
  pad.onpointermove=route;
  pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>{if(e.pointerId===move)resetPad()};
  canvas.onpointerdown=e=>{
    if(!actions.free()||points.size>=2)return;
    canvas.setPointerCapture(e.pointerId);
    points.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(points.size===2){pan=null;pinch=spread();return}
    pan={id:e.pointerId,x:e.clientX,y:e.clientY,d:0,marker:$('trace').contains(e.target)};
    if(e.button===2)state.zoom=true;
  };
  $('trace').onpointerdown=e=>{
    if(e.pointerType==='touch'&&actions.free()){e.preventDefault();canvas.onpointerdown(e)}
  };
  // Keep the second finger in the gesture even when it lands on an overlay.
  document.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'||!pan||points.size!==1||!actions.free()||e.target===canvas||pad.contains(e.target))return;
    e.preventDefault();e.stopPropagation();
    canvas.setPointerCapture(e.pointerId);
    points.set(e.pointerId,{x:e.clientX,y:e.clientY});
    pan=null;pinch=spread();
  },{capture:true});
  canvas.onpointermove=e=>{
    let curr=points.get(e.pointerId);if(!curr)return;
    curr.x=e.clientX;curr.y=e.clientY;
    if(pinch!==null){
      let span=spread();actions.zoom(Math.log(span/pinch)*6.4);pinch=span;return;
    }
    if(!pan||pan.id!==e.pointerId)return;
    let x=e.clientX-pan.x,y=e.clientY-pan.y;
    pan.d+=Math.abs(x)+Math.abs(y);
    if(pan.d>3){
      let scale=(e.pointerType==='touch'?2.07:1.93)/Math.max(375,Math.min(900,innerHeight));
      actions.look(-x*scale,y*scale*.914);
    }
    pan.x=e.clientX;pan.y=e.clientY;
  };
  canvas.onpointerup=e=>{
    forget(e.pointerId);
    if(!pan||pan.id!==e.pointerId)return;
    if(pan.d<8&&e.button===0){
      if(pan.marker)actions.follow();else actions.point(e.clientX,e.clientY);
    }
    state.zoom=false;pan=null;
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{forget(e.pointerId);if(e.pointerId===pan?.id){state.zoom=false;pan=null}};
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onwheel=e=>{if(actions.free()){e.preventDefault();actions.zoom(-Math.sign(e.deltaY))}};
  const ids=['luca','cosmo','taco'];
  for(let btn of document.querySelectorAll('.cat'))btn.onclick=()=>actions.swap(btn.dataset.cat);
  for(let [id,fn] of Object.entries({
    wake:actions.wake,'normal-view':()=>actions.zoom(0),'first-sound':actions.mute,mute:actions.mute,'film-mute':actions.mute,'resume-sound':actions.resume,focus:actions.sense,
    leap:actions.jump,trace:actions.follow,notes:actions.guide,close:actions.guide,return:actions.guide,home:actions.home,
    reveal:actions.story,skip:actions.skip,again:actions.again,'truth-close':actions.back,new:actions.restart
  }))$(id).onclick=()=>{fn();if(document.activeElement===$(id)&&!$(id).matches(':focus-visible'))$(id).blur()};
  const pick=$('meet'),photo=$('first-photo'),portrait=$('tortie');
  // Either view can launch the game. A missing JPEG must not leave a
  // blank opening or trap the player waiting for a remote image.
  function picture(shown){
    $('start').classList.toggle('live',!shown);
    pick.querySelector('span').textContent=shown?'See all three':'Back to photo';
    pick.setAttribute('aria-expanded',String(shown));
    photo.setAttribute('aria-hidden',String(!shown));
  }
  const missing=()=>{picture(false);pick.hidden=true};
  portrait.addEventListener('error',missing,{once:true});
  if(portrait.complete&&!portrait.naturalWidth)missing();
  pick.onclick=()=>picture($('start').classList.contains('live'));
  $('start').onclick=e=>{if(!e.target.closest('button')&&!$('wake').disabled)actions.wake()};
  $('guide').onclick=e=>{if(e.target===$('guide'))actions.guide()};
  window.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return;
    const k=e.code;
    if(k==='Escape'){e.preventDefault();if(!e.repeat)actions.escape();return}
    if(['Enter','Space'].includes(k)&&e.target.closest?.('button')&&e.target.matches(':focus-visible'))return;
    if(k==='KeyM'){if(!e.repeat)actions.mute();return}
    if(k==='KeyH'||k==='Slash'){if(!e.repeat)actions.guide();return}
    if((k==='Enter'||k==='Space')&&document.body.dataset.phase==='asleep'){e.preventDefault();if(!e.repeat)actions.wake();return}
    if(actions.hunting()&&stride.includes(k)){
      e.preventDefault();state.keys.add(k);return;
    }
    if(!actions.free())return;
    if(k==='Space'||k.startsWith('Arrow'))e.preventDefault();
    if(e.repeat)return;
    if(['Digit1','Digit2','Digit3'].includes(k))actions.swap(ids[Number(k.slice(-1))-1]);
    else if(k==='KeyE')actions.sense();
    else if(k==='Space')actions.jump();
    else if(k==='KeyQ')actions.follow();
    else if(k==='KeyB')actions.bat();
    else if(k==='KeyZ')state.zoom=true;
    else state.keys.add(k);
  });
  window.addEventListener('keyup',e=>{
    state.keys.delete(e.code);if(e.code==='KeyZ')state.zoom=false;
  });
  window.addEventListener('blur',clear);
  return state;
}

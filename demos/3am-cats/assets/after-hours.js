// These are views of the live simulation. No video, network or device
// capture: rotate the one scene render through four small monitor buffers.
import {vec,step,clamp,damp,mix,sin,cos,bearing,PI} from './shapes.js';
import {$,touch} from './field.js';
import {roving} from './roving.js';
import {roomAt} from './walk.js';
import {score,favourites,stage} from './company-time.js';
const ids=['luca','cosmo','taco'];
const feed=[
  ['Parlor',[-3.385,2.29,-.443],[.59,.28,-3.124],88],
  ['West wall',[1.155,2.078,-2.872],[-2.92,.304,-2.728],76],
  ['Kitchen',[-4.18,2.351,-.421],[-5.963,.38,-3.41],84],
  ['Bedroom',[.22,2.466,5.214],[.074,.518,2.311],99]
];
const titles={luca:'Luca’s stash',cosmo:'The throne',taco:'The cat tree',greet:'Nose to nose',brush:'Cheek rub',spar:'Play fight',wash:'Bath time',bank:'Night watch',float:'Free camera',single:'Night vision'};
const plain={luca:[[-2.458,.516,-3.061],[-2.557,.174,-4.142],36],cosmo:[[1.18,.693,1.478],[2.79,.681,1.854],29],taco:[[-1.697,.816,-1.01],[-3.046,.781,-1.063],23]};
const stamp=s=>String(s).padStart(2,'0');
const clock=t=>stamp(3+Math.floor(t/3600)%21)+':'+stamp(Math.floor(t/60)%60)+':'+stamp(Math.floor(t)%60);
function text(el,s){if(el.textContent!==s)el.textContent=s}
export function director({scene,cast,walk,cam,render,props,night,reduced,audio,ui,input,mute,enter,leave,enabled}){
  const modal=$('booth'),tray=$('director'),wall=$('bank'),finder=$('finder'),tips=$('tips');
  const show=roving(cast,walk,reduced,audio),listener={x:0,z:0,yaw:0,pitch:0,eye:1,floor:0};
  const lens=vec(),direction=vec(),keys=new Set(),touches=new Map();
  let mode='',which=0,cycle=0,story='',age=0,hidden=false,fitted=false,intermission=0,tracking='';
  let fov=52,yaw=0,pitch=0,stick=0,padX=0,padY=0,pan=0,panStart=0,spread=0;
  const lift=new Map(),pad=$('steer');
  const cards=feed.map(([name],i)=>{
    const prop=document.createElement('button'),panel=document.createElement('canvas'),label=document.createElement('span'),time=document.createElement('time');
    prop.append(panel,label,time);wall.append(prop);label.textContent='0'+(i+1)+'  '+name;
    prop.ariaLabel='Camera '+(i+1)+': '+name;prop.dataset.id=String(i+1);prop.onclick=()=>switchTo('single',i);
    return {name,prop,panel,time,ctx:panel.getContext('2d',{alpha:false}),count:0,ratio:1};
  });
  const names=ids.map(id=>{
    const tag=document.createElement('button'),cat=document.createElement('b'),room=document.createElement('span');
    tag.dataset.follow=id;tag.title='Follow '+id[0].toUpperCase()+id.slice(1)+' from room to room';
    tag.onclick=()=>switchTo('single',0,id);
    cat.textContent=id[0].toUpperCase()+id.slice(1);tag.append(cat,document.createTextNode('  '),room);$('readout').append(tag);return room;
  });
  function listen(eye){
    listener.x=eye.x;listener.z=eye.z;listener.yaw=yaw;listener.eye=eye.y;
  }
  function reset(){
    keys.clear();touches.clear();lift.clear();padX=padY=pan=stick=spread=0;pad.firstElementChild.style.transform='none';
  }
  function clean(on){
    hidden=on;tray.classList.toggle('unframed',on);
    if(on)document.activeElement?.blur();
  }
  function close(){
    if(modal.open)modal.close();
    if(!mode)return;
    reset();mode=story=tracking='';clean(false);scene.userData.infrared=scene.userData.irTick=0;
    document.body.classList.remove('directing');tray.hidden=true;
    cam.aspect=innerWidth/innerHeight;
    leave();cam.updateProjectionMatrix();
    render.domElement.focus({preventScroll:true});
  }
  function permit(){
    if(mode)return true;
    if(!enabled())return false;
    if(walk.jumping){ui.note('Let the landing finish first.');return false}
    return true;
  }
  function open(){
    if(!permit()||modal.open)return;
    reset();input.clear();modal.showModal();modal.scrollTop=0;
    audio.visibility(true);
  }
  function switchTo(next,selection=0,follow=''){
    if(!permit())return;
    const chosen=Object.hasOwn(score,next)||Object.hasOwn(favourites,next);
    if(modal.open)modal.close();
    if(!mode){
      enter();tray.hidden=false;document.body.classList.add('directing');
      if(!chosen)show.start();
      if(next==='float'){
        lens.set(-.438,.489,-.443);yaw=-.34;pitch=-.107;fov=59;
      }
    }else if(next==='float'&&mode!=='float'){
      lens.copy(cam.position);cam.getWorldDirection(direction);yaw=bearing(direction.x,direction.z);
      pitch=Math.asin(clamp(direction.y,-1,1));fov=clamp(cam.fov,31,78);
      if(mode==='bank'||mode==='single'){lens.set(-.438,.489,-.443);yaw=-.34;pitch=-.107;fov=59}
    }
    reset();clean(false);age=intermission=0;tracking=follow;
    if(chosen)show.start(next);
    else if(story)show.release();
    story=chosen?next:'';
    mode=chosen?'moment':next;which=selection;cycle=0;
    tray.dataset.view=mode;fitted=false;
    const matrix=mode==='bank',ir=matrix||mode==='single';
    wall.hidden=!matrix;finder.hidden=mode!=='single';
    $('crane').hidden=mode!=='float';
    $('readout').hidden=!matrix;
    $('reprise').hidden=!score[story];
    $('cut').hidden=mode==='float';
    $('overview').hidden=matrix||mode==='moment';
    $('overview').textContent=ir?'All four':'Night watch';
    $('fade-ui').hidden=matrix;
    $('shot-name').textContent=titles[story||mode];
    if(finder.hidden===false)$('cam-tag').textContent='IR 0'+(selection+1)+' · '+feed[selection][0];
    tips.style.opacity='1';
    tips.textContent=matrix?'Select a feed to enlarge':mode==='single'?'1 – 4 to switch · C for all four':
      mode==='float'?(touch?'Drag to look · Pinch to zoom · Tap to restore UI':'WASD to fly · Drag to look · R / F for height · Scroll to zoom · H to hide'):
      (touch?'Tap the picture to restore hidden controls':'H to hide controls · Esc to return');
    if(touch&&mode==='single')tips.textContent='Tap All four to change rooms';
    if(tracking)tips.textContent='The feed switches rooms with '+tracking[0].toUpperCase()+tracking.slice(1);
    if(matrix)fit();
    else picture(show.now);
    $('back-cat').focus({preventScroll:true});$('back-cat').blur();
  }
  function fit(){
    if(mode!=='bank')return;
    for(const k of cards){
      const {width:w,height:h}=k.prop.getBoundingClientRect();
      if(!w||!h)return;
      const scale=Math.min(devicePixelRatio,1.65,1040/w,580/h);
      k.panel.width=Math.max(1,Math.round(w*scale));k.panel.height=Math.max(1,Math.round(h*scale));k.ratio=w/h;
    }
    fitted=true;
  }
  function project(aspect,angle){
    if(Math.abs(aspect-cam.aspect)<.00001&&Math.abs(angle-cam.fov)<.0001)return;
    cam.aspect=aspect;cam.fov=angle;cam.updateProjectionMatrix();
  }
  function picture(now){
    const ir=mode==='single'||mode==='bank';
    scene.userData.infrared=ir?1:0;scene.userData.irTick=ir&&!reduced?Math.floor(now*12)%171:0;
    const aspect=innerWidth/innerHeight;
    if(ir){
      if(mode==='bank'){
        if(!fitted)fit();
        which=cycle++%4;
      }
      let track;
      if(tracking){
        const p=cast[tracking].root.position;
        const zone=roomAt(p.x,p.z);
        which=zone==='Bedroom'?3:zone==='Kitchen'?2:p.x<-1.82?1:0;
        track=direction.copy(p);track.y+=.224;
        text($('cam-tag'),'IR 0'+(which+1)+' · '+feed[which][0]+'  /  '+tracking);
      }
      const card=cards[which],[,at,goal,horizontal]=feed[which];
      const ratio=mode==='bank'?card.ratio:aspect;
      const vertical=360/PI*Math.atan(Math.tan(horizontal*PI/360)/ratio);
      const angle=clamp(vertical,53,106);
      cam.position.fromArray(at);
      if(track){
        // A pan-and-tilt crop, still anchored to the same physical lens.
        const d=cam.position.distanceTo(track);
        const span=clamp(.922+.049*d,1,1.34)*Math.max(.662,1/ratio);
        project(ratio,clamp(360/PI*Math.atan(span/Math.max(.16,d)),13,96));
        cam.lookAt(track);
      }else{project(ratio,angle);cam.lookAt(...goal)}
      const label=clock(night.time+show.now);
      if(mode==='bank'){
        text(card.time,label);
        ids.forEach((id,i)=>{
          const p=cast[id].root.position;text(names[i],roomAt(p.x,p.z));
        });
        // One fixed microphone for the mosaic. Do not pan the entire
        // sound field between four rooms on consecutive frames.
        listener.x=-.19;listener.z=-1.169;listener.eye=.88;listener.yaw=0;listener.pitch=0;
      }else text(finder.querySelector('time'),label);
    }else if(mode==='float'){
      project(aspect,fov);
      cam.position.copy(lens);cam.rotation.set(pitch,-yaw,0,'YXZ');
    }else{
      const [x,z]=stage;
      const social=score[story];
      let [at,to,wide]=plain[story]||[[x+.072,story==='brush'?.961:.432,z+(story==='brush'?1.69:1.516)],[x,.232,z],story==='wash'?24:story==='brush'?31:28];
      const sway=reduced?0:.027*sin(age*.519);
      let widen=social?step(.146,.406,Math.abs(.5-age/social[2])):0;
      const view=wide+9*widen;
      // Match the horizontal field on phones, not just the camera distance.
      let angle=360/PI*Math.atan(Math.tan(view*PI/360)*clamp(1.482/aspect,1,3.95));
      project(aspect,Math.min(103,angle));
      cam.position.set(at[0]+sway,at[1],at[2]);cam.lookAt(...to);
    }
    cam.updateMatrixWorld();
    if(mode!=='bank'){
      cam.getWorldDirection(direction);
      listen(cam.position);listener.yaw=bearing(direction.x,direction.z);listener.pitch=Math.asin(clamp(direction.y,-1,1));
    }
  }
  function free(x,y,z){
    if(y<.099||y>2.91||x< -8.048||x>3.593||z< -5.407||z>5.386||(z>0&&x< -3.581))return false;
    for(const [a,b,w,d,h] of props.blocks){
      if(y<h+.085&&Math.abs(x-a)<w*.5+.059&&Math.abs(z-b)<d*.5+.059)return false;
    }
    return true;
  }
  function fly(dt){
    const key=(...codes)=>codes.some(k=>keys.has(k))?1:0;
    const fore=key('KeyW','ArrowUp')-key('KeyS','ArrowDown')+padY;
    const side=key('KeyD','ArrowRight')-key('KeyA','ArrowLeft')+padX;
    const dy=key('KeyR','PageUp')-key('KeyF','PageDown')+[...lift.values()].reduce((a,b)=>a+b,0);
    const d=dt*(keys.has('ShiftLeft')?3.081:1.39)/Math.max(1,Math.hypot(fore,side,dy));
    if(!d||!(fore||side||dy))return;
    const dx=(sin(yaw)*fore+cos(yaw)*side)*d,dz=(-cos(yaw)*fore+sin(yaw)*side)*d;
    const times=Math.ceil(d/.052);
    for(let i=0;i<times;i++){
      const {x,y,z}=lens;
      if(free(x+dx/times,y,z))lens.x+=dx/times;
      if(free(lens.x,y,z+dz/times))lens.z+=dz/times;
      if(free(lens.x,y+dy*d/times,lens.z))lens.y+=dy*d/times;
    }
  }
  function tick(dt,now){
    age+=dt;
    show.tick(dt,now);
    if(mode==='float')fly(dt);
    if(mode==='moment'&&score[story]&&!show.paired){
      intermission+=dt;
      if(intermission>.42){
        // The encounter ends. Keep rolling rather than leaving an empty
        // close-up; the player can pick any scene again in Cameras.
        const keep=hidden;switchTo('float');if(keep)clean(true);
      }
    }
    picture(now);
    if(age>5.36)tips.style.opacity='0';
    audio.listen(listener,'observer',false,false);
  }
  function after(){
    if(mode!=='bank'||!fitted)return;
    const k=cards[which],to=k.panel;
    k.ctx.drawImage(render.domElement,0,0,to.width,to.height);k.count++;
  }
  $('views').onclick=$('choose-view').onclick=open;
  modal.addEventListener('close',()=>audio.visibility(document.hidden||ui.open));
  modal.addEventListener('click',e=>{
    const b=e.target.closest('[data-lens]');
    if(b)switchTo(b.dataset.lens);
    else if(e.target===modal){
      const r=modal.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
    }
  });
  $('back-cat').onclick=close;
  $('cut').onclick=()=>switchTo('float');
  $('fade-ui').onclick=()=>clean(true);
  $('reprise').onclick=()=>switchTo(story);
  $('overview').onclick=()=>switchTo('bank');
  $('sound-view').onclick=mute;
  window.addEventListener('resize',()=>{fitted=false});
  window.addEventListener('blur',reset);
  document.addEventListener('visibilitychange',reset);
  window.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const k=e.code;
    if(modal.open){
      e.stopImmediatePropagation();
      if(k==='KeyC'||k==='KeyV'){e.preventDefault();if(!e.repeat)switchTo(k==='KeyC'?'bank':'float')}
      return;
    }
    if(!mode&&(k!=='KeyC'&&k!=='KeyV'||!permit()))return;
    e.stopImmediatePropagation();
    if(k==='Tab'||((k==='Space'||k==='Enter')&&e.target.closest?.('button')&&e.target.matches(':focus-visible')))return;
    e.preventDefault();if(e.repeat)return;
    if(k==='Escape')close();
    else if(k==='KeyC')switchTo('bank');
    else if(k==='KeyV')switchTo('float');
    else if(k==='KeyH'&&mode!=='bank')clean(!hidden);
    else if(k==='KeyM')mute();
    else if(k==='KeyO')open();
    else if(k==='Equal'||k==='Minus')fov=clamp(fov+(k==='Equal'?-6:6),17,95);
    else if(/^Digit[1-4]$/.test(k))switchTo('single',Number(k.slice(-1))-1);
    else keys.add(k);
  },true);
  window.addEventListener('keyup',e=>keys.delete(e.code),true);
  const distance=()=>{const [a,b]=touches.values();return Math.max(8,Math.hypot(a.x-b.x,a.y-b.y))};
  tray.addEventListener('pointerdown',e=>{
    if(e.target.closest('button,#steer')||touches.size>1)return;
    tray.setPointerCapture(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    pan=0;panStart=performance.now();
    if(touches.size===2)spread=distance();
  });
  tray.addEventListener('pointermove',e=>{
    const last=touches.get(e.pointerId);if(!last)return;
    const dx=e.clientX-last.x,dy=e.clientY-last.y;
    last.x=e.clientX;last.y=e.clientY;pan+=Math.hypot(dx,dy);
    if(mode!=='float')return;
    if(touches.size===2){
      let next=distance();fov=clamp(fov*spread/next,17,95);spread=next;pan=20;return;
    }
    const k=fov*.029/Math.max(392,Math.min(innerHeight,900));
    yaw-=dx*k;pitch=clamp(pitch+dy*k,-1.482,1.482);
  });
  function drop(e){
    if(!touches.delete(e.pointerId))return;
    if(!touches.size&&hidden&&pan<9&&performance.now()-panStart<500)clean(false);
  }
  tray.addEventListener('lostpointercapture',drop);tray.addEventListener('pointerup',drop);tray.addEventListener('pointercancel',drop);
  tray.onwheel=e=>{if(mode==='float'){e.preventDefault();fov=clamp(fov+Math.sign(e.deltaY)*3.11,17,95)}};
  function steer(e){
    if(stick!==e.pointerId)return;
    const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const k=Math.max(r.width*.314,Math.hypot(x,y));
    padX=x/k;padY=-y/k;
    pad.firstElementChild.style.transform='translate('+padX*r.width*.314+'px,'+(-padY*r.width*.314)+'px)';
  }
  pad.onpointerdown=e=>{if(!stick){stick=e.pointerId;pad.setPointerCapture(stick);steer(e)}};
  pad.onpointermove=steer;
  pad.onlostpointercapture=pad.onpointerup=pad.onpointercancel=e=>{
    if(stick===e.pointerId){padX=padY=stick=0;pad.firstElementChild.style.transform='none'}
  };
  for(let [id,k] of [['upcam',1],['downcam',-1]]){
    const b=$(id);
    b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);lift.set(e.pointerId,k)};
    b.onpointerup=b.onlostpointercapture=b.onpointercancel=e=>lift.delete(e.pointerId);
    b.onclick=e=>{if(!e.detail&&free(lens.x,lens.y+.14*k,lens.z))lens.y+=k*.14};
  }
  return {tick,after,get active(){return mode!==''},get menu(){return modal.open},listener,
    state:()=>({mode,which,story,hidden,tracking,fov,yaw,pitch,age,frames:cards.map(k=>k.count),tour:mode?show.state():null})};
}

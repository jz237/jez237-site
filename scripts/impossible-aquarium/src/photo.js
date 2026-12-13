import * as T from 'three';
import {v,clamp,sat,PI} from './base.js';
import {viewLink} from './postcard.js';

const $=id=>document.getElementById(id);
const clone=p=>({...p,pos:p.pos.clone(),aim:p.aim.clone()});
const span=(ratio)=>21.6333/Math.sqrt(1+ratio*ratio); // half-height of a 35 mm equivalent sensor at this aspect ratio
const focal=(ratio,fov)=>span(ratio)/Math.tan(PI*fov/360);
const angle=(ratio,mm)=>360/PI*Math.atan(span(ratio)/mm);
const expScale=(n,a,b)=>a*Math.pow(b/a,sat(n));
const logScale=(x,a,b)=>sat(Math.log(x/a)/Math.log(b/a));
const distanceText=m=>m<.99?(m*100).toFixed(m<.3?1:0)+' cm':m.toFixed(m<10?2:1)+' m';
const scaleText=n=>n===3840?'4K':n+' px';
export function photography(app,resizeWorld){
 const {w,sound,nav}=app,{U}=w,canvas=$('sea'),box=$('studio'),body=document.body;
 const el={glass:$('glass'),iris:$('iris'),range:$('range'),expose:$('expose')};
 const points=new Map(),keys=new Set(),sph=new T.Spherical(),offset=v(),dir=v(),right=v(),stepV=v();
 const meter=v(),vertical=v(0,1,0);
 const btn=$('downloadPhoto');
 let pose,base,ratio,active=false,ev=0,initialEv,previous,dirty=false,viewOnly=false,shared=false,pinch=0;
 let printLong=3840,cssW,cssH,pixel,oldDissolve=0,markTimer=0,timer=0,focusFrom=null;
 const gl=w.renderer.getContext();
 // Never allocate a render target larger than the device can support.
 const edge=Math.min(3840,gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
 function status(text,time=2400){
   const pop=$('photoStatus');pop.textContent=text;pop.hidden=false;
   clearTimeout(timer);timer=setTimeout(()=>pop.hidden=true,time);
 }
 function setValue(x,normalized,caption,value){
   x.value=value??Math.round(normalized*1000);
   x.style.setProperty('--pc',(sat(normalized)*100).toFixed(3)+'%');
   x.previousElementSibling.textContent=caption;x.setAttribute('aria-valuetext',caption);
 }
 function minimum(){return focal(ratio,113)}
 function readouts(){
   const mm=focal(ratio,pose.fov);
   setValue(el.glass,logScale(mm,minimum(),315),mm.toFixed(mm<15?1:0)+' mm');
   // The depth blur is the film lens' circle of confusion at a virtual f-stop.
   const f=1/(1/22+pose.iris*.406);
   setValue(el.iris,logScale(f,1.4,22),'ƒ/'+f.toFixed(f>=10?0:1));
   setValue(el.range,logScale(pose.focus,.008,72),distanceText(pose.focus));
   setValue(el.expose,(ev+3)/6,(ev>0?'+':'')+ev.toFixed(1)+' EV',ev);
 }
 function paint(){
   U.ev.value=ev;U.dissolve.value=0;
   w.view(pose);w.render();dirty=false;
 }
 function fit(){
   if(!active)return;
   cssW=Math.min(innerWidth,innerHeight*ratio);cssH=cssW/ratio;
   const limit=w.mobile?1770000:4200000;
   pixel=Math.min(2,devicePixelRatio,Math.sqrt(limit/(cssW*cssH)),edge/Math.max(cssW,cssH));
   const factor=Math.min(ratio,1/ratio);
   const maxPixels=w.mobile?9200000:15000000;
   printLong=Math.floor(Math.min(edge,Math.sqrt(maxPixels/factor)));
   for(const el of [canvas,$('thirds')]){
     el.style.width=cssW+'px';el.style.height=cssH+'px';
   }
   $('saveLabel').textContent='Save '+scaleText(printLong);
   btn.title='Save a '+dimensions().join(' × ')+' PNG · Shift + S';
   w.size(cssW,cssH,pixel);paint();
 }
 function setGrid(state){
   $('thirds').hidden=!state;$('grid').setAttribute('aria-pressed',String(state));
 }
 function setPreview(value){
   box.classList.toggle('preview',value);
   if(value)canvas.focus({preventScroll:true});
 }
 function open(shot){
   if(active)return;
   focusFrom=document.activeElement;
   app.close();app.wake();nav.release();sound.hold(true);
   active=true;dirty=false;viewOnly=shared=!!shot;
   ratio=shot?.aspect||innerWidth/innerHeight;
   pose=clone(shot?.pose||app.pose);pose.focus=pose.focus||pose.pos.distanceTo(pose.aim);
   pose.iris=pose.iris||0;
   ev=initialEv=shot?.ev||0;base=clone(pose);
   previous=U.low.value;oldDissolve=U.dissolve.value;
   U.photo.value=1;U.low.value=0;
   $('address').value='';$('copyBox').hidden=$('focusMark').hidden=$('photoStatus').hidden=true;
   body.classList.add('photograph');box.hidden=false;box.classList.toggle('shared',shared);
   $('postcard').hidden=!shared;
   setPreview(false);setGrid(false);readouts();fit();canvas.focus({preventScroll:true});
 }
 function edit(){
   viewOnly=false;box.classList.remove('shared');$('postcard').hidden=true;
   canvas.focus({preventScroll:true});
 }
 function leave(){
   if(!active)return;
   active=false;box.hidden=true;body.classList.remove('photograph');
   points.clear();keys.clear();pinch=0;nav.release();
   U.ev.value=U.photo.value=0;U.dissolve.value=oldDissolve;U.low.value=previous;
   canvas.style.width=canvas.style.height='';
   if(shared){
     try{history.replaceState(null,'',location.pathname+location.search)}catch{}
     app.pose=clone(pose);app.mode='pause';app.custom=true;app.ui.clean(false);
     app.free();sound.start();
   }
   resizeWorld();
   w.view(app.pose);w.render();sound.hold(document.hidden);
   app.wake();app.ui.update(performance.now(),true);
   (focusFrom?.matches('button:focus-visible')?focusFrom:canvas).focus({preventScroll:true});
 }
 function dimensions(){
   return ratio>1?[printLong,Math.round(printLong/ratio)]:[Math.round(printLong*ratio),printLong];
 }
 function save(){
   if(!active||btn.disabled)return;
   const [W,H]=dimensions();
   btn.disabled=true;
   function failure(){btn.disabled=false;status('Couldn’t save this size. Try a device with more graphics memory.',5200)}
   try{
     // Re-render every pass, including the mirror and refraction. The editor
     // is not part of the canvas. Restore the screen before the next repaint.
     const scale=printLong/Math.max(cssW,cssH);
     w.size(cssW,cssH,scale);paint();
     if(canvas.width!==W||canvas.height!==H||gl.drawingBufferWidth!==W||gl.drawingBufferHeight!==H||gl.isContextLost())throw Error('Unsupported resolution');
     canvas.toBlob(blob=>{
       if(!blob)return failure();
       btn.disabled=false;
       const a=document.createElement('a'),url=URL.createObjectURL(blob);
       a.href=url;a.download='Impossible-Aquarium-'+new Date().toISOString().slice(0,19).replaceAll(':','-')+'.png';
       a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
       if(active)status('PNG ready  ·  '+W+' × '+H);
     },'image/png');
   }catch{failure()}
   finally{w.size(cssW,cssH,pixel);paint()}
 }
 function link(){return viewLink(app,pose,ratio,ev)}
 async function share(){
   const code=link();
   try{
     await navigator.clipboard.writeText(code);
     $('copyBox').hidden=true;status('View link copied');
   }catch{
     if(!active)return;
     $('photoStatus').hidden=true;$('copyBox').hidden=false;
     $('address').value=code;$('address').focus();$('address').select();
   }
 }
 function focus(x=innerWidth/2,y=innerHeight/2){
   if(dirty)paint();
   const r=canvas.getBoundingClientRect(),u=(x-r.left)/r.width,t=(y-r.top)/r.height;
   if(u<0||u>1||t<0||t>1)return;
   let d=w.meter(u,t);
   if(!d){
     const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(u*2-1,1-t*2),w.camera);
     d=w.reef.site(pose.pos,ray.ray.direction)?.p.distanceTo(pose.pos);
   }
   if(!d||!Number.isFinite(d))return;
   pose.focus=clamp(d,.008,72);readouts();dirty=true;
   const mark=$('focusMark');mark.hidden=false;mark.style.left=x+'px';mark.style.top=y+'px';
   clearTimeout(markTimer);markTimer=setTimeout(()=>mark.hidden=true,570);
 }
 function turn(x,y){
   const n=Math.tan(PI*pose.fov/360)*2/cssH;
   sph.setFromVector3(offset.subVectors(pose.aim,pose.pos));
   sph.theta-=Math.atan(x*n);sph.phi=clamp(sph.phi+y*n,.005,PI-.005);
   pose.aim.copy(pose.pos).add(offset.setFromSpherical(sph));dirty=true;
 }
 function zoom(log){
   pose.fov=angle(ratio,clamp(focal(ratio,pose.fov)*Math.exp(log),minimum(),315));
   readouts();dirty=true;
 }
 function step(dt){
   if(keys.size){
     const dx=+keys.has('ArrowRight')-keys.has('ArrowLeft'),dy=+keys.has('ArrowDown')-keys.has('ArrowUp');
     if(dx||dy)turn(dx*dt*cssH*.44,dy*dt*cssH*.44);
     const x=+keys.has('KeyD')-keys.has('KeyA'),z=+keys.has('KeyW')-keys.has('KeyS'),y=+keys.has('KeyE')-keys.has('KeyQ');
     if(x||z||y){
       dir.subVectors(pose.aim,pose.pos).normalize();right.crossVectors(dir,vertical).normalize();
       const speed=clamp(pose.focus*.24,.029,2.9)*dt;
       stepV.copy(pose.pos).addScaledVector(dir,speed*z).addScaledVector(right,speed*x).addScaledVector(vertical,speed*y);
       nav.constrain(stepV,.032);
       pose.aim.add(meter.subVectors(stepV,pose.pos));pose.pos.copy(stepV);dirty=true;
     }
   }
   if(dirty)paint();
 }
 for(const x of Object.values(el))x.addEventListener('input',()=>{
   const s=+x.value/1000;
   if(x===el.glass)pose.fov=angle(ratio,expScale(s,minimum(),315));
   if(x===el.iris)pose.iris=(1/expScale(s,1.4,22)-1/22)/.406;
   if(x===el.range)pose.focus=expScale(s,.008,72);
   if(x===el.expose)ev=+x.value;
   readouts();dirty=true;
 });
 $('photo').onclick=()=>open();
 $('exitPhoto').onclick=$('explorePhoto').onclick=leave;
 $('grid').onclick=()=>setGrid($('thirds').hidden);
 $('proof').onclick=()=>setPreview(true);
 $('editPhoto').onclick=edit;
 $('downloadPhoto').onclick=save;
 $('sharePhoto').onclick=share;
 $('closeCopy').onclick=()=>{$('copyBox').hidden=true;$('sharePhoto').focus()};
 $('resetPhoto').onclick=()=>{pose=clone(base);ev=initialEv;readouts();dirty=true};
 const preview=()=>box.classList.contains('preview');
 function capture(type,handler){
   canvas.addEventListener(type,e=>{if(!active)return;e.stopImmediatePropagation();if(e.cancelable)e.preventDefault();handler(e)},{capture:true,passive:false});
 }
 const width=()=>{const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 capture('pointerdown',e=>{
   if(preview()){setPreview(false);return}
   if(viewOnly)return;
   canvas.setPointerCapture(e.pointerId);
   const x=e.clientX,y=e.clientY;
   points.set(e.pointerId,{x,y,u:x,v:y});
   if(points.size>1){pinch=width();for(let p of points.values())p.moved=true}
 });
 capture('pointermove',e=>{
   const p=points.get(e.pointerId);if(!p)return;
   const x=e.clientX,y=e.clientY,dx=x-p.x,dy=y-p.y;
   if(!p.moved&&Math.hypot(x-p.u,y-p.v)<4)return;
   p.moved=true;p.x=x;p.y=y;
   if(points.size>1){const d=width();if(pinch>3&&d>3)zoom(Math.log(d/pinch));pinch=d}
   else turn(dx,dy);
 });
 capture('pointerup',e=>{
   const p=points.get(e.pointerId);points.delete(e.pointerId);
   if(p&&!p.moved)focus(p.x,p.y);
 });
 capture('pointercancel',e=>points.delete(e.pointerId));
 capture('wheel',e=>{if(!viewOnly)zoom(-clamp(e.deltaY*(e.deltaMode===1?.032:.00165),-.48,.48))});
 window.addEventListener('pointerdown',e=>{
   if(active&&preview()&&e.target!==canvas)setPreview(false);
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',()=>{points.clear();keys.clear()});
 function key(e){
   if(e.ctrlKey||e.altKey||e.metaKey)return;
   if(e.target===$('address')&&e.key!=='Escape')return;
   if(!e.repeat&&e.key==='Escape'){
     if(!$('copyBox').hidden)$('closeCopy').click();
     else if(preview())setPreview(false);
     else leave();
   }else if(e.key.toLowerCase()==='p'&&!e.repeat)viewOnly?edit():leave();
   else if(e.key.toLowerCase()==='h'&&!e.repeat)setPreview(!preview());
   else if(e.shiftKey&&e.code==='KeyS'&&!e.repeat)save();
   else if(viewOnly)return;
   else if(e.target.matches('button,input')&&[' ','Enter','ArrowUp','ArrowDown','ArrowRight','ArrowLeft'].includes(e.key))return;
   else if(e.key.toLowerCase()==='g'&&!e.repeat)setGrid($('thirds').hidden);
   else if(e.key==='Enter')focus();
   else if(/^(Key[ASDWQE]|Arrow(Right|Left|Down|Up))$/.test(e.code))keys.add(e.code);
   else return;
   e.preventDefault();
 }
 return {open,leave,edit,key,step,fit,save,link,focus,get active(){return active},get pose(){return pose},get aspect(){return ratio},get ev(){return ev}};
}

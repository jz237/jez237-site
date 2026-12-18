// The map sits over the actual reef. Keep it out of the camera image,
// so saving a frame or switching to Photo mode never prints a label.
import {v,clamp} from './base.js';
import {edge,plume} from './fan-current.js';

const places=[
 ['torch','Torch coral','Look for the little buttons between the torches.'],
 ['shelves','Rose shelf','Touch the rim and watch the tentacles fold.'],
 ['offering','A shared meal','Give the fish a moment to catch the food.'],
 ['lace','Sea fan','Touch the white arms and watch them withdraw.'],
 ['spirals','Spiral worms','Tap a plume. Which pair will come back first?'],
 ['mantle','Sea slug','Tap near the orange plumes. Watch the gills withdraw.']
];
const $=id=>document.getElementById(id);
export function wallChart(app){
 const {w}=app,root=$('wallChart'),pins=$('pins'),caption=$('where'),hint=$('instruction');
 const back=$('showPins'),prev=$('earlierLens'),next=$('laterLens'),leave=$('leaveWall');
 const anchor=v(),camera=w.camera;
 let subject=null,index=-1,width=0,height=0;
 const home=w.hosts.frame(v(),0,0,.234);
 // The upper lip of the rose plate leaves room for the passing dorid.
 const marks=[v(-.471,-.731,.004),v(-.453152,-.998127,-.573642),home,v(),v(-.557356,-2.703122,-.991775),w.doris.pin];
 const points=places.map(([view,name],i)=>{
    const b=document.createElement('button'),dot=document.createElement('i'),line=document.createElement('i'),word=document.createElement('span');
    b.type='button';b.dataset.lens=view;b.setAttribute('aria-label','Visit '+name.toLowerCase());
    word.textContent=i===4?'Hidden spirals':name;
    if(i===4)b.setAttribute('aria-label','Hidden spirals, visit the worms behind the ledge');
    line.className='lead';dot.className='spot';
    b.append(line,dot,word);pins.appendChild(b);
    b.onclick=ev=>travel(i,ev.detail===0);
    return {b,word,line,dot,x:0,y:0,tx:0,ty:0,l:0};
 });
 function wake(el,keyboard){
   (keyboard?el:$('sea')).focus({preventScroll:true});
 }
 function dismiss(){
   subject=null;
   root.hidden=true;
   $('sea').focus({preventScroll:true});
 }
 function travel(i,keyboard){
   const old=index;
   app.visit(i<0?'wall':places[i][0]);
   attach();
   wake(i<0?points[Math.max(old,0)].b:back,keyboard);
 }
 function across(direction,keyboard){
    travel((index+direction+places.length)%places.length,keyboard);
    if(keyboard)wake(direction<0?prev:next,true);
 }
 $('openWall').onclick=ev=>travel(-1,ev.detail===0);
 back.onclick=ev=>travel(-1,ev.detail===0);
 prev.onclick=ev=>across(-1,ev.detail===0);
 next.onclick=ev=>across(1,ev.detail===0);
 leave.onclick=dismiss;
 function attach(){
   const id=app.study?.id;
   index=places.findIndex(p=>p[0]===id);
   if(id!=='wall'&&index<0)return;
   const whole=index===-1;
   root.hidden=false;
   root.classList.toggle('overview',whole);
   pins.hidden=!whole;
   back.hidden=prev.hidden=next.hidden=whole;
   caption.textContent=whole?'The living wall':places[index][1];
   hint.textContent=whole?'':places[index][2];
   subject=app.study;width=0;
   step();
 }
 function position(i,layout){
   const p=points[i],{b,line,dot}=p;
   // This cup can sway several centimetres. Its dot travels with the branch.
   if(i===3)plume(marks[i],w.U);
   anchor.copy(marks[i]).project(camera);
   const x=width*.5*(1+anchor.x),y=height*.5*(1-anchor.y);
   if(layout){
     const half=p.l/2;
     const compact=height<560&&width>=480;
     const upright=width<height*.86||width<480;
     const right=i===1||i===3||i===4;
     let tx=x+(right?1:-1)*(half+clamp(.059*height,29,90));
     let ty=y+[-.041,-.029,.041,-.043,.049,0][i]*height;
     if(compact){
       // Short horizontal displays use two columns clear of the transport.
       const span=height-171;
       const top=80;
       ty=top+span*[.071,.064,.976,.513,.993,.528][i];
       tx=width*.5+(right?1:-1)*(.289*height+half+25);
     }else if(upright){
       const lift=clamp(.092*width,45,73);
       ty=y+[ -1,-.83,1,-1,1,.031 ][i]*lift;
     }
     const margin=width<420?10:20;
     if(i===5&&!compact){
       // The target moves. Keep the label near the plate without
       // asking a visitor to chase it with a finger.
       tx=width*.5-height*.219-half;
       ty=height*.463;
     }
     if(i===3&&!compact){
       // Use the branch's rest position when choosing a place to print
       // its label. Leave room for the full arc, whichever way the sea
       // fan happened to lean when the map was opened.
       anchor.copy(edge).project(camera);
       const pixels=height*.5*camera.projectionMatrix.elements[5];
       const middle=width*.5*(1+anchor.x),level=height*.5*(1-anchor.y);
       const beside=middle+clamp(.088*pixels,38,92);
       tx=beside+half;
       ty=width-margin<beside+p.l?level-.052*pixels-36:level-.039*pixels;
     }
     p.tx=clamp(tx,half+margin,width-half-margin);
     p.ty=clamp(ty,height<560?80:128,height-(height>=560&&width<=590?120:82));
   }
   if(!layout&&Math.abs(x-p.x)+Math.abs(y-p.y)<.08)return;
   p.x=x;p.y=y;
   // Keep the button and its focus box still. Only the leader and
   // its end point are animated, so a finger can find either target.
   if(layout)b.style.transform='translate3d('+(p.tx-22)+'px,'+(p.ty-22)+'px,0)';
   const dx=p.tx-x,dy=p.ty-y;
   const shift='translate('+(-dx)+'px,'+(-dy)+'px)';
   dot.style.transform=shift;
   line.style.transform=shift+' rotate('+Math.atan2(dy,dx)+'rad) translateX(8px) scaleX('+Math.max(1,Math.hypot(dx,dy)-8)+')';
 }
 function step(){
   if(!subject)return;
   if(subject!==app.study||app.mode!=='pause'){subject=null;root.hidden=true;return}
   if(index!==-1||app.photo?.active||document.body.classList.contains('clean'))return;
   if(innerWidth!==width||innerHeight!==height){
      if(!pins.getClientRects().length)return;
      width=innerWidth;height=innerHeight;
      for(const p of points)p.l=p.word.offsetWidth;
      for(let i=0;i<points.length;i++)position(i,true);
   }else{position(3,false);position(5,false)}
 }
 function key(ev){
   if(!subject)return false;
   const source=ev.target;
   if(ev.key==='Escape'){
      if(index===-1)dismiss();else travel(-1,true);
   }else if(root.contains(source)&&['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(ev.key)){
      const d=ev.key==='ArrowRight'||ev.key==='ArrowDown'?1:-1;
      if(index>=0)across(d,true);
      else{
        const from=points.findIndex(p=>p.b===source);
        wake(points[(Math.max(from,0)+d+points.length)%points.length].b,true);
      }
   }else return false;
   ev.preventDefault();return true;
 }
 document.fonts.ready.then(()=>{width=0;step()});
 return {step,key,attach};
}

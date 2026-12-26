import {register} from './raised.js';
import {fieldCamera,survey} from './field-camera.js';
import {windows,imageAt} from './one-roll.js';
import {shutter} from './own-print.js';
import {$,clamp,smooth} from './grain.js';

// In the shop glass. Eye, rest point, vertical and horizontal spans
// at the subject, permitted side travel and vertical travel in metres.
const sights={
 7:windows,
 8:survey,
 0:[
  ["Market Cameras",[-7.959,2.377571,-5.522355],[-11.653,2.404571,-5.946355],3.69,3.41,0.659,0.381],
  ["Press camera",[-10.691,1.656571,-5.646355],[-11.567,1.583571,-5.910355],0.524,0.413,0.248,0.131],
  ["Ground glass",[-12.086,1.583571,-5.840055],[-11.7395,1.579571,-5.888555],0.233,0.177,0,0],
  ["The shutter",[-11.048,1.613371,-6.003355],[-11.474,1.582571,-5.925855],0.138,0.149,0.151,0.073],
  ["Bellows",[-11.12,1.715371,-6.208355],[-11.567,1.568371,-5.913355],0.251,0.267,0.092,0.128],
  ["Flashbulb",[-10.948,1.823371,-6.182355],[-11.644,1.755371,-6.013355],0.206,0.226,0.179,0.133],
  ["Twin reflex",[-10.844,1.459571,-5.578355],[-11.539,1.407571,-5.492355],0.236,0.189,0.244,0.128],
  ["Rangefinder",[-11.008,1.615571,-6.156355],[-11.56,1.479571,-6.314355],0.149,0.211,0.227,0.117],
  ["Frame 17",[-11.147,1.275571,-5.585355],[-11.366,1.116071,-5.586355],0.126,0.173,0.086,0.047],
  ["Order 264",[-10.912,1.295571,-6.146355],[-11.368,1.194571,-6.221355],0.258,0.221,0.117,0.074],
  ["For collection",[-10.659,1.447571,-6.552355],[-11.333,1.291571,-6.623355],0.558,0.466,0.167,0.09]
 ],
 1:[
  ['Blue silk',[9.095,2.014,-21.25],[11.412,2.187,-21.25],2.426,1.334,.97,.47],
  ['The buttons',[10.44,2.632,-21.28],[11.478,2.681,-21.24],.697,.637,.61,.284],
  ['A summer hat',[10.448,1.936,-22.048],[11.56,1.594,-22.06],.71,.48,.655,.411],
  ['Kid gloves',[10.53,1.879,-20.314],[11.573,1.394,-20.382],.682,.494,.57,.347],
  ['Ready Tuesday',[10.41,1.504,-19.946],[11.169,1.213,-19.955],.497,.698,.211,.233]
 ],
 2:[
  ['At the fitting',[-10.548,1.776,-35.347],[-11.101,1.66,-35.347],.267,.238,.167,.13],
  ['Pocket watch',[-10.789,1.617,-34.034],[-11.289,1.352,-34.027],.184,.164,.322,.189],
  ['At the bench',[-9.15,1.765,-35.988],[-12.894,1.998,-35.42],2.216,1.749,.784,.358],
  ['The tools',[-10.769,2.031,-36.623],[-11.31,1.274,-36.63],.343,.366,.362,.227]
 ],
 3:[
  ['City Cab',[-2.55,1.589,-27.89],[-2.81,1.182,-31.21],1.549,2.172,.42,.213],
  ['A guest',[-4.107,1.475,-31.868],[-3.146,1.238,-31.946],.713,.463,.195,.152],
  ['Carnations',[-4.05,1.457,-31.817],[-3.129,1.114,-31.831],.373,.29,.131,.106],
  ['The driver',[-4.32,1.479,-31.617],[-2.611,1.154,-31.03],.842,1.034,.277,.119],
  ['By his watch',[-1.559,1.457,-31.068],[-2.332,1.133,-31.019],.132,.146,.057,.071],
  ['The meter',[-4.019,1.521,-31.333],[-2.939,1.157,-30.735],.368,.539,.111,.106]
 ],
 4:[
  ['No. 17',[.031,1.871,-33.69],[0,1.688,-28.15],4.298,3.144,2.94,.434],
  ['At the controls',[-.217,2.061,-28.593],[-.426,1.91,-27.93],1.061,.762,.185,.133],
  ['Down the aisle',[-.016,2.085,-18.719],[0,1.913,-25.332],7.202,4.867,.224,.236],
  ['A violin case',[-.114,1.958,-25.471],[-.729,1.724,-24.367],1.019,.835,.154,.171],
  ['The morning paper',[.346,2.216,-20.984],[.772,1.692,-21.771],1.243,.907,.091,.089],
  ['To City Hall',[.264,2.019,-28.004],[.363,1.615,-31.61],3.887,2.618,.152,.108],
  ['Power & brake',[.024,2.158,-28.061],[-.347,1.663,-28.331],.523,.623,.078,.099],
  ['Last fare',[.33,2.003,-27.797],[.557,1.716,-26.999],.87,.747,.222,.131],
  ['Slide the cards',[-.587,2.277,-22.7],[-1.016,2.656,-22.7],.806,1.162,3.633,.044,-1],
  ['Across the aisle',[.587,2.277,-22.7],[1.016,2.656,-22.7],.806,1.162,3.633,.044,1]
 ],
 5:[
  ["Walter’s seat",[11.214,1.711,-10.071],[11.379,1.474,-8.32],1.884,1.756,0.047,0.089],
  ["Rose’s seat",[11.301,1.752,-8.248],[11.639,1.492,-9.732],1.591,1.554,0.084,0.098],
  ["Two forks",[11.269,1.752,-9.015],[11.432,1.267,-9.157],0.485,0.483,0.111,0.106],
  ["Cherry pie",[11.174,1.394,-9.154],[11.46,1.272,-9.111],0.153,0.218,0.087,0.056],
  ["Lipstick",[11.261,1.464,-8.639],[11.507,1.327,-8.797],0.151,0.177,0.126,0.082],
  ["Carnations",[11.445,1.586,-9.359],[11.723,1.461,-9.134],0.265,0.184,0.118,0.116],
  ["The check",[11.346,1.573,-8.576],[11.464,1.253,-8.609],0.196,0.141,0.046,0.041],
  ["Sugar & cream",[11.513,1.547,-9.471],[11.83,1.314,-9.391],0.303,0.282,0.066,0.043],
  ["Five cents",[11.71,1.912,-8.256],[12.074,1.741,-7.259],0.887,0.896,0.262,0.134],
  ["The last day",[11.978,1.949,-9.41],[12.199,1.919,-11.354],1.179,1.874,0.318,0.219],
  ["Market Street",[12.406,1.775,-9.008],[11.234,1.567,-9.214],1.494,1.487,0.402,0.139],
  ["Bill of sale",[11.944,1.451,-9.671],[11.555,1.393,-9.607],0.182,0.182,0.093,0.081]
 ],
 6:[
  ["One copy",[7.841608,1.588,-56.623713],[9.425,1.523,-58.115],1.207,1.649,0.646,0.259],
  ["June 18",[9.096545,2.103,-57.808859],[9.425,1.342,-58.115],0.496,0.555,0.232,0.155],
  ["The carrier",[9.225843,1.678,-57.732262],[9.1054,1.773,-58.460972],0.506,0.458,0.234,0.145],
  ["Her reply",[8.99596,1.782,-58.038588],[9.7446,1.573,-57.769028],0.637,0.463,0.211,0.126],
  ["Market Street",[8.19443,1.161,-58.116345],[8.751142,1.061,-58.378767],0.495,0.462,0.267,0.141],
  ["Carrier 17",[8.462488,1.069,-58.201966],[8.690359,1.059,-58.43425],0.182,0.191,0.112,0.073],
  ["Across the curb",[10.921808,1.76,-59.278532],[9.425,1.459,-58.115],1.412,1.756,0.605,0.273]
 ]
};

// A moment in the street, held separately so that returning to the letter
// can't rewind the traffic. With reduced motion the first frame waits.
function reading(state,reduce){
 state.readAt=0;
 const run={
  moving:!reduce,done:false,shift:0,
  get label(){
   if(run.done)return 'Watch again';
   if(run.moving)return 'Pause';
   return state.readAt?'Continue':'Watch'
  },
  toggle(){
   if(run.done){state.readAt=0;run.done=false}
   run.moving=!run.moving
  },
  tick(dt){
   state.readAt=Math.min(13.93,state.readAt+dt);
   if(state.readAt===13.93){run.done=true;run.moving=false}
  },
  leave(){state.readAt=null}
 };
 return run
}

export function cabinet(world,state,controls,change,reduce,sound,prints,journal){
 const {camera}=world,gl=$('#gl'),veil=$('#veil'),bar=$('#study'),close=$('#studyBack');
 const field=fieldCamera(world,state,reduce);
 const title=$('#specimen'),scale=$('#studyZoom');
 const can=()=>state.phase==='study'&&!state.paused&&!state.contextLost;
 let prior=null,serial=0,frameNo=0,send=null,changed=0;
 let u=0,v=0,focus=1,x=0,y=0,lens=1,held=0;
 const points=new Map(),depart=$('#depart');
 let ride=null;
 const notice=$('#readAlong');
 // Two more sightlines within the fifth view. Never lose the original
 // seats, or re-board a moving car to glance over the passenger's shoulder.
 const detail=[
  null,
  ['Small notices',[.894,1.554,-21.972],[.796,1.427,-21.59],.497,.559,.039,.044],
  ['Lost property',[.081,1.755,-28.124],[-.039,1.686,-28.484],.286,.374,.065,.056]
 ];
 let insert=0;
 notice.onclick=()=>{
  if(!can()||serial!==4||frameNo!==4||send!==null)return;
  const next=[10,11,4][insert];
  if(reduce)show(next);
  else{send=next;changed=state.clock}
 };
 const photo=register(state,()=>can()&&send===null,centre,sound);
 const trip=shutter(state,world,sound,()=>can()&&send===null,prints,reduce);
 const aiming=()=>state.inStudio&&frameNo===2;
 function nameRide(){
  depart.hidden=!ride;
  if(!ride)return;
  depart.textContent=serial===6?ride.label:ride.done?'Ride again':ride.moving?'Pause ride':ride.shift!==0?'Continue':'Take a ride';
  depart.setAttribute('aria-pressed',String(ride.moving))
 }
 depart.onclick=()=>{
  if(can()&&ride&&send===null){
   const first=!ride.moving&&(ride.done||ride.shift===0);
   ride.toggle();nameRide();
   if(state.onRail&&first)state.departure=true
  }
 };
 let px=0,py=0,sx=0,sy=0,lastTap=0,start=null;
 function returnGlass(){
  const t=prior;if(!t)return;
  if(aiming())world.swing();
  photo.ready(false);trip.ready(false);state.inStudio=false;
  if(ride){ride.leave();ride=null;state.onRail=state.departure=false;nameRide()}
  camera.position.copy(t.pos);camera.quaternion.copy(t.angle);
  state.zoom=t.zoom;state.subject=t.subject;
  controls.clear();points.clear();prior=null;
  bar.hidden=close.hidden=notice.hidden=true;insert=0;
  veil.style.opacity='0';veil.style.backgroundColor=t.bkg;
  if(t.page==='walk'){
   state.loft=null;
   if(serial===8)field.off();
   change('walk');state.clock=t.at;
   if(t.fromAlbum){
    $('#album').focus({preventScroll:true});journal();
    const back=$(serial===8?'#streetPhoto':'#windows');
    $('#contents').scrollTop=t.fromAlbum.scroll||0;
    back?.focus({preventScroll:true});
    back?.scrollIntoView({block:'nearest',behavior:'instant'})
   }else $('#carry').blur();
   return
  }
  if(t.page==='back'){
   state.atTable=false;change('back');state.clock=t.at;
   const page=$('#back');
   page.hidden=false;page.scrollTop=t.scroll;
   $('#booth').focus({preventScroll:true});
   return
  }
  change('inspect');state.clock=t.at;
  const panel=$('#memory');panel.classList.remove('fresh');panel.hidden=false;panel.scrollTop=t.scroll;
  $(serial===6?'#readNews':'#inspectPane')?.focus({preventScroll:true})
 }
 function leave(){
  if(!can()||!prior)return;
  if(send===-1)return;
  if(reduce){veil.style.opacity='0';returnGlass();return}
  send=-1;changed=state.clock
 }
 function bound(){
  const ext=.505*(1-1/focus);
  px=clamp(px,-ext,ext);py=clamp(py,-ext,ext)
 }
 function magnification(q,tx=0,ty=0){
  if(serial===8){focus=field.zoom(q,tx,ty);return}
  const prev=focus;
  if(aiming()){tx=ty=px=py=0}
  focus=clamp(q,1,2.52);
  px+=tx*(1/prev-1/focus);
  py+=ty*(1/prev-1/focus);
  bound();
  scale.textContent=focus>1.02?'−':'+';
  scale.setAttribute('aria-label',focus>1.02?'Return to normal size':'Magnify')
 }
 function show(n){
  if(aiming())world.swing();
  insert=serial===4&&n>=10?n-9:0;
  if(insert)n=4;
  frameNo=n;
  notice.hidden=serial!==4||n!==4;
  if(!notice.hidden)notice.textContent=['Read along','By the gauges','Back to reader'][insert];
  photo.ready(serial===5&&n===0);
  state.loft=serial===7?imageAt(n):null;
  trip.ready(serial===0&&n===2||serial===7||serial===8);
  if(serial===8){release();focus=field.select(prior,n);return}
  u=v=x=y=sx=sy=px=py=lastTap=0;lens=1;magnification(1);release();
  const a=sights[serial];
  u=x=firstCard();
  title.textContent=(n+1)+' / '+a.length+'   '+(detail[insert]||a[n])[0]
 }
 function open(i,fromAlbum=true){
  const atTable=i===5,upstairs=i===7,portable=i===8;
  if(state.paused||state.contextLost||!sights[i])return;
  if(portable?state.phase!=='walk'||!state.found.has(0):upstairs?state.phase!=='walk'||!state.seenEnd:
    atTable?state.phase!=='back'||!state.seenEnd:state.phase!=='inspect')return;
  state.atTable=atTable;state.inStudio=i===0;
  close.textContent=portable&&!fromAlbum?'Back to street':upstairs||portable?'Back to album':atTable?'Back to print':'Back to clue';
  prior={pos:camera.position.clone(),angle:camera.quaternion.clone(),zoom:state.zoom,
   yaw:camera.rotation.y,pitch:camera.rotation.x,fromAlbum,
   subject:state.subject,bkg:veil.style.backgroundColor,at:state.clock,
   page:state.phase,scroll:$(atTable?'#back':'#memory').scrollTop};
  serial=i;show(0);changed=0;send=null;
  state.onRail=i===4;
  if(i===6)ride=reading(state,reduce);
  if(i===3||state.onRail)ride=world.traffic.board(state.onRail,world.street.slips.open);
  nameRide();
  controls.clear();change('study');
  bar.hidden=close.hidden=false;close.focus({preventScroll:true});
  veil.style.backgroundColor='#1d150d';veil.style.opacity=reduce?'0':'1'
 }
 function flip(step){
  if(!can()||send===-1)return;
  if(serial===8&&!state.seenEnd)return;
  const n=sights[serial].length;
  const next=((serial===4&&send>=10?4:send??frameNo)+n+step)%n;
  if(reduce)show(next);
  else{send=next;changed=state.clock}
 }
 close.onclick=leave;
 $('#studyPrev').onclick=()=>flip(-1);
 $('#studyNext').onclick=()=>flip(1);
 $('#widen').onclick=()=>{if(can()&&serial===8)magnification(focus/1.61)};
 scale.onclick=()=>{
  if(!can())return;
  if(serial===8){magnification(focus*1.61);return}
  if(focus>1.02){magnification(1);return}
  // A tap on + selects the named detail. The wheel and pinch still
  // follow the player's own point of interest.
  const mark=insert===1?[.792,1.459,-21.584,clamp(1.193+(camera.aspect-.46)*.638,1.168,1.47)]:insert===2?[.046,1.67,-28.47,1.86]:serial===4&&({
   3:[-.516,1.696,-24.535,2.38],4:[.786,1.471,-21.551,2.41],
   7:[.731,1.898,-26.937,1.977]
  })[frameNo];
  if(!mark){magnification(1.894);return}
  const [a,b,c,k]=mark;
  const spot=camera.position.clone().set(a,b,c+(ride?.shift||0)).project(camera);
  magnification(k);px=spot.x*.5;py=spot.y*.5;bound()
 };
 function rack(){return sights[serial]?.[frameNo][7]||0}
 function firstCard(){return rack()===-1?-1/7:rack()===1?3/7:0}
 function centre(){
  if(serial===8){focus=field.reset();return}
  u=firstCard();v=0;magnification(1)
 }
 function release(){points.clear();start=null;lastTap=0;photo.compare(false)}
 function shift(a,b){
  if(serial===8){field.shift(a,b);return}
  if(aiming()){
   const span=Math.min(innerHeight*.62,innerWidth*.71,616);
   u=clamp(u+a*innerWidth*2.42/(span*focus**.39),-1,1);
   v=clamp(v+b*innerHeight*1.54/(span*focus**.39),-1,1);
   return
  }
  if(focus>1.02){px-=a/focus;py+=b/focus;bound();return}
  const gain=3.47/Math.min(884,innerWidth,innerHeight);
  u=clamp(u+a*(rack()?Math.max(.466,camera.aspect*.37):innerWidth*gain),-1,1);
  v=clamp(v+b*innerHeight*gain,-1,1)
 }
 title.onclick=centre;
 function separate(){
  const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y)
 }
 const cursor=e=>({x:e.clientX,y:e.clientY});
 gl.addEventListener('pointerdown',e=>{
  if(!can()||points.size===2||e.button!==0)return;
  gl.setPointerCapture(e.pointerId);points.set(e.pointerId,cursor(e));
  start=points.size===1?{...cursor(e),at:performance.now()}:null;
  if(points.size===2){held=Math.max(4,separate())/focus;lastTap=0}
 });
 gl.addEventListener('pointermove',e=>{
  const p=points.get(e.pointerId);if(!p||!can())return;
  const next=cursor(e);points.set(e.pointerId,next);
  if(points.size===2){
   const [a,b]=points.values();
   magnification(separate()/held,(a.x+b.x)/2/innerWidth-.5,.5-(a.y+b.y)/2/innerHeight);
   return
  }
  if(start&&Math.hypot(next.x-start.x,next.y-start.y)>10)start=null;
  shift((next.x-p.x)/innerWidth,(next.y-p.y)/innerHeight)
 });
 gl.addEventListener('pointerup',e=>{
  if(!can()||!start||!points.has(e.pointerId))return;
  const now=performance.now();
  if(now-start.at<284){
   if(lastTap&&now-lastTap.at<350&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<33){
    magnification(focus>1.02?1:2.12,e.clientX/innerWidth-.5,.5-e.clientY/innerHeight);lastTap=0
   }else lastTap={...cursor(e),at:now}
  }
  start=null
 });
 for(const name of ['pointerup','lostpointercapture','pointercancel'])gl.addEventListener(name,e=>points.delete(e.pointerId));
 addEventListener('blur',release);
 document.addEventListener('visibilitychange',release);
 addEventListener('wheel',e=>{
  if(!can()||e.ctrlKey||e.metaKey)return;
  e.preventDefault();
  const aim=e.target===gl;
  magnification(focus*Math.exp(clamp(-e.deltaY*.0018,-.32,.32)),aim?e.clientX/innerWidth-.5:0,aim?.5-e.clientY/innerHeight:0)
 },{passive:false});
 addEventListener('keydown',e=>{
  if(!can()||e.ctrlKey||e.altKey||e.metaKey)return;
  if(serial===8){
   if(['KeyA','KeyW','KeyS','KeyD'].includes(e.code)){
    shift(e.code==='KeyA'?.088:e.code==='KeyD'?-.088:0,e.code==='KeyW'?.088:e.code==='KeyS'?-.088:0);
    e.preventDefault();return
   }
   if(['=','+','-'].includes(e.key)){
    magnification(focus*(e.key==='-'?.7874:1.27));e.preventDefault();return
   }
  }
  if((state.field||state.loft||aiming())&&e.code==='KeyF'){
   if(!e.repeat&&!e.defaultPrevented)trip.expose();e.preventDefault();return
  }
  if(state.atTable&&frameNo===0){
   if(e.code==='KeyP'){if(!e.repeat)photo.toggle();e.preventDefault();return}
   if(e.code==='KeyC'){photo.compare(true);e.preventDefault();return}
  }
  switch(e.key){
   case 'ArrowRight':if(!e.repeat)flip(1);break;
   case 'ArrowLeft':if(!e.repeat)flip(-1);break;
   case '0':case 'Home':centre();break;
   case '=':case '+':magnification(focus+.19);break;
   case '-':magnification(focus-.19);break;
   case 'a':case 'd':{
    const d=e.key==='a'?1:-1;
    if(aiming())u=clamp(u-.138*d,-1,1);
    else if(rack()&&focus<=1.02)u=clamp(u+d*2/7,-1,1);
    else shift(d*(focus>1.02?.066:-.033),0);
    break
   }
   case 'w':if(aiming())v=clamp(v-.178,-1,1);else shift(0,.044);break;
   case 's':if(aiming())v=clamp(v+.178,-1,1);else shift(0,-.044);break;
   default:return
  }
  e.preventDefault()
 });
 function frame(dt){
  const elapsed=state.clock-changed;
  if(send!==null&&elapsed>=.138){
   if(send===-1){returnGlass();return}
   show(send);send=null;changed=state.clock
  }
  const alpha=send!==null?smooth(0,.138,elapsed):1-smooth(0,.22,state.clock-changed);
  veil.style.opacity=reduce?'0':String(alpha);
  if(serial===8){
   focus=field.frame(dt,send===null&&state.clock-changed>.36);
   trip.update();state.subject=null;return
  }
  const [,pos,aim,h,w,side,lift]=detail[insert]||sights[serial][frameNo];
  const speed=reduce?1:1-Math.exp(-14*dt);
  x+=speed*(u-x);y+=speed*(v-y);lens+=speed*(focus-lens);
  const [a,b,c]=aim;
  if(ride?.moving){
   ride.tick(dt);if(ride.done)nameRide()
  }
  const travel=ride?.shift||0;
  const dx0=a-pos[0],dz0=c-pos[2],run=x*side/Math.max(.01,Math.hypot(dx0,dz0));
  const portrait=rack()?clamp((1.03-camera.aspect)*2.2,0,1):0;
  const orbit=ride||state.atTable||state.inStudio;
  const ex=orbit?pos[0]+dz0*run-.078*rack()*portrait:pos[0];
  const dz=orbit?-dx0*run:(dx0>0?-1:1)*x*side;
  const ez=pos[2]+dz;
  camera.position.set(ex,pos[1]+y*lift-.246*portrait,ez+travel);
  const fix=c+(rack()?dz:0);
  camera.lookAt(a,b,fix+travel);
  const range=Math.hypot(ex-a,camera.position.y-b,ez-fix);
  // A very wide portrait frame must start magnifying on the first
  // touch rather than consuming part of a pinch at the upper FOV stop.
  // Leave the total on the check and the last chalked line above the
  // film controls, even when the player turns a very short phone sideways.
  const room=state.loft&&innerHeight<515&&camera.aspect>1.3?1.165:
   state.atTable&&innerHeight<515&&camera.aspect>1.3?
   ({2:1.17,3:1.133,6:1.312,9:1.123,11:1.23})[frameNo]||1:1;
  const span=Math.min(2.218*range,Math.max(h*room,w/camera.aspect));
  sx+=speed*(px-sx);sy+=speed*(py-sy);
  const dx=sx*span*camera.aspect,dy=sy*span;
  if(dx||dy){
   camera.rotateY(-Math.atan(dx/range));
   camera.rotateX(Math.atan(dy/Math.hypot(range,dx)))
  }
  const through=aiming();
  if(through)world.swing(camera,x,y,lens);
  const enlarger=through?lens**.428:lens;
  state.zoom=world.baseFov()-clamp(114.59156*Math.atan(span/(2*range*enlarger)),4.7,96);
  if(state.atTable)photo.frame(span,lens,sx,sy,points.size===1&&!!start);
  if(state.loft)state.loft.drawn=elapsed>.265&&send===null&&state.clock-changed>.265;
  if(state.inStudio||state.loft)trip.update();
  state.subject=null
 }
 return {open,leave,frame,release}
}

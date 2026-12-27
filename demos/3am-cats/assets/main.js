// A night belongs to all three witnesses. Discoveries survive a change of eyes.
import {director} from './after-hours.js';
import {mischief} from './mischief.js';
import {arrival} from './wake.js';
import {rayAt,onFilm} from './sensor.js';
export const witnesses = Object.freeze(['luca','cosmo','taco']);
export function newNight(){
  let cat='luca', phase='asleep', elapsed=0;
  const traces=new Map();
  return {
    wake(){ if(phase==='asleep') phase='hunt'; },
    restart(){phase='hunt';elapsed=0;cat='luca';traces.clear();},
    switchTo(id){
      if(phase!=='hunt'||!witnesses.includes(id)) return false;
      cat=id; return true;
    },
    advance(dt){ if(phase==='hunt'&&dt>0&&Number.isFinite(dt)) elapsed+=dt; },
    collect(id){
      if(phase!=='hunt'||id!==cat||traces.has(id)) return false;
      traces.set(id, elapsed);
      return true;
    },
    retell(){
      if(phase!=='hunt'||traces.size!==witnesses.length) return false;
      phase='bed'; return true;
    },
    finish(){ if(phase==='bed') phase='morning'; },
    returnToCats(){ if(phase==='morning'||phase==='bed') phase='hunt'; },
    get cat(){return cat;}, get phase(){return phase;},
    get time(){return elapsed;}, get complete(){return traces.size===witnesses.length;},
    has(id){return traces.has(id);}, get clues(){return Object.fromEntries(traces);}
  };
}
import * as T from './three.module.min.js';
import {makeHouse} from './house.js';
import {shadows} from './shadows.js';
import {lookingGlass} from './glazing.js';
import {atmosphere} from './optics.js';
import {inhabit} from './night.js';
import {cat} from './cats.js';
import {household} from './company.js';
import {watchFrom} from './habits.js';
import {wool} from './wool.js';
import {pace} from './pace.js';
import {step,vec,clamp,mix,damp,sin,cos,PI,bearing,wrap} from './shapes.js';
import {walker,breeds,roomAt} from './walk.js';
import {finale,truthTime,humanTime} from './story.js';
import {senses,beat} from './senses.js';
import {soundscape,knocks} from './sound.js';
import {compression,softSeat} from './weight.js';
import {pileHeight} from './matter.js';
import {field,info,$,touch} from './field.js';
import {controls} from './input.js';
import {traces} from './traces.js';

function failure(error){
  console.error(error);
  $('error').hidden=false;
  $('error').querySelector('p').textContent='The house couldn’t open. This experience needs WebGL 2 and a recent browser.';
  $('reload').onclick=()=>location.reload();
}
async function play(){
  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const pacing=pace();
  const render=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.013,46);
  scene.background=new T.Color('#0a1323');
  $('stage').append(render.domElement);
  render.domElement.tabIndex=-1;
  render.domElement.setAttribute('aria-label','The old house');
  let night=newNight(),audio=soundscape();
  let now=0,last=0,frames=[],factors=1,targetDpr=1,lost=false;
  let senseUntil=0,focus=0,custom=0,studying=0,dim=0,freeze=false;
  let part='',elapsed=0,clock0=null,hold=0,journey=0;
  let beatStart=null,cue=-1;
  const house=await makeHouse(scene),{props}=house;
  const walk=walker(props,reduced),memory=traces(scene,walk,night);
  const ui=field(night,audio,walk,props,memory,observe,watch);
  let searchAt=0,other=null,observing=false,sampleTime=1,guideUntil=0;
  const lightTheWay=()=>{senseUntil=guideUntil=night.time+10.4;searchAt=night.time+2.9};
  const animate=inhabit(scene,props,reduced,house.time),effects=senses(scene,props.anchors,audio);
  const cast=Object.fromEntries(witnesses.map((id,i)=>[id,cat(scene,id,1.899*i,props,reduced)]));
  scene.userData.otherEyes=Object.values(cast);
  const small=matchMedia('(pointer:coarse)').matches;
  const project=shadows(render,cast,house.illumination,small),weather=atmosphere(house,reduced);
  const tale=finale(scene,props,cast),toy=wool(scene,props,walk,reduced);
  const mess=mischief(scene,house,walk,night,audio,reduced,ui.note);
  const reflect=lookingGlass(render,scene,house,cast,small);
  const mates=household(cast,walk,night,audio,scene,props.ledges);let toyTip=false;
  const anchor=()=>props.anchors[night.cat];
  const range=()=>Math.hypot(walk.p.x-anchor()[0],walk.p.z-anchor()[2]);
  const close=()=>range()<breeds[night.cat].range&&roomAt(walk.p.x,walk.p.z)===breeds[night.cat].slot&&!walk.p.ledge&&!walk.jumping;
  let cameras;
  const hunt=()=>night.phase==='hunt'&&!ui.open&&!cameras?.active&&!cameras?.menu;
  const free=()=>hunt()&&!studying;
  function resize(){
    cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
    targetDpr=Math.min(devicePixelRatio,touch?1.96:1.62,Math.sqrt((touch?1.78e6:2.9e6)/(innerWidth*innerHeight)));
    render.setPixelRatio(targetDpr*factors);
    render.setSize(innerWidth,innerHeight,false);
  }
  function fov(value){
    if(Math.abs(value-cam.fov)>.015){cam.fov=value;cam.updateProjectionMatrix()}
  }
  function reset(){
    mess.cancel();mates.watch(null);
    audio.silenceSteps();beatStart=null;cue=-1;
    input.clear();walk.cancel();senseUntil=guideUntil=0;searchAt=night.time+3.75;
    other=null;observing=false;focus=0;custom=0;studying=0;dim=reduced?.09:.86;
  }
  function welcome(){
    const d=info[night.cat];ui.update();senseUntil=night.time+2.5;
    ui.note(night.has(night.cat)?d.found:d.prompt,5.3);
  }
  const openingShot=arrival(cam,cast,reduced,()=>{
    welcome();
    ui.note(touch?'Left pad to walk · Drag to look · Tap Listen':'WASD to walk · Drag to look · E to listen',5);
  });
  function wake(){
    if(night.phase!=='asleep'||$('wake').disabled)return;
    const photo=openingShot.begin();
    audio.wake();night.wake();reset();welcome();
    if(photo){dim=0;return}
    ui.note(touch?'Left pad to walk · Drag to look · Tap Listen':'WASD to walk · Drag to look · E to listen',5);
  }
  function swap(id){
    if(!hunt()||walk.jumping)return;
    if(id===night.cat){ui.note(night.has(id)?info[id].found:info[id].prompt);lightTheWay();return}
    reset();night.switchTo(id);walk.select(id);welcome();audio.play('mew',.386,0,0,.758);
  }
  function pulse(){
    const i=witnesses.indexOf(night.cat);
    audio.play(['mouse','whisker','scent'][i],[.61,1.768,.365][i],0,0,[.265,.23,.43][i]);
  }
  function observe(lead){
    if(!free()||walk.p.ledge||walk.jumping)return;
    if(walk.travel(...lead.go,lead.p)){
      other=lead;observing=false;lightTheWay();
      ui.note('Checking '+lead.title.toLowerCase()+'…',2);
    }
  }
  function watch(id){
    if(ui.open)guide();
    if(!hunt()||!witnesses.includes(id))return;
    if(walk.jumping){ui.note('Let the landing finish first.');return}
    if(walk.feet[id].ledge){
      ui.note('Switch to '+breeds[id].name+' and jump down first.');return;
    }
    if(night.cat===id||walk.p.ledge){
      const observer=witnesses.find(k=>k!==id&&!walk.feet[k].ledge);
      if(!observer){ui.note('Bring another cat down to watch.');return}
      swap(observer);
    }
    reset();
    const [x,z,focus]=watchFrom[id];
    if(walk.travel(x,z,focus)){
      mates.watch(id);ui.note('Watching '+breeds[id].name+'…',2.8);
    }else ui.note('Try watching from the floor.');
  }
  function follow(){
    if(!free())return;
    other=null;observing=false;
    if(walk.p.ledge){jump();return}
    if(close()){inspect();return}
    if(walk.travel(...breeds[night.cat].approach,anchor())){
      senseUntil=night.time+11;
      ui.note('Following the trail…',1.136);
    }
  }
  function inspect(){
    if(!free())return;
    const id=night.cat;
    walk.cancel();input.clear();walk.faceAt(id==='taco'?[-5.267,.056,-5.39]:anchor(),true);
    other=null;observing=false;beatStart=audio.signature(id);
    studying=sampleTime={luca:2.63,cosmo:2.14,taco:1.786}[id];
    senseUntil=night.time+3.315;
    ui.note(['A tick… then something quicker.','Don’t move. Feel that?','A sharper scent under the oats.'][witnesses.indexOf(id)],sampleTime+.1);
  }
  function sense(){
    if(!free())return;
    const id=night.cat;
    if(close()){inspect();return}
    pulse();lightTheWay();
    if(walk.p.ledge){ui.note('Jump down to follow the trail.');return}
    if(roomAt(walk.p.x,walk.p.z)!==breeds[id].slot){
      ui.note('The trail leads to the '+breeds[id].slot.toLowerCase()+'.');follow();return;
    }
    walk.faceAt(anchor(),true);
    ui.note(night.has(id)?info[id].found:info[id].prompt,4.7);
  }
  const projected=vec(),pointer=new T.Vector2(),picker=new T.Raycaster();
  const rooms=Object.values(house.roots);
  function bat(){
    if(!free())return;
    if(!toy.bat()&&!mess.batNear())ui.note('Get closer to the yarn, books, oat grass or toys.',2);
  }
  function point(x,y){
    if(!free())return;
    const p=walk.p;
    if(walk.jumping)return;
    picker.setFromCamera(rayAt(pointer.set(2*x/innerWidth-1,1-2*y/innerHeight)),cam);
    const surface=picker.intersectObjects(rooms,true)[0];
    if(!surface)return;
    const friend=mates.pick(picker.ray,surface.distance);
    if(friend){swap(friend);return}
    if(!p.ledge&&toy.select(picker.ray,surface.distance))return;
    if(!p.ledge&&mess.select(picker.ray,surface.distance)){other=null;return}
    const on=onFilm(projected.fromArray(anchor()).project(cam));
    if(!p.ledge&&on.z<1&&Math.hypot(x-(on.x+1)*innerWidth/2,y-(1-on.y)*innerHeight/2)<Math.min(innerWidth*.089,56)&&roomAt(p.x,p.z)===breeds[night.cat].slot){follow();return}
    const q=surface.point;
    if(q.y>.056||picker.ray.direction.y>=0){
      ui.note(touch?'Tap the floor to walk. Drag to look.':'Click the floor to walk. Drag to look.',1.69);return;
    }
    if(p.ledge){jump();return}
    walk.travel(q.x,q.z);
  }
  function jump(){
    if(!free())return;
    const perch=walk.available();
    if(perch?.occupant){swap(perch.occupant);return}
    if(walk.leap()){
      audio.play('purr',.286,.01,0,1.51);custom=0;senseUntil=0;
      ui.note(walk.p.ledge?walk.p.ledge+' · '+(touch?'Drag to look around':'Drag to look · Space to jump down'):'',3.2);
    }
  }
  function mute(){
    audio.hush(!audio.muted);
    if(night.phase!=='asleep')audio.wake();ui.sound();
  }
  function guide(){
    if(night.phase!=='hunt')return;
    input.clear();walk.cancel();ui.toggle(!ui.open);
    pacing.reset();audio.visibility(ui.open);
  }
  for(const el of document.querySelectorAll('[data-fuss]'))el.onclick=()=>{
    if(ui.open)guide();
    if(!free())return;
    other=null;observing=false;mates.watch(null);senseUntil=0;
    mess.go(el.dataset.fuss);
  };
  function home(){
    if(ui.open)guide();
    if(!hunt())return;
    reset();walk.recall();welcome();
  }
  let bedside=false;
  const angleButton=$('bedside');
  angleButton.onclick=()=>{
    bedside=!bedside;
    angleButton.setAttribute('aria-pressed',String(bedside));
    angleButton.textContent=bedside?'Pillow view':'Bedside view';
  };
  function story(){
    if(!free()||!night.retell())return;
    angleButton.hidden=true;
    reset();toy.borrow();part='cats';elapsed=0;clock0=null;audio.wake();audio.story();ui.update();
  }
  function skip(){
    if(night.phase!=='bed')return;
    $('resume-sound').hidden=true;audio.home();night.finish();ui.update();part='';
  }
  function back(){
    if(night.phase!=='morning')return;
    night.returnToCats();reset();toy.restore();tale.reset();ui.update();ui.note('Explore the quiet house. The night is yours.',3);
  }
  function restart(){
    mess.reset();house.doze.reset();house.storm.reset();house.pass.reset();back();night.restart();memory.clear();mates.reset();toy.reset();toyTip=false;for(let id of [...witnesses,'luca']){walk.select(id);walk.recall()}
    welcome();
  }
  function escape(){
    if(ui.open)guide();else if(night.phase==='morning')back();else if(night.phase==='bed')skip();
    else if(hunt()){mess.cancel();walk.cancel();senseUntil=0;custom=0}
  }
  const input=controls(render.domElement,{free,hunting:hunt,look:walk.look,point,bat,swap,sense,jump,follow,guide,home,wake,mute,resume:audio.wake,story,again:()=>{back();story()},back,restart,skip,escape,
    zoom:n=>{custom=n?clamp(custom+n*6,-9,36):0}});
  let savedFov=65;
  cameras=director({scene,cast,walk,cam,render,props,night,reduced,audio,ui,input,mute,
    enabled:()=>night.phase==='hunt'&&!ui.open&&!studying&&!openingShot.active,
    enter(){
      input.clear();mess.cancel();memory.paws.visible=false;effects(cam,now,null);
      audio.silenceSteps();pacing.reset();savedFov=cam.fov;
      dim=0;cue=-1;
    },
    leave(){
      input.clear();audio.silenceSteps();pacing.reset();frames=[];cam.fov=savedFov;
      for(const c of Object.values(cast))c.shade.visible=true;
      welcome();dim=reduced?0:.39;
    }
  });
  function cameraHunt(dt){
    const id=night.cat,p=walk.p,wasMoving=!!walk.goal;
    night.advance(dt);
    walk.move(dt,input.keys,input.stick);
    const dist=range(),near=close();
    $('normal-view').hidden=Math.abs(custom)<.5;
    if(near&&wasMoving&&!walk.goal&&!night.has(id))ui.note(breeds[id].act+' now. You’re close.',4);
    if(other&&!walk.goal&&!observing){
      if(Math.hypot(p.x-other.go[0],p.z-other.go[1])<.226){
        observing=true;studying=sampleTime=1.18;
        audio.play(other.clip,other.gain,0,0,other.clip==='clock'?1.21:.19);
        ui.note(other.title,1.12);
      }else other=null;
    }
    if(studying>0){
      const aborted=(!other&&!near)||walk.jumping||input.walking();
      if(aborted){
        studying=0;other=null;observing=false;audio.silenceSteps();ui.note('Stop close by to pick up the trace.',3);lightTheWay();
      }else if(id!=='cosmo'||p.speed<.088)studying=Math.max(0,studying-dt);
      if(!studying&&observing&&other){
        memory.record(id,other);ui.update();ui.note(other.detail,5.68);other=null;observing=false;
      }else if(!aborted&&!studying&&near&&!other){
        if(night.collect(id)){ui.update();audio.play('purr',.406,0,0,.264)}
        ui.note(info[id].found,6);
      }
    }
    const act=senseUntil>night.time||studying>0||near&&!night.has(id);
    focus=damp(focus,act?1:0,5.7,dt);
    cam.position.set(p.x,p.eye+p.floor+walk.bob+(reduced?0:sin(now*2.4)*.0025),p.z);
    cam.rotation.set(p.pitch,-p.yaw,0,'YXZ');
    let aim=(cam.aspect<.92?79:65)-custom-(input.zoom?21:0)-(studying&&!reduced?14:0);
    fov(damp(cam.fov,Math.max(34,aim),7,dt));
    cam.updateMatrixWorld();
    mates.tick(dt,now,cam);toy.tick(dt);mess.tick(dt,input.walking()||!!studying||!!other,cast,false);
    if(!toyTip&&toy.range()<.717&&!walk.goal&&!studying&&!walk.jumping){
      toyTip=true;ui.note(touch?'Tap the red yarn to bat it.':'Click the yarn or press B to bat it.',3.19);
    }
    cue=studying&&!other?(beatStart===null||audio.now===null?sampleTime-studying:Math.max(0,audio.now-beatStart)):-1;
    const feel=effects(cam,now,id,dist,focus,walk.goal,night.time,cue);
    memory.tick();
    const assist=guideUntil>night.time||night.time>searchAt&&p.speed<.07;
    ui.draw(cam,now,dist,near,studying>0,focus,reduced?0:feel,assist,1-studying/sampleTime,cue);
    audio.listen(p,id,focus>.4,cue>=0);
  }
  function title(dt){
    const slim=cam.aspect<=1;
    const half=slim?clamp(.372/cam.aspect,.468,1.046):clamp(.566/cam.aspect,.286,.399);
    fov(360*Math.atan(half)/PI);
    const shift=reduced?0:sin(now*.163)*.023;
    const u=slim?-.132:-.124;
    cam.position.set(u+shift,slim?.267:.227,slim?-.568:-.651);
    cam.lookAt(u,slim?.674:.478,-4.56);
    const span=half*cam.aspect;
    const depth=slim?Math.max(1.24,.464/span):Math.max(1.236,.788/span);
    for(let i=0;i<3;i++){
      const m=cast[witnesses[i]];
      const d=depth+[.018,.163,.052][i],z=cam.position.z-d;
      const side=(slim?[-.598,0,.602]:[.107,.412,.702])[i]*span;
      const turn=(slim?[.135,-.209,-.026]:[.424,-.248,-.254])[i];
      const angle=-Math.atan(side)+turn;
      const lead=i===1?.108:.204;
      const x=u+side*(d-lead*cos(angle))-lead*sin(angle);
      m.root.position.set(x,.013,z);m.root.rotation.y=angle;
      m.pose(reduced?0:now,0,-.058);
      m.idle(dt,now,null,i!==1&&now>3.38);
      m.opening(now,turn);
    }
    memory.paws.visible=false;effects(cam,now,null);
  }
  function cinema(dt){
    memory.paws.visible=false;effects(cam,now,null);
    if(part==='cats'){
      elapsed+=dt;
      if(elapsed>=truthTime){
        part='human';elapsed=0;clock0=audio.now;audio.human();angleButton.hidden=false;
      }else{
        const s=tale.reveal(cam,elapsed,cam.aspect,reduced);fov(s.fov);ui.film(s);return;
      }
    }
    if(part==='human'){
      elapsed=clock0!==null&&audio.now!==null?Math.max(elapsed,audio.now-clock0):elapsed+dt;
      const s=tale.replay(cam,elapsed,cam.aspect,reduced,toy.replay(elapsed));
      if(bedside){
        // Begin near the pillow, then pull back as Taco climbs onto the table.
        const a=cam.aspect<1;
        const dolly=reduced?.48:step(4.74,7.19,elapsed);
        cam.position.set(-.42+1.16*dolly,1.843+.29*dolly,1.873+1.931*dolly);
        cam.lookAt(-2.382+1.18*dolly,.915-.399*dolly,2.979-.789*dolly);
        s.title='Across the room';s.lid=step(10.689,11.614,elapsed);
        s.fov=a?Math.min(99,54/cam.aspect):42+8*dolly;
      }
      fov(s.fov);ui.film(s);
      if(elapsed>=humanTime)skip();
    }
  }
  const HUD=$('fade'),opening=$('start');
  let primed=false,blendUntil=0;
  function frame(ts){
    const stepMs=last?ts-last:0;
    last=ts;
    if(document.hidden||lost||freeze||ui.open||cameras.menu)return;
    // Draw the warm-up once. The full-bleed photo is opaque; after the
    // reverse fade, don't run the hidden rig, shadows or screen passes.
    if(primed&&night.phase==='asleep'){
      if(opening.classList.contains('live')||document.body.classList.contains('clean')){
        blendUntil=ts+(reduced?0:620);
      }else if(ts>=blendUntil){
        last=0;return;
      }
    }
    const interrupted=night.phase==='bed'&&audio.interrupted;
    const resume=$('resume-sound');
    if(resume.hidden===interrupted)resume.hidden=!interrupted;
    if(interrupted){pacing.reset();return}
    const dt=clamp(stepMs*.001,0,.075);
    now+=dt;
    if(stepMs>1&&stepMs<200){
      frames.push(stepMs);if(frames.length>120)frames.shift();
    }
    const scale=pacing.next(stepMs);
    if(scale!==factors){factors=scale;resize();frames=[]}
    if(night.phase==='asleep')title(dt);
    else if(night.phase==='hunt'){
      if(cameras.active){
        cameras.tick(dt,now);mess.tick(dt,false,cast,true);
      }else if(openingShot.active&&openingShot.frame(dt)){
        night.advance(dt);effects(cam,now,null);memory.paws.visible=false;audio.listen(walk.p,night.cat,false,false);
      }else cameraHunt(dt);
    }
    else if(night.phase==='bed')cinema(dt);
    else return;
    dim=Math.max(0,dim-dt*3.18);HUD.style.opacity=dim;
    house.time.value=reduced?0:now;
    weather(cam,now,dt,night.phase==='hunt'&&night.cat==='cosmo'&&cue>=0?beat(cue):0,night.phase==='asleep');
    animate(now);
    house.bed.clear(dt);
    const film=part==='human',explore=night.phase==='hunt'&&!openingShot.active&&!cameras.active;
    if(night.phase!=='asleep')house.storm.update(dt,reduced);
    house.doze.update(dt,now,reduced,film?elapsed:-1,explore&&!walk.jumping&&Object.values(walk.feet).some(p=>p.ledge==='Patchwork bed'));
    if(film&&bedside)house.doze.person.visible=true;
    if(night.phase==='asleep')house.bed.forget();
    if(explore&&!walk.jumping){
      const p=walk.p;
      if(softSeat(p.ledge))house.bed.stand(p,walk.landing);
      else if(!p.ledge)house.bed.weight(p.x,p.z,walk.landing,p.speed);
    }
    for(let i=0;i<witnesses.length;i++){
      const id=witnesses[i],cat=cast[id];
      if(!cat.root.visible)continue;
      const contact=film?elapsed-knocks[i]:-1;
      const onBed=film?i===1&&contact>=0:explore&&softSeat(walk.feet[id].ledge);
      const base=cat.root.position;
      if(!onBed&&base.y<.018&&cat.shade.visible){
        house.bed.weight(base.x,base.z,compression(contact),cat.legs[1].userData.flight);
        base.y=pileHeight(base.x,base.z);
      }
      cat.plant(house.bed,compression(contact),onBed);cat.light(dt,cam);
    }
    if(explore)audio.motion(walk.p,night.cat,dt,now,walk.jumping,cast,studying>0);
    if(cameras.active)audio.motion(cameras.listener,'observer',dt,now,false,cast,false);
    if(film)tale.glass.track(elapsed,cast.luca);
    house.bed.settle();
    const player=explore?{id:night.cat,feet:walk.p,ground:!walk.jumping&&!walk.p.ledge}:null;
    house.pass.advance(dt,cast,player,reduced);
    project(cam.position,house.time.value);reflect(cam,now);
    scene.userData.view=cameras.active?(scene.userData.infrared?'monitor':'detail'):openingShot.active?'detail':night.phase==='bed'?part:night.phase;
    scene.userData.frameTime=dt;
    render.render(scene,cam);if(cameras.active)cameras.after();
  }
  function state(){
    return {
      phase:night.phase,views:cameras.state(),mischief:mess.state(),arrival:openingShot.state(),sleeper:house.doze.state(),winter:house.storm.state(),guide:ui.open,cat:night.cat,time:night.time,room:roomAt(walk.p.x,walk.p.z),habits:mates.state(),
      pos:{...walk.p},close:close(),range:range(),goal:walk.goal??null,clues:night.clues,complete:night.complete,
      focus,studying,cue,wool:toy.state,printing:memory.prints.length,leads:memory.history,perch:walk.available()?.id,part,bedside,elapsed,details:house.pieces,
      camera:[...cam.position.toArray(),cam.fov],draws:render.info.render.calls,triangles:render.info.render.triangles,
      screen:[render.domElement.width,render.domElement.height],factor:factors,display:pacing.cadence,fps:frames.length?1e3*frames.length/frames.reduce((a,b)=>a+b,0):0,
      audio:audio.report(),intensity:['clock','mouse','whisker'].map(id=>audio.energy(id)),lost,glass:tale.glass.root.visible,broken:tale.glass.bits.visible,contact:tale.glass.touch,
      subjects:Object.fromEntries(Object.entries(cast).map(([key,c])=>[key,c.root.visible?c.root.position.toArray():null]))
    };
  }
  window.addEventListener('resize',()=>{pacing.reset();resize()});
  document.addEventListener('visibilitychange',()=>{last=0;input.clear();audio.visibility(document.hidden||ui.open||lost||cameras.menu)});
  render.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;audio.visibility(true);input.clear()});
  render.domElement.addEventListener('webglcontextrestored',()=>{last=0;lost=false;audio.visibility(document.hidden||ui.open||cameras.menu);resize()});
  resize();frame(performance.now());primed=true;
  // The clock, sound and cats remain at their opening poses until the
  // hidden materials for other rooms and the replay have compiled.
  await reflect.prepare();
  await render.compileAsync(scene,cam);
  last=0;
  window.__cats={ready:true,state,setUI:on=>document.body.classList.toggle('clean',!on)};
  $('wake-label').textContent='Wake the cats';$('wake').disabled=false;$('meet').disabled=false;
  render.setAnimationLoop(frame);
}
if(typeof document!=='undefined')play().catch(failure);

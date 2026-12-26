import * as T from 'three';
import {cutToFrame} from './frame-mask.js';
import {unbind} from './recovery.js';
import {stockBindings,visible,refine,discardMacro,stats,inFocus,upstairs,leadTime} from './stockroom.js';
import {pauseForPaint,preflight} from './projector.js';
import {binder} from './packing.js';
import {fitLabels} from './counterproof.js';
import {texture} from './batch.js';
import {clamp,smooth} from './grain.js';
import {makeTraffic,pressCars} from './traffic.js';
import {readers} from './post.js';
import {portraits} from './exchange.js';
import {motorists} from './traffic-riders.js';
import {commuters} from './saloon.js';
import {printShop} from './furniture-press.js';
import {makeFurniture} from './furniture.js';
import {makeFilm} from './emulsion.js';
import {streetLife} from './crumbs.js';
import {corner} from './deckle.js';
import {makePaving} from './paving.js';
import {makeFibers} from './fibers.js';
import {inPassing} from './glimpse.js';
import {makeKeepsakes} from './keepsakes.js';
import {makeCrowd} from './people.js';
import {distance} from './distance.js';
import {architecture} from './architecture.js';

export async function build(canvas,small,reduce,print,opening){
 const breathe=()=>pauseForPaint(opening);
 await breathe();
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false});
 // Query once on the newly created context, before any shader jobs are queued.
 renderer.capabilities.getMaxAnisotropy();
 renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.info.autoReset=false;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;
 const look=new T.Vector3();
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(63,1,.047,268);
 scene.background=new T.Color(0x090704);
 scene.fog=new T.FogExp2(0xdbc8a8,.015);
 const hemi=new T.HemisphereLight(0xc5dbf4,0xe3b991,1.76);
 const sun=new T.DirectionalLight(0xffe2ac,2.28);
 sun.target.position.set(0,0,-37);
 sun.position.set(-38,52,-65);sun.castShadow=true;
 const sm=sun.shadow,orth=sm.camera;
 Object.assign(orth,{left:-52,right:52,bottom:-48,top:48,near:1,far:149});
 sm.mapSize.setScalar(small?1536:2560);sm.bias=-.00023;sm.normalBias=.052;sm.radius=2.1;
 orth.updateProjectionMatrix();scene.add(hemi,sun,sun.target);
 const bodies=await pressCars(breathe);
 leadTime(bodies.cost);
 await breathe();
 const [pulp,setts,horizon,people,stock,emulsion,cement,scraps,passengers,evidence,benches,tailor,cotton,drivers,news,fitting,stockEdge,fringe,skin]=await Promise.all([
  texture('scene/pulp.webp',true,4),texture('scene/setts.webp',true,8),
  distance(scene),makeCrowd(scene),architecture(scene,small,breathe,print.canvas),
  reduce?null:texture('scene/emulsion.webp',true,4),texture('scene/cement.webp',false,6),texture('scene/scraps.webp',false,4),commuters(),
  texture('scene/evidence.webp',false,6),texture('scene/benches.webp',false,6),portraits(),texture('scene/selvage.webp',false,6),motorists(),
  texture('scene/postbag.webp',false,6),readers(),texture('scene/deckle.webp',false,6),
  reduce?null:texture('scene/fringe.webp',false,2),texture('scene/coachskin.webp',true,4)
 ]);
 await breathe();
 const film=makeFilm(renderer,pulp,small,print,reduce);
 const fibers=reduce?null:makeFibers(emulsion,small,fringe);
 await pauseForPaint(opening);
 cotton.wrapS=stockEdge.wrapS=T.MirroredRepeatWrapping;
 const street=makePaving(scene,setts,small,cement,cotton,stockEdge);
 await breathe();
 const east=corner(scene,pulp);
 const gutter=streetLife(street.root,scraps);
 await pauseForPaint(opening);
 const press=printShop();
 await breathe();
 const furniture=makeFurniture(scene,press);
 await pauseForPaint(opening);
 skin.colorSpace=T.NoColorSpace;
 const traffic=makeTraffic(scene,passengers,drivers,stock.across,setts,skin,bodies),vehicles=[traffic.tram,...traffic.cars];
 await pauseForPaint(opening);
 const exchange=await tailor(scene,breathe);
 const post=await fitting(scene,news,breathe);
 const keepsakes=makeKeepsakes(scene,evidence,benches,scraps,news);
 const sunlight=inPassing(scene,reduce);
 stock.bounce.include(hemi,sun,people.group,exchange.root,post.root,...vehicles);
 stock.roadLayers();
 const perf={frames:0,draws:0,triangles:0,textures:0,quality:1,width:0,height:0,fps:0,slow:0};
 let aspect=1,fov=63,quality=1,last=0,elapsed=0,frames=0,slow=0,fast=0,warm=2;
 const resize=()=>{
  aspect=innerWidth/Math.max(1,innerHeight);
  fov=clamp(64+(1.35-aspect)*25,58,87);
  const dpr=Math.min(small?1.65:1.5,devicePixelRatio,Math.sqrt((small?1350000:2620000)/(innerWidth*innerHeight)));
  const w=Math.round(innerWidth*dpr*quality),h=Math.round(innerHeight*dpr*quality);
  renderer.setSize(w,h,false);camera.aspect=aspect;camera.fov=fov;camera.updateProjectionMatrix();
  film.resize(w,h);street.resize(w,h);perf.width=w;perf.height=h;
  perf.quality=quality;warm=1.5;
 };
 const pacing=dt=>{
  if(dt>.23||dt<=0){elapsed=frames=0;return}
  elapsed+=dt;frames++;
  if(elapsed<1.14)return;
  const hz=frames/elapsed;perf.fps=+hz.toFixed(1);
  if(warm<=0){
   slow=hz<42?slow+1:0;fast=hz>56?fast+1:0;
   if((slow>=2&&quality>.67)||(fast>=17&&quality<1)){
    quality=clamp(quality+(slow>=2?-.135:.06),.64,1);
    slow=fast=0;resize()
   }
  }else warm-=elapsed;
  elapsed=frames=0
 };
 resize();
 camera.position.set(0,1.67,4);camera.rotation.order='YXZ';
 const sky0=new T.Color(0xdfcdae),sky1=new T.Color(0xd2d8de);
 function frame(s){
  const {time:t,restored:r,heals,phase}=s;
  upstairs(s.loft);stock.rooms(s.loft,t,heals,reduce,camera);
  renderer.info.reset();camera.getWorldDirection(look);
  const macro=phase==='intro'&&!reduce?1-smooth(8.41,11.21,s.clock):0;
  if(macro){
   film.valley();fibers.render(renderer,s.clock,aspect,fov);
  }
  if(macro<1){
   if(camera.fov!==fov-s.zoom){camera.fov=fov-s.zoom;camera.updateProjectionMatrix()}
   camera.updateMatrixWorld();
   scene.fog.color.lerpColors(sky0,sky1,r);scene.fog.density=.0145-.0077*r;
   east(heals[0]);street.slips.update(heals);street.slips.lens(camera);gutter(camera);
   stock.mend(camera,heals);
   if(t>0)stock.update(camera,t);
   people.update(t,heals,camera.position,reduce,street.slips.open,look);
   // A borrowed lens can be twelve metres away from the player's shoes.
   // Keep the return position clear for the whole visit.
   traffic.update(t,heals,camera.position,street.slips.open,reduce,
    s.feet,phase,look);
   let wheelDist=Infinity;
   const eye=camera.position;
   if(look.y<.42&&eye.y<5)for(const car of traffic.cars){
    const {x,z}=car.position,dx=x-eye.x,dz=z-eye.z;
    if(car.userData.fade.value<.05||dx*look.x+dz*look.z< -2.64)continue;
    const d=Math.hypot(Math.max(0,Math.abs(dx)-.96),Math.max(0,Math.abs(dz)-2.38),Math.max(0,eye.y-1.51));
    wheelDist=Math.min(wheelDist,d)
   }
   visible(skin,wheelDist);
   if(small)fitLabels(camera,wheelDist);
   exchange.update(traffic.courier,camera,look);
   post.update(t,heals,camera,reduce,s.readAt);
   furniture.update(t,r,camera.position,camera.fov,camera);
   horizon.update(t,r,camera.position,reduce,furniture.elapsed,heals);
   stock.clock(camera.position,furniture.elapsed,camera.fov);
   stock.booth(camera.position,t,heals,reduce,furniture.elapsed);
   stock.cameras.update(camera.position);
   keepsakes.update(t,heals,reduce,camera.position);
   traffic.lens(camera,furniture.elapsed,!renderer.shadowMap.needsUpdate);
   // Build the shadow atlas from the whole block, never from the
   // restricted moving figures reflected in the shop window.
   const expose=renderer.shadowMap.needsUpdate;
   renderer.shadowMap.needsUpdate=false;
   stock.bounce.render(renderer,scene,camera,t,quality);
   renderer.shadowMap.needsUpdate=expose;
   street.reflect(renderer,camera,t,quality);
   const slide=stock.cameras.slide;
   if(camera.position.x< -11.55&&slide.behind(camera)){
    // 135 mm primary and a thumbnail preview, not two full-screen views.
    traffic.lens(camera,furniture.elapsed,false,.396);
    slide.render(renderer,scene,camera,t,quality);
    traffic.lens(camera,furniture.elapsed,false,.237)
   }else traffic.lens(camera,furniture.elapsed);
   sunlight(camera,s);film.begin();renderer.render(scene,camera);sunlight();
  }
  if(t>0)refine(camera,look,t,renderer);
  film.show(camera,t,r,macro,heals,reduce,s.clock,s.subject,traffic.courier);
  perf.draws=renderer.info.render.calls;perf.triangles=renderer.info.render.triangles;
  perf.textures=renderer.info.memory.textures;perf.frames++;
 }
 const zero={time:0,restored:0,heals:[0,0,0,0,0],phase:'walk',clock:0,zoom:0};
 street.slips.update(zero.heals);
 await pauseForPaint(opening);
 if(small)await binder(scene,opening);
 await preflight(renderer,scene,camera,film,fibers,opening);
 await pauseForPaint(opening);
 if(!reduce)frame({...zero,phase:'intro',clock:6});
 await pauseForPaint(opening);
 renderer.shadowMap.needsUpdate=true;
 frame(zero);
 cutToFrame(scene);
 canvas.addEventListener('webglcontextlost',()=>{
  unbind(scene,film.surfaces,film.stock,street.target,stock.bounce.target,
   fibers?.scene,fibers?.stock,stockBindings())
 });
 const refresh=()=>{renderer.shadowMap.needsUpdate=true;stock.bounce.reset();stock.cameras.slide.reset();resize()};
 return {perf,scene,camera,renderer,swing:stock.cameras.slide.swing,inFocus,pin:stock.pin,windowShot:film.expose,take:n=>stock.cameras.slide.expose(renderer,n),focused:stock.cameras.slide.ready,traffic,exchange,post,vehicles,street,people,furniture,keepsakes,frame,resize,pacing,refresh,baseFov:()=>fov,
  project(t){camera.getWorldDirection(look);refine(camera,look,t,renderer)},
  retireIntro(){discardMacro();film.retire();fibers?.dispose()},
  status(){
   const q=traffic.courier;
   return {...perf,forming:Math.round(bodies.cost),delivery:[q.x,q.foot,q.at].map(x=>+x.toFixed(3)),resident:stats(),displays:stock.info(),people:people.count,tramZ:+traffic.tram.position.z.toFixed(2),
    cars:traffic.cars.map(car=>+car.position.z.toFixed(2)),eye:camera.position.toArray().map(n=>+n.toFixed(3)),
    angles:[camera.rotation.y,camera.rotation.x,camera.fov].map(n=>+n.toFixed(3))}
  }
 }
}

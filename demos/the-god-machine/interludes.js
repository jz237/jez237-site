import {T,V,smooth} from './atelier.js?v=70'
import {inserts,reel} from './director.js?v=70'
import {flight} from './flight.js?v=70'
import {governor} from './governor.js?v=70'
import {stillSea} from './stillsea.js?v=70'
import {verdigris} from './verdigris.js?v=70'
const maker=[governor,stillSea,verdigris]
export function interludes(renderer,original,post,sets){
 let current=null,a=0,b=0,zoom=1
 function reset(){a=b=0;zoom=1}
 function dispose(keepView=false){
  if(!current)return
  const {scene}=current
  scene.userData.dispose?.()
  const dead=new Set()
  scene.traverse(o=>{
   if(o.isInstancedMesh)dead.add(o)
   if(o.geometry&&!o.userData.shared)dead.add(o.geometry)
   if(o.material&&!o.userData.original)dead.add(o.material)
   if(o.isLight&&o.shadow)o.shadow.dispose()
  })
  for(const x of dead)x.dispose()
  current=null;if(!keepView)reset()
 }
 function enter(p){
  if(current?.piece===p)return current
  dispose()
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.015,260)
  scene.environment=original.environment;scene.environmentIntensity=.65;scene.background=new T.Color(0x040711)
  const u={t:{value:0},height:{value:720},gaze:{value:new V()},motion:{value:0}}
  const play=maker[p.i](scene,u,sets,renderer)
  return current={piece:p,scene,camera,u,play,focus:1,blur:.23}
 }
 return {dispose,reset,
  drag(x,y){a-=.005*x;b=T.MathUtils.clamp(b+.005*y,-1.45,1.45)},
  zoom(s){zoom=T.MathUtils.clamp(zoom*s,.089,4.8)},
  frame(gaze,dt){
   let p=reel.piece
   post.splice=null
   if(!p){
    const next=inserts.find(q=>q.start>reel.seconds&&q.start-reel.seconds<(q.i===0?3.1:12))
    if(next){
     if(!current||current.piece!==next)enter(next)
     else if(current.play.step)current.play.step()
     else if(!current.scene.userData.warm?.(renderer,post.preheat)){
      const queued=post.preheat(current.scene,current.camera)
      if(!queued&&next.i===0&&reel.seconds<0&&!current.hydrated){
       // The shadowed roller bearings need both depth and lit programs.
       // Exercise the real pass once while the idle orrery has the screen.
       current.hydrated=true
       const trial=new T.WebGLRenderTarget(32,24,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
       const old=renderer.getRenderTarget()
       try{
        current.u.t.value=0
        current.play(0,current.camera,4/3,0)
        current.camera.position.set(0,0,4);current.camera.lookAt(0,0,0)
        renderer.setRenderTarget(trial);renderer.render(current.scene,current.camera)
       }finally{renderer.setRenderTarget(old);trial.dispose()}
      }
     }
    }else dispose()
    return null
   }
   const v=enter(p),{u,scene,camera}=v
   let el=renderer.domElement,s=reel.local
   u.height.value=el.height;u.gaze.value.copy(gaze);u.t.value=s;u.motion.value=s
   let asp=el.width/el.height
   const [x,y,z,c,d,e,r=0,angle=45,focus,aperture=.22]=v.play(s,camera,asp,dt)
   const aim=new V(c,d,e),offset=new V(x,y,z).sub(aim)
   if(a||b||zoom!==1){
    offset.applyAxisAngle(new V(0,1,0),a)
    offset.applyAxisAngle(new V(0,1,0).cross(offset).normalize(),-b).multiplyScalar(zoom)
   }
   camera.position.copy(aim).add(offset)
   camera.fov=angle+Math.max(0,1.38-asp)*36;camera.aspect=asp
   camera.lookAt(aim);camera.rotateZ(r);camera.updateMatrixWorld();camera.updateProjectionMatrix()
   if(reel.weight>.5)flight.pose(camera,10+p.i,dt)
   scene.userData.aim?.(camera,s)
   v.focus=flight.detached?Math.min(2,offset.length()):zoom===1?(focus??offset.length()):offset.length()
   v.blur=aperture
   if(reel.weight<1){post.splice=v;return v}
   renderer.info.reset()
   post.settle=smooth(Math.min(s,reel.tail)-p.cross,0,.62)
   post(scene,camera,v.focus,v.blur)
   return v
  }}
}

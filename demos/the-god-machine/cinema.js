import {pressure} from './fault.js?v=70'
import {reel} from './director.js?v=70'
import {windows} from './passages.js?v=70'
import * as audio from './music.js?v=70'
import {flight} from './flight.js?v=70'
import {umbra,fold,arbor} from "./beyond.js?v=70"
import {larvae} from "./lives.js?v=70"
import {T,V,smooth} from './atelier.js?v=70'
import {periapsis} from './orbit.js?v=70'
import {thalassa,cathedral} from './worlds.js?v=70'
import {traverse} from './lowpass.js?v=70'
import {eons} from './eons.js?v=70'
import {builders} from './builders.js?v=70'
const acts=[periapsis,traverse,thalassa,cathedral,larvae,eons,builders,umbra,fold,arbor]
const overlaps=[2,2,2,2,4.1,2,2,2,3.5,2]
export const starts=[46,98,142,186,232,261,305,366,430,494,558]
export function actAt(t){return Math.min(9,starts.findLastIndex(x=>x<=t))}
export function cinema(renderer,original,post,sets){
 let live=new Map(),angle=0,turn=0,zoom=1,last=-1
 function drop(index){
 let view=live.get(index);if(!view)return
 view.scene.userData.dispose?.()
 let set=new Set()
 view.scene.traverse(o=>{if(o.isInstancedMesh)set.add(o);if(o.geometry&&!o.userData.shared)set.add(o.geometry);if(o.material&&!o.userData.original)set.add(o.material)})
 set.forEach(a=>a.dispose());live.delete(index)
 }
 function init(i){
 if(live.has(i))return live.get(i)
 const camera=new T.PerspectiveCamera(50,1,.035,210),u={t:{value:0},height:{value:900},gaze:{value:new T.Vector3()}}
 let scene=new T.Scene;scene.environment=original.environment;scene.environmentIntensity=.78;scene.background=new T.Color(0x010209)
 let key=new T.DirectionalLight(0xffe7d1,2.2);key.position.set(-5,7,3);scene.add(key)
 let edge=new T.DirectionalLight(0xa6cfff,2.4);edge.position.set(5,2,-6);scene.add(edge)
 let view={scene,u,camera,play:acts[i](scene,u,sets)}
 live.set(i,view);return view
 }
 function prime(i){
  // One new material permutation per turn of the display clock. Geometry
  // construction and the first GPU compilation never share a frame.
  if(!live.has(i)){init(i);return}
  const {scene,camera,play}=live.get(i)
  if(play.step){play.step();return}
  post.preheat(scene,camera)
 }
 function make(i,t,phase,manual,gaze){
 let {scene,camera,u,play}=init(i),c=renderer.domElement
 let duration=starts[i+1]-starts[i],len=[52,44,64,64,64,44,61,64,64,64][i]
 let motion=(t-pressure(t).delay-starts[i]+overlaps[i])*len/(duration+overlaps[i]),s=Math.min(len,motion)
 // While the rim is still closed let the next world breathe but never play backwards.
 if(motion<1.1){motion=1.1*Math.exp((motion-1.1)/1.1);s=motion}
 u.t.value=motion;u.height.value=c.height;u.gaze.value.copy(gaze)
 let [x,y,z,a,b,d,r]=play(s,motion,phase,c.width/c.height,t-starts[10]),aim=new V(a,b,d),eye=new V(x,y,z).sub(aim)
 if(manual){
 eye.applyAxisAngle(new V(0,1,0),angle)
 let right=new V(0,1,0).cross(eye).normalize()
 eye.applyAxisAngle(right,-turn);eye.multiplyScalar(zoom)
 }
 camera.position.copy(eye).add(aim);camera.aspect=c.width/c.height
 camera.fov=T.MathUtils.lerp(48+Math.max(0,1.4-camera.aspect)*32,39,i===9?smooth(s,54,61):0)
 camera.updateProjectionMatrix();camera.lookAt(aim);camera.rotateZ(r);camera.updateMatrixWorld()
 return {scene,camera,focus:eye.length()}
 }
 function reset(){angle=turn=0;zoom=1}
 return {prime,dispose(keepView=false){for(let k of live.keys())drop(k);if(!keepView){last=-1;reset()}},drag(dx,dy){angle-=dx*.005;turn=Math.max(-1.47,Math.min(1.47,turn+dy*.005))},zoom(f){zoom=Math.max(.07,Math.min(6,zoom*f))},reset,
 draw(t,quality,phase,gaze,prologue,dt=.016){
 let i=actAt(t)
 post.settle=i<0?1:smooth(t,starts[i],starts[i]+.57)
 if(last!==i){reset();last=i}
 let m=i<9?(t-starts[i+1]+windows[i+1])/windows[i+1]:0
 for(let k of live.keys())if(k!==i&&k!==i+1)drop(k)
 let {scene,camera,focus}=i<0?prologue:make(i,t,phase,true,gaze)
 if(i<9&&m>-.97&&m<0)prime(i+1)
 if(i>=0){
 if(reel.weight<=.5)flight.pose(camera,i,dt);audio.position(camera,i,t)
 if(flight.detached)focus=Math.min(3,focus)
 }
 let next=m>0?make(i+1,t,phase,false,gaze):null
 renderer.info.reset()
 if(quality>=.7||next||post.ultra||post.splice||t>=609)post(scene,camera,focus,.15,next,m,i+1)
 else {post.look={scene,camera,focus};renderer.render(scene,camera)}
 }}
}

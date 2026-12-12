import {umbra,fold,arbor} from "./beyond.js?v=4"
import {larvae,archive} from "./lives.js"
import {T,V,smooth} from './atelier.js'
import {periapsis} from './orbit.js?v=4'
import {thalassa,cathedral} from './worlds.js?v=4'
const builders=[periapsis,thalassa,cathedral,larvae,archive,umbra,fold,arbor]
export function cinema(renderer,original,post,sets){
 let current=-1,scene,u,play,angle=0,turn=0,zoom=1,roll=0
 const camera=new T.PerspectiveCamera(50,1,.035,210)
 function dispose(){
 if(!scene)return
 let set=new Set
 scene.traverse(o=>{if(o.isInstancedMesh)set.add(o);if(o.geometry&&!o.userData.shared)set.add(o.geometry);if(o.material&&!o.userData.original)set.add(o.material)})
 set.forEach(a=>a.dispose());scene=null;current=-1
 }
 function init(i){
 dispose();current=i;angle=turn=0;zoom=1
 u={t:{value:0},height:{value:900}}
 scene=new T.Scene;scene.environment=original.environment;scene.environmentIntensity=.78;scene.background=new T.Color(0x010209)
 let key=new T.DirectionalLight(0xffe7d1,2.2);key.position.set(-5,7,3);scene.add(key)
 let edge=new T.DirectionalLight(0xa6cfff,2.4);edge.position.set(5,2,-6);scene.add(edge)
 play=builders[i](scene,u,sets)
 }
 return {dispose,drag(dx,dy){angle-=dx*.005;turn=Math.max(-1.47,Math.min(1.47,turn+dy*.005))},zoom(f){zoom=Math.max(.07,Math.min(6,zoom*f))},reset(){angle=turn=0;zoom=1},
 draw(i,s,motion,quality,phase){
 if(i!==current)init(i)
 let c=renderer.domElement
 u.t.value=motion;u.height.value=c.height
 let [x,y,z,a,b,d,r]=play(s,motion,phase,c.width/c.height),aim=new V(a,b,d),eye=new V(x,y,z).sub(aim)
 eye.applyAxisAngle(new V(0,1,0),angle)
 let right=new V(0,1,0).cross(eye).normalize()
 eye.applyAxisAngle(right,-turn);eye.multiplyScalar(zoom)
 camera.position.copy(eye).add(aim);camera.aspect=c.width/c.height
 camera.fov=T.MathUtils.lerp(48+Math.max(0,1.4-camera.aspect)*32,39,i===7?smooth(s,54,61):0)
 camera.updateProjectionMatrix();camera.lookAt(aim);camera.rotateZ(r);camera.updateMatrixWorld()
 renderer.info.reset()
 if(quality>.7)post(scene,camera,eye.length(),.15)
 else renderer.render(scene,camera)
 }}
}

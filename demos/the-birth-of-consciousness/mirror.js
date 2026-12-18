// A second, outward-facing lens on the actual back wall of the volume.
// Only renders during the portrait, at one quarter linear resolution.
import {T,U,Batch,rand as R,tau} from './fiber.js'
export function mirror(renderer){
 let wall=new T.Scene(),b=new Batch(wall),target=new T.WebGLRenderTarget(384,384)
 let cam=new T.PerspectiveCamera(104,1,1,420)
 cam.position.set(0,-20,22);cam.lookAt(0,-20,230)
 U.reflection={value:target.texture}
 for(let i=0;i<97;i++){
 let x=R()*280-140,y=R()*130+6,z=210+R()*34
 for(let j=0;j<5;j++){
 let d=R()*8
 b.tube([[x-125,y+43,z],[x-58,y+d,z],[x,y*.7+d,z+12],[x+35,y+18+d,z],[x+85,y-22,z]],R()*1.4+.2,8,i%16,25,5)
 }}
 b.flush()
 let n=0
 return ()=>{if(U.iris.value>.015&&n++%2===0){let f=U.focus.value;U.focus.value=210;renderer.setRenderTarget(target);renderer.render(wall,cam);renderer.setRenderTarget(null);U.focus.value=f}}
}

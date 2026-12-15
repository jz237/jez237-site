import {genesis} from "./genesis.js?v=60"
import * as T from './vendor/three.module.js'
import {rand,group,tau} from './forge.js?v=60'
import {ease} from './machine.js?v=60'
// Each point is a luminous dust mote in a wound stellar density wave.
export function universe(scene,sets,shine,planets){
 let world=group(scene),focus=group(world,0,0,-15),clouds=[]
 let normal=()=>rand()+rand()+rand()+rand()-2
 function dust(parent,n,generate){
 let xyz=[],rgb=[],radius=[]
 for(let i=0;i<n;i++)generate((x,y,z,c,b,r)=>{xyz.push(x,y,z);let col=new T.Color(c);rgb.push(col.r*b,col.g*b,col.b*b);radius.push(r)},i)
 let g=new T.BufferGeometry
 for(let [k,a,d] of [['position',xyz,3],['energy',rgb,3],['radius',radius,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,d))
 let m=new T.ShaderMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false,uniforms:{alpha:{value:1},height:{value:720}},
 vertexShader:`attribute vec3 energy; attribute float radius; uniform float height; varying vec3 light;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
 float r=radius*height/max(.01,-p.z);gl_PointSize=clamp(r,1.35,110.);light=energy*min(1.,r/1.35)*smoothstep(.09,.65,-p.z);}`,
 fragmentShader:`uniform float alpha;varying vec3 light;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;gl_FragColor=vec4(light*alpha*(exp(-d*6.)*.42+exp(-d*42.)*.9),1.);}`})
 let obj=new T.Points(g,m);parent.add(obj);clouds.push(obj);return obj
 }
 function galaxy(parent,n,size){
 let o=group(parent)
 dust(o,n,(add,i)=>{
 let r=Math.pow(rand(),1.65),arm=i%3,a=arm*tau/3+Math.log(.12+r)*4.5+normal()*(.09+.32*r)+.09*Math.sin(r*51)
 let h=normal()*(.038+.105*Math.exp(-r*10)),fog=i%6===0
 let col=r<.128?0xffc382:rand()<.04?0xff4a49:arm===2?0xb1aeff:0x74c9ff
 add(Math.cos(a)*r*size,Math.sin(a)*r*size,h*size,col,fog?.012:rand()**5*1.7+.1,(fog?.094:.002+rand()**4*.012)*size)
 })
 return o
 }
 let main=galaxy(focus,52000,7)
 // Loose star-forming knots, divided by dark inter-arm lanes.
 let cluster,angle;dust(main,135*104,(add,i)=>{let j=Math.floor(i/104);if(i%104===0){
 cluster=.12+rand()*.81;angle=j%3*tau/3+Math.log(.12+cluster)*4.5+normal()*.12}
 let a=angle+normal()*.045,b=cluster*7+normal()*.125
 add(Math.cos(a)*b,Math.sin(a)*b,normal()*.104,j%5?0xa1cdff:0xff6f64,i%4?.28:.075,i%4?.028:.2)
 })
 main.rotation.x=-.48;main.rotation.y=.22
 for(let i=0;i<18;i++){let a=i*2.4,r=3+rand()*14
 let p=group(world,Math.cos(a)*r,Math.sin(a)*r,-6-rand()*22)
 let o=galaxy(p,4200,.6+rand()*2.1);o.rotation.set(rand()*1.7,rand()*2,rand()*6);shine(p,0xffbd8c,.95,0,0,0)}
 dust(world,24500,(add,i)=>{
 let j=i%17,a=j*2.399,v=rand(),r=v*14+.3,b=a+Math.sin(v*9+j)*.28
 let spread=.024+Math.sin(v*26+j)**4*.43
 add(Math.cos(b)*r+normal()*spread,Math.sin(b)*r+normal()*spread,-15+Math.sin(v*6+j)*10+normal()*spread,j%3?0x599aff:0xff905a,.16+rand()*.57,.007+rand()**6*.083)
 })
 dust(world,8200,(add)=>add(normal()*12,normal()*12,-2-rand()*27,rand()<.5?0xffeba8:0x9acbff,rand()*1.7,.004+rand()**7*.096))
 let inner=group(focus,0,0,.88),dark=new T.MeshBasicMaterial({color:0x060510}),edge=new T.MeshBasicMaterial({color:0x55321e})
 const born=genesis(focus,shine,planets),pairs=[]
 for(let s of sets){
 if(s.geometry.type==="RoundedBoxGeometry"&&s.count>500)continue
 let clone=new T.InstancedMesh(s.geometry,s.material.color?.r>.9?edge:dark,s.count)
 clone.instanceMatrix.copy(s.instanceMatrix);inner.add(clone);pairs.push([clone,clone.material,s.material])}
 
 let nova=shine(focus,0xffaf6b,4,0,0,.1),aura=shine(focus,0x6eadff,17,0,0,-1)
 let back=shine(focus,0xffedd5,1.8,0,0,.69)
 return (time,h,inspecting)=>{
 let k=ease((time-13.1)/2.4)
 world.visible=k>0
 let ignition=ease((time-31.8)/1.34)
 born(time,inspecting)
 for(let [m,d,lit] of pairs)m.material=time>32.4?lit:d
 k*=1-.94*ignition
 for(let o of clouds){o.material.uniforms.alpha.value=k;o.material.uniforms.height.value=h}
 main.rotation.z=time*.046;inner.rotation.set(.27,.56,time*.118-.092*Math.max(0,time-32))
 inner.visible=time>21.9;inner.scale.setScalar(.027*ease((time-21.9)/4.4))
 nova.material.opacity=k*.82;aura.material.opacity=k*.29;back.material.opacity=k
 }
}

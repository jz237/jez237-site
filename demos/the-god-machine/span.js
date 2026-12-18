// Eroded double bridges. Closed sections are swept across the flight path;
// intermediate cuts follow the same mineral stratigraphy as the hillside.
import {T,V,pi,tau,sin,cos,smooth,instances,group,material,ring,glow,obj,rng} from './atelier.js?v=70'
import {track} from './geology.js?v=70'
import {memory} from './witnesses.js?v=70'
export function bridges(scene,rock,sample){
 const random=rng(89103)
 let geometry=new T.BufferGeometry,vertices=[],indices=[]
 function span(z,width,rise,slant,seed){
  const N=112,M=44,h=sample(track(z),z)
  let start=vertices.length/3
  for(let i=0;i<=N;i++){
   let a=i*pi/N,lift=sin(a),sx=cos(a)
   let taper=1.67-.96*lift+.17*sin(a*8.2)+.08*cos(19*a)
   for(let j=0;j<M;j++){
    let t=tau*j/M
    let ledge=cos(18*lift+2.3*cos(t)+seed)+.61*cos(31*lift+2*sin(t))
    let angle=1-.105*Math.abs(cos(t*4.+.37))
    let d=taper*angle*(1+.14*cos(seed+4*t+2*a)+.12*sin(5*t+4*a)+ledge*.13+.113*(random()-.5))
    let x=track(z)+sx*(width+cos(t)*d)+.41*sin(a*3.31)
    let y=h-1.7+lift*(rise+1.7+d*cos(t))+.18*cos(7*a)
    let w=z+sin(t)*d*1.32+sx*slant+.25*cos(9*a+seed)
    vertices.push(x,y,w)
    if(i<N){
     let k=start+i*M+j,l=start+i*M+(j+1)%M
     indices.push(k,l,k+M,l,l+M,k+M)
    }
   }
  }
 }
 span(8.8,4.65,4.38,-1.46,2)
 span(-.81,4.4,4.91,.68,6)
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setIndex(indices);geometry.computeVertexNormals()
 obj(scene,geometry,rock)
}
export function relic(site){
 const shell=group(site),coin=material(0xce9959,.88,.38),mott=material(0x266066,.74,.39),basalt=material(0x1e242d,.69,.43),vein=glow(0x0b3344)
 shell.rotation.set(-pi/2-.21,.085,.13)
 // A torn segment of a buried drive: eroded tooth blocks, rivets, two
 // step-wound races and one live clutch just beneath the sealing crystal.
 for(let i=0;i<6;i++)ring(shell,5.28+.28*i,i%2?.074:.146,i%3?mott:coin)
 const R=rng(5077),parts=[]
 for(let i=0;i<132;i++){
  if(R()<.116)continue
  let a=i*tau/132
  parts.push([a,6.9+R()*.13,(R()-.5)*.21,i%11===0])
 }
 for(let j=0;j<4;j++)instances(shell,j===3?new T.CylinderGeometry(.04,.05,.1,9).rotateX(pi/2):new T.BoxGeometry(),[basalt,mott,coin,vein][j],parts.length,(o,i)=>{
  let [a,r,h,big]=parts[i];o.position.set(cos(a)*r,sin(a)*r,h+[0,.52,.59,.66][j]);o.rotation.z=a
  if(j<3)o.scale.set([big?3.2:1.14,1,.76][j],.272-.065*j,[1,.122,.045][j])
 })
 let shaft=group(shell)
 for(let i=0;i<6;i++)ring(shaft,2.22+.36*i,i%2?.093:.189,i%2?coin:basalt)
 instances(shaft,new T.BoxGeometry(),coin,72,(o,i)=>{
  let a=i*tau/72;o.position.set(cos(a)*3.44,sin(a)*3.44,.08);o.rotation.z=a
  o.scale.set(i%6?1.56:3.23,i%6?.115:.17,.2)
 })
 instances(shaft,new T.BoxGeometry(),vein,144,(o,i)=>{
  let a=i*tau/144;o.position.set(cos(a)*3.52,sin(a)*3.52,.21);o.rotation.z=a
  o.scale.set(i%12?.18:.54,.019,.03)
 })
 return t=>{
  shell.position.y=-.54+smooth(t,25,32)*.69
  shaft.rotation.z=smooth(t,25,37)*1.44
  shaft.position.z=smooth(t,26,40)*.85
  vein.color.copy(memory.tone).multiplyScalar(.1+smooth(t,20,32)*(1+.67*sin(4*t)))
 }
}

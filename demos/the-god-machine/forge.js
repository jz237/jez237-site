import {temper,wheelFinish} from './temper.js?v=70'
import {RoundedBoxGeometry} from "./vendor/RoundedBoxGeometry.js"
import * as T from './vendor/three.module.js'
export const PI=Math.PI, tau=PI*2
let seed=768
export function rand(){seed=seed*16807%2147483647;return seed/2147483647}
export function group(p,x=0,y=0,z=0){let o=new T.Group;p.add(o);o.position.set(x,y,z);return o}
export function polar(p,a,r=0,z=0){let o=group(p,r*Math.cos(a),r*Math.sin(a),z);o.rotation.z=a;return o}
function paint(w,h,fn){
 let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h)
 let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
}
export function studio(renderer,scene){
 let t=paint(1024,512,(c,w,h)=>{
 c.fillStyle='#10121d';c.fillRect(0,0,w,h)
 for(let [x,y,a,b,col] of [[380,55,230,100,'#ffebc4'],[460,176,120,6,'white'],[695,140,70,200,'#ffefd5'],[16,80,215,140,'#b5deff'],[50,250,165,15,'white'],[820,335,180,45,'#e69e67'],[225,360,170,32,'#546484'],[300,85,12,280,'white']]){c.fillStyle=col;c.fillRect(x,y,a,b)}
 });t.colorSpace=T.SRGBColorSpace;t.mapping=T.EquirectangularReflectionMapping
 let pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(t).texture;pm.dispose();t.dispose();scene.environmentIntensity=.43
}
const scratch=paint(1024,1024,(c,w,h)=>{
 c.fillStyle='#e2dfdc';c.fillRect(0,0,w,h)
 let value=1234,rng=()=>((value=Math.imul(value,16807)>>>0)/4294967296)
 for(let i=0;i<150;i++){
 let x=rng()*w,y=rng()*h,r=3+rng()**3*46,g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'rgba(26,19,14,.32)');g.addColorStop(1,'rgba(21,10,8,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
 }
 for(let i=0;i<220;i++){let x=rng()*w,y=rng()*h;c.beginPath();c.moveTo(x,y);c.lineTo(x+48*(rng()-.5),y+40*(rng()-.5));c.strokeStyle='rgba(18,11,8,.28)';c.stroke()}
 for(let i=0;i<2350;i++){c.strokeStyle='rgba(29,20,17,'+rand()*.23+')';c.beginPath();c.arc(512,512,rand()*730,rand()*6,rand()*6);c.stroke()}
 for(let i=0;i<60000;i++){c.fillStyle='rgba(0,0,0,'+rand()*.44+')';c.fillRect(rand()*w,rand()*h,1+rand()*3,1)}
})
function metal(color,m=.91,r=.27){return temper(new T.MeshPhysicalMaterial({color,metalness:m,roughness:r,map:scratch,bumpMap:scratch,bumpScale:.00029,roughnessMap:scratch,anisotropy:.41,anisotropyRotation:Math.PI*.5,clearcoat:.104,clearcoatRoughness:.31,clearcoatMap:scratch}))}
export const gold=metal(0xffc471),brass=metal(0xd28b46,.86,.34),bronze=metal(0x824329),steel=metal(0x84939e),ink=metal(0x192333,.72,.31),black=metal(0x080910,.56),glass=new T.MeshPhysicalMaterial({color:0x7fadc0,metalness:.47,roughness:.13,clearcoat:1,transparent:true,opacity:.49,depthWrite:false}), ember=new T.MeshBasicMaterial({color:0xffae52})
function dialTexture(){
 let t=paint(4096,256,(c,w,h)=>{
 c.fillStyle='#141923';c.fillRect(0,0,w,h)
 c.strokeStyle='#f7c67c';c.lineWidth=3
 for(let y of [5,15,86,239,250])c.fillRect(0,y,w,1),c.beginPath(),c.moveTo(0,y),c.lineTo(w,y),c.stroke()
 for(let i=0;i<160;i++){c.fillStyle='#ce995e';c.fillRect(i*w/160,21,i%5?3:7,i%5?28:57)}
 for(let i=0;i<64;i++){
 c.save();c.translate(32+i*64,163);c.strokeStyle=i%8?'#fad895':'#fff5b7';c.lineWidth=4;c.beginPath()
 c.moveTo(0,-45);c.lineTo(0,45)
 for(let j=0;j<5;j++){let y=j*18-34;c.moveTo(0,y);c.lineTo((i>>j&1)?18:-18,y+(i%3-1)*13)}
 c.stroke();c.beginPath();c.arc(0,(i%3-1)*32,11,0,tau);c.stroke();c.restore()}
 });t.colorSpace=T.SRGBColorSpace;return t
}
let script=dialTexture()
export const dial=new T.MeshStandardMaterial({map:script,bumpMap:script,bumpScale:.001,metalness:.58,roughness:.37})
let cache=new Map
function geo(key,build){if(!cache.has(key))cache.set(key,build());return cache.get(key)}
export function mesh(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o}
const box=new RoundedBoxGeometry(1,1,1,1,.045)
export function bar(p,m,x,y,z,w,h,d){let o=mesh(p,box,m,x,y,z);o.scale.set(w,h,d);return o}
export function ball(p,m,x,y,z,r){let o=mesh(p,geo('ball',()=>new T.SphereGeometry(1,24,16)),m,x,y,z);o.scale.setScalar(r);return o}
export function rim(p,r,t,z,m,arc=tau){
 return mesh(p,geo('r'+[r,t,arc],()=>new T.TorusGeometry(r,t,10,Math.max(12,Math.ceil(arc*(r>1?36:12))),arc)),m,0,0,z)
}
export function band(p,r,w,d,z,m,arc=tau){
 let g=geo('b'+[r,w,d,arc],()=>{
 let n=Math.max(12,Math.ceil(arc*(r>1?36:10))),b=Math.min(w*.19,d*.24,.024),s=r-w/2,l=r+w/2
 let pts=[[s,-d/2+b],[s+b,-d/2],[l-b,-d/2],[l,-d/2+b],[l,d/2-b],[l-b,d/2],[s+b,d/2],[s,d/2-b],[s,-d/2+b]]
 let pos=[],uv=[],ix=[]
 for(let j=0;j<8;j++)for(let i=0;i<=n;i++){
 let a=i/n*arc,k=pos.length/3
 for(let q of [j,j+1]){let [x,y]=pts[q];pos.push(x*Math.cos(a),x*Math.sin(a),y);uv.push(i/n*Math.max(1,Math.round(r*arc/w/16)),(l-x)/w)}
 if(i<n)ix.push(k,k+2,k+1,k+1,k+2,k+3)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g
 });return mesh(p,g,m,0,0,z)
}
export function bolt(p,x,y,z,r=.06,m=gold){
 let o=mesh(p,geo('screw',()=>new T.CylinderGeometry(.87,1,.6,10).rotateX(PI/2)),m,x,y,z);o.scale.setScalar(r)
 bar(p,black,x,y,z+.306*r,r*1.24,r*.16,.002).rotation.z=rand()*PI
}
export function wheel(p,n,m,mod=.05,internal=false,missing=-1){
 let r=n*mod/2
 let g=geo('w'+[n,mod,internal,missing],()=>{
 let a=new T.Shape(),b=new T.Path(),tooth=internal?b:a
 for(let i=0;i<n;i++)for(let [v,f] of [[-.5,-1.12],[-.34,-1.12],[-.14,.97],[.14,.97],[.34,-1.12]]){
 let t=tau*(i+v)/n,k=r+(i===missing?-1.12:f)*mod*(internal?-1:1)
 tooth[(i||v!==-.5)?'lineTo':'moveTo'](Math.cos(t)*k,Math.sin(t)*k)}
 ;(internal?a:b).absarc(0,0,r+(internal?1:-1)*mod*2.4,0,tau,!internal);a.holes.push(b)
 return new T.ExtrudeGeometry(a,{depth:.099,bevelThickness:.006,bevelSize:.004,bevelSegments:1,curveSegments:32}).translate(0,0,-.05)
 })
 mesh(p,g,wheelFinish(m,r,internal))
 if(internal)return
 rim(p,r-mod*1.8,.009,.053,gold)
 band(p,r*.218,r*.32,.16,0,bronze)
 for(let j=0;j<6;j++){
 let a=polar(p,j*PI/3)
 bar(a,m,r*.5,0,0,r*.71,r*.14,.077)
 bar(a,black,r*.48,0,.039,r*.33,.016,.003)
 if(n>=20)bolt(a,r-.084,0,.059,.021)
 }
 bolt(p,0,0,.097,r*.18,steel)
 if(n>=20)band(p,r-.09,.056,.012,.058,dial)
}
export function batch(root){
 let bins=new Map,items=[]
 root.updateMatrixWorld(true)
 root.traverse(o=>{if(o.isMesh){let key=o.geometry.id+'/'+o.material.id
 if(!bins.has(key))bins.set(key,[]);bins.get(key).push(o);items.push(o)}})
 for(let o of items){o.updateMatrix();o.parent.children.splice(o.parent.children.indexOf(o),1)}
 let sets=[]
 for(let a of bins.values()){
 let inst=new T.InstancedMesh(a[0].geometry,a[0].material,a.length);inst.castShadow=!inst.material.transparent;inst.receiveShadow=true;inst.frustumCulled=false;root.add(inst);inst.userData.parts=a;sets.push(inst)
 }
 let tmp=new T.Matrix4
 function sync(){
 root.updateMatrixWorld(true)
 for(let s of sets){
 s.userData.parts.forEach((o,i)=>s.setMatrixAt(i,tmp.multiplyMatrices(o.parent.matrixWorld,o.matrix)))
 s.instanceMatrix.needsUpdate=true
 }}
 sync();return {sets,sync}
}

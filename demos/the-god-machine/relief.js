import {T,cos,sin,smooth} from './atelier.js?v=70'
import {geology,solar,seam,landmark} from './ore.js?v=70'
let mountain
export function cast(){
 try{
 const task=new Worker(new URL('./oxidation.js?v=70',import.meta.url),{type:'module'})
 task.onmessage=e=>{mountain=e.data;task.terminate()};task.onerror=()=>task.terminate()
 }catch{}
}
export function landMesh(){
 let {pos,norm,index,ink,shade}=mountain??geology(234,340)
 const geo=new T.BufferGeometry
 geo.setAttribute('exposure',new T.BufferAttribute(shade??solar(pos,index),1))
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 geo.setAttribute('seams',new T.BufferAttribute(ink,3));geo.setIndex(new T.BufferAttribute(index,1))
 if(norm)geo.setAttribute('normal',new T.BufferAttribute(norm,3));else geo.computeVertexNormals()
 return geo
}
function altitude(t,dx,r){
 let y=0
 for(let j=-6;j<=6;j++){
  const p=landmark(t+j*.006,dx)
  y+=Math.hypot(...p)*(7-Math.abs(j))
 }
 y=y/49+r
 const x=(seam(t)+dx)/6.1,h=Math.sqrt(1-x*x)
 return [y*x,y*h*cos(t),y*h*sin(t)]
}
// A closed-form coordinate at every distance. No fade or geometry swap when
// leaving the canyon: continue lifting until adjacent teeth come into view.
const path=[
 [0,-5,2.7,32,0,0,0,.047,47,31,.16],
 [5,-2,4,21.1,.67,.22,0,-.1,45,17,.17],
 [9,1.88,4.1,13,.5,2.93,3.6,-.21,47,8.34,.21],
 [12.5,.05,3.89,8.37,.34,4.14,4.13,.04,53,3.28,.16]]
for(let s=14;s<=46;s+=.5){
 let n=(s-14)/32
 let theta=1.049-1.07*n+.05*sin(2*Math.PI*n)
 let pass=smooth(s,14,20)*(1-smooth(s,42,46))
 let clearance=.364+.175*(.5+.5*sin(3*n*Math.PI))+.965*(1-pass)
 let eye=altitude(theta,.136*sin(n*9.3)*pass,clearance)
 let aim=altitude(theta-.168-.059*(1-pass),.095*sin(n*6.),.274+clearance*.25)
 let k=smooth(s,30.5,34)*(1-smooth(s,36,39))
 let landmarkTarget=landmark(.139,.421,.392)
 for(let i=0;i<3;i++)aim[i]=aim[i]*(1-k*.73)+landmarkTarget[i]*k*.73
 path.push([s,...eye,...aim,.042*sin(s*.61)+.103*cos(n*13.7),58-9*k,1.64-.62*k,.14+.27*k])
}
path.push(
 [48,.69,8.9,-.29,.1,6.04,-1.71,.11,51,3.55,.25],
 [52,-1.56,12,1.33,.05,5.56,-1.45,.27,43,7,.24],
 [56,-3.1,17.71,5.55,0,3.1,-.7,.21,45,14,.19],
 [60,1.77,23.1,16,0,.01,0,.026,46,25,.28],
 [64,8.9,38,29,0,-3.7,0,-.32,47,49,.28],
 [68,-5.5,88,66,0,-20,0,-.16,49,128,.24],
 [72,-91,172,201,0,-77,0,.18,49,315,.19],
 [76,-175,215,511,0,-198,0,.38,50,660,.11],
 [80,43,87,915,0,-312,0,.23,52,961,.14],
 [84.8,12,-228,1318,0,-416,0,.041,46,1270,.16])
// Nonuniform Hermite tangents. The first valley observations are half a
// second apart, the approach keys several seconds apart. Weighting slopes
// by real time removes a kick at the junction and protects local extrema.
const tangent=path.map((p,i)=>p.map((z,j)=>{
 if(i===0||i===path.length-1)return 0
 const left=path[i-1],right=path[i+1]
 const d=p[0]-left[0],e=right[0]-p[0]
 const v=(z-left[j])/d,w=(right[j]-z)/e
 if(v*w<=0)return 0
 const a=2*e+d,b=2*d+e
 return (a+b)/(a/v+b/w)
}))
export function pilot(s){
 let i=1
 while(i<path.length-1&&s>path[i][0])i++
 const a=path[i-1],b=path[i],len=b[0]-a[0],k=Math.min(1,Math.max(0,(s-a[0])/len)),m=1-k
 return a.slice(1).map((v,j)=>{
  j++
  return v*m*m*(1+2*k)+b[j]*k*k*(1+2*m)+len*k*m*(m*tangent[i-1][j]-k*tangent[i][j])
 })
}

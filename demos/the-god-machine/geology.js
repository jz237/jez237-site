// Basin height and solar horizon are baked together. The sweep also sees stones.
import {rng,sin,cos,smooth} from './atelier.js?v=60'
const abs=Math.abs,exp=Math.exp
export const N=641,B=100,step=B/(N-1)
export function track(z){return 2.9*sin(z*.17)+1.7*cos(z*.34)}
export function basin(){
 const size=N*N,R=rng(3117),grid=Float32Array.from({length:65536},R)
 function f(x,z){
 let i=Math.floor(x),j=Math.floor(z),u=smooth(x-i),v=smooth(z-j)
 let a=i&255,b=(i+1)&255,c=(j&255)*256,d=((j+1)&255)*256
 return (grid[a+c]*(1-u)+grid[b+c]*u)*(1-v)+(grid[a+d]*(1-u)+grid[b+d]*u)*v-.5
 }
 const heights=new Float32Array(size)
 for(let j=0,k=0;j<N;j++)for(let i=0;i<N;i++,k++){
 let x=i*step-50,z=j*step-62,dist=Math.hypot(x,z+23),s=x+.78*sin(z*.43)+2.1*f(x*.24,z*.24)
 let rise=smooth(abs(s-track(z)),1,8),v=f(s*.073,z*.067),w=f(s*.25,z*.28)
 let ridge=1-abs(f(s*.104+v,z*.12)*2)
 let h=(v*3.5+ridge*ridge*4.6+w*1.24)*(.19+rise)+.73*f(s*.56,z*.69)+.35*f(s*1.56,z*1.28)+.153*f(s*3.2,z*2.7)
 let rampart=exp(-(((dist-11)*.55)**2))
 h=h*smooth(dist,6,15)+2.5*rampart*(1.4+v*1.4)-.0019*dist*dist
 // A hard basalt dyke along the channel, cut back at the exit.
 let channel=abs(x-track(z))
 let crag=smooth(z,-6,1)*smooth(z,20,10)*smooth(channel,1.55,4.8)*smooth(channel,14,5)
 h+=crag*(3.42+4.1*v+2.2*w+.62*f(x*1.1,z*.66))-.52*smooth(z,-6,-1)*smooth(z,18,12)*(1-smooth(channel,1.1,2.4))
 heights[k]=h
 }
 for(let q=0;q<740;q++){
 let cx=R()*N,cz=R()*N,r=2+27*R()**4
 if(Math.hypot(cx*step-50,cz*step-39)<10)continue
 for(let j=Math.max(0,Math.floor(cz-r*1.36));j<N&&j<cz+r*1.36;j++)for(let i=Math.max(0,Math.floor(cx-r*1.36));i<N&&i<cx+r*1.36;i++){
 let d=Math.hypot(i-cx,j-cz)/r;heights[j*N+i]+=r*step*(.105*exp(-(((d-.91)*6)**2))-.31*smooth(d,.97,.36))
 }}
 const horizon=heights.slice(),debris=[]
 for(let i=0;i<14300;i++){
 let z=R()*81-53,x=(R()-.5)*(i<8000?18:83)+(i<8000?track(z):0),r=.038+R()**6*(i<8000?.49:1.4)
 if(Math.hypot(x,z+23)<6.5||abs(x-track(z))<1.1+r*2)continue
 let ix=Math.round((x+50)/step),iz=Math.round((z+62)/step),k=iz*N+ix
 let height=heights[k]
 debris.push([x,height-.13*r,z,r])
 for(let j=-Math.floor(r/step);j<=r/step;j++)for(let a=-Math.floor(r/step);a<=r/step;a++){
 let u=k+j*N+a
 horizon[u]=Math.max(horizon[u],height+.65*Math.sqrt(Math.max(0,r*r-step*step*(a*a+j*j))))
 }}
 const atlas=new Uint8Array(size*2)
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
 let k=j*N+i,h=heights[k],p=i&&j?horizon[k-1-N]*.37+horizon[k-1]*.63-step*.29:-50
 horizon[k]=Math.max(horizon[k],p)
 atlas[2*k]=Math.min(255,Math.max(0,127+26*(p-h)))
 let sum=0
 if(i>12&&j>12&&i<N-12&&j<N-12)for(let s of [1,4,11])for(let a of [-s,s,-N*s,N*s])sum+=Math.min(1,Math.max(0,(heights[k+a]-h)/s/step))
 atlas[2*k+1]=255*(1-sum/13)
 }
 return {heights,atlas,debris}
}

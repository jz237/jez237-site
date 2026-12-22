import {fromEvent,makeFall,DEG,angle,toDir,velocityIn,plus,landmarks,photon} from '../src/kerr.js'
import {exterior,guidedFilm,filmTau} from '../src/film.js'
import {crossing} from '../src/course.js'
const table=[]
const fps=60,limit=1/fps
let prev
for(let i=0;i<=720*fps;i++){
 const t=i/fps
 const {yaw,pitch,roll,fov}=guidedFilm(t,crossing),d=toDir(yaw,pitch)
 const F=t<360?exterior(t):null
 const b=F?velocityIn(fromEvent(F),F.u):null
 if(prev){
   const dt=F?F.t-prev.F.t:0
   const length=F?plus(F.x,prev.F.x,-1):null
   const X=F?[...length,dt]:null
   const proper=F?Math.sqrt(Math.max(0,-F.m.inner(X,X))):0
   const alpha=b?Math.hypot(...plus(b,prev.b,-1))*fps:0
   if(t!==660)table.push({t,alpha,speed:Math.hypot(...b??[0]),clock:proper*366.30*fps,omega:angle(d,prev.d)*fps/DEG,swivel:angle(d,prev.d)*fps/DEG/fov,zoom:Math.abs(fov-prev.fov)*fps/fov})
   if(F&&(!proper||dt<0))console.log('spacelike',t,dt)
 }
 prev={t,F,b,d,fov}
}
for(const k of ['alpha','speed','omega','swivel','zoom','clock']){
 let work=table.toSorted((a,b)=>b[k]-a[k]),values=[]
 while(values.length<6&&work.length){
   const i=work[0]
   values.push(i.t.toFixed(2)+' = '+i[k].toFixed(3))
   work=work.filter(x=>Math.abs(x.t-i.t)>1)
 }
 console.log(k,values.join(', '))
}

import {criticalL,sampleStar,giantRadius,tidalRadius} from '../src/tidal.js'
import {radius,metric,dot,landmarks} from '../src/kerr.js'
import {stepper,tangent,norm2} from '../src/hamilton.js'
const flow=stepper(.8)
const E=Number(process.argv[2]||.971),margin=Number(process.argv[3]||.015),tilt=Number(process.argv[4]||0)
const tmax=Number(process.argv[5]||900)
const star=sampleStar(E,margin,tilt)
console.log({E,margin,tilt,unstable:star.unstable,R:giantRadius,Rt:tidalRadius,L:star.L})
for(let i=-5;i<=5;i++){
 let p=star.parcel(i/5),last=radius(p,.8),down=true,ph=0,az=0,events=[]
 const en=-p[6],l=p[0]*p[4]-p[1]*p[3],m=l-criticalL(en).L
 let error=0
 for(let t=0;t<tmax;t+=.25){
   const psi=Math.atan2(p[1],p[0])
   ph+=Math.atan2(Math.sin(psi-az),Math.cos(psi-az))
   az=psi
   p=flow(p,.25,.006,true).Y
   const r=radius(p,.8)
   error=Math.max(error,Math.abs(1+norm2(p,.8)))
   if(down!==(r<last)||r<=1.6||t>=tmax-.25){
     events.push(t+'/'+last.toFixed(3)+'/'+(ph/Math.PI/2).toFixed(3))
     down=!down
   }
   if(r<1.6)break
   last=r
 }
 console.log((i/5).toFixed(1),en.toFixed(6),m.toFixed(6),...events,error.toExponential(1))
}

import {frame,DEG,toDir} from '../src/kerr.js'
import {fixed} from '../src/station.js'
import {skyAt} from '../src/sight.js'
const r=+process.argv[2]||52,psi=+process.argv[3]||-9.2
const F=fixed(frame(r,90*DEG,psi*DEG))
const sample=(yaw,pitch)=>skyAt(F,toDir(yaw*DEG,pitch*DEG),.008).n
for(const sign of [-1,1]){
  let l=11,h=28
  for(let i=0;i<34;i++){
    const m=(l+h)*.5,s=sample(m*sign,.001)
    if(s[2]<0)l=m;else h=m
  }
  const N=sample(l*sign,.000001)
  console.log('Cusp',sign*l,Math.atan2(N[1],N[0])/DEG,N)
}

import {test} from 'node:test'
import assert from 'node:assert/strict'
import {tooth} from '../source/balance.js'

const {PI,sin,cos}=Math
// Only the flanks inside the other wheel's tip circle can make contact.
// Work in a local frame with the line of centres along the X axis.
function edge(n,phase,sign,x,span){
  const profile=tooth(n),step=2*PI/n,path=[]
  for(let k=-n;k<=n;k++){
    const angle=k*step+phase/n
    if(Math.abs(angle)>PI/2)continue
    for(const [a,r] of profile){
      const point=[x+sign*r*cos(a+angle),sign*r*sin(a+angle)]
      if(sign*(point[0]-x)>=span-.31)path.push(point)
    }
  }
  return path
}
function closest(p,q){
  let low=Infinity
  for(let i=1;i<p.length;i++){
    const [x,y]=p[i-1],a=p[i][0]-x,b=p[i][1]-y
    const len=a*a+b*b
    for(let j=1;j<q.length;j++){
      const [u,v]=q[j-1]
      const dx=u-x,dy=v-y
      const l=Math.max(0,Math.min(1,(a*dx+b*dy)/len))
      low=Math.min(low,(dx-a*l)**2+(dy-b*l)**2)
      const c=q[j][0]-u,d=q[j][1]-v,den=a*d-b*c
      if(Math.abs(den)<1.e-12)continue
      const t=(dx*d-dy*c)/den,s=(dx*b-dy*a)/den
      if(t>=0&&t<=1&&s>=0&&s<=1)return 0
    }
  }
  return low
}
for(const [n,m,span] of [[46,22,10.54],[11,30,Math.hypot(3.32,5.42)]]){
  test('Check running clearance across a whole pitch of the '+n+' and '+m+' tooth wheels',()=>{
    for(let j=0;j<120;j++){
      const angle=j/120*2*PI
      const a=edge(n,angle,1,0,span-m*.155-.274)
      const b=edge(m,PI-angle,-1,span,span-n*.155-.274)
      const gap=Math.sqrt(Math.min(closest(a,b),closest(b,a)))
      assert.ok(gap>.023&&gap<.031,'Gap at phase '+j+' was '+gap+' mm')
    }
  })
}

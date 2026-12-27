import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {ribbon,sew} from '../source/cloth.js'
import {makeFlag} from '../source/landmarks.js'
import {dataGeo} from '../source/forms.js'

function ref(g){
  const other=g.clone()
  other.computeVertexNormals()
  assert.deepEqual(g.attributes.normal.array,other.attributes.normal.array)
}
for(let low of [true,false]){
  test((low?'Polygon':'Modern')+' scarf holds its continuous travelling wave and folded edge normals',()=>{
    const N=low?6:44,W=low?4:13,idx=[]
    for(let i=0;i<N;i++)for(let j=0;j<W-1;j++){
      let a=i*W+j
      idx.push(a,a+1,a+W,a+1,a+W+1,a+W)
    }
    for(let k=0;k<2;k++){
      const g=dataGeo(new Float32Array((N+1)*W*3),null,null,null,idx)
      const pose=ribbon(g,N,W,k,low)
      sew(g)
      ref(g)
      for(const [t,moving,fall] of [[0,0,.46],[2.7851,.65,.37],[401.4,1,-.6],[9689.617,.004,.79]]){
        pose(t,moving,fall)
        ref(g)
        const pos=g.attributes.position
        let worst=0
        for(let i=0;i<=N;i++){
          const a=i/N
          const wave=.16*Math.sin(a*6.6-t*6+k*.27)+.048*Math.sin(10*a-t*10.8)+.1*Math.sin(t*2.9)
          for(let j=0;j<W;j++){
            const u=j/(W-1),p=i*W+j
            const off=(low?[-.06,-.045,.084,.1][j]:u*.176-.081)*(k?.76:1)
            const flex=low?0:.024*Math.sin(a*6-u*4.8+t*2.3)+.006*Math.cos(a*8+u*15)+.018*a*Math.cos(u*3+t)
            const drift=low?0:.12*a*Math.cos(t*2.1+k)*Math.pow(1-moving,2)
            const fringe=low?0:.05*Math.sin(Math.PI*u)*a**6
            const x=-a*(.76+.64*moving)*(k?.73:1)+off*.4*a+fringe,y=-fall*a*a+wave*a+off-.11*k*a+flex*.21
            const z=.07+.12*a*Math.sin(a*6+t*3.8)-a*.27*k+.06*off+flex+drift
            worst=Math.max(worst,Math.abs(pos.getX(p)-x),Math.abs(pos.getY(p)-y),Math.abs(pos.getZ(p)-z))
          }
        }
        assert.ok(worst<.00000007,String(worst))
      }
    }
  })
}
test('Skip hidden pennants and rejoin the correct wave as soon as the crossing is visible',()=>{
  const w={low:false,m:{cloth:new T.MeshBasicMaterial()},dynamic:[]}
  const a=new T.Group(),b=new T.Group()
  for(let p of [a,b])makeFlag(w,p,1,2,3,1.46,.72,127)
  const g=a.children[0].geometry,g2=b.children[0].geometry
  a.visible=false
  for(let time=1;time<15;time++)for(let f of w.dynamic)f({time})
  assert.equal(g.attributes.position.version,1)
  assert.equal(g2.attributes.position.version,14)
  a.visible=true
  for(let f of w.dynamic)f({time:14.01,ambient:15.37})
  assert.deepEqual(g.attributes.position.array,g2.attributes.position.array)
  assert.deepEqual(g.attributes.normal.array,g2.attributes.normal.array)
  ref(g)
})

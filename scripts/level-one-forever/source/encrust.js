import * as T from 'three'
import {dataGeo,V,up,tint} from './forms.js'
const {sin,cos,PI}=Math
// A barnacle is a ribbed wall that curls back down into a dark recessed cup.
function shell(n){
  const pos=[],col=[],uv=[],idx=[]
  const rings=[[1,-.57,.21],[.94,.07,.62],[.55,.69,.85],[.43,.74,.98],[.36,.67,.59],[.39,.17,.14],[0,.07,.05]]
  for(let [i,[r,y,c]] of rings.entries()){
    for(let j=0;j<n;j++){
      const a=j/n*PI*2
      const flute=1+.076*cos(a*7)+.044*cos(a*6+.83)
      const s=r*flute*(1+.064*cos(a*3-i*.13))
      const light=c*(.836+.13*sin(a*7)+.063*cos(a*3.))
      pos.push(s*cos(a)+.11*y,y+.058*sin(a*4.)+.091*cos(a*3.5),s*sin(a))
      uv.push(j/n,i/5);col.push(light,light,light)
      const p=i*n+j,q=i*n+(j+1)%n
      if(i<rings.length-1)idx.push(p,p+n,q,q,p+n,q+n)
    }
  }
  return dataGeo(pos,null,uv,col,idx)
}
export function colonies(b,skin,rand,side,coarse){
  const cap=shell(coarse?9:16)
  const at=(x,a)=>V(...skin(x,a*side))
  const normal=(x,a)=>{
    const tangent=at(x+.03,a).sub(at(x-.03,a))
    const girth=at(x,a+.012).sub(at(x,a-.012))
    return girth.cross(tangent).normalize().multiplyScalar(side)
  }
  const axis=(x,a)=>new T.Quaternion().setFromUnitVectors(up,normal(x,a))
  for(let row=0;row<3;row++){
    for(let i=0;i<=9;i++){
      const x=9.46+row*.131+i*.63+.15*rand()
      const a=.114+.449*row+.049*sin(x*2+row)+rand()*.059
      const rad=.078+.056*rand()**2
      const p=at(x,a).addScaledVector(normal(x,a),-.039)
      b.add('orb_9_5','solid',tint('#344953',.75+.59*rand()),...p.toArray(),rad*2.14,rad*1.68,rad*2.38,axis(x,a))
      if(rand()>.37)continue
      const count=coarse?3:5
      for(let j=0;j<count;j++){
        const xx=x+(.054+rand()*.138)*sin(j*2.37)
        const aa=a+.053*cos(j*2.37)
        const point=at(xx,aa)
        const r=(j?.035:.058)+.027*rand()
        b.add(cap,'solid',tint(j%2?'#a89f8f':'#d9d6bb',.74+rand()*.86),...point.toArray(),r,r*(.65+rand()*.63),r,axis(xx,aa))
      }
    }
  }
}

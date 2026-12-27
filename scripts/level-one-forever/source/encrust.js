import * as T from 'three'
import {dataGeo,V,up,tint,mesh} from './forms.js'
const {sin,cos,PI}=Math
const tau=2*PI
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

// Work in the skin's tangent frame. The same longitude and latitude
// go back into the shader at the base of each sensory tubercle.
export function axes(skin,x,a){
  const at=(x,a)=>V(...skin(x,a))
  const X=at(x+.005,a).sub(at(x-.005,a))
  const Y=at(x,a-.002).sub(at(x,a+.002))
  const dx=.01/X.length(),da=.004/Y.length()
  const Z=X.clone().cross(Y).normalize()
  X.copy(Y).cross(Z).normalize();Y.normalize()
  return {P:at(x,a),X,Y,Z,dx,da}
}
function rostrum(b,skin,samples,coarse){
  const pos=[],uv=[],col=[],idx=[],blend=[],n=coarse?10:30
  const rings=coarse?[[1.18,-.1,1],[.75,.065,.94],[.31,.39,.95],[0,.4,.54]]:
    [[1.17,-.097,1],[.96,.006,1],[.822,.019,1],[.681,.072,.978],[.521,.188,.923],[.375,.352,.873],
     [.242,.415,.94],[.106,.424,1.15],[.082,.398,.83],[.054,.34,.21],[.028,.308,.084],[0,.305,.07]]
  for(const {x,a,rad,phase,high} of samples){
    const {P,X,Y,Z,dx,da}=axes(skin,x,a)
    const ar=rad*.87
    for(const [j,[r,h,light]] of rings.entries()){
      const base=pos.length/3
      for(let i=0;i<n;i++){
        const u=tau*i/n
        const v=r*(1+.063*sin(3*u+phase)+.061*cos(2*u)+.019*sin(7*u+phase))
        const k=h*high
        const lon=x+(v*cos(u)-.23*k)*rad*dx
        const lat=a-(v*sin(u)+.059*k)*ar*da
        const p=V(...skin(lon,lat)).addScaledVector(Z,rad*k*(1+r*sin(4*u+phase)*.093))
        if(r>.65)blend.push([pos.length/3,Z,Math.min(1,(r-.642)*3.84)])
        pos.push(...p.toArray())
        uv.push((lon+17.8)*2.6/34.1,(lat<0?lat/tau+1:lat/tau)*1.9)
        const c=.872*light
        col.push(.968*c,c,c)
        const m=base+i,o=base+(i+1)%n
        if(j)idx.push(m-n,o-n,m,o-n,o,m)
      }
    }
    if(!coarse){
      // One tapering whisker sprouts from the central pit.
      let last=P.clone().addScaledVector(Z,rad*.321*high).addScaledVector(X,-.083*rad).addScaledVector(Y,.021*rad)
      for(let j=1;j<=5;j++){
        const f=j/5
        const tip=last.clone().addScaledVector(Z,rad*(.059-.031*f)).addScaledVector(X,-.057*f*rad).addScaledVector(Y,.021*f*rad*sin(phase))
        b.beam('solid',tint('#a5a698',.32+.45*f),last.toArray(),tip.toArray(),.00291*(1.071-.89*f),'pipe_5')
        last=tip
      }
    }
  }
  const g=dataGeo(pos,null,uv,col,idx)
  const normal=g.attributes.normal
  const d=V()
  for(const [i,Z,k] of blend){
    d.fromBufferAttribute(normal,i).lerp(Z,k).normalize()
    normal.setXYZ(i,d.x,d.y,d.z)
  }
  return g
}
export function colonies(b,skin,rand,side,w,root,mat){
  const cap=shell(w.detail.mobile?11:19)
  const samples=[]
  for(let row=0;row<3;row++){
    if(row===0&&side<0)continue
    for(let i=0;i<=9;i++){
      const x=9.29+row*.149+i*.624+.195*rand()
      const u=(x-9)/7
      const a=side*(.119+.456*row+.046*sin(x*2+row)-(row?.062:0)*u+.102*rand())
      const rad=(.181+.104*rand()**1.6)*(1-u*.21)
      samples.push({x,a,rad,phase:rand()*tau,high:.69+.63*rand()})
      if(rand()>.469)continue
      const count=2+Math.floor(rand()**1.3*5)
      for(let j=0;j<count;j++){
        const d=rad*.64+.18
        const xx=x+d*(.64+.326*sin(j*2.37))
        const aa=a+side*d*(.13+.163*cos(j*2.37))
        if(side>0&&Math.abs(xx-10.65)<.24&&Math.abs(aa-1.19)<.1)continue
        const {P,Z}=axes(skin,xx,aa)
        const r=(j?.028:.058)+.036*rand()
        b.add(cap,'solid',tint(j%2?'#a89f8f':'#d9d6bb',.74+rand()*.75),...P.toArray(),r,r*(.65+rand()*.61),r,new T.Quaternion().setFromUnitVectors(up,Z))
      }
    }
  }
  const fine=rostrum(b,skin,samples,false)
  const item=mesh(root,fine,mat)
  item.castShadow=false
  fine.travel=rostrum(b,skin,samples,true)
  w.detail.add(item,fine.travel)
}

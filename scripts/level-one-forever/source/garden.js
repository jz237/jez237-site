import {dataGeo,C,tint} from './forms.js'
import {seedRandom} from './world.js'
const {sin,cos,max,min,round}=Math

// Lobed ivy with a folded central rib, a cupped face and a tip that curls out.
let leaf
function ivy(){
  if(leaf)return leaf
  const pos=[],uv=[],col=[],idx=[]
  const outline=[[0,.021],[.068,.32],[.134,.49],[.29,.35],[.337,.424],[.426,.546],
    [.508,.325],[.535,.244],[.668,.235],[.833,.139],[1,.01]]
  for(let [j,[y,wide]] of outline.entries()){
    for(let i=0;i<5;i++){
      const t=i*.5-1,w=t*wide
      pos.push(w,-y,.092*sin(y*4.1)+.29*y*y+.092*Math.abs(t)*sin(y*3.01)+.041*t*cos(y*5))
      uv.push(.5+w*.89,y)
      const a=.7+.42*y+.11*t
      col.push(a,a,a)
      if(j&&i){
        const v=j*5+i
        idx.push(v-6,v-5,v,v-6,v,v-1)
      }
    }
  }
  leaf=dataGeo(pos,null,uv,col,idx)
  return leaf
}
export function livingIvy(b,x,y,z,height,seed){
  const r=seedRandom(seed),sag=.09+r()*.08,phi=r()*4,side=(r()-.5)*.37
  const point=f=>[x+sag*sin(4.1*height*f+phi)+side*f,y-height*f,z+.048*sin(6*f+phi)]
  const count=min(24,max(4,round(height*9)))
  let prev=point(0)
  b.beam('solid','#676530',[prev[0],y+.03,z-.32],prev,.035,'pipe_4')
  for(let j=0;j<count;j++){
    const f=j/count,pt=point(f),size=(.197+.159*r())*(1-.61*f*f)
    const a=(j%2?-1:1)*(.42+.81*r())
    const tone=C('#85b955').lerp(C('#ffee70'),r()*.77)
    if(j%2===0||j===count-1){
      b.beam('solid','#63702e',prev,pt,.018,'pipe_4')
      prev=pt
    }
    const [xx,yy,zz]=pt
    const lean=.17+.63*r()
    b.add(ivy(),'ivy',tint(tone,2.69+r()*1.45),xx,yy,zz+.01,size*.91,size,size,lean-.36,(r()-.5)*.87,a)
    if(j%4===1){
      b.add(ivy(),'ivy',tint('#abc267',2.38+r()*1.37),xx,yy-.047,zz+.08,size*.67,size*.72,size,.07,lean-.86,-a*.29)
      b.add('rock_0','moss','#7a914b',xx,yy,zz-.215,size*1.17,size*1.84,.39)
    }
  }
}

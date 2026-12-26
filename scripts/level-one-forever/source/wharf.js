import * as T from 'three'
import {V,tint} from './forms.js'
const {PI,cos,sin,ceil}=Math
// Use a continuous path for the loaded mooring lines. The length of the fibre
// twist stays constant even on the short lashings around the end piles.
function hawser(b,points,r=.027){
  const line=new T.CatmullRomCurve3(points.map(a=>V(...a)))
  const path=new T.TubeGeometry(line,Math.max(18,ceil(points.length*1.13)),r,8,false)
  const u=path.attributes.uv,f=line.getLength()/4.56
  for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*f)
  b.add(path,'hemp','#dfad74',0,0,0)
}
function band(b,x,y,z,top){
  b.add('pipe_24','copper','#744429',x,y,z,.357,.067,.357)
  for(const s of [-1,1])b.add('pipe_24','copper','#dcb36c',x,y+s*.025,z,.362,.011,.362)
  for(let i=0;i<10;i++){
    const a=i*PI*.2
    b.add('orb_7','copper','#f1d095',x+.18*cos(a),y,z+.18*sin(a),.024,.024,.024)
  }
  if(top){
    b.add('pipe_26','copper','#452d1a',x,y+.033,z,.35,.017,.35)
    b.add('pipe_24','copper','#ab6e3f',x,y+.049,z,.309,.021,.309)
    b.add('pipe_18','copper','#dcaf5f',x,y+.077,z,.068,.054,.068)
  }
}
export function jetty(b,p,w,r){
  const n=ceil(w/.46),raft=p.kind==='raft',loft=p.kind==='loft'
  for(let j=0;j<n;j++){
    const x=(j+.5)*w/n-w/2,width=w/n*.977,angle=(r()-.5)*.018
    const top=(r()-.5)*.014,len=2.385+.168*r(),color=tint('#ffebcf',.74+.63*r())
    b.add('tile','deck',color,x,top-.095,0,width,.19,len,.002,angle)
    for(const s of [-1,1]){
      for(const k of [-1,1]){
        const px=x+width*k*.236,py=top-s*.0019,z=s*.945
        b.add('pipe_12','copper','#583720',px,py,z,.058,.008,.058)
        b.add('pipe_6','copper','#c5924f',px,py+.003,z,.036,.019,.036,0,2.3*r())
        b.box('copper','#382619',px,py+.013,z,.021,.002,.005,0,.71*k+.14*s)
      }
    }
  }
  for(const s of [-1,1]){
    const z=s*.95
    b.add('pipe_23','wood','#d9bc9a',0,-.308,z,.349,w+.26,.349,0,0,PI/2)
    for(const j of [-1,1]){
      const x=(w/2-.23)*j
      b.add('pipe_24','copper','#986b4a',j*(w/2-.017),-.308,z,.364,.14,.364,0,0,PI/2)
      b.add('pipe_22','copper','#c28e46',j*(w/2+.045),-.308,z,.379,.021,.379,0,0,PI/2)
      if(raft||loft){
        const strap=[]
        for(let i=0;i<=48;i++){
          const a=i/48*PI*8
          strap.push([x-.11+.22*i/48,-.297+.214*cos(a),z+.219*sin(a)])
        }
        hawser(b,strap,.023)
        if(loft){
          const top=[x*1.45,4.85,-2]
          hawser(b,[[x,-.18,z],[x*1.23,2.177,(z-2)*.5],top],.034)
          b.add('pipe_14','copper','#a77655',x,.039,z,.148,.178,.148)
          b.add('crown_18_0.11','copper','#d4a96c',x,.14,z,.139,.139,.139)
          if(s===-1)b.add('pipe_12','wood','#e6d7c7',top[0],-1,top[2],.21,12,.21)
        }
      }else{
        b.add('pipe_23','wood','#f2d2aa',x,-3.23,z,.34,7.96,.34)
        band(b,x,.724,z,true);band(b,x,.091,z,false)
        let turns=[]
        for(let i=0;i<=60;i++){
          const a=i/60*PI*9.6
          turns.push([x+.19*cos(a),.222+i*.00483,z+.188*sin(a)])
        }
        hawser(b,turns,.03)
      }
    }
    if(!loft&&!raft)hawser(b,Array.from({length:22},(_,i)=>{
      const t=i/21
      return [(t-.5)*(w-.46),.418-.318*sin(t*PI),z-.025*cos(PI*2*t)]
    }),.029)
    if(loft)b.box('wood','#ebe4d2',0,4.76,-2,w*1.72,.22,.23)
  }
}

import {orbits,overlaps,cells,baseTime,deltaTime,split} from './debris.js'

// Each row is a half-M slice through the same 257 timelike trajectories.
// The right side is a four-way tree of swept bounds. A pixel can reject
// distant material using the retarded time of its own equatorial event.
import {SPIN,metric,radius} from './kerr.js'
import {state,stepper,tangent} from './hamilton.js'
export const atlasWidth=420
// The inner collision is strongly relativistic. Launch tracer packets
// with the local four-velocity of the two streams' centre of momentum.
// The packet centers move on timelike orbits. The radius and cooling of
// their hot, expanding envelope are estimates, not a hydrodynamics solve.
function ejecta(atlas,count,events){
  const flow=stepper(SPIN)
  const inner=events.filter(e=>e.beta>.5)
  if(!inner.length)return
  if(inner.length>10)throw Error('Too many shock packets for this atlas')
  for(let i=0;i<inner.length;i++){
    const e=inner[i],f=Math.hypot(e.r,SPIN)/e.r,x=[e.x*f,e.y*f,0]
    const m=metric(x,SPIN)
    let X=state(x,m.lower(e.center))
    atlas.set([e.t,e.gamma,e.beta,1],4*(count*atlasWidth+408+i))
    for(let k=e.k;k<count;k++){
      const r=radius(X,SPIN),R=Math.hypot(r,SPIN),v=tangent(X,SPIN)
      if(r<=1.6)break
      const px=X[0]*r/R,py=X[1]*r/R
      const dr=(X[0]*v[0]+X[1]*v[1])/(r*v[3])
      const w=(X[0]*v[1]-X[1]*v[0])/(R*R*v[3])
      atlas.set([px,py,px*dr/r-py*w,py*dr/r+px*w],4*(k*atlasWidth+408+i))
      X=flow(X,deltaTime,.012,true).Y
    }
  }
  for(let k=inner[0].k;k<count-1;k++){
    let l=1e3,b=1e3,r=-1e3,t=-1e3
    for(let i=0;i<inner.length;i++)for(let m=k;m<=k+1;m++){
      const j=4*(m*atlasWidth+408+i)
      if(atlas[j]===0&&atlas[j+1]===0)continue
      l=Math.min(l,atlas[j]);r=Math.max(r,atlas[j])
      b=Math.min(b,atlas[j+1]);t=Math.max(t,atlas[j+1])
    }
    atlas.set([l,b,r,t],4*(k*atlasWidth+418))
  }
}
export function energyGrid(tracks,encounters){
  const {count,stride,path}=tracks
  const hot=new Float32Array(count*stride)
  for(const e of encounters){
    const row=e.k*stride
    // Kinetic energy available per unit rest mass for equal streams
    // in the centre-of-momentum frame. The cooling law and efficiency
    // of its optical component are illustrative.
    const energy=Math.sqrt((1+e.gamma)*.5)-1
    const impulse=energy*(e.beta>.5?12:2280)
    for(const mid of [e.i,e.j]){
      const seed=Math.floor(mid)
      for(const sign of [-1,1]){
        let prevX=e.x,prevY=e.y,len=0
        for(let i=sign<0?seed:seed+1;i>=split&&i<stride;i+=sign){
          const j=(row+i)*4
          len+=Math.hypot(path[j]-prevX,path[j+1]-prevY)
          const v=impulse*Math.exp(-.5*(len/(e.beta>.5?.32:.46+.038*e.r))**2)
          if(v<1e-7)break
          hot[row+i]=Math.max(v,hot[row+i])
          prevX=path[j];prevY=path[j+1]
        }
      }
    }
  }
  for(let k=1;k<count;k++)for(let i=split;i<stride;i++){
    const j=k*stride+i,prev=hot[j-stride]
    const lifetime=prev>2?11:61
    hot[j]=Math.max(hot[j],prev*Math.exp(-deltaTime/lifetime))
  }
  return hot
}
export function tissue(opts={}){
  const tracks=orbits(opts)
  const events=overlaps(tracks)
  const {stride,count,path,span}=tracks
  const hot=energyGrid(tracks,events)
  const width=atlasWidth,atlas=new Float32Array(width*(count+1)*4)
  let mid=0
  while(span(mid+1)<0)mid++
  const f=-span(mid)/(span(mid+1)-span(mid))
  for(let i=0;i<stride;i++)atlas[4*(width*count+i)]=span(i)
  for(let k=0;k<count;k++){
    const base=k*width*4
    atlas.set(path.subarray(k*stride*4,(k+1)*stride*4),base)
    for(let j=0;j<4;j++)atlas[base+257*4+j]=(1-f)*atlas[base+mid*4+j]+f*atlas[base+mid*4+4+j]
    atlas.set(hot.subarray(k*stride,(k+1)*stride),base+258*4)
    let start=0,groups=64,target=323
    for(let tier=0;tier<4;tier++){
      for(let g=0;g<groups;g++){
        let l=1e3,b=1e3,r=-1e3,t=-1e3
        if(tier===0){
          for(let m=k;m<=Math.min(k+1,count-1);m++){
            for(let i=0;i<=4;i++){
              const p=4*(m*stride+4*g+i)
              l=Math.min(l,path[p]);r=Math.max(r,path[p])
              b=Math.min(b,path[p+1]);t=Math.max(t,path[p+1])
            }
          }
        }else{
          for(let i=0;i<4;i++){
            const p=base+4*(start+4*g+i)
            l=Math.min(l,atlas[p]);r=Math.max(r,atlas[p+2])
            b=Math.min(b,atlas[p+1]);t=Math.max(t,atlas[p+3])
          }
        }
        atlas.set([l,b,r,t],base+4*(target+g))
      }
      start=target;target+=groups;groups/=4
    }
  }
  ejecta(atlas,count,events)
  return {atlas,width,height:count+1,events,error:tracks.error}
}

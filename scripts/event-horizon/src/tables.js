import {makeFall,M_SEC,SPIN,fromEvent,scale,plus,unit,clamp} from './kerr.js'
import {pulsar,findStar} from './sight.js'
import {track} from './lantern-paths.js'
// Store local directions, shifts and source coordinate times in geometric
// units. A table accelerates the default fall, never a screen-space track.
export function solveFall(a=SPIN,quick=false){
  const f=makeFall(a), start=f.atRadius(54).tau
  const samples=[0], past=[0]
  const tEnd=Math.min(f.duration,f.atRadius(Math.max(.05,f.marks.inner)).tau)
  let step=quick?6:1.5
  // Resolve the last portion by radius too. Near low-spin inner
  // horizons the final few hundredths of a second can span a large arc.
  for(let t=step;t<tEnd*M_SEC;){
    samples.push(t/M_SEC)
    const r=f.atTime(t/M_SEC).r
    t+=Math.min(step,.6+.034*(tEnd*M_SEC-t),r<.38?Math.max(.011,34*r**2.25):step)
  }
  samples.push(tEnd)
  for(let t=-step;t>start*M_SEC;t-=Math.max(step,-t*.028))past.push(t/M_SEC)
  past.push(start)
  const opts={a,h:quick?.046:.014,tol:quick?2e-7:1e-9}
  const rows=track(past,opts).reverse().slice(0,-1).concat(track(samples,opts))
  let phase=0,previous,seed=[Math.PI,0]
  const out=[]
  for(const row of rows){
    const F=fromEvent(f.atTime(row.tau))
    const star=findStar(F,pulsar,seed,quick?.052:.024)
    if(star)seed=star.seed
    const pg=star?.g??previous?.pg??.5
    if(previous)phase+=.5*(pg+previous.pg)*(row.tau-previous.tau)
    out.push([row.tau,pg,phase,...row.pt.flatMap(p=>[...p.d,p.g,p.em,p.beam,p.proper])])
    previous={tau:row.tau,pg}
  }
  const zero=out.find(r=>r[0]===0)[2]
  for(const r of out)r[2]-=zero
  return out
}
export function lookup(rows,tau){
  if(!rows||tau<rows[0][0]-1e-5||tau>rows.at(-1)[0]+1e-5)return null
  let i=0,j=rows.length-1
  while(i<j-1){
    const k=(i+j)>>1
    if(rows[k][0]>tau)j=k
    else i=k
  }
  const a=rows[i],b=rows[j],za=rows[Math.max(i-1,0)],zb=rows[Math.min(j+1,rows.length-1)]
  const h=b[0]-a[0],s=clamp((tau-a[0])/h,0,1)
  function read(k){
    const da=(b[k]-za[k])*h/(b[0]-za[0]),db=(zb[k]-a[k])*h/(zb[0]-a[0])
    return a[k]+s*(da+s*(3*(b[k]-a[k])-2*da-db+s*(2*(a[k]-b[k])+da+db)))
  }
  const lamps=[]
  for(let k=3;k<a.length;k+=7){
    if(!a[k+3])continue
    const g=za[k+3]?read(k+3):a[k+3]+s*(b[k+3]-a[k+3])
    lamps.push({index:(k-3)/7,d:unit([read(k),read(k+1),read(k+2)]),g,em:read(k+4),
      beam:Math.max(1e-12,read(k+5)),proper:read(k+6)})
  }
  return {pg:read(1),phase:read(2),lamps}
}
export function decodeTable(buffer,stride=52){
  const a=new Float64Array(buffer)
  if(a.length%stride!==0)throw new Error('Invalid photon table')
  return Array.from({length:a.length/stride},(_,i)=>a.subarray(i*stride,(i+1)*stride))
}

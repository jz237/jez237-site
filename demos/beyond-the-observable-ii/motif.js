import {V,T,pi,tau,sin,cos,C,sat,smooth,min,max,mix,flat,beads,gleam,group,put,sphere,tube,loop,curve,instances,addBlend,rng} from './matter.js'
// A single trace of gaze, independent of input device. No telemetry.
export function opening(t){
 return V(-3.9*sin(t*pi*1.65)+1.8*t,1.2+2.3*t+sin(t*pi*2.1)*.68+2.78*smooth(.025,.162,t)*smooth(.407,.219,t),17-40*t)
}
export function lineOfSight(data){
 const pts=data?.length>=6?data:curve(50,t=>{let a=opening(t);return [a.x*.13,a.y*.19-.5]})
 let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity
 for(let [x,y] of pts){left=min(left,x);right=max(right,x);top=max(y,top);bottom=min(bottom,y)}
 let scale=2/max(.03,right-left,top-bottom)
 return pts.map(([x,y])=>[(x-.5*(right+left))*scale,(y-.5*(top+bottom))*scale])
}
export function echo(w,p,hue=0x91faff,trace=w.trace){
 const g=group(p),q=lineOfSight(trace),f=rng(8971)
 let bed=new T.CatmullRomCurve3(q.map(([x,y],j)=>V(x,y,.12*sin(j/q.length*tau))))
 let thread=tube(g,bed.getPoints(84),.0042,flat(hue,1.38,addBlend),96,5)
 const a=beads(w,g,370,j=>{
   let d=bed.getPoint(f())
   return [d.x+f.pm(.043),d.y+f.pm(.043),d.z+f.pm(.034),f(.017)+.004,C(hue).multiplyScalar(f(1.9)),j/370,f(5)]
 },{dynamic:'col*=.46+.39*sin(att.z+.9*sec);'})
 for(let u of [.121,.648,.97]){
   let pos=bed.getPoint(u);gleam(w,g,.136,0xffcb8e,1.52,.08,...pos.toArray())
 }
 return g
}
export function sentinel(w,p,v,r,c=0xffba83){
 let o=group(p,...v)
 let dots=beads(w,o,920,i=>{
   let a=i/920*4.936+.74
   return [cos(a)*r,sin(a)*r,r*.069*cos(2*a),r*.012,C(c).multiplyScalar(.31+.4*sin(3.*a)**2),a]
 },{dynamic:'col*=.7+.3*sin(3.*att.y-sec*.52);'})
 for(let a of [-.36,.08,.52]){
   gleam(w,o,.19*r,c,1.74,.15,r*cos(a),r*sin(a),0)
   put(o,sphere(r*.013,14),flat(c,3.1),r*cos(a),r*sin(a),0)
 }
 return o
}

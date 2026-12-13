// Integrate a thin slab around a world plane. Context is dim, actual crossings
// are bright. The section of a locally cylindrical rib is elliptical, not a line
// between two nearby sample dots. Nothing in this pass is drawn on the exterior.
import {TAU,clamp,mix,smooth,PI,sin,cos,V} from './core.js'
export function ribs(c,curves,n,d,x,y,scale,s,alpha=1){
 const context=new Path2D(),near=new Path2D(),slab=new Path2D(),cortex=new Path2D(),cuts=new Path2D(),marrow=new Path2D()
 const grow=smooth(222,258,s.f),width=mix(.019,.067,grow),span=mix(.18,.71,grow)
 const edge=Math.max(3,width*scale)
 for(let [j,arc] of curves.entries()){
  let prev=arc[0],u0=prev.dot(x)*scale,v0=-prev.dot(y)*scale,z0=prev.dot(n)-d
  context.moveTo(u0,v0)
  for(let k=1;k<arc.length;k++){
   const p=arc[k],u=p.dot(x)*scale,v=-p.dot(y)*scale,z=p.dot(n)-d
   const az=Math.abs((z0+z)*.5),fraction=k/(arc.length-1)
   let r=width*(1.05-.41*fraction+.13*sin(j*7.+k*.22))
   if((k%2)===1||k===arc.length-1)context.lineTo(u,v)
   if(az<span){near.moveTo(u0,v0);near.lineTo(u,v)}
   if(az<span*.37){slab.moveTo(u0,v0);slab.lineTo(u,v)}
   if(az<r){cortex.moveTo(u0,v0);cortex.lineTo(u,v)}
   if((z<0)!==(z0<0)){
    let t=-z0/(z-z0),a=u0+(u-u0)*t,b=v0+(v-v0)*t
    let dot=Math.abs(z-z0)/Math.max(.000001,p.distanceTo(prev))
    let minor=Math.max(1.8,r*scale),major=minor/clamp(dot,.245,1)
    let yaw=Math.atan2(v-v0,u-u0)
    cuts.moveTo(a+major*Math.cos(yaw),b+major*Math.sin(yaw))
    cuts.ellipse(a,b,major,minor,yaw,0,TAU)
    marrow.moveTo(a+major*.58*Math.cos(yaw),b+major*.58*Math.sin(yaw))
    marrow.ellipse(a,b,major*.58,minor*.47,yaw,0,TAU)
   }
   u0=u;v0=v;z0=z;prev=p
  }
 }
 c.save();c.lineJoin='round';c.lineCap='round';c.globalCompositeOperation='lighter'
 const stroke=(path,col,w,a)=>{c.lineWidth=w;c.strokeStyle=col;c.globalAlpha=alpha*a;c.stroke(path)}
 stroke(context,'#d9926c',edge*1.8,.034)
 stroke(context,'#edbd8f',1.48,.134)
 stroke(near,'#dc6d37',edge*1.94,.096)
 stroke(near,'#e3945f',edge*.59,.19)
 stroke(slab,'#df8148',edge*1.06,.32)
 stroke(slab,'#f2aa72',1.7,.41)
 stroke(cortex,'#f2bf89',edge*.86,.53)
 c.fillStyle='#e5763a';c.globalAlpha=.67*alpha;c.fill(cuts)
 stroke(cuts,'#ffd696',1.7,.84)
 c.globalCompositeOperation='source-over';c.fillStyle='#611e14';c.globalAlpha=alpha*.78;c.fill(marrow)
 c.restore()
}
// The extra recess develops around the position occupied during the two knocks.
// It is independent of the living observer and remains there after they leave.
export function echoAnatomy(center,s){
 let curves=[]
 for(let i=-8;i<=8;i++){
   let arc=[]
   for(let j=0;j<69;j++){
    let a=j*TAU/68,r=.637+.033*cos(a*7+i*.4)+.067*s.beats[(i+9)%3]
    r*=1.-.28*(i/8)**2
    arc.push(V(center.x+r*sin(a),center.y+i*.113,center.z+r*cos(a)))
   }
   curves.push(arc)
 }
 return curves
}

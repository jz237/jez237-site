import {T,U,V,Batch,rand as R,tau} from './fiber.js'
import {smooth,clamp,mix} from './memory.js'
// Quivering seed suspended in the vitreous fluid. Same geometry for
// the environmental call, the weak probe, and a following lamp.
export function seed(scene){
 let group=new T.Group(),b=new Batch(group)
 for(let i=0;i<34;i++){
 let a=i*tau/34,u=R(),pts=[]
 for(let j=0;j<=14;j++){
 let s=j/14,z=a+s*(2+u),r=.052*Math.sin(s*Math.PI)*(.31+u)
 pts.push([Math.sin(z)*r,Math.cos(z)*r,(s-.54)*(.089+u*.16)])}
 b.tube(pts,i%4?.002:.005,24,2,18,5,u)
 }
 b.flush()
 // The lamp is an additive, depth-tested caustic, not a trail of particles.
 let glint=new T.Mesh(new T.PlaneGeometry(.49,.49),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
 vertexShader:`varying vec2 tex;void main(){tex=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec2 tex;void main(){float d=length(tex-.5);gl_FragColor=vec4(1.,.44,.116,exp(-d*11.)+.24*exp(-d*5.)*smoothstep(0.,.26,.5-d));}`}))
 group.add(glint);scene.add(group)
 return (at,size,sim)=>{
 group.visible=!!at;if(at){group.position.copy(at);group.rotation.set(sim*.9,sim*1.27,sim*.8);group.scale.setScalar(size)}
 }
}
export function conducting(scene){
 let knot=seed(scene),lamp=seed(scene),blue=seed(scene)
 return function(t,sim,m,o,trace,look){
 let p=null,q=null,h=null,mag=1,hit=0
 if(t>=120&&t<185){
 let u=(t-125+15)%15
 let c=clamp(u/4),i=clamp(m.beats.findLastIndex(x=>x<=c),0,m.beats.length-2)
 let a=m.beats[i],b=m.beats[i+1],e=clamp((c-a)/Math.max(.001,b-a))
 let x=mix(m.shape[i][0],m.shape[i+1][0],e),y=mix(m.shape[i][1],m.shape[i+1][1],e)
 hit=Math.exp(-Math.min(e,1-e)*10)
 let j=u<4.66?0:u<9?1:2
 let dx=u<4.66?smooth(4,4.66,u):u<9?1+smooth(8.25,9,u):2
 p=V(2.6+dx*1.33+x*.53,1.1+y*.42+.32*Math.sin(3*u),.11-.17*Math.sin(2*u))
 mag=(.67+hit*.62)*smooth(0,.37,u)*smooth(12,10.6,u)
 if(t<125){p=V(1.45+.26*(t-120),1.1,.04);mag=smooth(120,122,t)*smooth(125,124,t)}
 if(j===1||j===2)p.y=1.1+.51*Math.cos(1.65*u)
 }
 if(t>263&&t<274){
 let d=smooth(263,273,t)
 p=trace.paths[0].getPoint(0).add(V(-1.45*(1-d),-.61*(1-d),.9*Math.sin(d*Math.PI)))
 mag=.55*smooth(263,265,t)*smooth(274,273,t)
 }
 if(t>=237.31&&t<255){
 let path=o.bypassPath
 if(path){p=path.getPoint(smooth(237.31,254,t));p.z+=.048;mag=1.2*smooth(237.31,238,t)*smooth(255,254,t)}
 }
 if(t>429&&t<453){
 let r=smooth(429,451,t)
 p=trace.paths[4].getPoint(r);q=trace.paths[0].getPoint(r)
 mag=1.17*smooth(429,430,t)*smooth(453,452,t)
 }
 if(t>607&&m.bridge>=0){
 let d=sim-m.bridge
 p=V(.067+.054*d,.02*Math.sin(d),.012);mag=.24*smooth(1.4,2,d)*smooth(6,5,d)
 }
 if(o.follow){h=look.clone();h.z+=.037}
 knot(p,mag,sim);lamp(q,mag,sim);blue(h,Math.min(1,o.follow?.getLength()*.21||.24),sim)
 }
}

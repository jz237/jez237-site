import {T,V,seed,clamp,wrap,TAU,sin,cos,smooth} from './core.js'
// Damped wave solver on a cylindrical lattice. Six zero-flux neighbors
// at the boundary keep an incoming pressure front inside the glass.
export class Medium{
 constructor(){
  const n=this.n=22,N=n*n*n
  this.p=new Float32Array(N);this.v=new Float32Array(N)
  this.mask=[];this.nb=[];this.rem=0
  const active=(x,y,z)=>y>=0&&y<n&&((x+.5)/n-.5)**2+((z+.5)/n-.5)**2<.45**2
  for(let z=0;z<n;z++)for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(active(x,y,z)){
   let a=x+n*(y+n*z)
   this.mask.push(a)
   for(let [u,v,w] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])
    this.nb.push(active(x+u,y+v,z+w)?a+u+n*(v+n*w):a)
  }
  this.nb=new Uint16Array(this.nb)
  this.mask=new Uint16Array(this.mask)
  let a=this.bytes=new Uint8Array(N*4);a.fill(128)
  let tex=this.tex=new T.Data3DTexture(a,n,n,n)
  tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
  this.last=[0,0,0];this.total=0
 }
 push(x,y,z,power){
  const n=this.n,r=Math.hypot(x,z),a=r>.802?.802/r:1
  let i=Math.floor((x*a*.5+.5)*n)+n*(Math.floor(clamp(y*.5+.5,.07,.93)*n)+n*Math.floor((z*a*.5+.5)*n))
  this.v[i]=clamp(this.v[i]+power,-5,5)
 }
 step(dt,s,hearts){
  this.rem+=Math.min(.13,dt)
  if(this.rem<1/48)return
  const {v,p,mask,nb,bytes}=this
  for(let k=0;k<3;k++){
   const h=hearts[k].position
   this.push(h.x,h.y,h.z,clamp((s.beats[k]-this.last[k])*4,-.8,.8));this.last[k]=s.beats[k]
  }
  this.push(.28,-.08,.19,.44*s.heave+.16*s.shake)
  while(this.rem>=1/48){
   for(let j=0,k=0;j<mask.length;j++,k+=6){
    let i=mask[j]
    let lap=p[nb[k]]+p[nb[k+1]]+p[nb[k+2]]+p[nb[k+3]]+p[nb[k+4]]+p[nb[k+5]]-6*p[i]
    v[i]=.941*v[i]+.115*lap-.0021*p[i]
   }
   for(let i of mask)p[i]=clamp(p[i]+v[i],-6,6)
   this.rem-=1/48
  }
  let sum=0
  for(let j=0,k=0;j<mask.length;j++,k+=6){
   let i=mask[j],b=i*4;sum+=p[i]*p[i]
   bytes[b]=clamp(128+(p[nb[k]]-p[nb[k+1]])*144,0,255)
   bytes[b+1]=clamp(128+(p[nb[k+2]]-p[nb[k+3]])*144,0,255)
   bytes[b+2]=clamp(128+(p[nb[k+4]]-p[nb[k+5]])*144,0,255)
   bytes[b+3]=clamp(128+p[i]*140,0,255)
  }
  this.total=Math.sqrt(sum/mask.length);this.tex.needsUpdate=true
 }
}
// Capillary drops on a periodic cylinder. Radius cubed is volume; a
// collision pools the mass, and wet tracks lower the sliding threshold.
export class Condensate{
 constructor(){
  this.target=new T.WebGLRenderTarget(2048,768,{depthBuffer:false,wrapS:T.RepeatWrapping})
  this.cam=new T.OrthographicCamera(-1,1,1,-1,0,2);this.scene=new T.Scene()
  this.mat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:false,
   vertexShader:`attribute vec4 drop;varying vec2 uvP; varying float tail;
   void main(){
    uvP=position.xy;tail=drop.w;
    vec2 sz=drop.z*vec2(.3453,.85*(1.+tail));
    gl_Position=vec4(2.*drop.xy-1.+vec2(0.,.85*tail*drop.z)+uvP*sz,0.,1.);
   }`,fragmentShader:`varying vec2 uvP;varying float tail;
   void main(){
    vec2 q=vec2(uvP.x,uvP.y*(1.+tail)+tail);
    float roundness=length(q);
    q.x*=1.+.23*max(0.,q.y);
    float d=length(vec2(q.x,q.y*.87));
    float body=1.-smoothstep(.7,1.,d);
    float streak=(1.-smoothstep(.09,.49,abs(q.x)))*smoothstep(.45,1.1,q.y)*(1.-smoothstep(.45,1.,uvP.y));
    if(body+streak<.01)discard;
    gl_FragColor=vec4(.5+.5*clamp(q,vec2(-1.),vec2(1.)),body,.96*body+.19*streak);
   }`})
  const geo=new T.InstancedBufferGeometry(),base=new T.PlaneGeometry(2,2)
  geo.index=base.index;geo.setAttribute('position',base.attributes.position)
  this.attr=new T.InstancedBufferAttribute(new Float32Array(4*1024),4)
  geo.setAttribute('drop',this.attr);geo.instanceCount=0
  const o=new T.Mesh(geo,this.mat);o.frustumCulled=false;this.scene.add(o);this.geo=geo
  this.rand=seed(87183);this.drops=[];this.elapsed=.04;this.merged=0;this.released=0
  for(let i=0;i<238;i++){
    let x=(i%34+.19+.66*this.rand())/34,y=(Math.floor(i/34)+this.rand())/7
    this.drops.push({x,y,r:.0026+.0094*this.rand()**2,v:0,phase:this.rand()*TAU})
    this.drops.push({x:x+.0007*this.rand(),y:y-.013-.042*this.rand(),r:.0032+.0047*this.rand(),v:0,phase:this.rand()*TAU})
  }
  this.first=true
 }
 draw(r,s,dt){
  this.elapsed+=Math.min(.12,dt)
  if(!this.first&&this.elapsed<(s.low?.063:.032))return
  let d=this.elapsed;this.elapsed=0;this.first=false
  const beads=this.drops,step=Math.min(.11,d)
  let count=0
  for(let i=0;i<beads.length;i++){
   let a=beads[i]
   a.r=Math.min(.019,a.r+.00011*(.39+s.fog*1.83+.37*a.y)*step)
   const slip=smooth(.0081,.0124,a.r+.00094*sin(a.phase+2*a.y)+.0025*Math.abs(s.shake))
   a.v+=(.047*slip-a.v)*Math.min(1,step*4.6)
   a.y-=step*a.v;a.x=(1+a.x+.008*step*a.v*cos(a.y*47+a.phase))%1
   if(a.y<.076){
    this.released++;a.y=.921;a.x=this.rand();a.r=.001+.003*this.rand();a.v=0
   }
   if(a.v>.0008){
    for(let j=0;j<beads.length;j++){
     const b=beads[j]
     if(i===j||b.r<.0012||Math.abs(b.y-a.y)>.017||Math.abs(b.x-a.x)>.006)continue
     const h=(a.x-b.x)*5.79,k=(a.y-b.y)/.425
     if(h*h+k*k<(a.r+b.r)**2){
      let v=b.r**3/(a.r**3+b.r**3)
      a.x+=v*(b.x-a.x);a.y+=v*(b.y-a.y)
      a.r=Math.cbrt(a.r**3+b.r**3);this.merged++
      b.x=this.rand();b.y=.88+.032*this.rand();b.v=0;b.r=.0004
     }
    }
   }
   if((a.x-.5)**2+(a.y-.518)**2<.0012&&s.f<42)continue
   const tail=Math.min(3.8,a.v*77)
   this.attr.setXYZW(count++,a.x,a.y,a.r,tail)
   if(a.x<.005||a.x>.995)this.attr.setXYZW(count++,a.x+(a.x<.5?1:-1),a.y,a.r,tail)
  }
  this.geo.instanceCount=count;this.attr.needsUpdate=true
  const old=r.getRenderTarget(),oldAlpha=r.getClearAlpha(),col=r.getClearColor(this.col??=new T.Color())
  r.setRenderTarget(this.target);r.setClearColor(0x000000,0);r.render(this.scene,this.cam);r.setRenderTarget(old);r.setClearColor(col,oldAlpha)
 }
}

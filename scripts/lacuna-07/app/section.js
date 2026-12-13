import {T,V,PI,TAU,sin,cos,smooth,clamp,bell,gate,mesh,group,U,mix} from './core.js'
import {ribs,echoAnatomy} from './tomogram.js'
import {cutMesh} from './cut.js'
import {foldRadius} from './tissue.js'
// Scan a moving ellipsoid by transforming the plane into its unit sphere.
// The returned ellipse is in world space. A true tangent has zero area.
export function section(matrix,n,d,segments=54){
 const a=V().setFromMatrixColumn(matrix,0),b=V().setFromMatrixColumn(matrix,1),c=V().setFromMatrixColumn(matrix,2)
 const center=V().setFromMatrixPosition(matrix),q=V(n.dot(a),n.dot(b),n.dot(c)),dist=(d-n.dot(center))/q.length()
 if(Math.abs(dist)>1)return null
 q.normalize()
 const u=V().crossVectors(q,Math.abs(q.y)<.9?V(0,1,0):V(1,0,0)).normalize()
 const v=V().crossVectors(q,u).normalize(),r=Math.sqrt(1-dist*dist)
 let result=[]
 for(let i=0;i<=segments;i++){let j=i*TAU/segments;result.push(q.clone().multiplyScalar(dist).addScaledVector(u,r*cos(j)).addScaledVector(v,r*sin(j)).applyMatrix4(matrix))}
 return result
}
export function planeAt(s,m,world){
 let f=s.f,p=m.plane
 if(p)return p
 let a=.58*smooth(220,246,f)-.42*smooth(254,269,f),elev=.23*sin((f-202)*.117)
 let n=V(sin(a)*cos(elev),sin(elev),cos(a)*cos(elev))
 if(s.after?.a>=6&&world.young?.body.visible&&!m.follow){
  return {a,elev,d:world.young.body.position.dot(n)}
 }
 const d=m.follow?world.organs.leader.position.dot(n):f<200||f>275?.1:f<211?mix(-.72,.23,smooth(200,211,f)):f<222?mix(.23,world.organs.leader.position.dot(n),gate(211,214,219,222,f)):f<236?.23-.76*gate(222,228,228,236,f):f<251?.23+1.33*smooth(236,248,f):1.56-1.54*smooth(254,272,f)
 return {a,elev,d}
}
function anatomy(s){
 // A persistent world-space rib cage rooted beyond the second bay. It does not follow the camera.
 let e=smooth(222,258,s.f),h=smooth(247,262,s.f),out=[]
 for(let i=-10;i<=10;i++){
  let k=i/10,curves=[[],[]]
  for(let j=0;j<=88;j++){
   let v=j/88,theta=(v*1.74+.05)*PI-e*.88*v+.22*cos(i*.43)+h*.67
   let r=(.21+.34*v+e*(1.3+1.63*v))*(1.-.34*k*k)
   for(let l of [-1,1]){
    let a=theta*l+.27*k+e*.21
    curves[l<0?0:1].push(V(r*sin(a)+.17*k,h*.26+k*(.53+e*.94)+.12*sin(a*2+k+s.t*.53),.13+h*.7-r*cos(a)))
   }
  }
  for(let arc of curves)out.push(arc)
 }
 return out
}
export class Scanner{
 constructor(scene,world,canvas){
  this.canvas=canvas;this.ctx=canvas?.getContext('2d');this.world=world;this.frozen=false
  const g=this.group=group(scene)
  const panel=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U({}),vertexShader:`
   varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
   varying vec2 st;
   void main(){
    vec2 p=st-.5;float a=abs(length(p)-.194);float grid=max(.0,1.-abs(fract(p.x*48.+.5)-.5)*77.)+max(.0,1.-abs(fract(p.y*48.+.5)-.5)*77.);
    float alpha=(1.-smoothstep(.49,.497,max(abs(p.x),abs(p.y))))*(.034+.097*grid+.21*(1.-smoothstep(.0,.00087,a)));
    gl_FragColor=vec4(.39,.81,.71,alpha);
   }`})
  this.plane=mesh(g,new T.PlaneGeometry(4.8,4.8),panel);this.plane.renderOrder=10
  this.positions=new T.BufferAttribute(new Float32Array(3*44000),3)
  const geo=new T.BufferGeometry().setAttribute('position',this.positions)
  this.lines=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xc5f9dc,transparent:true,opacity:.84,depthWrite:false}));this.lines.renderOrder=11;this.lines.frustumCulled=false;g.add(this.lines)
  this.last=-1;this.hits=[];this.ready=false
 }
 update(s,m){
  let g=this.group,c=this.ctx
  if(s.f<570)this.station=null
  if(s.f>=571.87&&!this.station){
    this.station=this.world.camera.position.clone()
    if(this.station.length()<1)this.station.set(0,-.156,2.31)
  }
  g.visible=s.scan
  if(!c||!s.scan){this.ready=false;return}
  let autoFreeze=!m.plane&&s.f>=248&&s.f<254
  this.frozen=m.freeze??autoFreeze
  if(this.ready&&(this.frozen||(s.t-this.last>=0&&s.t-this.last<.04&&!m.dirty)))return
  this.ready=true;this.last=s.t;m.dirty=false
  let {a,elev,d}=this.params=planeAt(s,m,this.world)
  const n=this.n=V(sin(a)*cos(elev),sin(elev),cos(a)*cos(elev)),x=V(cos(a),0,-sin(a)),y=V().crossVectors(n,x)
  this.plane.position.copy(n).multiplyScalar(d);this.plane.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,n))
  let size=this.canvas.width,half=size/2,show=s.f>=216||m.labScan
  let range=1.08+(m.scanWide?2.83:2.44*smooth(231,251,s.f))
  if(s.after&&!m.scanWide)range=1.08
  let scale=half/range
  c.fillStyle='#071111';c.fillRect(0,0,size,size);c.save();c.translate(half,half)
  c.lineWidth=1;c.strokeStyle='#24312e';c.beginPath()
  for(let i=-12;i<=12;i++){
   let edge=i*scale*.25
   c.moveTo(-half,edge);c.lineTo(half,edge);c.moveTo(edge,-half);c.lineTo(edge,half)
  }c.stroke()
  if(show){
    let curves=anatomy(s);this.other=curves
    ribs(c,curves,n,d,x,y,scale,s,m.labScan?1:smooth(216,219,s.f))
    if(s.f>=574&&this.station)ribs(c,echoAnatomy(this.station,s),n,d,x,y,scale,s,smooth(574,579,s.f))
  }
  let vtx=0,A=this.positions
  function mark(p){A.setXYZ(vtx++,...p)}
  function line(p,q,real=true){
   c.moveTo(p.dot(x)*scale,-p.dot(y)*scale);c.lineTo(q.dot(x)*scale,-q.dot(y)*scale);if(real){mark(p);mark(q)}
  }
  function dot(p,r){c.moveTo(p.dot(x)*scale+r,-p.dot(y)*scale);c.arc(p.dot(x)*scale,-p.dot(y)*scale,r,0,TAU)}
  let rig=this.world.rig
  // Parametric skin and glass: contour segments from a sign change on a material quad.
  const outline=(N,M,fn,col,width)=>{
   c.lineWidth=width;c.strokeStyle=col;c.beginPath()
   let previous=[]
   for(let i=0;i<=N;i++){
    let row=[]
    for(let j=0;j<=M;j++){
     let p=fn(i/N,j/M);row.push(p)
     if(!i||!j)continue
     let q=previous[j],r=previous[j-1],z=row[j-1],first=null
     let cut=(a,b)=>{let l=n.dot(a)-d,h=n.dot(b)-d;if((l<0)!==(h<0)){let p=a.clone().lerp(b,l/(l-h));if(first)line(first,p);else first=p}}
     cut(p,q);cut(q,r);cut(r,z);cut(z,p)
    }
    previous=row
   }c.stroke()
  }
  outline(112,2,(u,v)=>V(.922*sin(u*TAU),v*2-1,.922*cos(u*TAU)),'#526b68',2)
  outline(164,48,(u,v)=>rig.at(u*TAU,v*TAU,foldRadius(u*TAU,v*TAU)),'#e8dcca',3)
  outline(124,24,(u,v)=>rig.at(u*TAU,v*TAU,.77),'#78998f',1.4)
  const juvenile=this.world.young
  this.juvenileHits=[]
  if(s.after?.a>=6&&juvenile?.body.visible){
   for(let i=-1;i<3;i++){
    const start=vtx
    outline(i<0?86:36,i<0?24:18,(u,v)=>juvenile.section(u,v,i),i<0?'#80e4eb':'#ffa944',i<0?2.1:1.83)
    if(vtx>start)this.juvenileHits.push(i)
   }
  }
  const hits=this.hits=[]
  for(let [idx,h] of [...this.world.organs.hearts,...this.world.organs.sacs].entries()){
   c.strokeStyle=idx<3?'#ffc679':'#8ddcda';c.lineWidth=2.5;c.beginPath()
   let count=cutMesh(h.geometry,h.matrixWorld,n,d,(p,q)=>line(p,q))
   if(count){hits.push(idx);c.stroke()}
  }
  function trace(points,rad,col,actual=true){
   let prev=null;c.beginPath()
   for(let p of points){
    let h=n.dot(p)-d
    if(Math.abs(h)<rad){dot(p,Math.max(1.4,scale*rad*.43));if(prev)line(prev,p,actual);prev=p}else prev=null
   }
   c.fillStyle=col;c.strokeStyle=col;c.lineWidth=1.6;c.fill();c.stroke()
  }
  for(let fn of this.world.vessels)trace(Array.from({length:224},(_,j)=>rig.at(...fn(j/223))),.014,'#b8d3ba')
  const leader=this.world.organs.leader.position
  if(Math.abs(n.dot(leader)-d)<.035){c.beginPath();dot(leader,7);c.fillStyle='#ffda91';c.fill()}
  if(hits.length===0 && !show){
   c.fillStyle='#8aaba1'; c.font='15px monospace';c.fillText('Scanning fluid',-half+22,-half+36)
  }
  if(s.f>=520||s.f>=257&&s.f<275){
   let p=this.world.camera.position
   c.strokeStyle='#ebfff1';c.lineWidth=2;c.beginPath();dot(p,7);c.stroke()
   let dir=this.world.camera.getWorldDirection(V()),mark=p.clone().addScaledVector(dir,.18)
   c.beginPath();line(p,mark,false);c.stroke()
  }
  c.restore()
  c.fillStyle='#aec5b9';c.font='17px monospace'
  let tick=range>1.9?.5:.1
  c.fillRect(22,size-25,scale*tick,2);c.fillText(tick*100+' cm',21,size-34)
  c.fillText((d<0?'−':'+')+Math.abs(d*100).toFixed(1)+' cm',size-126,size-24)
  this.lines.geometry.setDrawRange(0,vtx);A.needsUpdate=true
 }
}

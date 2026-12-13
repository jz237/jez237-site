import {ridgePoint} from './maps.js'
import {T,V,TAU,PI,U,mesh,sin,cos,common,seed,clamp,smooth,bell,mix,gate,group} from './core.js'
import {std,basic,box,drum,ring} from './set.js'
// An indexed braid with a free bead at each end: all dozen leads share one draw and position buffer.
export class Braid{
 constructor(g,n,steps,r,material){
  const geo=new T.BufferGeometry(),index=[],sides=this.sides=6
  const pts=this.pts=new T.BufferAttribute(new Float32Array(n*(steps+1)*sides*3),3)
  for(let k=0;k<n;k++)for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){
   let a=(k*(steps+1)+i)*sides,b=a+j,c=a+(j+1)%sides
   index.push(b,c,b+sides,c,c+sides,b+sides)
  }
  this.normals=new T.BufferAttribute(new Float32Array(pts.array.length),3)
  this.circle=Array.from({length:sides},(_,j)=>[cos(j*TAU/sides),sin(j*TAU/sides)])
  this.width=new Float64Array(steps+1)
  pts.setUsage(T.DynamicDrawUsage);this.normals.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('normal',this.normals)
  this.n=n;this.steps=steps;this.r=r
  geo.setAttribute('position',pts);geo.setIndex(index)
  this.obj=mesh(g,geo,material);this.obj.frustumCulled=false
  this.list=Array.from({length:steps+1},()=>V());this.side=V();this.up=V();this.d=V()
 }
 update(fn,radius=()=>1){
  const {n,steps,r,pts,list,d,up,side,sides,normals,circle,width}=this
  for(let k=0;k<n;k++){
   for(let i=0;i<=steps;i++){fn(list[i],k,i/steps);width[i]=r*radius(k,i/steps)}
   up.set(0,1,.01)
   for(let i=0;i<=steps;i++){
    const ahead=Math.min(steps,i+1),behind=Math.max(0,i-1)
    d.subVectors(list[ahead],list[behind])
    const length=Math.max(1e-10,d.length())
    d.multiplyScalar(1/length)
    side.crossVectors(up,d).normalize();up.crossVectors(d,side).normalize()
    let b=list[i],w=width[i]
    // Differential of the tapered circular section in its transported
    // frame. Avoid rescanning every triangle to reconstruct a known normal.
    const slope=(width[ahead]-width[behind])/length,scale=1/Math.sqrt(1+slope*slope)
    for(let j=0;j<sides;j++){
     const u=circle[j][0],v=circle[j][1],x=w*u,y=w*v,q=(k*(steps+1)+i)*sides+j
     pts.setXYZ(q,b.x+side.x*x+up.x*y,b.y+side.y*x+up.y*y,b.z+side.z*x+up.z*y)
     normals.setXYZ(q,(side.x*u+up.x*v-d.x*slope)*scale,(side.y*u+up.y*v-d.y*slope)*scale,(side.z*u+up.z*v-d.z*slope)*scale)
    }
   }
  }
  pts.needsUpdate=true;normals.needsUpdate=true
 }
}
// The narrow inscription heads are translucent capillaries. Grazing light
// travels down their walls and is lost as they recede into the black water.
function filamentMaterial(u){
 return new T.ShaderMaterial({uniforms:{...u,...U({density:0})},transparent:true,depthWrite:true,
 vertexShader:`
 varying vec3 N,P;
 attribute vec2 anatomy;
 varying vec2 arc;
 void main(){
   P=position;N=normal;arc=anatomy;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,
 fragmentShader:`
 ${common}
 varying vec3 N,P;
 varying vec2 arc;
 uniform float density;
 void main(){
   vec3 n=normalize(N),v=normalize(cameraPosition-P);
   float wall=smoothstep(.468,.882,P.z);
   float grazing=pow(1.-sat(dot(v,n)),2.);
   float line=noise(vec2(arc.y*97.-time*1.77,arc.x*31.));
   float septum=pow(sat(.49+.51*sin(arc.y*273.+arc.x+line*4.)),9.);
   float phase=fract(.22*time-arc.x*.181)-arc.y;
   float charge=peak(phase*22.)+.31*peak((phase-.055)*45.);
   float liquid=sat(.5+.5*dot(n,normalize(vec3(-.6,.9,.7))));
   float key=.052+.948*smoothstep(.14,.91,lit);
   vec3 body=mix(vec3(.233,.094,.065),vec3(.85,.688,.436),wall);
   body*=.24+.23*line+.39*liquid+.22*charge+.13*septum;
   body+=vec3(.33,.449,.494)*(.13+.78*grazing+.37*charge);
   body+=.23*glint(P,n,v,.092);
   body*=.34+(.026+.184*wall)*(.85+.45*liquid)/key;
   gl_FragColor=vec4(body,(.7+.26*grazing)*density);
 }`})
}
export class Fluid{
 constructor(g,u,rig){
  this.rig=rig;let rnd=seed(244)
  this.threadMat=filamentMaterial(u)
  this.braid=new Braid(g,12,84,.00069,this.threadMat)
  const track=new Float32Array(this.braid.pts.count*2)
  for(let j=0;j<this.braid.pts.count;j++){
    track[2*j]=Math.floor(j/(6*85));track[2*j+1]=(Math.floor(j/6)%85)/84
  }
  this.braid.obj.geometry.setAttribute('anatomy',new T.BufferAttribute(track,2))
  this.tips=new T.InstancedMesh(new T.SphereGeometry(.00068,18,12),std(0xe6d8ad,.15,.16,{emissive:0xcfa058,transparent:true}),12)
  this.tips.frustumCulled=false;g.add(this.tips)
  this.wiper=group(g)
  box(this.wiper,std(0x182325,.17,.5),0,0,0,.009,.154,.004,.0012)
  box(this.wiper,std(0x738686,.81,.32),-.009,0,.005,.014,.152,.008,.002)
  for(let i of [-1,1]){box(this.wiper,std(0x2c352f),-.009,.065*i,.011,.011,.008,.007)}
  const geo=new T.BufferGeometry(),pos=[]
  for(let i=0;i<6600;i++){let a=rnd()*TAU,r=.874*Math.sqrt(rnd());pos.push(a,r,2*rnd()-1)}
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  const material=new T.ShaderMaterial({uniforms:{...u,...U({eddy:0,voidZone:0,boost:0,screenH:900})},transparent:true,depthWrite:false,vertexShader:`
    uniform highp sampler3D currents; uniform float time,eddy,voidZone,boost,flow,screenH,spill;
    varying float alpha;
    void main(){
     float a=position.x,r=position.y,h=position.z;
     float j=fract(a*149.2),y=mod(h+.99+time*(.003+.014*j)+.013*sin(time*.7+a*7.)+.12*eddy*cos(a*3.),1.968)-.984;
     float angle=a+sin(time*.38+h*9.)*.025+time*(j-.5)*.031+eddy*(1.46-r)+.012*sin(flow-r*9.);
     r=clamp(r+.012*sin(a*20.+time*.73)+.064*boost*exp(-abs(y)*4.),.02,.875);
     r+=voidZone*max(0.,.483-r)*exp(-pow(abs(y*1.7),4.));
     vec3 p=vec3(r*sin(angle),y,r*cos(angle));
     vec3 slope=texture(currents,p*.5+.5).rgb-.50196;
     p-=slope*.078;
     p.xz*=min(1.,.878/max(.001,length(p.xz)));
     p.y=clamp(p.y,-.984,.984);
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     alpha=(.12+.23*j)*smoothstep(.05,.28,gl_Position.w)*(1.-smoothstep(.897,.984,abs(y)));
     alpha*=1.-smoothstep(.93-1.91*spill,.962-1.91*spill,p.y);
     gl_PointSize=clamp(screenH*(.00047+.0036*j*j*j*j)/gl_Position.w,1.,8.);
    }`,fragmentShader:`varying float alpha;
      void main(){float r=length(gl_PointCoord-.5);
      gl_FragColor=vec4(.68,.76,.71,alpha*(1.-smoothstep(.1,.5,r)));}`})
  this.motes=new T.Points(geo,material);this.motes.frustumCulled=false;this.motes.renderOrder=8;g.add(this.motes)
  // Capillary beads on the compressed lower gasket and a detaching droplet.
  let glass=std(0x617e84,.53,.12,{transparent:true,opacity:.54}),wet=new T.InstancedMesh(new T.SphereGeometry(1,10,8),glass,285)
  this.drop=mesh(g,new T.SphereGeometry(1,18,14),glass)
  for(let i=0;i<285;i++){
    let a=rnd()*TAU,w=rnd()**2*.007+.001
    wet.setMatrixAt(i,new T.Matrix4().makeScale(w,w*.74,w*.75).setPosition(.923*sin(a),-.986+w*.33,.923*cos(a)))
  }
  g.add(wet)
 }
 update(s,screenH){
  let {braid,rig,wiper}=this,t=s.t,f=s.f,lick=smooth(.0001,.033,s.trace)*(1-smooth(91,107,f))
  wiper.visible=s.wipe>0&&s.wipe<1&&!s.handWipe
  const w=(s.wipe*1.25-.61)*.08
  wiper.position.set(.923*sin(w),.04,.923*cos(w));wiper.rotation.y=w
  braid.obj.visible=this.tips.visible=lick>0
  this.threadMat.uniforms.density.value=lick;this.tips.material.opacity=lick;this.tips.material.emissiveIntensity=.58+2.05*(1.-smooth(.18,.84,s.lit))
  if(lick>0){
   let starts=[],ends=[],M=new T.Matrix4()
   for(let i=0;i<12;i++){
    let reach=smooth(-.094,-.002,s.trace-i/12)*(1-smooth(88+i*.51,101+i*.41,f))
    if(i===11)reach*=1-.17*bell(s.trace,.891,.014)
    let deposited=clamp(s.trace*12-i,0,.99999)*3
    const [x,y]=ridgePoint(i*3+Math.floor(deposited),deposited%1)
    let a=x*(1.21/1536)/12.1+.0005
    starts.push(rig.at(2.29+i*.086,2.64+i*.06,1.13))
    let end=V(.8845*sin(a),.0402-y*(1.21/1536)/10.2,.8845*cos(a))
    end.lerp(V(-.16+.065*cos(i*.75+t),-.41+.08*sin(i*2+t),.538),1-reach)
    ends.push(end);this.tips.setMatrixAt(i,M.makeTranslation(...end))
   }
   this.tips.instanceMatrix.needsUpdate=true
   braid.update((p,k,v)=>{
    let a=sin(v*PI);p.lerpVectors(starts[k],ends[k],v)
    p.x+=a*(.06*sin(6*v+t*.61+k*.27)+.028*cos(5*v+k*.41+t*.73))
    p.y-=a*(.06+.046*cos(5*v-t*.66+.31*k));p.z+=.017*a*sin(k+t*.62)
    const hesitation=bell(v,.9,.066)*bell(k,11,.23)*bell(s.trace,.891,.031)
    p.x+=.032*hesitation*sin(14*t);p.y+=.036*hesitation*sin(7*t+.9)
   },(k,v)=>.53+.79*(1.-v)+.23*sin(v*6+k))
  }
  const u=this.motes.material.uniforms
  u.eddy.value=smooth(403,409,f)*3.8+gate(404,409,410,428,f)*.44
  u.boost.value=s.pressure+s.heave+s.shake;u.voidZone.value=gate(468,473,485,507,f);u.screenH.value=screenH
  let q=(t%13)/13,fall=smooth(.86,1,q);this.drop.position.set(.155,.975-fall*1.95,.912)
  this.drop.scale.set(.005,.007+q*.008,.006).multiplyScalar(smooth(0,.5,q)*(1-smooth(.974,1,q)))
 }
}

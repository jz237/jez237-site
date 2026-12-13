import {T,V,PI,TAU,group,mesh,pipe,sin,cos,seed,smooth,bell,mix,clamp,gate,common,U} from './core.js'
import {drum,ring,ball,box,basic,std,batch,around,arc} from './set.js'
import {Braid} from './water.js'
import {eyeBatch} from './eyes.js'
// A grafted copy: the same chamber, rail, collar and rear port, translated into
// cartilage. The outside tendons connect the floor of the model to the real fold.
const shell=(u,weight,clear=false)=>new T.ShaderMaterial({uniforms:{...u,...U({weight})},side:T.DoubleSide,transparent:clear,depthWrite:!clear,forceSinglePass:clear,
 vertexShader:`varying vec3 P,N;varying vec2 st;
 void main(){st=uv;P=(modelMatrix*vec4(position,1.)).xyz;N=mat3(modelMatrix)*normal;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:`
 ${common}
 varying vec3 P,N;varying vec2 st;uniform float weight;
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-P);
  if(dot(v,n)<0.)n=-n;
  vec3 m=texture2D(mapBio,st*vec2(1.,.47)).rgb;
  vec3 f=texture2D(mapBio,st*vec2(2.6,1.7)).rgb;
  n=normalize(n+.125*(f.bgr-.18)+.074*(m.grb-.18));
  float edge=pow(1.-sat(dot(n,v)),2.);
  float press=.5+.5*sin(st.x*36.+m.g*2.41);
  vec3 c=mix(vec3(.34,.227,.136),vec3(.66,.494,.316),f.g*.44+.28*press+.26*m.g);
  c=mix(c,vec3(.168,.017,.007),sat(.73*m.r+.32*m.b+.39*f.r+.19*f.b));
  vec3 lighting=vec3(.35,.404,.422)*(.46+.37*white)+sat(dot(n,normalize(lamp-P)))*vec3(.78,.69,.59)*lit;
  c*=lighting*(.71+.29*press);
  c+=glint(P,n,v,.041)*.234+vec3(.083,.058,.037)*edge+vec3(.28,.056,.01)*m.r*pulse;
  if(weight<.91){
   c=mix(c,vec3(.175,.327,.323)*lighting,.38);
   c+=vec3(.14,.123,.094)*pulse*f.r;
   c+=textureCube(env,reflect(-v,n)).rgb*.17;
  }
  gl_FragColor=vec4(c,clamp(weight+edge*.27+m.r*.19+f.r*.09,.05,1.));
 }`})
export class Replica{
 constructor(g,u,rig){
  this.rig=rig
  const graft=this.graft=group(g),room=group(graft),rand=seed(472)
  const bone=shell(u,1),caul=shell(u,.27,true),glass=shell(u,.12,true)
  const vein=std(0x802c1c,.124,.32,{bumpMap:u.mapBio.value,bumpScale:.002})
  const pearl=std(0xdbc4a2,.32,.29,{bumpMap:u.mapBio.value,bumpScale:.0001})
  const dark=std(0x493021,.23,.38),black=std(0x1c100e,.18,.25),bead=basic(0xffd59c,2.2)
  // The broad rim and its folded suspension.
  drum(room,bone,0,-.097,0,.139,.008)
  for(let h of [-1,1]){
   for(let [r,y,m,t] of [[.138,.098,bone,.005],[.137,.103,vein,.002],[.134,.105,pearl,.0022],[.091,.097,vein,.0014],
      [.060,.07,pearl,.0026],[.063,.076,vein,.0014],[.064,.081,bone,.002],[.084,.086,bone,.0018]])ring(room,m,r,y*h,t,80)
   drum(room,bone,0,.077*h,0,.061,.014,92)
   around(room,24,.061,(post,i)=>{
     box(post,i%3?pearl:dark,0,.076*h,0,.003,.014,.005)
     ball(post,pearl,0,.079*h,.0025,.00115,.001,.001)
   })
  }
  for(let i=0;i<4;i++)ring(room,i%2?vein:dark,.068+i*.008,-.091,.00075,74)
  around(room,44,.085,(j,i)=>box(j,pearl,0,-.092,0,.002,.0017,.014))
  // Repeated radial placement is inherited from the full-size ceiling, not a bird cage.
  around(room,12,0,(rib,i,a)=>{
   mesh(rib,pipe([V(0,.082,0),V(-.006,.103,.045),V(.005,.114,.079),V(0,.1,.136)],.0023,8,24),bone)
   mesh(rib,pipe([V(0,.081,0),V(.002,.09,.046),V(-.004,.103,.088),V(0,.099,.132)],.0011,6,24),vein)
   if(i%3===0)mesh(rib,pipe([V(.012,.101,.107),V(-.013,.09,.133),V(-.015,.047,.136),V(-.021,-.098,.135)],.0018,7,27),vein)
  })
  around(room,22,.135,(column,i,a)=>{
   if(cos(a)>.57)return
   let wobble=.003*sin(i*17)
   mesh(column,pipe([V(0,-.097,0),V(.004,-.057,wobble),V(-.005,.037,-.005),V(0,.098,0)],.0038,7,20),bone)
   for(let y of [-.062,.02,.054])ball(column,vein,.0,y,wobble,.0041,.002,.004)
   if(i%4===1)for(let j=0;j<6;j++)box(column,dark,0,-.025+j*.007,-.006,.022,.002,.003)
  },.087)
  around(room,3,.086,(column,i)=>{
   mesh(column,pipe([V(.004,-.098,0),V(-.003,-.034,.003),V(.003,.037,-.003),V(0,.096,0)],.0033,7,25),pearl)
   for(let y of [-.074,.072])drum(column,vein,0,y,0,.0042,.006,16)
  },PI+.56)
  const eye=group(room,.005,-.004,-.129)
  for(let k=0;k<4;k++)mesh(eye,new T.TorusGeometry(.052+k*.002,.0014,8,56),[pearl,vein,pearl,bone][k],0,0,-.001*k)
  for(let j of [-1,1])mesh(eye,pipe([V(.043*j,-.084,.072),V(.039*j,-.035,.04),V(.04*j,-.036,0),V(.042*j,-.083,0)],.00175,7,22),pearl)
  for(let i=0;i<38;i++){
    let a=TAU*rand(),q=.100+rand()*.038,r=.001+rand()**3*.002
    ball(room,i%4?bone:vein,q*sin(a),-.092,q*cos(a),r,r*.79,r)
  }
  // An asymmetric vascular panel wraps the far wall, leaving the inspection side clear.
  let panel=arc(graft,caul,.133, .001,.193,.851,TAU-1.702,100);panel.renderOrder=7
  const vessel=arc(graft,glass,.059,.0,.15,0,TAU,110);vessel.renderOrder=8
  let miniature=group(room)
  for(let j of [-1,1]){
    let c=group(miniature,j*.102,-.055,-.035)
    box(c,vein,0,0,0,.033,.062,.057);box(c,bone,0,.036,0,.037,.009,.061)
    for(let i=0;i<4;i++)box(c,dark,-.016*j,-.02+i*.014,0,.005,.007,.05)
  }
  batch(room)
  this.bead=group(graft)
  const light=group(this.bead,.078,0,0)
  mesh(light,pipe([V(.004,.095,0),V(.008,.046,0),V(.002,-.02,.005),V(0,-.094,0)],.0028,9,20),vein)
  for(let j of [-1,1]){drum(light,bone,.004,j*.057,.003,.006,.009,13)}
  ball(light,bead,-.001,.002,.0,.0047,.054,.0049)
  for(let i=0;i<9;i++)ball(light,bead,.003,.009*i-.039,.004,.00165,.0028,.0017)
  batch(light)
  const curled=this.curled=group(graft)
  this.bearer=black
  black.bumpMap=u.mapBio.value
  black.bumpScale=.00026
  const crown=ball(curled,black,-.009,.022,.009,.015,.018,.016)
  // The figure only resolves as a soft shape at normal scale. The slow
  // approach in Second Breath exposes the sutures over its small vault.
  let cortex=crown.geometry.attributes.position
  for(let i=0;i<cortex.count;i++){
    let x=cortex.getX(i),y=cortex.getY(i),z=cortex.getZ(i)
    const furrow=.021*bell(x+.04*sin(6*y+2*z),0,.075)+.012*bell(y+.13*sin(2*x+1.51),.48,.061)
    const r=1.-furrow+.013*sin(12*y+4*z)*cos(6*x)+.006*sin(12*x+y*22)
    cortex.setXYZ(i,x*r*(1.+.093*y),y*r,z*r)
  }
  crown.geometry.computeVertexNormals()
  mesh(curled,pipe([V(-.008,.01,.004),V(-.02,.0,-.008),V(-.016,-.023,-.018),V(.0,-.036,-.007),V(.009,-.019,.011),V(.006,-.007,.007)],.009,10,30),black)
  for(let i=0;i<6;i++)mesh(curled,pipe([V(-.013,-.017+i*.0045,-.011),V(-.028,-.012+i*.0041,-.001),V(-.022,-.006+i*.0038,.009)],.00135,5,11),dark)
  this.arm=group(curled,-.013,.002,.006)
  mesh(this.arm,pipe([V(),V(.012,-.013,.012),V(.024,-.004,.024),V(.028,.003,.041)],.0033,8,20),black)
  for(let i=-2;i<=2;i++)mesh(this.arm,pipe([V(.027,.003,.04),V(.03+.002*i,.007,.044),V(.03+i*.004,.016-.001*Math.abs(i),.045)],.0009,6,10),black)
  this.replicaEyes=eyeBatch(graft,u,1,36,1)
  this.tethers=new Braid(g,28,28,.0025,vein)
  this.pins=Array.from({length:28},(_,i)=>{let a=i*TAU/28
    return {a,base:V(.136*sin(a),i%2===0?.097:-.097,.136*cos(a)),p:V(),q:V()}
  })
 }
 update(s){
  const r=this.graft,{f,t}=s
  r.visible=this.tethers.obj.visible=f>408&&s.flatten<.93&&!s.hideCuff&&s.incident==null
  if(!r.visible)return
  r.position.set(-.034+.009*sin(t*.5),-.007+.013*cos(t*.73),.047+s.lean)
  r.rotation.y=.15+.141*sin(t*.25);r.rotation.z=.079*sin(t*.65)
  const grow=Math.max(.0001,smooth(408,426,f)*(1.-s.flatten))
  r.scale.setScalar(grow);r.updateMatrixWorld()
  this.bead.rotation.y=.69+.59*sin(t*.39)
  this.arm.rotation.x=-.81*gate(590,595,599,602,f)*(s.answer!=null?1:0)
  this.arm.rotation.y=1.*gate(595,598.67,600,604,f)*(s.answer!=null?1:0)
  if(s.after){
   const {a,flash}=s.after
   this.arm.rotation.x+=-.189*gate(1,9,24,39,a)+.038*flash*gate(3,6,28,34,a)+.074*gate(49,54,55.62,57,a)
   this.arm.rotation.y+=.107*gate(6,17,51,56.1,a)-.19*gate(56,57,60,67,a)
  }
  this.bearer.roughness=.31+.194*smooth(615,624,f)
  this.curled.rotation.z=.05*sin(t*1.71)
  this.arm.updateWorldMatrix(true,false)
  let M=new T.Matrix4().makeScale(.014,.013,.011).setPosition(.0,.019,.042)
  this.replicaEyes.put(0,M,s.discovery?1:0,.12,1,.58);this.replicaEyes.done();this.replicaEyes.inst.visible=!!s.discovery
  this.pins.forEach(({a,base,p,q},i)=>{
   p.copy(base).applyMatrix4(r.matrixWorld)
   // The ribbon has rolled by pi; the original outside now faces the opening.
   let angle=Math.atan2((i%2?-.38:.41)+.052*cos(a*3),sin(a))
   this.rig.at(angle+.043*cos(11*a),.41*cos(a),1.031,q)
  })
  this.tethers.update((p,i,v)=>{
    const {p:a,q:b}=this.pins[i],arch=sin(v*PI)
    p.lerpVectors(a,b,v)
    p.y+=arch*(.012*sin(13*i+t*.37+v*3)-.015)
    p.z+=arch*(.021*sin(i*11+v*4)-.007)
  },(i,v)=>grow*(.52+.61*sin(16*i)**2+.31*v+.29*cos(15*i+4*v)))
 }
}

import {reel} from './director.js?v=70'
import {T,V,tau,pi,cos,sin,group,instances,obj,glow,material,ring,lamp,shader,smooth} from './atelier.js?v=70'
import {memory} from './witnesses.js?v=70'

// Metallic brocade, with the hem moving more freely than the yoke. Phase
// follows the wearer, not the camera. The stitching contracts in the distance.
export function brocade(u,hero=false){
 return shader(u,`
 varying vec2 weave;varying vec3 w;varying vec3 tint;
 void main(){
 vec3 p=position;vec4 root=vec4(0.,0.,0.,1.);
 tint=vec3(.041,.075,.099);
 #ifdef USE_INSTANCING
 root=instanceMatrix[3];
 #endif
 #ifdef USE_INSTANCING_COLOR
 tint=instanceColor;
 #endif
 float seed=dot(root.xz,vec2(12.23,31.881));
 float f=1.-ramp(.0,.25,p.y);
 float rip=sin(seed+t*3.1-.53*p.y*13.+p.x*55.);
 p.z+=f*(.011*rip+.023*sin(t*1.7+seed));
 p.x+=.013*f*sin(t*2.7+seed+p.z*39.);
 weave=uv;
 vec4 P=vec4(p,1.);
 #ifdef USE_INSTANCING
 P=instanceMatrix*P;
 #endif
 w=(modelMatrix*P).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
 }`,`
 varying vec2 weave;varying vec3 w;varying vec3 tint;
 void main(){
 vec3 N=normalize(cross(dFdx(w),dFdy(w)));
 vec3 L=normalize(vec3(-.46,.68,-.59)),V=normalize(cameraPosition-w);
 float y=weave.y;
 float aa=sat(1.-fwidth(weave.x)*31.);
 float k=weave.x*50.265;
 float stripe=abs(fract(weave.x*4.)-.5);
 float line=abs(y-.165-.034*cos(k*3.));
 float stitch=max(ramp(.016,.006,line),max(ramp(.027,.011,stripe),ramp(.013,.003,abs(y-.09))));
 stitch+=.46*pow(sat(.5+.5*cos(k*27.)),3.)*ramp(.3,.12,abs(y-.51));
 vec3 base=mix(tint,vec3(.79,.387,.095),sat(stitch)*aa);
 float rim=pow(sat(1.-abs(dot(N,V))),3.);
 float day=1.-ramp(12.,24.,t);
 vec3 colour=base*(.24+.26*day+1.23*sat(dot(L,N)))*(.69+.32*sin(k*1.38+y*.56));
 colour+=(vec3(.8,.34,.083)*day+vec3(.07,.19,.27))*rim*.47;
 colour+=vec3(.074,.022,.004)*sat(N.y);
 float depth=ramp(.5,23.,length(cameraPosition-w));
 gl_FragColor=vec4(mix(colour,mix(vec3(.019,.015,.036),vec3(.54,.19,.09),day),depth*.41),1.);
 `,{side:T.DoubleSide})
}
export function mantle(){
 const robe=new T.LatheGeometry([[.071,0],[.063,.034],[.029,.167],[.039,.218],[.048,.237],[.028,.264],[.017,.27]].map(([x,y])=>new T.Vector2(x,y)),24)
 const rp=robe.attributes.position
 for(let i=0;i<rp.count;i++){
 let x=rp.getX(i),z=rp.getZ(i),y=rp.getY(i),a=Math.atan2(z,x),s=1+.105*cos(11*a+y*5)
 rp.setXYZ(i,x*s*1.24,y,z*s-.043*smooth(y,.24,0))}
 robe.computeVertexNormals()
 return robe
}
export function witness(scene,robe,u){
 const root=group(scene,.304,.108,20),cloak=obj(root,robe,brocade(u))
 cloak.scale.set(1.71,1.42,1.59)
 const gold=material(0xcf9049,.8,.32),cream=material(0xe1c9ac,.42,.49),jet=material(0x091723,.53,.26),brass=material(0x7c3d24,.83,.33)
 const jewelled=glow(0xffd481),gem=material(0x126c6b,.48,.13)
 const round=new T.SphereGeometry(1,36,24),cube=new T.BoxGeometry()
 function oval(p,m,x,y,z,a,b,c){
  let o=obj(p,round,m,x,y,z);o.scale.set(a,b,c);return o
 }
 const gorget=group(root,0,.325,0)
 for(let i=0;i<6;i++){
  let r=ring(gorget,.088-i*.0048,i%2?.006:.004,i%2?brass:gold)
  r.rotation.x=pi/2;r.position.y=i*.008
 }
 for(let i=0;i<3;i++){
  let arc=ring(gorget,.085+i*.012,.0023,gold)
  arc.rotation.x=1.15;arc.position.set(0,-.022*i,.004)
 }
 let head=group(root,0,.414,0)
 oval(head,jet,0,0,0,.075,.088,.071)
 oval(head,brass,0,-.017,.027,.068,.075,.054)
 // Convex ivory leaves run from the jaw to the top of the mask.
 let leaf=new T.SphereGeometry(1,20,12)
 instances(head,leaf,cream,15,(o,i)=>{
  let a=i/14*pi-pi/2
  o.position.set(.061*sin(a),-.006,.049*cos(a)+.012)
  o.scale.set(.0086,.084-.018*Math.abs(sin(a)),.023)
  o.rotation.set(.09,a,-.28*sin(a),'YXZ')
 })
 for(let side of [-1,1]){
  let ear=group(head,side*.073,0,0)
  ear.rotation.y=pi/2*side
  oval(ear,gold,0,0,0,.032,.032,.012)
  oval(ear,gem,0,0,.007,.022,.022,.008)
  ring(ear,.019,.002,gold).position.z=.013
  let vane=group(head,side*.073,0,-.01)
  vane.rotation.z=-side*.26
  oval(vane,gold,0,.049,0,.008,.089,.014)
  oval(vane,brass,0,.047,.006,.004,.07,.011)
  for(let j=0;j<3;j++){
   let drop=obj(ear,new T.CylinderGeometry(.0012,.0012,.091+j*.01,7),gold,(j-1)*.01,-.060,.01)
   oval(ear,j===1?jewelled:gold,drop.position.x,-.102-j*.005,.01,.0023,.005,.0023)
  }
 }
 const crest=group(head,0,.003,-.038)
 for(let j=0;j<3;j++)ring(crest,.104+j*.006,j===0?.004:.0014,j===1?brass:gold)
 instances(crest,cube,gold,57,(o,i)=>{
  let a=pi*(i-28)/60
  o.position.set(sin(a)*.113,cos(a)*.113,0);o.rotation.z=-a;o.scale.set(.0022,.016+.022*cos(a)**4*(i%4===0?1:.19),.0023)
 })
 const eye=group(head,0,.006,.071)
 oval(eye,jet,0,0,0,.058,.052,.023)
 for(let i=0;i<4;i++)ring(eye,.033+i*.005,i%2?.002:.003,i===2?cream:gold).position.z=.016-i*.001
 instances(eye,cube,brass,64,(o,i)=>{
  let a=tau*i/64;o.position.set(.041*cos(a),.041*sin(a),.018)
  o.rotation.z=a;o.scale.set(i%4?.008:.012,.0015,.003)
 })
 let pupil=group(eye,0,0,.023)
 oval(pupil,gem,0,0,0,.031,.031,.015)
 oval(pupil,jet,0,0,.012,.018,.018,.008)
 ring(pupil,.016,.0015,jewelled).position.z=.018
 oval(pupil,jewelled,-.006,.008,.019,.0033,.0033,.003)
 const hand=group(root,-.138,.309,.063)
 oval(hand,jet,.036,.006,-.036,.085,.024,.031).rotation.z=-.34
 obj(hand,new T.CylinderGeometry(.004,.005,.622,12),brass)
 for(let i=0;i<4;i++)oval(hand,gold,0,i*.007-.011,0,.014,.0035,.013)
 const fork=group(hand,0,.289,0)
 ring(fork,.036,.003,brass)
 ring(fork,.029,.0015,gold)
 oval(fork,jewelled,0,0,0,.008,.021,.008)
 // A discovered amber bearing unlocks a miniature folding astrolabe.
 const signal=group(fork),orbits=[]
 for(let j=0;j<3;j++){
  let node=group(signal)
  ring(node,.042+j*.009,.0019,j===1?brass:gold)
  oval(node,jewelled,.042+j*.009,0,0,.004,.004,.004)
  orbits.push(node)
 }
 const seal=instances(signal,cube,gold,24,(o,i)=>{
   const a=i*pi/12
   o.position.set(cos(a)*.058,sin(a)*.058,0);o.rotation.z=a;o.scale.set(i%4?.009:.018,.002,.002)
 })
 let light=lamp(scene,0xffc271,0,.27,.59,20.41,1.62)
 scene.userData.visitor={root,head,eye,pupil,hand,light,jewelled}
 return (t,camera)=>{
  root.visible=t<38
  let turn=smooth(t,4.94,7.21)
  let target=Math.atan2(camera[0]-.304,Math.max(.18,camera[2]-20))
  let face=pi+(target-pi)*turn
  let shoulders=pi-3.32*smooth(t,5.27,6.86)
  root.rotation.y=shoulders;head.rotation.y=face-shoulders
  head.rotation.x=.19*(1-turn)-.094*turn+.031*sin(t*4.1)
  head.rotation.z=-.089*smooth(t,6.84,7.65)
  pupil.scale.setScalar(1-.21*reel.signal)
  pupil.rotation.y=.24*u.gaze.value.x*u.gaze.value.z
  pupil.rotation.x=-.23*u.gaze.value.y*u.gaze.value.z
  let k=1-smooth(t,8.9,10.9)
  jewelled.color.copy(memory.tone).multiplyScalar(.48+2.76*turn*k+reel.signal*5.)
  root.scale.setScalar(1-smooth(t,32,37));light.intensity=.145*turn*k
  const answer=Math.max(reel.signal,(memory.seen&2)?smooth(t,6.15,7.54)*(1-smooth(t,8.81,9.41)):0)
  hand.rotation.z=.189*answer;hand.position.y=.309-.077*answer
  fork.rotation.y=t*.43+answer*(pi-t*.43)
  signal.visible=answer>.01
  signal.scale.setScalar(.59+.71*answer)
  seal.rotation.z=-t*.49
  for(const [i,orb] of orbits.entries()){
   orb.rotation.set((i-1)*.92*answer,.59*sin(t*1.72+i),t*(i%2?.75:-1.33)+i)
  }
 }
}

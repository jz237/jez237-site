import {Perfusion} from './perfusion.js'
import {T,V,PI,TAU,sin,cos,seed,mesh,group,pipe,clamp,mix,smooth,bell,common,U} from './core.js'
import {chamberShell} from './cut.js'
import {SEAM,BROW} from './rig.js'
import {std,basic} from './set.js'
export const HEARTS=[[2.07,1.42,.68],[3.015,1.14,.72],[4.125,1.55,.68]]
export function muscle(u,kind){
 return new T.ShaderMaterial({uniforms:{...u,...U({kind,pump:0,loss:0})},side:T.DoubleSide,vertexShader:`
 uniform float kind,pump,time;
 varying vec3 P,N;
 varying vec2 st;
 void main(){
 vec3 p=position;

 P=(modelMatrix*vec4(p,1.)).xyz;N=mat3(modelMatrix)*normal;st=uv;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,fragmentShader:`
 ${common}
 uniform float kind,pump,opacityBody,loss;
 varying vec3 P,N;varying vec2 st;
 void main(){
 vec3 v=normalize(cameraPosition-P),n=normalize(mix(normalize(N),normalize(cross(dFdx(P),dFdy(P))),.76));if(dot(n,v)<0.)n=-n;
 vec3 tex=texture2D(mapBio,st*.69).rgb;
 float fold=.5+.5*cos(st.x*100.53+1.3*sin(st.y*9.42));
 vec3 c=kind<.5?vec3(.606,.127,.009)*(.71+pump*1.28):mix(vec3(.27,.069,.027),vec3(.87,.52,.34),fold);
 vec3 tiny=texture2D(mapBio,st*2.17).rgb;
 c=mix(c,vec3(.081,.018,.007),sat(1.35*tex.r+.71*tex.b+tiny.r*.61));
 c*=.77+tex.g*.59+.24*noise(st*24.);
 c+=vec3(.21,.056,.003)*pow(sat(1.-abs(dot(n,v))),2.);
 c*=.51+.32*tex.g+.51*sat(dot(n,normalize(lamp-P)))*lit+.18*white;
 c+=glint(P,n,v,.035)*.46+vec3(.264,.077,.021)*pow(1.-sat(dot(n,v)),2.);
 if(abs(kind)<.5){
  vec3 F=texture2D(mapBio,st*5.73).rgb;
  float fleck=noise(st*34.+.36*F.bg)*.59+noise(st*9.+.28*tiny.gb)*.43;
  float depth=abs(dot(n,v));
  float lum=sat(dot(n,normalize(lamp-P))*.53+.46)*lit;
  c*=vec3(.71,.686,.712)*(.39+.49*fleck+.46*lum);
  c+=vec3(.28,.116,.009)*(.26+.64*pump)*pow(depth,2.)*(.39+fleck);
  c=mix(c,vec3(.071,.012,.003),sat(.74*F.r+.49*F.b+.26*tiny.b));
  c+=glint(P,n,v,.036)*(.18+.31*F.g);
 }
 if(kind<-.5){
  float jac=1.-abs(dot(v,n));
  float mark=texture2D(mapBio,st*vec2(7.13,2.15)).r;
  float tendon=noise(st*vec2(44.,11.));
  c*=vec3(.185,.162,.119)*(.23+.63*tendon+.97*sat(dot(n,normalize(lamp-P))));
  c=mix(c,vec3(.032,.005,.002),sat(tex.r+.6*mark+.18*jac));
  c+=glint(P,n,v,.061)*.196+vec3(.14,.028,.003)*sat(pump+.13)*(.35+.45*tex.g);
 }
 c=mix(c,vec3(.054,.091,.097)*(.56+tex.g+.51*fold)+glint(P,n,v,.029)*.34,loss);
 if(flatMode>.5)c=vec3(.37+.24*n.y);
 if(opacityBody<.999&&hash(floor(gl_FragCoord.xy))>opacityBody)discard;
 gl_FragColor=vec4(c,1.);
 }`})
}
export class Organs{
 constructor(g,u,rig,vessels){
  this.rig=rig;this.u=u;this.vessels=vessels
  this.hearts=HEARTS.map(()=>mesh(g,chamberShell(),muscle(u,0)))
  this.net=new Perfusion(g,rig,HEARTS,this.hearts,vessels)
  this.reverse=new T.InstancedMesh(new T.SphereGeometry(1,18,12),std(0xe79938,.081,.23,{emissive:0xb15c19}),11)
  this.reverse.frustumCulled=false;g.add(this.reverse)
  this.sacs=[0,1].map(()=>mesh(g,chamberShell(1),muscle(u,1)))
  const hooks=pipe([V(-.016,-.003,-.006),V(-.011,.002,.01),V(0,.004,.014),V(.009,.003,.01),V(.014,0,0)],.0025,9,20)
  const pearl=std(0xe0cbb1,.48,.22)
  this.sutures=new T.InstancedMesh(hooks,pearl,30);g.add(this.sutures);this.sutures.frustumCulled=false
  this.valves=new T.InstancedMesh(new T.TorusGeometry(.009,.0032,12,24),std(0x9c5543,.19,.2),13);g.add(this.valves);this.valves.frustumCulled=false
  this.dots=new T.InstancedMesh(new T.SphereGeometry(.00275,8,6),std(0x431b12,.28,.26),152);this.dots.frustumCulled=false;g.add(this.dots)
  this.leader=mesh(g,new T.SphereGeometry(.009,18,12),basic(0xff9229,2.27))
 }
 update(s){
  let m=new T.Matrix4(),rig=this.rig
  this.hearts.forEach((h,i)=>{
    let e=rig.basis(...HEARTS[i]),beat=s.beats[i]
    h.position.copy(e.p);h.quaternion.setFromRotationMatrix(m.makeBasis(e.x,e.y,e.z))
    h.rotation.z+=.255*sin(i*9+.75)
    h.scale.set(.083*(1.-.21*beat),.122*(1.+.09*beat),.066*(1.-.19*beat))
    const loss=i===1?s.heatLoss||0:0
    h.scale.x*=1-.27*loss;h.scale.z*=1-.32*loss
    h.material.uniforms.loss.value=loss
    h.material.uniforms.pump.value=beat;h.updateMatrixWorld()
  })
  this.net.update(s)
  const impulse=[84,89,96].reduce((a,b)=>Math.abs(a-s.f)<Math.abs(b-s.f)?a:b)
  const age=s.f-impulse;this.reverse.visible=Math.abs(age)<1.7
  if(this.reverse.visible){
   for(let i=0;i<11;i++){
     let a=SEAM-clamp((age+.93-.036*i)*.59,0,1)*.69+.31
     let p=rig.at(a,BROW+.008*cos(i*7),1.038)
     let r=.00001+.011*(1.-i/12)*bell(age,.0,.89)
     m.makeScale(r,r*1.09,r*.76).setPosition(p);this.reverse.setMatrixAt(i,m)
   }
   this.reverse.instanceMatrix.needsUpdate=true
  }
  this.sacs.forEach((h,i)=>{
    let e=rig.basis(i?.842:5.85,1.76,.72),v=s.inflate
    h.position.copy(e.p);h.quaternion.setFromRotationMatrix(m.makeBasis(e.x,e.y,e.z))
    h.scale.set(.054+.070*v,.085+.044*v,.048+.079*v).multiplyScalar(.015+.985*s.breathGrowth);h.updateMatrixWorld()
  })
  for(let i=0;i<30;i++){
    let side=i%2?1:-1,j=Math.floor(i/2),a=SEAM+(j-7)*.045
    let free=smooth(j/19,j/19+.22,s.unzip)
    let d=.098+.32*free+.26*s.blister*bell(j,7,3)+.074*bell(j,7,3)*s.eye
    let e=rig.basis(a,BROW+side*d,1.014+.065*free+.057*s.seamPulse)
    m.makeBasis(e.x,e.y,e.z).multiply(new T.Matrix4().makeRotationY(side*(.02+.93*free))).scale(V(side,1,1)).setPosition(e.p)
    if(side<0)m.multiply(new T.Matrix4().makeScale(1,-1,1))
    this.sutures.setMatrixAt(i,m)
  }
  for(let i=0;i<13;i++){
    let e=rig.basis(SEAM+(i-6)*.055,BROW+.64,1.01)
    let open=clamp(s.inflate+.37*sin(s.t*4-i*.81)*s.inflate+.67*s.seamPulse)*(1.-s.closure*(.86+.12*cos(i*.457)))
    m.makeBasis(e.x,e.y,e.z).scale(V(.1+open,.92,.75).multiplyScalar(.14+.86*s.breathGrowth)).setPosition(e.p)
    this.valves.setMatrixAt(i,m)
  }
  for(let i=0;i<152;i++){
    let pos=rig.at(...this.vessels[i%7]((i*.618034+s.flow*.007)%1))
    this.dots.setMatrixAt(i,m.makeTranslation(...pos))
  }
  this.leader.position.copy(rig.at(...this.vessels[1](s.stream)))
  this.leader.visible=s.scan
  for(let part of [this.sutures,this.valves,this.dots])part.instanceMatrix.needsUpdate=true
 }
}

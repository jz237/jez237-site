// An open-ended, vascular side channel; the camera and the shell share a spline.
import {Batch,U,T,V,tau} from './fiber.js'
import {clamp,smooth,mix} from './memory.js'
const duct=new T.CatmullRomCurve3([[-.694,.312,.585],[-.61,.339,.47],[-.523,.352,.38],[-.459,.371,.273],[-.393,.389,.173],[-.294,.378,.098],[-.218,.352,.032]].map(a=>V(...a)))
function polar(s,a,r){
 let p=duct.getPoint(s),t=duct.getTangent(s),b=t.clone().cross(V(0,1,0)).normalize(),n=b.clone().cross(t)
 return p.addScaledVector(b,r*Math.cos(a)).addScaledVector(n,r*Math.sin(a))
}
export function canal(scene){
 let batch=new Batch(scene),seed=25777,rand=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296)
 let radius=(u,a)=>.084+.008*Math.sin(a*4+u*14)+.006*Math.cos(u*35-a*2)+.008*Math.sin(a+u*17)
 for(let i=0;i<144;i++){
 let a=tau*i/144,f=rand(),pts=[]
 for(let j=0;j<=35;j++){
 let s=j/35,angle=a+.55*Math.sin(4*s)+.046*Math.sin(s*14+f*3)
 pts.push(polar(s,angle,radius(s,angle)+f*.008).toArray())
 }
 batch.tube(pts,.0011+rand()**2*.0036,32,1,84,6,f,.06+rand()*.14)
 }
 for(let i=0;i<47;i++){
 let a=rand()*tau,d=.01+.95*rand(),pts=[]
 for(let j=0;j<=44;j++){
 let u=j/44,t=a+u*4.28,s=d+.016*Math.sin(6*u+a)
 pts.push(polar(clamp(s),t,radius(s,t)*.95).toArray())
 }
 batch.tube(pts,.00076+rand()*.0019,33,1,66,5,d,.12)
 }
 for(let i=0;i<83;i++){
 let u=rand(),a=tau*rand()
 for(let j=0;j<6;j++){
 let pts=[]
 for(let n=0;n<=7;n++){
 let s=n/7,y=clamp(u+s*.066)
 pts.push(polar(y,a+.42*s+j*.031,radius(y,a)*(.94-.24*Math.sin(s*1.93))).toArray())
 }
 batch.tube(pts,.00063,34,1,13,4,u,.32)
 }}
 batch.flush()
}
export function pilot(t,cam,look,o){
 let w=smooth(40,44.7,t)*smooth(65,57,t)
 if(w<=0||o.free||o.stable)return 0
 let s=(t-45)/9
 let p=duct.getPoint(clamp(s)),d=duct.getTangent(clamp(s))
 if(s<0)p.addScaledVector(d,s*.66)
 if(s>1){
 let v=smooth(54,59,t)
 p.addScaledVector(d,.116*v)
 p.x+=.53*v;p.y+=.22*v;p.z+=.46*smooth(55,60,t)
 }
 let target=duct.getPoint(clamp(s+.19))
 if(s>.81)target.addScaledVector(duct.getTangent(1),(s-.81)*.68)
 if(s<-.19)target.addScaledVector(d,(s+.19)*.66)
 target.lerp(V(-.155,.336,-.11),smooth(51,54.2,t))
 cam.position.lerp(p,w);look.lerp(target,w)
 return w
}
// Three families of translucent grazers. Their sails, gills and stalks are
// cut from a parametric sheet; flexion happens in the vertex shader.
export function shoal(scene){
 let items=[],seed=94,R=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296)
 for(let species=0;species<3;species++){
 let geometry=new T.PlaneGeometry(1,1,44,25)
 let shader=new T.ShaderMaterial({uniforms:{...U,kind:{value:species}},side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
 vertexShader:`uniform float time,kind;varying vec2 q;varying vec3 p;
 void main(){
 q=uv;float u=uv.y,a=uv.x*6.283185;
 float breathe=sin(time*1.32+modelMatrix[3].x*47.+3.*u);
 float r=.49*sqrt(max(0.,1.-u*u))*(1.+.1*cos(a*9.+u*3.)+.15*breathe);
 float h=u*.94-.44+.075*cos(9.*a)*pow(1.-u,3.);
 if(kind==1.){r*=.65+.28*cos(a*6.+u*4.);h*=1.44;}
 if(kind==2.){r*=.22+.63*sin(3.14159*u);h*=1.8;}
 vec3 x=vec3(r*cos(a),h,r*sin(a));
 x.x+=.13*breathe*(1.-u);x.z*=.76;
 p=(modelMatrix*instanceMatrix*vec4(x,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,fragmentShader:`varying vec2 q;varying vec3 p;uniform float time,kind,flash;
 void main(){
 vec3 n=normalize(cross(dFdx(p),dFdy(p)));
 float rim=pow(1.-abs(dot(n,normalize(cameraPosition-p))),1.8);
 float a=q.x*6.283185,y=q.y;
 float lace=pow(abs(cos(a*9.+y*2.9)),26.);
 float rib=pow(abs(cos(y*31.+1.45*sin(a*9.+y*3.)+time*.6)),14.);
 float foot=exp(-21.*y);float cell=exp(-32.*abs(y-.68))*lace;
 vec3 color=mix(vec3(.13,.035,.094),vec3(.36,.69,.81),rim+.21*rib);
 color+=vec3(1.,.5,.14)*(foot+.27*lace+cell)*(.84-.43*flash);
 gl_FragColor=vec4(color,min(.87,.075+rim*.46+lace*.23+rib*.12+foot*.58+cell));
 }`})
 let count=[27,40,53][species],group=new T.InstancedMesh(geometry,shader,count)
 group.frustumCulled=false;scene.add(group)
 let homes=[]
 for(let i=0;i<count;i++){
 let center=species===0?polar(.04+.9*R(),R()*tau,.025+.042*R()):species===1?V(1.45+5*R(),-.29+3.05*R(),.17+R()*.41):V(-3+19*R(),-7+11*R(),-2.84+R())
 homes.push({center,size:[.011,.083,.114][species]*(.46+R()),a:R()*tau})
 }
 items.push({group,homes,species})
 }
 let scratch=new T.Object3D()
 return (t,sim,o)=>{
 for(let {group,homes,species} of items){
 let w=[smooth(39,45,t)*smooth(62,54,t),smooth(98,119,t)*smooth(196,181,t),smooth(185,203,t)*smooth(262,246,t)+smooth(315,337,t)*smooth(378,358,t)][species]
 if(o.free&&o.distance<14)w=Math.max(.62,w)
 group.visible=w>.003
 if(!group.visible)continue
 for(let [i,{center,size,a}] of homes.entries()){
 let phase=sim*.44+a*3.,d=center.distanceTo(U.feeler.value)/size,approach=U.mood.value.x*Math.exp(-d*.09)
 scratch.position.copy(center)
 scratch.position.x+=size*Math.sin(phase)*1.6
 scratch.position.y+=size*Math.cos(phase*.72+a)*2.1
 scratch.position.lerp(U.feeler.value,approach*(.56-U.mood.value.y*1.5))
 scratch.rotation.set(Math.sin(phase)*.58,a+sim*.25,Math.cos(phase+a)*.68)
 scratch.scale.setScalar(size*w*(1.+.1*Math.sin(phase)))
 scratch.updateMatrix();group.setMatrixAt(i,scratch.matrix)
 }
 group.instanceMatrix.needsUpdate=true
 }}
}
// Bent cilia cue the exit; their motion anticipates a nearby fingertip.
export function nurseries(scene){
 let b=new Batch(scene)
 for(let [x,y,z,r,id] of [[-.154,.342,-.108,.058,1],[2.07,1.22,-.38,.21,2],[4.59,.69,-.49,.3,3],[5.82,1.33,-.44,.23,4],[10.55,.04,-.35,.37,8],[13.55,.73,-.51,.29,8]]){
 for(let j=0;j<38;j++){
 let f=j/38,a=f*tau,h=.75+.17*Math.sin(a*7)+.24*Math.cos(a*4)
 let pts=[]
 for(let l=0;l<=20;l++){
 let s=l/20,d=r*(.03+Math.sin(s*1.99)*(.54+s*.22))*(.8+.27*Math.sin(a*5))
 pts.push([x+d*Math.cos(a+s*1.5),y+d*Math.sin(a+s*1.5),z+(s-.5)*r*1.74*h])
 }
 b.tube(pts,r*.038,31,id,22,6,f,.16+.09*Math.cos(a))
 let p=pts.at(-1)
 b.tube([p,[p[0],p[1],p[2]+r*.079],[p[0],p[1],p[2]+r*.18]],r*.058,31,id,12,7,f,.26,s=>Math.sqrt(Math.sin(s*Math.PI)))
 }
 }
 b.flush()
}

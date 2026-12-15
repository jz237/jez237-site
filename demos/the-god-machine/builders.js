import {flotilla} from './carriers.js?v=60'
import {district,processionFloor} from './city.js?v=60'
import {witness,brocade} from './witness.js?v=60'
import {T,V,tau,pi,cos,sin,shader,sky,smooth,rail,group,instances,obj,glow,material,ring,lamp,rng,clouds} from './atelier.js?v=60'
import {build} from './machine.js?v=60'
// A pilgrimage, told in time lapse. Everything on the causeway is geometry.
export function builders(scene,u){
 const r=rng(818),cube=new T.BoxGeometry(),base=group(scene),city=group(base),ritual=group(base)
 const slate=material(0x483a42,.77,.48),gold=material(0xc28a52),light=glow(0xffb65a),ivory=material(0xe1c792,.31,.52)
 const sun=new T.DirectionalLight(0xffac61,3.1);sun.position.set(-19,12,-21);scene.add(sun)
 const dawn=lamp(scene,0xff8e3e,270,-4,11,-4,26),aura=lamp(scene,0xe59d52,10,0,8,2,17)
 scene.fog=new T.FogExp2(0xb8765a,.038)
 sky(scene,u,`void main(){
 vec3 p=normalize(ray);
 float dark=ramp(11.,28.,t)-ramp(40.,51.,t)*.47+ramp(51.,59.,t)*.47;
 vec3 L=normalize(vec3(-.33,.36-.028*t+.55*ramp(37.,55.,t),-1.));
 float d=length(p-L);float streak=fb(vec3(p.xz*4.+.03*t,p.y*26.));
 vec3 c=mix(vec3(1.2,.47,.22),vec3(.055,.078,.187),ramp(.0,.78,p.y));
 c=mix(c,vec3(.007,.012,.053)+stars(p)*2.,dark);
 c+=vec3(1.,.51,.19)*(.013/(.003+d*d)+3.*ramp(.091,.087,d))*(1.-dark);
 c+=mix(vec3(.66,.27,.19),vec3(.1,.057,.18),dark)*ramp(.3,.74,streak)*(.9-.6*p.y);
 vec3 q=normalize(vec3(.4,.5,-1.));float moon=length(p-q);
 c=mix(c,vec3(.34,.169,.082)*(.24+.74*streak),ramp(.12,.117,moon)*ramp(.12,.09,length(p-q-vec3(.05,.04,0.)))*.64);
 gl_FragColor=vec4(c,1.);`)
 let terrain=obj(scene,new T.PlaneGeometry(150,150,252,252).rotateX(-pi/2),shader(u,`
 varying vec3 w;void main(){
 w=position;float d=length(w.xz);
 w.y=-.06+ramp(42.,54.,t)*1.86+ramp(13.,46.,d)*fb(w*.12)*12.+ramp(41.,53.,t)*1.22*sin(w.x*.32+w.z*.32+t*.36)*fb(w*.23);
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,`
 varying vec3 w;void main(){
 float wind=noise3(w*4.+t*.31);
 float dune=.5+.5*cos(w.z*34.+fb(w*1.56)*5.+w.x*6.);
 float dark=ramp(10.,22.,t)-ramp(40.,51.,t);
 vec3 col=vec3(.35,.174,.098)*(.34+wind*.43+.29*dune);
 gl_FragColor=vec4(mix(col,vec3(.44,.24,.184),ramp(22.,55.,length(w.xz)))*(1.-dark*.79),1.);`))
 let towers=[]
 for(let j=0;j<450;j++){
 let x=(r()>.5?1:-1)*(4.3+r()*34),z=r()*64-31
 if(Math.abs(x)<9&&z<6&&z>-6)continue
 let h=(2.5+r()**3*21)*Math.min(1,Math.abs(x)*.088)
 towers.push({x,z,h,w:.5+r()*1.39})
 }
 for(let side of [-1,1])for(let j=0;j<12;j++)towers.push({x:side*4,z:6+j*2.2,h:6-j*.28,w:.91})
 let stone=new T.CylinderGeometry(.64,.91,1,8)
 for(let j=0;j<5;j++)instances(city,stone,j===2||j===4?gold:slate,towers.length,(o,i)=>{
 let {x,z,h,w}=towers[i],b=[0,.41,.78,.8,.96,1][j]
 o.position.set(x,h*b,z);o.scale.set(w*(1-j*.17),h*[.89,.79,.065,.31,.32][j],w*(1-j*.17))})
 instances(city,new T.CylinderGeometry(.041,.57,1,8),gold,towers.length,(o,i)=>{
 let {x,z,h,w}=towers[i];o.position.set(x,h*1.12,z);o.scale.set(.44*w,.37*h,.44*w)})
 const windows=instances(city,cube,light,towers.length*22,(o,i)=>{
 let {x,z,h,w}=towers[i%towers.length],a=Math.floor(i/towers.length)*pi*.5,k=r()
 o.position.set(x+cos(a)*w*(.74-.28*k),h*k,z+sin(a)*w*(.74-.28*k));o.rotation.y=-a;o.scale.set(.13,.037,w*.42)})
 // Continuous arcades down the processional path.
 let arcade=group(city);for(let j=0;j<7;j++){
 let door=group(arcade,0,0,8+3.2*j);door.scale.y=1.74
 for(let i=0;i<2;i++)ring(door,4.04+i*.16,i?.14:.047,i?slate:gold)
 }
 const temple=group(city)
 for(let j=0;j<9;j++){let o=obj(temple,new T.CylinderGeometry(8-j*.39,8.38-j*.39,.24,12),j%3===0?gold:slate,0,j*.24,0);o.rotation.y=pi/12}
 let weather=district(scene,city,towers,u,arcade)
 const blocks=city.children.filter(x=>x.isInstancedMesh).map(b=>[b,b.instanceMatrix.array.slice()])
 let aged=false
 const crumbled=group(base)
 const RR=rng(5738)
 const ruin=instances(crumbled,cube,slate,320,(o,i)=>{
  let a=i*2.4,d=7+RR()*13,sz=.12+RR()**3*3.2
  o.position.set(d*cos(a),-.01,d*sin(a));o.scale.set(sz,sz*.63,sz*1.6);o.rotation.set(.46*RR(),a,.69*RR())
 })
 for(let j=0;j<3;j++){
  let hoop=ring(crumbled,4+j*.13,j%2?.14:.054,j%2?slate:gold)
  hoop.position.set(.4,-1,12);hoop.rotation.z=.42;hoop.rotation.x=.63
 }
 let dust=clouds(scene,u,6600,(a,i)=>a(53*RR()-27,RR()*14-3,RR()*23-.2,0xdeb176,.048,.63+RR()*.95,RR()),`
  p.x=mod(p.x+33.+t*(2.1+seed*3.8),54.)-27.;
  p.y+=sin(p.z*.81+t*1.94)*.57;
  b*=ramp(37.,43.,t)*ramp(50.,45.,t)*ramp(2.,8.,distance(p,cameraPosition));`)
 function erosion(t){
  let progress=smooth(t,38,53)
  if(progress>0||aged){
   for(let [b,A] of blocks){
    let live=b.instanceMatrix.array
    for(let i=0;i<A.length;i+=16){
     let x=A[i+12],h=A[i+13],z=A[i+14]
     let fall=smooth(t,37+Math.abs(x)*.18+z*.065,47+Math.abs(x)*.26+z*.073)
     let lean=fall*.29*(x>0?1:-1)
     for(let k=0;k<12;k+=4){
      live[i+k]=A[i+k]+A[i+k+1]*lean
      live[i+k+1]=A[i+k+1]*(1-.38*fall)
     }
     live[i+12]=x+h*lean;live[i+13]=h*(1.-.38*fall)-fall*25
    }
    b.instanceMatrix.needsUpdate=true
   }
  }
  aged=progress>0
  crumbled.position.y=-4.1+4.3*smooth(t,38,43)
  crumbled.visible=t>=37&&t<58;dust.visible=t>37&&t<50
 }
 let roadway=instances(base,cube,processionFloor(u),360,(o,i)=>{
 let k=i%10;o.position.set((k-4.5)*.73,.049,4+Math.floor(i/10)*.83);o.scale.set(.714,.098,.809)
 return i%3?0x9995aa:0xf2dcc5})
 instances(base,cube,gold,18,(o,i)=>{o.position.set((i%2?1:-1)*(1.28+Math.floor(i/2)*.263),.109,19);o.scale.set(i%3?.013:.064,.017,34)})
 // Hundreds of little robed silhouettes and lamps, slowly kneeling as the heart ascends.
 const people=Array.from({length:1200},(_,i)=>{
 let a=r()*tau,d=8+r()*11
 return i<680?[(i%2?1:-1)*(.46+r()*2.81),5+r()*25,.76+r()*.56]:[d*cos(a),d*sin(a),.89+r()*.51]
 })
 // Pleated mantles, hollow hoods and forked votive staves. Each array is one draw.
 const robe=new T.LatheGeometry([[.071,0],[.063,.034],[.029,.167],[.039,.218],[.048,.237],[.028,.264],[.017,.27]].map(([x,y])=>new T.Vector2(x,y)),24)
 const rp=robe.attributes.position
 for(let i=0;i<rp.count;i++){
 let x=rp.getX(i),z=rp.getZ(i),y=rp.getY(i),a=Math.atan2(z,x),s=1+.105*cos(11*a+y*5)
 rp.setXYZ(i,x*s*1.24,y,z*s-.043*smooth(y,.24,0))}
 robe.computeVertexNormals()
 const fabric=brocade(u),seer=witness(scene,robe,u)
 const population=[]
 function ranks(g,m,color){let a=instances(ritual,g,m,people.length,(o,i)=>color?.(i));a.frustumCulled=false;population.push(a);return a}
 const cloaks=ranks(robe,fabric,i=>[0x201b2c,0x723833,0x1f283b,0x272333,0xcdac83,0x332339][i%6])
 const faces=ranks(new T.IcosahedronGeometry(.039,1),fabric,i=>0x191325)
 const mask=ranks(new T.SphereGeometry(.033,8,6),gold)
 const braid=ranks(new T.TorusGeometry(.041,.0046,5,18).rotateX(pi/2),gold)
 const staff=ranks(new T.CylinderGeometry(.003,.004,.39,5),gold)
 const hand=ranks(new T.CylinderGeometry(.014,.019,.12,7).rotateZ(1.21),fabric,i=>0x271829)
 const candles=ranks(new T.OctahedronGeometry(.012),glow(0xffda8c))
 const crown=ranks(new T.TorusGeometry(.047,.003,4,18),gold)
 const umbra=ranks(new T.CircleGeometry(.1,12).rotateX(-pi/2),new T.MeshBasicMaterial({color:0x0a0410,opacity:.58,transparent:true,depthWrite:false}))
 let tmp=new T.Object3D
 function set(a,i,x,y,z,w,h,d,turn){
 tmp.position.set(x,y,z);tmp.rotation.y=turn;tmp.scale.set(w,h,d);tmp.updateMatrix();a.setMatrixAt(i,tmp.matrix)
 }
 // Pick up every part at the quarry, fly it into its own place in the assembled model.
 const shrine=group(scene),machine=build(shrine),parts=[],fleet=flotilla(shrine,machine)
 for(let batch of machine.sets){
 batch.userData.shared=true;batch.userData.original=true
 let A=batch.instanceMatrix.array
 for(let j=0;j<A.length;j+=16){
 let x=A[j+12],y=A[j+13],z=A[j+14],rad=Math.hypot(x,y)
 batch.geometry.boundingSphere||batch.geometry.computeBoundingSphere()
 let big=batch.geometry.boundingSphere.radius>3.3
 let at=big?17+r()*3:4+rad*2.07+1.7*r()+1.32*sin(Math.atan2(y,x)*3)
 parts.push([A,j,x,y,z,at,big?0:(r()>.5?-1:1)*(7+13*r()),big?-8:r()*16-8,new Float32Array(A.slice(j,j+12)),fleet.track(batch.userData.parts[j/16])])
 }}
 let cranes=group(scene)
 for(let s of [-1,1]){
 let g=group(cranes,s*7.24,0,-1.3)
 for(let y of [-.35,.35]){
 let p=obj(g,cube,gold,0,8,y);p.scale.set(.11,16,.11)}
 let boom=obj(g,cube,slate,-s*2.8,15.5,0);boom.scale.set(6,.18,.89)
 instances(g,cube,gold,23,(o,i)=>{o.position.set(0,.7*i,0);o.rotation.x=i%2?.777:-.777;o.scale.set(.083,1,.07)})
 for(let x of [1,3,5]){let wire=obj(g,cube,gold,-x*s,11.6,0);wire.scale.set(.024,7.75,.024)}
 }
 let braziers=instances(base,new T.CylinderGeometry(.08,.17,1,8),gold,28,(o,i)=>{o.position.set(i%2?1.39:-1.39,.43,6+Math.floor(i/2)*1.69)})
 let fires=clouds(base,u,1800,(add,i)=>{let j=i%28;add((j%2?1.39:-1.39)+r()*.11-.055,.94,6+Math.floor(j/2)*1.69,0xff9a2c,.68+r(),.071+r()*.068,r())},'float f=fract(t*.83+seed);p.y+=f*.36;p.x+=sin(t*3.+seed*17.)*.053;b*=(1.-f)*ramp(41.,39.,t);')
 let haze=clouds(scene,u,9400,(add,i)=>add(50*r()-25,r()*6,35*r()-10,0xf5b579,r(),r()*.21,r()),'p.x=mod(p.x+t*(2.+seed),50.)-25.;b*=.092*ramp(37.,50.,t);')
 return (t,motion,phase,aspect)=>{
 weather(t);erosion(t)
 let night=smooth(t,10,23)-smooth(t,40,52),abandon=smooth(t,37,50),loss=smooth(t,39,53),pull=smooth(t,44,61)
 scene.fog.color.set(0xc78868).lerp(new T.Color(0x151831),night).lerp(new T.Color(0x020510),pull)
 scene.fog.density=.035-.022*smooth(t,10,30)+.026*loss-.039*pull
 arcade.position.y=-8.5*smooth(t,15,24);city.position.y=-1.3+1.3*smooth(t,0,10);temple.position.y=-3*loss
 base.position.y=-11*pull;terrain.position.y=-90*pull
 city.visible=base.visible=terrain.visible=t<59
 sun.intensity=4.7*(1-night);scene.environmentIntensity=.59-.42*night+.48*pull
 dawn.intensity=320*(1-night);aura.intensity=(.35+night*1.27)*(.87+.13*sin(t*4))*190
 windows.visible=t>6&&t<40;light.color.set(0xffb65a).multiplyScalar(.68*(1-smooth(t,32,40)))
 cranes.scale.y=.001+smooth(t,6,11)*(1-smooth(t,22,29))
 ritual.visible=t<43
 if(ritual.visible){
 for(let i=0;i<people.length;i++){
 let [x,z,h]=people[i],march=Math.min(13,t)*.18,step=sin(t*5+i*.27)
 z-=march*smooth(z,5,13)
 if(z>19.15&&z<21.28&&x>0&&x<.86)x+=.64
 let k=h*(1-.31*smooth(t,23+z*.19,25+z*.19))*(1-smooth(t,35+i%6,37+i%6))
 let lean=.029*step;x+=lean*.27;let turn=Math.atan2(-x,-z)+.09*sin(t*.52+i)
 let dx=sin(turn),dz=cos(turn),sy=.11+Math.abs(lean)*.23
 set(cloaks,i,x,sy,z,h,k,h,turn)
 set(faces,i,x+.013*dx,sy+.283*k,z+.013*dz,h,1.23*h,h,turn)
 set(mask,i,x+.032*dx,sy+.28*k,z+.032*dz,.75*h,1.06*h,h,turn)
 set(braid,i,x,sy+.24*k,z,1.37*h,k,h,turn)
 let a=x+dz*.09*h+dx*.04,b=z-dx*.09*h+dz*.04
 set(staff,i,a,sy+.18*k,b,h,k,h,turn)
 set(hand,i,.5*(a+x),sy+.211*k,.5*(b+z),h,h,h,turn-.41)
 set(candles,i,a,sy+.389*k,b,h,2.3*h,h,turn)
 set(crown,i,x,sy+.29*k,z,h,1.43*h,h,turn)
 set(umbra,i,x+.057,.106,z+.19,.87*h,1,h*2.8,.29)
 }
 for(let o of population)o.instanceMatrix.needsUpdate=true
 }
 ritual.position.y=-1.8*smooth(t,36,42)
 shrine.position.set(0,8.3+smooth(t,22,31)*1.56+pull*8,0)
 shrine.scale.setScalar(.83);shrine.rotation.set(.07,-.18+.31*smooth(t,21,55),-.013*(t-32)*smooth(t,32,45))
 fleet.advance(t)
 for(let [a,j,x,y,z,at,start,end,original,crate] of parts){
 if(crate){
  a[j+12]=x+crate.x;a[j+13]=y+crate.y;a[j+14]=z+crate.z
  continue
 }
 let f=smooth(t,at,at+6),lift=smooth(t,at-1,at+3)
 for(let n=0;n<12;n++)a[j+n]=original[n]*Math.max(.00001,lift)
 a[j+12]=x+(start-x)*(1-f);a[j+13]=y+(-9-y)*(1-lift)+4*sin(f*pi);a[j+14]=z+end*(1-f)
 }
 for(let o of machine.sets)o.instanceMatrix.needsUpdate=true
 let view=rail(t,[[0,.08,.49,32,0,1.34,16,0],[3,.016,.52,24.3,.12,.91,16,-.021],[4.96,.04,.532,21.31,.26,.52,19.87,.029],[6.32,.067,.539,20.91,.285,.511,20,.001],[7.64,.087,.523,20.67,.30,.5,20,-.04],[8.6,.064,.535,20.59,.29,.506,20,-.02],[9.5,-.075,.67,20.3,.027,.68,19.53,.025],[11,.01,1.21,14.1,.06,3.4,4,.018],[12.4,-.64,3.1,10.1,.03,6,1.4,.04],[13.86,.21,4.43,6.81,.11,6.77,1.33,.05],[15.91,3.58,9.4,6.3,3.11,9.25,1.7,.09],[19,5.9,11,6.9,0,8,0,.24],[24,1.9,8,12,0,9.6,0,.07],[29,0,.61,16,0,7.8,0,0],[36,-2,2.6,22,0,7,0,-.06],[43,-6,8,17,0,8,0,-.09],[49,-4,11,18,0,10,0,-.04],[55,.18,19,20,0,17.9,0,0],[61,0,18.54,6.6,0,17.9,0,.14]])
 // Interpolate viewing direction independently of the long exit dolly.
 if(t>8.1&&t<12.1){
  let a=smooth(t,8.38,10.91)
  const s=smooth(t,8.1,8.61)*(1-smooth(t,11.05,12.1))
  const target=[.23*(1-a),-.029+.183*a,-.59-.19*a]
  for(let i=0;i<3;i++)view[i+3]+=(view[i]+target[i]-view[i+3])*s
 }
 seer(t,view);view[2]+=Math.max(0,1/aspect-1)*7*smooth(t,10,18);return view
 }
}

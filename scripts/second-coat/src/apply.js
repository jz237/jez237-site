// Dry application to a glass practice panel, in metres. A left-side tape hinge
// establishes register. Alternate vertical strokes with a small overlap at each turn.
import {T,V,group,box,line,mesh,bake,s,surface,shader,clamp,mix} from './stage.js'
import {actor,hold,frame,euler,local} from './anatomy.js'
import {noShadow} from './renderer.js'
const center=1.75,glass=12.835,width=.918,height=.896
const span=.168,step=.126,first=2+step*3,top=center+.45,low=center-.45
const start=324.47,period=1.006,pressure=.813
function pace(f){
 // A short acceleration and a steady run between the two soft reversals.
 const r=.16
 return f<=r?f*f/(2*r*(1-r)):f>=1-r?1-(1-f)*(1-f)/(2*r*(1-r)):(f-.5*r)/(1-r)
}
export function application(t){
 let time=clamp((t-start)/period,0,6.9999)
 let lane=Math.floor(time),phase=time-lane
 let progress=pace(clamp(phase/pressure)),shift=lane===6?0:s(pressure,1,phase)
 let up=lane%2
 let at=up?progress:1-progress
 let before=1-s(324.06,start,t),after=s(331.32,331.93,t)
 let lift=.0064*Math.sin(shift*Math.PI)+.076*before+.16*after
 let x=first-step*(lane+shift)+.042*before-.062*after
 let y=mix(low,top,at)-.074*before+.113*after
 // Moving air out at the edge. Only the return at the top/bottom moves across the panel.
 let tilt=mix(-.452,1.047,at)+.057*(up?1:-1)*Math.sin(progress*Math.PI)+.156*after
 let q=frame([0,Math.sin(tilt),Math.cos(tilt)],[1,0,0])
 const press=phase/pressure
 const force=s(.002,.15,press)*(1-s(.84,.998,press))
 const speed=force*(1-.05*Math.sin(23.6*progress)+.095*(up-.5))
 const w=Math.abs(Math.sin(tilt)),d=Math.cos(tilt)
 // Correct the pivot by the projection of the felt corners onto the pane normal.
 const pad=Math.max(.0012*w-.00005*d,.0031*w-.00075*d)
 return {x,y,q,lane,up,progress,phase,lift,before,after,at,t,force,speed,pad}
}
function squeegee(parent){
 const g=group(parent)
 // Local +Z is the working edge. The back has two molded rails and a shallow grip channel.
 const plastic=0x236295
 box(g,0,0,-.056,.0051,span-.004,.088,plastic,'enamel')
 for(let sgn of [-1,1]){
  box(g,.0026*sgn,0,-.078,.0016,span-.008,.009,0x5897b9,'enamel')
  for(let j=0;j<4;j++)box(g,.0032*sgn,0,-.061+.0061*j,.0015,span-.01,.0024,0x1b4f7c,'enamel')
  for(let j=0;j<3;j++)box(g,.00271*sgn,-.062+j*.062,-.032,.0007,.023,.001,0x337398)
  line(g,[[0,.083*sgn,-.012],[0,.083*sgn,-.05],[0,.083*sgn,-.095],[0,.081*sgn,-.098]],.0024,plastic,'enamel',12)
 }
 box(g,0,0,-.0085,.0055,span,.015,0x315171,'rubber')
 box(g,0,0,-.005,.0062,span,.0085,0xd1c3a4,'cloth')
 box(g,0,0,-.0009,.0024,span,.0017,0x857767,'cloth')
 bake(g)
 return g
}
const paperShader=()=>shader(`
uniform vec3 edgeAt;
void main(){
 vec3 n=gl_FrontFacing?normalize(N):-normalize(N);
 vec3 v=normalize(cameraPosition-P);
 float down=smoothstep(12.823,12.834,P.z);
 float sheen=.053*pow(1.-abs(dot(n,v)),2.1)+.088*pow(max(dot(reflect(-v,n),normalize(vec3(-.48,.68,-.48))),0.),11.);
 float textureFiber=(noise(st*vec2(713.,108.))-.5)*.053+(noise(st*573.)-.5)*.077;
 float strain=.88+.12*smoothstep(12.745,12.813,P.z);
 float grain=.75+.064*noise(st*421.);
 vec3 al=mix(vec3(.745,.655,.465),vec3(.57,.493,.365),down);
 // Pressure line, feathered penumbra behind the molded lip and shadow of the knuckles.
 vec2 delta=P.xy-edgeAt.xy;
 float width=max(0.,abs(delta.x)-.082);
 float line=length(vec2(width*1.3,delta.y));
 float contact=(1.-smoothstep(.001,.011,line))*.45+.22*(1.-smoothstep(.0,.049,line));
 float shade=.23*(1.-smoothstep(.012,.128,length(vec2(delta.x*1.7,delta.y+.031))));
 float occlusion=1.-(contact+shade)*edgeAt.z;
 gl_FragColor=vec4(fog(((al+textureFiber)*lightAt(n)*strain+sheen)*occlusion),grain-.215*down);
}`,{edgeAt:V(0,0,0)},{transparent:true,depthWrite:false})
function laminate(holder,art){
 let g=group(holder),nx=86,ny=46
 const layer=(w,h,mat)=>{
  let m=mesh(g,new T.PlaneGeometry(w,h,nx,ny),mat,0xffffff,0,0,0)
  const pos=m.geometry.attributes.position
  m.frustumCulled=false
  const coords=[]
  for(let i=0;i<pos.count;i++)coords.push([2-pos.getX(i),center+pos.getY(i)])
  return {pos,coords,m}
 }
 // Both layers use identical triangles. Differently sized grids intersect at the
 // moving curl and leave flashes of uncovered pigment. Only the UVs change scale.
 let vinyl=layer(width,height,surface('base',art)),sheet=layer(width,height,paperShader())
 const uv=vinyl.m.geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*width/.85,.5+(uv.getY(i)-.5)*height/.85)
 sheet.m.geometry.setAttribute('normal',vinyl.m.geometry.attributes.normal)
 noShadow.push(g)
 const edge=new Float32Array(ny+1)
 let flat=false
 function update(state){
  let {x,y,lane,up,progress,phase,before,t}=state
  const settled=t>331.36
  sheet.m.material.uniforms.edgeAt.value.set(x,y,1-s(.001,.047,state.lift??1))
  if(settled&&flat)return
  flat=settled
  for(let j=0;j<=ny;j++){
   const vertical=vinyl.coords[j*(nx+1)][1],front=first-lane*step
   const v=up?y-vertical:vertical-y
   const extent=phase>pressure?1:s(-.059,-.002,v)
   const old=lane===0?2+width*.5:first-(lane-1)*step-span*.5
   edge[j]=mix(old,front-span*.5,extent*(1.-before))
  }
  for(let i=0;i<vinyl.coords.length;i++){
   const [u,v]=vinyl.coords[i]
   const ahead=edge[Math.floor(i/(nx+1))]-u
   const free=settled?0:s(-.001,.116,ahead)
   const lift=free*(.018+.071*s(.08,.79,ahead)+.007*Math.sin(18*v+u*6+t*2)+.006*Math.sin(8*v-u*12))
   const ripple=.009*Math.exp(-Math.pow((ahead-.04)/.024,2))*free
   const z=glass-lift-ripple
   vinyl.pos.setXYZ(i,u+.006*free,v,z)
   sheet.pos.setXYZ(i,u+.006*free,v,z-.00093)
  }
  vinyl.pos.needsUpdate=sheet.pos.needsUpdate=true
  vinyl.m.geometry.computeVertexNormals()
 }
 return {g,update,vinyl,sheet}
}
export function mount(holder,art){
 const working=group(holder)
 const stock=laminate(working,art),card=squeegee(working)
 const installer=actor('vic',working)
 installer.g.position.set(2.335,.308,12.118)
 const hinge=group(working)
 // Side hinge and two pencil ticks for registration.
 box(hinge,2.464,center,12.831,.041,.987,.0018,0xe2cd96)
 for(let y of [1.282,2.218]){
  box(hinge,2.459,y,12.828,.039,.002,.0009,0x44413f)
  box(hinge,2.46,y,12.828,.002,.019,.0009,0x44413f)
 }
 bake(hinge)
 function pressurePass(t){
  const press=application(t)
  const {x,y,q,at,before,after,lift}=press
  const seat=V(x,y,glass-.00093-press.pad-lift)
  card.position.copy(seat);card.quaternion.copy(q)
  const offset=V(0,0,-.0785).applyQuaternion(q)
  const point=seat.clone().add(offset)
  let dx=x-2
  let dip=1-s(.01,.64,at),reach=s(.66,.991,at)
  // Wide, planted stance. Reach across the easel by shifting weight and letting the
  // shoulder rotate forward, then flex the knees to maintain pressure on the low run.
  const sidestep=s(327.415,329.77,t),left=s(329.17,329.91,t),right=s(327.43,328.17,t)
  installer.g.position.x=2.335-.137*sidestep
  installer.stand(t,{
   pelvis:[.438*dx,-.046-.071*dip-.036*Math.abs(dx),.012+.05*reach],
   heels:{l:{p:[.224+.137*(sidestep-left),.048*Math.sin(left*Math.PI),-.067],q:euler(0,.18)},r:{p:[-.183+.137*(sidestep-right),.05*Math.sin(right*Math.PI),.096],q:euler(0,-.17)}},
   tilt:[.253+.136*dip+.071*reach,-.131+.133*sidestep,-.55*dx+.021],
   head:[.062+(.5-at)*.73,-.446+.118*dx,.037],
   gaze:[.098*(.5-at),-.046,0],brow:.31,shrug_r:.13+.27*reach,busy:'r'
  })
  const grip=hold('card',local(installer.g,point),q,null,[-.42,-.83,-.66])
  installer.arm('r',grip);installer.finish()
  stock.update(press)
  installer.stroke=press
  return press
 }
 return {installer,stock,pressurePass,working,card,hinge}
}

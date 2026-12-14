// Dry application to a glass practice panel, in metres. A right-side tape hinge
// establishes register. Alternate vertical strokes with a small overlap at each turn.
import {T,V,group,box,line,mesh,bake,s,surface,shader,clamp,mix} from './stage.js'
import {actor,hold,frame,euler,local} from './anatomy.js'
import passes from './strokes.json'
import {noShadow} from './renderer.js'
const center=1.75,glass=12.835,width=.918,height=.896
const span=.168,step=.126,first=2-step*3,top=center+.45,low=center-.45
const start=324.47,period=1.006,pressure=.813
function pace(f){
 // A short acceleration and a steady run between the two soft reversals.
 const r=.16
 return f<=r?f*f/(2*r*(1-r)):f>=1-r?1-(1-f)*(1-f)/(2*r*(1-r)):(f-.5*r)/(1-r)
}
// Card centres from seven passes in a real vinyl installation. Retain the
// timing of the contact and use the transverse residual to shift the wrist,
// keeping the felt perpendicular to our vertical path on the glass.
function recorded(lane,f){
 const keys=passes[lane],k=f*(keys.length-1),i=Math.min(keys.length-2,Math.floor(k))
 const u=k-i,a=keys[i],b=keys[i+1],p=keys[Math.max(0,i-1)],n=keys[Math.min(keys.length-1,i+2)]
 return a.map((v,j)=>{
  const slope=(x,y)=>x*y<=0?0:2*x*y/(x+y)
  const m=slope(v-p[j],b[j]-v),w=slope(b[j]-v,n[j]-b[j])
  return .001*(mix(v,b[j],u*u*(3-2*u))+u*(1-u)*((1-u)*m-u*w))
 })
}
export function application(t){
 let time=clamp((t-start)/period,0,6.9999)
 let lane=Math.floor(time),phase=time-lane
 const run=clamp(phase/pressure)
 // Keep contact and release on the Foley marks. Vary where the effort
 // falls within a pass as the reach shortens across the window.
 const bias=[.058,-.031,.02,-.048,.036,-.016,-.055][lane]
 const fraction=run+bias*Math.sin(Math.PI*run)**2,trace=recorded(lane,fraction)
 let progress=mix(pace(fraction),trace[0],.67*s(0,.083,fraction)*(1-s(.917,1,fraction))),shift=lane===6?0:s(pressure,1,phase)
 let up=lane%2
 let at=up?progress:1-progress
 let before=1-s(324.06,start,t),after=s(331.32,331.93,t)
 let lift=.0064*Math.sin(shift*Math.PI)+.076*before+.1*after
 let x=first+step*(lane+shift)-.042*before+.062*after
 let y=mix(low,top,at)-.074*before+.113*after
 // Moving air out at the edge. Only the return at the top/bottom moves across the panel.
 let tilt=mix(-.271,1.047,at)+.056*Math.sin(at*Math.PI)+.057*(up?1:-1)*Math.sin(progress*Math.PI)+.506*after+.068*(up?1:-1)*Math.sin(2*Math.PI*fraction)*Math.sin(Math.PI*run)
 let q=frame([0,Math.sin(tilt),Math.cos(tilt)],[1,0,0])
 const press=phase/pressure
 const force=s(.002,.15,press)*(1-s(.84,.998,press))
 const speed=force*(.89+.13*Math.sin(Math.PI*progress)-.05*Math.sin(23.6*progress)+.095*(up-.5))
 return {x,y,q,lane,up,progress,phase,lift,before,after,at,t,force,speed,trace}
}
// An optional inspection lens moves with the felt, staying on the dry side.
export function edgeView(t){
 const {x,y,q,lift}=application(t)
 const edge=V(x,y,glass-.00093-lift)
 const eye=edge.clone().add(V(-.113,-.275,-.125).applyQuaternion(q))
 const focus=edge.clone().add(V(-.003,.008,-.048).applyQuaternion(q))
 return [eye.toArray(),focus.toArray(),32]
}
function squeegee(parent){
 const g=group(parent)
 // Local +Z is the working edge. The back has two molded rails and a shallow grip channel.
 const plastic=0x236295
 // Local coordinates in metres on the tool. Soft occlusion is centred on the
 // measured contact pads, including the opposing thumb on the back.
 const resin=shader(`
 uniform vec3 handle,across,pads[5];
 float pad(vec2 uv,vec2 point){
  vec2 d=(uv-point)*vec2(1.,.72);
  float small=dot(d,d);
  return .46*exp(-small*11345.)+.25*exp(-small*2230.);
 }
 void main(){
  vec3 n=gl_FrontFacing?normalize(N):-normalize(N);
  vec3 d=P-handle;
  vec2 p=vec2(d.x,dot(d,across));
  float shade=0.;
  for(int i=0;i<5;i++){
   vec3 offset=pads[i]-P;
   float weight=smoothstep(-.003,.004,dot(offset,n))*(1.-smoothstep(.011,.028,abs(dot(offset,n))));
   shade+=weight*pad(vec2(offset.x,dot(offset,across)),vec2(0.));
  }
  float palm=.33*exp(-dot(p-vec2(0.,-.092),p-vec2(0.,-.092))*405.);
  vec3 v=normalize(cameraPosition-P);
  float spec=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.12,.87,-.5)))),18.);
  float edge=pow(1.-abs(dot(n,v)),3.);
  float tooth=noise(p*2319.);
  vec3 light=C*lightAt(n)*(.86+.13*tooth)+vec3(.11*spec+.034*edge);
  gl_FragColor=vec4(fog(light*clamp((1.-palm)*(1.-shade),.22,1.)),1.);
 }`,{handle:V(),across:V(),pads:Array.from({length:5},()=>V())})
 g.gripLight=(c,q,worker)=>{
  for(const [i,f] of ['thumb','index','middle','ring','pinky'].entries()){
   const key=f+'_03_r'
   resin.uniforms.pads.value[i].copy(worker.end[key]).sub(worker.rest[key]).multiplyScalar(.61)
    .applyQuaternion(worker.ori[key]).add(worker.at[key]).applyQuaternion(worker.g.quaternion).add(worker.g.position)
  }
  resin.uniforms.handle.value.copy(c)
  resin.uniforms.across.value.set(0,0,1).applyQuaternion(q)
 }
 box(g,0,0,-.059,.0051,span-.004,.082,plastic,resin)
 for(let sgn of [-1,1]){
  box(g,.0026*sgn,0,-.078,.0016,span-.008,.009,0x5897b9,resin)
  for(let j=0;j<4;j++)box(g,.0032*sgn,0,-.061+.0061*j,.0015,span-.01,.0024,0x1b4f7c,resin)
  for(let j=0;j<3;j++)box(g,.00271*sgn,-.062+j*.062,-.032,.0007,.023,.001,0x337398,resin)
  line(g,[[0,.083*sgn,-.021],[0,.083*sgn,-.05],[0,.083*sgn,-.095],[0,.081*sgn,-.098]],.0024,plastic,resin,12)
 }
 bake(g)
 return g
}
// A collection of connected cross sections. The body and backing move together.
// At the other end the toe beds down against the pane. Load compresses the middle,
// bends the short unsupported lip back and widens the area in contact with the film.
function edging(parent){
 const parts=[],n=42
 const band=(rows,col,material,caps=true)=>{
  const geo=new T.BufferGeometry(),ix=[]
  const border=(n+1)*rows,uv=new Float32Array(2*(border+(caps?rows*2:0)))
  for(let j=0;j<rows;j++)for(let i=0;i<=n;i++){
   let a=j*(n+1)+i,b=a+n+1
   uv[a*2]=i/n;uv[a*2+1]=j/(rows-1)
   if(j+1<rows&&i<n)ix.push(a,b,a+1,b,b+1,a+1)
  }
  // Independent end vertices keep the soft edge round and the cut ends flat.
  if(caps)for(let i=0;i<2;i++){
   const k=border+i*rows
   for(let j=0;j<rows/2-1;j++){
    const a=k+j,b=k+rows-1-j
    ix.push(...(i?[a,b,a+1,b,b-1,a+1]:[a,a+1,b,b,a+1,b-1]))
   }
  }
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array(uv.length*1.5),3))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  geo.setIndex(ix)
  const m=mesh(parent,geo,material,col,0,0,0)
  m.frustumCulled=false
  parts.push(m)
  return m.geometry.attributes.position
 }
 const cover=shader(`
  void main(){
   vec3 n=gl_FrontFacing?normalize(N):-normalize(N);
   float nap=noise(st*vec2(472.,104.))*.13+noise(st*vec2(188.,21.))*.12;
   float band=smoothstep(.25,.38,abs(st.y-.5));
   float trim=1.-smoothstep(.014,.044,abs(abs(st.y-.5)-.365));
   vec3 ink=mix(vec3(.55,.475,.324),vec3(.283,.244,.20),band);
   vec3 c=ink*(.85+nap-.31*trim)*lightAt(n);
   gl_FragColor=vec4(fog(c),1.);
  }
 `)
 const sleeve=band(4,0x275875,'rubber'),toe=band(10,0xe2d0ad,cover),sole=band(2,0x8e7d65,'cloth',false)
 function seal(a,count){
  for(let end=0;end<=1;end++)for(let j=0;j<count;j++){
   a.copyAt((n+1+end)*count+j,a,j*(n+1)+end*n)
  }
 }
 function seat(state,origin,target){
  const {q,force:f,up,x,y}=state
  const cross=V(1,0,0).applyQuaternion(q),axis=V(0,0,1).applyQuaternion(q)
  const dy=up?1:-1,z=target.z
  for(let i=0;i<=n;i++){
   const u=i*2/n-1,d=span*.5*u
   const load=f*(1-.33*u*u),w=.00078+.0011*load
   // The unloaded corners have a slight crown. Each loaded pass flattens it.
   const r=.00082*u*u*(1-f)+.00062*(1-s(1.541,1.549,x+d))
   const apex=y+dy*.0011*load*u*u
   const put=(a,j,b,c)=>a.setXYZ(j*(n+1)+i,x+d,b,c)
   for(let j=0;j<4;j++){
    const a=j<2?.0032:-.0032,b=j===1||j===2?-.016:-.021
    put(sleeve,j,origin.y+a*cross.y+b*axis.y,origin.z+a*cross.z+b*axis.z)
   }
   for(let j=0;j<10;j++){
    const side=j<5?1:-1,k=Math.min(j,9-j)
    const a=side*.00338
    let b=origin.y+cross.y*a-.016*axis.y,c=origin.z+cross.z*a-.016*axis.z
    const t=[0,.33,.67,.93,1][k]
    const roll=t*(1-t)*4
    put(toe,j,mix(b,apex-side*w,t)-dy*load*.0024*roll-side*.0006*roll,
      Math.min(z-.00006-r,mix(c,z-.00006-r,t)-.00057*roll))
   }
   put(sole,0,apex-w,z-.00005-r);put(sole,1,apex+w,z-.00005-r)
  }
  seal(sleeve,4);seal(toe,10)
  for(let m of parts){
   m.geometry.attributes.position.needsUpdate=true
   m.geometry.computeVertexNormals()
  }
 }
 return {seat,parts}
}
const paperShader=()=>shader(`
uniform vec3 edgeAt,handAt,otherAt;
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
 float pinch=.43*(1.-smoothstep(.005,.055,length(P.xy-handAt.xy)))*handAt.z;
 float second=1.-smoothstep(.011,.061,length(P-otherAt));
 float wrinkle=sin(P.y*219.+P.x*24.)*sin(P.y*42.-P.x*17.);
 float fold=(1.-down)*exp(-abs(P.z-12.797)*18.);
 float occlusion=max(.28,1.-(contact+shade)*edgeAt.z-pinch-.51*second);
 float roundOver=1.-abs(dot(n,vec3(0.,0.,1.)));
 al*=1.-.28*roundOver;
 al+=fold*(.045*wrinkle+.117*pow(1.-abs(dot(n,v)),2.));
 sheen+=.214*roundOver*pow(max(0.,dot(n,normalize(vec3(-.8,.29,-.57)))),19.);
 gl_FragColor=vec4(fog(((al+textureFiber)*lightAt(n)*strain+sheen)*occlusion),grain-.215*down);
}`,{edgeAt:V(),handAt:V(),otherAt:V()},{transparent:true,depthWrite:false})
function laminate(holder,art){
 let g=group(holder),nx=102,ny=56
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
 // Fold from the hinge to the hand, maintaining the material length along each
 // row. The adhesive and the carrier share vertices so their free edges stay together.
 const pitch=width/nx,edgeX=2-width*.5,loose=2+width*.5
 const holdIndex=ny/2*(nx+1)+1
 let flat=false
 function update(state){
  const {x,y,lane,up,phase,before,t,at}=state
  const settled=t>331.36,retain=1-s(329.19,329.55,t)
  sheet.m.material.uniforms.otherAt.value.set(0,0,0)
  sheet.m.material.uniforms.edgeAt.value.set(x,y,1-s(.001,.047,state.lift??1))
  if(settled&&flat&&t>=332)return
  flat=settled
  const front=first+lane*step
  const last=lane===0?edgeX:first+(lane-1)*step+span*.5
  // The gripping pads can move the free margin while it is bowed. Keep the
  // material point pinned between the thumb and index until the final release.
  const move=s(325.24,326.52,t)-s(327.69,328.99,t)
  const relief=.006*Math.sin(t*4.2)+.016*(at??0)-.058*move+.032*s(328.02,328.76,t)
  for(let j=0;j<=ny;j++){
   const base=j*(nx+1),v=vinyl.coords[base][1]
   const extent=phase>pressure?1:s(-.067,-.002,up?y-v:v-y)
   const line=settled?loose:mix(last,front+span*.5,extent*(1.-before))
   const height=v-center,reach=loose-line
   const grip=retain*Math.exp(-height*height/.037)
   const free=.033+.041*retain+.017*Math.sin(6*height+2.68*t)*s(.13,.57,reach)
   const curve=.088+.054*grip
   let px=edgeX,pz=glass,previousY=v
   for(let i=0;i<=nx;i++){
    const k=base+nx-i,d=pitch*(i-.5),left=width-d,ahead=d+edgeX-line
    const join=s(-.001,.065,ahead)
    const wave=.018*Math.sin(35*d+height*13+t*3.9)+.013*Math.sin(17*d-9*height)
    const angle=join*(free+wave+.091*Math.exp(-Math.pow((ahead-.045)/.035,2))+
       ((1.263-.33*s(325.55,328.79,t))*grip+.076*retain)*s(curve,.026,left))
    const py=v+relief*grip*s(0,Math.max(.122,reach),ahead)
    if(i>0){
     const run=Math.sqrt(Math.max(0,pitch*pitch-(py-previousY)**2))
     px+=run*Math.cos(angle);pz-=run*Math.sin(angle)
    }
    previousY=py
    vinyl.pos.setXYZ(k,px,py,pz)
    sheet.pos.setXYZ(k,px,py,pz-.00093)
   }
  }
  vinyl.pos.needsUpdate=sheet.pos.needsUpdate=true
  vinyl.m.geometry.computeVertexNormals()
  const touch=V().fromBufferAttribute(sheet.pos,holdIndex)
  const axis=V().fromBufferAttribute(sheet.pos,holdIndex+1).sub(V().fromBufferAttribute(sheet.pos,holdIndex-1)).normalize()
  const normal=V().fromBufferAttribute(sheet.pos,holdIndex-(nx+1)).sub(V().fromBufferAttribute(sheet.pos,holdIndex+(nx+1))).normalize()
  const h=sheet.m.material.uniforms.handAt.value
  h.set(touch.x,touch.y,retain)
  return {touch,q:frame(axis,normal),retain,holdIndex}
 }
 return {g,update,vinyl,sheet}
}
export function mount(holder,art){
 const working=group(holder)
 const stock=laminate(working,art),card=squeegee(working),felt=edging(working)
 const installer=actor('vic',working)
 installer.g.position.set(2.186,.308,12.219)
 const hinge=group(working)
 // Side hinge and two pencil ticks for registration.
 box(hinge,1.522,center,12.8338,.041,.987,.00037,0xe2cd96)
 for(let y of [1.282,2.218]){
  box(hinge,1.522,y,12.83338,.039,.002,.0009,0x44413f)
  box(hinge,1.522,y,12.83338,.002,.019,.0009,0x44413f)
 }
 bake(hinge)
 function pressurePass(t){
  const press=application(t)
  const {x,y,q,at,lift,up,force,trace}=press
  const sweep=clamp(trace[1],-.16,.16),side=up?1:-1
  const cycle=force*Math.sin(Math.PI*press.progress)
  const rise=.045*(at-.53)+.025*cycle+.032*side*sweep
  const forward=.024*(.62-at)-.047*cycle
  const hips=-.049*cycle+.018*side*force
  const sway=.081*(x-2)+.083*sweep
  const ex=-.81+.34*cycle+.56*sweep,ey=.54*(.5-at)-.23*cycle,ez=-.26-.25*force
  const target=V(x,y,glass-.00093-lift)
  const seat=target.clone().add(V(0,(up?1:-1)*.0032*force,.00173*force-.00035))
  card.position.copy(seat);card.quaternion.copy(q)
  felt.seat(press,seat,target)
  const offset=V(0,0,-.0785).applyQuaternion(q)
  const point=seat.clone().add(offset)
  const tape=stock.update(press)
  let dx=x-2
  let dip=1-s(.01,.64,at),reach=s(.66,.991,at)
  // The free hand holds the turned margin at the actual tape vertex, clear
  // of the glass. Travel across the easel comes from the feet and the pelvis.
  const sidestep=s(328.09,330.48,t),left=s(328.2,328.89,t),right=s(329.36,330.24,t)
  installer.g.position.x=2.197+.144*sidestep
  // Load the planted foot, then take two short steps back. A planted sole
  // stays in world coordinates throughout each change of stance.
  const backL=s(325.27,326.06,t),backR=s(326.22,327.39,t)
  const back=.103*s(325.423,327.437,t)
  installer.g.position.z=12.211-back
  // Weight starts changing just before the working edge turns. Let the
  // eyes lead that change and let the elbow settle after it.
  const anticipation=application(t+.117).at-at
  const follow=application(t-.086).at-at
  const load=Math.sin(Math.PI*at)*(up?1:-1)
  const drive=force*(up?1:-1),bow=application(t+.16).at-application(t-.047).at
  const pass=press.lane,change=Math.sin(Math.PI*s(.807,.997,press.phase))
  const settle=s(326.38,327.087,t)-s(328.77,329.34,t)
  const counter=.076*bow+.039*drive+.038*settle
  const turnIn=application(t-.123).at-at
  const brace=force*(.43+.47*Math.sin(Math.PI*press.progress))
  installer.stand(t,{
   turn:[.04,-.056+.24*dx+.061*load+counter,-.022*load+.029*bow],
   pelvis:[(.317-.123*s(326.55,328,t))*dx+.34*sway+.017*(backR-backL)+.018*settle-.012*bow,-.061-.081*dip-.033*Math.abs(dx)+.34*hips+.032*bow-.016*brace,-.044+.098*reach+.127*forward+.022*brace],
   heels:{l:{p:[.194-.144*(sidestep-left),.048*Math.sin(left*Math.PI)+.034*Math.sin(backL*Math.PI),-.064+back-.103*backL],q:euler(0,.18)},r:{p:[-.198-.144*(sidestep-right),.052*Math.sin(right*Math.PI)+.038*Math.sin(backR*Math.PI),.087+back-.103*backR],q:euler(0,-.17)}},
   tilt:[.302+.064*dip+.073*reach-.074*anticipation+.185*forward+.044*brace-.017*change,-.031+.39*dx+.049*load+.54*sway-.63*counter,-.562*dx+.006-.026*load-.382*rise],
   head:[.058+(.5-at)*.61-.21*anticipation,-.35+.5*dx+.031*load,.037+.028*load],
   gaze:[.136*(.5-at)-.29*anticipation,-.046-.028*force,0],brow:.17+.145*force,shrug_r:.103+.245*reach+.074*load+.72*rise+.086*bow+.024*change,shrug_l:.067+.038*drive-.055*settle,busy:'lr'
  })
  // The knuckles sit obliquely across the molded rail. The wrist rolls
  // around the pad normal as the stance changes, the tool stays planted.
  const roll=clamp(-.52*(x-1.951)+.088*load+.229*sweep+.095*turnIn+.047*change-.027*brace,-.274,.268)
  const gripQ0=q.clone().multiply(euler(roll))
  const grip=hold('card',local(installer.g,point),gripQ0,null,[-.208+.58*follow+.325*ex-.092*change-.027*settle,-.704-.13*load+.338*ey+.128*turnIn,-.688+.12*force+.34*ez-.127*drive])
  grip.pressure=force*(.88+.095*load+.024*Math.cos(29*press.progress))
  grip.close=.674+.316*force-.054*change
  grip.ease=[.051,.016,.251,.736,.04]
  grip.adjust=[.013,.005,.067,.19,.011].map((d,j)=>d*(1-.83*force)*(.64+.35*Math.cos(t*5.4-j*.792+pass)))
  installer.arm('r',grip)
  // Let go in sequence before the card reaches the pinched margin. The hand
  // clears sideways first, then comes back down without crossing the tool.
  const open=s(329.067,329.339,t),away=s(329.246,329.91,t),drop=s(329.63,330.72,t)
  const contact=tape.touch.clone().lerp(V(2.412,1.75,12.739),s(329.19,329.342,t))
  const gripQ=tape.q.clone().multiply(euler(-.206-.039*force,.156*(1-s(325,326.8,t)))).slerp(frame([-.427,.033,.904],[0,1,0]),s(329.19,329.327,t))
  gripQ.slerp(frame([-.16,-.036,1],[0,1,.052]),away)
  gripQ.slerp(frame([-.063,-.905,.421],[.412,.38,.831]),drop)
  const hand=installer.hands.l,approach=hand.shape('sheet').offset.clone().applyQuaternion(gripQ)
  const wrist=local(installer.g,contact).sub(approach)
  const shoulder=installer.at.upperarm_l
  wrist.lerp(shoulder.clone().add(V(.11,-.047,.378)),away)
  wrist.lerp(shoulder.clone().add(V(.119,-.435,.177)),drop)
  const pole=V(0,0,-1).applyQuaternion(gripQ).add(V(.153,-.521,-.098))
  const pinch=hold('sheet',wrist.add(approach),gripQ,null,pole)
  pinch.close=1-.83*open+.37*drop
  const tighten=s(324.9,325.58,t)-s(326.14,326.72,t)
  const slip=s(327.11,327.46,t)-s(327.68,328.18,t)
  pinch.pressure=(1-open)*(.67+.32*tighten-.18*slip)
  pinch.adjust=[0,.015+.094*slip,.126*slip+.037*(1-drive),.168*slip+.104*(1-tighten)+.031*turnIn,0]
  pinch.released=t>=329.19
  installer.arm('l',pinch)
  if(away>0){
   const resting=installer.hands.l.wrist(pinch)
   const path=resting.clone().sub(installer.at.lowerarm_l).normalize()
   const align=new T.Quaternion().setFromUnitVectors(V(0,0,1).applyQuaternion(pinch.q),path)
   pinch.q.premultiply(new T.Quaternion().slerp(align,.56*away))
   pinch.point.copy(resting).add(hand.shape('sheet').offset.clone().applyQuaternion(pinch.q))
   installer.arm('l',pinch)
  }
  // Look just ahead of the loaded edge. Check the trailing side at a turn.
  const preview=application(t+.068)
  installer.watch(local(installer.g,V(preview.x,preview.y,glass)).lerp(pinch.point,.22*(1-open)*(1-force)))
  installer.finish()
  card.gripLight(seat,q,installer)
  installer.stroke={...press,roll,tape,target,seat,felt,stock}
  return press
 }
 return {installer,stock,pressurePass,working,card,hinge,felt}
}

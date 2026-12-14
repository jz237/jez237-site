import {T,V,group,box,rod,surface,shader,canvas,bake,mesh,clamp,s,animate} from './stage.js'
import {paintV} from './art.js'
import {noShadow} from './renderer.js'
import {actor,hold,frame,local,euler} from './anatomy.js'
import {shuffle,shoeShadows} from './steps.js'
import {mount} from './apply.js'
const steel=0x7d807d

// The flat lower sheet, constant-radius fold and returning tongue share a single mesh.
// Parameter u follows the material, preserving the length through the turn.
function pullback(parent,length,width,mat,window=false){
 const nx=156,ny=22
 let m=mesh(parent,new T.PlaneGeometry(length,width,nx,ny),mat,0xffffff,0,0,0)
 const a=m.geometry.attributes.position,uv=m.geometry.attributes.uv
 if(window)for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i))
 m.frustumCulled=false;noShadow.push(m)
 function flex(f,r){
  if(window)return peel(f,r)
  let boundary=length*f,arc=Math.PI*r
  let contact
  for(let i=0;i<=nx;i++){
   let u=length*i/nx,bend=clamp((boundary-u)/r,0,Math.PI)
   let height=r*(1-Math.cos(bend)),lift=Math.max(0,boundary-u-arc)
   let along=boundary<u?u:boundary-r*Math.sin(bend)+lift
   for(let j=0;j<=ny;j++){
    const v=(.5-j/ny)*width,id=j*(nx+1)+i
    let offset=height+lift*(.084+v*.05)+.0018*Math.sin(v*16+u*6)*bend
    a.setXYZ(id,2.425-along,1.18+offset,13.08+v)
    if(i===2&&j===20)contact=V().fromBufferAttribute(a,id)
   }
  }
  a.needsUpdate=true;m.geometry.computeVertexNormals()
  return contact
 }
 // Roll back over the face of the applied V. Measure arc length normal
 // to an oblique fold. The two grasp points are vertices of that same sheet.
 function peel(f,r){
  const skew=-.113+.088*s(.09,.34,f)-.047*Math.sin(Math.PI*f)
  const co=Math.cos(skew),sn=Math.sin(skew)
  let high,low
  const arc=Math.PI*r
  for(let j=0;j<=ny;j++){
   const v=(.5-j/ny)*width
   const tension=Math.exp(-((v-.24)**2)/.009)+Math.exp(-((v+.04)**2)/.009)
   const angle=.084+.097*tension+.031*Math.sin(11*v+f*5)
   for(let i=0;i<=nx;i++){
    const u=length*i/nx,dist=Math.max(0,length*f-(u*co+v*sn))
    const bend=Math.min(Math.PI,dist/r),run=Math.max(0,dist-arc)
    const slip=dist-r*Math.sin(bend)+run*Math.cos(angle)
    const wrinkles=.0028*Math.sin(v*71+u*16+f*6)*s(.003,.076,run)*(.32+.67*tension)
    const depth=r*(1-Math.cos(bend))+run*Math.sin(angle)+wrinkles
    const id=j*(nx+1)+i
    a.setXYZ(id,1.541+u+slip*co,1.75+v+slip*sn,12.834-depth)
    if(i===2&&j===5)high=V().fromBufferAttribute(a,id)
    if(i===3&&j===12)low=V().fromBufferAttribute(a,id)
   }
  }
  a.needsUpdate=true;m.geometry.computeVertexNormals()
  return {high,low}
 }
 return {m,flex}
}
// A short check at the inside corner, then a longer pull as the waste
// clears the letter. The mesh and the fingers share the same distance.
function drawBack(t,weed){
 const u=weed?t-314:t-332.12
 const corner=weed?2.41:2.98
 return .39*s(0,corner,u)+.61*s(corner+.18,weed?6.82:6.84,u)
}
function transferTech(a,t,seat,action,lower){
 const weed=action==='weed',side=weed?'l':'r'
 const approach=weed?1-s(312.76,314.34,t):0
 if(approach>0)seat.add(V(-.36,.087,-.681).multiplyScalar(approach))
 const travel=drawBack(t,weed)
 const tail=weed?s(319.2,321,t):s(337.19,339.27,t)
 const direction=weed?-1:1,span=weed?1.5725:1.678104
 const follow=drawBack(t-.156,weed)
 const check=weed?s(316.18,316.49,t)-s(316.6,317.18,t):s(334.7,335.16,t)-s(335.27,335.81,t)
 const total=span+(weed?.707625:.56916)
 const walk=(follow*span+tail*(total-span))/total
 const heels=shuffle(direction*total,8,walk,.137,.043)
 // Shift from the hips while the pinched edge follows the fold. The
 // shoulder and wrist take up the last part of the pull independently.
 const pulse=Math.sin(Math.PI*travel),step=Math.sin(travel*Math.PI*(weed?10:12))
 const glance=s(.14,.38,travel)-s(.47,.81,travel)
 const shift=-direction*span*(travel-follow)*(weed?1:.76)+.018*step
 // Approach the bench one shoe at a time. Between steps the planted feet
 // compensate for the moving pelvis, including the sideways weight transfer.
 for(let [k,shoe] of Object.entries(heels)){
  const behind=s(k==='l'?.05:.49,k==='l'?.48:.98,approach)
  shoe.p[0]+=.36*(approach-behind)-.018*step
  shoe.p[2]+=.553*(approach-behind)
  shoe.p[1]+=.071*Math.sin(behind*Math.PI)
 }
 // On the wall, step with the pull and keep one hand lower to take
 // up tension. Roll the tape into the fingers instead of jerking it off.
 const x=weed?seat.x-.323+shift:2.066+total*walk
 a.g.position.set(x,.308,weed?11.852-.553*approach:12.302-.102*travel)
 if(!weed)for(let [k,shoe] of Object.entries(heels)){
  const d=walk*8,j=Math.floor(d),start=k==='l'?.018:.498
  shoe.p[0]+=.018*step
  shoe.p[2]+=.102*(travel-(j+s(start,start+.442,d-j))/8)
 }
 a.stand(t,{pelvis:[-.018*step,-.068+.009*Math.sin(t*4.06),.013*pulse],turn:[0,weed?.12*pulse:-.49-.122*pulse,.016*step],heels,busy:weed?side:'lr',
  tilt:weed?[.754-.653*approach+.038*check,.13+.17*pulse,.043*step]:[.23-.079*s(332,339,t)+.052*check,-.773-.126*pulse,.038*step],
  head:weed?[.72+.047*step+.056*check,.39+.31*glance,-.072*pulse]:[-.021+.168*glance+.084*check,-.792-.177*pulse,.027*step],gaze:[.029*step,glance*(weed?.096:-.134),0],brow:.24+.181*glance})
 const q=weed?frame([.495,-.097,.92],[-.92,0,.495]):frame([-.633,.558+.099*tail,.536-.218*tail],[.526,.913,-.12])
 q.multiply(euler(.084*step-.071*check,.146*pulse+.074*check,-.115*glance+.046*step))
 const h=hold('sheet',local(a.g,seat),q,null,weed?[.58,-.82,-.96]:[.21,-.96,-.61])
 h.close=weed?s(313.74,314.26,t):1
 if(h.close===1){
  h.close=.86+.097*pulse+.037*step
  h.ease=[0,.04,.28,.53,0]
 }
 h.pressure=h.close*(.589+.24*pulse-.17*check+.08*step)
 h.adjust=[.003,.013,.071,.193,.007].map((v,j)=>v*(check+.19*Math.sin(t*3.2+j)**2)*h.close)
 if(weed)a.restArm('r',t,.075*step+.057*check)
 else{
  const collect=s(332.17,332.89,t)
  const bottom=lower.clone().add(V(.146,-.094,-.106).multiplyScalar(1-collect))
  const hand=frame([-.865,.321+.05*glance,.326],[.346,.928,.119]).multiply(euler(0,0,.337+.052*glance-.027*step))
  const steady=hold('sheet',local(a.g,bottom),hand,null,[.74,-.872,-.22])
  steady.pressure=collect*(.43+.27*pulse-.166*check)
  steady.close=.38+.62*collect;steady.ease=[1,.19,.16,.15,1]
  // Let the lower fingers cradle the returning sheet in a shallow curve.
  // Only thumb and index pinch the film. The little finger follows last.
  steady.adjust=[.737,.948,.932,.928,0].map((v,i)=>v*(1-.017*pulse+.015*Math.sin(t*3.4+i*.75)))
  a.arm('l',steady)
 }
 a.arm(side,h)
 a.watch(h.point.clone().lerp(weed?h.point:local(a.g,lower),weed?0:.23+.44*glance))
 a.finish()
}

// A pre-cut length of translucent premask is lowered from both margins. The
// release liner stays on the bench when the two workers turn the V toward the glass.
// A separate job in the rear aisle. Nick compares the paint on the
// shelf with a fan of swatches, with his own timing and line of sight.
function matchColour(p){
 const soles=shoeShadows(p),cards=group(p.g)
 const samples=[0xcbaf78,0x954231,0x26496a,0x71836d,0x157176]
 for(let i=0;i<samples.length;i++){
  const tab=group(cards)
  tab.rotation.x=(i-2)*.127
  box(tab,.0009*i,0,.059,.0011,.043,.128,0xe5d9c3)
  box(tab,.0009*i-.00058,0,.085,.00014,.037,.067,samples[i])
  box(tab,.0009*i+.00058,0,.085,.00014,.037,.067,samples[i])
 }
 bake(cards)
 return t=>{
  const sorting=t>=324&&t<340||t>=411&&t<422.4
  cards.visible=sorting
  if(!sorting)return
  p.g.visible=true;p.g.position.set(3.065,.308,15.24)
  const shift=t>=411?t-411:t-324
  const up=s(.6,2.46,shift)-s(4.07,5.77,shift)+s(8.3,10.46,shift)-s(12.68,14.69,shift)
  const reach=s(1.96,3.19,shift)-s(3.9,5.11,shift)+s(9.59,10.68,shift)-s(11.48,12.87,shift)
  const read=s(4.47,5.87,shift)-s(7.06,8.19,shift)
  const inspect=s(.07,.97,up)
  const turn=.36*read-.13*reach
  p.stand(t,{pelvis:[.047*read-.052*reach,-.055+.012*reach,.008],turn:[0,turn*.41,0],
   tilt:[.165+.118*reach+.123*read,turn,-.044*read],
   head:[.49-.224*reach+.23*read,.436-.79*reach+.418*read,-.085*inspect],
   shrug_r:.16*reach,shrug_l:.091*up,busy:'lr'})
  const swatch=V(.197+.037*read,1.039+.24*up+.119*read,.41+.133*up)
  const q=frame([-.26-.196*up,.235+.27*inspect,.89],[.2,.99,.07]).multiply(euler(-.22,.14*Math.sin(t*2.22),.19))
  const pinch=hold('sheet',swatch,q,null,[.66,-.81,-.64])
  pinch.pressure=.43+.13*up;pinch.adjust=[0,.013,.042,.1+.061*read,0]
  p.arm('l',pinch)
  // Let the fan turn in his hand as the elbow rises, keeping the pin in the pinch.
  for(let i=0;i<2;i++){
   const tangent=p.hands.l.wrist(pinch).sub(p.at.lowerarm_l).normalize()
   const delta=new T.Quaternion().setFromUnitVectors(V(0,0,1).applyQuaternion(pinch.q),tangent)
   pinch.q.premultiply(new T.Quaternion().slerp(delta,.57))
   p.arm('l',pinch)
  }
  cards.position.copy(swatch);cards.quaternion.copy(pinch.q)
  const point=V(-.195,1.272,.646)
  const touch=frame([-.076,.04,1],[-.6,.91,.042])
  const wrist=point.clone().sub(p.hands.r.shape('point').tips.index.clone().applyQuaternion(touch))
  wrist.lerp(V(-.244,.879,.18+.089*read),1-reach)
  touch.slerp(frame([-.041,-.804,.531],[.36,.312,1]),1-reach)
  const finger=hold('point',wrist,touch,null,[-.56,-.579,-.833])
  finger.screen=point;finger.pressure=.35*reach;finger.close=.08+.92*reach;finger.loose='idle'
  p.arm('r',finger)
  p.watch(swatch.clone().lerp(point,reach));p.finish();soles()
 }
}
function pickup(bed,cut,installer){
 const g=group(bed)
 const assistant=actor('nick'),match=matchColour(assistant)
 const tape=shader(`
 void main(){
  vec3 n=gl_FrontFacing?normalize(N):-normalize(N);
  float welled=1.-smoothstep(.002,.019,abs(P.y-1.179));
  float threads=.139*(noise(st*889.)-.5)+.075*(noise(st*vec2(84.,512.))-.5);
  vec3 color=vec3(.73,.64,.485)*lightAt(n)*(.88+.12*abs(n.y))*(1.+threads);
  float grip=1.-smoothstep(.031,.137,max(abs(st.y-.192),min(st.x,1.-st.x)*1.36));
  gl_FragColor=vec4(fog(color*(1.-.38*grip)),.608+threads-.174*welled);
 }`,{},{transparent:true,depthWrite:false})
 const layer=(w,length,mat)=>{
  const m=mesh(g,new T.PlaneGeometry(w,length,58,26),mat,0xffffff,0,0,0)
  m.frustumCulled=false
  const pos=m.geometry.attributes.position
  const coords=[]
  for(let i=0;i<pos.count;i++)coords.push([-pos.getX(i),pos.getY(i)+.425])
  return {m,pos,coords}
 }
 const paper=layer(.918,.896,tape),letter=layer(.85,.85,cut.material)
 noShadow.push(paper.m)
 return t=>{
  assistant.g.visible=g.visible=t>=321&&t<324
  match(t)
  if(!g.visible)return
  const arrive=1-s(321,321.98,t),turn=s(322.11,324,t),carry=s(.15,.93,turn)
  installer.g.visible=true
  cut.visible=turn<.00001;letter.m.visible=!cut.visible
  g.position.set(2,1.179+.161*arrive+.184*turn,12.655-.157*arrive-.061*turn)
  g.rotation.x=-1.357*turn
  function shape(x,z){
   const bow=1.-Math.min(1,(x/.448)**2)
   const tab=.029*s(.338,.423,Math.abs(x))*Math.exp(-((z-.146)**2)/.022)
   const sag=bow*(.061*arrive+.028*turn)
   const arc=.058*z*z*turn+.006*turn*Math.sin(16*z+7*x+t*4)
   const delay=s(321.06+.094*x,321.98+.121*x,t)-s(321.06,321.98,t)
   return tab-sag+arc-.135*delay+.003*x*Math.sin(t*5+3*z)*turn
  }
  for(let layer of [paper,letter]){
   for(let i=0;i<layer.coords.length;i++){
    let [x,z]=layer.coords[i]
    layer.pos.setXYZ(i,x,shape(x,z)-(layer===paper?0:.0013),z)
   }
   layer.pos.needsUpdate=true
   layer.m.geometry.computeVertexNormals()
  }
  for(let [a,k] of [[installer,1],[assistant,-1]]){
   const side=k>0?'l':'r',extra=k<0?.026:0
   const x=-k*.448,z=.146+extra
   const contact=V(x,shape(x,z),z).applyQuaternion(g.quaternion).add(g.position).add(bed.position)
   a.g.position.set(contact.x-k*(.398+.208*carry-extra),.308,12.211+bed.position.z+.12*carry-.077*arrive+extra)
   const heels=shuffle(-k*.208,1,carry,.121,.032)
   for(const [name,shoe] of Object.entries(heels)){
    const place=name===side?s(.04,.47,carry):s(.5,.98,carry)
    shoe.p[2]+=.12*(place-carry)+.077*arrive
   }
   const load=Math.sin(Math.PI*turn),delay=s(322.06+.127*k,323.94,t)-turn
   const sight=s(321.11+.135*k,321.64+.124*k,t)-s(322.2,322.91,t)
   a.stand(t,{pelvis:[k*delay*.14,-.031+.006*Math.sin(t*4.06+k)-.021*load,.015*load],heels,
    turn:[0,k*(.24+.151*carry),.026*k*load],shrug_l:.086*load,shrug_r:.064*load,
    tilt:[.894-.361*turn-.194*arrive+.028*k,k*(.361+.369*carry),.021*k],
    head:[.63-.57*turn-.12*sight,k*(.44+.57*carry+.146*arrive+.169*sight),.066*k*load],gaze:[-.06*sight,.14*k*sight,0],brow:.19+.17*load,busy:side})
   const u=.412+.561*carry,v=.919-.686*carry
   const q=frame([k*u,-.154,v],[-k*v,0,u]).premultiply(g.quaternion)
   const h=hold('sheet',local(a.g,contact),q,null,[k*(.55-.67*carry),-.88,-.65+1.53*carry])
   h.close=.9+.092*load;h.ease=[0,.02,.17,.47,0]
   h.pressure=.43+.27*load+.14*sight
   h.adjust=[0,.018,.078,.163,.005].map((v,j)=>v*(1-load)*(.61+.36*Math.sin(3*t+j+k)))
   a.restArm(k>0?'r':'l',t,.068*Math.sin(2.9*t+k)-.073*load)
   a.arm(side,h)
   a.watch(h.point.clone().lerp(local(a.g,g.position.clone().add(bed.position)),.17+.68*sight))
   a.finish()
  }
 }
}
export function finishing(job,bed,holder,art,cut){
 const neg=canvas(1024,1024,c=>{
  c.fillStyle='#f5ae29';c.fillRect(0,0,1024,1024);c.globalCompositeOperation='destination-out'
  paintV(c,99,132,826,'#ffffff')
 })
 const negative=pullback(bed,.85,.85,surface('base',neg))
 const vinyl=shader(`void main(){
  vec3 toEye=normalize(cameraPosition-P);
  float gloss=pow(max(0.,dot(reflect(-toEye,normalize(N)),normalize(vec3(0.,.75,.65)))),27.);
  float grain=noise(P.xz*vec2(901.,181.))-.51;
  gl_FragColor=vec4(fog(vec3(.951,.472,.017)*lightAt(N)*(.96+.07*grain)+vec3(1.,.86,.69)*gloss*.39),1.);
 }`)
 let raw=box(bed,2,1.18,13.08,.85,.001,.85,0xf5ae29,vinyl)
 // The last few centimetres curl away from the liner as the rollers feed.
 // This strip meets the flat vinyl tangent to the bed at its trailing edge.
 const lip=new T.PlaneGeometry(.85,.039,6,18)
 lip.rotateX(-Math.PI/2)
 const front=mesh(bed,lip,vinyl,0xf5ae29,2,1.1805,13.08)
 const pts=front.geometry.attributes.position,rest=pts.array.slice()
 function loadRoll(amount){
  const reach=.85*amount
  const strip=Math.min(.039,reach)
  const tongue=reach-strip
  raw.scale.z=Math.max(.00001,tongue)
  raw.position.z=13.505-tongue*.5
  front.position.z=13.505-reach
  front.visible=amount>0
  const bend=s(0,.09,amount)*(1-s(.784,1,amount))
  for(let i=0;i<pts.count;i++){
   const u=Math.min(1,Math.max(0,rest[i*3+2]/.039+.5)),x=rest[i*3]
   const lift=bend*(.0079+.0026*Math.sin(x*7+amount*1.382))
   pts.setXYZ(i,x,lift*(1-u)**2.58,u*strip)
  }
  pts.needsUpdate=true
  front.geometry.computeVertexNormals()
  front.geometry.computeBoundingSphere()
 }
 const install=mount(holder,art)
 const transfer=pullback(holder,.918,.896,install.stock.sheet.m.material,true)
 const technician=actor('vic')
 const rail=group(job)
 for(let j of [-1,1]){
  for(let k=0;k<3;k++)rod(rail,[2+j*.381-.013,1.209,13.372+k*.071],[2+j*.381+.013,1.209,13.372+k*.071],.029,0x252426)
  box(rail,2+.38*j,1.263,13.478,.057,.058,.277,steel,'metal')
  box(rail,2+.38*j,1.313,13.439,.044,.048,.13,0x444d51)
  rod(rail,[2+.38*j,1.312,13.352],[2+.38*j,1.312,13.381],.014,0xa8afaa,'metal')
 }
 for(let i=0;i<8;i++)box(rail,1.129+i%2*.053,1.46-Math.floor(i/2)*.035,13.322,.023,.018,.033,i===2?0x66ff99:steel,i===2?surface('lit',null,1):'base')
 bake(rail)
 let marks=group(bed)
 for(let x of [1.56,2.44])for(let z of [12.693,13.465]){
  box(marks,x,1.177,z,.032,.0005,.004,0x111515)
  box(marks,x,1.177,z,.004,.0006,.032,0x111515)
 }
 bake(marks)
 const raise=pickup(bed,cut,technician)

 animate(e=>{
  let t=e.directed?e.t:(e.year>=1987?301+e.time%14:282)
  let slide=drawBack(t,true)+.45*s(319.2,321,t),peel=.086+.914*drawBack(t,false)+.31*s(337.19,339.27,t)
  const feeding=e.directed&&t>=295.21&&t<296.82
  raw.visible=(e.year>=1987||feeding)&&slide<=.0001&&t<340
  if(feeding)loadRoll(s(295.21,296.82,t))
  else{raw.scale.z=.85;raw.position.z=13.08;front.visible=false}
  negative.m.visible=e.year>=1987&&t>314.04&&t<321
  technician.g.visible=false
  if(t>=312.76&&t<321&&e.year>=1987){
   let contact=negative.flex(.075+.925*slide,.021).add(bed.position)
   technician.g.visible=true
   transferTech(technician,t,contact,'weed')
  }
  raise(t)
  install.card.visible=install.installer.g.visible=t<332
  install.stock.sheet.m.visible=t<332
  install.hinge.visible=t<332
  for(let m of install.felt.parts)m.visible=t<332
  transfer.m.visible=holder.visible&&t>=332&&t<339.3
  if(holder.visible){
   if(t<332)e.pressurePass=install.pressurePass(t)
   else{
    install.stock.update({x:1.62,y:1.3,lane:6,progress:1,phase:1,before:0,t})
    if(transfer.m.visible){
     const {high:contact,low}=transfer.flex(peel,.023)
     technician.g.visible=true
     transferTech(technician,t,contact,'peel',low)
     const shadow=transfer.m.material.uniforms
     shadow.handAt.value.set(contact.x,contact.y,1)
     shadow.otherAt.value.copy(low)
     shadow.edgeAt.value.z=0
    }
   }
  }
 })
}

import {T,V,group,box,rod,surface,shader,canvas,bake,mesh,clamp,s,animate} from './stage.js'
import {paintV} from './art.js'
import {noShadow} from './renderer.js'
import {actor,hold,frame,local,euler} from './anatomy.js'
import {shuffle} from './steps.js'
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
  let boundary=length*f,arc=Math.PI*r
  let contact
  for(let i=0;i<=nx;i++){
   let u=length*i/nx,bend=clamp((boundary-u)/r,0,Math.PI)
   let height=r*(1-Math.cos(bend)),lift=Math.max(0,boundary-u-arc)
   let along=boundary<u?u:boundary-r*Math.sin(bend)+lift
   for(let j=0;j<=ny;j++){
    const v=(.5-j/ny)*width,id=j*(nx+1)+i
    let offset=height+lift*(.084+v*.05)+.0018*Math.sin(v*16+u*6)*bend
    if(window)a.setXYZ(id,1.541+along,1.75+v,12.834-offset)
    else a.setXYZ(id,2.425-along,1.18+offset,13.08+v)
    if(i===2&&j===(window?7:20))contact=V().fromBufferAttribute(a,id)
   }
  }
  a.needsUpdate=true;m.geometry.computeVertexNormals()
  return contact
 }
 return {m,flex}
}
function transferTech(a,t,seat,action){
 const weed=action==='weed',side=weed?'l':'r'
 const approach=weed?1-s(312.76,314.34,t):0
 if(approach>0)seat.add(V(-.36,.087,-.681).multiplyScalar(approach))
 let travel=weed?s(314,320.82,t):s(332.12,338.96,t)
 const heels=weed?shuffle(-1.5725,5,travel):shuffle(1.6781,6,travel)
 // Shift from the hips while the pinched edge follows the fold. The
 // shoulder and wrist take up the last part of the pull independently.
 const pulse=Math.sin(Math.PI*travel),step=Math.sin(travel*Math.PI*(weed?10:12))
 const glance=s(.14,.38,travel)-s(.47,.81,travel)
 a.g.position.set(seat.x+(weed?-.323:.684)+.024*step,.308,weed?11.852-.553*approach:12.348)
 a.stand(t,{pelvis:[-.018*step,-.049+.009*Math.sin(t*4.06),.013*pulse],turn:[0,(weed?.12:-.29)*pulse,.016*step],heels,busy:side,
  tilt:weed?[.754-.653*approach,.13+.17*pulse,.043*step]:[.425-.046*s(332,339,t)-.064*glance,-.605-.159*pulse,.036*step],
  head:weed?[.72+.047*step,.39+.31*glance,-.072*pulse]:[-.12+.12*glance,-1.016-.162*pulse,.041*step],gaze:[.029*step,glance*(weed?.096:-.134),0],brow:.24+.181*glance})
 const q=weed?frame([.495,-.097,.92],[-.92,0,.495]):frame([-.895,.315,.229],[.315,.895,0])
 q.multiply(euler(.084*step,.146*pulse,-.115*glance))
 const h=hold('sheet',local(a.g,seat),q,null,weed?[.58,-.82,-.96]:[.21,-.96,-.61])
 h.close=weed?s(313.74,314.26,t):1
 if(h.close===1){
  h.close=.86+.097*pulse+.037*step
  h.ease=[0,.04,.28,.53,0]
 }
 a.arm(side,h);a.finish()
}

// A pre-cut length of translucent premask is lowered from both margins. The
// release liner stays on the bench when the two workers turn the V toward the glass.
function pickup(bed,cut,installer){
 const g=group(bed)
 const assistant=actor('nick')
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
   return tab-sag+arc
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
   const heels=shuffle(-k*.208,1,carry)
   const load=Math.sin(Math.PI*turn),delay=s(322.06+.127*k,323.94,t)-turn
   const sight=s(321.11+.135*k,321.64+.124*k,t)-s(322.2,322.91,t)
   a.stand(t,{pelvis:[k*delay*.14,-.054+.011*Math.sin(t*4.06+k),.015*load],heels,
    turn:[0,k*(.095+.297*carry),.026*k*load],shrug_l:.086*load,shrug_r:.064*load,
    tilt:[.936-.402*turn-.192*arrive,k*(.21+.523*carry),.021*k],
    head:[.63-.57*turn-.12*sight,k*(.44+.57*carry+.146*arrive+.169*sight),.066*k*load],gaze:[-.06*sight,.14*k*sight,0],brow:.19+.17*load,busy:side})
   const u=.412+.561*carry,v=.919-.686*carry
   const q=frame([k*u,-.154,v],[-k*v,0,u]).premultiply(g.quaternion)
   const h=hold('sheet',local(a.g,contact),q,null,[k*(.55-.67*carry),-.88,-.65+1.53*carry])
   h.close=.9+.092*load;h.ease=[0,.02,.17,.47,0]
   a.arm(side,h);a.finish()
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
  let slide=s(314,320.82,t)+.45*s(319.2,321,t),peel=.086+.914*s(332.12,338.96,t)+.31*s(337.19,339.27,t)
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
     const contact=transfer.flex(peel,.015)
     technician.g.visible=true
     transferTech(technician,t,contact,'peel')
    }
   }
  }
 })
}

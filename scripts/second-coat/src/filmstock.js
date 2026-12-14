import {T,V,group,box,rod,board,label,surface,shader,canvas,bake,mesh,clamp,s,animate} from './stage.js'
import {paintV} from './art.js'
import {noShadow} from './renderer.js'
import {actor,hold,frame,local,euler} from './anatomy.js'
import {shuffle,shoeShadows} from './steps.js'
import {mount,application} from './apply.js'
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
 // The crease advances obliquely, then flattens as the two hands share
 // tension. Integrate along each strip. The free end behind the pinch
 // reverses around a second radius and hangs loose, away from the glass.
 function peel(f,r){
  const skew=-.221+.179*s(.072,.305,f)-.072*s(.336,.503,f)+.078*s(.71,1,f)
  const co=Math.cos(skew),sn=Math.sin(skew)
  const a1=s(.209,.318,f),a2=s(.394,.526,f),a3=s(.63,.74,f)
  const a4=s(.804,.938,f)
  const upper=.012+.132*a2+.121*a4
  const lower=.013+.009*a1-.011*a3
  const off=s(1.028,1.254,f)
  const radius=r*(.865+.22*Math.cos(f*13.7))
  const arc=Math.PI*radius
  const distance=length*f
  let high,low
  for(let j=0;j<=ny;j++){
   const v=(.5-j/ny)*width
   const near=Math.exp(-(((v-.244)/.15)**2)),far=Math.exp(-(((v+.041)/.128)**2))
   const tension=near+far
   const edge=s(.021,.223,v)
   const pinch=lower+(upper-lower)*edge
   const hanging=Math.max(0,pinch-.024)+.127*s(.236,.568,f)*s(.14,.37,-v)
   const turn=.048+.021*Math.sin(13*v+f*4)+.022*far
   const slope=.102+.067*tension+.043*Math.sin(11*v+f*4.85)
   const loose=1-s(-.436,-.073,v)
   const fan=1-s(.03,.414,Math.abs(v))
   const ripple=1.5*near-.74*far
   for(let i=0;i<=nx;i++){
    const u=length*i/nx
    const dist=Math.max(0,distance-u*co-v*sn)
    const bend=Math.min(Math.PI,dist/radius),run=Math.max(0,dist-arc)
    const curl=Math.min(run,Math.max(0,hanging-u))
    const phase=Math.min(2.18,curl/turn)
    const rem=curl-turn*phase
    const arm=run-curl
    const beyond=phase+slope
    const slip=dist-radius*Math.sin(bend)+arm*Math.cos(slope)+turn*(Math.sin(beyond)-Math.sin(slope))+rem*Math.cos(beyond)
    const wave=s(.004,.15,run)*(.0026*Math.sin(81*v+17*u-4*f)*tension+.0042*Math.sin(29*v+15*u+7*f))
    const depth=radius*(1-Math.cos(bend))+arm*Math.sin(slope)+turn*(Math.cos(slope)-Math.cos(beyond))+rem*Math.sin(beyond)+wave
    const flex=Math.sin(Math.PI*s(0,.926,run))
    const drape=.083*loose*flex+.028*(1-fan)*s(.21,.75,run)+curl*(.13+.094*loose)
    const x=1.541+u+slip*co-.038*loose*flex+.021*off*Math.sin(v*7)
    const y=1.75+v+slip*sn-drape-.21*off+.009*ripple*flex
    const z=12.834-depth-.092*loose*flex-.094*off
    const id=j*(nx+1)+i
    a.setXYZ(id,x,y,z)
    if((j===5||j===12)&&i>0){
     const d=pinch*nx/length-i+1
     if(d>0&&d<=1){
      const p=V().fromBufferAttribute(a,id-1).lerp(V(x,y,z),d)
      if(j===5)high=p
      else low=p
     }
    }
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
 if(weed)return .39*s(0,2.41,u)+.61*s(2.59,6.02,u)
 // Short first pull, ease off to regrip, two longer pulls.
 return .247*s(0,1.71,u)+.316*s(1.82,3.86,u)+.437*s(3.98,6.88,u)
}
function transferTech(a,t,seat,action,lower){
 const weed=action==='weed',side=weed?'l':'r'
 const approach=weed?1-s(312.76,314.34,t):0
 if(approach>0)seat.add(V(-.36,.087,-.681).multiplyScalar(approach))
 const travel=drawBack(t,weed)
 const tail=weed?s(319.2,321,t):s(337.19,339.27,t)
 const direction=weed?-1:1,span=weed?1.5725:1.438
 const f=.086+.914*travel+.31*tail
 const cycle=(a,b)=>Math.sin(Math.PI*s(a,b,f))
 const regrip=weed?0:cycle(.377,.55)+cycle(.78,.957)
 const collectMore=weed?0:cycle(.185,.345)+cycle(.608,.757)
 if(!weed){
  seat=seat.clone().add(V(-.016,.022,-.028).multiplyScalar(regrip))
  lower=lower.clone().add(V(.037,-.016,-.008).multiplyScalar(collectMore))
 }
 const follow=drawBack(t-.156,weed)
 const check=weed?s(316.18,316.49,t)-s(316.6,317.18,t):s(334.7,335.16,t)-s(335.27,335.81,t)
 const total=span+(weed?.707625:.564)
 const walk=(follow*span+tail*(total-span))/total
 const heels=shuffle(direction*total,weed?8:5,walk,.137,.043)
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
 const x=weed?seat.x-.323+shift:2.068+total*walk
 a.g.position.set(x,.308,weed?11.852-.553*approach:12.302-.102*travel)
 if(!weed)for(let [k,shoe] of Object.entries(heels)){
  const d=walk*5,j=Math.floor(d),start=k==='l'?.018:.498
  shoe.p[0]+=.018*step
  shoe.p[2]+=.102*(travel-(j+s(start,start+.442,d-j))/5)
 }
 a.stand(t,{pelvis:[-.018*step,-.068+.009*Math.sin(t*4.06),.013*pulse],turn:[0,weed?.12*pulse:-.49-.122*pulse,.016*step],heels,busy:weed?side:'lr',
  tilt:weed?[.754-.653*approach+.038*check,.13+.17*pulse,.043*step]:[.235-.094*s(332,339,t)+.061*check+.061*collectMore,-.754-.141*pulse+.09*regrip-.069*collectMore,.039*step-.044*regrip],
  head:weed?[.72+.047*step+.056*check,.39+.31*glance,-.072*pulse]:[-.021+.168*glance+.084*check+.143*collectMore+.192*tail,-.792-.177*pulse,.027*step],gaze:[.029*step,glance*(weed?.096:-.134),0],brow:.24+.181*glance})
 const q=weed?frame([.495,-.097,.92],[-.92,0,.495]):frame([-.633,.558+.099*tail,.536-.218*tail],[.526,.913,-.12])
 q.multiply(euler(.084*step-.071*check,.146*pulse+.074*check+.13*regrip,-.115*glance+.046*step-.17*regrip))
 const h=hold('sheet',local(a.g,seat),q,null,weed?[.58,-.82,-.96]:[.21,-.96,-.61])
 h.close=weed?s(313.74,314.26,t):1
 if(h.close===1){
  h.close=.86+.097*pulse+.037*step
  h.ease=[0,.04,.28,.53,0]
 }
 if(!weed){h.close-=.37*regrip;h.ease=[.81,.53,.35,.32,.91]}
 h.pressure=h.close*(.589+.24*pulse-.17*check+.08*step)
 h.adjust=[.003,.013,.071,.193,.007].map((v,j)=>v*(check+.19*Math.sin(t*3.2+j)**2)*h.close)
 if(weed)a.restArm('r',t,.075*step+.057*check)
 else{
  const collect=s(332.17,332.89,t)
  const bottom=lower.clone().add(V(.146,-.094,-.106).multiplyScalar(1-collect))
  const hand=frame([-.865,.321+.05*glance,.326],[.346,.928,.119]).multiply(euler(0,0,.337+.052*glance-.027*step+.094*collectMore))
  const steady=hold('sheet',local(a.g,bottom),hand,null,[.74,-.872,-.22])
  steady.pressure=collect*(1-.72*collectMore)*(.43+.27*pulse-.166*check)
  steady.close=.38+.62*collect-.39*collectMore;steady.ease=[1,.19,.16,.15,1]
  // Let the lower fingers cradle the returning sheet in a shallow curve.
  // Only thumb and index pinch the film. The little finger follows last.
  steady.adjust=[.737,.948,.932,.928,0].map((v,i)=>v*(1-.017*pulse+.015*Math.sin(t*3.4+i*.75)))
  a.arm('l',steady)
 }
 a.arm(side,h)
 a.watch(h.point.clone().lerp(weed?h.point:local(a.g,lower),weed?0:.23+.44*glance))
 a.finish()
}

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
// A compact flatbed applicator. The tape unwinds down the forward face of
// the bridge, turns around the pressure roller and lies still on the bed.
function bridgeSpeed(t){
 return clamp(Math.min(t-320.46,323.9-t)/(.144*3.44))
}
function premask(bed){
 const g=group(bed),truck=group(g,2,1.179,0)
 const rubber=group(truck,0,.062,0),paper=group(truck,0,.231,-.009)
 const enamel=0x244951,iron=0x30393a,bright=0xaeb6b4
 const shaft=(p,x1,x2,r,c,m='nickel',y=0,z=0,n=56)=>rod(p,[x1,y,z],[x2,y,z],r,c,m,r,n)
 const roll=shader(`
 void main(){
  vec3 n=normalize(N),v=normalize(cameraPosition-P);
  float grain=noise(st*vec2(423.,1141.))-.5;
  vec3 reflection=reflect(-v,n);
  float stripe=pow(max(0.,dot(normalize(reflection.yz),normalize(vec2(.91,-.44)))),61.);
  float rim=pow(1.-abs(dot(v,n)),3.);
  gl_FragColor=vec4(fog(lightAt(n)*C*(.95+.086*grain)+vec3(.076*stripe+.044*rim)),1.);
 }`)
 shaft(rubber,-.52,.52,.062,0x196181,roll)
 shaft(paper,-.459,.459,.071,0xe6dabc,roll)
 shaft(truck,-.572,.572,.023,bright,'metal',.154,-.043)
 shaft(truck,-.568,.568,.013,bright,'metal',.302,-.068)
 box(truck,0,.202,-.102,1.095,.079,.052,enamel,'enamel')
 board(truck,.306,.201,-.129,.38,.053,surface('base',label('PORT   /   960   R','#172d32','#f5d59d',7,'600 100px Barlow',.06,false)),Math.PI)
 for(let k of [-1,1]){
  const x=.567*k
  box(g,2+x,1.174,13.08,.069,.023,1.16,bright,'metal')
  box(g,2+x,1.186,13.08,.027,.003,1.16,iron,'rubber')
  for(let j=0;j<12;j++)box(g,2+x-.026*k,1.1865,12.559+.094*j,.009,.001,.002,iron)
  box(truck,x,.047,0,.083,.076,.228,iron,'enamel')
  box(truck,x,.172,0,.051,.257,.145,enamel,'enamel')
  box(truck,x,.295,0,.063,.018,.149,iron,'enamel')
  box(truck,x,.145,-.084,.049,.144,.032,enamel,'enamel')
  for(let z of [-.091,.091]){
   shaft(truck,x-.045,x+.045,.021,iron,'rubber',.029,z)
   shaft(truck,x-.048,x+.048,.008,bright,'nickel',.029,z,16)
  }
  for(let p of [rubber,paper]){
   shaft(p,.45*k,.61*k,.023,bright,'metal')
   shaft(p,.593*k,.609*k,.034,iron,'rubber')
   shaft(p,.609*k,.615*k,.021,bright,'metal')
   shaft(p,.615*k,.621*k,.012,iron,'metal',0,0,6)
   shaft(p,.521*k,.539*k,.048,bright,'metal')
   if(p===paper){
    shaft(p,.459*k,.47*k,.048,0x94633c,'base')
    for(let i=0;i<12;i++)shaft(p,.459*k,.4595*k,.071-i*.0016,i%3?0xd8c9a5:0xcabc95)
    shaft(p,.46*k,.466*k,.045,0x734932)
    shaft(p,.466*k,.47*k,.038,iron)
   }else{
    box(p,k*.506,.061,.001,.015,.0023,.008,0xe8cb83)
    shaft(p,k*.493,k*.496,.0622,0x0a3745)
   }
  }
  for(let y of [.032,.097,.261])for(let z of [-.054,.054])
   shaft(truck,x+k*.025,x+k*.031,.007,bright,'nickel',y,z,6)
  for(let j=0;j<7;j++)box(truck,x,.12+.01*j,-.101,.031,.004,.0016,0x12282c)
  box(truck,x,.246,-.074,.021,.009,.004,0x78dfac,surface('litAlways',null,.61))
  // The rotating collars show the direction of feed in the end view.
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8
   box(paper,k*.505,.024*Math.sin(a),.024*Math.cos(a),.033,.003,.003,iron)
  }
 }
 bake(g);bake(truck);bake(rubber);bake(paper)
 const tissue=shader(`
 uniform float contactZ;
 void main(){
  vec3 n=gl_FrontFacing?normalize(N):-normalize(N);
  float d=abs(P.z-contactZ);
  float fibre=.091*(noise(st*vec2(1004.,356.))-.5)+.069*(noise(st*715.)-.5);
  float lifted=smoothstep(.0005,.029,P.y-1.179);
  float penumbra=.52*exp(-d*23.)+.17*exp(-d*131.);
  float light=.064*pow(1.-abs(dot(n,normalize(cameraPosition-P))),2.);
  vec3 base=vec3(.764,.684,.502)+fibre;
  gl_FragColor=vec4(fog((base*lightAt(n)+light)*(1.-penumbra)),.38+.38*lifted+fibre);
 }`,{contactZ:0},{transparent:true,depthWrite:false})
 const tape=mesh(g,new T.PlaneGeometry(.918,1,1,34),tissue,0xffffff,0,0,0)
 tape.frustumCulled=false;noShadow.push(tape)
 const shade=shader(`
 uniform float contactZ;
 void main(){
  float d=P.z-contactZ;
  float fade=1.-smoothstep(.489,.56,abs(P.x-2.));
  gl_FragColor=vec4(vec3(.031,.017,.008),fade*(.56*exp(-30.*abs(d))+.17*exp(-9.*abs(d+.04))));
 }`,{contactZ:0},{transparent:true,depthWrite:false})
 const foot=mesh(g,new T.PlaneGeometry(1.22,1.094),shade,0xffffff,2,1.178,13.08)
 foot.rotation.x=-Math.PI/2;noShadow.push(foot)
 return t=>{
  g.visible=t>=320.46&&t<324
  if(!g.visible)return
  // Constant line speed between short ease-in and braking ramps.
  const f=clamp((t-320.46)/3.44),a=.144
  const travel=(f<a?f*f/(2*a):f>1-a?1-a-(1-f)**2/(2*a):f-.5*a)/(1-a)
  const paid=.913*travel,z=12.63+paid
  truck.position.z=z
  rubber.rotation.x=paid/.062;paper.rotation.x=paid/.071
  tissue.uniforms.contactZ.value=shade.uniforms.contactZ.value=z+bed.position.z
  const pos=tape.geometry.attributes.position,uv=tape.geometry.attributes.uv
  // Shared tangents at the nip and at the supply spool. The UVs stay
  // pinned to the bench behind the nip as fresh paper leaves the roll.
  for(let j=0;j<=34;j++){
   const theta=clamp((j-1)/32)*Math.PI*.5
   const y=j===34?.231:.0622*(1-Math.cos(theta))
   const depth=j===0?12.63:z+.0622*Math.sin(theta)
   const len=j===0?0:paid+.0622*theta+(j===34?.169:0)
   for(let i=0;i<2;i++){
    pos.setXYZ(2*j+i,2+(i-.5)*.918,1.179+y,depth)
    uv.setXY(2*j+i,i,len)
   }
  }
  pos.needsUpdate=uv.needsUpdate=true;tape.geometry.computeVertexNormals()
 }
}
// The reverse view looks through the practice pane. The adhesive face of
// the V and the paper share a mesh. Use its actual separation from the
// glass to fade the silvering as each pass makes contact.
function transmitted(art){
 return shader(`
 uniform sampler2D shape;
 uniform vec3 toe;
 uniform vec3 travel;
 void main(){
  vec2 uv=(st-.5)*vec2(.918,.896)/.85+.5;
  float pigment=texture2D(shape,uv).a;
  float gap=max(0.,12.835-P.z);
  vec2 p=P.xy;
  float fibre=(noise(st*vec2(620.,349.))-.5)*.106+(noise(st*891.)-.5)*.084;
  float grain=noise(st*vec2(87.,112.))-.5;
  float air=smoothstep(.00008,.0055,gap+.00014*grain);
  vec3 amber=vec3(.945,.352,.009)*(1.+.06*grain+.44*fibre);
  vec3 paper=vec3(.655,.579,.403)+fibre+.032*grain;
  vec3 color=mix(paper,amber,pigment);
  float bubbles=smoothstep(.49,.92,noise(st*196.)*.58+noise(st*71.)*.45);
  color=mix(color,vec3(.91,.799,.602)+fibre+.104*bubbles,air*(.13+.32*pigment));
  vec2 d=p-toe.xy;
  float dist=length(vec2(max(abs(d.x)-.078,0.),d.y));
  float contact=1.-smoothstep(.002,.013,dist);
  float along=-d.y*travel.x;
  float tilt=travel.y;
  float len=.036+.038*tilt;
  float soft=length(max(abs(vec2(d.x,along-len*.5))-vec2(.076,len*.5-.006),vec2(0.)));
  float body=1.-smoothstep(.003,.015+.02*smoothstep(.01,.07,along),soft);
  float ridge=(1.-smoothstep(.003,.011,abs(along-len*.68)))*body;
  float halo=exp(-dot(d*vec2(7.,9.),d*vec2(7.,9.)));
  float ink=1.-.44*pigment;
  vec2 offset=vec2(d.x-.034,d.y+.038);
  float diffuse=exp(-dot(offset*vec2(6.8,5.6),offset*vec2(6.8,5.6)));
  color*=1.-toe.z*ink*.26*diffuse;
  vec3 resin=vec3(.019,.086,.143)+ridge*vec3(.031,.056,.064)+.13*fibre;
  color=mix(color,resin,ink*toe.z*min(1.,.76*body+.22*halo));
  color*=1.-toe.z*ink*(.84*contact+.21*exp(-dist*17.));
  vec3 n=normalize(N);
  float curl=abs(n.x)+abs(n.y);
  vec3 v=normalize(cameraPosition-P);
  vec3 refl=reflect(-v,n);
  float sheen=.053*pow(max(0.,dot(refl,normalize(vec3(-.19,.37,1.)))),39.);
  float falloff=1.-.32*dot(p-vec2(2.,1.95),p-vec2(2.,1.95));
  vec3 transmitted=color*vec3(.91,.866,.766)*falloff;
  gl_FragColor=vec4(fog(transmitted*(1.-.38*curl)+sheen+.051*air*curl),1.);
 }`,{shape:art,toe:V(),travel:V()})
}
export function finishing(job,bed,holder,art){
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
 const runBridge=premask(bed),assistant=actor('nick'),match=matchColour(assistant)
 const stock=install.stock,normalPaper=stock.sheet.m.material,screen=transmitted(art)

 animate(e=>{
  let t=e.directed?e.t:(e.year>=1987?301+e.time%14:282)
  let slide=drawBack(t,true)+.45*s(319.02,320.46,t),peel=.086+.914*drawBack(t,false)+.31*s(337.19,339.27,t)
  const feeding=e.directed&&t>=295.21&&t<296.82
  raw.visible=(e.year>=1987||feeding)&&slide<=.0001&&t<340
  if(feeding)loadRoll(s(295.21,296.82,t))
  else{raw.scale.z=.85;raw.position.z=13.08;front.visible=false}
  negative.m.visible=e.year>=1987&&t>314.04&&t<320.46
  technician.g.visible=false
  if(t>=312.76&&t<320.46&&e.year>=1987){
   let contact=negative.flex(.075+.925*slide,.021).add(bed.position)
   technician.g.visible=true
   transferTech(technician,t,contact,'weed')
  }
  runBridge(t)
  if(t>=320.46&&t<324)e.roller=bridgeSpeed(t)
  const film=e.directed&&!e.walkInspection
  const back=film&&t>=324&&t<332&&!e.feltInspection
  assistant.g.visible=false
  match(film&&t>=324&&t<340?-1:t)
  const face=t<332&&!back
  install.installer.g.visible=face&&!film
  install.card.visible=face
  stock.vinyl.m.visible=!back
  stock.sheet.m.visible=t<332
  stock.sheet.m.material=normalPaper
  install.hinge.visible=t<332
  for(let m of install.felt.parts)m.visible=face
  transfer.m.visible=holder.visible&&t>=332&&t<339.3
  if(holder.visible){
   if(t<332){
    if(back){
     const press=e.pressurePass=application(t)
     stock.update(press)
     stock.sheet.m.material=screen
     screen.uniforms.toe.value.set(press.x,press.y,1-s(.001,.053,press.lift))
     screen.uniforms.travel.value.set(press.up?1:-1,Math.abs(Math.sin(press.y-1.57)),0)
    }else e.pressurePass=install.pressurePass(t)
   }
   else{
    install.stock.update({x:1.62,y:1.3,lane:6,progress:1,phase:1,before:0,t})
    if(transfer.m.visible){
     const progress=film?peel+.066*(1-drawBack(t,false)):peel
     const {high:contact,low}=transfer.flex(progress,.023)
     technician.g.visible=!film
     if(!film)transferTech(technician,t,contact,'peel',low)
     const shadow=transfer.m.material.uniforms
     shadow.handAt.value.set(contact.x,contact.y,film?0:1)
     if(film)shadow.otherAt.value.set(0,0,0)
     else shadow.otherAt.value.copy(low)
     shadow.edgeAt.value.z=0
    }
   }
  }
 })
}

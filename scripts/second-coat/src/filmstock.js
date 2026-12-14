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
// At the bench the two last passes cover the near edge of the masked V.
// The left worker keeps the register tab down. At the cut both workers
// take the near corners. Each cross section peels off the flat liner along
// a straight tangent, a changing circular bend, then an unsupported span.
function pickup(bed,cut,installer){
 const g=group(bed),assistant=actor('nick'),match=matchColour(assistant)
 const start=320.46,change=321.86
 const card=group(g)
 box(card,0,0,-.051,.0054,.182,.093,0x1f709b)
 box(card,0,0,-.004,.008,.185,.012,0xbaa882,'cloth')
 for(let k of [-1,1]){
  box(card,k*.003,0,-.077,.002,.176,.008,0x285271)
  for(let j=0;j<4;j++)box(card,k*.003,0,-.036-.006*j,.0015,.176,.0024,0x5796b5)
 }
 bake(card)
 const tape=shader(`
 uniform vec3 bar,thumb,guide;
 void main(){
  vec3 n=gl_FrontFacing?normalize(N):-normalize(N),v=normalize(cameraPosition-P);
  float dry=smoothstep(.002,.024,P.y-1.179);
  float tooth=.072*(noise(st*772.)-.5)+.039*(noise(st*vec2(113.,812.))-.5);
  float glint=.093*pow(max(dot(reflect(-v,n),normalize(vec3(.38,.91,.19))),0.),15.);
  vec3 d=P-bar;
  float lip=length(vec3(d.xy,max(abs(d.z)-.092,0.)));
  float shadow=.47*exp(-lip*132.)+.28*exp(-length(P-bar-vec3(-.073,0.,0.))*18.);
  float grip=.48*exp(-length(P-thumb)*32.)+.44*exp(-length(P-guide)*31.);
  vec3 color=(vec3(.684,.588,.41)+vec3(.16,.14,.126)*dry+tooth)*lightAt(n)+glint;
  gl_FragColor=vec4(fog(color*(1.-shadow-grip)),.482+dry*.188+tooth);
 }`,{bar:V(),thumb:V(),guide:V()},{transparent:true,depthWrite:false})
 const layer=(w,length,mat)=>{
  const m=mesh(g,new T.PlaneGeometry(w,length,46,98),mat,0xffffff,0,0,0)
  m.frustumCulled=false
  const pos=m.geometry.attributes.position,coords=[]
  for(let i=0;i<pos.count;i++)coords.push([-pos.getX(i),pos.getY(i)+.425])
  return {m,pos,coords}
 }
 const paper=layer(.918,.896,tape),letter=layer(.85,.85,cut.material)
 noShadow.push(paper.m)
 const shadow=shader(`
 uniform vec3 lip;
 void main(){
  float shade=(1.-smoothstep(.404,.458,abs(P.x-2.)))*exp(-abs(P.z-lip.z)*17.);
  gl_FragColor=vec4(vec3(.053,.026,.012),.29*shade*lip.x);
 }`,{lip:V()},{transparent:true,depthWrite:false})
 const foot=mesh(g,new T.PlaneGeometry(.942,.868),shadow,0xffffff,2,1.1778,13.08)
 foot.rotation.x=-Math.PI/2;noShadow.push(foot)
 return t=>{
  assistant.g.visible=g.visible=t>=start&&t<324
  match(t)
  if(!g.visible)return
  installer.g.visible=true
  const press=t<change,release=s(321.94,323.84,t),ease=s(323.46,324,t)
  const lead=s(321.867,322.47,t),second=s(322.05,322.68,t)
  const strip=.048*lead+.881*release
  const roll=.19*lead+.335*second+.095*release-.276*ease
  const pull=.019*release+.145*ease
  const tension=Math.sin(roll)
  const arc=.077-.038*release
  const set=s(320.44,320.92,t)
  function shape(x,z,dy=0){
   const slack=1-Math.min(1,(x/.452)**2)
   const bias=x*(.118*(lead-second)+.018*Math.sin(release*6.28))
   const front=strip+bias-.046*slack*Math.sin(Math.PI*release)
   const d=Math.max(0,front-z)
   const a=Math.min(roll,d/arc),straight=d-arc*a
   const bow=(.081*tension*s(.02,.5,d)+.035*ease)*slack
   const tab=s(.327,.444,Math.abs(x))*Math.exp(-(((z-.093)/.115)**2))
   const wave=.0038*tension*Math.sin(x*22.+z*11.+t*3.1)*s(.027,.28,d)
   const lay=.054*(1-set)*(1-s(-.025,.188,z))*(.41+.59*slack)
   const h=arc*(1-Math.cos(a))+straight*Math.sin(a)-bow+wave+lay+.154*ease
   const drift=d-arc*Math.sin(a)-straight*Math.cos(a)-pull*s(.006,.55,d)
   const y=1.1796+h+.012*tab+dy*Math.cos(a)
   return V(2+x,y,12.655+z+drift+dy*Math.sin(a))
  }
  cut.visible=false
  for(let layer of [paper,letter]){
   const pos=layer.pos
   for(let i=0;i<layer.coords.length;i++){
    const [x,z]=layer.coords[i],p=shape(x,z,layer===paper?0:-.00145)
    pos.setXYZ(i,p.x,p.y,p.z)
   }
   pos.needsUpdate=true;layer.m.geometry.computeVertexNormals()
  }
  foot.visible=!press
  shadow.uniforms.lip.value.set(lead*(1-ease),0,12.655+strip+bed.position.z)
  card.visible=press
  const manual=1-s(321.86,322.1,t)
  const tip=tape.uniforms
  tip.bar.value.set(0,0,0)
  for(let [a,k] of [[installer,1],[assistant,-1]]){
   const side=k>0?'l':'r',hand=k===1?tip.thumb:tip.guide
   const lift=k>0?second:lead,slip=k>0?.027:0
   const carry=s(322.5+slip*6,323.96,t)
   const look=s(322.26+slip*11,322.86+slip*9,t)
   const push=press&&k>0
   const work=s(320.46,321.02,t)-s(321.105,321.62,t)
   const liftCard=s(321.61,321.87,t)
   const cross=s(320.989,321.161,t)
   let seat=shape(-k*.447,.093+slip)
   if(push){
    const x=-.29+.481*work,z=.232-.131*cross
    const phi=.579+.104*work-.1*cross+.241*liftCard
    const crest=.0038+.079*liftCard+.013*Math.sin(Math.PI*cross)
    card.position.copy(shape(x,z));card.position.y+=crest
    card.quaternion.copy(frame([Math.cos(phi),-Math.sin(phi),.042-.069*cross],[0,0,1]))
    tip.bar.value.copy(card.position).add(bed.position)
    seat=card.position.clone().add(V(0,0,-.0785).applyQuaternion(card.quaternion))
   }
   const twist=(k<0?.084:-.048)*lift
   const point=seat.clone().add(bed.position)
   hand.value.copy(point)
   const base=push?1.32+.177*work:2-k*(.855+.059*carry)+(k<0?-.025:0)
   a.g.position.set(base,.308,bed.position.z+(push?12.189:12.239+.112*carry))
   const heels=shuffle(push?.128:-k*.059,1,carry,.139,.052)
   if(push)for(const shoe of Object.values(heels))shoe.p[0]-=.177*work
   else for(const [name,shoe] of Object.entries(heels)){
    const phase=name===side?s(.04,.47,carry):s(.5,.98,carry)
    shoe.p[2]+=.112*(phase-carry)
   }
   const effort=Math.sin(Math.PI*release)
   a.stand(t,{pelvis:[k*(push?.076*work:.034*effort),-.048-.03*effort-.015*manual,.015*lift],heels,
    turn:[0,k*(.234+.126*carry),.026*k*effort],shrug_l:.099*effort,shrug_r:.078*lift,
    tilt:[push?1.04-.101*cross:.852-.37*release+.061*effort+.022*k,k*(push?.489+.212*work:.398+.277*carry),.033*k+twist*.41],
    head:[.524-.269*release-.051*look,k*(.417+.329*carry+.026*lift),.052*k*effort],
    gaze:[-.06*look,.092*k*look,0],brow:.19+.17*effort,busy:side})
   let grip
   if(push){
    const q=card.quaternion.clone().multiply(euler(-.644+.357*work))
    grip=hold('card',local(a.g,point),q,null,[.247,-.716,-.933])
    grip.pressure=(.59+.34*Math.sin(work*Math.PI))*(1-liftCard)
    grip.close=.955+.043*grip.pressure
   }else{
    const across=.443+.492*carry
    const q=frame([k*across,-.184-.056*lift,.916-.659*carry],[-k*(.918-.724*carry),0,across])
    q.premultiply(euler(-roll*.891,twist,.045*k*lift))
    grip=hold('sheet',local(a.g,point),q,null,[k*(.55-.63*carry),-.96,-.6+1.26*carry])
    grip.close=.86+.13*lift;grip.ease=[0,.02,.17,.47,0]
    grip.pressure=.49+.24*lift+.129*effort
    grip.adjust=[0,.086,.14,.231,.002].map((v,j)=>v*(1-.54*effort)*(.81+.145*Math.sin(3*t+j+k)))
   }
   a.restArm(k>0?'r':'l',t,.059*Math.sin(2.9*t+k)-.089*effort)
   a.arm(side,grip)
   if(push){
    const palm=V(1,0,0).applyQuaternion(card.quaternion)
    const fore=a.hands[side].wrist(grip).sub(a.at.lowerarm_l).projectOnPlane(palm).normalize()
    const current=V(0,0,1).applyQuaternion(grip.q)
    const rot=new T.Quaternion().setFromUnitVectors(current,fore)
    grip.q.premultiply(new T.Quaternion().slerp(rot,.49))
    a.arm(side,grip)
   }else{
    const fore=a.hands[side].wrist(grip).sub(a.at['lowerarm_'+side]).normalize()
    const rot=new T.Quaternion().setFromUnitVectors(V(0,0,1).applyQuaternion(grip.q),fore)
    grip.q.premultiply(new T.Quaternion().slerp(rot,.52))
    a.arm(side,grip)
   }
   a.watch(grip.point.clone().lerp(local(a.g,shape(0,strip).add(bed.position)),push?.05:.12+.53*look))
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

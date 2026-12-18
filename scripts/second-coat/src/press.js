import {T,V,group,box,rod,orb,line,board,mesh,surface,shader,canvas,copy,label,animate,dated,bake,rng,frac,s,clamp} from './stage.js'
import {rounded,contact} from './transit.js'
import {actor,hold,frame,local,euler} from './anatomy.js'
import {shoeShadows} from './steps.js'
import {noShadow} from './renderer.js'

const ink=0x172029,body=0xd4d8d7,black=0x080f15,steel=0x747f82,alloy=0xbec4c3
const colors=[0x00a7ce,0xd92e79,0xfbc52a,0x252633,0x66cee0,0xe989a0,0xb3b5ba,0xe8592f]
const x0=5.51,z0=15.05,pitch=.05,cycle=1.02
// A landscape-format proof for the ferry commission. The bottom trim exits first.
function riverPrint(){
 return canvas(3072,1728,(c,w,h)=>{
  const dark='#102b38',paper='#fff0cd',red='#ee6239',r=rng(1907)
  c.fillStyle='#fffdf7';c.fillRect(0,0,w,h)
  function stroke(col,a,...pts){
   c.strokeStyle=col;c.lineWidth=a;c.beginPath()
   for(let [x,y] of pts)c.lineTo(x,y)
   c.stroke()
  }
  for(let x of [74,w-74])for(let y of [66,h-66]){
   stroke(dark,2,[x-28,y],[x+28,y]);stroke(dark,2,[x,y-28],[x,y+28])
   c.beginPath();c.arc(x,y,11,0,7);c.stroke()
  }
  for(let i=0;i<32;i++){
   c.fillStyle='#'+colors[i%8].toString(16).padStart(6,'0')
   c.globalAlpha=1-.2*Math.floor(i/8);c.fillRect(25,446+i*26,21,25)
  }
  c.globalAlpha=1
  copy(c,'R  /  08     +     PIGMENT     +     1 6 2 0   mm     +     SATIN     +     01',656,h-23,1094,19,dark)
  c.beginPath();c.rect(86,78,w-172,h-156);c.clip()
  let sky=c.createLinearGradient(0,78,0,990)
  for(let [v,col] of [[0,'#115270'],[.5,'#408890'],[.75,'#eca45a'],[1,'#fa662c']])sky.addColorStop(v,col)
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  c.fillStyle='#ffe5a0';c.beginPath();c.arc(2124,665,383,0,7);c.fill()
  for(let i=0;i<210;i++){
   let x=r()*w,y=r()*730
   c.fillStyle='rgba(255,232,169,.20)';c.fillRect(x,y,34+r()**3*506,2+6*r())
  }
  // Sawtooth mills, smokestacks and a suspension bridge in two spot colors.
  for(let j=0;j<2;j++){
   let col=j?dark:'#265566'
   for(let x=41;x<w;){
    let width=45+144*r(),top=690+132*r()+92*j
    c.fillStyle=col;c.fillRect(x,top,width,1035-top)
    c.fillRect(x+9,top-17,width*.26,18)
    if(r()>.74)c.fillRect(x+width*.62,top-165,18,171)
    for(let i=12;i<width-9;i+=18)for(let y=top+15;y<985;y+=25)if(r()>.58){
     c.fillStyle=r()>.38?'#ed9041':'#eca851';c.fillRect(x+i,y,8,14)
    }
    x+=width-3
   }
  }
  c.fillStyle=dark;c.fillRect(0,990,w,740)
  for(let ax of [519,1548,2577]){
   for(let j=0;j<35;j++){
    let x=ax+j*29.4,y=596-353*(2*j/35-1)**2,y2=596-353*(2*(j+1)/35-1)**2
    stroke(dark,10,[x,y],[x+29.7,y2]);stroke(dark,3,[x,y],[x,648])
   }
   for(let k of [-1,1]){
    stroke(dark,29,[ax+41*k,216],[ax+76*k,960])
    stroke('#efd49a',4,[ax+52*k,216],[ax+87*k,960])
   }
   for(let j=0;j<6;j++){
    let y=240+j*67
    stroke(dark,10,[ax-52,y],[ax+52,y],[ax-52,y+67]);stroke(dark,9,[ax-52,y],[ax+52,y+67])
   }
  }
  stroke(dark,53,[0,652],[w,652]);stroke(paper,4,[0,640],[w,640])
  for(let i=0;i<568;i++){
   let x=r()*w,y=1001+r()*209
   c.fillStyle=Math.abs(x-2044)<90+r()*365?(r()>.52?red:paper):'#21707a'
   c.fillRect(x,y,14+r()*117,1+r()*8)
  }
  copy(c,'R I V E R   L I N E',w/2,1463,2576,207,paper)
  copy(c,'P O R T   R I C H M O N D      /      P H I L A D E L P H I A',w/2,1595,1628,52,'#e9b460')
  stroke(red,10,[243,1569],[635,1569]);stroke(red,10,[w-243,1569],[w-635,1569])
 })
}
// Surface distance from the first nozzle, in metres. A straight bed, a fixed
// radius platen, unsupported span and wrap around the driven take-up core.
function web(g){
 const mat=shader(`
 uniform sampler2D proof;
 uniform float feed,sweep,indexing;
 void main(){
  float d=st.y,x=st.x;
  float across=1.-smoothstep(-.003,.003,x-abs(sweep));
  float done=sweep<0.?1.-across:across;
  float front=feed-.05+.05*done*(1.-indexing);
  float v=(feed-d)/.721;
  vec3 pic=pow(texture2D(proof,vec2(x,v<0.?0.:fract(v))).rgb,vec3(2.2));
  // Stagger the ink rows at the carriage and keep old ink fixed to
  // the paper as the feed roller advances.
  float pass=d+front-feed;
  float tooth=(noise(vec2(x,v)*vec2(5400.,1440.))-.5)*.00049;
  float coverage=smoothstep(-.00043,.0002,pass+tooth);
  float wet=coverage*(1.-smoothstep(.017,.189,d));
  float line=1.-smoothstep(.00025,.0013,abs(pass));
  float newInk=exp(-abs(x-abs(sweep))*59.)*(1.-indexing);
  vec3 col=mix(vec3(.96,.949,.922),pic,coverage);
  vec3 n=normalize(N),view=normalize(cameraPosition-P);
  vec3 r=reflect(-view,n);
  float strip=exp(-pow(abs(d-.147)*9.,2.));
  float hood=1.-.52*exp(-pow(abs(x-abs(sweep))*14.,2.))*exp(-abs(d-.035)*18.);
  float tire=1.-smoothstep(.15,.43,abs(fract((x-.5)*12.)-.5));
  float nip=exp(-abs(.097-d)*83.)*tire;
  vec3 key=lightAt(n)*.78+vec3(.19,.224,.27)+vec3(.59,.74,.89)*strip;
  key*=hood*(1.-.47*nip)*(.57+.43*smoothstep(.18,.55,P.y));
  float fleck=noise(vec2(x*1560.,v*844.));
  vec3 sheen=vec3(.096,.119,.141)*pow(max(dot(r,normalize(vec3(.03,.85,-.51))),0.),27.);
  float gloss=pow(max(0.,dot(r,normalize(vec3(-.16,.94,-.54)))),41.);
  sheen+=wet*vec3(.081,.102,.118)*(.35+gloss+newInk*.71+.046*sin(v*5130.));
  col*=1.-.095*wet-.126*line*newInk;
  gl_FragColor=vec4(fog(col*key*(.971+.058*fleck)+sheen),1.);
 }`,{proof:riverPrint(),feed:0,sweep:0,indexing:0})
 const rad=.092,edge=.136,arc=rad*Math.PI/2,span=.596,r=.063
 const obj=mesh(g,new T.PlaneGeometry(1,1,24,156),mat,0xffffff,0,0,0)
 const {position:p,uv}=obj.geometry.attributes
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),d=-.134+1.251*(1-uv.getY(i))
  const a=clamp((d-edge)/rad,0,Math.PI/2),j=clamp(d-edge-arc,0,span)
  const b=Math.max(0,d-edge-arc-span)/r
  let y=.994-rad*(1-Math.cos(a))-j-r*Math.sin(b)
  let z=Math.min(edge,d)+rad*Math.sin(a)-r*(1-Math.cos(b))
  z+=Math.sin(j*Math.PI/span)*(.004+.0016*Math.sin(21*u))
  p.setXYZ(i,1.62*(u-.5),y,z);uv.setY(i,d)
 }
 obj.geometry.computeVertexNormals()
 return mat.uniforms
}
function panel(g,lit){
 const lcd=canvas(768,372,(c,w,h)=>{
  c.fillStyle='#081b2a';c.fillRect(0,0,w,h)
  copy(c,'RIVER LINE    /    01',224,92,356,46,'#ecf4fa')
  copy(c,'1620 mm     ·     SATIN',222,157,359,32,'#7bbad2')
  for(let i=0;i<8;i++){
   c.fillStyle='#'+colors[i].toString(16).padStart(6,'0');c.fillRect(511+i*27,71+i%4*19,21,109-i%4*19)
  }
  c.fillStyle='#365c69';c.fillRect(47,214,674,2)
  copy(c,'MEDIA     /     ROLL',195,306,295,29,'#a1d0d7')
  c.fillStyle='#076956';c.fillRect(499,244,222,96)
  copy(c,'PRINT',610,315,143,44,'#effffd')
 })
 rounded(g,1.035,1.177,.28,.304,.187,.032,.014,black,'rubber')
 board(g,1.035,1.177,.297,.267,.13,surface('unlit',lcd,1.32))
 const state=board(g,1.113,1.14,.2981,.082,.036,surface('unlit',label('RUNNING','#0e7065','#edfff9',2.46,'700 100px Barlow',.089,false),1.33))
 state.userData.keep=true
 noShadow.push(state)
 for(let x of [.945,1,1.055,1.11]){
  rod(g,[x,1.038,.273],[x,1.038,.29],.016,black,'rubber',.015,22)
  orb(g,x,1.038,.289,.007,.007,.002,x===1.11?0x23ffa1:steel,lit)
 }
 return state
}
function casework(g){
 const lit=surface('litAlways',null,1.54)
 const tube=(x,y,z,w,r,c,m='nickel')=>rod(g,[x-w*.5,y,z],[x+w*.5,y,z],r,c,m,r,28)
 contact(g,0,0,2.75,1.09,.009)
 for(let k of [-1,1]){
  let x=k*.955
  rounded(g,x,.54,-.082,.115,.846,.194,.021,ink,'enamel')
  rounded(g,x,.135,0,.146,.08,.731,.018,ink,'enamel')
  for(let j of [-1,1]){
   tube(x,.052,j*.284,.085,.052,black,'rubber')
   tube(x,.052,j*.284,.088,.021,steel)
   box(g,x,.097,j*.284,.093,.06,.072,steel,'nickel')
  }
  box(g,x,.307,.061,.112,.145,.306,ink,'enamel')
  tube(k*.842,.306,.165,.054,.089,black,'rubber')
  tube(k*.875,.306,.165,.017,.066,0x37aabb,'enamel')
  rounded(g,k*1.037,1.081,-.031,.388,.612,.617,.044,body,'enamel')
  rounded(g,k*1.037,.86,-.031,.394,.143,.624,.027,ink,'rubber')
  box(g,k*1.038,.958,.279,.379,.011,.008,black)
  for(let j=0;j<16;j++)box(g,k*1.232,1.154,-.24+j*.017,.008,.122,.006,ink)
  for(let j of [-1,1])tube(k*1.186,1.353,j*.208,.01,.009,steel)
 }
 box(g,0,.402,-.107,1.87,.103,.114,ink,'enamel')
 tube(0,.306,.165,1.96,.033,steel)
 tube(0,.306,.165,1.625,.062,0xe5e3d7,'stock')
 tube(0,.902,.136,1.771,.09,steel)
 box(g,0,.927,.01,1.79,.125,.25,ink)
 box(g,0,1.174,-.21,1.798,.402,.156,black,'rubber')
 rounded(g,0,1.315,-.023,1.744,.124,.572,.024,ink,'enamel')
 box(g,0,1.309,.263,1.736,.003,.003,steel,'nickel')
 box(g,0,1.253,.189,1.731,.007,.013,0x99dafa,surface('litAlways',null,3.2))
 box(g,0,1.235,-.119,1.86,.024,.021,body,'nickel')
 tube(0,1.151,-.068,1.86,.024,alloy)
 tube(0,1.072,-.087,1.86,.018,steel)
 for(let j=-6;j<=6;j++){
  let x=j*.135
  tube(x,1.013,.097,.04,.0185,black,'rubber')
  tube(x,1.013,.097,.051,.008,steel)
  box(g,x,1.047,.097,.045,.039,.061,ink,'enamel')
  box(g,x,1.054,.13,.022,.004,.007,alloy,'nickel')
 }
 for(let k=0;k<8;k++){
  const x=-1.179+k*.04
  rounded(g,x,1.153,.28,.036,.211,.04,.005,ink,'rubber')
  box(g,x,1.212,.301,.022,.062,.002,colors[k],'enamel')
  box(g,x,1.102,.302,.024,.012,.003,steel,'nickel')
 }
 board(g,-1.038,.999,.279,.261,.044,surface('base',label('CHROMA   /   64','#d4d8d7','#101d26',6,'700 100px Barlow',.048,false)))
 const status=panel(g,lit)
 // Clear hinged guard with thin chrome highlights, just above the platen.
 const guard=board(g,0,1.16,.218,1.695,.191,shader(`void main(){
  vec3 r=reflect(normalize(P-cameraPosition),normalize(N));
  float soft=pow(max(dot(r,normalize(vec3(.2,.67,-.79))),0.),58.);
  gl_FragColor=vec4(vec3(.07,.137,.19)+soft*.45,.154+soft*.29);
 }`,{},{transparent:true,depthWrite:false}))
 guard.rotation.x=-.39;guard.userData.keep=true;noShadow.push(guard)
 box(g,0,1.07,.181,1.706,.008,.008,steel,'nickel')
 line(g,[[-1.07,.909,-.329],[-1.04,.81,-.422],[-1.12,.189,-.389],[-1.2,.006,-.35],[-1.87,.006,-.129],[-2.146,.102,-.19]],.009,black)
 bake(g)
 const head=group(g)
 rounded(head,0,1.137,.009,.177,.184,.115,.012,0x384959,'enamel')
 box(head,0,1.039,.023,.136,.085,.06,ink,'rubber')
 box(head,0,1.126,.072,.156,.122,.012,steel,'nickel')
 for(let j=0;j<8;j++){
  box(head,-.063+j*.018,1.15,.079,.011,.046,.004,black)
  box(head,-.063+j*.018,1.083,.083,.012,.009,.004,colors[j])
 }
 box(head,0,1.046,.057,.067,.006,.005,0x50f6f4,lit)
 bake(head)
 const spool=group(g,0,.306,.165)
 for(let k of [-1,1])for(let j=0;j<6;j++){
  let t=j*Math.PI/3
  box(spool,k*.87,.071*Math.cos(t),.071*Math.sin(t),.012,.023,.012,steel,'nickel').rotation.x=t
 }
 bake(spool)
 return {head,spool,status}
}
// A constant-length cable carrier doubles back on itself. Its moving
// bend travels half as fast as the print head. The dark links sit over
// four colored ink lines just behind the inspection window.
function umbilical(g){
 const segments=91,r=.022,straight=.914,arc=r*Math.PI
 const links=group(g),positions=[],indices=[]
 for(let i=0;i<segments;i++){
  const j=4*i
  positions.push(...Array(12).fill(0))
  indices.push(j,j+1,j+2,j+1,j+3,j+2)
 }
 const blank=new T.BufferGeometry()
 blank.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 blank.setIndex(indices)
 const chain=mesh(links,blank,'rubber',0x26262b,0,0,.091)
 chain.frustumCulled=false
 const tubes=[0x42bfc4,0xb54669,0xe3b354,0x262427].map((color,j)=>{
  const geo=new T.PlaneGeometry(1,1,segments,1),part=mesh(links,geo,'enamel',color,0,0,.098+j*.0004)
  part.frustumCulled=false
  return part.geometry
 })
 // Render the small and regularly spaced carrier shoes in one draw.
 const shoes=chain.geometry.attributes.position
 return (x,shake)=>{
  const turn=.5*(straight+x)
  for(let i=0;i<=segments;i++){
   const travel=(straight+arc)*i/segments
   const a=clamp((travel-turn)/r,0,Math.PI)
   const u=Math.min(travel,turn)+r*Math.sin(a)-Math.max(0,travel-turn-arc)
   const y=1.236-r*(1-Math.cos(a))+shake*travel
   if(i<segments){
    for(let k=0;k<4;k++){
     const d=(k<2?-1:1)*.0088,b=(k%2-.5)*.0101
     shoes.setXYZ(4*i+k,u+Math.sin(a)*d+Math.cos(a)*b,y+Math.cos(a)*d-Math.sin(a)*b,0)
    }
   }
   for(let j=0;j<4;j++){
    const p=tubes[j].attributes.position
    for(let k=0;k<2;k++){
     const d=(j-1.5)*.0027+(k-.5)*.0021
     p.setXYZ(i+k*(segments+1),u+Math.sin(a)*d,y+Math.cos(a)*d,0)
    }
   }
  }
  shoes.needsUpdate=true;chain.geometry.computeVertexNormals()
  for(let geo of tubes)geo.attributes.position.needsUpdate=true
 }
}
export function press(){
 const g=dated(group(undefined,x0,.308,z0,Math.PI),2011)
 g.name='64-inch roll printer'
 const {head,spool,status}=casework(g),paper=web(g),carry=umbilical(g)
 const printer=actor('iris'),soles=shoeShadows(printer)
 printer.g.position.set(4.19,.308,14.16)
 // Index finger is the constraint, not the palm. Work back from the glass
 // to the wrist as the remaining fingers curl clear of the control panel.
 animate(e=>{
  const dt=e.directed?e.t-411:e.time
  printer.g.visible=g.visible&&e.directed&&dt>=0&&dt<11.4
  if(!g.visible)return
  const elapsed=e.directed?clamp(dt-1.01,0,10.39):e.time+2
  const phase=frac(elapsed/cycle),row=Math.floor(elapsed/cycle)
  const advance=s(.856,.98,phase)
  const a=clamp(phase/.84),travel=a<.12?a*a/.2112:a>.88?1-(1-a)**2/.2112:(a-.06)/.88
  const dir=row%2?-1:1
  const pos=dir*(travel-.5)*1.75
  const feed=.406+pitch*(row+advance)
  const run=(!e.directed||dt>1.01&&dt<11.4)
  status.visible=run
  const shake=run?.00058*Math.sin(elapsed*93.18)*Math.exp(-Math.abs(phase-.86)*27.):0
  head.position.set(pos,shake,0);head.rotation.z=shake*2.1
  carry(pos,shake)
  paper.feed.value=feed;paper.indexing.value=advance
  paper.sweep.value=dir*(.5+pos/1.62)
  if(Math.abs(pos)>.809)paper.sweep.value=travel<.5?0:1
  spool.rotation.x=feed/.063
  const speed=s(0,.124,a)*(1-s(.88,1,a))
  if(run)e.printJob={x:x0-pos,y:1.386,z:z0-.13,feed,speed,advance,row}
  if(!printer.g.visible)return
  const t=e.t,reach=s(.08,.833,dt)-s(1.06,2.22,dt),press=s(.737,.896,dt)-s(.986,1.17,dt)
  const check=s(1.05,2.59,dt),inspect=s(4.47,7.63,dt)-s(9,11.76,dt)
  const settle=s(7.69,10.36,dt)
  const look=check*(.683-.109*pos)+.06*Math.sin(t*2.1)
  printer.stand(t,{pelvis:[.026*reach+.031*inspect-.039*settle,-.043-.029*inspect+.025*settle,.012*reach-.016*settle],
   tilt:[.107+.214*reach+.334*inspect-.043*settle,.151+.362*check,-.043*reach-.088*inspect],
   head:[.52-.103*check+.189*inspect,.26+look,.037*Math.sin(t*1.64)],
   gaze:[.066*inspect,.043-.157*pos*check,0],turn:[0,.086+.132*check,0],
   shrug_l:.062*reach,brow:.25+.28*reach,smile:.163*check,busy:'l'})
  const q=frame([.036,.223,1],[-.495,.928,.032])
  q.multiply(euler(.044*press,-.108*press,.11*Math.sin(Math.PI*reach)-.051*press))
  const finger=printer.hands.l.shape('point')
  const aim=local(printer.g,V(x0-1.118,1.447,z0-.325+.022*press))
  const wrist=aim.clone().sub(finger.tips.index.clone().applyQuaternion(q))
  wrist.lerp(V(.246+.05*check-.067*settle,.819-.023*inspect+.015*settle,.185+.119*inspect-.117*settle),1-reach)
  const arc=Math.sin(Math.PI*reach)
  wrist.x+=.039*arc;wrist.y+=.029*arc
  q.slerp(frame([.047,-.947,.558-.294*settle],[.292,.113,1]),1-reach)
  const h=hold('point',wrist,q,null,[.572,-.466,-.958])
  h.screen=aim;h.pressure=press
  h.adjust=[0,.157*press,.045+.091*(1-press),.137*press,.147*press+.069*arc]
  h.close=.098+.902*reach;h.loose='idle';h.ease=[1,.56,.49,.42,.65]
  printer.arm('l',h)
  // Once clear of the display, let the relaxed fingers fall in line with
  // the forearm. The wrist stays on its original path during this follow-through.
  const forearm=wrist.clone().sub(printer.at.lowerarm_l).normalize()
  const align=new T.Quaternion().setFromUnitVectors(V(0,0,1).applyQuaternion(h.q),forearm)
  h.q.premultiply(new T.Quaternion().slerp(align,.67*(1-reach)))
  printer.arm('l',h)
  const subject=local(printer.g,V(x0-.23*pos,1.33-.27*inspect,z0-.136))
  printer.watch(aim.clone().lerp(subject,check),.87-.14*inspect)
  printer.finish();soles()
 })
}

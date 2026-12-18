import {T,V,group,mesh,box,rod,board,orb,line,bake,canvas,shader,surface,s,animate,rng} from './stage.js'
import {flare,guide} from './art.js'
import {actor as player,local,hold} from './anatomy.js'
import {axial} from './grips.js'
import {shuffle} from './steps.js'
import {noShadow} from './renderer.js'

// One sixteenth of an inch is 5 drawing pixels. Leave one eighth of an inch
// clear at both ends. The first and last inch marks are 1.2192 metres apart.
export function steelRule(bench){
 const w=3860,h=197
 const engraving=canvas(w,h,c=>{
  let rand=rng(1958)
  const burnish=c.createLinearGradient(0,0,0,h)
  for(let [a,hex] of [[0,'#737875'],[.026,'#c6cabb'],[.42,'#a7aba6'],[.92,'#d8d5bd'],[1,'#898b85']])burnish.addColorStop(a,hex)
  c.fillStyle=burnish;c.fillRect(0,0,w,h)
  for(let i=0;i<4200;i++){
   c.fillStyle=rand()<.5?'#ede1bb30':'#19221e18'
   c.fillRect(rand()*w,rand()*h,rand()*263,.22+rand()*.45)
  }
  c.font='33px Mono';c.textAlign='center';c.fillStyle='#282725'
  for(let j=0;j<=768;j++){
   let x=10+j*5,n=j%16===0?68:j%8===0?52:j%4===0?38:j%2===0?30:18
   c.fillRect(x-1,3,j%8===0?3:1.56,n)
   if(j%16===0)c.fillText(j/16,Math.max(20,Math.min(w-27,x)),109)
  }
  c.font='18px Mono';c.textAlign='left'
  for(let j=0;j<=7;j++){
   c.fillText(j===0?'V S W     •     48 IN.':j*6+' IN.',j*480+18,157)
   c.fillRect(j*480+10,126,2,71)
   for(let k=1;k<12;k++)c.fillRect(j*480+10+k*40,k%2?181:169,2,k%2?16:28)
  }
 })
 const length=.0254*48.25
 box(bench,2.084,1.163,12.446,length,.005,.06255,0x98998b,'metal')
 board(bench,2.084,1.1657,12.446,length,.06255,surface('stock',engraving,.56),Math.PI).rotation.x=Math.PI/2
}
export function paperPattern(){
 return canvas(2048,2048,c=>{
  c.scale(2,2)
  const rand=rng(5813)
  c.fillStyle='#d9bd8b';c.fillRect(0,0,1024,1024)
  for(let i=0;i<23900;i++){
   c.fillStyle=i%2?'#3c210c17':'#fffbde26'
   c.fillRect(rand()*1024,rand()*1024,.48+rand()*1.11,.45+rand()*.36)
  }
  for(let j=0;j<=66;j++){
   c.fillStyle=j%4?'#846d4826':'#73583a40'
   c.fillRect(j*16,0,.65,1024);c.fillRect(0,j*16,1024,.65)
  }
  c.save();c.translate(99,132);c.scale(826/412,826/412);c.translate(-76,-96)
  const v=new Path2D(flare)
  c.strokeStyle='#886548';c.lineWidth=.631;c.setLineDash([3.4,1.25]);c.stroke(new Path2D(guide))
  c.setLineDash([]);c.strokeStyle='#5b3f26';c.lineWidth=1.32
  const unfinished=new Path2D(flare.replace(/ L[0-9.]+ 253 C.*?L118 151/,' M118 151').replace(/ Z$/,' L76 96'))
  c.stroke(unfinished)
  c.strokeStyle='#372719';c.lineWidth=.65;c.setLineDash([.19,3.01]);c.lineCap='round';c.stroke(v)
  c.setLineDash([7,3,2,3]);c.strokeStyle='#9f5330';c.lineWidth=.426
  for(let y of [96,474]){
   c.beginPath();c.moveTo(48,y);c.lineTo(512,y);c.stroke()
  }
  c.beginPath();c.moveTo(285,74);c.lineTo(285,489);c.stroke();c.restore()
  c.font='600 21px Barlow';c.fillStyle='#6c5139'
  c.fillText('VALE    /    PATTERN    01',92,965)
  c.font='14px Mono';c.fillText('LEFT STROKE',737,966)
  c.lineWidth=1.15;c.strokeStyle='#7e442b'
  c.beginPath();c.moveTo(855,959);c.lineTo(902,959);c.lineTo(892,951);c.moveTo(902,959);c.lineTo(892,967);c.stroke()
  for(let x of [47,979])for(let y of [54,970]){
   c.beginPath();c.arc(x,y,9,0,Math.PI*2);c.stroke()
   c.fillRect(x-13,y,26,.7);c.fillRect(x,y-13,.7,26)
  }
 })
}
// Trace the corrected shoulder of the same path that drives the plotter. The pencil
// moves in world coordinates so the line stays on the paper during the dolly.
export function pencilPass(parent){
 const actor=group(parent),hand=group(actor)
 let p=group(hand)
 rod(p,[0,0,0],[-.0022,.0028,-.0012],.00072,0x3b3635,'base',.00151,12)
 rod(p,[-.0022,.0028,-.0012],[-.0093,.0118,-.0051],.00151,0xe4b87e,'base',.00487,13)
 let tip=V(-.0093,.0118,-.0051)
 const point=t=>tip.clone().multiplyScalar(t).toArray()
 rod(p,point(1),point(10.5),.005,0x853020,'enamel',.005,6)
 rod(p,point(10.5),point(11.4),.0053,0xa9894f,'nickel',.0053,14)
 rod(p,point(11.4),point(11.85),.0049,0xa86659,'base',.0047,12)
 for(let t of [10.67,10.86,11.26])rod(p,point(t),point(t+.066),.00577,0xa17232,'nickel',.00576,18)
 bake(p)
 const drafter=player('iris',actor)
 let shade=shader(`
 void main(){
  vec2 q=st*2.-1.;
  gl_FragColor=vec4(.013,.008,.004,.38*max(0.,1.-dot(q,q)));
 }`,{},{transparent:true,depthWrite:false})
 let shadow=board(actor,-.081,.0023,-.051,.211,.198,shade);shadow.rotation.x=-Math.PI/2
 noShadow.push(shadow)
 const tracing=shader(`
 uniform vec3 points[7];
 void main(){
  float ao=0.;
  for(int j=0;j<6;j++){
   vec3 d=points[j]-P;
   float w=.007+.66*max(0.,d.y);
   if(j==5)w=.0037;
   ao+=.49*exp(-dot(d.xz,d.xz)/(w*w))/(1.+max(0.,d.y)*61.);
  }
  vec2 mark=P.xz-points[5].xz,lead=points[6].xz-points[5].xz;
  float a=clamp(dot(mark,lead)/max(.0001,dot(lead,lead)),0.,1.);
  ao+=.48*exp(-length(mark-lead*a)/(.002+.007*a))/(1.+a*3.7);
  gl_FragColor=vec4(.025,.012,.006,min(.55,ao));
 }`,{points:Array.from({length:7},()=>V())},{transparent:true,depthWrite:false})
 const contactShadow=board(actor,0,1.1781,0,.33,.31,tracing)
 contactShadow.rotation.x=-Math.PI/2;noShadow.push(contactShadow)
 const supportShade=board(actor,1.72,1.178,12.84,.156,.194,shade)
 supportShade.rotation.x=-Math.PI/2;noShadow.push(supportShade)
 const xy=(x,y)=>V(2+(.5-(99+(x-76)*826/412)/1024)*.85,1.17651,13.08+(.5-(132+(y-96)*826/412)/1024)*.85)
 const shoulder=Number(flare.match(/L([0-9.]+) 253/)[1])
 let path=new T.CurvePath()
 path.add(new T.LineCurve3(xy(118,151),xy(145,216)))
 path.add(new T.CubicBezierCurve3(xy(145,216),xy(153,228),xy(153,239),xy(shoulder,253)))
 path.add(new T.LineCurve3(xy(shoulder,253),xy(241,474)))
 const stroke=mesh(actor,new T.TubeGeometry(path,260,.00133,5,false),'base',0x322825,0,0,0)
 animate(e=>{
  const t=e.t
  const pause=s(286.96,287.54,t)-s(287.69,288.31,t)
  const travel=.302*s(285.23,287.42,t)+.698*s(287.7,292.12,t)
  const performance=e.directed&&t>=280&&t<294.96
  actor.visible=e.year<1987||e.directed&&t>=294.44&&t<296.82
  if(!actor.visible)return
  hand.visible=performance&&t>=284&&t<294.39
  const enter=1-s(284,285.23,t),leave=s(292.12,294.39,t)
  hand.position.copy(path.getPointAt(travel))
  hand.position.x-=.462*enter+.819*leave
  hand.position.y+=.105*(enter+leave)
  hand.position.z-=.711*enter+.321*leave
  hand.rotation.x=-.254+.088*travel-.088*(enter+leave)
  hand.rotation.y=.055*Math.cos(t*3.3)+.19*travel-.136*pause
  supportShade.visible=false
  drafter.g.visible=hand.visible
  if(hand.visible){
   const contact=hand.position.clone()
   const axis=tip.clone().normalize().applyQuaternion(hand.quaternion)
   contact.addScaledVector(axis,.049)
   const lean=s(12.646,13.319,hand.position.z)
   // Unwind from the far end of the diagonal with the pencil. The
   // working arm takes some of the travel before the torso catches up.
   const shift=Math.sin(travel*Math.PI),turn=Math.sin(travel*2*Math.PI)
   const step=.462*(1-enter)-.204*travel-.819*leave
   const heels=enter>0?shuffle(.462,2,1-enter):leave>0?shuffle(-.819,3,leave):shuffle(-.204,1,travel)
   const root=contact.x-.312-.021*shift+.025*turn
   const depth=12.148+.287*lean-.23*enter-.298*leave-.018*shift
   const origin=xy(118,151).x-.312-.462-.055*.59
   for(const [side,shoe] of Object.entries(heels)){
    const lead=side==='l'?0:.5
    const progress=(duration,value,reverse=false)=>{
     const p=duration*value,whole=Math.floor(p)
     const start=reverse?.5-lead:lead
     return (whole+s(start+.018,start+.46,p-whole))/duration
    }
    shoe.p[0]+=origin+step-root
    const enterFoot=progress(2,1-enter)
    const leaveFoot=progress(3,leave,true)
    const bedSlip=.176*s(294.1,295,t)
    shoe.p[2]+=12.148+.287*(enterFoot-progress(1,travel,true))-.23*(1-enterFoot)-.291*leaveFoot-depth-bedSlip
   }
   drafter.g.position.set(root,.308,depth)
   drafter.stand(t,{heels,pelvis:[.014*turn,-.072-.008*shift,.006+.043*lean-.058*leave-.052*shift],turn:[0,-.11*shift,0],tilt:[.583+.602*lean,-.218+.107*turn,-.079-.04*shift],
    head:[.887+.091*lean-.11*leave,.332-.157*shift,-.051+.053*turn],gaze:[.054*turn,-.086*shift,0],shrug_l:.011+.068*shift,brow:.34-.218*leave,busy:'lr'})
   const h=axial('pencil','l',local(drafter.g,contact),axis,[.426,-.084+.18*(enter+leave),.964],[.31,-.298,-.729])
   h.close=.915+.085*shift;h.ease=[0,0,.023,.31,.023]
   h.pressure=(1-enter-leave)*(.63-.31*pause+.084*Math.sin(11.3*t))
   h.adjust=[0,.013,.036,.168,.002].map((v,j)=>v*(pause+.17*Math.sin(t*5.2+j)**2))
   // Roll around the fixed pencil axis as the forearm comes back.
   h.q.premultiply(new T.Quaternion().setFromAxisAngle(axis,-.033*turn+.071*shift+.018*pause))
   // The little finger skims the paper on a long stroke. Rotate around
   // the pencil shaft to bring that edge of the hand down to the page.
   const orientation=h.q.clone()
   const edge=angle=>{
    h.q.setFromAxisAngle(axis,angle).multiply(orientation)
    drafter.arm('l',h)
    const k='pinky_03_l'
    return drafter.end[k].clone().sub(drafter.rest[k]).applyQuaternion(drafter.ori[k]).add(drafter.at[k]).y+drafter.g.position.y-1.185
   }
   const p0=edge(0),slope=(edge(.09)-edge(-.09))/.18
   edge((1-enter-leave)*.34*Math.tanh(-p0*slope/(.34*(slope*slope+.00005))))
   // Plant the other hand for the long pull. Its five finger pads share the drawing plane.
   const release=s(291.18,293.96,t)
   const flat=V(1.721-.395*enter-.782*release,1.1765+.111*(enter+release),12.928-.49*enter-.44*release)
   const az=.617-.477*travel+.465*release
   const support=hold('support',local(drafter.g,flat),[Math.sin(az),-.225,Math.cos(az)],
    [Math.cos(az),0,-Math.sin(az)],[-.56,-.02,-.415])
   support.close=1-.39*(enter+release)
   support.pressure=(1-enter-release)*(.38+.5*lean)
   support.adjust=[.011,.006,.023,.071,.027].map((v,j)=>v*(.58+.39*Math.sin(t*2.5+j)))
   support.loose='idle'
   drafter.arm('r',support)
   drafter.watch(local(drafter.g,hand.position).add(V(-.006*pause,0,-.008*(1-pause))))
   drafter.finish()
   const shadows=tracing.uniforms.points.value
   const paper=V(0,0,-.176*(1-s(294.1,295,t)))
   for(const [i,name] of ['thumb','index','middle','ring','pinky'].entries()){
    const k=name+'_03_l'
    shadows[i].copy(drafter.end[k]).sub(drafter.rest[k]).multiplyScalar(.79)
     .applyQuaternion(drafter.ori[k]).add(drafter.at[k]).add(drafter.g.position).add(paper)
   }
   shadows[5].copy(hand.position).add(paper)
   shadows[6].copy(shadows[5]).addScaledVector(axis,.164)
   contactShadow.position.copy(hand.position).add(V(-.051,.0017,-.049))
   supportShade.position.set(flat.x-.035*Math.sin(az),1.1782,flat.z-.041)
   supportShade.visible=enter<.036&&release<.083
  }
  contactShadow.visible=shadow.visible=hand.visible&&enter+leave<.037
  shadow.position.copy(hand.position).add(V(-.061,.0023,-.068))
  stroke.geometry.setDrawRange(0,Math.round(260*(performance?travel:1))*30)
 })
}

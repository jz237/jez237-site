import {T,V,group,mesh,box,rod,board,orb,line,bake,canvas,shader,surface,s,animate,rng} from './stage.js'
import {flare,guide} from './art.js'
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
 box(bench,2.084,1.163,12.58,length,.005,.06255,0x98998b,'metal')
 board(bench,2.084,1.1657,12.58,length,.06255,surface('stock',engraving,.56),Math.PI).rotation.x=Math.PI/2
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
 const skin=0xb67b57
 orb(hand,-.089,.049,-.084,.043,.038,.064,skin,'skin')
 // The first finger arches over the pencil. The last two rest on the paper.
 const finger=(pts,r)=>{line(hand,pts,r,skin,'skin',23);orb(hand,...pts.at(-1),r*.997,r,r,skin,'skin')}
 finger([[-.076,.06,-.078],[-.069,.058,-.05],[-.048,.04,-.029],[-.022,.022,-.023]],.012)
 finger([[-.082,.074,-.06],[-.071,.084,-.024],[-.05,.072,.001],[-.028,.05,.003],[-.0233,.034,-.008]],.0111)
 finger([[-.096,.052,-.056],[-.091,.046,-.017],[-.072,.03,.009],[-.047,.013,.006],[-.033,.013,-.011]],.0108)
 finger([[-.109,.044,-.056],[-.108,.035,-.019],[-.088,.012,.009],[-.066,.011,.009],[-.059,.013,-.009]],.0101)
 finger([[-.12,.035,-.061],[-.126,.026,-.022],[-.112,.01,.002],[-.093,.01,.003]],.0091)
 orb(hand,-.0187,.023,-.0295,.006,.008,.0033,0xe1ac8a,'skin')
 orb(hand,-.017,.041,-.008,.0037,.007,.005,0xe1ac8a,'skin')
 rod(hand,[-.101,.048,-.098],[-.146,.063,-.147],.034,skin,'skin',.042,22)
 rod(hand,[-.138,.06,-.139],[-.188,.076,-.194],.044,0x8d907c,'cloth',.057,32)
 for(let k of [.08,.77,.85]){
  const a=V(-.138,.06,-.139),b=V(-.188,.076,-.194)
  let r=.044+k*.013+.0008
  rod(hand,a.clone().lerp(b,k).toArray(),a.clone().lerp(b,k+.032).toArray(),r,0x6b6d61,'cloth',r+.00046,32)
 }
 // The reaching forearm rolls over the table edge. Give the weave slack at
 // the cuff and where the fabric gathers at the elbow.
 const sleeveLine=new T.CatmullRomCurve3([
  V(-.166,.071,-.169),V(-.229,.084,-.237),V(-.315,.09,-.342),V(-.406,.103,-.462),
  V(-.51,.178,-.629),V(-.651,.269,-.902),V(-.711,.334,-1.016)
 ])
 let sleeve=new T.TubeGeometry(sleeveLine,106,1,32,false)
 let ap=sleeve.attributes.position,uv=sleeve.attributes.uv
 for(let j=0;j<ap.count;j++){
  const u=uv.getX(j),a=uv.getY(j)*Math.PI*2
  let center=sleeveLine.getPointAt(u),arm=V().fromBufferAttribute(ap,j).sub(center)
  let fold=.0033*Math.sin(u*111+Math.cos(a+.55)*4)+.0026*Math.sin(166*u+6*Math.cos(a*2-.75))
  let thick=.048+.031*s(0,.247,u)-.006*s(.254,.333,u)+.022*s(.35,.58,u)
  thick+=fold*(.2+.64*Math.exp(-(((u-.343)/.065)**2))+.6*Math.exp(-(((u-.09)/.063)**2)))
  thick+=.002*Math.cos(a*5-9*u)+.0024*Math.cos(a*3+u*15)
  arm.multiplyScalar(thick).add(center)
  ap.setXYZ(j,arm.x,arm.y,arm.z)
 }
 sleeve.computeVertexNormals()
 mesh(hand,sleeve,'cloth',0x3e4b4d,0,0,0)
 for(let j=0;j<3;j++){
  const q=.013*j+.016
  rod(hand,[-.179-q,.075,-.186-q],[-.194-q,.079,-.201-q],.055+j*.0011,0x374240,'cloth',.054,23)
 }
 bake(hand)
 let shade=shader(`
 void main(){
  vec2 q=st*2.-1.;
  gl_FragColor=vec4(.013,.008,.004,.38*max(0.,1.-dot(q,q)));
 }`,{},{transparent:true,depthWrite:false})
 let shadow=board(hand,-.081,.0023,-.051,.211,.198,shade);shadow.rotation.x=-Math.PI/2
 noShadow.push(shadow)
 const xy=(x,y)=>V(2+(.5-(99+(x-76)*826/412)/1024)*.85,1.17651,13.08+(.5-(132+(y-96)*826/412)/1024)*.85)
 const shoulder=Number(flare.match(/L([0-9.]+) 253/)[1])
 let path=new T.CurvePath()
 path.add(new T.LineCurve3(xy(118,151),xy(145,216)))
 path.add(new T.CubicBezierCurve3(xy(145,216),xy(153,228),xy(153,239),xy(shoulder,253)))
 path.add(new T.LineCurve3(xy(shoulder,253),xy(241,474)))
 const stroke=mesh(actor,new T.TubeGeometry(path,260,.00133,5,false),'base',0x322825,0,0,0)
 animate(e=>{
  const t=e.t,travel=s(285.23,292.12,t)
  const performance=e.directed&&t>=280&&t<294.96
  actor.visible=e.year<1987
  if(!actor.visible)return
  hand.visible=performance&&t>=284&&t<294.39
  const enter=1-s(284,285.23,t),leave=s(292.12,294.39,t)
  hand.position.copy(path.getPointAt(travel))
  hand.position.x-=.462*enter+.819*leave
  hand.position.y+=.105*(enter+leave)
  hand.position.z-=.711*enter+.321*leave
  hand.rotation.y=.055*Math.cos(t*3.3)+.19*travel
  shadow.visible=enter+leave<.037
  stroke.geometry.setDrawRange(0,Math.round(260*(performance?travel:1))*30)
 })
}

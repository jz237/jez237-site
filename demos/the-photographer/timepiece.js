import * as T from 'three';
import {label,basic} from './batch.js';
import {line,random} from './grain.js';

const {PI,cos,sin}=Math,tau=PI*2;
function dial(){
 return basic(label('watch',704,704,g=>{
  const r=random(17);
  g.translate(352,352);g.textAlign='center';g.textBaseline='middle';
  function layer(rad,col){
   g.beginPath();g.arc(0,0,rad,0,tau);g.fillStyle=col;g.fill()
  }
  function circle(rad,col,line=1){
   g.beginPath();g.arc(0,0,rad,0,tau);g.strokeStyle=col;g.lineWidth=line;g.stroke()
  }
  function ticks(n,out,big,small,color,width){
   g.save();
   for(let j=0;j<n;j++){
    line(g,color,0,-out,0,-(out-(j%5?small:big)),j%5?width:width*1.86);
    g.rotate(tau/n)
   }
   g.restore()
  }
  const navy='#211c1b',red='#942814',cream='#e9ddbd';
  const light=g.createRadialGradient(-62,-108,10,0,0,349);
  for(const [t,c] of [[0,'#fffbe8'],[.621,'#fff1d5'],[.934,cream],[1,'#907255']])light.addColorStop(t,c);
  layer(352,light);
  for(let i=0;i<6143;i++){
   g.fillStyle=i%2?'#50351519':'#ffffff64';
   g.fillRect((r()-.5)*678,(r()-.5)*678,r()*2.51,r()*2)
  }
  circle(325,navy,2);circle(297,navy,1.6);
  ticks(60,325,28,15,navy,3.3);ticks(300,325,8,7,navy,1.3);
  circle(237,'#805d3c');
  for(let j=0;j<12;j++){
   const a=tau*j/12;
   g.font='bold 31px Georgia,serif';g.fillStyle=red;
   g.fillText(String(j===0?60:j*5),266*sin(a),-266*cos(a)+2);
   if(j===6)continue;
   g.font='bold 71px Georgia,serif';g.fillStyle=navy;
   const offset=j===5||j===7?202:191;
   g.fillText(String(j||12),offset*sin(a),-offset*cos(a)+6)
  }
  g.fillStyle=navy;g.font='italic 39px Georgia,serif';g.fillText('Market',0,-104);
  g.font='17px Block,Arial,sans-serif';g.fillText('1 7    J E W E L S',0,-74);

  g.translate(0,152);
  layer(89,'#fff6da');layer(86,'#b3a285');layer(83,cream);circle(78,navy);
  ticks(60,78,11,5,navy,1.5);
  g.fillStyle=navy;g.font='21px Georgia,serif';
  for(let i=0;i<6;i++)g.fillText(String(10*(i||6)),53*sin(i*tau/6),-53*cos(i*tau/6)+2);
  circle(38,'#b39c76');circle(35,'#88745b');
  for(let i=0;i<13;i++)circle(32-i*2,'#a38a672d')
 }))
}

// Blue steel. Each hand has a punched spade, its own centre pin and a
// bevel running down the shank. Dial art is still sharp under the glass.
function hand(n,material){
 const s=new T.Shape(),size=[.0156,.0281,.00628][n],w=[.00088,.00054,.00022][n];
 s.moveTo(0,-size*.187);s.lineTo(-w*.76,-size*.073);s.lineTo(-w*.52,size*.514);
 s.bezierCurveTo(-w*.53,size*.63,-w*2.24,size*.673,-w*1.54,size*.741);
 s.lineTo(0,size);s.lineTo(w*1.54,size*.741);
 s.bezierCurveTo(w*2.24,size*.673,w*.53,size*.63,w*.52,size*.514);
 s.lineTo(w*.76,-size*.073);s.closePath();
 const hole=new T.Path();hole.absellipse(0,size*.709,w*.81,w*1.07,0,tau,true);s.holes.push(hole);
 const geo=new T.ExtrudeGeometry(s,{depth:w*.242,bevelSegments:1,bevelThickness:w*.106,bevelSize:w*.085,steps:1,curveSegments:6});
 return new T.Mesh(geo,material)
}

function velvet(){
 const m=new T.MeshPhongMaterial({vertexColors:true,shininess:3,specular:0x18120f});
 m.customProgramCacheKey=()=>'silk-lining';
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 nap;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n nap=position;');
  s.fragmentShader='varying vec3 nap;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   float worn=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.1);
   vec3 fleck=fract(nap.zyx*vec3(852.4,1021.5,1318.7));
   fleck+=dot(fleck,fleck.yzx+17.731);
   float pile=fract((fleck.x+fleck.y)*fleck.z)*2.-1.;
   float retain=1.-smoothstep(.00019,.0011,length(fwidth(nap)));
   outgoingLight=outgoingLight*(1.+pile*.33*retain)+diffuseColor.rgb*(.3+2.26*worn)+vec3(.031,.019,.012)*worn;
   #include <opaque_fragment>
  `)
 };
 return m
}

function presentation(b,x,y,z,h){
 const {gold,grain,shadow}=h,co=0x352414,trim=0xd6a451;
 const old=b.basis;
 const local=(xx,yy,zz,rx=0)=>old.clone().multiply(new T.Matrix4().makeRotationX(rx).setPosition(x+xx,y+yy,z+zz));
 shadow(b,x,y,z+.023,.263,.293);
 b.basis=local(0,0,0);
 const cushion=velvet();
 // Open leather case with a metal catch, piano hinge and a rolled lip.
 b.box(0,.0121,.002,.139,.024,.172,co,grain);
 b.box(0,.0236,.002,.137,.0026,.169,trim,gold);
 b.box(0,.026,.002,.132,.0047,.164,0x451222,cushion);
 b.box(0,.015,.089,.029,.017,.003,0xa07442,gold);
 b.box(0,.014,.091,.02,.009,.002,0x4c3418);
 b.box(0,.014,.093,.018,.007,.003,trim,gold);
 for(let i=-2;i<=2;i++){
  const s=i*.022;
  b.rod([s-.0107,.03,.033],[s+.0107,.03,.033],.0056,i%2?trim:0x845728,gold,14)
 }
 const mount=local(0,.094,0,-.493);
 b.basis=mount;
 b.box(0,.006,-.0091,.139,.161,.018,co,grain);
 b.box(0,.006,.0002,.138,.159,.0027,trim,gold);
 b.box(0,.006,.0018,.134,.156,.0027,0x311121,cushion);
 b.box(0,.006,.0044,.121,.143,.0056,0x791d2d,cushion);
 for(const s of [-1,1]){
  b.rod([s*.063,-.067,.004],[s*.063,.079,.004],.0032,0x8a263c,cushion);
  b.rod([-.063,.006+s*.073,.004],[.063,.006+s*.073,.004],.0032,0x8a263c,cushion);
  b.rod([s*.067,-.071,.003],[s*.067,.083,.003],.0006,trim,gold);
  b.rod([-.067,.006+s*.077,.003],[.067,.006+s*.077,.003],.0006,trim,gold)
 }
 const rear=b.basis;
 b.basis=b.basis.clone().multiply(new T.Matrix4().makeRotationX(-1.57));
 b.add(new T.CylinderGeometry(1,1,1,46),0,-.007,0,.0387,.00092,.0394,0x441320,cushion);
 b.basis=old;
 return rear
}
function casework(b,h){
 const {gold}=h;
 const circle=new T.CircleGeometry(1,72),rim=(z,r,t,c)=>{
  b.add(new T.TorusGeometry(r,t,6,63),0,0,z,1,1,1,c,gold)
 };
 const pure=0xd2994a,brass=0x926030;
 // The shell bulges out to a rolled edge around a recessed enamel dial.
 const profile=[
  [.001,.006],[.031,.006],[.034,.007],[.0358,.009],[.036,.014],
  [.0353,.017],[.033,.019],[.031,.0187],[.0309,.0161],[.030,.0159]
 ].map(([r,z])=>new T.Vector2(r,z));
 b.add(new T.LatheGeometry(profile,71),0,0,0,1,1,1,pure,gold,[PI/2,0,0]);
 rim(.018,.0333,.00118,pure);
 rim(.0189,.0316,.00071,brass);
 rim(.014,.03592,.00068,brass);
 for(let i=0;i<86;i++){
  const a=tau*i/86;
  b.add(new T.SphereGeometry(1,5,3),.0347*sin(a),.0347*cos(a),.01755,.00072,.00072,.00081,i%2?pure:0xc18b39,gold);
 }
 b.add(circle,0,0,.01627,.03123,.03123,1,0xfffefa,dial());
 b.add(new T.TorusGeometry(.0115,.00154,8,43),0,.0501,.011,1.07,.963,1,pure,gold);
 const spool=(y,l,r,c)=>b.add(new T.CylinderGeometry(r,r,l,18),0,y,.011,1,1,1,c,gold);
 spool(.037,.0091,.0033,pure);spool(.039,.003,.0044,brass);
 for(let j=0;j<5;j++)spool(.0411+.0012*j,.0011,[.004,.005,.0054,.005,.004][j],j%2?brass:pure);
 for(const side of [-1,1])b.rod([side*.015,.045,.011],[side*.003,.045,.011],.00126,pure,gold);
 const pin=(y,z,r,c)=>b.add(new T.SphereGeometry(1,13,7),0,y,z,r,r,r*.713,c,gold);
 pin(0,.0178,.00188,0x31352a);pin(0,.0189,.00112,pure);
 pin(-.01347,.01692,.00071,pure);
 // A thin convex mineral crystal. At grazing angles it picks up the skylight.
 const glass=new T.MeshPhongMaterial({transparent:true,opacity:.089,depthWrite:false,color:0x859ba2,specular:0xffffff,shininess:81,side:T.FrontSide});
 b.add(new T.SphereGeometry(.108,36,5,0,tau,0,.293),0,0,-.084,1,1,1,0xffffff,glass,[PI/2,0,0]);
}

export function timepiece(b,x,y,z,h){
 const original=b.basis;
 const mount=presentation(b,x,y,z,h);
 b.basis=mount;casework(b,h);b.basis=original;
 const steel=new T.MeshPhongMaterial({color:0x132540,specular:0x3c549c,shininess:61});
 const hands=[0,1,2].map(n=>hand(n,steel));
 const pivot=new T.Group();
 pivot.matrixAutoUpdate=false;pivot.matrix.copy(mount);
 for(const [n,m] of hands.entries()){
  m.position.set(0,n===2?-.01347:0,[.01683,.01765,.01679][n]);
  pivot.add(m)
 }
 const periods=[43200,3600,60];
 function tick(age){
  const seconds=9*3600+4*60+23+age;
  for(let j=0;j<3;j++)hands[j].rotation.z=-tau*(j===2?Math.floor(seconds*5)/5:seconds)/periods[j]
 }
 return {tick,pivot}
}

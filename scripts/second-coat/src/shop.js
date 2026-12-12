import {T,V,scene,group,box,rod,board,orb,glow,line,bake,dated,animate,shader,surface,canvas,label,copy,mix,s,rng,U,mesh} from './stage.js'
import {rounded} from './transit.js'
import {finishing} from './filmstock.js'
import {paintV,flare} from './art.js'
import {windowUnit} from './block.js'
import {noShadow,noGlass} from './renderer.js'
const pi=Math.PI,oak=0x874727,frame=0x163839,black=0x1c2021,gold=0xd49743,brass=0x956837,cream=0xffe9b6,white=0xfff6d5
const grey=0xa7abaa
let rand=rng(677)
let glass,light,neon
function gilding(){
 let texture=canvas(2048,1024,(c,w,h)=>{
  for(let [x,y,col] of [[12,16,'#221f17'],[0,0,'#ffcf62']]){
   c.save();c.translate(x,y)
   copy(c,'V A L E',1024,490,1570,312,col,'bold 100px Georgia')
   copy(c,'S I G N    W O R K S',1024,702,1650,130,col,'600 100px Barlow')
   c.fillStyle=col;c.fillRect(212,786,1624,4)
   copy(c,'G I L D I N G      •      L E T T E R I N G',1024,894,1175,62,col,'bold 100px Georgia')
   c.restore()
  }
 })
 return surface('lit',texture,.66)
}
export const entry=[-3.175,8.825]
export function shop(){
 let g=group(),upper=group(scene,2,0,8,pi)
 glass=surface('glass',null,.195);light=surface('litAlways',null,3.2);neon=surface('litTube',null,5.4)
 box(g,2,7.68,12.59,12,7.55,9.16,0xe4ccbe,'row')
 box(g,2,11.47,12.54,12.32,.14,9.55,0x514b46)
 for(let y of [5.81,9.12])for(let j=-2;j<=2;j++)windowUnit(upper,2.33*j,y,0,1.18,1.96,cream,2,j===1&&y>8)
 for(let j=0;j<4;j++)for(let y of [5.81,9.12]){
  let side=group(scene,-4,0,9.47+j*2.13,-pi/2)
  windowUnit(side,0,y,0,1.09,1.88,cream,1);bake(side)
 }
 for(let y of [4.13,10.92,11.28,11.52])box(upper,0,y,.085,12.21,.16,.36,frame)
 for(let j=0;j<35;j++)box(upper,-5.81+j*.34,11.12,.161,.108,.33,.14,cream)
 bake(upper)
 // Shell and chamfered recessed transom
 box(g,2,2.06,17,12,4,.38,0xf6dfb3,'plaster')
 box(g,7.84,2.06,12.54,.36,4,9.13,0xcd986d,'row')
 box(g,-3.85,2.06,13.34,.29,4,7.35,0xe1aa7c,'row')
 box(g,2.84,.216,12.46,10.38,.172,8.94,0xa18d73,'oak')
 box(g,-3.18,.21,13.35,1.68,.18,7.4,0xa18d73,'oak')
 box(g,2,3.94,12.52,12,.15,9.02,0xd5cdb2)
 for(let x of [-2.34,1.24,4.59,7.81]){
  box(g,x,2.13,8.076,.239,3.91,.32,frame)
  box(g,x,1.91,7.885,.127,3.08,.069,0x43605a)
  for(let y of [.36,.73,2.91,3.13,3.99])box(g,x,y,8.052,.326,.112,.415,brass,'metal')
 }
 let storefront=group()
 let windowGlass=shader(`uniform sampler2D windowMap;
 void main(){
  vec2 u=gl_FragCoord.xy*pixel;
  float rain=noise(vec2(P.x*216.,P.y*42.+time*.91));
  vec2 q=vec2(1.-u.x,u.y)+vec2(.003,.004)*wet*(rain-.51);
  vec3 mirror=texture2D(windowMap,q).rgb;
  float fresnel=pow(1.-abs(normalize(P-cameraPosition).z),2.);
  gl_FragColor=vec4(mirror+vec3(.003,.009,.016),min(.89,.067+reflectivity+fresnel*.51));
 }`,{},{transparent:true,depthWrite:false})
 for(let x of [-.56,2.92,6.16]){
  let w=x<0?3.31:2.96
  box(g,x,.502,8.084,w,.58,.203,frame)
  box(g,x,.789,8.06,w,.088,.32,cream)
  box(g,x,2.8,8.06,w,.091,.21,frame)
  box(g,x,3.02,8.06,w,.072,.21,frame)
  for(let j=-2;j<=2;j++)box(g,x+j*.52,2.911,8.013,.025,.18,.037,brass)
  board(storefront,x,1.91,8.07,w,2.16,windowGlass,pi)
 }
 noShadow.push(storefront);noGlass.push(storefront)
 let rearGold=dated(group(),1926,1984)
 board(rearGold,-.56,1.873,8.076,3.18,1.61,gilding(),pi)
 let vinyl=dated(group(),1984)
 board(vinyl,-.56,1.946,8.076,1.41,1.41,surface('lit',canvas(1024,1024,c=>paintV(c,48,65,926,'#ffc053')),.62),pi)
 const sign=group(scene,2.77,3.53,7.962,pi)
 box(sign,0,0,0,10.5,1.02,.243,frame)
 for(let y of [-.502,.502])box(sign,0,y,.084,10.61,.084,.216,gold,'metal')
 for(let [from,to,name,bg,fg,font] of [
  [1926,1953,'VALE   SIGN   WORKS','#173437','#ffce73','bold 100px Georgia'],
  [1953,1984,'V A L E    •    E L E C T R I C','#541f1a','#ffd6a3','600 100px Barlow'],
  [1984,2011,'NORTH BANK   /   VINYL','#184469','#fcf0d8','italic bold 100px Arial'],
  [2011,2061,'BANKSIDE    •    PRINT   +   CUT','#262830','#e8f0e4','700 100px Barlow'],
  [2061,3000,'R I V E R   W O R K S     /     2 4','#09353b','#f1c38d','600 100px Barlow']
 ])dated(board(sign,0,0,.128,10.36,.943,surface('lit',label(name,bg,fg,10.88,font,.068,false),1.09)),from,to).userData.keep=true
 for(let j=0;j<7;j++)for(let y of [-.41,.41])rod(sign,[j*1.7-5.1,y,.116],[j*1.7-5.1,y,.14],.023,brass,'metal')
 bake(sign)
 let aw=group(scene,2.77,3.043,7.91)
 let fabric=canvas(1536,256,c=>{for(let j=0;j<48;j++){c.fillStyle=j%2?'#2d524c':'#eddbaf';c.fillRect(j*32,0,32,256)}})
 board(aw,0,-.24,-.82,10.51,1.78,surface('base',fabric),pi).rotation.x=1.28
 board(aw,0,-.631,-1.668,10.49,.31,surface('base',fabric),pi)
 for(let x of [-5.04,-1.67,1.72,5.04])rod(aw,[x,-.985,0],[x,-.47,-1.64],.021,iron)
 bake(aw)
 let corner=group(scene,entry[0],0,entry[1],-pi*.75)
 box(corner,0,.224,-.465,2.29,.161,1.64,0xfff7e1,'cement')
 box(corner,0,.167,.566,2.34,.094,.54,0xf7efe4,'cement')
 box(corner,.658,.218,.815,.15,.014,.06,0x998b74)
 let tile=canvas(1024,256,(c,w,h)=>{
  c.fillStyle='#f1e5c6';c.fillRect(0,0,w,h)
  for(let i=0;i<48;i++)for(let j=0;j<12;j++){
   c.fillStyle=i%2===j%2?'#243f43':'#dbaf67'
   if(j<2||j>9||i<2||i>45)c.fillRect(i*21.33,j*21.33,20,20)
  }
  copy(c,'V   S   W',512,177,415,107,'#1a3436','bold 100px Georgia')
 })
 board(corner,0,.309,.06,2.05,.52,surface('base',tile)).rotation.x=-pi/2
 for(let x of [-.96,.96]){
  box(corner,x,2.05,0,.395,3.82,.34,frame)
  box(corner,x,1.77,.191,.214,2.9,.062,brass,'metal')
  box(corner,x,.477,0,.45,.47,.437,stone)
 }
 box(corner,0,3.51,0,2.33,1.01,.31,frame)
 box(corner,0,2.679,0,1.78,.099,.194,brass)
 board(corner,0,2.861,0,1.53,.296,glass)
 board(corner,0,3.48,.174,1.887,.631,surface('lit',label('304 ½','#163432','#ffdd95',3,'bold 100px Georgia'),.8))
 dated(board(corner,0,3.48,.188,1.92,.66,surface('lit',label('304 B','#142325','#f9f9ea',3),1)),1967).userData.keep=true
 let door=group(corner,-.768,.313,-.026)
 for(let x of [.051,1.485])box(door,x,1.15,0,.104,2.3,.072,frame)
 for(let y of [.302,2.266])box(door,.77,y,0,1.528,y<1?.6:.138,.075,frame)
 board(door,.77,1.39,0,1.36,1.56,glass)
 rod(door,[1.46,.8,.104],[1.46,1.34,.104],.027,gold,'metal')
 for(let y of [.82,1.32])rod(door,[1.46,y,.026],[1.46,y,.105],.03,brass,'metal')
 board(door,.757,1.4,.016,.674,.283,surface('lit',label('O P E N','#343134','#ffeda9',2.5),.61))
 bake(door);noShadow.push(door)
 let marks=dated(group(corner),1949)
 for(let j=0;j<8;j++){
  let y=1.08+j*.08+rand()*.18
  box(marks,-.951,y,-.178,.135,.01,.005,black)
  board(marks,-.952,y+.027,-.179,.11,.043,surface('base',label('E. '+(49+j),null,'#ecb768',2.6,'bold 100px Georgia',.01,false)),pi)
 }
 let barrier=dated(group(corner),2046)
 for(let x of [-.812,.812])box(barrier,x,.731,.232,.062,.841,.065,grey,'metal')
 bake(corner)
 animate(e=>{door.rotation.y=1.54*e.door})
 bake(g)
 shopProps();tubeSign();workbench()
}
const iron=0x494239,stone=0xd9c7af
function shopProps(){
 const fixtures=group()
 for(let x of [-1,2,5])for(let z of [10.3,14.95]){
  rod(fixtures,[x,3.82,z],[x,3.25,z],.014,black)
  rod(fixtures,[x,3.13,z],[x,3.29,z],.321,0x2c3834,'metal',.103,24)
  orb(fixtures,x,3.09,z,.139,.086,.139,0xffdec1,light)
  glow(fixtures,x,3.02,z,1.23,0xffd799,.34)
 }
 for(let x of [-2.14,3.47,5.96]){
  box(fixtures,x,1.66,16.49,2.32,2.7,.542,oak)
  box(fixtures,x,1.656,16.18,2.19,2.49,.101,0x38231a)
  for(let i=0;i<5;i++){
   let y=.49+i*.49
   box(fixtures,x,y,16.073,2.28,.067,.501,0x885631,'oak')
   for(let j=0;j<7;j++){
    let h=.14+rand()*.19,xx=x+(j-3)*.3
    rod(fixtures,[xx,y+.03,16.004],[xx,y+h,16.004],.11,[0xa97f3c,0x596d6d,0x394246,0xf5deba,0x892820][Math.floor(rand()*5)],'base',.11,12)
    rod(fixtures,[xx,y+h,16.004],[xx,y+h+.026,16.004],.116,grey,'metal')
    box(fixtures,xx,y+h*.61,15.893,.154,h*.41,.016,cream)
   }
  }
 }
 for(let x of [-1.6,1.62,5.85]){
  box(fixtures,x,.69,8.91,2.014,.75,.62,0x795334,'oak')
  box(fixtures,x,1.11,8.91,2.14,.1,.72,oak)
  for(let j=0;j<6;j++)rod(fixtures,[x-.83+j*.31,1.161,8.91],[x-.83+j*.31,1.32+rand()*.29,8.91],.077,j%2?0xaf6538:cream)
 }
 let roll=dated(group(),1983)
 for(let i=0;i<9;i++){
  let p=V(6.92-i%3*.269,.317,12.784-Math.floor(i/3)*.24)
  rod(roll,p.toArray(),[p.x,1.638+rand()*.34,p.z],.108,[0xe75121,0xe6dbb3,0x315752,0xd79e31,0x495272][i%5])
 }
 bake(roll)
 for(let i=0;i<5;i++){
  let x=-2.96+i*.35
  rod(fixtures,[x,.315,12.66],[x-.081,2.2+rand()*.62,12.95],.084,0xbfac7f)
 }
 box(fixtures,-1.45,.65,14.72,1.7,.7,.856,oak,'oak')
 for(let i=0;i<5;i++){
  box(fixtures,-1.45,.413+i*.123,14.251,1.61,.105,.113,0xe8bc8a,'oak')
  box(fixtures,-1.45,.413+i*.123,14.181,.24,.042,.051,gold,'metal')
 }
 bake(fixtures)
}
function tubeSign(){
 const arm=dated(group(),1938)
 for(let y of [3.5,4.57])rod(arm,[-1.96,y,7.91],[-1.96,y,6.531],.048,iron,'metal')
 line(arm,[[-1.96,4.96,7.916],[-1.96,4.66,7.281],[-1.96,4.61,6.846],[-1.96,4.37,6.65]],.029,iron,'metal')
 for(let y of [3.5,4.57])box(arm,-1.96,y,7.932,.26,.31,.14,black)
 bake(arm)
 const cabinet=group()
 box(cabinet,0,0,0,2.43,.957,.166,0x59251f,'metal')
 box(cabinet,0,0,.089,2.361,.881,.023,0x291d20)
 let paths=[
 [[-1,.27],[-.83,-.279],[-.686,.27]],
 [[-.609,-.28],[-.472,.29],[-.32,-.28]],
 [[-.54,-.068],[-.38,-.068]],
 [[-.204,.27],[-.204,-.27],[.034,-.27]],
 [[.423,.27],[.141,.27],[.141,-.27],[.43,-.27]],
 [[.141,0],[.37,0]],
 [[.731,.239],[.938,0],[.734,-.239],[.551,0],[.722,.226]]
 ]
 const spill=canvas(1536,576,(c,w,h)=>{
  c.fillStyle='#000';c.fillRect(0,0,w,h)
  for(let i=0;i<paths.length;i++){
   c.strokeStyle=i===6?'#fdc34b':'#eb4824'
   c.globalAlpha=.47;c.lineCap='round';c.lineJoin='round'
   c.shadowColor=c.strokeStyle;c.shadowBlur=27;c.lineWidth=11;c.beginPath()
   for(let [x,y] of paths[i])c.lineTo((.5+x/2.36)*w,(.5-y/.88)*h)
   c.stroke()
  }
 })
 const face=shader(`uniform sampler2D spill;
 void main(){
  vec3 m=texture2D(spill,st).rgb;
  float mottled=noise(st*vec2(634.,279.))*.19+noise(st*vec2(139.,46.))*.08;
  float scratch=smoothstep(.86,.933,noise(st*vec2(7.,468.)));
  vec3 base=vec3(.021,.010,.012)*(1.04+mottled)+vec3(.019,.015,.01)*scratch;
  vec3 col=base*lightAt(N)*(1.-m.r*.75);
  col+=m*tube*.32;
  gl_FragColor=vec4(fog(col),1.);
 }`,{spill})
 board(cabinet,0,0,.1016,2.36,.88,face)
 const glassTube=shader(`
 void main(){
  vec3 n=normalize(N);
  vec3 dir=normalize(cameraPosition-P);
  float angle=clamp(abs(dot(n,dir)),0.,1.);
  float inner=smoothstep(.31,.85,angle);
  float rim=pow(1.-angle,3.);
  float lampCatch=pow(max(0.,dot(reflect(-dir,n),normalize(vec3(.43,1.,-.71)))),26.);
  float faulty=step(.4,C.b);
  float jitter=mix(1.,.055,faulty*step(203.62,time)*step(time,204.51)*step(.22,sin(time*43.))*step(1951.,year)*step(year,1960.));
  vec3 hue=vec3(C.rg,min(C.b,.038));
  vec3 pale=vec3(.19,.117,.099);
  vec3 col=mix(pale,vec3(.15,.142,.119),angle)*lightAt(n)*(.39+rim*.74+inner*.38);
  col+=vec3(.111,.091,.066)*rim+lampCatch*vec3(.77,.62,.53);
  col+=hue*tube*(1.97+inner*5.631)*jitter;
  col+=vec3(1.,.43,.16)*pow(angle,16.)*tube*.64*jitter;
  gl_FragColor=vec4(fog(col),1.);
 }`)
 let tubes=group(cabinet)
 for(let [i,path] of paths.entries()){
  for(let [x,y] of path){
   if(i===6&&x<.73)continue
   rod(cabinet,[x,y,.103],[x,y,.108],.031,0x7e7c71,'nickel',.031,16)
   rod(cabinet,[x,y,.108],[x,y,.155],.014,0xe3d0ad,'base',.012,14)
   for(let z of [.116,.131,.146])rod(cabinet,[x,y,z],[x,y,z+.005],.018,0xa39075,'metal')
   rod(cabinet,[x,y,.155],[x,y,.169],.0184,0xb8854a,'nickel',.018,16)
   box(cabinet,x,y,.17,.038,.029,.013,0x393534)
   for(let k of [-1,1]){
    line(cabinet,[[x+.018*k,y-.01,.162],[x+.018*k,y-.008,.189],[x+.012*k,y-.007,.197],[x+.005*k,y-.006,.197]],.0027,0xa69376,'nickel',11)
   }
  }
  for(let j of [0,path.length-1]){
   let [x,y]=path[j];rod(cabinet,[x,y,.098],[x,y,.175],.017,black)
  }
  let curved=[]
  for(let j=0;j<path.length;j++){
   let v=V(...path[j],.181)
   if(j===0||j===path.length-1){curved.push(v.toArray());continue}
   const a=V(...path[j-1],.181).sub(v).normalize().multiplyScalar(.042).add(v)
   const b=V(...path[j+1],.181).sub(v).normalize().multiplyScalar(.042).add(v)
   curved.push(...new T.QuadraticBezierCurve3(a,v,b).getPoints(8).map(q=>q.toArray()))
  }
  line(tubes,curved,.0154,i===6?0xffc450:i===4||i===5?0xff3fc2:0xff3f13,glassTube,92,false)
 }
 for(let x of [-1.137,1.137])for(let y of [-.381,.381]){
   rod(cabinet,[x,y,.102],[x,y,.115],.016,grey,'nickel',.016,12)
   box(cabinet,x,y,.116,.024,.0031,.003,black).rotation.z=x*y
 }
 for(let k of [-1,1]){
  box(cabinet,0,k*.462,.093,2.457,.031,.052,0xb58d6c,'metal')
  box(cabinet,k*1.196,0,.095,.028,.916,.055,brass,'metal')
 }
 box(cabinet,.773,-.372,.109,.152,.037,.014,brass,'nickel')
 board(cabinet,.773,-.372,.117,.137,.025,surface('base',label('V S W     /     52',null,'#2b2114',5,'bold 100px Georgia',.061,false)))
 for(let k of [-1,1]){
  rod(cabinet,[-1.183,.316*k,-.019],[-1.234,.316*k,-.019],.033,black,'metal')
  line(cabinet,[[-1.234,.316*k,-.019],[-1.27,.243*k,-.046],[-1.271,.047*k,-.055],[-1.21,0,-.069]],.012,0x222223)
 }
 let gl=glow(cabinet,0,0,.222,3,0xff471d,.39)
 bake(tubes);bake(cabinet)
 animate(e=>{
  cabinet.visible=(e.directed&&e.t>=174&&e.t<195||e.year>=1952)&&e.year<1989
  if(e.directed&&e.t>=174&&e.t<195){
   cabinet.scale.x=1;cabinet.position.set(1.98,1.691,13.69);cabinet.rotation.y=pi;tubes.position.z=.276*(1-s(176,190,e.t))
  }else{cabinet.position.set(-1.96,4.045,6.628);cabinet.rotation.y=-pi*.5;tubes.position.z=0;cabinet.scale.x=.77}
  gl.material.opacity=e.tube*.54
 })
 let reuse=dated(group(),2048)
 line(reuse,[[-1.96,3.47,6.671],[-1.86,3.026,6.66],[-2.024,2.843,6.77]],.026,iron)
 rod(reuse,[-1.96,2.693,6.67],[-1.96,3.055,6.67],.141,0x93503a,'base',.208)
 for(let i=0;i<14;i++)orb(reuse,-1.96+rand()*.49-.24,3.02+rand()*.24,6.67+rand()*.35-.17,.084,.159,.104,i%2?0x526427:0x284531,'leaf')
 bake(reuse)
}
function workbench(){
 const g=group()
 for(let x of [.35,3.65])for(let z of [12.57,13.65])box(g,x,.721,z,.152,.833,.145,oak,'oak')
 box(g,2,1.08,13.14,3.82,.162,1.46,0xf7ce95,'oak')
 line(g,[[2.68,1.142,12.407],[2.763,1.108,12.406],[2.744,1.07,12.406],[2.81,1.049,12.406]],.0051,0x522111)
 const rule=canvas(1536,80,c=>{
  c.fillStyle='#b3b5a8';c.fillRect(0,0,1536,80);c.fillStyle='#20221e';c.font='22px Mono'
  for(let j=0;j<=300;j++){let x=j*5.12;c.fillRect(x,0,1,j%10===0?31:j%5===0?20:12);if(j%10===0)c.fillText(j/10,x+2,58)}
 })
 box(g,2.084,1.163,12.58,1.182,.006,.065,0xa8ab9e,'metal')
 board(g,2.084,1.168,12.58,1.18,.064,surface('base',rule),pi).rotation.x=Math.PI/2
 for(let j=0;j<9;j++){
  let dx=rand()*.14-.07,dz=rand()*.14-.07
  rod(g,[.614+dx,1.242,12.93+dz],[.614+dx*1.72,1.482+rand()*.26,12.93+dz*1.72],.012,oak)
 }
 rod(g,[.614,1.16,12.93],[.614,1.397,12.93],.122,grey,'metal')
 bake(g)
 let job=dated(group(),1987)
 for(let x of [1.17,2.83]){
  rounded(job,x,1.347,13.537,.206,.371,.4,.019,0x292d32,'enamel')
  rod(job,[x,1.386,13.25],[x,1.386,13.326],.075,grey,'nickel',.075,28)
 }
 for(let y of [1.311,1.482])rod(job,[1.19,y,13.464],[2.81,y,13.464],.023,grey,'nickel',.023,26)
 rod(job,[1.22,1.216,13.521],[2.78,1.216,13.521],.042,black)
 rounded(job,2,1.554,13.611,1.754,.094,.213,.007,0xc3c4ba,'enamel')
 for(let x of [1.17,2.83]){
  for(let dx of [-.072,.072])for(let y of [1.221,1.498]){
   rod(job,[x+dx,y,13.338],[x+dx,y,13.331],.009,grey,'nickel',.009,14)
   box(job,x+dx,y,13.33,.0118,.0018,.002,0x333233).rotation.z=(x+y)*2.1
  }
  for(let i=0;i<16;i++){
   let a=i*Math.PI/8
   box(job,x+Math.sin(a)*.074,1.386+.074*Math.cos(a),13.286,.003,.003,.062,0x494949)
  }
 }
 for(let j=0;j<20;j++)box(job,1.421+j*.018,1.557,13.501,.008,.044,.006,0x292d32)
 for(let n of [1.337,1.9,2.91-.191]){
  rod(job,[n,1.553,13.506],[n,1.553,13.501],.0076,grey,'nickel',.0076,13)
  box(job,n,1.553,13.5,.01,.0011,.002,0x353534).rotation.z=n*4
 }
 board(job,2.43,1.553,13.501,.607,.065,surface('base',label('PORT   /   610 C','#222a2a','#ffe599',9,'600 100px Barlow',.04,false)),pi)
 let carriage=group(job)
 rounded(carriage,0,1.39,13.376,.181,.276,.139,.013,0x242629,'enamel')
 for(let i=0;i<5;i++){
  box(carriage,-.051,1.503-i*.009,13.305,.043,.004,.005,0x0f0f11)
  box(carriage,.051,1.503-i*.009,13.305,.043,.004,.005,0x0f0f11)
 }
 box(carriage,0,1.48,13.301,.083,.022,.004,0x101315)
 box(carriage,0,1.372,13.285,.049,.032,.023,0x302e2e,'enamel')
 for(let k of [-1,1]){
  box(carriage,k*.078,1.358,13.306,.009,.161,.006,0x424950,'enamel')
  box(carriage,k*.041,1.433,13.271,.0095,.0019,.002,0x232223).rotation.z=k*1.321
  for(let n=0;n<3;n++)box(carriage,k*.065,1.305-n*.023,13.281,.008,.002,.004,0xc5954d)
 }
 line(carriage,[[0,1.525,13.389],[.015,1.559,13.444],[.078,1.528,13.483],[.094,1.438,13.505]],.006,0x24201d,'rubber')

 rounded(carriage,0,1.401,13.294,.133,.101,.033,.004,0x717675,'nickel')
 for(let k of [-1,1]){
  rod(carriage,[.041*k,1.433,13.278],[.041*k,1.433,13.272],.008,grey,'nickel',.008,12)
  box(carriage,k*.066,1.276,13.313,.011,.092,.061,0x343a3e)
 }
 rod(carriage,[0,1.274,13.329],[0,1.274,13.254],.018,grey,'nickel',.021,31)
 for(let j=0;j<24;j++){
  let a=Math.PI*j/12
  let x=.0203*Math.sin(a),y=1.274+.0203*Math.cos(a)
  rod(carriage,[x,y,13.257],[x,y,13.279],.00088,0x525049,'metal',.00086,5)
 }
 rod(carriage,[0,1.274,13.254],[0,1.274,13.252],.014,0x4f4c49,'enamel',.014,26)
 box(carriage,0,1.274,13.25,.019,.001,.002,0x28211d).rotation.z=.349
 for(let i=0;i<4;i++)rod(carriage,[0,1.326-i*.013,13.306],[0,1.321-i*.013,13.306],.029,0xbbaca1,'nickel',.029,16)
 rod(carriage,[0,1.201,13.308],[0,1.372,13.308],.027,grey,'nickel',.027,30)
 rod(carriage,[0,1.1797,13.308],[0,1.208,13.308],.0015,0x383d45,'nickel',.0074,12)
 rod(carriage,[0,1.1937,13.308],[0,1.206,13.308],.009,0x4e4945,'nickel',.025,27)
 box(carriage,0,1.481,13.291,.078,.014,.018,0x7eefda,light)
 bake(carriage);bake(job)
 const art=canvas(1024,1024,c=>paintV(c,99,132,826,'#f5ae29'))
 let pattern=canvas(1024,1024,c=>{
  c.fillStyle='#dbbd85';c.fillRect(0,0,1024,1024)
  for(let i=0;i<64;i++){c.fillStyle=i%4?'#997b4924':'#8b694940';c.fillRect(i*16,0,1,1024);c.fillRect(0,i*16,1024,1)}
  paintV(c,99,132,826,'#674534');paintV(c,105,138,814,'#dabe87')
 })
 let bed=group()
 box(bed,2,1.171,13.08,.929,.005,.853,0xc2beb3)
 let sheet=board(bed,2,1.176,13.08,.85,.85,surface('base',pattern),pi);sheet.rotation.x=pi/2
 let cut=board(bed,2,1.177,13.08,.85,.85,surface('stock',art,.61),pi);cut.rotation.x=pi/2
 const bladePath=document.createElementNS('http://www.w3.org/2000/svg','path')
 bladePath.setAttribute('d',flare)
 const length=bladePath.getTotalLength()
 // One path controls all three axes, the knife score, the weeded mask and the print.
 const steps=960,trace=[]
 for(let i=0;i<=steps;i++){
  const q=bladePath.getPointAtLength(length*i/steps)
  let u=(99+(q.x-76)*826/412)/1024,v=(132+(q.y-96)*826/412)/1024
  trace.push(V(2+(.5-u)*.85,1.1809,13.08+(.5-v)*.85))
 }
 const contour=new T.CatmullRomCurve3(trace,false,'centripetal')
 const score=mesh(bed,new T.TubeGeometry(contour,steps,.00065,5,false),'base',0x764415,0,0,0)
 const printed=canvas(1536,1536,(c,w,h)=>{
  c.scale(1.5,1.5)
  c.fillStyle='#fcfaf5';c.fillRect(0,0,1024,1024)
  c.save();c.translate(99,132);c.scale(826/412,826/412);c.translate(-76,-96)
  const v=new Path2D(flare)
  c.lineWidth=7.6;c.strokeStyle='#e9a422';c.stroke(v)
  c.fillStyle='#183843';c.fill(v)
  c.clip(v)
  let sunset=c.createLinearGradient(0,128,0,417)
  sunset.addColorStop(0,'#ffc857');sunset.addColorStop(.6,'#ec592f');sunset.addColorStop(1,'#953e34')
  c.fillStyle=sunset;c.beginPath();c.arc(231,263,128,0,Math.PI*2);c.fill()
  for(let i=0;i<16;i++){
   c.beginPath();c.moveTo(74,240+i*15);c.bezierCurveTo(232,177+i*15,274,312+i*15,500,203+i*15)
   c.lineWidth=7;c.strokeStyle=i%5===2?'#f5df92':'#216575';c.stroke()
  }
  c.restore()
  for(let x of [38,968])for(let y of [46,934]){
   c.fillStyle='#1c2123';c.fillRect(x,y,23,23)
   c.fillRect(x<100?x+28:x-36,y+11,31,2);c.fillRect(x+11,y<100?y+28:y-36,2,31)
  }
  for(let j=0;j<8;j++){
   c.fillStyle=['#10a0cc','#d91b6c','#f7da29','#111619','#426158','#d28543','#ce4c2a','#123540'][j]
   c.fillRect(752+j*22,959,22,23)
  }
  copy(c,'BANKSIDE   /   V 01      RIVER LINE     •      1 OF 4',300,982,410,16,'#293036','100px Mono')
  c.strokeStyle='#ca69a6';c.lineWidth=.56;c.setLineDash([3,4]);c.strokeRect(83,105,858,807)
 })
 const print=board(bed,2,1.1807,13.08,.85,.85,surface('stock',printed,.31),pi);print.rotation.x=pi/2
 const eye=dated(group(carriage),2011)
 box(eye,.049,1.257,13.329,.049,.091,.072,0x333f43,'metal')
 rod(eye,[.049,1.194,13.313],[.049,1.223,13.313],.014,0x1c1515,'nickel')
 orb(eye,.049,1.193,13.313,.0073,.0031,.0073,0x3de9e8,surface('litAlways',null,1.82))
 bake(eye)
 let holder=group()
 box(holder,2,1.757,12.851,1.101,1.08,.017,0x698083,glass)
 for(let x of [1.449,2.551])box(holder,x,1.745,12.85,.029,1.144,.041,grey,'metal')
 board(holder,2,1.758,12.835,.864,.864,surface('base',art),pi)
 box(holder,2,2.229,12.81,1.029,.061,.014,0xe0ce9e)
 let tool=box(holder,2,1.75,12.773,.259,.123,.032,0x2869a2)
 let graphic=dated(group(),2014)
 box(graphic,2,1.938,13.826,1.982,.578,.157,0x30414c)
 board(graphic,2.543,1.974,13.736,.597,.144,surface('lit',label('BANKSIDE','#243344','#a2ede4',4.1,'700 100px Barlow'),.31),pi)
 for(let i=0;i<5;i++)box(graphic,1.167+i*.039,2.003,13.737,.023,.127,.035,[0x398bd0,0xd23464,0xfbc52b,0x121719,0xdddcd1][i])
 bake(graphic)
 animate(e=>{
  let t=e.directed?e.t:301+e.time%14
  if(!e.directed&&e.year<1987)t=282
  const proof=t>=340&&t<345.66,begin=proof?340.86:298,end=proof?344.93:311
  let feed=proof?1-s(344.93,345.65,t):s(295,298,t)*(1-s(311,314,t))
  const fraction=s(begin,end,t)
  let q=bladePath.getPointAtLength(length*fraction)
  print.visible=proof
  score.visible=e.year>=1987&&((t>=298&&t<314.07)||proof)
  score.geometry.setDrawRange(0,Math.min(steps,Math.floor(steps*fraction))*30)
  if(proof&&t<340.86){
    const f=s(340.04,340.86,t)
    q.x=mix(26,76,f);q.y=mix(59,96,f)
  }
  let px=(99+(q.x-76)*826/412)/1024,py=(132+(q.y-96)*826/412)/1024
  U.cutterX.value=carriage.position.x=2+mix(-.574,(.5-px)*.85,feed)
  if(t>=295&&t<314||proof){
   const u=bladePath.getPointAtLength(length*s(begin,end,t+.07))
   e.cutter=Math.min(1,Math.abs(u.x-q.x)*.059+Math.abs(u.y-q.y)*.023+.058)
   if(t<begin||t>end)e.cutter=.14+.7*Math.sin((t-295)*Math.PI/3)**2
   e.head=carriage.position.x
  }
  bed.position.z=feed*(.228+(.5-(1-py))*.85)
  let close=e.directed&&e.t>=174&&e.t<195
  bed.visible=!close&&(t<325||proof)
  sheet.visible=e.year<1987;cut.visible=!sheet.visible
  holder.visible=t>=325&&t<340
  tool.visible=t<332
 })
 finishing(job,bed,holder,tool,cut)
}

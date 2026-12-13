import {T,tex,scene,group,rng,box,board,line,rod,orb,surface,shader,glow,canvas,copy,label,animate,dated,bake,s,mix,clamp,U} from './stage.js'
import {retrofit} from './renewal.js'
import {backLot,partingRoof,connections} from './lanes.js'
import {noShadow} from './renderer.js'
const pi=Math.PI,black=0x211f20,iron=0x3a3936,ivory=0xffe7bd,stone=0xc9bb9d
let rand=rng(1506),glass,lit,awning,night,shopLight
const sample=l=>l[Math.floor(rand()*l.length)]
function materials(){
 glass=shader(`uniform sampler2D rooms;
 void main(){
 vec2 uv=st;
 float rnd=h(floor(vec2(P.x+P.z*.3,P.y)*.34));
 float k=C.r;
 float xx=uv.x,yy=uv.y;
 float blinds=step(.58,C.g);
 float val=smoothstep(.02,.22,min(xx,1.-xx))*smoothstep(.0,.21,yy);
 float shade=sin(xx*41.+cos(yy*4.)*.6)*.14+.73;
 float fold=smoothstep(.31,.35,abs(xx-.5)+.09*sin(yy*3.));
 float interior=.48+.45*smoothstep(.28,.94,yy);
 interior*=mix(1.,shade*.75,fold);
 interior*=mix(.39,1.,step(.08,abs(xx-.43)+step(.3,yy)));
 if(blinds>.5&&yy>.1+C.b*.76)interior*=.39+.2*sin(yy*111.);
 vec3 a=mix(vec3(.98,.45,.14),vec3(.99,.78,.5),C.g)*interior*val;
 float on=1.-smoothstep(k*.71,k*.71+.13,sun+.14);
 vec3 dir=normalize(P-cameraPosition);
 vec3 r=reflect(dir,N);
 float reflectSky=smoothstep(-.05,.5,r.y+noise(r.xz*6.)*.25);
 vec3 glass=mix(vec3(.018,.03,.038),skyColor*.19,reflectSky)*(.76+.22*noise(uv*4.));
 glass+=vec3(.12,.15,.18)*pow(1.-abs(dot(N,dir)),3.);
 vec2 par=vec2(dot(dir,vec3(N.z,0.,-N.x)),dir.y);
 vec2 inner=.5+(uv-.5)*vec2(.59,.84)+par*.17;
 inner.x+=.13*(C.g-.5);
 vec2 atlas=clamp(inner,vec2(.022),vec2(.98))*.5;
 atlas.x+=step(.47,C.b)*.5;
 vec3 photo=pow(texture2D(rooms,atlas).rgb,vec3(2.2));
 float kitchen=step(-5.4,P.x)*step(P.x,-3.1)*step(-7.99,P.z)*step(P.z,-7.81)*step(4.,P.y)*step(P.y,7.);
 float closeCurtain=kitchen*tube*smoothstep(0.,1.,(time-199.)/2.3)*step(1951.,year)*step(year,1958.);
 if(kitchen>.1&&year>1951.&&year<1958.)on=.04+tube*.8;
 float blackout=step(1939.,year)*step(year,1946.)*step(8.,P.z)*step(8.,P.x)*step(P.x,14.);
 vec3 color=glass*(.5+.22*val)+mix(a*.56,photo*2.73,.84-.24*fold)*(on*(1.-blackout)+.06)*(.55+.45*val);
 if(closeCurtain>0.)color=mix(color,vec3(.23,.084,.044)*shade,smoothstep(0.,.06,closeCurtain-xx));
 color*=1.-.24*step(.98,fract(uv.x*31.+sin(uv.y*19.)*.08))*wet;
 gl_FragColor=vec4(fog(color),1.);
 }`,{rooms:tex.interiors})
 night=surface('lit',null,3)
 lit=surface('lit',null,1.8)
 shopLight=surface('litAlways',null,2.8)
 awning=canvas(1024,320,(c,w,h)=>{
  for(let j=0;j<24;j++){c.fillStyle=j%2?'#e6d3af':'#9f3b27';c.fillRect(w*j/24,0,w/24+.6,h)}
  let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#08070160');g.addColorStop(1,'#2d1e1900');c.fillStyle=g;c.fillRect(0,0,w,h)
 })
}
export function windowUnit(g,x,y,z,w,h,trim,detail=1,diamond=false){
 let tint=new T.Color(.06+rand()*.92,rand(),rand())
 box(g,x,y,z,w+.19,h+.26,.114,0x201c18)
 board(g,x,y,z+.065,w,h,glass,0,tint)
 box(g,x,y-h*.5-.064,z+.09,w+.32,.13,.25,stone,'cement')
 box(g,x,y+h*.5+.095,z+.07,w+.28,.19,.17,detail==2?stone:trim,'base')
 for(let side of [-1,1])box(g,x+side*(w*.5+.023),y,z+.089,.074,h+.04,.093,trim)
 for(let dy of [-.5,.028,.51])box(g,x,y+h*dy,z+.119,w+.09,.062,.073,trim)
 if(detail>0){
  box(g,x,y,z+.106,.036,h,.063,trim)
  box(g,x,y-h*.5-.139,z+.03,w+.17,.028,.16,0x533927)
  if(detail==2)for(let dx of [-.25,.25])box(g,x+w*dx,y+h*.274,z+.124,.029,h*.48,.043,trim)
 }
 if(diamond){
  for(let [i,c] of [0x371e16,0xffd079,0x17404f,0xff8a34].entries()){
   let d=.49-.09*i
   box(g,x,y+.36,z+.143+.009*i,d,d,.014,c,i%2?lit:'base').rotation.z=.785
  }
 }
}
function cornice(g,w,h,col,detail=true){
 for(let [y,d,k] of [[-.49,.1,.13],[-.28,.15,.29],[-.15,.22,.08],[.01,.28,.13],[.12,.36,.072]])
  box(g,0,h+y,.065,w+.03,k,d,col,'base')
 if(detail)for(let j=0;j<Math.round(w/.4);j++){
  let x=-w/2+.18+j*.4
  box(g,x,h-.265,.18,.115,.3,.159,col)
  box(g,x,h-.1,.21,.159,.08,.18,col)
 }
}
function drain(g,x,height,z=.15){
 rod(g,[x,.17,z],[x,height,z],.051,iron,'metal')
 for(let i=.54;i<height;i+=2.4)box(g,x,i,z,.14,.044,.13,black)
 line(g,[[x,.5,z],[x,.29,z],[x,.2,z+.16],[x,.2,z+.32]],.05,iron,'metal',6)
}
function steps(g,x,count,w=1.38){
 for(let i=0;i<count;i++){
  let height=(i+1)*.159
  box(g,x,.145+height*.5,.28+(count-i-1)*.29,w,height,.6,0xfff6e1,'cement')
  box(g,x,.145+height-.025,.565+(count-i-1)*.29,w+.03,.057,.073,0xd2c6b6)
 }
 if(count>2)for(let side of [-1,1]){
  let dx=x+side*(w*.5-.04)
  for(let j=0;j<count;j++)rod(g,[dx,.33+.16*j,.49+(count-j-1)*.29],[dx,1.11+.16*j,.49+(count-j-1)*.29],.023,black)
  rod(g,[dx,1.11,.49+(count-1)*.29],[dx,1.11+.16*(count-1),.49],.032,black)
 }
}
function residence(g,w,h,trim,index){
 let left=rand()>.5?-1:1,x=left*(w*.5-.86)
 const count=2+Math.floor(rand()*3),bottom=.145+count*.159
 steps(g,x,count)
 box(g,x,1.51+bottom*.45,.06,1.32,3.15-bottom,.155,trim)
 box(g,x,bottom+1.045,.145,1.06,2.09,.085,sample([0x3a2823,0x383839,0x722d23,0x23342c,0x243246]))
 board(g,x,bottom+1.536,.193,.74,.81,glass,0,0xc98742)
 for(let dy of [.34,.86])for(let dx of [-.218,.218])box(g,x+dx,bottom+dy,.194,.36,.41,.038,trim)
 orb(g,x+.42,bottom+.96,.246,.052,.054,.063,0xc89847,'metal')
 board(g,x,bottom+2.31,.172,.99,.34,glass,0,0xf2bc7f)
 box(g,x,2.99,.17,1.57,.13,.37,trim)
 let center=-left*.88, ww=Math.min(w-2.45,2.32)
 if(index%4===1){
  box(g,center,1.97,.21,ww+.29,2.37,.52,trim)
  windowUnit(g,center,2.04,.49,ww,1.75,trim)
  box(g,center,3.19,.27,ww+.48,.16,.89,iron)
 }else windowUnit(g,center,2.01,0,ww,1.75,trim)
 box(g,center,.53,.06,1.41,.46,.12,black)
 for(let i=-3;i<=3;i++)box(g,center+i*.18,.53,.136,.035,.46,.041,iron)
 if(index%3===0){
  let cellar=group(g,center,.3,.51)
  cellar.rotation.x=.26
  box(cellar,0,0,0,1.29,.05,.89,iron,'metal')
  box(cellar,0,.04,0,.02,.018,.89,black)
  bake(cellar)
 }
 if(index%4===2){
  let ac=dated(group(g),1974+index%8)
  box(ac,.97,4.5,.24,.69,.44,.45,0xd7cfad)
  for(let j=0;j<7;j++)box(ac,.97,4.36+j*.045,.475,.59,.017,.029,iron)
  bake(ac)
 }
}
function retail(g,w,info,idx){
 let [str,col,accent]=info
 let inner=w-.74
 box(g,0,1.87,.105,w-.24,3.43,.25,col)
 for(let x of [-inner*.5,inner*.5])box(g,x,1.72,.196,.23,3.15,.28,col)
 let door=-inner*.5+.89
 box(g,door,1.52,.277,1.33,2.68,.174,0x37261b)
 board(g,door,1.69,.374,1.03,2.09,glass,0,0xf9ba4d)
 box(g,door+.4,1.15,.407,.054,.49,.062,0xe9b968,'metal')
 box(g,.793,1.72,.237,inner-1.89,2.23,.147,black)
 let n=Math.max(2,Math.floor(inner/1.63)),pw=(inner-1.98)/n
 let backdrop=shader(`uniform sampler2D rooms;
 void main(){
  vec3 dir=normalize(P-cameraPosition);
  vec2 par=vec2(dot(dir,vec3(N.z,0.,-N.x)),dir.y);
  vec2 uv=clamp(vec2(st.x,.08+st.y*.81)+par*.077,vec2(.017),vec2(.983));
  vec2 q=uv*.491+vec2(${idx%2?'.504':'.004'},.504);
  vec3 rgb=pow(texture2D(rooms,q).rgb,vec3(2.2));
  float on=1.-step(1940.,year)*step(year,1946.)*${idx===5?'1.':'0.'};
  rgb*=mix(2.22,1.14,sun)*(.12+.88*on);
  vec3 r=reflect(dir,N);
  rgb+=skyColor*(.034+.18*smoothstep(-.11,.61,r.y))+.024*pow(1.-abs(dot(dir,N)),2.);
  rgb+=vec3(.026,.015,.007)*noise(P.xy*vec2(87.,12.)+time*.18)*wet;
  gl_FragColor=vec4(fog(rgb),1.);
 }`,{rooms:tex.interiors})
 board(g,.795,1.75,.314,pw*n,2.08,backdrop)
 for(let j=0;j<n;j++){
  let x=.795+(j-(n-1)/2)*pw
  rand();rand();rand()
  box(g,x-pw/2,1.76,.347,.052,2.21,.088,0xa28157)
  for(let k=0;k<4;k++){
   let h=.08+rand()*.23
   let tone=sample([0x93543a,0xd09650,0xf6dc98,0x6b4f38]); if(idx%2===1)box(g,x-pw*.33+k*pw*.22,.72+h/2,.346,pw*.14,h,.044,tone)
  }
 }
 for(let y of [.55,2.51,2.87])box(g,.8,y,.35,inner-1.87,.055,.085,col)
 box(g,0,3.46,.27,w-.25,1.04,.46,col)
 box(g,0,4.02,.3,w-.095,.108,.64,iron)
 let sign=surface('lit',label(str,'#'+col.toString(16).padStart(6,'0'),accent,(w-.58)/.85,idx%2?'bold 100px Georgia':'600 100px Barlow',.08),.77)
 board(g,0,3.467,.509,w-.58,.85,sign)
 if(idx%2===0){
  let a=group(g,0,2.97,.33)
  board(a,0,-.23,.541,w-.33,1.22,surface('base',awning)).rotation.x=-1.17
  board(a,0,-.57,1.094,w-.33,.242,surface('base',awning))
  for(let side of [-1,1])rod(a,[side*inner/2,-1,0],[side*inner/2,-.46,1.09],.023,iron)
  bake(a)
  if(idx===0)animate(e=>{
   const fraction=e.directed&&e.t<140?s(106.4,114.4,e.t):1
   a.scale.z=.148+.852*fraction;a.scale.y=.44+.56*fraction
   a.visible=e.year<1968||e.year>=2009
  })
 }
 if(idx===0||idx===3){
  const q=dated(group(g),1937,idx===3?1985:1968)
  box(q,inner/2-.16,3.73,.97,.125,1.52,1.39,0x443935,'metal')
  let tag=surface('lit',label(idx?'KEYS':'PIES','#a43723','#ffcf89',1),2.15)
  for(let side of [-1,1])board(q,inner/2-.16+side*.074,3.73,.97,1.29,1.39,tag,side*pi/2)
  for(let j=0;j<2;j++)rod(q,[inner/2-.16,4.23+j*.43,.15],[inner/2-.16,4.23,1.61],.024,black)
  bake(q)
 }
}
let names=[
 ['M A R I S   •   B A K E R Y',0x254341,'#ffe1a0'],['FENNER  &  SONS',0x6a3222,'#f2d29c'],
 ['PIER   9    •    COFFEE',0x243445,'#ffdda0'],['N O R T H   L O C K',0x23312a,'#f4be84'],
 ['PIEROGI    •    SOUP',0x9a3020,'#ffedc3'],['BELL   HOSIERY',0x225052,'#e8d39a'],
 ['PORT    ELECTRIC',0x592e23,'#ecca8b'],['C O A L   &   I C E',0x28353f,'#f8ddbc']
]
export function block(){
 materials()
 const trims=[0xede1c5,0xb8c2b5,0x53615b,0xb9ad92,0x482c24,0x3c4941,0x47535b,0x69443a]
 const brick=[0xe4cfc1,0xe7a889,0xb69891,0xffd3b3,0x9e8273,0xf3dbc5,0xccab91]
 let idx=0
 function lot(x,z,w,ry,store=-1,forced=0){
  idx++
  let g=group(scene,x,0,z,ry),trim=sample(trims),col=sample(brick),h=forced||((rand()<.22?10.2:7.21)+rand()*.54)
  let detail=Math.abs(x)<30&&Math.abs(z)<30?2:0
  let style=idx%11===0?'plaster':idx%3===2?'brick':'row'
  box(g,0,h/2,-5.8,w,h,11.6,col,style)
  box(g,0,h+.06,-5.8,w-.05,.128,11.5,0x524d46)
  box(g,0,.323,.012,w,.397,.064,0xa89881,'cement')
  if(detail)cornice(g,w,h,trim,detail>0)
  else box(g,0,h,.065,w,.31,.256,trim)
  if(idx%3!==2){
   box(g,-w/2+.29,h+.52,-5.1,.54,1.37,.67,col,'row')
   box(g,-w/2+.29,h+1.21,-5.1,.61,.16,.77,iron)
  }
  for(let y=h-2.04;y>3.84;y-=3.02){
   let count=w>6.1?3:2
   for(let j=0;j<count;j++){
    let xx=(j-(count-1)*.5)*w/count
    if(detail)windowUnit(g,xx,y,0,1.07,1.84,trim,idx%3)
    else{board(g,xx,y,.026,1.13,1.89,glass,0,new T.Color(rand(),rand(),rand()));box(g,xx,y-1,.044,1.34,.12,.24,trim)}
   }
  }
  if(store!==-1)retail(g,w,names[store],store)
  else if(detail)residence(g,w,h,trim,idx)
  else{
   box(g,-1,1.43,.03,1.13,2.55,.09,trim)
   board(g,.84,1.89,.048,1.95,1.58,glass,0,new T.Color(rand(),rand(),rand()))
   box(g,.83,.97,.1,2.21,.22,.24,trim)
   steps(g,-1,2)
  }
  if(detail)drain(g,w/2-.12,h)
  if(idx%4===1){
   let patch=dated(group(g),1957+idx%42)
   box(patch,.1,h-.41,.254,w-.08,.71,.103,trim)
   for(let j=0;j<7;j++)box(patch,0,h-.71+j*.1,.331,w-.12,.016,.036,iron)
   bake(patch)
  }
  if(idx%3===1){
   let roof=dated(group(g),2051+idx%34)
   retrofit(roof,w,h,detail,idx%3!==2)
   bake(roof)
  }
  backLot(g,x,z,w,h,trim,col,glass)
  bake(g)
 }
 let party=group()
 box(party,-6.52,.072,8.87,4.99,.145,1.74,0xe4e1d9,'cement')
 box(party,4,5.56,-13.82,12,11.12,11.64,0xccab96,'brick')
 box(party,4,11.12,-13.9,12.21,.19,12.1,0x635d54)
 for(let y of [10.61,10.88,11.14])box(party,4,y,-7.946,12.08,.13,.33,iron)
 for(let j=0;j<27;j++)box(party,-1.81+j*.446,10.77,-7.83,.126,.24,.15,0x65554a)
 for(let x of [-1.78,9.76])drain(party,x,11.11,-7.81)
 for(let i=0;i<4;i++){
  let x=1.53+i*1.64
  box(party,x,11.72,-12,.69,1.37,.84,0xbca181,'row')
  box(party,x,12.45,-12,.84,.15,.97,iron)
 }
 let cables=group(party,0,0,-7.91)
 for(let y of [1.21,1.29,1.42])line(cables,[[-2,y,0],[2.4,y-.14,0],[6.3,y-.04,0],[10,y,0]],.017,iron)
 partingRoof(party);bake(cables);bake(party)
 lot(-5.5,-8,7,0,0,10.49)
 let x=10
 for(let j=0;j<8;j++){let w=j===0?7.1:5.27;lot(x+w/2,-8,w,0,[1,-1,3,-1,-1,5][j]??-1,j===0?10.06:0);x+=w}
 for(let side of [-1,1]){
  let z=side*8,ry=side===1?pi:0
  for(let j=0;j<8;j++)lot(-19-5.62*(j+.5),z,5.62,ry,j===0?(side<0?4:2):j===4?6:-1)
  for(let j=0;j<9;j++)lot(64+5.4*(j+.5),z,5.4,ry,j===0?7:-1)
  for(let j=0;j<7;j++)lot(-70-5.4*(j+.5),z,5.4,ry)
 }
 lot(-6.5,9.74,5,pi,-1,7.73)
 for(let j=0;j<8;j++)lot(8+5.62*(j+.5),8,5.62,pi,j===0?5:-1)
 for(let j=0;j<7;j++)for(let side of [-1,1])lot(-14+side*7.55,22+5.1*(j+.5),5.1,-side*pi/2)
 streets()
 connections()
}
function streets(){
 let g=group()
 for(let side of [-1,1]){
  for(let [a,b] of [[-119,-70],[-60,-19],[-9,54],[64,120]]){
   let w=b-a,mid=(a+b)/2
   box(g,mid,.062,side*6.77,w,.128,2.55,0xdedcd6,'cement')
   box(g,mid,.077,side*5.57,w,.157,.22,0xf9efdf,'cement')
   box(g,mid,.124,side*6.76,w,.009,.014,0x6a655c)
   for(let x=a;x<b;x+=1.47){
    box(g,x,.128,side*6.79,.015,.005,2.51,0x564e45)
    box(g,x,.077,side*5.57,.017,.159,.226,0x594d46)
   }
  }
  for(let x of [-21.47,-6.52]){
   box(g,x,.067,side*31.9,4.99,.137,48,0xc2c1b9,'cement')
   box(g,x+(x<-12?1:-1)*2.4,.084,side*31.9,.22,.169,48,0xe2d9bf,'cement')
  }
  for(let j of [-.795,.795]){
   let z=side*1.65+j
   box(g,0,.003,z,260,.012,.155,0x121415)
   box(g,0,.009,z+.028,260,.018,.063,0xb4c1c3,'metal')
   box(g,0,.009,z-.06,260,.016,.02,iron,'metal')
  }
 }
 for(let x of [-6,4,17,33,-25]){
  box(g,x,.014,-5.17,.81,.02,.43,black)
  for(let i=0;i<13;i++)box(g,x-.37+i*.062,.03,-5.17,.027,.029,.41,0x565452,'metal')
 }
 for(let [x,z] of [[-1,3.57],[4,-3.61],[-22,4.1],[-13,1.3]]){
  rod(g,[x,.003,z],[x,.018,z],.39,0x30312e,'metal',.39,32)
  for(let i=-3;i<4;i++)box(g,x,.019,z+i*.075,.5,.006,.018,black)
 }
 bake(g)
 const lights=group()
 for(let x=-89;x<108;x+=20){
  for(let k of [-1,1]){
   let z=k*5.77
   rod(lights,[x,.12,z],[x,8.12,z],.118,0x423a31,'metal',.068)
   rod(lights,[x,.12,z],[x,.96,z],.164,iron,'metal',.128)
   line(lights,[[x,4.14,z],[x,4.78,z-k*.18],[x,4.93,z-k*.78],[x,4.85,z-k*1.11]],.046,iron)
   rod(lights,[x,4.78,z-k*1.11],[x,4.87,z-k*1.11],.28,iron,'metal',.125)
   orb(lights,x,4.755,z-k*1.11,.216,.066,.216,0xffdd99,night)
   if(Math.abs(x)<55){
    let gl=glow(lights,x,4.63,z-k*1.11,3.08,0xffae64)
    animate(e=>gl.material.opacity=(1-e.sun)*.86)
   }
   rod(lights,[x,5.45,k*1.65],[x,5.72,k*1.65],.021,black)
   rod(lights,[x-10,5.46,k*1.65],[x+10,5.46,k*1.65],.016,black)
   for(let i=0;i<3;i++){
    let y=7.377+i*.295
    line(lights,[[x,y,z],[x+9,y-.257-i*.035,z],[x+20,y,z]],.0105+i*.002,black,'base',21)
   }
   box(lights,x,7.66,z,1.31,.086,.122,iron)
  }
  line(lights,[[x,6,-5.77],[x,5.72,-1.65],[x,5.72,1.65],[x,6,5.77]],.017,black,'base',9)
 }
 bake(lights)
 let stop=dated(group(),1955)
 for(let x of [-19.38,-8.64]){
  rod(stop,[x,.14,5.81],[x,3.074,5.81],.034,0x828278,'metal')
  let q=group(stop,x,2.45,5.81,1.57)
  rod(q,[0,0,-.021],[0,0,.020],.382,0xede8da,'base',.382,8).rotateY(pi/8)
  rod(q,[0,0,.020],[0,0,.032],.361,0xae342a,'base',.361,8).rotateY(pi/8)
  board(q,0,0,.038,.566,.273,surface('base',label('STOP','#ae342a','#fff',2,'700 100px Barlow',.04,false)))
  bake(q)
 }
 let sign=surface('lit',label('RICHMOND ST','#124e41','#f9efd2',5.6,'600 100px Barlow',.07),.49)
 box(stop,-8.64,2.98,5.81,1.53,.3,.035,0x333332)
 board(stop,-8.64,2.98,5.786,1.5,.27,sign,pi)
 bake(stop)
}

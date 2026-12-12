import {T,V,s,clamp,mix,group,dated,rng,canvas,copy,box,board,rod,orb,line,shader,surface,tex,bake,animate,U,glow,scene} from './stage.js'
import {noShadow} from './renderer.js'
// 150 drawing units to a metre. The two shoulders differ by 0.9525 unit (1/4 inch).
export const flare='M76 96 L265 96 L265 125 Q233 126 244 155 L319 366 L385 160 Q397 126 353 125 L353 96 L488 96 L488 125 Q455 126 442 159 L329 474 L241 474 L158.0475 253 C153 239 153 228 145 216 L118 151 Q107 125 76 125 Z'
export const guide=flare.replace('158.0475 253 C153 239 153 228 145 216','159 253 L145 216')
export const letters=[
 flare,
 'M437 468L437 441Q465 439 476 407L581 94L683 94L788 410Q797 438 823 441L823 468L634 468L634 441Q673 439 663 405L653 372L545 372L535 406Q527 437 565 441L565 468Z M557 329H641L599 183Z',
 'M839 96H1026V124Q987 125 987 156V425H1022Q1080 425 1092 331H1121L1111 468H839V440Q871 439 871 412V151Q871 125 839 124Z',
 'M1146 96H1401L1407 205H1380Q1367 137 1318 137H1283V255H1306Q1335 255 1337 213H1361V338H1337Q1335 297 1306 297H1283V427H1322Q1372 427 1388 347H1416L1406 468H1146V440Q1175 439 1175 409V150Q1175 126 1146 124Z'
]
export const mark=[-.8+158.05/150,8.5-253/150,-7.984]
export function paintV(c,x,y,w,color,straight=false){
 c.save();c.translate(x,y);c.scale(w/412,w/412);c.translate(-76,-96)
 c.fillStyle=color;c.fill(new Path2D(straight?guide:flare));c.restore()
}
function art(straight=false){
 return canvas(3072,2048,c=>{
  c.scale(3072/1440,2048/960)
  c.fillStyle='#173536';c.fillRect(0,0,1440,960)
  c.strokeStyle='#e8bc65';c.lineWidth=8;c.strokeRect(23,23,1394,914)
  c.lineWidth=2;c.strokeRect(36,36,1368,888)
  c.save();c.translate(-3,0);c.scale(.985,1)
  letters.forEach((d,i)=>{
   let p=new Path2D(straight&&!i?guide:d)
   c.save();c.translate(10,13);c.fillStyle='#080f16';c.fill(p,'evenodd');c.restore()
   c.lineWidth=4;c.strokeStyle='#4b2616';c.stroke(p)
   c.fillStyle='#ffc659';c.fill(p,'evenodd');c.strokeStyle='#ffdf8e';c.lineWidth=1.5;c.stroke(p)
  });c.restore()
  for(let i=0;i<5;i++){
   let x=274+i*223
   copy(c,'SIGNS'[i],x+6,760,172,224,'#09151d')
   copy(c,'SIGNS'[i],x,752,172,224,'#fff1c7')
  }
  c.fillStyle='#a43921';c.fillRect(52,790,1336,127)
  copy(c,'G O L D   L E A F     •     W A L L   W O R K',720,887,1172,69,'#fff4d3')
  c.fillStyle='#d59b45'
  for(let x of [64,1300])for(let j=0;j<3;j++)c.fillRect(x,620+j*19,76,7)
  let rand=rng(2126)
  for(let i=0;i<10500;i++){
   let x=rand()*1440,y=rand()*960
   c.fillStyle=rand()>.5?'#66391210':'#ffedbb12'
   c.fillRect(x,y,rand()*1.3,rand()*49)
  }
 })
}
function maritime(){
 return canvas(2048,1360,(c,w,h)=>{
  c.fillStyle='#163341';c.fillRect(0,0,w,h)
  let a=c.createLinearGradient(0,130,0,1030);a.addColorStop(0,'#ffeab3');a.addColorStop(.61,'#f2904d');a.addColorStop(1,'#a73821')
  c.fillStyle=a;c.beginPath();c.arc(1024,637,526,0,Math.PI*2);c.fill()
  c.fillStyle='#163341'
  for(let j=0;j<13;j++){
   c.beginPath();c.moveTo(0,615+j*39);c.bezierCurveTo(610,215+j*42,1310,1060+j*29,2048,397+j*52);c.lineTo(2048,485+j*52);c.bezierCurveTo(1310,1098+j*29,610,248+j*42,0,665+j*39);c.fill()
  }
  copy(c,'R I V E R   L I N E',1024,1190,1740,190,'#fae9c4','600 100px Barlow')
  copy(c,'P O R T   R I C H M O N D      /      F E R R Y   &   R A I L',1024,1292,1070,39,'#b7e0dc','100px Mono')
 })
}
export function mural(){
 const g=group()
 // Surface occupies one uninterrupted brick return. Use a spatial mask, never a pair of street renders.
 const detail=canvas(2048,2048,c=>{
 c.scale(2048/64,2048/64);c.translate(-126,-221);c.translate(-3,0);c.scale(.985,1);c.fillStyle='#fff';c.fill(new Path2D(flare))
 })
 const mat=shader(`
 uniform sampler2D fine,sign,perfect,wall,norm;
 void main(){
 vec2 uv=P.xy/1.08;
 vec2 m=(P.xy-vec2(-.8,2.1))/vec2(9.6,6.4);
 vec3 raw=texture2D(wall,uv).rgb;
 vec3 nn=texture2D(norm,uv).xyz*2.-1.;
 float loupe=step(.5,lens)*step(aperture(),.225);
 float age=pow(clamp((year-1926.)/170.,0.,1.),.69);
 if(loupe>.5)age=layer<=1.?0.:layer==2.?.55:1.;
 float inside=step(0.,m.x)*step(m.x,1.)*step(0.,m.y)*step(m.y,1.);
 float grit=noise(P.xy*86.)*.25+noise(P.xy*243.)*.18+noise(P.xy*11.)*.31+noise(P.xy*2.)*.31+noise(P.xy*.5)*.14;
 float pins=0.;
 float run=0.;
 for(int i=0;i<5;i++){
   vec2 d=P.xy-vec2(-.68+float(i)*2.34,8.39);
   pins=max(pins,smoothstep(.021,.009,length(d)));
   run+=smoothstep(.06,.0,abs(d.x+.008*sin(P.y*7.)))*smoothstep(0.,-.1,d.y)*exp(-abs(d.y)*.58);
 }
 vec3 paint=texture2D(sign,m).rgb;
 vec2 detailUV=(m*vec2(1440.,960.)-vec2(126.,675.))/64.;
 float closeUp=1.-smoothstep(.35,1.9,distance(P,cameraPosition));
 if(old>.5&&min(detailUV.x,detailUV.y)>.01&&max(detailUV.x,detailUV.y)<.99){
  float sharp=texture2D(fine,detailUV+vec2(.007,.002)*(grit-.6)).a;
  paint=mix(paint,mix(vec3(.1,.18,.17),vec3(1.,.69,.196),sharp),closeUp);
 }
 vec3 alt=texture2D(perfect,m).rgb;
 float fail=smoothstep(.09,.31,length(nn.xy));
 float decay=age*(.54+fail*.26+run*.5)+.055;
 float coat=(.43+.57*smoothstep(decay-.11,decay+.1,grit))*(1.-.4*age);
 float edge=mix(6.28,7.02,repair);if(repair>.96)edge+=smoothstep(.96,1.,repair)*1.512;
 float fresh=step(2125.99,year)*step(.004,repair)*smoothstep(P.y-.034,P.y+.034,edge);
 if(loupe>.5){if(layer<.5)inside=0.;fresh=0.;}
 paint=mix(paint,alt,(1.-old)*fresh);
 float v=step(m.x,.332)*step(.5,m.y)*step(.6,paint.r);
 coat=mix(coat,.99,fresh*v);
 coat*=inside;
 float ridges=sin((P.x+P.y*.365)*2450.+noise(P.xy*20.)*3.)*.55+sin((P.x+P.y*.38)*815.)*.45;
 ridges*=v*coat*smoothstep(3.,.35,distance(P,cameraPosition));
 nn.x+=ridges*.42;
 nn.xy+=vec2(noise(P.xy*720.),noise(P.yx*779.))*.36*closeUp-.18*closeUp;
 nn.xy*=mix(1.,.75,coat);
 vec3 n=normalTex(vec3(0.,0.,1.),uv,nn);
 vec3 al=mix(raw,paint*(.86+grit*.2),coat);
 al*=.8+grit*.24+.072*ridges;
 al*=1.-age*.11-run*age*.24;
 al*=1.-pins*smoothstep(1980.,2020.,year)*.97;
 al*=1.-wet*(.16+grit*.09);
 al*=1.-smoothstep(8.5,8.54,P.y)*smoothstep(8.64,8.53,P.y)*age*.45;
 vec3 lit=lightAt(n);
 float t=drop(vec2((P.x-tramX-6.)*.53,(P.y-4.)*.26));
 lit+=vec3(1.,.78,.49)*t*(1.-sun)*1.35;
 lit+=vec3(1.,.57,.26)*(1.-sun)*(.45+.55*inside)*(.8+age*.3);
 if(loupe>.5)lit+=vec3(1.,.8,.56)*max(0.,dot(n,normalize(vec3(lampX,1.,.5))))*1.4;
 vec3 c=pow(max(al,0.),vec3(2.2))*lit;
 c*=mix(1.,(.36+.57*max(0.,dot(n,normalize(vec3(-1.,.4,.37)))))*(.77+.57*raw.r),closeUp);
 c+=vec3(.7,.44,.18)*pow(max(0.,dot(n,normalize(vec3(.322,.05,1.)))),31.)*closeUp*.36;
 vec3 eye=normalize(cameraPosition-P);
 c+=pow(max(0.,dot(reflect(-eye,n),normalize(lamp-P))),48.)*wet*vec3(.5,.39,.21)*light;
 gl_FragColor=vec4(fog(c),1.);
 }`,{fine:detail,sign:art(),perfect:art(true),wall:tex.brick,norm:tex['brick-n']})
 board(g,4,5.55,-7.989,12,11.1,mat)
 const ad=group(),panel=surface('panel',maritime())
 box(ad,4,5.3,-7.82,9.76,6.56,.21,0x21272b,'panel')
 board(ad,4,5.3,-7.702,9.6,6.4,panel)
 for(let j=0;j<5;j++){
  let x=-.8+j*2.4
  box(ad,x,5.3,-7.697,j===0||j===4?.036:.014,6.4,.01,0x171f25,'panel')
  for(let y of [2.14,8.46])rod(ad,[x,y,-7.7],[x,y,-7.68],.026,0x999188,'panel')
 }
 bake(ad)
 let track=dated(group(),2009)
 for(let x of [-1.04,9.04]){
  for(let i=0;i<2;i++)box(track,x+i*.068,4.65,-7.84,.035,8.8,.24,0x40464a,'metal')
  for(let y=.5;y<9.2;y+=.62)rod(track,[x+.034,y,-7.91],[x+.034,y,-7.69],.022,0xba905b,'metal')
 }
 bake(track)
 let scaffold=group()
 for(let x of [-1.45,2.7,6.75,9.7]){
  for(let z of [-7.52,-6.13])box(scaffold,x,4.53,z,.085,8.83,.096,0xa98666,'oak')
  for(let y of [2.5,5.36,8.15])box(scaffold,x,y,-6.82,.1,.12,1.75,0x99603e)
 }
 for(let j=0;j<3;j++){
  let y=2.55+j*2.86
  for(let i=0;i<6;i++)box(scaffold,4,y,-6.14-i*.23,11.66,.074,.215,0xd7ab8d,'oak')
  for(let x of [-1.45,2.7,6.75]){
   rod(scaffold,[x,y,-6.1],[x+(x<6?4:2.95),y-2.5,-6.1],.039,0x6a4532)
  }
 }
 bake(scaffold)
 let bristle=group(scene,...mark)
 line(bristle,[[-.014,.028,.008],[-.005,.011,.01],[.003,-.004,.009],[.013,-.025,.008],[.022,-.031,.005]],.00047,0x211308,'base',28)
 line(bristle,[[-.014,.028,.0023],[-.005,.011,.002],[.003,-.004,.002],[.013,-.025,.002],[.022,-.031,.002]],.00086,0x6b3816,surface('glass',null,.37),28)
 let droplet=orb(g,mark[0],mark[1],-7.965,.004,.009,.004,0xe1efff,surface('glass',null,.81))
 let spot=group()
 for(let x of [-.88,8.9]){
   rod(spot,[x,.2,-6.74],[x,1.86,-6.74],.035,0x28282a)
   for(let j=0;j<3;j++)rod(spot,[x,.6,-6.74],[x+Math.sin(j*2.09)*.42,.15,-6.74+Math.cos(j*2.09)*.42],.025,0x424141)
   box(spot,x,1.93,-6.74,.58,.31,.15,0x212727)
   box(spot,x,1.98,-6.84,.52,.26,.04,0xffd598,surface('litAlways',null,4))
   glow(spot,x,2.14,-6.65,1.6)
 }
 bake(spot)
 animate(e=>{
  ad.position.y=-6.65*e.pull;ad.visible=e.pull<.999
  scaffold.scale.y=Math.max(.001,1-s(1926.2,1928,e.year));scaffold.visible=scaffold.scale.y>.002
  spot.visible=e.year>=2125.9
  bristle.visible=e.directed?e.t<63.35:e.year<1928||e.year>=2118
  bristle.position.z=mark[2]+(e.lift||0)*.012
  bristle.position.x=mark[0]+(e.lift||0)*.013
  droplet.visible=e.t>=19&&e.t<=51&&e.directed
  droplet.position.set(mark[0]+.014+Math.sin(e.t*3)*.001,mark[1]-.045+s(20,42,e.t)*.119,-7.969)
  U.lamp.value.set(e.lens?4+e.lampX:mix(-1.2,1.3,e.repair),e.lens?5.3:6.1,-6.5)
 })
 return {ad,bristle}
}

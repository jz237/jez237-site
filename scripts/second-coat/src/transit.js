import {T,V,U,scene,group,mesh,box,board,line,rod,orb,bake,glow,surface,shader,label,animate,dated,s,mix,rng,frac} from './stage.js'
import {riders} from './riders.js'
import {coachFace,runningGear,tramGlass} from './coach.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {noShadow,noMirror} from './renderer.js'
const steelCab=0x4b5255,pi=Math.PI,tyre=0x17171b,iron=0x43474b,brass=0xb39561,cream=0xe7d5a9,light=0xffce83
export function rounded(g,x,y,z,w,h,d,r,c,m='base'){
 return mesh(g,new RoundedBoxGeometry(w,h,d,2,r),m,c,x,y,z)
}
let shade
export function contact(g,x,z,w,d,y=.04){
 if(!shade)shade=shader(`void main(){vec2 t=abs(st-.5)*2.;float a=(1.-smoothstep(.61,1.,max(t.x,t.y)))*.75;gl_FragColor=vec4(.002,.003,.004,a);}`,{},{transparent:true,depthWrite:false})
 let o=board(g,x,y,z,w,d,shade);o.rotation.x=-pi/2;o.userData.keep=true;noShadow.push(o);noMirror.push(o);return o
}
export function typeOf(year){return year<1947?0:(year>=1992&&year<2005||year>=2012&&year<2024)?2:year<2056?1:3}
function trolley(type){
 const g=group(),body=group(g),windows=group(body)
 const classic=type===0,bus=type===2,newer=type===3
 const main=[0x812a1f,0x21543f,0xdddcd2,0x134248][type],base=newer?0xb8c6bc:bus?0x224567:cream
 const glowPaint=surface('lit',null,newer?3.2:1.64),pane=tramGlass()
 const width=2.36,end=5.88
 contact(g,0,0,13.88,3.06)
 box(body,0,.494,0,10.292,.368,1.756,tyre)
 rounded(body,0,.917,0,11.89,.892,width,classic?.065:.196,main,'enamel')
 rounded(body,0,2.897,0,11.96,.429,width+.035,.194,base,'enamel')
 rounded(body,0,3.122,0,classic?8.946:9.62,.25,1.706,.103,classic?0x5c4732:iron)
 box(body,0,1.347,0,11.674,.066,2.355,base)
 box(body,0,2.609,0,11.623,.198,width,base)
 box(body,0,1.378,0,11.586,.025,2.139,0x584332)
 for(let x of [-4.5,-2.2,0,2.2,4.5]){
  box(body,x,2.604,0,1.732,.117,.332,light,glowPaint)
  for(let k of [-1,1])rod(body,[x,1.338,k*.546],[x,2.613,k*.546],.024,brass,'metal')
 }
 for(let k of [-1,1]){
  for(let j=0;j<12;j++){
   let x=-5.31+j*.968,z=k*1.155
   let door=(k>0||newer)&&(j===11||j===5)
   if(door){
    box(body,x,1.501,z,.931,2.13,.091,classic?0x845531:iron)
    for(let h of [-.22,.22]){
     box(body,x+h,1.858,z+k*.052,.387,1.41,.02,0x233036)
     for(let i=0;i<2;i++)box(body,x+h,1.401+i*.805,z+k*.069,.299,i?.628:.44,.013,0x825f42,glowPaint)
    }
    box(body,x,.466,z+k*.05,1.014,.061,.176,iron,'metal')
    continue
   }
   box(body,x-.474,1.959,z,.092,1.213,.094,classic?0x905f37:base)
   board(windows,x,1.975,z,.897,1.156,pane,k<0?pi:0)
   let seal=classic?0x493127:newer?0x252e30:0x32332c
   for(let sy of [-1,1]){
    box(body,x+.428*sy,1.966,z+.007*k,.022,1.113,.039,seal,'rubber')
    box(body,x,1.974+sy*.548,z+.009*k,.856,.019,.039,seal,'rubber')
   }
   if(!newer){
    box(body,x,2.199,z+k*.026,.891,.011,.007,0xb0aa99,'metal')
    box(body,x,1.408,z+k*.037,.894,.038,.054,classic?0x784e36:base,'enamel')
    box(body,x-.016,2.165,z+k*.03,.089,.036,.021,steelCab,'metal')
   }
   if(classic)box(body,x,2.421,z+.035*k,.82,.146,.018,0x473126,surface('lit',null,1.8))
   if(!newer)box(body,x,2.174,z,.903,.036,.052,base)
   if(newer){
    const pillar=x-.474,zy=k*1.081
    // Riveted inner sash and soft ceiling lights, looking across the aisle.
    rounded(body,pillar,1.98,zy,.112,1.198,.082,.019,0x707772,'enamel')
    for(let side of [-1,1]){
     box(body,pillar+side*.045,1.992,zy-k*.037,.007,1.053,.014,0x242f33,'rubber')
     for(let h of [1.479,2.454]){
      let xx=pillar+side*.028
      rod(body,[xx,h,zy-k*.04],[xx,h,zy-k*.044],.009,0x74716e,'nickel')
     }
    }
    rounded(body,x,2.532,k*1.069,.834,.062,.082,.023,0x484d4a,'rubber')
    box(body,x,2.533,k*1.024,.724,.014,.008,0xffeac1,surface('litAlways',null,1.477))
    for(let m of [0,1,2]){
     box(body,x,2.583+.022*m,k*1.149,.911,.02,.073,m===1?0x3d433e:0x87796c,'enamel')
    }
    box(body,x,2.676,k*1.114,.957,.018,.136,steelCab,'rubber')
    for(let n=0;n<28;n++)box(body,x-.426+n*.032,2.635,k*1.091,.013,.042,.009,0x333a38,'rubber')
    rounded(body,x,1.486,k*.826,.742,.183,.467,.078,0x3f3431,'rubber')
    rounded(body,x-.341,1.679,k*.826,.128,.593,.464,.06,0x383531,'enamel').rotation.z=.085
    rounded(body,x-.302,1.708,k*.826,.107,.534,.439,.053,0x713e31,'stock').rotation.z=.092
    let bx=x-.372
    line(body,[[bx,1.91,k*.67],[bx,2.001,k*.67],[bx,2.036,k*.692],[bx,2.036,k*.727],[bx,2.036,k*.888],[bx,2.031,k*.934],[bx,1.986,k*.957],[bx,1.919,k*.957]],.014,0x625f56,'nickel',18)
    rod(body,[bx,2.036,k*.732],[bx,2.036,k*.902],.017,0x32322f,'rubber')
   }else{
    box(body,x,1.486,k*.826,.771,.197,.478,0x694039)
    box(body,x-.366,1.706,k*.826,.089,.592,.478,0x53332e)
   }
  }
  for(let z of [1.187,1.193]){
   box(body,0,1.268,k*z,11.284,.05,.019,newer?0xffb34c:base,newer?glowPaint:'base')
   box(body,0,.639,k*z,11.373,.032,.014,bus?0xd44132:brass,'metal')
  }
  if(!newer)for(let j=0;j<46;j++)rod(body,[-5.44+j*.237,1.222,1.18*k],[-5.44+j*.237,1.222,1.196*k],.012,brass,'metal')
  let legend=label(newer?'R I V E R    /    1 5':bus?'15   •   RICHMOND':classic?'8 0 4 2':'2 1 6 8',null,'#ffdf96',5.58,'600 100px Barlow',.03,false)
  board(body,2.4,.964,1.203*k,1.745,.293,surface('lit',legend,.932),k<0?pi:0)
  if(newer){
   for(let j=0;j<6;j++)box(body,-4.857+j*1.948,.811,k*1.183,1.76,.02,.02,0x3c6366,'enamel')
  }else if(!bus){
   for(let j=0;j<3;j++)box(body,0,2.731+.054*j,k*1.183,10.79,.009,.012,0xb39c69,'metal')
   for(let x of [-5.26,-2.22,2.22,5.26])box(body,x,.9,k*1.185,.016,.474,.012,classic?0x63231b:0x1d4738,'enamel')
   for(let x of [-3.5,3.5])for(let n=0;n<7;n++)box(body,x+(n-3)*.062,1.098,k*1.188,.027,.146,.014,0x261f1a)
  }
  coachFace(body,k,type,base,main,pane,glowPaint,rounded)
 }
 let wheels=[]
 for(let x of bus?[-3.82,3.77]:[-4.3,-2.918,2.918,4.3]){
  for(let k of [-1,1]){
   let w=group(g,x,bus?.41:.334,k*(bus?.956:.795)),rad=bus?.406:.318
   rod(w,[0,0,-.143],[0,0,.143],rad,tyre,'base',rad,22)
   rod(w,[0,0,k*.144],[0,0,k*.172],.223,iron,'metal',.223,20)
   for(let j=0;j<5;j++)box(w,.147*Math.sin(j*1.257),.147*Math.cos(j*1.257),k*.176,.035,.034,.016,brass)
   wheels.push(bake(w))
  }
 }
 if(!bus){
  if(newer){
   for(let k of [-.37,.37]){
    rod(body,[1.1,3.18,k],[-.65,4.36,k],.041,iron)
    rod(body,[-.65,4.36,k],[.38,5.42,k],.035,black)
   }
   rod(body,[.38,5.42,-.717],[.38,5.42,.717],.039,iron)
  }else{
   rod(body,[1.58,3.22,0],[-3.89,5.398,0],.039,iron)
   rod(body,[-3.91,5.381,0],[-3.91,5.448,0],.071,black)
   line(body,[[-3.91,5.389,0],[-5.12,4.12,0],[-5.945,1.201,0]],.009,black)
  }
 }
 runningGear(g,type)
 bake(windows);noShadow.push(windows);bake(body)
 animate(e=>{
  g.visible=typeOf(e.futureTram?2126:e.year)===type
  if(!g.visible)return
  g.position.set(e.tramX,0,1.65)
  body.position.y=Math.sin(g.position.x*2.53)*.006
  for(let w of wheels)w.rotation.z=-e.tramX/(bus?.406:.318)
 })
 return g
}
const black=0x212326
// The axles carry all rotating parts. Bolts, hub and valve share the same travel.
function deliveryWheel(parent,x,k,early){
 const wheel=group(parent,x,.356,.794*k)
 const steel=early?0x555346:0x929592
 rod(wheel,[0,0,-.103],[0,0,.103],.354,0x171820,'rubber',.354,46)
 mesh(wheel,new T.TorusGeometry(.296,.056,9,39),'rubber',0x191a1e,0,0,.1*k)
 mesh(wheel,new T.TorusGeometry(.276,.0034,5,39),'rubber',0x303036,0,0,.154*k)
 for(let j=0;j<4;j++)mesh(wheel,new T.TorusGeometry(.351,.0035,4,38),'rubber',0x0d0e0e,0,0,(j-1.5)*.046)
 rod(wheel,[0,0,.114*k],[0,0,.147*k],.244,steel,'enamel',.235,32)
 rod(wheel,[0,0,.147*k],[0,0,.15*k],.214,0x22252a,'base',.214,32)
 mesh(wheel,new T.TorusGeometry(.235,.012,6,36),'metal',steel,0,0,.151*k)
 rod(wheel,[0,0,.152*k],[0,0,.194*k],.119,steel,'enamel',.084,24)
 rod(wheel,[0,0,.194*k],[0,0,.207*k],.062,0x5c5852,'metal',.049,20)
 for(let j=0;j<8;j++){
   let a=j*pi*.25,c=Math.cos(a),d=Math.sin(a)
   let spoke=box(wheel,.158*c,.158*d,k*.159,.147,early?.032:.074,.026,steel,'enamel')
   spoke.rotation.z=a
   rod(wheel,[.101*c,.101*d,k*.168],[.101*c,.101*d,k*.189],.013,0x888277,'metal',.013,6)
 }
 return bake(wheel)
}
function hardware(cab,vintage){
 const strip=vintage?0x312c25:0x454549
 const mud=vintage?0x243027:0x4f5658
 const plate=surface('base',label(vintage?'87 • 214':'6415 C',vintage?'#202324':'#d9dbc5',vintage?'#e7ba6d':'#233344',2.1,'700 100px Barlow',.142))
 rounded(cab,-2.41,.504,0,.141,.119,1.97,.028,strip,'metal')
 rounded(cab,2.61,.524,0,.157,.12,1.928,.027,strip,'metal')
 board(cab,-2.483,.56,.158,.316,.154,plate,-pi/2)
 for(let k of [-1,1]){
  for(let x of [1.821,-1.716]){
   let shape=new T.Shape(),r=.478
   shape.absarc(0,0,r,.128,pi-.128,false)
   shape.absarc(0,0,r-.049,pi-.128,.128,true);shape.closePath()
   mesh(cab,new T.ExtrudeGeometry(shape,{steps:1,depth:.31,bevelEnabled:true,bevelThickness:.004,bevelSize:.005,bevelSegments:2,curveSegments:18}),'enamel',mud,x,.356,.88*k-.155)
   let rim=[]
   for(let i=0;i<=24;i++){
    let a=.128+(pi-.256)*i/24
    rim.push([x+.472*Math.cos(a),.356+.472*Math.sin(a),k*1.042])
   }
   line(cab,rim,.007,vintage?0x98815e:iron,'metal',33)
   box(cab,x-.465,.319,k*.881,.021,.323,.232,black,'rubber')
  }
  rounded(cab,.164,.446,.923*k,2.083,.075,.315,.018,strip,'rubber')
  for(let j=0;j<3;j++)box(cab,.312,.488,(.959+.034*j)*k,1.682,.006,.008,0x736959,'metal')
  box(cab,.829,1.504,.803*k,1.206,.569,.018,0x181a1d)
  box(cab,.808,1.502,.816*k,1.153,.518,.016,0x223239,surface('enamel',null,1.46))
  for(let i of [.275,1.354])box(cab,i,1.491,.832*k,.015,.536,.03,0x363b38)
  box(cab,1.195,1.491,.831*k,.022,.525,.021,iron,'metal')
  box(cab,.829,1.224,.883*k,1.334,.031,.028,strip)
  box(cab,.821,1.201,.895*k,1.334,.009,.016,vintage?0xd7ab61:0x49778a)
  for(let x of [.203,1.404])box(cab,x,.93,.874*k,.011,.516,.009,strip)
  for(let y of [.756,1.043])box(cab,1.398,y,.886*k,.036,.086,.019,strip,'metal')
  box(cab,.431,1.122,.89*k,.167,.024,.032,iron,'metal')
  for(let x of [1.4,2.295]){
   line(cab,[[x,1.227,.742*k],[x,1.24,.78*k],[x,1.162,.868*k]],.011,strip,'enamel')
  }
  if(vintage){
   const flank=surface('base',label('F E N N E R',null,'#dbc991',4.1,'bold 100px Georgia',.052,false))
   board(cab,.794,.92,k*.9,.801,.196,flank,k<0?pi:0)
   for(let j=0;j<10;j++)box(cab,1.647+.057*j,1.04,.875*k,.024,.206,.021,strip)
   for(let u of [-2.37,-1.591,-.851,-.049]){
     box(cab,u,1.019,k*.886,.047,.694,.049,strip,'metal')
     for(let y of [.793,.984,1.135])rod(cab,[u,y,k*.911],[u,y,k*.922],.013,brass,'metal',.012,8)
   }
   if(k===1)for(let y of [.772,.966,1.162])box(cab,-2.428,y,0,.048,.169,1.746,0xd39668,'oak')
   if(k===1)for(let z of [-.721,.721]){
     box(cab,-2.456,1.006,z,.023,.69,.048,iron,'metal')
     for(let y of [.766,.96,1.156])rod(cab,[-2.47,y,z],[-2.476,y,z],.013,brass,'metal',.013,10)
   }
   if(k===1)board(cab,-2.476,.984,0,.981,.265,surface('base',label('F E N N E R',null,'#f5d495',3.4,'bold 100px Georgia',.045,false)),-pi/2)
   rod(cab,[-2.427,.72,.864*k],[-2.49,.72,.864*k],.067,black,'metal',.066,15)
   rod(cab,[-2.491,.72,.864*k],[-2.506,.72,.864*k],.044,0x97231b,'enamel',.045,17)
  }else{
   for(let j=0;j<15;j++)for(let y of [.741,2.18])rod(cab,[-2.329+j*.163,y,k*.923],[-2.329+j*.163,y,k*.93],.01,greyCab,'metal',.01,8)
   box(cab,-2.478,1.496,.445*k,.023,1.457,.869,0xbbc2ba,'enamel')
   box(cab,-2.5,1.442,.047*k,.032,1.366,.025,iron)
   box(cab,-2.52,1.317,.187*k,.036,.074,.31,black,'rubber')
   for(let y of [.921,1.89])box(cab,-2.518,y,k*.828,.038,.047,.156,0x7b806f,'metal')
   box(cab,-2.509,1.017,.845*k,.061,.353,.139,0xb22621,surface('lit',null,1.5))
   rod(cab,[1.357,1.367,.802*k],[1.463,1.363,1.077*k],.018,strip)
   rounded(cab,1.436,1.529,k*1.081,.079,.325,.195,.025,black,'enamel')
  }
 }
 for(let y of [.44,.57])box(cab,-2.432,y,0,.033,.014,1.637,strip,'enamel')
 for(let k of [-1,1])line(cab,[[1.51,1.26,.67*k],[1.521,1.32,.579*k],[1.525,1.537,.281*k],[1.53,1.701,.092*k]],.011,strip)
}
const greyCab=0x95968f
function truck(vintage=false){
 let g=group(),cab=group(g),paint=vintage?0x48543e:0xd5d8ca
 contact(g,0,0,6.19,2.47)
 box(cab,0,.544,0,4.739,.24,1.559,iron)
 rounded(cab,1.352,.936,0,2.52,.627,1.743,.128,paint,'enamel')
 rounded(cab,.846,1.869,0,1.433,.177,1.778,.066,paint,'enamel')
 for(let k of [-1,1]){
  for(let x of [.199,1.436])box(cab,x,1.513,.798*k,.083,.623,.103,paint)
  box(cab,.816,1.507,.793*k,1.163,.541,.02,0x24333c)

  if(vintage){
   rod(cab,[2.58,.93,.646*k],[2.691,.93,.646*k],.131,iron,'metal',.126,21)
   rod(cab,[2.692,.93,.646*k],[2.707,.93,.646*k],.106,0xffda93,surface('lit',null,1.44),.102,22)
  }else box(cab,2.61,.917,.656*k,.033,.19,.332,light,surface('lit',null,3))
  box(cab,-2.41,.831,k*.692,.031,.15,.24,0xd84d2d,surface('lit',null,1.7))
 }
 box(cab,1.452,1.519,0,.066,.541,1.532,0x202e39)
 hardware(cab,vintage)
 if(vintage){
  for(let i=0;i<11;i++)box(cab,2.618,.935,-.485+i*.097,.031,.48,.048,iron,'metal')
  for(let k of [-1,1])for(let j=0;j<3;j++)box(cab,-1.159,.786+.182*j,k*.846,2.501,.138,.061,0xbd8054,'oak')
  for(let x of [-1.89,-.97,-.193]){
   box(cab,x,1.254,0,.639,1.26,1.41,0xd0a370,'oak')
   for(let k of [-1,1]){
    box(cab,x,1.57,k*.711,.559,.025,.016,0x7b5036,'oak')
    for(let u of [-1,1])box(cab,x+.203*u,1.264,k*.717,.037,1.27,.019,0x36281c,'metal')
   }
  }
  for(let k of [-1,1]){
    box(cab,.169,1.97,k*.738,.087,.16,.102,iron,'metal')
    box(cab,1.606,1.387,k*.99,.101,.219,.113,iron,'metal')
    line(cab,[[1.315,1.242,k*.802],[1.39,1.29,k*1.001],[1.63,1.46,k*1.004]],.02,iron)
  }
 }else{
  rounded(cab,-1.148,1.459,0,2.64,1.704,1.846,.057,paint)
  let txt=surface('base',label('BANKSIDE   /   PRINT','#28424b','#f7d2a5',4.79))
  for(let k of [-1,1])board(cab,-1.144,1.613,k*.93,2.36,.494,txt,k<0?pi:0)
 }
 let wheels=[]
 for(let x of [1.821,-1.716])for(let k of [-1,1]){
  wheels.push(deliveryWheel(g,x,k,vintage))
 }
 bake(cab)
 animate(e=>{
  g.visible=vintage?e.year<1955:e.year>=1955&&e.year<2069
  let x=vintage?17.2:38-84*frac((e.time+8)/28)
  let speed=vintage?0:3
  if(e.directed&&e.t>=355&&e.t<425){
   const a=Math.max(0,e.t-368.55)
   x=10.9-3.27*(a<2.36?a*a/4.72:a-1.18)
   speed=3.27*Math.min(1,a/2.36)
  }
  if(e.directed&&(e.t<65||e.t>=425&&e.t<450))x=43
  g.position.set(x,0,-3.916);g.rotation.y=pi
  if(g.visible){
   e.truck=x
   U.van.value.set(x,speed,e.directed&&e.t>=355&&e.t<396?1-s(371,382,e.t):0)
   cab.position.y=.0052*Math.sin(x*2.37)
   cab.rotation.z=.0026*Math.sin(x*2.81+.88)
  }
  for(let w of wheels)w.rotation.z=x/.354
 })
}
export function transit(){for(let i=0;i<4;i++)trolley(i);riders();truck();truck(true)}

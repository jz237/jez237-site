import {T,V,scene,group,mesh,box,board,line,rod,orb,bake,glow,surface,shader,label,animate,dated,s,mix,rng,frac} from './stage.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {noShadow,noMirror} from './renderer.js'
const pi=Math.PI,tyre=0x17171b,iron=0x43474b,brass=0xb39561,cream=0xe7d5a9,light=0xffce83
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
 const glowPaint=surface('lit',null,newer?3.2:1.64),pane=surface('glass',null,newer?.23:.34)
 const width=2.36,end=5.88
 contact(g,0,0,13.88,3.06)
 box(body,0,.494,0,10.292,.368,1.756,tyre)
 rounded(body,0,.917,0,11.89,.892,width,classic?.065:.196,main)
 rounded(body,0,2.897,0,11.96,.429,width+.035,.194,base)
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
   let door=j===11||j===5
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
   if(!newer)box(body,x,2.174,z,.903,.036,.052,base)
   box(body,x,1.486,k*.826,.771,.197,.478,newer?0x684734:0x694039)
   box(body,x-.366,1.706,k*.826,.089,.592,.478,0x53332e)
   if(j===3||j===8||j===0){
    orb(body,x-.11,1.927,k*.826,.199,.269,.186,0x313036)
    orb(body,x-.082,2.218,k*.826,.115,.153,.125,0x704431)
    orb(body,x-.107,2.287,k*.826,.13,.101,.131,0x241b17)
   }
  }
  for(let z of [1.187,1.193]){
   box(body,0,1.268,k*z,11.284,.05,.019,newer?0xffb34c:base,newer?glowPaint:'base')
   box(body,0,.639,k*z,11.373,.032,.014,bus?0xd44132:brass,'metal')
  }
  if(!newer)for(let j=0;j<46;j++)rod(body,[-5.44+j*.237,1.222,1.18*k],[-5.44+j*.237,1.222,1.196*k],.012,brass,'metal')
  let legend=label(newer?'R I V E R    /    1 5':bus?'15   •   RICHMOND':classic?'8 0 4 2':'2 1 6 8',null,'#ffdf96',5.58,'600 100px Barlow',.03,false)
  board(body,2.4,.964,1.203*k,1.745,.293,surface('lit',legend,.932),k<0?pi:0)
  let endcap=group(body,k*end,0,0,k*pi/2)
  for(let x of [-1.083,0,1.083])box(endcap,x,1.943,0,.098,1.305,.092,base)
  for(let x of [-.53,.53])board(endcap,x,1.916,0,.975,1.123,pane)
  box(endcap,0,1.352,0,2.18,.089,.148,base)
  rounded(endcap,0,.595,0,2.341,.164,.394,.078,iron,'metal')
  box(endcap,0,2.687,.105,1.875,.386,.13,0x262726)
  board(endcap,0,2.689,.173,1.781,.335,surface('lit',label(newer?'15    DELAWARE':bus?'15    GIRARD':'15    RICHMOND','#17191b',newer?'#bbffff':'#ffce81',5.29,'600 100px Barlow',.059,false),2.52))
  for(let dx of classic?[0]:[-.791,.791]){
   rod(endcap,[dx,.975,.061],[dx,.975,.163],.161,iron,'metal')
   rod(endcap,[dx,.975,.163],[dx,.975,.174],.118,k===1?0xffe5b8:0xc73416,surface('litAlways',null,4.512))
   let halo=glow(endcap,dx,.975,.19,2.41,k===1?0xffcc82:0xff3014,.56)
   animate(e=>halo.material.opacity=.72-.55*e.sun)
  }
  if(newer){
   box(endcap,0,1.256,.091,2.148,.053,.04,0xb0e9ed,glowPaint)
   for(let x of [-1.031,1.031])box(endcap,x,1.936,.071,.046,1.361,.033,0xb0e9ed,glowPaint)
  }
  bake(endcap)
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
 bake(windows);noShadow.push(windows);bake(body)
 animate(e=>{
  g.visible=typeOf(e.year)===type
  if(!g.visible)return
  g.position.set(e.tramX,0,1.65)
  body.position.y=Math.sin(g.position.x*2.53)*.006
  for(let w of wheels)w.rotation.z=-e.tramX/(bus?.406:.318)
 })
 return g
}
const black=0x212326
function truck(vintage=false){
 let g=group(),cab=group(g),paint=vintage?0x48543e:0xd5d8ca
 contact(g,0,0,6.19,2.47)
 box(cab,0,.544,0,4.739,.24,1.559,iron)
 rounded(cab,1.352,.936,0,2.52,.627,1.743,.128,paint)
 rounded(cab,.846,1.869,0,1.433,.177,1.778,.066,paint)
 for(let k of [-1,1]){
  for(let x of [.199,1.436])box(cab,x,1.513,.798*k,.083,.623,.103,paint)
  box(cab,.816,1.507,.793*k,1.163,.541,.02,0x24333c)
  box(cab,.822,.939,.883*k,.291,.04,.032,iron,'metal')
  box(cab,2.61,.917,.656*k,.033,.19,.332,light,surface('lit',null,3))
  box(cab,-2.41,.831,k*.692,.031,.15,.24,0xd84d2d,surface('lit',null,1.7))
 }
 box(cab,1.452,1.519,0,.066,.541,1.532,0x202e39)
 if(vintage){
  for(let i=0;i<11;i++)box(cab,2.618,.935,-.485+i*.097,.031,.48,.048,iron,'metal')
  for(let k of [-1,1])for(let j=0;j<3;j++)box(cab,-1.159,.786+.182*j,k*.846,2.501,.138,.061,0xbd8054,'oak')
  for(let x of [-1.89,-.97,-.193])box(cab,x,1.254,0,.639,1.26,1.41,0xd0a370,'oak')
 }else{
  rounded(cab,-1.148,1.459,0,2.64,1.704,1.846,.057,paint)
  let txt=surface('base',label('BANKSIDE   /   PRINT','#28424b','#f7d2a5',4.79))
  for(let k of [-1,1])board(cab,-1.144,1.613,k*.93,2.36,.494,txt,k<0?pi:0)
 }
 let wheels=[]
 for(let x of [1.821,-1.716])for(let k of [-1,1]){
  let w=group(g,x,.356,k*.794)
  rod(w,[0,0,-.128],[0,0,.128],.354,tyre,'base',.354,24)
  rod(w,[0,0,k*.128],[0,0,k*.153],.209,0xbabcb7,'metal',.209,20)
  for(let i=0;i<6;i++)box(w,Math.cos(i*1.047)*.143,Math.sin(i*1.047)*.143,k*.154,.042,.041,.021,iron)
  wheels.push(bake(w))
 }
 bake(cab)
 animate(e=>{
  g.visible=vintage?e.year<1955:e.year>=1955&&e.year<2069
  let x=vintage?17.2:38-84*frac((e.time+8)/28)
  if(e.directed&&e.t>=355&&e.t<425)x=62-(e.t-355)*3.27
  if(e.directed&&(e.t<65||e.t>=425&&e.t<450))x=43
  g.position.set(x,0,-3.916);g.rotation.y=pi
  for(let w of wheels)w.rotation.z=x/.354
 })
}
export function transit(){for(let i=0;i<4;i++)trolley(i);truck();truck(true)}

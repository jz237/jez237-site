// Brass, enamel and a folded paper transfer for the westbound platform.
import * as T from 'three';
import {lost} from './joy.js';
import {onBoard} from './tram-keepsakes.js';
import {basic} from './batch.js';
import {wood,alloy,wool,drape,grid,box,PI,h} from './tram-shapes.js';

const iron=0x454936,brass=0xe0ac5f,cream=0xfce4b6;
const rim=new T.TorusGeometry(1,.064,6,28);
const disc=new T.CircleGeometry(1,36);
const drum=new T.CylinderGeometry(1,1,1,24);
const pin=new T.SphereGeometry(1,7,4);
const rect=(x,y,w,h)=>[x/1920,1-(y+h)/1080,w/1920,h/1080];
function stage(b,d,plate){
 const dial=i=>rect(i*360+1,1,358,358);
 const u=.421*d,a=d===-1?0:PI;
 // Polished rim drops down around the flat indicator. The handle
 // remains a separate element, over the running notches.
 for(const s of [-1,1]){
  const x=u+s*.137,z=5.644*d;
  b.add(disc,x,1.6813,z,.088,.088,1,0xfffff6,plate,[-h,0,a],dial(s===d?1:0));
  b.add(rim,x,1.68,z,.089,.089,.089,brass,null,[-h,0,0],alloy);
  b.add(drum,x,1.687,z,.019,.017,.019,iron,null,null,wool);
  b.add(drum,x,1.698,z,.014,.008,.014,brass,null,null,wood);
  b.add(box,x,1.7025,z,.002,.0016,.017,0x463321,null,[0,d*.897,0],wool);
 }
 b.add(box,u,1.592,5.683*d,.599,.039,.447,0xaf8766,null,null,wood);
 b.add(box,0,1.291,d*5.885,1.787,.449,.123,0x64523a,null,null,wood);
 b.add(box,0,1.473,d*5.792,1.655,.071,.159,0xd79c65,null,null,wood);
 b.add(box,0,1.412,d*5.774,1.65,.061,.125,0x866146,null,null,wood);
 b.add(box,.038*d,1.556,5.787*d,.381,.18,.109,0x483c25,null,null,wool);
 // Double gauge with a separate blued-steel needle and spun brass glass rim.
 for(let s of [-1,1]){
  const x=.038*d+s*.089,y=1.557,z=5.728*d;
  b.add(rim,x,y,z,.076,.076,.076,0xeab764,null,[0,a,0],alloy);
  b.add(disc,x,y,z,.075,.075,1,0xe7dbc2,plate,[0,a,0],dial(s===d?2:3));
  const angle=d===s?-.697:-1.758,x1=x+d*.059*Math.sin(angle),y1=y+.059*Math.cos(angle);
  b.add(box,(x+x1)/2,(y+y1)/2,z-.003*d,.0037,.061,.002,0x241b13,null,[0,0,-d*angle],wool);
  b.add(pin,x,y,z-.004*d,.007,.006,.005,0x51352b,null,null,wood);
  for(const t of [-1,1])b.add(pin,x+s*.077,y+.076*t,z+.001*d,.004,.004,.004,brass,null,null,wood)
 }
 b.plane(-.472*d,1.336,5.815*d,.371,.075,cream,plate,[0,a,0],rect(0,917,742,150))
}
export function letterpress(map,fade){
 const plate=basic(map,{side:T.DoubleSide});
 plate.onBeforeCompile=s=>{
  s.uniforms.fade=fade;
  s.fragmentShader='uniform float fade;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
   if(fade<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>fade)discard;`)
 };
 return plate
}
export function apparatus(b,map,fade,sitters,notices){
 const plate=letterpress(map,fade);
 const personal=letterpress(notices,fade);
 onBoard(b,plate,sitters,personal);
 lost(b,personal);
 for(const d of [-1,1]){stage(b,d,plate);fare(b,d,plate)}
}

function fare(b,d,plate){
 const x=-.311*d,z=4.354*d,a=d<0?PI:0;
 // Enamel receiver, coin opening and brass-framed register.
 intake(b,x,z);
 b.add(box,x,1.317,z,.273,.622,.241,0x353b34,null,null,wool);
 b.add(box,x,1.636,z,.307,.072,.252,0xb57d3e,null,null,alloy);
 b.add(box,x,1.462,z+d*.126,.232,.073,.02,0xc99b51,null,null,wood);
 b.plane(x,1.462,z+d*.1364,.206,.043,0xf2dab1,plate,[0,a,0],rect(764,924,667,138));
 b.plane(x,1.549,z+d*.129,.227,.061,0xfbe7c5,plate,[0,a,0],rect(588,768,457,131));
 b.plane(x,1.201,z+d*.123,.064,.107,0xffe0b7,plate,[0,a,0],rect(1200,360,236,392));
 for(let s of [-1,1]){
  for(const t of [-1,1])b.add(pin,x+t*.122,1.461+s*.041,z+d*.122,.004,.004,.003,brass,null,null,wood);
  b.add(box,x+s*.126,1.297,z+d*.12,.008,.546,.018,brass,null,null,wood)
 }
 b.add(box,x,1.818,z,.21,.046,.137,0xb98746,null,null,alloy);
 b.add(box,x,1.841,z,.165,.003,.046,0xc6a563,null,null,alloy);
 b.add(box,x,1.844,z,.103,.004,.009,0x151711,null,null,wool);
 // The service notice faces the vestibule, not the aisle.
 const q=-.738*d;
 b.add(box,q,1.89,d*4.217,.531,.363,.028,0x875234,null,null,wood);
 b.add(box,q,1.89,d*4.231,.506,.341,.008,0xc58e42,null,null,wood);
 b.plane(q,1.89,d*4.236,.479,.311,0xfff1e7,plate,[0,a,0],rect(0,360,610,396));
 for(const s of [-1,1]){
  for(const t of [-1,1])b.add(pin,q+t*.239,1.89+s*.161,4.235*d,.004,.004,.004,brass,null,null,wood);
  b.add(box,q+.194*s,1.627,4.219*d,.015,.192,.03,brass,null,null,wood)
 }
 // A pad of transfers. The circles are clear until a fare is paid.
 b.add(box,q,1.549,4.316*d,.57,.034,.199,0xbb7448,null,null,wood);
 b.add(box,q,1.578,4.318*d,.197,.026,.127,0xffdda1,null,null,wool);
 const ticket=grid(6,4,(u,v)=>[(u-.5)*.195,.002*Math.sin(u*4)+.010*u**8*v**4,(.5-v)*.124]);
 b.add(ticket,q,1.593,d*4.318,1,1,d,0xfff1ec,plate,[0,d*.011,0],rect(616,360,576,365).map((n,i)=>i===2?n*d:i===0&&d<0?n+576/1920:n))
}

function intake(b,x,z){
 const bell=drape([
  [0,.098,.098],[.005,.109,.109],[.014,.111,.111],
  [.019,.104,.104],[.025,.103,.103],[.083,.102,.102],
  [.11,.092,.092],[.127,.081,.081],[.132,.076,.076]
 ],32);
 b.add(bell,x,1.664,z,1,1,1,0xbc8541,null,null,alloy);
 for(let j=0;j<21;j++){
  const a=j*PI*2/21;
  b.add(drum,x+.102*Math.sin(a),1.72,z+.102*Math.cos(a),.004,.057,.004,0x8e662c,null,null,alloy)
 }
 for(const t of [-1,1]){
  b.add(box,x,1.846,z+t*.008,.094,.003,.004,0xffcf7a,null,null,alloy);
  for(const u of [-1,1])b.add(pin,x+t*.092,1.84,z+.051*u,.005,.004,.005,0xc4a064,null,null,alloy)
 }
}

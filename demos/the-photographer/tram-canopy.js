// A pair of car-card racks, each with eight original four-colour prints.
// The strip on the left is to be read in the opposite direction.
import * as T from 'three';
import {box,drape,hanger,wood,wool,hide,h} from './tram-shapes.js';
import {letterpress} from './tram-console.js';
const brass=0xeab977,frame=0x8b542f,laurel=0x2c4237;
const barrel=new T.CylinderGeometry(1,1,1,12),knob=new T.SphereGeometry(1,7,4);
const covers=[[8,15,4,0,10,6,2,9],[11,5,1,14,13,3,7,12]];

function rack(b,s,ink){
 const e=s>0?1:0;
 const right=new T.Vector3(0,0,s),up=new T.Vector3(-.753*s,.658,0).normalize();
 const normal=new T.Vector3().crossVectors(right,up);
 const tilt=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,normal));
 for(let j=0;j<8;j++){
  const n=covers[e][j],z=(j-3.5)*1.038;
  const x=s*1.016,y=2.656;
  const print=[(n%2)*.5+.003,1-(1+Math.floor(n/2))*.125+.002,.494,.121];
  b.add(box,x+s*.013,y+.014,z,1.041,.301,.028,frame,null,tilt,wood);
  b.plane(x,y,z,1.014,.2535,0xfbf1df,ink,tilt,print);
  for(const t of [-1,1]){
   b.add(box,x-.012*s,y-.012,z+.512*t,.012,.26,.014,0xcba776,null,tilt,wool);
   b.add(knob,x-.012*s,y-.012,z+.512*t,.0075,.008,.008,brass,null,null,wood)
  }
 }
 for(const t of [-1,1]){
  const x=s*(1.016-t*.105),y=2.656+t*.092;
  b.add(box,x,y,0,8.331,.034,.039,0x87542c,null,tilt,wood);
  b.add(box,x-.015*s,y-.016,0,8.338,.014,.009,0xe8b178,null,tilt,wool)
 }
}

// Concentric milk-glass rings. A fluted shoulder scatters the light.
const opal=drape([
 [0,.012,.012,0,0,1.333],[.007,.028,.028,0,0,1.849],
 [.028,.083,.083,0,0,3.51],[.049,.098,.098,0,0,3.41],
 [.053,.099,.099,0,0,1.93],[.057,.108,.108,0,0,2.87],
 [.063,.107,.107,0,0,1.811],[.074,.116,.116,0,0,2.29],
 [.081,.118,.118,0,0,1.77],[.099,.086,.086,0,0,1.44]
],24,1.031);
function lamp(b,z){
 const hardware=[[2.774,.173,.034,0x693b20],[2.752,.147,.017,brass],
  [2.744,.132,.012,0x865735],[2.732,.122,.021,0xab6c37],
  [2.644,.029,.009,0xe8af68],[2.636,.018,.008,0xa57548]];
 for(const [y,r,w,c]of hardware)b.add(barrel,0,y,z,r,w,r,c,null,null,wood);
 b.add(opal,0,2.648,z,1,1,1,0xffedc2,null,null,wool);
 b.add(knob,0,2.632,z,.016,.012,.016,brass,null,null,wood)
}
export function canopy(b,cards,fade){
 const ink=letterpress(cards,fade);
 const cream=0xf5dca9;
 for(const s of [-1,1]){
  rack(b,s,ink);
  for(let i=0;i<5;i++){
   const x=s*(.069+.134*i);
   b.add(box,x,2.796,0,.133,.013,10.81,0xf4dfbf,null,null,wool);
   b.add(box,x+s*.066,2.789,0,.009,.018,10.804,cream,null,null,wool)
  }
  b.add(box,s*.778,2.79,0,.222,.023,10.878,laurel,null,null,hide);
  for(const x of [.678,.868])b.add(box,s*x,2.768,0,.034,.033,10.886,0xc79652,null,null,wood);
  for(let j=-2;j<=2;j++){
   const z=1.75*j;
   b.add(box,s*.768,2.739,z,.141,.068,.447,0x64442f,null,null,wood);
   b.add(box,s*.768,2.702,z,.13,.009,.396,0x352828,null,null,wool);
   for(let k=-5;k<=5;k++)b.add(box,s*.768,2.695,z+.032*k,.119,.009,.014,0xb07e49,null,[.38,0,0],wood)
  }
  for(let i=0;i<8;i++){
   const z=hanger(s,i),x=s*.439;
   b.add(barrel,x,2.676,z,.033,.043,.033,brass,null,[h,0,0],wood);
   b.add(box,x,2.552,z,.028,.211,.05,0xb57649,null,null,hide);
   b.add(box,x,2.433,z,.033,.042,.056,0xd49345,null,null,wood);
   for(const y of [2.62,2.47])b.add(knob,x-s*.013,y,z,.005,.007,.007,brass,null,null,wool);
   b.add(barrel,x,2.265,z,.021,.13,.021,0xeed698,null,[h,0,0],wool);
   if(i%2===0||i===7){
    b.add(barrel,x,2.73,z,.015,.118,.015,0x6a4b29,null,null,wood);
    b.add(barrel,x,2.776,z,.046,.021,.046,brass,null,null,wood)
   }
  }
 }
 for(let i=-3;i<=3;i++)lamp(b,i*1.559);
 for(let i=-5;i<=5;i++){
  b.add(box,0,2.78,.99*i,.94,.024,.021,0xe1c386,null,null,wool)
 }
}

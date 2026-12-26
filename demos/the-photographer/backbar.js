import * as T from 'three';
import {crockery} from './crockery.js';
import {slate} from './last-morning.js';
import {basic} from './batch.js';
import {nickel} from './nickel.js';
import {sample} from './lunchroom.js';

const sphere=new T.SphereGeometry(1,12,7),pi=Math.PI;
const silver=0xeaeae5,copper=0xd99548,black=0x1b110c;
export function lathe(b,x,y,z,points,c,m,n=28,cut){
 const g=new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),n);
 b.add(g,x,y,z,1,1,1,c,m,null,cut)
}
// Each ring milled into the same shell. A rolled lid, side ears, Bakelite
// pulls, gauge, water feed and a separate faucet across the drain pan.
function urn(b,k){
 const m=k.nickel;
 lathe(b,0,0,0,[
  [.161,0],[.168,.003],[.171,.009],[.171,.018],[.166,.021],[.144,.021],
  [.132,.031],[.121,.066],[.126,.093],[.145,.109],[.15,.114],[.152,.119],
  [.155,.124],[.155,.129],[.151,.131],[.149,.137],[.149,.139],[.152,.142],
  [.149,.284],[.147,.467],[.148,.488],[.153,.504],[.154,.518],
  [.154,.522],[.151,.524],[.151,.542],[.143,.549],[0,.549]
 ],silver,m,48);
 lathe(b,0,.544,0,[
  [.14,0],[.156,.004],[.157,.008],[.156,.013],[.147,.014],
  [.144,.018],[.117,.026],[.113,.029],[.11,.032],[.11,.036],
  [.086,.038],[.061,.045],[.031,.048],[.024,.05],[0,.051]
 ],0xfffdf8,m,48);
 lathe(b,0,.592,0,[[.028,0],[.026,.007],[.013,.009],[.012,.024],[.018,.03]],copper,k.brass);
 b.add(sphere,0,.632,0,.03,.019,.03,black,k.chrome);
 for(const sign of [-1,1]){
  for(const it of [-1,1]){
   b.rod([sign*.132,.457,.054*it],[sign*.193,.474,.067*it],.007,silver,m);
   b.add(sphere,sign*.139,.457,.052*it,.006,.015,.016,copper,k.brass)
  }
  b.rod([sign*.192,.474,-.072],[sign*.192,.474,.072],.0098,black,k.chrome,12);
  b.rod([sign*.188,.472,-.054],[sign*.188,.472,.054],.0132,black,k.chrome,12);
  for(const t of [-1,1])b.add(sphere,sign*.192,.474,.073*t,.011,.01,.014,copper,m)
 }
 for(const y of [.164,.461]){
  b.rod([-.09,y,.1],[-.125,y,.142],.016,copper,k.brass,8);
  b.add(sphere,-.123,y,.141,.017,.014,.018,silver,k.chrome)
 }
 b.rod([-.122,.166,.142],[-.122,.461,.142],.009,0xd7cbb4,m);
 b.rod([-.124,.17,.145],[-.124,.428,.145],.007,0x501c0d,k.chrome);
 b.rod([-.128,.177,.152],[-.128,.452,.152],.0012,0xffebc5,m);
 for(let j=0;j<25;j++){
  const y=.184+j*.0107;
  b.rod([-.124,y,.151],[-.122+(j%4?.004:.009),y,.151],.0006,0xd6bd85)
 }
 for(const x of [-.053,.052])b.rod([x,.162,.101],[x,.174,.148],.009,copper,k.brass);
 b.rod([0,.162,.123],[0,.162,.232],.019,silver,m,16);
 b.rod([0,.162,.167],[0,.162,.192],.024,copper,m,8);
 b.rod([0,.162,.2],[0,.162,.209],.021,black,k.chrome,14);
 lathe(b,0,.134,.229,[
  [.013,-.03],[.014,-.026],[.012,-.019],[.022,.006],[.022,.036],[.019,.038],
  [.019,.058],[.023,.061],[.022,.067],[.012,.072],[.009,.09],[0,.092]
 ],silver,m,18);
 b.rod([0,.217,.229],[0,.281,.276],.008,copper,k.brass);
 b.rod([-.05,.286,.277],[.05,.286,.277],.012,black,k.chrome,12);
 for(const t of [-1,1])b.add(sphere,t*.049,.286,.277,.011,.012,.012,black,k.chrome);
 b.box(0,.002,.249,.208,.005,.141,0x553c2d,m);
 for(let j=-8;j<=8;j++)b.box(j*.012,.006,.25,.007,.007,.136,silver,m);
 for(const t of [-1,1])b.box(0,.006,.249+t*.068,.218,.009,.006,copper,m);
 b.box(.061,.343,.144,.108,.156,.01,copper,k.brass,[0,.386,0]);
 b.plane(.064,.343,.15,.1,.145,0xf2e7d2,k.ink,[0,.386,0],sample.price)
}
function sill(b,k){
 // Inner side of the storefront. A heavy plated runner, two tracks for
 // the sliding sash and a clear opening between the tables.
 const x=.593,w=5.948;
 for(const u of [-1.465,1.474]){
  b.box(u,.817,.135,.048,1.805,.078,0x42372b);
  for(let j=-1;j<2;j++){
   b.box(u+j*.014,.819,.089,.012,1.805,.01,j?0x7c807a:silver,k.nickel)
  }
  b.box(u,.82,.179,.018,1.8,.009,silver,k.chrome);
  b.box(u,-.039,.126,.066,.047,.097,copper,k.chrome)
 }
 for(const t of [0,1,2]){
  b.box(x,-.056,.053+t*.045,w,.016,.008,t===2?silver:0x967858,k.chrome);
  b.box(x,1.697,.052+.044*t,w,.053,.035,t===1?0xab9373:0x451a12,k.chrome)
 }
 b.box(x,1.381,.144,w,.032,.061,0x553626);
 b.box(x,1.372,.111,w,.013,.009,copper,k.chrome);
 // The opposite end of the room still has a red rail below the sash.
 b.box(-2.374,.639,-.881,.03,.984,1.695,0x956947);
 b.box(-2.341,.668,-.867,.025,.884,1.649,0x443023);
 b.box(-2.326,.677,-.848,.019,.806,1.581,0x752018);
 for(let i=0;i<15;i++){
  const z=-1.611+.109*i;
  b.box(-2.312,.677,z,.016,.795,.106,i%2?0x78251e:0x7e291b)
 }
 for(const v of [.231,1.119]){
  b.box(-2.308,v,-.85,.042,.043,1.689,0x482518);
  b.box(-2.285,v,-.85,.018,.015,1.689,copper,k.chrome)
 }
}
function hatch(b,k,back){
 // Backbar elevation and the depth of its separate shelf lips, in the
 // inch or two between the screen and the jamb of the pass-through.
 b.box(3.462,.624,-.852,.108,1.825,1.813,0x322014);
 b.plane(3.401,.82,-.852,1.813,1.451,0xe5dbd6,basic(back),[0,-pi/2,0]);
 for(const y of [.449,.713,1.009,1.304]){
  b.box(3.367,y,-.855,.065,.014,1.348,0x683212);
  b.box(3.328,y,-.854,.013,.009,1.351,0xdc9861,k.chrome)
 }
 for(const z of [-1.637,-.073]){
  b.box(3.351,.828,z,.087,1.31,.019,0x7e5741);
  b.box(3.302,.828,z,.015,1.304,.009,copper,k.chrome);
 }
 b.box(2.331,-.04,-.869,1.624,.381,1.768,0x63241b);
 b.box(2.327,-.37,-.869,1.58,.789,1.758,0x6d1d13);
 const x=1.507;
 for(let i=0;i<5;i++){
  const y=.057-.152*i;
  for(let j=0;j<11;j++){
   const z=-1.635+.152*j;
   b.box(x,y,z,.029,.148,.148,0x8c2916,k.glass);
   b.box(x-.012,y,z,.013,.144,.144,(i*4+j*3)%5?0x8c2116:0x851713,k.glass)
  }
 }
 b.box(2.261,.143,-.892,1.683,.063,1.802,0x8d8072,k.nickel);
 b.box(2.345,.179,-.888,1.826,.012,1.78,0xd6c09e,k.glass);
 b.box(1.417,.158,-.892,.017,.025,1.804,copper,k.nickel);
 b.box(1.411,.165,-.892,.009,.009,1.797,0xede7d6,k.chrome);
 b.box(3.303,.192,-.88,.311,.116,1.739,0x924025);
 b.box(3.303,.248,-.88,.317,.011,1.744,0xe2c89f);
}
export function coffeeService(b,x,y,k,back,across){
 k.nickel=nickel(back,across);k.glass=k.brass;
 const origin=b.basis;
 b.basis=origin.clone().multiply(new T.Matrix4().makeTranslation(x,y,0));
 sill(b,k);hatch(b,k,back);slate(b,k);crockery(b,k);
 b.basis=b.basis.clone().multiply(new T.Matrix4().makeRotationY(-pi/2-.184).setPosition(1.85,.185,-.799));
 urn(b,k);
 b.basis=origin
}

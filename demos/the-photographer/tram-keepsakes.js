import * as T from 'three';
import {morning} from './folded-news.js';
import {box,grid,drape,wood,wool,hide,PI,h} from './tram-shapes.js';
const pin=new T.SphereGeometry(1,9,5);
const bronze=0xf5c875,ox=0x7e2920;
const rect=(x,y,w,h)=>[x/1920,1-(y+h)/1080,w/1920,h/1080];
function thread(b,a,c,width,tone,pieces=6){
 const pa=new T.Vector3(...a),pb=new T.Vector3(...c);
 const arc=new T.LineCurve3(pa,pb);
 const geo=new T.TubeGeometry(arc,1,width,pieces,false);
 b.add(geo,0,0,0,1,1,1,tone,null,null,wool)
}

// An old double-bound violin case. Its calfskin, the edge of the
// lid and the maker's mark follow the same cross sections.
function casework(b,plate,x,z){
 const base=1.14;
 const shape=[
  [0,.089,.058,.41],[.009,.118,.073,.538],[.021,.131,.08,.833],
  [.082,.134,.083],[.179,.133,.084],[.211,.126,.082],
  [.253,.106,.074],[.293,.099,.072],[.341,.098,.072],
  [.371,.098,.071],[.421,.085,.064],[.481,.071,.059],
  [.558,.07,.058],[.732,.069,.057],[.761,.067,.054],
  [.783,.059,.049],[.796,.041,.043],[.8,.024,.03],[.802,.001,.003]
 ];
 function root(n){return Math.sign(n)*Math.pow(Math.abs(n),.602)}
 function coat(a,i,k=1){
  const [y,w,r,c=1]=shape[i],weld=1+.017*Math.cos(a*7+6*y);
  return [w*root(Math.sin(a))*k,y,r*root(Math.cos(a))*k*weld,c]
 }
 const g=grid(24,shape.length-1,(t,v,j,i)=>coat(2*PI*t,i));
 b.add(g,x,base,z,1,1,1,0x3c3029,null,null,hide);
 for(const s of [-1,1]){
  const welt=grid(6,shape.length-1,(t,v,j,i)=>{
   const off=s*.084,belt=(t-.5)*.145;
   const [xx,y,zz]=coat(s*h+off+belt,i,1.006+.039*Math.sin(t*PI));
   return [xx,y,zz,1-.28*Math.cos(t*2*PI)]
  });
  b.add(welt,x,base,z,1,1,1,0x916746,null,null,wood);
  // Hasps, folded over the lid; two blued screws in each.
  for(const [y,w] of [[.211,.131],[.503,.074],[.656,.072]]){
   b.add(box,x+s*w,base+y,z,.009,.033,.079,0xac7d44,null,null,wood);
   b.add(box,x+s*(w+.006),base+y-.002,z,.006,.017,.046,bronze,null,null,wool);
   for(const t of [-1,1])b.add(pin,x+s*(w+.004),base+y,z+t*.029,.003,.003,.003,0x685036,null,null,wool)
  }
 }
 for(const [y,w]of [[1.408,.102],[1.568,.086]]){
  b.add(box,x+w,y,z,.025,.037,.043,0xb18455,null,null,wood);
  thread(b,[x+w,y,z],[x+.151,y,z],.009,0x9e6e38);
  b.add(pin,x+.151,y,z,.012,.012,.012,0x967445,null,null,wood)
 }
 const bow=new T.CatmullRomCurve3([[.15,1.404],[.164,1.438],[.165,1.536],[.149,1.57]].map(
  ([v,u])=>new T.Vector3(x+v,u,z)));
 b.add(new T.TubeGeometry(bow,9,.013,8),0,0,0,1,1,1,0x572e19,null,null,hide);
 b.plane(x,1.291,z-.087,.187,.093,0xd8bf9d,plate,[0,PI,-.043],rect(1448,609,464,230));
 // Leather cord, card and a small metal ferrule.
 const string=(a,c)=>thread(b,[x+a[0],a[1],z+a[2]],[x+c[0],c[1],z+c[2]],.00163,ox);
 string([.071,1.796,-.016],[.046,1.779,-.058]);
 string([.046,1.779,-.058],[.013,1.752,-.068]);
 string([.013,1.752,-.068],[-.043,1.718,-.077]);
 string([-.043,1.718,-.077],[-.057,1.778,-.061]);
 string([-.057,1.778,-.061],[.009,1.791,-.068]);
 string([.009,1.791,-.068],[.064,1.798,-.044]);
 const q=new T.Quaternion().setFromEuler(new T.Euler(.075,PI,-.129));
 b.add(box,x,1.697,z-.072,.129,.065,.0022,0xe0924e,null,q,wood);
 b.plane(x,1.697,z-.074,.125,.061,0xffedd5,plate,q,rect(1449,852,462,216));
 b.add(pin,x-.044,1.718,z-.078,.0034,.0034,.0022,bronze,null,null,wood);
 b.add(pin,x-.044,1.718,z-.08,.0019,.0019,.0014,ox,null,null,wool)
}

export function onBoard(b,plate,sitters,notices){
 for(const [x,,z,,i]of sitters){
  if(i===7)casework(b,plate,x+.305,z-.142);
  if(i===2)morning(b,plate,x,z,readerSleeve,notices)
 }
}

// A notch of white cuff separates printed wool and the near knuckle.
function readerSleeve(b,x,z,s,r,q){
 const arm=[
  [x+.184*s,1.612,z+.089,.047,.052,.567,.12],
  [x+.206*s,1.558,z+.09,.065,.079,.867,.302],
  [x+.226*s,1.466,z+.117,.073,.081,1.09,.46],
  [x+.233*s,1.398,z+.147,.075,.077,.969,.81],
  [x+.241*s,1.353,z+.17,.081,.079,.807,1.16],
  [x+.242*s,1.354,z+.19,.079,.076,1,1.37],
  [x+.241*s,1.356,z+.216,.073,.069,.66,1.46],
  [x+.226*s,1.359,z+.237,.076,.079,1.092,1.62],
  [x+.219*s,1.364,z+.274,.069,.066,1.18,1.68],
  [q+.021*s,1.377,r-.104,.058,.062,.88,1.637],
  [q+.017*s,1.382,r-.079,.053,.059,1.001,1.634],
  [q+.017*s,1.383,r-.074,.043,.046,.45,1.647]
 ];
 const sleeve=grid(14,arm.length-1,(u,v,j,i)=>{
  const [a,y,c,w,d,t,k]=arm[i],ph=2*PI*u,h=Math.cos(ph),o=Math.sin(ph),f=Math.cos(8*ph+v*4);
  return [a+o*w,y+Math.sin(k)*d*h,c+Math.cos(k)*d*h,t*(1+.087*f)]
 });
 b.add(sleeve,0,0,0,1,1,1,0xad7549,null,null,wool);
 const cuff=grid(22,6,(u,v,j,i)=>{
  const a=u*PI*2;
  const [t,f,h]=[[-86,43,.6],[-78,46,.87],[-72,45,.77],[-67,44,1],[-59,44,1.12],
   [-58,42,.89],[-59,34,.47]][i];
  return [q+.013*s+f*.00098*Math.cos(a),1.382+f*.00108*Math.sin(a),
   r+t*.001+.003*Math.sin(a+.67),h]
 });
 b.add(cuff,0,0,0,1,1,1,0xf7eaca,null,null,wool);
 b.add(new T.SphereGeometry(1,17,10),q+.008*s,1.382,r-.05,.039,.043,.043,0x804732,null,null,wool)
}

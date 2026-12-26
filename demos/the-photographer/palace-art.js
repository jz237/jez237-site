import {paint,basic} from './batch.js';
import {random,line} from './grain.js';

const w=1280,h=1024;
const rect=(x,y,a,d)=>[x/w,1-(y+d)/h,a/w,d/h];
const titles=['SUNDAY IN JUNE','ON MARKET STREET'];
const ink='#2d2320', red='#92291c';
export function marqueeArt(){
 const lamps=Array.from({length:7},(_,i)=>[(i-3)*1.78,1.31,i%2?.36:.248]);
 const map=paint(w,h,g=>{
  const r=random(61846);
  for(let i=0;i<3;i++){
   g.save();g.translate(0,i*208);
   milkGlass(g,i===2?103:68);
   if(i===2){
    letters(g,r,titles[0],88,1030,65,ink,17);
    letters(g,r,titles[1],184,1154,65,ink,17)
   }else{
    letters(g,r,i?'ADDED FEATURE':'NOW PLAYING',56,i?574:476,36,red,11);
    letters(g,r,titles[i],176,i?1118:1014,93,ink,15)
   }
   g.restore()
  }
  roundels(g);
  ceiling(g,lamps);
  for(let i=0;i<12500;i++){
   g.fillStyle=r()<.32?'#5e331621':'#fffbd620';
   g.fillRect(w*r(),h*r(),.6+r()*2.7,.6+r()**4*3)
  }
 });
 return {
  lit:basic(map),lamps,
  glass:rect(16,632,144,144),seal:rect(184,632,144,144),
  bill:i=>rect(8,i*208+8,1264,192),
  soffit:(x,z)=>[(640+88*x)/w,1-(790+88*z)/h]
 }
}

// Individual cast letters on rails, with a slight hand-set registration error.
function letters(g,r,title,y,width,cap,color,gap){
 g.font='128px Block, sans-serif';g.textAlign='center';
 const widths=[...title].map(c=>g.measureText(c).width);
 const sx=(width-gap*(title.length-1))/widths.reduce((a,b)=>a+b);
 const sy=cap/(g.measureText('H').actualBoundingBoxAscent||90);
 let x=640-width*.5;
 widths.forEach((advance,j)=>{
  const a=sx*advance;
  g.save();g.translate(x+a*.5,y+r()*1.5-.75);g.rotate((r()-.5)*.014);
  g.scale(sx,sy);g.fillStyle='#5f351955';g.fillText(title[j],2,3.4);
  g.strokeStyle=g.fillStyle=color;g.lineWidth=1.7;
  g.strokeText(title[j],0,0);g.fillText(title[j],0,0);
  g.restore();x+=a+gap
 })
}

function milkGlass(g,split){
 const light=g.createLinearGradient(0,0,0,208);
 for(const [k,c] of [[0,'#aa6735'],[.12,'#ebc48b'],[.45,'#ffeab6'],[.84,'#f6d89a'],[1,'#aa6630']])
  light.addColorStop(k,c);
 g.fillStyle=light;g.fillRect(0,0,w,208);
 for(let x=128;x<w;x+=256){
  const pool=g.createRadialGradient(x,102,8,x,102,141);
  pool.addColorStop(0,'#fffbe6ac');pool.addColorStop(1,'#fff3c500');
  g.fillStyle=pool;g.fillRect(x-142,0,284,208);
  line(g,'#8d512330',x-127,0,x-127,208,3);
  line(g,'#ffffe577',x-124,0,x-124,208,2)
 }
 for(const y of [14,split,193]){
  line(g,'#56351c33',0,y+3,w,y+3,5);
  line(g,'#78492279',0,y,w,y,2);
  line(g,'#fffde7ee',0,y-2,w,y-2,2)
 }
 if(split===68)for(const s of [-1,1]){
  g.save();g.translate(640+338*s,38);g.scale(s,1);
  for(let j=-1;j<=1;j++)line(g,red,19,j*6,139-37*Math.abs(j),j*6,3);
  g.rotate(Math.PI/4);g.fillStyle=red;g.fillRect(-8,-8,16,16);
  g.restore()
 }
}

function roundels(g){
 const glass=g.createRadialGradient(88,704,0,88,704,72);
 for(const [k,c] of [[0,'#fffef4'],[.45,'#fffacd'],[.69,'#ffd079'],[.73,'#ffecaf'],
  [.76,'#9e5825'],[.81,'#643615'],[.88,'#efbd66'],[.96,'#64371d'],[1,'#51261b']])
  glass.addColorStop(k,c);
 g.fillStyle=glass;g.fillRect(8,624,160,160);
 g.save();g.translate(256,704);g.fillStyle='#70211c';g.fillRect(-80,-80,160,160);
 for(let i=0;i<32;i++){
  line(g,'#dc9844',0,51,0,66,3);
  g.rotate(Math.PI/16)
 }
 for(const r of [48,68]){
  g.strokeStyle='#ffdb89';g.lineWidth=3;
  g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()
 }
 g.strokeStyle='#ffe3a0';g.lineWidth=10;g.beginPath();
 g.moveTo(-17,34);g.lineTo(-17,-30);
 g.arc(6,-12,18,-Math.PI/2,Math.PI/2);g.lineTo(-17,6);g.stroke();
 for(const x of [-4,4])line(g,'#ffce73',x,15,x,31-x,3);
 g.restore()
}

// Planar UVs in facade units keep the pools centered even on the tapered ends.
function ceiling(g,lamps){
 g.save();g.translate(640,790);g.scale(88,88);
 g.beginPath();g.rect(-7.3,-.06,14.6,2.72);g.clip();
 const shade=g.createLinearGradient(0,0,0,2.55);
 shade.addColorStop(0,'#573524');shade.addColorStop(.48,'#be8c5f');shade.addColorStop(1,'#6a3626');
 g.fillStyle=shade;g.fillRect(-7.3,-.06,14.6,2.72);
 for(const z of [.29,.48,2.14,2.33])line(g,'#4f241d',-7,z,7,z,.031);
 for(const [x,z,d] of lamps){
  g.save();g.translate(x,z);
  const pool=g.createRadialGradient(0,0,d*.46,0,0,.96);
  pool.addColorStop(0,'#ffedb5f2');pool.addColorStop(.4,'#ffd58065');pool.addColorStop(1,'#ffb76300');
  g.fillStyle=pool;g.fillRect(-1,-1,2,2);
  for(const [r,c] of [[.767,'#703924'],[.724,'#ffdf9199']]){
   g.beginPath();g.strokeStyle=c;g.lineWidth=.022;
   if(Math.abs(x)<5){
    g.moveTo(-r+.21,-r);
    for(let j=0;j<4;j++){
     g.lineTo(r-.21,-r);g.lineTo(r,-r+.21);g.rotate(Math.PI/2)
    }
    g.closePath()
   }
   g.moveTo(r*d*1.42,0);g.arc(0,0,r*d*1.42,0,Math.PI*2);g.stroke()
  }
  g.restore()
 }
 g.restore()
}

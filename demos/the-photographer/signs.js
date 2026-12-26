import * as T from 'three';
import {stays} from './braces.js';
import {paint,mat} from './batch.js';
import {random,line} from './grain.js';
const ink='#262c26',cream='#fff0c0';
const types=[
 ['CAMERAS','#075051'],['CLEANERS','#932b25'],['JEWELS','#133635'],['POST','#1c405c'],
 ['TICKETS','#8b2822'],['PALACE','#a83525'],['HOTEL','#272a31'],['LUNCH','#134258'],
 ['MARKET','#86462e'],['BAKERY','#324237'],['BOOKS','#762922'],['FLOWERS','#30534c'],
 ['DRUGS','#7d1915'],['CAFE','#18564f']
];
export function lettering(){
 const r=random(67);
 const atlas=paint(2048,2048,g=>{
  types.forEach(([name,bg],i)=>{
   const x=i%8*256,y=Math.floor(i/8)*1024;
   g.save();g.translate(x,y);
   g.fillStyle=bg;g.fillRect(0,0,256,1024);
   const s=g.createLinearGradient(0,0,256,970);
   s.addColorStop(0,'#fff7b347');s.addColorStop(.34,'#ffffed04');s.addColorStop(.9,'#2e1b0b5c');s.addColorStop(1,'#100a0544');
   g.fillStyle=s;g.fillRect(0,0,256,1024);
   for(const a of [12,22,33]){
    g.strokeStyle=a===33?'#e3c1858c':cream;g.lineWidth=a===12?7:2;
    g.strokeRect(a,a,256-2*a,1024-2*a);
   }
   const size=Math.min(192,1040/name.length);
   g.textAlign='center';g.textBaseline='middle';g.font=size+'px Block, sans-serif';
   [...name].forEach((ch,j)=>{
    const cy=58+(j+.5)*910/name.length-size*.034;
    g.fillStyle='#160e0a96';g.fillText(ch,132,cy+7,174);
    g.fillStyle=cream;g.fillText(ch,127,cy,174);
   });
   for(let j=0;j<3200;j++){
    const d=r()**7*5+.8;g.fillStyle=r()<.43?'#28190954':'#fefdd638';g.fillRect(r()*256,r()*1024,d,d*.8);
   }
   for(const u of [21,235])for(let v=27;v<1015;v+=51){
    g.fillStyle='#19120f';g.beginPath();g.arc(u,v,5,0,7);g.fill();
    g.fillStyle='#ffdb9f';g.beginPath();g.arc(u-1,v-2,3.4,0,7);g.fill()
   }
   g.restore()
  })
 });
 return mat(atlas,{emissiveMap:atlas,emissive:0x302318})
}
// Enamel blades project at right angles to the facade and read from both ways.
export function blade(b,m,i,x,y,s=1){
 const w=s*1.1,h=s*4.36,z=w*.65+.34;
 b.box(x,y,z,.275,h+.08,w+.09,0x32261c);
 b.box(x,y,z,.21,h+.20,w+.017,types[i][1]);
 b.box(x,y,z+w/2+.052,.065,h+.03,.02,0xeac47a);
 for(const dy of [-1,1]){
  b.box(x,y+h*.42*dy,(z+.2)*.5,.072,.096,z+.28,0x31241d);
  b.box(x,y+h*.42*dy,.16,.32,.32,.31,0x48362b);
  b.rod([x,y+h*.38*dy,z],[x,y+dy*h*.7,.067],.027,0x261b15);
  b.plane(x+dy*.139,y,z,w,h,0xffffff,m,[0,dy*Math.PI*.5,0],[i%8/8+.001,1-(Math.floor(i/8)+1)*.5+.002,.123,.496]);
 }
}
export function awning(b,cloth,x,y,width,tint,depth=1.8,striped=true){
 cloth.fit(b.basis,x,y,width,tint,depth,striped);
 stays(b,x,y,width,depth,cloth.metal)
}
export function escape(b,x,y,w,levels,step,direction=1){
 const steel=0x282525;
 for(let i=0;i<levels;i++){
  const ground=y+step*i;
  for(let j=0;j<10;j++)b.box(x,ground,.035+j*.106,w,.045,.055,steel);
  for(const z of [.23,.97])b.box(x,ground-.062,z,w,.11,.06,steel);
  for(let k=0;k<=w/.18;k++)b.box(x-w/2+k*.18,ground+.46,1.05,.022,.98,.024,steel);
  for(const dy of [.13,.82,.97])b.box(x,ground+dy,1.045,w,.038,.04,steel);
  for(const side of [-1,1]){
   const s=x+side*w*.5;
   b.box(s,ground+.97,.55,.048,.041,1.06,steel);b.box(s,ground+.5,1.04,.045,1,.045,steel);
   b.rod([s,ground-.91,.06],[s,ground-.06,1.04],.033,steel);
  }
  if(i>0){
   const dx=direction*2.94,left=x-.5*dx;
   for(const u of [1.09,1.603]){
    b.rod([left,ground-.038,u],[left+dx,ground-step-.038,u],.042,0x463931,null,6)
   }
   for(let n=0;n<15;n++){
    const u=n/15;
    b.box(left+u*dx,ground-step*u,1.34,.218,.05,.55,steel);
    if(n%2===0)b.box(left+u*dx,ground-step*u+.4,1.62,.03,.85,.035,steel);
   }
   for(const v of [-.035,.84])b.rod([left,ground+v,1.62],[left+dx,ground-step+v,1.62],.035,steel)
  }
 }
}

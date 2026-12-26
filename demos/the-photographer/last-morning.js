// The slate at the end of the lunch counter, seen from Rose's side.
import {label,basic} from './batch.js';
import {random} from './grain.js';
function board(g,w,h){
 const r=random(46);
 const sky=g.createLinearGradient(0,0,w*.81,h);
 sky.addColorStop(0,'#345451');sky.addColorStop(.45,'#253c35');sky.addColorStop(1,'#192923');
 g.fillStyle=sky;g.fillRect(0,0,w,h);
 // Eraser marks and the ghost of yesterday's prices.
 g.textAlign='center';g.lineCap='round';
 g.fillStyle='#e3f4e809';g.font='93px Hand';
 g.fillText('Ice cream',264,211);g.fillText('Lunch',582,301);
 for(let i=0;i<244;i++){
  const x=r()*w,y=r()*h;g.strokeStyle=r()<.5?'#deedde05':'#1a151307';
  g.lineWidth=2+r()*22;
  g.beginPath();g.moveTo(x,y);
  g.quadraticCurveTo(x+76*r(),y-47*r(),x+55+r()*112,y+31*r());g.stroke()
 }
 const white='#f7f1dc',peach='#f2b77d';
 function chalk(s,x,y,sz,max,c,rot=0,face='Hand'){
  g.save();g.translate(x,y);g.rotate(rot);
  g.fillStyle=c;g.font=sz+'px '+face;
  g.globalAlpha=.76;g.fillText(s,0,0,max);
  g.globalAlpha=.56;g.fillText(s,1,-1,max);
  g.restore()
 }
 function stroke(x,y,x1,y1,c,thick=2){
  g.strokeStyle=c;g.lineWidth=thick;
  g.beginPath();g.moveTo(x,y);
  g.quadraticCurveTo(x*.57+x1*.43,y+1.23*r(),x1,y1);g.stroke()
 }
 chalk('TUESDAY   •   JUNE 18',448,74,44,428,peach,0,'Block');
 for(const x of [64,647])for(const y of [51,57])stroke(x,y,x+182,y+.47,peach);
 chalk('Coffee',225,182,78,254,white,-.029);
 chalk('Cherry pie',276,271,77,354,white,.014);
 for(const j of [0,1]){
  const y=175+88*j;
  for(let x=j?480:373;x<621;x+=21)stroke(x,y+r()*3,x+5,y,white,3.5);
  chalk(j?'10¢':'5¢',704,y+10,83,145,white,j?.028:-.023)
 }
 stroke(91,315,821,314,peach,3.1);
 chalk('Our last morning.',448,383,61,603,peach,.018);
 chalk('Thank you, Market Street.',448,463,67,796,white,-.008);
 const pixel=g.getImageData(0,0,w,h);
 for(let i=0;i<pixel.data.length;i+=4){
  const v=(r()-.5)*15,k=1-r()**9*.453;
  for(let j=0;j<3;j++)pixel.data[i+j]=k*pixel.data[i+j]+v
 }
 g.putImageData(pixel,0,0)
}
export function slate(b,k){
 const x=-2.277,y=.67,z=-.862;
 b.box(x,y,z,.058,.897,1.674,0x462517);
 b.box(x+.031,y,z,.011,.85,1.541,0xc28347,k.glass);
 b.plane(x+.038,y,z,1.506,.838,0xffeadb,basic(label('diner',896,496,board)),[0,Math.PI/2,0]);
 for(const s of [-1,1]){
  b.box(x+.049,y+.435*s,z,.044,.028,1.627,0x5e2912);
  b.box(x+.049,y,z+.798*s,.044,.845,.043,0x642e16)
 }
 b.box(x+.057,y-.44,z,.116,.016,1.53,0x76462a);
 b.rod([x+.079,y-.423,z+.46],[x+.086,y-.423,z+.54],.008,0xf9ddad);
 b.rod([x+.088,y-.424,z+.33],[x+.079,y-.424,z+.372],.008,0xfff8ec);
 b.box(x+.077,y-.411,z-.428,.054,.042,.124,0x2b1811)
}

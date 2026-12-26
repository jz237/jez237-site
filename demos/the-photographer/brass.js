import {surface,random} from './grain.js';

const tau=2*Math.PI;
function disc(g,r){
 g.beginPath();g.arc(0,0,r,0,tau);g.closePath()
}
// The static cell, milled collar and reflection share a single cached plate.
export function collar(pixels){
 const g=surface(pixels),rnd=random(413);
 g.translate(pixels/2,pixels/2);g.scale(pixels/200,pixels/200);
 const brass=g.createLinearGradient(-89,-59,85,67);
 ['#26160b','#ad7036','#ffe7a9','#74502b','#302215','#af7332','#fff0b5','#936335','#271809',
  '#4d2f16','#d69c5c','#f7da90','#857247','#503316','#edba6e','#52351b','#160e09'].forEach((c,i)=>brass.addColorStop(i/16,c));
 function coat(r,c){disc(g,r);g.fillStyle=c;g.fill()}
 function line(r,w,c){disc(g,r);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
 coat(99,'#231710');coat(98,brass);
 const n=160;
 g.save();
 for(let i=0;i<n;i++){
  g.rotate(tau/n);
  g.fillStyle='#130d0abb';g.fillRect(-.88,-97.9,.97,3+rnd()*.65);
  g.fillStyle='#fff3ca85';g.fillRect(.13,-97.8,.46,2.9)
 }
 g.restore();
 line(94.3,1.2,'#180e0a');line(93.4,.6,'#fff5ce');line(92.3,.75,'#13130c');
 const face=g.createLinearGradient(-41,-85,28,94);
 ['#4f4940','#151311','#383631','#090605','#201c14'].forEach((c,i)=>face.addColorStop(i/4,c));
 coat(92,face);line(91,.35,'#d4b48c94');
 g.save();g.fillStyle='#f9e7bc';g.textAlign='center';g.font='bold 5.5px Georgia,serif';
 function stamp(s){
  g.save();g.rotate(-.035*(s.length-1));
  for(const ch of s){g.fillText(ch,0,-85.3);g.rotate(.07)}
  g.restore()
 }
 stamp('M A R K E T   O P T I C A L');
 g.rotate(Math.PI);stamp('•   N º  1 7   •');
 for(const side of [-1,1])for(let i=-11;i<=11;i++){
  g.save();g.rotate(side*Math.PI/2+i*.047);g.fillRect(-.3,-89,.6,i%5?1.8:3.9);g.restore()
 }
 g.restore();
 line(83.7,1.66,brass);line(82.3,1.62,'#100e09');
 g.globalCompositeOperation='destination-out';
 coat(81.6,'black');g.globalCompositeOperation='source-over';
 const edge=g.createRadialGradient(-4,-5,51,0,0,82);
 edge.addColorStop(0,'#b0f8d400');edge.addColorStop(.61,'#72bbad06');
 edge.addColorStop(.89,'#12271843');edge.addColorStop(.97,'#13231f8a');edge.addColorStop(1,'#070904d9');
 coat(82,edge);
 g.save();disc(g,81.5);g.clip();g.rotate(-.4);
 g.fillStyle='#fff8d111';
 g.beginPath();g.ellipse(0,-67,64,15,0,0,tau);g.fill();
 for(let i=0;i<3;i++){
  g.fillStyle='#fff9ec23';g.fillRect(-15+10*i,-79,8,13)
 }
 g.lineCap='round';
 for(const [r,a,b,w,c] of [[78,3.5,4.56,1.1,'#fff4cb69'],[80,4.3,4.51,1.1,'white'],[79,.51,1.2,1.4,'#aef9f342']]){
  g.beginPath();g.arc(0,0,r,a,b);g.lineWidth=w;g.strokeStyle=c;g.stroke()
 }
 g.restore();
 return g.canvas
}

/* The weather moves down the valley over the half hour. All of this is
   outside the picture tube. Window reflections arrive ahead of the sound. */
(() => {
'use strict';
const times=[37,218,411,584,736,864,1011,1100,1220,1348,1404,1470,1614,1733];
const glass=document.getElementById('rain'), c=glass.getContext('2d');
const sky=document.getElementById('storm');
const W=glass.width,H=glass.height;
const fract=x=>x-Math.floor(x),u=i=>fract(Math.sin(i*152.12+9.14)*27493.175);
const bolts=times.map((t,i)=>({t:t-(1.37+u(i)*2.73),strength:.13+.12*u(i+73)}));
const areas=[0,18,43,66,89,113,137,163,187,211,237,262,289,316,343,371,397,424,453,482,511,542];
const drops=Array.from({length:105},(_,i)=>({
 x:4+u(i+300)*361, at:u(i+592), len:7+37*u(i+232), speed:.045+.092*u(i+33),
 a:.12+.39*u(i+82), trail:7+47*u(i+15), arc:u(i+145)*6.28
}));
let last=-10;
function draw(t,still,close){
 if(still||close){
   if(!glass.hidden){glass.hidden=true;sky.style.opacity=0}
   return
 }
 glass.hidden=false;
 if(Math.abs(t-last)<.051)return;
 last=t;
 let flash=0;
 for(let key of bolts){
   const age=t-key.t;
   if(age>=0&&age<2.2)flash=key.strength*(1-Math.exp(-age*15))*Math.exp(-age*2.86)
 }
 sky.style.opacity=flash;
 c.clearRect(0,0,W,H);c.save();
 c.beginPath();
 for(let i=0;i<areas.length-1;i++){
    const y=areas[i];
    c.rect(0,y+2,W,Math.max(7,areas[i+1]-y-7));
 }
 c.clip();
 c.beginPath();
 c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,340);c.lineTo(307,396);c.lineTo(265,429);c.lineTo(119,372);c.lineTo(143,434);c.lineTo(0,453);c.closePath();c.clip();
 const strength=.79-.16*Math.cos(t*.082)+.28*Math.sin(t*.189);
 c.strokeStyle='#99d7ff';c.lineWidth=1.2;
 for(let i=0;i<drops.length;i++){
    const p=drops[i],pos=fract(p.at+t*p.speed);
    const y=pos*605-35+.7*p.len*Math.sin(18*pos+p.arc),x=p.x+1.12*Math.cos(pos*32+p.arc);
    c.globalAlpha=p.a*strength*.25;
    c.beginPath();c.moveTo(x-.68,y-p.trail);c.quadraticCurveTo(x+1,y-.51*p.trail,x,y);c.stroke();
    c.fillStyle='#aeedff';c.globalAlpha=p.a*strength*.65;c.fillRect(x,y-2,1.27,2.7);
    c.fillStyle='#02121d';c.globalAlpha=p.a*.6;c.fillRect(x+1.56,y-1.4,1.58,2.8)
 }
 const passage=fract((t+4.28)/76);
 if(passage<.066){
    const x=512-passage*10320,y=318;
    const g=c.createRadialGradient(x,y,1,x,y,83);
    g.addColorStop(0,'#fff2dc');g.addColorStop(.16,'#ffbf8e85');g.addColorStop(1,'#6bc6ff00');
    c.globalAlpha=.42*Math.sin(passage/.066*Math.PI);c.fillStyle=g;c.fillRect(0,208,W,203)
 }
 c.restore()
}
window.Rain237={draw,times}
})();

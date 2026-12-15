/* Art Sutter’s spare jack. The cable company built a second way through. */
(() => {
'use strict';
const W=960,H=720;
const rand=i=>{let r=Math.sin(i*173.1+7.12)*17931.181;return r-Math.floor(r)};
let chassis;
function makeDeck(){
 const canvas=document.createElement('canvas');
 canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d');
 const b=(x,y,w,h,ink)=>{c.fillStyle=ink;c.fillRect(x,y,w,h)};
 const lamp=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()};
 const linear=(x1,y1,x2,y2,...stops)=>{
   const g=c.createLinearGradient(x1,y1,x2,y2);stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));return g
 };
 b(0,0,W,H,linear(35,0,240,730,'#396466','#25393b','#101a1e'));
 for(let j=0;j<7000;j++)b(rand(j)*W,rand(j+23)*H,1+rand(j+3)*2,1.7,j%2?'#ffffff11':'#00000023');
 b(87,141,786,397,'#6d7770');
 b(85,138,786,397,'#091314');
 b(101,146,753,304,linear(100,150,100,184,'#050605','#292625','#141411'));
 for(let x of [52,908])for(let y of [46,664]){
    lamp(x+2,y+4,15,'#04110f');lamp(x,y,13,linear(x-8,y-7,x+6,y+11,'#a8ada0','#313b3d'));
    c.save();c.translate(x,y);c.rotate(3*rand(x+y));b(-10,-2,20,4,'#111919');c.restore()
 }
 c.font='bold 35px Consolas,monospace';c.fillStyle='#f0e3b8';
 c.fillText('BELLWETHER TEL. CO.',133,107);
 c.font='bold 25px Consolas,monospace';c.fillStyle='#e7dcb3';c.fillText('JACK 19',666,104);
 lamp(812,94,21,'#111517');lamp(812,94,17,'#7d391e');
 for(let i=0;i<12;i++)b(705+i*10,553,5,71,'#060f10');
 c.translate(104,578);c.rotate(-.038);
 c.shadowBlur=5;c.shadowColor='#080905b0';c.shadowOffsetY=4;
 b(0,0,554,58,linear(40,5,550,51,'#d1c597','#f0e3b1','#deb579'));
 c.shadowColor='transparent';c.fillStyle='#1f3037';c.font='bold italic 30px "Segoe Print","Georgia",serif';
 c.fillText('Back to 33   —   FINE at zero',30,39,505);
 return canvas
}
window.testJack237=function(c,s){
 const calls=s.calls,t=s.t;
 const elapsed=(t-(calls.at(-1)?.t??0)+1800)%1800;
 const pop=Math.min(1,elapsed*1.7);
 const stroke='#272a22';
 function b(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function print(what,x,y,size=32,color=stroke){
   c.font='bold '+size+'px "Courier New",monospace';c.fillStyle=color;
   c.globalAlpha=.85+rand(y)*.11;c.fillText(what,x,y);c.globalAlpha=1;
 }
 c.save();c.textAlign='left';c.textBaseline='alphabetic';c.imageSmoothingEnabled=true;
 c.drawImage(chassis??=makeDeck(),0,0);
 if(t%.98<.68||pop<1){
    c.save();c.shadowBlur=35;c.shadowColor='#ff512b';c.fillStyle='#ffb353';
    c.beginPath();c.arc(812,94,14,0,2*Math.PI);c.fill();c.restore()
 }
 c.save();
 c.beginPath();c.rect(110,151,745,371);c.clip();
 c.translate(0,Math.round((1-pop)*38));
 const ink=c.createLinearGradient(0,147,0,530);
 ink.addColorStop(0,'#aeaa8e');ink.addColorStop(.13,'#f1e8bb');ink.addColorStop(.9,'#e8dbb5');ink.addColorStop(1,'#9b8b75');
 b(130,100,700,478,ink);
 for(let j=0;j<23;j++)for(let x of [145,815]){
   c.beginPath();c.arc(x,102+j*22,6,0,Math.PI*2);c.fillStyle='#242722';c.fill()
 }
 for(let x of [161,799])for(let j=0;j<38;j++)b(x,115+j*13,1,6,'#7f6c54');
 for(let j=0;j<750;j++)b(rand(j)*682+139,137+rand(j+877)*397,rand(j+247)*22+.6,.72,j%3?'#6f572c0e':'#ffffff43');
 print('INCOMING     FROM      TO',204,208,32,'#783328');
 print('----------------------------------',184,229,29);
 calls.forEach(({t:sec,ch,n},i)=>{
   const y=263+i*41;
   const channel=(Programs237[ch]?.calls||String(ch)).slice(0,7);
   const ticket=Rack237.ts(sec)+'     '+channel.padEnd(8)+'  OUTSIDE';
   const line=i===calls.length-1?ticket.slice(0,Math.max(0,Math.floor((elapsed-.26)*46))):ticket;
   print(line,204,y,32,i===calls.length-1?'#7d2a1a':stroke)
 });
 c.restore();
 b(118,506,724,12,'#2b2b25');
 b(118,506,724,3,'#9c9074');
 const grad=c.createRadialGradient(463,317,155,497,315,580);
 grad.addColorStop(0,'#51382100');grad.addColorStop(1,'#020f147d');b(0,0,W,H,grad);
 c.restore()
}
})();

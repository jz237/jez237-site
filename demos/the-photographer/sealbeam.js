import {STEEL} from './traffic-coachwork.js';

// Continuous returns on a stamped headlamp bucket and the fine edge
// of its plated bezel. The mouth has to clear the wing on the sedan.
function turn(b,x,y,z,rows,c,g,n=48,h=1){
 const point=(r,t)=>[Math.cos(t)*r,Math.sin(t)*r*h];
 const rings=rows.map(([d,r,a=1])=>Array.from({length:n},(_,i)=>{
  const [u,v]=point(r,i*2*Math.PI/n);
  return [x+u,y+v,z+d,a]
 }));
 const take=(n,step)=>Array.from({length:Math.ceil(n/step)},(_,i)=>i*step);
 const cross=s=>[...new Set([...take(rows.length,s),rows.length-1])];
 b.surface(rings,c,g,true,3,[take(n,n/8),cross(2),take(n,n/16),cross(1)])
}

// Tangential cylinders in the glass are in the print tile. Use the
// tile's circular area, not a card with square corners over a metal bowl.
function flute(b,stamp,x,y,z,r,ratio,hue,arch,style,n){
 const profile=[[0,1,.624],[.118,.985,.814],[.31,.922,1],[.61,.742,1],
  [.867,.47,1],[1,.175,1],[1.023,.0001,1]];
 const origin=b.uv.length;
 turn(b,x,y,z,profile.map(([d,w,k])=>[d*arch,r*w,k]),hue,style,n,ratio);
 const [u,v,U,V]=stamp;
 for(const [i,[,a]] of profile.entries()){
  for(let j=0;j<n;j++){
   const k=origin+2*(i*n+j),t=j*2*Math.PI/n;
   b.uv[k]=u+(U-u)*(.5+.478*a*Math.cos(t));
   b.uv[k+1]=v+(V-v)*(.5+.478*a*Math.sin(t))
  }
 }
}
export function lamp(b,art,trim,s){
 const x=.693*s,y=.782,z=2.287;
 turn(b,x,y,z,[[-.518,.017,.71],[-.405,.091],[-.292,.135],
  [-.214,.155],[-.151,.162],[-.104,.162],[-.07,.16],[-.051,.157],
  [-.039,.152],[-.031,.147]],trim,.167);
 turn(b,x,y,z,[[-.045,.153,.62],[-.041,.158],[-.032,.159],[-.017,.157],
  [-.004,.154],[.008,.149],[.016,.141],[.019,.132],[.019,.125],
  [.016,.122,.81],[.009,.119]],STEEL,.91);
 turn(b,x,y,z,[[.009,.123,.43],[.014,.121],[.015,.117]],0x292723,.153);
 flute(b,art.lamp,x,y,z+.014,.119,1,0xfefefd,.0316,10,48);
 // Parking light screwed to the nose just below the silver housing.
 const a=.758*s;
 turn(b,a,.594,2.294,[[-.116,.011],[-.073,.052],[-.027,.067],
  [.013,.064],[.025,.06],[.027,.052]],STEEL,.826,32,.426);
 flute(b,art.lamp,a,.594,2.318,.053,.443,0xffab45,.019,11,32)
}

export function yellow(b,art,x){
 turn(b,x,.502,2.454,[[-.064,.011],[-.045,.058],[-.014,.084],
  [.002,.086],[.014,.085],[.028,.08],[.036,.073],[.037,.063]],STEEL,.86,32);
 flute(b,art.lamp,x,.502,2.488,.064,1,0xffa83a,.021,11,32)
}

// A ruby stop lens crimped into a nickel cup. Keep the rubber seal
// separate so the glass doesn't appear to float at a glancing angle.
export function stopLamp(b,art,x,y,z){
 turn(b,x,y,z,[[.224,.018,.42],[.157,.051,.63],[.105,.067,.88],[.062,.073],
   [.047,.072],[.024,.069],[.012,.066],[.004,.066],[.001,.062],
   [-.004,.058],[-.007,.056],[-.007,.051]],STEEL,.876,32,1.34);
 turn(b,x,y,z,[[-.004,.054,.38],[-.01,.051],[-.01,.046]],0x282222,.0601,32,1.35);
 flute(b,art.lamp,x,y,z-.007,.049,1.36,0xff321f,-.032,12,32);
 // Bright bead across the raised outer edge of the jewel.
 turn(b,x,y,z,[[-.009,.049,.58],[-.013,.048],[-.015,.046],
    [-.015,.045],[-.013,.044,.63]],0xb91c17,.268,32,1.36);
 for(const sign of [-1,1]){
  const a=y+sign*.078;
  b.rod([x,a,z+.008],[x,a,z-.007],.0047,STEEL,.71,7,.0041,true);
  b.rod([x-.003,a-.0004,z-.0071],[x+.003,a+.0004,z-.0071],.00071,0x241e17,.035,4)
 }
}

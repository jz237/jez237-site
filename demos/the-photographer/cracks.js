import {smooth} from './grain.js';
import {notch} from './loss.js';
// A long gouge in the emulsion. The same contours drive geometry and footing.
export const faults=[
 [ .42,  1,0,1.24],[-17, -1,0,1.24],[-34.2,1,1,1.05],
 [-51.6,-1,2,.95],[-66.9,1,3,.86],[-86.25,0,5,1.32],[1.82,-1,0,1]
];
export const downStreet=[6,0,1,2,3,4,5];
const sin=Math.sin;
// At City Hall the print itself ends. No quantity of dye can bring
// unexposed paper back. Both rails use this same cross section.
export function terminus(x){
 const knot=.195*sin(3.91*x+.8)+.111*sin(7.24*x)+.07*sin(10.69*x)+.034*sin(22.7*x)+.022*sin(54.2*x);
 return -84.12-2.07*smooth(-1.16,.99,x)-.335*sin(x*1.23)+knot
}
export function scar(i,x){
 if(i===5)return {z:terminus(x)-1.4,w:1.4,k:5};
 if(i===6)return notch(x);
 if(i===0&&x<0)return {z:.42-.938*smooth(.01,1.349,-x),w:0,k:0};
 const [at,sign,k,width]=faults[i],s=sign?x*sign:Math.abs(x);
 const a=smooth(1.03,4.25,s),p=x*2.63+i*40;
 const tooth=.072*sin(p*1.2)+.033*sin(p*3.71)+.018*sin(p*8.3)+.016*sin(p*16.72);
 const z=at+(sign?((s-5.8)*(i%2?.49:-.41)+.38*sin(s*.92+i))*a:.53*sin(x*.86)+.027*x*x)+tooth;
 const spread=sign?a*(.48+.055*s+tooth+.12*sin(p*.48)):1.7+.4*sin(p*.3);
 return {z,w:width*Math.max(0,spread),k}
}
export function breach(x,z,heals,margin=.12){
 for(let i=0;i<faults.length;i++){
  if(Math.abs(z-faults[i][0])>7.6)continue;
  // The last lip is a one-sided boundary enforced by the route planner.
  if(i===5)continue;
  const f=scar(i,x),w=f.w*(1-heals[f.k]);
  if(w>.06&&Math.abs(z-f.z)<w+margin)return true
 }
 return false
}
// View through the same 3:2 gate used to expose Walter's print. Coordinates
// are in paper pixels, with the deckle margin outside the 1980 × 1320 frame.
const fy=660/Math.tan(60.25*Math.PI/360),s=Math.sin(.042),c=Math.cos(.042);
export function exposed(x,y,z){
 const dy=y-1.615,dz=z-4,r=-(s*dy+c*dz);
 return [1056+fy*x/r,730-fy*(c*dy-s*dz)/r]
}
export const split=1.24;
export const entry=exposed(split,0,scar(0,split).z);
// A wet print loses silver at the two lips of a score. At desk scale
// the wound is a hairline; inside it the walls fall away.
export function nick(g,r){
 function run(i,a,d,step,strength){
  let last,j=0;
  for(let x=a;step>0?x<d:x>d;x+=step){
   const t=(x-a)/(d-a),{z,w}=scar(i,x);
   const h=Math.abs(x)>6.5?.15:0;
   let [u,v]=exposed(x,h,z);
   const rise=Math.pow(t,.6),m=strength*rise;
   v+=(r()-.5)*(m*.26+.49);
   if(last){
    const stroke=(dy0,dy1,width,tone)=>{
     g.strokeStyle=tone;g.lineWidth=width;
     g.beginPath();g.moveTo(last[0],last[1]+dy0);g.lineTo(u,v+dy1);g.stroke()
    };
    stroke(.33*m,.38*m,m*1.69+.58,'#3b180b4d');
    stroke(-.13*m,-.04*m,m*(.66+r()*.65)+.34,'#faedc5bd');
    stroke(-.43*m,-.49*m,.75+m*.17,'#fff6dc');
    if(j%4===1)stroke(m*.81,-.09*m,.36+r()*1.5,'#ffefcadb');
    if(t>.13&&r()<.16){
     const b=r()*r()*3;
     g.strokeStyle='#fff5db96';g.lineWidth=.49+r()*1.3;
     g.beginPath();g.moveTo(u,v);g.lineTo(u-m*b,v+(r()-.5)*m*1.9);g.stroke()
    }
   }
   last=[u,v];j++
  }
 }
 g.save();g.lineCap='round';
 run(0,split,2.81,.0065,10.8);
 run(1,-1.34,-11.16,-.032,2.24);
 run(2,1.26,10.84,.05,1.82);
 g.restore()
}

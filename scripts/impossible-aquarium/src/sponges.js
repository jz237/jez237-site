// A fluted, hollow tube. The lip turns into the dark interior so the
// opening has parallax even when the lens moves directly underneath it.
import {TAU,v,up,col,smooth} from './base.js';
export function spongeTube(B,a,b,c,radius,dye,seed,K=24){
 const tints=[col(0xffb86d),col(0xffdeb1),col(0xffb97e)];
 const edge=tints[Math.abs(Math.floor(seed*43))%3];
 const tangent=v(),x=v(),z=v(),origin=v(),p=v(),n=v(),radial=v();
 const palette=dye.clone();
 const turns=seed*38.71,spacing=3+Math.floor(seed*7);
 const sections=[
   [0,.836,0],[.089,.921,.0],[.18,1.083,.0],[.289,1.132,.0],[.37,1.063,0],
   [.51,1.039,.0],[.631,.978,.0],[.739,.947,.0],[.842,1.,.0],[.924,1.021,.0],
   [.97,1.037,.32],[.99,1.016,.623],[1.,.977,1.18],[.999,.926,1.797],[.987,.856,2.646],
   [.973,.817,2.961],[.918,.787,3.09],[.851,.771,3.14],[.769,.711,3.14],[.579,.673,3.14],[.46,.012,3.14]
 ];
 const centre=(h,out)=>out.copy(a).multiplyScalar((1-h)**2).addScaledVector(b,2*h*(1-h)).addScaledVector(c,h*h);
 const length=a.distanceTo(c);
 for(let j=0;j<sections.length;j++){
   const ring=B.count;
   const [h,amp,bend]=sections[j];
   centre(h,origin);centre(h+.0001,tangent);tangent.sub(origin).normalize();
   if(j===0)x.crossVectors(tangent,Math.abs(tangent.y)>.77?v(1,0,0):up).normalize();
   else x.addScaledVector(tangent,-tangent.dot(x)).normalize();
   z.crossVectors(tangent,x);
   for(let k=0;k<K;k++){
     const angle=k*TAU/K;
     const swale=Math.cos(3*angle+turns-h*1.36);
     const flute=Math.sin(spacing*angle+turns+2.3*h);
     const waviness=Math.cos(angle*2+turns)+.62*flute+.34*Math.sin(angle*9+h*12.71);
     const crimp=1.+.049*flute+.12*swale+.061*Math.cos(2*angle+4.5*h+seed)+.029*Math.sin(8.*angle-17*h+turns);
     const r=amp*radius*crimp;
     radial.copy(x).multiplyScalar(Math.cos(angle)).addScaledVector(z,Math.sin(angle));
     const lift=waviness*.127*radius*smooth(.37,.97,h);
     p.copy(origin).addScaledVector(radial,r).addScaledVector(tangent,lift);
     n.copy(radial).multiplyScalar(Math.cos(bend)).addScaledVector(tangent,Math.sin(bend)-.11*Math.cos(h*18.+turns));
     n.addScaledVector(x,.073*Math.sin(angle*4.-h*2.)).addScaledVector(z,.101*flute).normalize();
     const lip=j>=15?.036:j>=11?.327+.108*swale:.061+.049*waviness;
     const factor=(j<14?.823+.144*flute+.084*swale:1.13*Math.exp(-(1.-h)*Math.min(25.,3.07*length/radius)))*(.729+.271*h);
     palette.copy(dye).lerp(edge,lip).multiplyScalar(factor);
     B.vertex(p,n,palette,10,h,0,seed);
   }
   if(j)B.join(ring-K,K);
 }
}

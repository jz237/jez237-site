// The cleaner has a rigid shield, six overlapping abdominal plates
// and a spread of paired uropods around the central telson.
import {v,col,TAU,PI,smooth,mix} from './base.js';
const red=col(0xda3720),rust=col(0xf07922),straw=col(0xfbcb83),cream=col(0xfff4db);

export function carapace(B){
 const p=v(),n=v(),u=v(),d=v(),axis=v(),edge=v();
 const shell=[
   [-.431,-.128,.034,.028],[-.38,-.108,.044,.037],[-.325,-.076,.051,.043],
   [-.281,-.046,.064,.055],[-.213,-.003,.083,.072],[-.148,.021,.093,.083],
   [-.078,.029,.098,.089],[.007,.035,.103,.093],[.122,.036,.098,.092],
   [.193,.041,.091,.086],[.264,.046,.08,.077],[.327,.041,.063,.062],
   [.367,.039,.034,.036],[.379,.033,.003,.004]
 ];
 function section(x,o){
    let i=0;while(i<shell.length-2&&x>shell[i+1][0])i++;
    const a=shell[Math.max(0,i-1)],b=shell[i],c=shell[i+1],d=shell[Math.min(shell.length-1,i+2)];
    const t=(x-b[0])/(c[0]-b[0]);
    const value=j=>b[j]+.5*t*(c[j]-a[j]+t*(2*a[j]-5*b[j]+4*c[j]-d[j]+t*(3*(b[j]-c[j])+d[j]-a[j])));
    return o.set(value(1),value(2),value(3));
 }
 const spans=[-.428,-.348,-.296,-.243,-.181,-.112,-.041,.378],K=48;
 function patch(i,t,a,o){
    const back=i<6;
    const sy=Math.cos(a),sz=Math.sin(a),side=Math.max(0,1.-sy*sy);
    const x=mix(spans[i],spans[i+1],t);
    const curve=(back?.011+.027*side*(1.-.548*sy):.031*side)*(1.-t);
    const left=i===0?.0:curve+.014*(1.-t);
    const taper=i===6?1.-smooth(.735,.954,t):1.;
    const dx=i===0?.0:left*taper;
    const ref=section(x-dx*.45,u);
    let width=ref.z,height=ref.y;
    const cover=smooth(.0,.196,t)*(1.-smooth(.58,.996,t));
    const fold=back?.94+.091*cover-.221*smooth(.78,1,t):1.;
    const lip=.0028*Math.exp(-((t-.055)**2)/.018);
    const skirt=side*smooth(.36,-.62,sy);
    const keel=smooth(.873,1.,sy)*(back?.0037:.0049);
    const z=sz*(width*fold+lip)*(.97+.071*sy+.048*skirt);
    const y=ref.x+sy*(height*fold+lip)+keel-.016*skirt;
    return o.set(x-dx,y,z);
 }
 // The two surfaces meet under the trailing edge of the next plate.
 for(let i=0;i<7;i++){
   const rows=i===6?37:13;
   for(let j=0;j<=rows;j++){
     const start=B.count,t=j/rows;
     for(let k=0;k<K;k++){
       const a=k*TAU/K;
       patch(i,t,a,p);
       axis.subVectors(patch(i,t+.001,a,d),patch(i,t-.001,a,edge));
       const up=patch(i,t,a+.002,d);patch(i,t,a-.002,edge);
       n.crossVectors(up.sub(edge),axis).normalize();
       B.vertex(p,n,red,0,t,0,i+Math.cos(a)*.324);
     }
     if(j)B.join(start-K,K);
   }
 }
 // Swimmerets taper into two delicate lobes along each side.
 for(let i=0;i<5;i++){
   const x=-.061-i*.056,h=section(x,u).x;
   for(const sign of [-1,1])for(const end of [0,1]){
     const path=[v(x,h-.042,sign*.023),v(x-.018,h-.081,sign*.034),
       v(x-.053,h-.104,sign*(.046+.011*end)),v(x-.096,h-.109-.016*end,sign*(.057+.018*end))];
     B.tube(path,[.0063,.0081,.0072,.00074],rust,straw,2,0,7,.117*i*sign);
   }
 }
 // Flattened pairs of blades, with radiating veins and a fine fringe.
 for(let i=-2;i<=2;i++){
    const side=Math.sign(i),k=Math.abs(i);
    const turns=k===2?.795:k===1?.402:0;
    const s=Math.sin(turns)*side,c=Math.cos(turns),L=k===2?.151:k===1?.168:.153;
    const point=(t,f,o)=>{
      const width=(k===0?.024:.038)*(.25+.75*Math.sin((t**1.58)*PI)**.41);
      const wave=f*width;
      const x=-.399-t*L*c+wave*s;
      const z=s*t*L+wave*c;
      const y=-.124-.049*t-.018*t*t+.0041*f*f-.0034*k-.0031*Math.cos(f*2.3);
      return o.set(x,y,z);
    };
    const W=15;
    for(let j=0;j<=22;j++){
       const t=j/22,start=B.count;
       for(let k0=0;k0<W;k0++){
         const f=2*k0/(W-1)-1;
         point(t,f,p);
         n.set(-.41-.193*t,1.,-.23*f).normalize();
         B.vertex(p,n,red,9,t,0,i+.47*f);
       }
       if(j)B.join(start-W,W,true);
    }
    for(let k=0;k<14;k++){
       const f=-.97+k*.148;
       const seq=[point(.92,f,v()),point(.98,f,v())];
       seq.push(seq[1].clone().add(v(-.013*c,-.005,.013*s+.0061*f)));
       B.tube(seq,[.00079,.00061,.00014],straw,cream,2,0,4,f);
    }
 }
 // Serrated rostrum and a pair of leaf-like scaphocerites.
 B.tube([v(.138,.123,0),v(.253,.132,0),v(.324,.118,0),v(.434,.149,0)],[.017,.018,.011,.001],cream,rust,7,0,13);
 for(let j=0;j<7;j++){
   const t=j/6,x=.246+t*.148,h=.124+.019*t+.008*Math.cos(5.56*t);
   B.tube([v(x,h,0),v(x+.012,h+.009,0),v(x+.023,h+.017,0)],[.0068,.0047,.0003],rust,cream,7,0,6);
 }
 for(const side of [-1,1]){
   B.tube([v(.283,.039,.035*side),v(.334,.058,.055*side),v(.414,.071,.064*side),v(.476,.103,.081*side)],
      [.021,.019,.013,.001],rust,straw,7,0,12);
 }
}

// Cat Corner: use local shape changes, not a different global scale. The
// photos are not orthographic scans: constrain the bony landmarks and fit
// the silhouettes only where they agree across views. Distances in metres.
import * as T from './three.module.min.js';
import {step} from './shapes.js';

// Luca reaching upright / hoard; Cosmo sprawl / throne; Taco on the
// carpet / loaf. Shoulder breadth, waist, flank, pouch depth, shoulder
// peak, distal leg, toe splay, toe length and brush (base, end).
export const outline={
  luca: {chest:1.063,waist:.918,hip:1.021,belly:-.0048,rise:.006,leg:.942,toe:1.028,pad:1.027,brush:[.0197,.78]},
  cosmo:{chest:.973,waist:.986,hip:1.039,belly:.0035,rise:.002,leg:.914,toe:.927,pad:.976,brush:[.0195,.706]},
  taco: {chest:1.053,waist:1.114,hip:1.136,belly:.0111,rise:-.001,leg:1.074,toe:1.062,pad:1.00,brush:[.0227,.912]}
};
export function fitBody(id,form,seated){
  const o=outline[id],{index,sky}=form,p=new Float32Array(form.p);
  for(let k=0;k<p.length;k+=3){
    const x=p[k],y=p[k+1],z=p[k+2],w=Math.abs(x),s=Math.sign(x);
    const h=seated?.83919*y+.54383*z:y,d=seated?-.54383*y+.83919*z:z;
    // Do not move the webbing, joints, tail root, or sole plane. Carry a
    // smooth field across seams and recompute normals before growing hair.
    const side=step(.011,.048,w);
    const collar=1-step(.136,.197,d)*step(.187,.241,h);
    const body=step(.076,.151,h)*collar;
    const rear=step(.051,.147,-d),front=step(.015,.131,d);
    let wide=1+(o.waist-1)*(1-rear-front)+(o.chest-1)*front+(o.hip-1)*rear;
    const haunch=1-step(.184,.23,-d)*(1-side);
    const height=step(.255,.328,h)*front*o.rise;
    const low=step(.062,.121,h)*step(.207,.132,h);
    const pouch=o.belly*low*step(.118,.014,Math.abs(d+.031))*(1-.28*side);
    const offset=body*haunch*(height-pouch);
    p[k]+=x*(wide-1)*body*haunch*(.73+.27*side);
    p[k+1]+=offset*(seated?.83919:1);
    p[k+2]+=offset*(seated?.54383:0);
    if(!seated){
      const ankle=step(.024,.068,h)*step(.171,.093,h);
      const pad=step(.056,.027,h);
      const limb=step(.052,.118,Math.abs(z))*step(.014,.04,w);
      const centre=z>0?.139:-.139;
      p[k]+=(x-.060*s)*limb*(pad*(o.toe-1)+ankle*(o.leg-1));
      p[k+2]+=(z-centre-.018)*limb*pad*(o.pad-1);
      // Luca's long forearm narrows gradually, not at a hard wrist.
      if(id==='luca'&&z>.03)p[k+2]-=.0021*limb*ankle*step(.149,.184,z);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(p,3));
  geo.setIndex(new T.BufferAttribute(index,1));geo.computeVertexNormals();
  return {p,n:geo.attributes.normal.array,index,sky};
}

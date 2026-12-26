import * as T from 'three';
import {Batch} from './batch.js';
import {timepiece} from './timepiece.js';
import {calibre} from './calibre.js';
import {loupe} from './watch-glass.js';
const {PI}=Math;
function framed(b,x,y,z,w,view,h){
 const {gold,grain}=h,H=.8*w,low=y-H*.5-.043;
 b.box(x,y,z,w+.083,H+.083,.069,0x563523,grain);
 b.box(x,y,z+.036,w+.069,H+.069,.01,0xc69a62,gold);
 b.box(x,y,z+.041,w+.059,H+.059,.009,0xede2c9);
 b.plane(x,y,z+.046,w,H,0xf3e7d9,view);
 b.box(x,low+.009,z,w+.12,.018,.119,0x40291b,grain);
 b.box(x,low+.012,z+.06,w+.11,.003,.002,0xe3b26a,gold);
 for(const s of [-1,1]){
  const a=x+s*w*.338;
  b.rod([a,low+.007,z-.159],[a,y+.078,z-.031],.008,0xa7774f,gold);
  b.box(a,low+.0045,z-.155,.04,.009,.047,0x7e4a2e,grain);
  b.rod([a,low+.006,z-.144],[a,low+.01,z-.036],.004,0x844524,gold)
 }
}
export function workshop(b,x,lo,w,h,view,optics){
 const {grain,gold,parts,shadow}=optics,deck=lo+.143;
 b.box(x,lo+.064,-.346,w-.12,.14,1.016,0x563324,grain);
 b.box(x,deck-.018,-.329,w-.12,.033,1.01,0x6f412b,grain);
 b.box(x,deck-.04,.171,w-.099,.013,.024,0xc28d4b,gold);
 b.box(x,deck-.018,.173,w-.11,.026,.026,0x6b3c24,grain);
 shadow(b,x,deck+.002,.012,.46,.292);
 loupe(b,x,deck,.149,optics);
 const a=x-1.207,v=.638;
 framed(b,a,deck+v*.4+.043,-.481,v,view,optics);
 shadow(b,a,deck+.001,-.467,v*1.51,.42);
 const fine=new Batch(b.flat);fine.basis=b.basis.clone();
 const clock=timepiece(fine,x-1.32,deck,-.053,optics);
 calibre(fine,x+1.283,deck,-.067,optics);
 const center=new T.Vector3(x,deck,0).applyMatrix4(b.basis);
 b.box(x-.419,deck+.006,-.122,.305,.011,.224,0x392616,grain);
 b.plane(x-.419,deck+.012,-.122,.304,.221,0xf2ead9,parts,[-PI*.5,0,0],[.631,.269,.363,.224]);
 return root=>{
  const group=fine.flush(root,false);
  group.name='Market • 17 jewels';group.add(clock.pivot);
  return (eye,age,field)=>{
   const range=(group.visible?9.9:8.85)/Math.tan(field*Math.PI/360);
   group.visible=eye.distanceToSquared(center)<range*range;
   if(group.visible)clock.tick(age)
  }
 }
}

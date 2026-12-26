import * as T from 'three';
import {Batch,basic} from './batch.js';

// Local height zero is the underside of the package. The top label reads
// from the server's side of the counter. Both lengths of string wrap under.
export function prints(tags,map){
 const root=new T.Group(),board=new Batch(basic(null)),paper=basic(map);
 const H=.074,W=.354,D=.227,X=.5*D,Z=W*.5;
 const cover=0xaf7844,cord=0xe8ce98,binding=0x163948,gold=0xf1ca89,occlusion=0x664226;
 const P=Math.PI/2;
 function crop(k){
  const [x,y,w,h]=tags[k];
  return [(x+.5)/2048,1-(y+h-.5)/2048,(w-1)/2048,(h-1)/2048]
 }
 board.box(0,.012,0,D-.004,.024,W-.004,0x86582b);
 board.box(0,.025,0,D,.006,W,occlusion);
 board.box(0,(H+.027)/2,0,D,H-.027,W,cover);
 board.plane(0,H+.00035,0,W,D,0xffffff,paper,[-P,P,0,'YXZ'],crop('top'));
 for(const s of [-1,1]){
  board.plane(s*(X+.00021),.037,0,W,H-.0008,0xffffff,paper,[0,P*s,0],crop('side'));
  board.plane(0,.037,s*(Z+.0003),D,H-.0005,0xffffff,paper,[0,s===1?0:Math.PI,0],crop('end'));
  board.box(s*(X-.0009),.027,0,.003,.0036,W,occlusion);
  board.box(s*X,.01,0,.002,.003,W,binding);
  board.box(0,.029,s*Z,D,.003,.002,binding);
  board.box(0,.006,s*Z,D,.0017,.001,gold);
  board.box(s*(X-.0016),.0736,0,.0015,.0014,W,0xd29c58);
  board.box(0,.0735,s*(Z-.0012),D,.0016,.001,binding);
 }
 const x=.05*D,z=-.137*W;
 for(const y of [-.0014,H+.002]){
  board.rod([-X-.001,y,z],[X+.001,y,z],.00198,cord);
  board.rod([x,y,-Z-.002],[x,y,Z+.002],.00194,cord);
 }
 for(const s of [-1,1]){
  board.rod([s*(X+.001),-.001,z],[s*(X+.001),H+.002,z],.00193,cord);
  board.rod([x,-.001,s*(Z+.001)],[x,H+.002,s*(Z+.001)],.00193,cord)
 }
 board.flush(root,false);
 const stitch=new Batch(basic(null));
 function tie(points,n,thickness=.00186){
  const path=new T.CatmullRomCurve3(points.map(([i,j,k])=>new T.Vector3(x+i*.001,H+j*.001,z+k*.001)));
  stitch.add(new T.TubeGeometry(path,n,thickness,6,false),0,0,0,1,1,1,0xe5c593);
  for(let i=0;i<n;i+=2){
   const a=path.getPoint(i/n),b=path.getPoint((i+.21)/n);
   stitch.rod(a.toArray(),b.toArray(),thickness+.00011,0x9b4034,null,6)
  }
 }
 tie([[0,4,0],[-1,8,12],[-5,11,24],[-1,10,39],[4,7,31],[2,7,14],[1,7,1]],32);
 tie([[-2,4,2],[5,8,-8],[7,9,-21],[3,8,-32],[0,6,-29],[-2,7,-21],[-3,6,0]],34);
 tie([[2,8,0],[-18,5,4],[-44,2,9],[-61,3,6]],12);
 tie([[0,6,-2],[23,3,-6],[47,3,-9],[68,3,-4]],17);
 tie([[-6,3,1],[-6,8,0],[0,12,-1],[5,10,-2],[6,3,-4]],13,.0035);
 for(const [u,v] of [[0,1],[1,0]]){
  const ext=u?X:Z;
  for(let d=-ext+.002;d<ext-.003;d+=.0074){
   const a=u?d:x,b=v?d:z;
   stitch.rod([a,H+.002,b],[a+u*.0018,H+.002,b+v*.0018],.002035,0xa44239,null,6)
  }
 }
 const knot=stitch.flush(root,false);
 return {root,knot}
}

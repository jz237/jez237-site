// Between the sleeve head and the brass controller of No. 17.
import {wool,grid,PI} from './tram-shapes.js';
const navy=0x182032,pipe=0xd8ad67,linen=0xedd8b6;
const {cos,sin}=Math;
const arm=[
 // X, height, fore-aft, across, depth, curl, indirect light.
 [191,1861,5137,16,18,-.18,.82],[201,1834,5137,48,59,-.17,.965],
 [209,1792,5137,69,86,-.17,.99],[221,1728,5141,77,91,-.18,1],
 [236,1641,5172,75,91,-.44,.96],[244,1593,5201,69,79,-.62,.98],
 [244,1563,5223,78,83,-.91,.91],[247,1558,5236,73,77,-1.02,.71],
 [245,1552,5253,81,77,-1.24,1.02],[241,1555,5274,79,81,-1.46,.84],
 [237,1566,5299,81,78,-1.82,.77],[224,1585,5326,79,74,-2.13,1],
 [208,1600,5352,68,66,-2.19,.983],[196,1616,5382,61,63,-2.18,.976],
 [185,1637,5413,58,55,-2.14,.98],[174,1659,5445,54,53,-2.06,.987],
 [170,1664,5454,52,51,-2.03,.97],[169,1665,5456,50,50,-2.02,.58],
 [168,1667,5458,44,46,-2.012,.47]
];
function tube(b,d,s,rows,tone,n=14){
 const g=grid(n,rows.length-1,(t,v,j,k)=>{
  const [x,y,z,w,r,a,c]=rows[k],phi=t*2*PI,f=cos(phi),q=sin(phi);
  const fold=1+.015*(cos(phi*7-v*5)+.42*sin(phi*13+v*21));
  return [d*(421+s*(x+w*q*fold)),y-r*f*sin(a)*fold,
   d*(z+r*f*cos(a)*fold),c*(.93+f*.055+q*.049)]
 });
 b.add(g,0,0,0,.001,.001,.001,tone,null,null,wool)
}
function tailor(b,d,s){
 tube(b,d,s,arm,navy,18);
 // Two rings of braid, with a sliver of shirt sleeve at the turn.
 for(const f of [0,.023]){
  const x=189-f*362,y=1631+f*617,z=5402+f*795,r=63.3-f*143;
  const edge=(t,q,c)=>[x-t*.35,y+t*.61,z+t*.81,r+q,r-2+q,-2.14,c];
  tube(b,d,s,[edge(0,-1,.35),edge(1,1,.85),edge(6,1,1.2),edge(7,-1,.46)],pipe,18)
 }
 tube(b,d,s,[
  [171,1664,5452,46,47,-2,.52],[166,1671,5467,44,43,-1.99,.64],
  [164,1674,5471,44,44,-1.97,.82],[162,1675,5472,37,37,-1.97,.62]
 ],0xf4e8d7);
 const rows=[
  [166,1671,5466,34,34,-1.99,.42],[163,1676,5475,36,34,-1.97,.78],
  [162,1678,5478,33,31,-1.93,.62],[161,1679,5481,35,32,-1.92,.866],
  [158,1684,5494,33,29,-1.91,.77],
  [150,1695,5515,35,26,-1.78,.93],[144,1706,5533,41,24,-1.72,1.1],
  [137,1715,5550,42,18,-1.6,1.16],[136,1714,5564,41,15,-1.53,1.07],
  [135,1712,5573,35,12,-1.51,1],[135,1709,5581,20,5,-1.47,.826]
 ];
 tube(b,d,s,rows,linen,20);points(b,d,s,rows)
}

function glove(b,d,s){
 // Four fingers fold over an oval grip, the thumb lies around its side.
 for(let j=0;j<4;j++){
  const gap=j-1.5,x=136+19.34*gap,k=Math.abs(gap),tip=+j*1.13;
  const radius=10.76-.81*k;
  tube(b,d,s,[
   [x,1715,5553,radius*1.05,15,-1.631,.7],[x,1718,5569,radius,13,-1.49,1.12],
   [x,1717,5581-3*k,radius,11.6,-1.23,1.15],[x+1,1710,5593-4*k,radius,11,-.8,1.01],
   [x+1,1702,5599-4*k,radius,10.19,-.55,.982],[x,1688,5601-4*k,radius*.89,9.7,-.23,.84],
   [x,1678+tip,5601-4*k,radius*.92,10.1,-.09,.946],[x,1672+tip,5599-4*k,radius*.87,9,.4,.763],
   [x,1666+tip,5592-3*k,radius*.83,8,.68,.617],[x,1664+tip,5584-3*k,6.18,6,1.32,.52],
   [x,1665+tip,5579-3*k,.2,.2,1.42,.37]
  ],linen,9)
 }
 tube(b,d,s,[
  [125,1694,5514,12,19,-1.55,.48],[115,1695,5524,16,18,-1.48,.84],
  [108,1693,5536,16,15,-1.38,.917],[102,1687,5548,14,14,-1.29,.919],
  [100,1682,5564,12,13,-1.12,.883],[101,1681,5571,11,11,-1.09,.721],
  [103,1679,5579,2,2,-.96,.6]
 ],linen,10)
}
export function motormen(b,levers){
 for(const d of [-1,1]){
  for(const s of [-1,1]){
   levers.add(d,s,()=>{tailor(b,d,s);glove(b,d,s)})
  }
 }
}

// Three raised points on a driver's glove. Work on the sleeve rings,
// not the tangent plane: the outer two curve down around the metacarpals.
function points(b,d,s,rows){
 for(let j=-1;j<2;j++){
  const stitch=grid(6,15,(u,v,k,i)=>{
   const l=3.49+(8.01-3.49)*v;
   const f=Math.floor(l),a=l-f;
   const [x,y,z,w,r,t]=rows[f].map((val,h)=>val*(1-a)+a*rows[f+1][h]);
   const q=j*(.165+.364*v)+(u-.5)*.123;
   const rise=Math.sqrt(1-q*q)*(1+.015*cos(Math.asin(q)*7-l*5/10));
   const edge=sin(PI*u)*sin(PI*u);
   const off=rise*(r+.58+edge*(1.18+.254*cos(81*v)));
   return [d*(421+s*(x+w*q)),y-off*sin(t),d*(z+off*cos(t)),.536+.514*edge]
  });
  b.add(stitch,0,0,0,.001,.001,.001,0xe7d3b2,null,null,wool)
 }
}

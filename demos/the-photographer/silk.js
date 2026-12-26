import * as T from 'three';
import {basic} from './batch.js';
import {smooth} from './grain.js';

// Ticket 417. Front cloth, button facings, lapels and cuffs all use
// the corresponding pixels of the ticket's original display photograph.
export function silkSurface(low,cell){
 const surface=basic(low,{side:T.DoubleSide});
 surface.customProgramCacheKey=()=> 'silk';
 surface.onBeforeCompile=s=>{
  s.uniforms.cell={value:cell};
  s.vertexShader='varying vec2 satin;\n'+s.vertexShader
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 toward=normalize(cameraPosition-position);
    vec3 n=normalize(normal);
    vec3 ray=normalize(vec3(-1.,1.04,.62));
    satin=vec2(dot(n,ray),dot(reflect(-toward,n),ray));
   `);
  s.fragmentShader='uniform vec4 cell;varying vec2 satin;\n'+s.fragmentShader
   .replace('#include <map_fragment>',`
    vec3 dye=texture2D(map,cell.xy+cell.zw*vMapUv).rgb;
    float glint=pow(max(.0,satin.y),11.);
    diffuseColor.rgb*=dye*(.866+.239*satin.x+.326*glint);
   `);
 };
 return surface
}
const {cos,sin,PI}=Math;
const turn=2*PI;
import {grid} from './focal.js';
export function bolts(w=1600,h=1280){
 const p=[],uv=[],index=[],ink=[],outline=[];
 function rows(n,profile,stitch){
  const base=p.length/3;
  grid(outline,base,n,profile.length-1,Math.ceil(n*.31),Math.ceil((profile.length-1)*.5));
  for(const [i,row] of profile.entries()){
   for(let j=0;j<=n;j++){
    const t=(j/n-.5)*turn,[x,y,z,u,v,shade=1]=stitch(row,t,i);
    p.push(x,y,z);ink.push(shade);uv.push(u/w,1-v/h);
    if(j&&i){
     const end=base+i*(n+1)+j,a=end-n-2;
     index.push(a,end-1,a+1,a+1,end-1,end)
    }
   }
  }
 }
 function use(b,x,y,z,dye,rotate=null){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('dye',new T.Float32BufferAttribute(ink,1));
  geo.userData.pencil=outline;geo.setIndex(index);geo.computeVertexNormals();
  b.add(geo,x,y,z,1,1,1,0xffffff,dye,rotate)
 }
 return {rows,use}
}

// y on the original plate, left and right limits in the same line,
// depth from the post and a slight forward cant at the bust.
const seam=[
 [132,789,794,2],[138,758,826,37],[156,752,826,39],
 [174,748,827,42],[190,731,830,43],[201,713,843,48],
 [213,682,853,62],[230,649,907,79,6],[247,638,922,91,10],
 [261,640,923,102,12],[276,641,924,108,14],[290,644,924,111,15],
 [312,645,923,116,16],[321,646,922,115,16],[334,648,921,114,15],
 [358,654,919,110,14],[373,655,916,105,11],[399,661,910,99,6],
 [421,671,902,91],[451,679,889,82],[467,685,883,78],
 [477,691,878,77],[487,695,873,78],[491,694,871,84],
 [510,694,872,86],[514,693,873,80],
 [529,679,883,90],[543,671,892,96],[571,657,906,107],
 [591,650,910,114],[630,637,931,121],[679,623,942,132],
 [727,615,948,141],[800,604,960,153],[865,587,972,159],
 [941,574,985,178],[1026,555,998,190],[1124,534,1016,202],
 [1180,522,1024,222],[1211,519,1023,225],[1221,518,1022,226],[1227,518,1022,226],
 [1227,522,1018,222],[1211,526,1014,219]
];
const mm=.00151,hem=1242;
function cloth(rows){
 rows(80,seam,([v,l,r,d,lean=0],t,i)=>{
  const c=cos(t),s=sin(t),flared=smooth(512,720,v);
  const fall=smooth(998,1227,v);
  const tuck=sin(14*t+.542+v*.00123)+.49*cos(23*t+.285+v*.0024);
  const gather=sin(22*t-.671+v*.0031);
  const ripple=(5+9*flared)*tuck+2.9*gather;
  const shape=(1-smooth(420,484,v))*smooth(213,320,v)*.034+.041*flared;
  const shift=shape*(tuck+.436*gather);
  const u=(r+l)/2+(r-l)*s*.487;
  const y=v-fall*(28*s*s+10*s+6*cos(8*t+.466)+2.3*abs(c));
  const x=(u-781-10*(1-smooth(142,152,v)))*(1+shift);
  const z=lean+c*d*(1+shift)+.54*ripple*smooth(488,563,v);
  const edge=i>seam.length-3?.27:i===seam.length-4?.81:1;
  const shadow=.938+.159*Math.max(-.46,Math.min(1,shift*17.1));
  return [x*mm,(hem-y)*mm,z*mm,u,Math.min(y,1185+39*c*c),edge*shadow]
 });
}
const abs=Math.abs;
function sleeves(rows){
 for(const side of [-1,1]){
  const profile=side<0?
   [[235,646,3],[251,638,17],[280,634,31],[315,628,38],[345,623,43],[367,619,45],[382,616,46],[388,615,46],[393,615,47],[393,615,44],[390,615,43],[367,619,38],[340,623,23],[329,624,2]]:
   [[247,918,2],[266,923,14],[285,925,27],[316,930,38],[352,938,42],[376,941,47],[388,944,48],[400,945,47],[409,946,47],[409,946,44],[406,946,43],[377,941,40],[349,938,25],[333,935,2]];
  rows(32,profile,([v,u,r],t,i)=>{
   const c=cos(t),s=sin(t);
   const fall=smooth(244,350,v);
   const radius=r*(1+.071*sin(6*t+v*.013));
   const y=v-side*r*s*.247*fall-4*c;
   const vx=u+s*r*.941;
   const edge=r>38?Math.min(y,side<0?382-13*s*side:394-10*s*side):y;
   return [(u-781+radius*s)*mm,(hem-y)*mm,(radius*c*1.37-4)*mm,vx,edge,
    [1,1,1,1,1,.99,.87,.77,1.08,.57,.13,.034,.01,.004][i]]
  })
 }
}

function stand(b,x,base,z,y,{gold,grain}){
 const hard=0x342118,edge=0x9c6a3a,stem=0x553729;
 const ring=(h,t,r,c)=>b.add(new T.CylinderGeometry(r,r,t,32),x,h,z,1,1,1,c,c===edge?gold:grain);
 ring(base+.022,.047,.278,hard);
 ring(base+.051,.019,.267,edge);
 ring(base+.065,.013,.26,stem);
 ring(base+.075,.012,.245,hard);
 ring(base+.087,.013,.177,stem);
 ring(base+.103,.031,.092,edge);
 ring(base+.132,.048,.059,hard);
 ring(base+.317,.381,.017,stem);
 for(let j=0;j<3;j++)ring(base+.146+j*.025,.012,.033,edge);
 const h=y+mm*(hem-135),nut=0x67412b;
 ring(h-.012,.061,.057,0xe7d6b8);
 ring(h+.015,.022,.062,hard);
 ring(h+.028,.006,.06,edge);
 ring(h+.039,.016,.057,stem);
 ring(h+.056,.017,.037,hard);
 ring(h+.069,.018,.029,nut);
 b.add(new T.SphereGeometry(1,18,12),x,h+.093,z,.024,.035,.024,nut,grain);
 b.add(new T.SphereGeometry(1,9,7),x,h+.119,z+.002,.012,.012,.013,edge,gold)
}
function fasteners(b,x,y,z){
 const sp=new T.SphereGeometry(1,12,9);
 for(const [u,v,depth] of [[810,328,131],[810,413,101],[805,483,81]]){
  const cx=x+(u-781)*mm,cy=y+(hem-v)*mm,cz=z+depth*mm;
  b.add(sp,cx,cy,cz,.0119,.0119,.0051,0x3172b2);
  b.add(sp,cx,cy,cz+.003,.0086,.0086,.0029,0x5a9ddd);
  for(const s of [-1,1])b.add(sp,cx+s*.002,cy,cz+.0057,.0013,.0011,.0009,0x193d67)
 }
}
export function dress(b,x,lo,dye,hardware){
 const {grain,gold,shadow}=hardware;
 const t=bolts(),z=-.294,y=lo+.264;
 cloth(t.rows);sleeves(t.rows);t.use(b,x,y,z,dye);
 b.box(x,lo+.033,-.539,3.84,.088,1.163,0x433022,grain);
 b.box(x,lo+.072,-.539,3.845,.02,1.169,0x8b6335,gold);
 b.box(x,lo+.092,-.525,3.833,.02,1.146,0x673e27,grain);
 b.box(x,lo+.246,-1.071,3.84,.294,.04,0x533622,grain);
 b.box(x,lo+.387,-1.056,3.848,.025,.076,0x44271b,grain);
 b.box(x,lo+.374,-1.037,3.844,.006,.026,0xb6955a,gold);
 for(let j=0;j<6;j++){
  const a=x+(j-2.5)*.636;
  b.box(a,lo+.234,-1.049,.588,.218,.013,0x2e1d14,grain);
  b.box(a,lo+.234,-1.046,.563,.197,.014,0x523320,grain)
 }
 shadow(b,x,lo+.102,z-.012,.808,.688);
 stand(b,x,lo+.102,z,y,hardware);fasteners(b,x,y,z)
}

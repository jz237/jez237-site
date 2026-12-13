// Each ring is a vertebral station. The first three measurements anchor
// the skin coordinates in its colour study. The last is a half-breadth
// in thousandths of body length. Neck, caudal peduncle, belly, cheeks,
// dorsal and ventral webs all have distinct surface curvature.
import {clamp,mix,smooth} from './base.js';

function axis(pairs,a){
 for(let i=1;i<pairs.length;i++){
   const [x,v]=pairs[i-1],[b,w]=pairs[i];
   if(a<=b||i===pairs.length-1)return mix(v,w,(a-x)/(b-x));
 }
}
function study(width,height,middle,up,knots,oculus,sections,jaw,tissue){
 const lift=v=>(middle-v)*up;
 const forward=u=>axis(knots,u);
 const inverse=knots.map(([u,x])=>[x,u]);
 const rows=sections.map(([u,a,b,z])=>[forward(u),lift(a),lift(b),z*.001,u]);
 const [ex,ey,r]=oculus;
 const eye=[forward(ex),lift(ey),r];
 const muzzle=[forward(jaw[0]),lift(jaw[1]),lift(jaw[2]),jaw[3]];
 const bank=(x,y)=>[axis(inverse,x)/width,(middle-y/up)/height];
 const at=(u,v)=>[forward(u),lift(v)];
 function unwrap(profile){
   const lut=Array.from({length:1025},(_,i)=>profile(rows,i/1024));
   return function(p,region){
     const {x,y,z}=p;
     if(region>=5&&region<=9)return bank(x,y);
     let a=0,b=1024;
     while(b>a+1){
       const k=(a+b)>>1;
       if(lut[k][0]<x)a=k;else b=k;
     }
     const l=lut[a],h=lut[b],w=clamp((x-l[0])/(h[0]-l[0]),0,1);
     let u=mix(l[4],h[4],w);
     const top=mix(l[1],h[1],w),bottom=mix(l[2],h[2],w);
     const s=clamp((y-bottom)/(top-bottom),0,1),t=2*s-1;
     // Reserve a strip of the UV chart for the arc around the spine
     // and keel. Both flanks meet on those curves. Keep lips and socket
     // landmarks pinned while turning the rest over the compound form.
     const head=smooth(eye[0]-.13,eye[0]-.017,x);
     const cap=smooth(.707,1,Math.abs(t))*(1-head*.71);
     const cover=2.8*up;
     const inner=clamp(y,bottom+cover,top-cover);
     const arc=Math.asin(t)*.63661977;
     const v=mix(inner,mix(bottom+cover,top-cover,.5+.5*arc),cap*.296);
     const seam=smooth(eye[0]+eye[2],.49,x);
     u-=seam*Math.min(6.,Math.abs(z)*248);
     return [(u+.5)/width,(middle-v/up+.5)/height];
   };
 }
 return {eye,rows,at,bank,unwrap,muzzle,tissue,width,height,up};
}
const profiles=[];
profiles[0]=study(2172,724,366,.000588,
 [[18,-.502],[313,-.346],[855,-.124],[1675,.216],[1790,.257],[1988,.387],[2144,.497]],
 [1988,361,.0349],[
 [313,303,411,19],[369,302,416,20],[447,304,415,21],[563,294,422,24],[705,281,434,28],
 [870,265,458,34],[1039,255,477,40],[1262,242,492,49],[1430,237,488,52],[1575,245,486,52.5],
 [1704,253,482,52],[1784,260,480,51],[1865,267,479,48],[1932,277,468,45],
 [1990,287,453,42],[2048,301,434,36],[2094,316,413,28],[2120,325,391,20],
 [2136,331,376,14],[2144,340,366,10]],
 [2036,351,374,.009],{pectX:.217,pectY:.007,mid:-.004,span:.096});
profiles[1]=study(1536,1024,532,.000699,
 [[21,-.502],[264,-.339],[578,-.132],[980,.141],[1141,.27],[1502,.497]],
 [1141,500,.0278],[
 [264,455,601,13],[300,461,597,17],[345,454,603,22],[387,413,643,30],
 [432,365,713,37],[491,308,774,48],[550,214,812,58],[603,163,854,62],
 [691,139,843,66],[768,141,823,68],[854,157,806,69],[938,180,793,69],
 [995,203,784,64],[1034,222,761,58],[1067,262,740,54],[1096,308,721,49],
 [1122,371,708,44],[1152,441,689,37],[1179,479,671,31],[1209,509,654,25],
 [1244,535,639,20],[1291,555,629,17],[1358,572,625,14],[1426,581,621,12.5],
 [1466,581,621,12],[1489,580,623,12],[1502,584,619,9]],
 [1412,604,600,.0053],{pectX:.14,pectY:-.051,mid:-.024,span:.178});
profiles[2]=study(1672,941,473,.000675,
 [[43,-.501],[278,-.348],[725,-.102],[1154,.139],[1308,.217],[1450,.352],[1623,.494]],
 [1450,368,.0297],[
 [278,388,564,16],[329,410,547,20],[379,414,536,21],[432,402,549,24],
 [532,343,589,33],[657,289,646,43],[788,239,697,51],[914,209,743,60],
 [1050,188,757,67],[1187,187,752,71],[1288,208,731,75],[1353,220,708,74],
 [1411,238,679,69],[1450,270,657,63],[1496,306,637,56],[1536,342,614,49],
 [1567,395,597,40],[1598,458,574,28],[1613,494,566,24],[1623,518,560,17]],
 [1558,542,555,.0078],{pectX:.194,pectY:-.018,mid:.005,span:.211});
profiles[3]=study(2172,724,382,.000565,
 [[17,-.5],[298,-.339],[889,-.087],[1550,.154],[1724,.226],[1996,.388],[2142,.491]],
 [1996,249,.032],[
 [298,281,493,24],[369,297,478,26],[441,300,470,26],[513,298,474,28],
 [642,277,493,32],[787,267,501,37],[948,261,512,43],[1154,252,521,51],
 [1337,241,527,57],[1496,239,522,62],[1620,234,510,68],[1716,229,507,73],
 [1810,230,499,77],[1901,234,497,76],[1953,220,490,72],[1998,218,485,70],
 [2049,249,474,65],[2096,285,453,55],[2121,314,433,43],[2134,339,418,37],[2142,352,407,31]],
 [1974,377,424,.009],{pectX:.21,pectY:-.022,mid:-.003,span:.119});
profiles[7]=study(1448,1086,568,.000789,
 [[29,-.502],[222,-.349],[717,-.003],[1070,.229],[1172,.321],[1394,.495]],
 [1172,481,.0313],[
 [222,481,658,16],[268,509,633,18],[307,523,621,22],[346,518,626,24],
 [399,471,660,32],[494,397,753,43],[584,335,808,52],[709,297,838,60],
 [859,275,855,67],[952,273,841,69],[1038,281,828,65],[1087,299,803,61],
 [1135,340,771,56],[1176,404,742,51],[1210,445,728,45],[1233,492,724,36],
 [1255,552,719,29],[1299,590,714,22],[1338,617,710,19],[1373,641,708,17],
 [1386,650,705,14],[1394,658,700,10]],
 [1344,681,670,.006],{pectX:.209,pectY:-.022,mid:-.014,span:.159});
export const plan=kind=>profiles[kind];


// Low, paired lateral ridges give way to a fine median web. The solver
// for the cleaner uses the identical section at each sole.
export function muscle(kind,x,y,top,bottom,half){
 const f=clamp(2.*(y-bottom)/(top-bottom)-1.,-1,1);
 const h=Math.abs(f);
 let z=half*Math.sqrt(Math.max(0.,1.-f*f))*(1.+.115*f);
 if(kind!==0&&kind!==3){
   const blade=smooth(-.325,-.201,x)*smooth(f>0?.294:.194,f>0?.112:-.089,x);
   z*=1.-.494*blade*smooth(.627,.995,h);
 }
 z*=1.+.022*Math.sin((y-.028)*34)*smooth(.33,-.01,x);
 if(kind===3)z*=1.+.082*Math.exp(-(((x-.286)/.126)**2+((y+.037)/.053)**2));
 if(kind===0)z*=1.+.041*Math.exp(-(((x-.163)/.105)**2+((y+.032)/.033)**2));
 return z;
}
export function arcAt(k,f){
 f=clamp(f,0,1);
 const back=(1.-f);
 if(k===0)return .237+.0245*(2*f-1)**2+.007*back;
 if(k===1)return .167+.021*back**3+.012*f**5;
 if(k===2)return .215+.114*back**3.44+.0063*f**4-.002*Math.sin(f*4.7);
 if(k===3)return .22+.058*back**2.9+.013*f**3;
 return .235+.061*back**2.65+.0048*f**3-.0034*Math.sin(f*5.);
}

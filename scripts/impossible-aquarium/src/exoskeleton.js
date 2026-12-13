// Cross sections through a caridean. X is the station on the longitudinal
// axis, u and the two v values are landmarks on the pigment study. Depth
// changes independently of height. The ocular segment has its own sockets.
import * as T from 'three';
import {v,col,TAU,PI,smooth,mix,clamp,rng} from './base.js';
const red=col(0xcb2915),rust=col(0xe88813),straw=col(0xfcb952),cream=col(0xfffaee);
const shield=[
  // X       u  top lower  half breadth
  [-.462,141,444,499,16],[-.438,178,410,485,19],[-.398,239,343,460,25],
  [-.358,292,304,437,31],[-.326,340,268,426,35],[-.26,438,207,396,42],
  [-.222,496,184,389,44],[-.18,552,154,371,49],[-.12,654,132,365,54],
  [-.063,749,102,354,56],[-.019,831,91,345,59],[.02,905,88,350,62],
  [.074,1006,100,371,65],[.119,1108,85,390,65],[.186,1237,69,390,62],
  [.226,1328,68,368,60],[.273,1419,77,318,55],[.31,1485,89,274,47],
  [.333,1517,96,248,43],[.35,1543,110,225,37],[.367,1571,129,201,24],
  [.379,1591,158,181,8],[.382,1595,168,172,1]
];
function section(x,o){
 let i=0;while(i<shield.length-2&&x>shield[i+1][0])i++;
 const a=shield[Math.max(0,i-1)],b=shield[i],c=shield[i+1],d=shield[Math.min(shield.length-1,i+2)];
 const t=clamp((x-b[0])/(c[0]-b[0]),0,1);
 for(let j=1;j<5;j++){
   const m0=(c[j]-a[j])*(c[0]-b[0])/(c[0]-a[0]),m1=(d[j]-b[j])*(c[0]-b[0])/(d[0]-b[0]);
   o[j]=mix(b[j],c[j],t*t*(3-2*t))+t*(1-t)*((1-t)*m0-t*m1);
 }
 return o;
}
const spans=[-.453,-.397,-.326,-.222,-.120,-.019,.074,.382];
const shellRef=(x,glass,r)=>{
 const s=section(x,r);
 const arch=.008*Math.sin(x*8.39)-.034*smooth(-.113,-.412,x);
 const mid=(246-.5*(s[2]+s[3]))*.000565;
 return (glass?mid*.859-.44*arch:mid);
};
// Six hinges between the shield and the fan. Propagate rotations
// outward so the two plates that meet at a hinge share a pivot.
export function abdomen(glass){
 const u=[],hinges=spans.slice(1,-1).reverse().map(x=>[x,shellRef(x,glass,u)]);
 const rows=hinges.map(()=>new T.Vector4(0,0,1,0));
 function beat(e,rest,reflex){
   const time=glass?e*1.236+2.1:e;
   const pulse=11.32+.616*Math.sin(.164*time);
   let angle=0,a=1,b=0,dx=0,dy=0;
   for(let j=0;j<6;j++){
     const [x,y]=hinges[j];
     const t=time-j*.043;
     const cycle=(t+.194*Math.sin(t*.337))/11.32;
     const age=pulse*(cycle-Math.floor(cycle)-.53);
     const bow=Math.exp(-age*age*6.61)-.426*Math.exp(-((age-.657)**2)*4.779);
     const curl=.0047*Math.sin(2.28*t+j*.319)+.0091*Math.sin(1.046*t-.191*j);
     const dip=.023*reflex+.051*bow;
     angle+=(curl+dip)*(.52+j*.137)*(1.-.87*rest);
     const c=Math.cos(angle),s=Math.sin(angle);
     dx+=(a-c)*x-(b-s)*y;
     dy+=(b-s)*x+(a-c)*y;
     rows[j].set(dx,dy,c,s);
     a=c;b=s;
   }
 }
 function point(p){
   const {x,y}=p;
   let n=0;
   while(n<6&&x<hinges[n][0])n++;
   if(!n)return p;
   const r=rows[n-1];
   return p.set(r.x+x*r.z-y*r.w,r.y+x*r.w+y*r.z,p.z);
 }
 return {rows,hinges,beat,point};
}

export function carapace(B,G,glass){
 const p=v(),n=v(),u=[],d=v(),axis=v(),edge=v(),K=48,begin=B.count;
 const seed=col(0x0),R=rng(782);
 const slices=[.0,.012,.032,.057,.096,.158,.239,.337,.45,.55,.656,.733,.818,.881,.944,.98,1];
 function patch(i,t,a,o,record=false){
   const rear=i<6;
   const sy=Math.cos(a),sz=Math.sin(a),side=1.-sy*sy;
   const lead=mix(spans[i],spans[i+1],t);
   // High on the back the sutures run almost across the body. They
   // curve down and back over the articulations at the lower flank.
   const hem=smooth(.6,-.49,sy);
   const border=k=>([0,.006,.014,.016,.009,-.006,-.018,.0][k])*side*(1.-.66*sy)-((k>3&&k<7)?.011:.0)*hem;
   const fold=rear?.988+.025*smooth(.012,.31,t)*(1.-smooth(.69,1,t))-.083*smooth(.872,1,t):1;
   const dx=mix(border(i),border(i+1),t)+.0051*side*hem*Math.sin(t*PI);
   const x=lead+dx-(i===0?.0:.0071*(1.-t));
   const mid=shellRef(x,glass,u);
   const lip=.00123*Math.exp(-((t-.037)**2)/.0026);
   const top=sy>0?smooth(.27,.98,sy):0;
   const scallop=side*hem*(1.-smooth(.67,1,t))*(1.-smooth(.23,.368,x));
   const ry=.000291*(u[3]-u[2])*fold*(glass?.81:1);
   const rz=.001*u[4]*fold*(glass?.92:1);
   const z=sz*(rz*(1.-.077*hem+.074*scallop)+lip);
   const y=mid+sy*(ry+lip)+top*ry*.023-.0067*scallop-.0037*hem;
   if(record){
     section(lead,u);
     // The eye and rostrum are pieces of geometry. Pull the anterior
     // colour from the cheek so no second eye travels around the head.
     const cheek=smooth(.289,.324,x)*smooth(-.187,.261,sy);
     const tx=Math.min(1569,u[1]+dx*1340);
     const U=mix(tx,1437+(tx-1438)*.339,cheek);
     const V=mix(u[2]+4,u[3]-7,.5-.493*sy);
     seed.setRGB(i,sy,Math.abs(sz));
     B.vertex(o.set(x,y,z),n,seed,0,t,glass?rz:U/1902,glass?ry:V/827);
   }
   return o.set(x,y,z);
 }
 for(let i=0;i<7;i++){
   const rows=i===6?54:slices.length-1;
   for(let j=0;j<=rows;j++){
     const start=B.count,t=i===6?j/rows:slices[j];
     for(let k=0;k<K;k++){
       const a=k*TAU/K;
       axis.subVectors(patch(i,t+.00081,a,d),patch(i,t-.00081,a,edge));
       patch(i,t,a+.001,d);patch(i,t,a-.001,edge);
       n.crossVectors(d.sub(edge),axis).normalize();
       patch(i,t,a,p,true);
     }
     if(j)B.join(start-K,K);
   }
 }
 // Close the rear and front under the tail fan and the rostrum.
 for(const end of [0,1]){
   const row=end?B.count-1-K:begin;
   const index=B.count;
   const x=end?.382:-.453,h=shellRef(x,glass,u);
   B.vertex(v(x,h,0),v(end?1:-1,0,0),straw,7,0,0,0);
   for(let j=0;j<K;j++){
     const a=row+j,b=row+(j+1)%K;
     B.i.push(index,end?a:b,end?b:a);
   }
 }
 // Five pairs of pleopods. Their two flattened rami have a distinct
 // backward stroke and bristled margins, anchored under the pleura.
 for(let i=0;i<5;i++){
   const x=[.037,-.079,-.163,-.25,-.342][i];
   const y=shellRef(x,glass,u)-.000203*(u[3]-u[2])*(glass?.81:1);
   for(const s of [-1,1]){
     const z=s*(.037-.004*i),root=v(x,y,z);
     const h=v(x-.016,y-.022,z*1.24);
     G.tube([root,root.clone().lerp(h,.63),h],[.011,.008,.0068],rust,straw,2,0,9,i+s*.013,0,.23);
     for(const end of [-1,1]){
       const r=.922+.044*end-.059*i,seg=i+s*.013;
       const point=(t,f)=>v(h.x-.089*r*t+f*.0057,h.y-.019*r*t-.0105*Math.sin(PI*t)+.011*f*Math.sin(t*PI)**.54,
          h.z+s*t*(end*.013+.006)+s*.0027*f);
       for(let j=0;j<=14;j++){
         const t=j/14,start=G.count;
         for(let k=0;k<7;k++){
           const f=k/3-1;
           G.vertex(point(t,f),n.set(.08,-.14*f,s).normalize(),cream,2,.23+.77*t,f,seg);
         }
         if(j)G.join(start-7,7,true);
       }
       for(let j=0;j<8;j++){
         let t=.236+j*.091,rib=point(t,-.89);
         G.tube([rib,rib.clone().add(v(-.013,-.006,.003*s)),rib.clone().add(v(-.023,-.008,.003*s))],
           [.00069,.00047,.00007],straw,cream,2,0,4,seg,.23+.77*t,Math.min(1,.36+.77*t));
       }
     }
   }
 }
 // Uropod blades overlap like cards, outside edge slightly raised.
 const fanBase=shellRef(-.444,glass,u);
 for(let i=-2;i<=2;i++){
   const sign=Math.sign(i),k=Math.abs(i);
   const turns=k===2?.704:k===1?.333:0;
   const s=Math.sin(turns)*sign,c=Math.cos(turns),L=k===2?.148:k===1?.153:.13;
   const point=(t,f,o)=>{
     const width=(k===0?.018:.029)*(.19+.81*Math.sin((t**1.34)*PI)**.46);
     const x=-.432-t*L*c+f*width*s;
     const z=s*t*L+f*width*c;
     const y=fanBase-.045*t-.014*t*t+.0041*f*f-.0032*k-.0025*Math.cos(f*2.3);
     return o.set(x,y,z);
   };
   const W=17;
   for(let j=0;j<=24;j++){
     const t=j/24,start=B.count;
     for(let k0=0;k0<W;k0++){
       const f=2*k0/(W-1)-1;
       point(t,f,p);
       n.set(-.325-.193*t,1.,.054*s-.23*f).normalize();
       B.vertex(p,n,red,9,t,0,i+.47*f);
     }
     if(j)B.join(start-W,W,true);
   }
   for(let k=0;k<18;k++){
     const f=-.97+k*.112,seq=[point(.93,f,v()),point(.986,f,v())];
     seq.push(seq[1].clone().add(v(-.014*c,-.003,.013*s+.0077*f)));
     G.tube(seq,[.00067,.0005,.00009],straw,cream,13,0,4,f);
   }
 }
 if(glass){
   // The gut runs in the curl, inside the transparent plates. Setae,
   // the faint digestive gland and paired gills can be seen through it.
   const amber=col(0xa96c35),pale=col(0xc9a869);
   const tract=[],radii=[];
   for(let j=0;j<=34;j++){
     let x=.316-.768*j/34;
     const h=shellRef(x,true,u)+.000083*(u[3]-u[2]);
     tract.push(v(x,h,.002*Math.cos(x*27)));
     radii.push(.00178+.0004*Math.cos(x*57)+.003*Math.exp(-((x-.214)**2)/.007));
   }
   G.tube(tract,radii,amber,pale,12,0,8);
   for(const side of [-1,1]){
     for(let j=0;j<7;j++){
       const x=.086+j*.021;
       const fork=v(x,-.028,.029*side),tip=v(x+.034,.022,side*(.043+.007*Math.sin(j*.81)));
       G.tube([fork,tip],[.0021,.00064],pale,cream,12,0,6);
       for(let i=2;i<11;i++){
         let q=fork.clone().lerp(tip,i/12);
         G.tube([q,q.clone().add(v(-.019,.0,.0)),q.clone().add(v(-.022,.012,.002*side))],
          [.00091,.00053,.0002],pale,cream,12,0,4);
       }
     }
     for(let j=0;j<29;j++){
       const q=tract[Math.floor(R(1,12))].clone();
       q.y+=R(-.023,.007);q.z+=side*R(.002,.024);
       G.oval(q,v(R(.004,.018),R(.002,.009),R(.003,.007)),R()<.55?amber:pale,12,j*.117,7,6);
     }
   }
 }
}


// Each eye has a narrow peduncle and a short, faceted corneal dome.
// The flagella emerge from red pedicels between the eye sockets.
export function appendages(B,G,E,F,glass){
 const amber=col(0xcb7922),porcelain=col(0xfffce8),smoke=col(0x5f3316);
 const R=rng(8531),base=glass?col(0xfff6ce):red;
 const at=(x,y,z)=>v(x,y*(glass?.841:1),z);
 const spine=[at(.248,.094,0),at(.307,.095,0),at(.344,.074,0),
   at(.395,.061,0),at(.456,.05,0),at(.52,.041,0),at(.55,.038,0)];
 B.tube(spine,[.0124,.013,.014,.011,.007,.0032,.00034],base,base,7,0,13);
 for(let i=0;i<9;i++){
   const a=.8+i*.529,k=Math.floor(a),p=spine[k].clone().lerp(spine[k+1],a-k);
   p.y+=.01-.00079*i;
   B.tube([p,p.clone().add(v(.0048,.006,0)),p.clone().add(v(.011,.0093,0))],
     [.0034,.0021,.00007],base,cream,7,0,7);
   if(i>=4){
     const b=spine[k].clone().lerp(spine[k+1],a-k);
     b.y-=.0083-.00055*i;
     G.tube([b,b.clone().add(v(.008,-.004,0))],[.0028,.00007],straw,cream,7,0,6);
   }
 }
 for(const s of [-1,1]){
   const pt=(x,y,z)=>at(x,y,z*s);
   const pole=pt(.339,.066,.060);
   B.tube([pt(.305,.043,.018),pt(.32,.054,.035),pt(.329,.059,.047),pole],
     [.015,.0141,.012,.012],amber,smoke,14,0,14,s);
   const eye=pt(.342,.069,.066);
   E.oval(eye,v(.0198,.0196,.0181),smoke,5,s,29,21);
   B.tube([pt(.317,.042,.014),pt(.376,.051,.018),pt(.401,.068,.022),pt(.418,.084,.028)],
     [.015,.014,.009,.006],base,base,7,0,12);
   // The scaphocerite is a thin fluted scale with a rigid outer spine.
   const blade=(t,f)=>pt(.318+.143*t,.03+.006*Math.sin(5.2*t)+.005*f*f,
     .026+.03*t+(.005+.014*Math.sin(Math.pow(t,1.62)*PI)**.46)*f);
   for(let i=0;i<=15;i++){
     let a=G.count,t=i/15;
     for(let j=0;j<=8;j++)G.vertex(blade(t,j*.25-1),v(.041,1,(4-j)*s*.123).normalize(),straw,11,t,j*.25-1,s);
     if(i)G.join(a-9,9,true);
   }
   G.tube([blade(0,1),blade(.41,1),blade(.77,1),blade(1,1),pt(.48,.036,.059)],
     [.005,.0038,.0023,.0016,.0001],amber,cream,7,0,7);
   for(let j=0;j<18;j++){
     let t=.156+j*.047,p=blade(t,-.95);
     G.tube([p,p.clone().add(v(.013,-.001,-.004*s))],[.00059,.00011],straw,cream,13,0,3);
   }
   for(let j=0;j<3;j++){
     const path=[],radii=[];
     const base=j===0?pt(.411,.076,.026):j===1?pt(.381,.053,.041):pt(.405,.079,.025);
     for(let i=0;i<=49;i++){
        const t=i/49;
        // Length, elevation and azimuth vary together but the first
        // two segments remain anchored inside the pedicel.
        const a=(j===0?1.47:j===1?1.16:.82)*(glass?.7:1);
        const loft=j===0?.952:j===1?.138:.267;
        const out=j===0?.301:j===1?.973:.12;
        const arch=loft*t*(1.-.654*t)-.071*t*t;
        path.push(base.clone().add(v(a*t*(1.-.121*t),arch,s*(out*t+.013*Math.sin(3.6*t)))));
        radii.push(mix(glass?.0029:j===2?.0027:.0042,.00054,t**.71)+.0014*(1-smooth(.0,.12,t)));
     }
     B.tube([pt(.353,.055,.012),base,path[1]],[.008,.0082,.0044],amber,glass?cream:red,7,0,10);
     const offset=F.count;
     F.tube(path,radii,porcelain,cream,3,0,8,s*(1.+j*.34));
     for(let k=offset;k<F.count;k++)F.form[k*4+2]=radii[Math.floor((k-offset)/8)];
   }
   // Segmented maxillipeds brush the gapes below the lower rostral
   // margin. Keep the very small second and third rakes visible.
   for(let j=0;j<5;j++){
     const scale=(j===0?1.:.69-.062*j)*(glass?.83:1),lower=j===1?.064:.012*j;
     const root=pt(.294,.016,.016+j*.004);
     const middle=pt(.315+.041*scale,-.022,.019+j*.004);
     const claw=pt(.341+.117*scale,-.016-.073*scale-lower,.026+.038*scale);
     const tip=pt(.353+.131*scale,-.022-.106*scale-lower,.016+.047*scale);
     const color=j===0?cream:straw,seg=s*(.71+.147*j);
     G.tube([root,middle,claw,tip],glass?[.0057,.0041,.0032,.00043]:[.0082,.0067,.0049,.00089],color,cream,1,0,9,seg);
     for(let i=1;i<=15;i++){
       const t=i/16,h=claw.clone().lerp(tip,t);
       const brush=h.clone().add(v(R(.002,.008),R(-.008,-.002),-s*R(.002,.009)));
       G.tube([h,brush],[.00054,.000091],cream,cream,1,0,4,seg,.667+.331*t,.667+.331*t);
     }
   }
 }
}

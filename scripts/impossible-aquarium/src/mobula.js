// Registration of column sections on the two-sided pigment study. The
// edges of one wing need not have the same shape as the other. At the
// shoulders the lobe, the orbit and the spiracle cover the rolled margin.
import * as T from 'three';
import {v,key,TAU,PI,mix,clamp,smooth,meshData} from './base.js';

const half=1.43;
const section=[
 // Span in metres, leading edge, trailing edge, semithickness, camber.
 [0,.493,-.716,.157,.014],[.12,.497,-.681,.145,.014],[.213,.491,-.609,.125,.013],
 [.253,.477,-.556,.114,.011],[.286,.446,-.525,.103,.009],[.316,.394,-.503,.09,.009],
 [.353,.351,-.472,.083,.008],[.415,.299,-.42,.076,.009],[.512,.242,-.365,.062,.01],
 [.733,.177,-.299,.046,.006],[.931,.094,-.253,.033,-.001],[1.126,.004,-.233,.019,-.004],
 [1.263,-.095,-.237,.011,-.008],[1.383,-.202,-.261,.0062,-.011],[1.43,-.269,-.271,.0004,-.013]
];
const page=[
 // Distance in pixels to midline, anterior and posterior bounds of
 // the dorsal and ventral surfaces, measured inside the silhouette.
 [0,61,565,685,1191],[47,63,568,688,1196],[78,64,561,693,1190],[99,68,553,699,1179],
 [118,91,545,712,1168],[134,113,539,727,1160],[154,130,531,745,1148],
 [181,150,515,763,1130],[207,165,494,780,1112],[231,173,475,790,1096],
 [257,181,458,798,1072],[289,189,438,806,1051],[322,197,416,813,1031],
 [358,207,394,822,1013],[391,217,380,831,997],[432,231,363,845,977],
 [469,244,350,860,967],[502,258,341,878,957],[531,272,336,892,951],
 [559,288,333,907,949],[585,306,333,924,951],[605,322,337,938,953],
 [615,335,338,948,953],[620,340,341,953,954]
];
// The inward and outward ends of each gill, then the height at each
// end. Rows converge at the flanks, well before the shoulder flexes.
const slits=[
 [83,168,765,781],[73,166,797,812],[65,156,829,844],
 [54,138,861,876],[43,111,892,906]
];
const crease=[
 [-9,0,0,0],[-4.7,-.0021,.0,.08],[-2.35,-.0037,.03,.43],[-1.18,.0,.39,.77],
 [-.63,.0141,.94,.26],[.61,.0151,.98,-.24],[1.49,.0026,.531,-.611],
 [2.61,-.0014,.092,-.41],[4.98,-.0013,.0,-.1],[9,.0,.0,.0]
];
const throat=[
 // fraction of the gape, depth, tint, travel
 [-.938,.009,.211,-.97],[-.736,.032,.644,-.88],[-.629,.069,.93,-.71],
 [-.583,.129,.996,-.43],[-.241,.179,1.,-.19],[.413,.19,1.,.38],
 [.681,.141,.993,.641],[.859,.093,.969,.763],[.91,.037,.748,.88],[.946,.01,.19,.97]
];
function profile(x,side,small){
 const [nose,rear,thickness,camber]=key(x,section,.83);
 const px=620*x/half,[d0,d1,b0,b1]=key(px,page,.86);
 const y0=side<0?1.33:-.89;
 const plate=626.5+side*px;
 const jaw=1.-smooth(.153,.232,x);
 const A=[];
 function add(f,dorsal,notch=0,ink=0,edge=0,inside=null){
   const k=2*Math.sqrt(f*(1.-f))*(dorsal?1:-1);
   const center=1.-smooth(.147,.348,x);
   const breadth=.616+1.106*(1.-f);
   let z=mix(nose,rear,f);
   let y=thickness*k*breadth+camber*(.267+1.53*k*k);
   if(!dorsal)y*=1.-.331*center;
   const keel=Math.exp(-x*x*253.)*smooth(.146,-.521,z);
   y+=.0331*keel*smooth(-.49,.76,k);
   const skull=smooth(.257,.462,z)*(1.-smooth(.212,.312,x));
   if(dorsal)y+=.0164*skull*smooth(.0,.34,k);
   const nasal=jaw*(1.-smooth(.0,.054,f));
   const lip=(dorsal?.0321:-.0374)*nasal;
   const arch=1.-smooth(.01,.248,x);
   const bridge=.0238*arch-.0177+.00147*Math.cos(37.31*x+.58*side);
   const corner=.0277*(1.-arch)*jaw;
   y+=lip+notch;
   z+=nasal*(.0057+.00671*Math.cos(113.83*f));
   let shelf=(dorsal?1:-1)*nasal,mouth=0;
   if(inside){
     const [size,depth,tint,move]=inside;
     mouth=jaw*tint;shelf=jaw*move;
     y=camber*.267+size*.032*jaw;
     z=nose+.012*jaw-depth*jaw;
   }
   y+=bridge*jaw*(1.-smooth(.004,.193,f));
   z-=corner*(1.-smooth(.002,.142,f));
   if(!inside){
     const d=smooth(.056,.211,x);
     y+=nasal*(dorsal?.0047:-.0051)*arch;
     z+=lip*.239*(1.-d);
   }else{
     y+=(inside[0]>.0?.0039:-.0041)*arch*jaw;
     y+=.00371*jaw*Math.sin(x*194.+68.*z)*mouth;
     if(inside[0]<0)y-=.0041*jaw;
   }
   const span=smooth(.76,1.,x/half);
   const u=mix(d0,d1,f)+y0*.72;
   const w=mix(b0,b1,f)+y0*.42;
   const scale=1./1254.;
   A.push([side*x,y,z,k,f,x/half,0,plate*scale,u*scale,w*scale,span,mouth,shelf,ink,edge]);
 }
 // Rays along the edges of the wing are densely sampled. Below the
 // shoulder the sampling positions follow each arched gill opening.
 const up=small?27:43,bottom=small?15:24,front=small?9:15;
 for(let j=0;j<=up;j++)add(.5-.5*Math.cos(PI*j/up),true);
 const gills=[];
 for(let i=0;i<5;i++){
   const [a,b,lo,hi]=slits[i];
   const d=clamp((px-a)/(b-a),0,1);
   const row=mix(lo,hi,d)+1.17*Math.sin(TAU*d+.73*i)+.27*Math.cos(9.*d);
   const fade=smooth(a-4,a+13,px)*smooth(b+3,b-14,px);
   for(const [delta,notch,tint,travel] of crease){
     const f=(row+delta-y0*.42-b0)/(b1-b0);
     const round=(i+(delta+12)/28)/5;
     const blend=smooth(170,212,px);
     const span=mix(clamp(f,.014,.944),.097+.613*round,blend);
     gills.push([span,false,notch*fade,tint*fade,travel*fade]);
   }
 }
 const aft=gills.at(-1)[0],forward=gills[0][0];
 for(let j=1;j<bottom;j++)add(1.-(1.-aft)*(1.-Math.cos(j*PI*.5/bottom)),false);
 for(let i=gills.length-1;i>=0;i--)add(...gills[i]);
 for(let j=front-1;j>=0;j--)add(forward*(1.-Math.cos(j*PI*.5/front)),false);
 for(const row of throat)add(0,row[0]>0,0,0,0,row);
 return A;
}

export function anatomy(small){
 const points=[],faces=[],shape=[],atlas=[],pulse=[];
 // Leave the lattice intact for the wave solver. Only the index buffer
 // needs to merge the two lips at the cheek and the folds at a fin tip.
 const join=[];
 function triangle(a,b,c){if(a!==b&&a!==c&&b!==c)faces.push(a,b,c)}
 function patch(n,m,fn,closed=true){
   const off=points.length/3,width=closed?m:m+1;
   for(let i=0;i<=n;i++)for(let j=0;j<width;j++){
     const p=fn(i/n,j/m,i,j);
     points.push(p[0],p[1],p[2]);shape.push(p[3],p[4],p[5],p[6]);
     if(p.length===7){atlas.push(0,0,0,0);pulse.push(0,0,0,0)}
     else{atlas.push(p[7],p[8],p[9],p[10]);pulse.push(p[11],p[12],p[13],p[14])}
     const lip=p[6]===0&&Math.abs(p[0])>=.232&&j>=m-throat.length-1;
     const tip=i===n&&(p[6]===1||p[6]===4);
     join.push(off+i*width+(lip||tip?0:j));
   }
   for(let i=1;i<=n;i++)for(let j=0;j<m;j++){
     const a=off+(i-1)*width+j,b=a+width,end=j===width-1?1-width:1;
     triangle(join[a],join[b],join[a+end]);
     triangle(join[b],join[b+end],join[a+end]);
   }
 }
 const columns=small?122:194;
 const rings=Array.from({length:columns+1},(_,i)=>{
   const t=2*i/columns-1;
   return profile(Math.abs(t)*(.647+.783*Math.abs(t)),t<0?-1:1,small);
 });
 const rows=rings[0].length;
 patch(columns,rows,(s,t,i,j)=>rings[i][j]);
 const count=points.length/3;

 for(const side of [-1,1]){
   // The cephalic fin curls around itself, its pale underside visible
   // below the exposed lip. Give the lip physical thickness all the
   // way back to the side of the mouth.
   const K=small?24:37;
   patch(small?34:53,2*K+4,(s,b,i,j)=>{
     const inner=j>K+1;
     const u=clamp((inner?2*K+2-j:j)/K,0,1);
     const a=(-.133+1.627*u)*PI-.807*s+.179*Math.sin(PI*s);
     const taper=(1.-.52*s-.271*s**4)*Math.sqrt(1.-s**16);
     let r=(.064+.013*u-.034*(1.-u)**2)*taper;
     if(inner)r-=.00823*taper*(.849+.29*(1.-u));
     if(j===K+1||j===2*K+3)r-=.0038*taper;
     const hem=(j===K+1?.00347:j===2*K+3?-.00361:0)*taper;
     const cx=.208+.017*Math.sin(4.15*s)-.022*s;
     let x=cx+Math.cos(a)*r-Math.sin(a)*hem;
     let y=.0198-.097*s*s+.023*Math.sin(3.31*s)+(1.46-.57*s)*r*Math.sin(a)+hem*Math.cos(a);
     let z=.349+.402*s-.059*s**3-.024*s*Math.cos(a)*taper;
     return [side*x,y,z,s,u,side,1,inner?1:0,taper,.0,.0,0,0,0,0];
   });
   const forward=v(side*.866,.069,.495).normalize();
   const right=v(side*.495,0,-.866).normalize(),top=v().crossVectors(right,forward).multiplyScalar(-side).normalize();
   // Raised skin around the lateral eye, then an almond-shaped lid
   // and a convex cornea. Their normals are smooth across the orbit.
   const eye=v(.3127*side,.0287,.4257);
   const orbit=[
     [.045,.047,.040,-.073],[.061,.044,.036,-.063],[.068,.048,.043,-.049],
     [.063,.046,.041,-.031],[.052,.042,.036,-.0189],[.041,.033,.027,-.0085],
     [.031,.026,.023,-.0009],[.026,.021,.019,.0006],[.023,.018,.017,-.0013],
     [.021,.017,.016,.002],[.0198,.0156,.0141,.0035],[.0173,.0124,.0118,.0027]
   ];
   const near=v();
   patch(orbit.length-1,small?33:58,(_,u,i)=>{
     const [rx,ry,underside,depth]=orbit[i],a=u*TAU,t=Math.sin(a),x=Math.cos(a);
     const wrinkle=.00047*Math.sin(17*a+.43*i)+.00041*Math.cos(9*a);
     near.copy(eye).addScaledVector(right,rx*x).addScaledVector(top,t*(t>0?ry:underside));
     near.addScaledVector(forward,depth+wrinkle+.0017*t-.00121*x);
     return [...near.toArray(),i/(orbit.length-1),t,x,2];
   });
   patch(21,small?38:67,(f,u)=>{
     const theta=f*1.891+1.e-5,a=u*TAU,x=Math.cos(a)*Math.sin(theta),y=Math.sin(a)*Math.sin(theta);
     near.copy(eye).addScaledVector(right,.0191*x).addScaledVector(top,.01414*y);
     near.addScaledVector(forward,.00116+.00817*Math.cos(theta));
     return [...near.toArray(),x,y,Math.cos(theta),3];
   });
   // The small opening behind the orbit sits on the shoulder, following
   // the slope from the white outer rim into its shaded interior.
   const gill=[
    [1.081,.00008],[.938,.00184],[.809,.00387],[.662,.0063],[.57,.0061],
    [.473,.0042],[.379,.0033],[.262,.0027],[.011,.0021]
   ];
   patch(gill.length-1,49,(_,u,i)=>{
     const [r,plus]=gill[i],a=TAU*u;
     const x=.314+.00927*r*Math.cos(a)+.00469*r*Math.sin(a);
     const z=.3427+.01847*r*Math.sin(a)+.0017*r*Math.cos(3.41*a);
     const [nose,rear,h,camber]=key(x,section,.83);
     const f=clamp((nose-z)/(nose-rear),.001,.994),t=2*Math.sqrt(f*(1.-f));
     let y=h*t*(.616+1.106*(1.-f))+camber*(.267+1.53*t*t);
     y+=.0164*smooth(.257,.462,z)*(1.-smooth(.212,.312,x))*smooth(.0,.34,t);
     return [x*side,y+plus,z,r,.5+.5*Math.sin(a),side,6];
   });
   // Pelvic fins either side of the narrow and flexible tail base.
   patch(24,24,(s,u)=>{
     const x=.042+.123*s,z=-.501-.136*s+.151*Math.cos(u*TAU)*(1.-s*s);
     return [side*x,.007+.026*Math.sin(u*TAU)*(1.-s*s),z,s,u,side,4];
   });
 }
 patch(24,24,(s,u)=>{
   const z=-.507-.196*s+.123*Math.cos(u*TAU)*(1.-s);
   return [.019*(1.-s)*Math.sin(u*TAU),.026+.157*s,z,s,u,0,4];
 });
 patch(86,14,(s,u)=>{
   const r=.00127+.016*Math.pow(1.-s,6)+.0043*(1.-s);
   return [r*Math.cos(u*TAU),.028+r*Math.sin(u*TAU),-.626-s*1.536,s,u,0,5];
 });
 const g=meshData(points,faces,null,null,{cut:[shape,4],rest:[points,3],chart:[atlas,4],respire:[pulse,4]});
 g.attributes.position.setUsage(T.DynamicDrawUsage);g.attributes.normal.setUsage(T.DynamicDrawUsage);
 const base=g.attributes.rest.array,verts=g.attributes.position.array;
 const body=g.attributes.cut.array,open=g.attributes.respire.array;
 // Keep the area-weighted seam normals of the welded lattice, in
 // exactly the same triangle order. The ray can fill most of the view.
 // Work directly in the dynamic attributes on each wing beat.
 const triangles=g.index.array,normals=g.attributes.normal.array;
 function surface(){
   normals.fill(0);
   for(let k=0;k<triangles.length;k+=3){
     const a=3*triangles[k],b=3*triangles[k+1],c=3*triangles[k+2];
     const x=verts[c]-verts[b],y=verts[c+1]-verts[b+1],z=verts[c+2]-verts[b+2];
     const u=verts[a]-verts[b],v=verts[a+1]-verts[b+1],w=verts[a+2]-verts[b+2];
     const i=y*w-z*v,j=z*u-x*w,l=x*v-y*u;
     normals[a]+=i;normals[a+1]+=j;normals[a+2]+=l;
     normals[b]+=i;normals[b+1]+=j;normals[b+2]+=l;
     normals[c]+=i;normals[c+1]+=j;normals[c+2]+=l;
   }
   for(let k=0;k<normals.length;k+=3){
     const x=normals[k],y=normals[k+1],z=normals[k+2];
     const length=1/(Math.sqrt(x*x+y*y+z*z)||1);
     normals[k]=x*length;normals[k+1]=y*length;normals[k+2]=z*length;
   }
   g.attributes.normal.needsUpdate=true;
 }
 function deform(t,bank,yawRate,pitchRate){
   const beat=t*1.715+.58*Math.sin(.614*t)+.172*Math.sin(.817*t-1.92);
   const heft=.93+.178*Math.sin(.63*t-.4);
   const water=.5+.5*Math.sin(t*2.12+.34*Math.sin(1.32*t));
   const jaw=.0184*(water-.64)+.00317*Math.sin(t*3.14);
   const vent=.27+.63*water+.14*Math.cos(2.71*t+.17);
   // Integrate the pectoral wave by arc length from the disc to each
   // tip. Keep the head rigid. The gill arches follow the jaw with
   // a short delay in the opposite direction.
   for(const side of [-1,1]){
     let j=columns*.5,dx=0,dy=0,last=0;
     for(let k=0;k<=columns*.5;k++,j+=side){
       const start=j*rows,x=Math.abs(base[start*3]),span=x/half;
       const sweep=smooth(.25,1,span);
       const phase=beat-1.82*span+side*bank*.226;
       const theta=heft*(1.38*Math.sin(phase)+.113+.091*Math.cos(phase*2.061))*
                   smooth(.243,.667,span)+.111*span*Math.sin(t*.72+2.15+side)*smooth(.25,.37,span);
       const co=Math.cos(theta),sn=Math.sin(theta);
       dx+=(x-last)*co;dy+=(x-last)*sn;last=x;
       const lag=-.187*(1.-smooth(.518,1,span))*Math.cos(phase-.41)*smooth(.237,.562,span);
       const lift=.022*sweep*Math.sin(beat-2.1*span);
       for(let i=start;i<start+rows;i++){
         const a=i*3,b=i*4;
         const thick=base[a+1]+lag*(body[b+1]-.35)+open[b+1]*jaw;
         verts[a]=side*(dx-sn*thick);
         verts[a+1]=dy+co*thick+lift;
         verts[a+2]=base[a+2]-.02*sweep*sn+.00264*vent*open[b+3];
       }
     }
   }
   for(let i=count;i<verts.length/3;i++){
     const j=i*3,k=i*4,s=body[k],part=body[k+3];
     if(part===5){
       const curl=s*s;
       verts[j]=base[j]+curl*(1.3*yawRate+.173*Math.sin(t*1.49-3.48*s));
       verts[j+1]=base[j+1]+s*(-.11+.059*Math.cos(beat-3.37*s))-curl*pitchRate*.52;
       verts[j+2]=base[j+2]+.078*curl*(.35+Math.abs(yawRate));
     }else if(part===1){
       const side=body[k+2];
       const flex=s*s*(.019*Math.sin(t*2.1+.5*side)+.013*water);
       verts[j]=base[j]+side*flex;
       verts[j+1]=base[j+1]+.023*s*s*Math.sin(t*1.48+side*.251);
       verts[j+2]=base[j+2]+s*s*.0064*Math.sin(t*1.93+.5*side);
     }
   }
   g.attributes.position.needsUpdate=true;surface();
 }
 return {g,deform,count,rows,columns};
}

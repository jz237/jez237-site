import {smooth,random} from './grain.js';
import {terminus} from './cracks.js';
import {billets,returnRail,ironwork} from './rail-end.js';

const {sin,cos,max,min,abs,exp}=Math;
const level=x=>abs(x)>6.5?.15:.001;
// The last intact block and the surviving strip across the void are
// separate leaves. Seen obliquely, their torn profiles pass one another.
export function opposing(x){
 const wing=smooth(2.9,11,abs(x));
 const crease=sin(x*1.061+.284)+.374*sin(x*2.375)+.214*cos(x*5.33);
 const rag=.052*sin(18.241*x)+.049*cos(29.62*x)+.033*sin(46.03*x);
 const z=-93.114+wing*3.619+crease*.63+rag;
 const hump=.5+.5*sin(x*.942+1.36);
 const torn=.54+.292*sin(2.822*x)+.113*cos(7.142*x)+.186*rag;
 const lift=.057*hump+torn*(.104+.143*wing)+
  .462*exp(-((x+7.619)**2)*.7)+.213*exp(-((x-5.06)**2)*.55);
 return {x,z,lift,rag,fluff:.723+.13*crease+.29*hump+rag}
}
function top(a,y,d){
 const {x,z,lift,rag}=a;
 const turn=1-smooth(0,1.841+.177*sin(x*2.7),d);
 const roll=.028*exp(-(((d-.081)/.139)**2))+.039*cos(d*5.82+x*.45)*turn;
 const rise=(lift+roll+rag*.126)*turn;
 return {x,y:y+rise,z:z-d,k:5,u:x/1.94,v:(d-z)/1.94}
}
export function farStreet(road,walk,curb,root,map){
 for(const [a,b,y,sheet] of [[-11.55,-6.50,.15,walk],[-6.50,6.50,.001,road],[6.50,11.55,.15,walk]]){
  const n=Math.ceil((b-a)*22),row=Array.from({length:n+1},(_,j)=>opposing(a+j*(b-a)/n));
  let last;
  const edges=[sheet.p.length/3];
  for(const d of [0,.07,.16,.32,.53,.82,1.07,1.32,1.87,2.32,59]){
   const now=row.map(q=>top(q,y,d));
   if(last){
    if([.32,1.32,2.32,59].includes(d))edges.push(sheet.p.length/3+1);
    sheet.strip(last,now)
   }
   last=now
  }
  sheet.shell(edges,n+1)
 }
 const ends=billets(map);
 for(const s of [-1,1]){
  const end=opposing(s*6.5),rail=opposing(s*.76);
  const marks=[0,.07,.16,.32,.53,.82,1.07,1.32,1.87,2.32,59];
  const broad=marks.map(d=>({...top(end,.15,d),c:'#b1a594'}));
  const low=marks.map(d=>({...top(end,0,d),c:'#483834'}));
  curb.strip(broad,low);
  const run=marks.slice(0,-1).reverse().map(d=>top(rail,.001,d));
  const pt=run.at(-1),h=s<0?.174:.112,t=s<0?.481:.343;
  run.push({...pt,y:pt.y+h*.32,z:pt.z+t*.46},
   {...pt,x:pt.x-.049*s,y:pt.y+h,z:pt.z+t});
  returnRail(ends,s,run);
 }
 ironwork(ends,root,'opposing rails');
}
const band=(a,b,n)=>Array.from({length:n+1},(_,j)=>a+(b-a)*j/n);
const unit=v=>min(1,max(0,v));
const tint=(color,u,v,pt)=>({...pt,c:color,u,v:.323+.648*unit(v),k:5});
const paper=(color,u,v,pt)=>tint(color,u,1-abs(1-v),pt);
const silver=(color,u,v,pt)=>({...pt,c:color,u,v:.023+.245*unit(v),k:5});
// At grazing angles the silver emulsion sits just above the baryta coat.
// The exposed cellulose ends at a different depth every few centimetres.
export function cutFace(drop,flaps){
 const stem=[];
 for(const [a,b,y]of [[-11.55,-6.50,.15],[-6.50,6.50,.001],[6.50,11.55,.15]]){
  for(const x of band(a,b,Math.ceil((b-a)*22))){
   stem.push({...opposing(x),high:top(opposing(x),y,0).y})
  }
 }
 // Carry grain around the lip rather than stretching over a zigzag.
 let run=0;
 for(let i=0;i<stem.length;i++){
  const a=stem[i],b=stem[i-1];
  if(b)run+=Math.hypot(a.x-b.x,.43*(a.z-b.z),.61*(a.high-b.high));
  a.run=run;
  const part=stem.slice(Math.max(i-8,0),i+9);
  a.mean=part.reduce((n,q)=>n+q.high,0)/part.length
 }
 const strata=[
  // depth, extension, unfiltered dye, keep in the far LOD
  [-.002,-.014,'#6c695e',0],[.004,.001,'#a79f8c',1],
  [.011,.009,'#fffbed',1],[.027,.018,'#fffdf3',0],
  [.044,.019,'#f6e3c1',1],[.059,.002,'#9a8471',0],
  [.073,.029,'#ccb499',0],[.093,.07,'#fff5d7',1],
  [.142,.087,'#f3e3c8',0],[.213,.059,'#cab195',1],
  [.252,.01,'#93836b',0],[.28,-.026,'#786250',0],
  [.339,-.134,'#533f33',1],[.411,-.216,'#2b211c',0],
  [.543,-.3,'#17100d',1],[.739,-.454,'#080505',0],
  [1.193,-.65,'#040303',1],[6.35,-1.19,'#020101',1]
 ];
 let prev;
 const broad=[drop.p.length/3];
 for(const [d,reach,col,keep]of strata){
  const line=stem.map(({x,z,high,fluff,rag,mean,run})=>{
   const wind=sin(6.462*x-1.211)+.46*cos(21.721*x+d*4);
   const tear=.785+.275*sin(x*1.862)+.19*wind+.84*rag;
   const opened=smooth(.012,.182,d);
   const barb=smooth(.039,.136,d)*smooth(.371,.201,d);
   const warp=smooth(.012,.061,d);
   const hole=smooth(.063,.2,d)*(1-smooth(.24,.38,d));
   const tongue=barb*max(0,wind+rag);
   const twist=sin(16.06*x+1.7+d*15.23)+.72*sin(28.152*x-1+d*19.56);
   const depth=d>6?high+5.117:d*(.25*fluff+.75*tear)+
    opened*((high-mean)*.37+.031*twist)-.027*tongue;
   const light=(.807+.109*cos(x*7.23-.52)+.076*sin(run*8+d*7))*
    (1-.42*hole*smooth(.45,1.34,twist));
   const a={x,y:high-depth,z:z+reach*tear+warp*(.341*rag+.022*twist)+.079*tongue,light};
   const u=run*.706+.023*cos(10.73*x+d*7);
   const v=.874-depth*1.54+.051*sin(run*3+.43)+.06*rag;
   return tint(col,u,v,a)
  });
  if(prev){
   if(keep)broad.push(drop.p.length/3+1);
   drop.strip(prev,line)
  }
  prev=line
 }
 drop.shell(broad,stem.length);
 // The backing recedes into unexposed paper. A completely closed last
 // strip keeps the sky from leaking through beneath either approach.
 for(const [index,side] of [[0,-1],[stem.length-1,1]]){
  const x=stem[index].x;
  const wall=band(0,6,9).map(d=>tint('#130c08',x,d,{x:x-.045*side,y:.143-d,z:terminus(x)+.4}));
  drop.shell([drop.p.length/3,drop.p.length/3+1],wall.length);
  drop.strip(wall,wall.map(p=>({...p,z:stem[index].z-1})))
 }
 splitGrain(flaps,stem,3407);
 unfurl(flaps);flakes(flaps);
 for(const s of [-1,1])abutment(flaps,s);
}

function splitGrain(sheet,stem,seed){
 const r=random(seed);
 for(let j=1;j<stem.length-1;j++){
  const {x,z,high,fluff,rag}=stem[j];
  // Most fibres snap close to the lip. Thin wisps catch on runs of
  // half a dozen knots, each tuft taking its own direction.
  const nest=.59+.27*sin(8.131*x+2)+.292*sin(3.455*x-1)+.154*cos(11.157*x);
  if(nest<r()*.61)continue;
  const long=.096+.467*r()**3*nest;
  const cast=(r()-.5)*.67,drop=.03+long*(.24+.96*r())*fluff;
  const n=1+Math.floor((1.61+2.4*r())*nest);
  const d=.023+(r()**2)*.096;
  for(let k=0;k<n;k++){
   const reach=long*(.65+.6*r()),shift=cast*reach+.031*(r()-.5);
   const start=(r()-.5)*.031,uv=r(),h=drop*(.65+.5*r());
   const thread=k===0||r()<.25;
   const w=.0017+r()**2*(thread?.024:.007);
   const lead=[],trail=[];
   for(const t of [0,.171,.453,.796,1]){
    const p={x:x+shift*t+start+.012*sin(t*6+x)*t,
     y:high-d*fluff+start+.043*sin(t*3.7)*nest-h*t*t-.014*sin(7*x+t*6),
     z:z-.054+reach*t*(2.19-t*1.17)+.056*sin(t*2.71)+.24*rag};
    const color=t<.4?'#f3e6d2':t<.6?'#ffeac7':t<.9?'#d8c5ae':'#9e907e';
    const f=paper(color,uv+.15*t,.61-.39*t,p),width=w*(1.007-t**1.44);
    lead.push(f);trail.push({...f,u:f.u+width,x:p.x+width,y:p.y-width*.55,z:p.z+.22*width})
   }
   sheet.strip(lead,trail)
  }
 }
}

// The lighter face splits from the base stock in scallops; creased
// sections roll back on themselves and expose a darker underside.
function unfurl(sheet){
 const r=random(52467);
 for(const [a,b,len,arc,skew] of [
  [-11.54,-9.13,.79,.21,.19],[-9.24,-8.47,.42,.15,-.086],
  [-8.2,-6.71,.91,.38,.07],[-6.46,-4.55,.75,.12,.032],
  [-4.41,-2.22,1.35,.33,-.27],[-2.24,-1.23,.549,.206,.11],
  [-.47,.51,.607,.189,-.07],[1.017,2.357,.75,.21,.18],
  [2.45,4.9,.877,.09,-.119],[4.72,5.643,.35,.25,.036],
  [5.74,6.489,.41,.171,.012],[6.571,7.149,.721,.21,.074],
  [7.07,9.516,1.265,.339,-.258],[9.75,11.53,.9,.24,-.219]
 ]){
  const u0=r(),face=(x,t,col)=>{
   const delta=(x-a)/(b-a),lobe=sin(Math.PI*delta);
   const profile=.174+.64*lobe+.136*sin(x*5.008)+.091*sin(x*16)+.039*sin(48.21*x);
   const reach=len*max(.076,profile)*(.64+.27*cos(x*2.25+.4));
   const fold=sin(t*2.332);
   const roll=t*t*t*t;
   const h=.017+arc*fold*profile*.58-.119*roll+(.024*sin(x*18.8)+.009*sin(x*47))*fold;
   const z=terminus(x)+.025-reach*(t-.097*roll);
   const y=level(x)+h-.04*roll*(1+sin(x*11));
   const offset=z-terminus(x);
   const u=u0+(x-a)*.748+.056*offset;
   const zeta=.864-t*.369+.464*(offset+.68*(terminus(x)-terminus((a+b)/2)))+.046*sin(x*4.5);
   const light=.921+.065*sin(x*5.16+t*4.2)+.053*sin(18.62*x+t*2.5);
   return paper(col,u,zeta,{x:x+skew*t*(.21+.45*lobe),y,z,light})
  };
  const xs=band(a,b,Math.ceil((b-a)*33));
  let prev;
  for(const [t,col]of [[0,'#806648'],[.095,'#b59a7b'],[.19,'#efdec4'],[.36,'#fffdf7'],
   [.509,'#f9edd7'],[.71,'#f6e8d6'],[.85,'#fff9e8'],[.961,'#e2cdb3'],
   [1,'#c3a78f'],[1.09,'#785d4e'],[1.15,'#4b3d37'],[1.221,'#271e1a']]){
   const row=xs.map(x=>face(x,t,col));
   if(prev)sheet.strip(prev,row);
   prev=row
  }
  for(const x of xs){
   if(r()<.33)continue;
   const t=.35+.493*r(),p=face(x,t,'#fffddd');
   const dx=(r()-.5)*.133,dz=.04+r()**2*.17;
   const width=.002+r()**2*.011,lift=.019+r()*.069;
   const base=[0,.33,.69,1].map(k=>({
    ...p,x:p.x+dx*k,y:p.y-.009+lift*sin(k*2.81)+dz*.17*k,z:p.z-dz*k,u:p.u+.09*k
   }));
   sheet.strip(base,base.map((e,j)=>({...e,x:e.x+width*(1.04-j/3),u:e.u+width})))
  }
 }
}

// The bakery and the bank are printed right down to the bottom stair.
// Only the last sliver of pavement survives below their thresholds.
function abutment(sheet,s){
 const start=terminus(s*11.26)+.63,finish=opposing(s*11.32).z-1.11;
 const path=band(start,finish,s<0?182:125).map(z=>{
  const wave=.077*sin(z*4.339)+.041*sin(13.4*z)+.028*cos(z*17.46);
  const tooth=.023*sin(z*52)+.019*sin(z*44.4);
  const rise=smooth(0,1.46,start-z)*smooth(0,1.72,z-finish);
  const large=.21*exp(-((z+87)**2)*1.47);
  const lip=(s>0?10.63:10.93)+wave+tooth+.068*sin(z*2)+.142*(1-rise)-large;
  return {z,lip,h:.153+.034*wave+.57*tooth,f:.92+wave*.72+.15*tooth}
 });
 const base=path.map(q=>paper('#60422b',q.z*.691,.17,{x:s*11.69,y:.132,z:q.z}));
 let prev=base;
 for(const [d,w,c]of [[.016,.41,'#a99778'],[.008,.174,'#d2bc99'],[-.013,.029,'#b89563'],
  [-.045,-.011,'#e9d19e'],[-.012,-.061,'#fff2d4'],[.023,-.09,'#a77959'],
  [.068,-.028,'#dbbc91'],[.1,.039,'#8d5c39'],[.18,-.026,'#d6b484'],
  [.29,.043,'#704428'],[.43,.088,'#573826'],[.69,.113,'#8a684e'],
  [.82,.067,'#513c2e'],[1.16,.09,'#3d291e'],[1.62,.172,'#201810'],
  [1.91,.228,'#160e0c'],[2.34,.264,'#090807'],[6.09,.31,'#020201']]){
  const row=path.map(({z,h,f,lip})=>{
   const y=h-d*f*(.335+.061*sin(4.98*z));
   const x=s*(lip+w+.035*sin(z*5.2+d*11)*smooth(0,.16,d));
   const u=z*.691+.047*sin(7.13*z)+.021*y;
   if(w>=-.061&&d<.02)return paper(c,u,.872-.851*(w+lip-(s>0?10.63:10.93)),{x,y,z});
   const light=1-smooth(.244,1.33,d)*.893;
   return tint(c,u,.663+y*.872,{x,y,z,light})
  });
  sheet.strip(prev,row);prev=row
 }
}

// In a few places the thin image layer lifted clear of the cotton.
// Wrap light around its lip, including the pale, unprinted underside.
function flakes(sheet){
 const r=random(963);
 for(const [center,width,radius,angle,far=0] of [
  [-7.31,.243,.097,2.76],[-4.25,.293,.058,2.5],[-2.769,.477,.102,3.47],
  [-1.188,.202,.077,2.33],[-.242,.187,.045,1.69],[2.39,.549,.071,3.84],
  [3.67,.193,.038,1.902],[6.351,.271,.078,2.257],[9.58,.561,.068,2.72],
  [-6.852,.573,.101,2.861,1],[-3.07,.72,.106,3.27,1],[-.009,.352,.092,2.42,1],
  [1.875,.288,.089,3.1,1],[4.315,.381,.106,3.27,1],[8.64,.462,.127,1.824,1]
 ]){
  const cells=band(-1,1,Math.ceil(width*44)+8);
  const start=r()*.59,drift=(r()-.5)*radius;
  const side=far?1:-1;
  const path=cells.map(g=>{
   const x=center+g*width*.5;
   const wave=.89+.051*sin(9.7*x)+.032*cos(14*x)+.031*r();
   const a=far?top(opposing(x),level(x),0):{x,y:level(x)+.064,z:terminus(x)};
   const size=wave*max(.002,1-g*g)**.487;
   return {a,g,k:angle*size}
  });
  let prev;
  for(let j=0;j<path.length;j++){
   const ring=path.slice(max(0,j-5),j+6);
   const avg=key=>ring.reduce((n,p)=>n+p.a[key],0)/ring.length;
   path[j].bend=avg('z')-path[j].a.z;
   path[j].bank=avg('y')-path[j].a.y
  }
  const ridge=[];
  for(let j=0;j<=10;j++){
   const t=j/10;
   const row=path.map(({a,g,k,bend,bank})=>{
    const theta=k*t;
    const x=a.x+drift*theta*.39;
    const ease=smooth(0,1.82,theta)*.864;
    const y=a.y+(1-cos(theta))*radius-.009+.016*t+bank*ease;
    const z=a.z+side*(sin(theta)*radius-.018)+bend*ease;
    const light=.812+.57*sin(theta)+.17*sin(28.3*x+t);
    return silver('#c6c0b4',start+g*width*.356,.912-.884*t,{x,y,z,light})
   });
   ridge.push(row);
   if(prev)sheet.strip(prev,row);
   prev=row
  }
  // Ply thickness measured normal to the curl so it doesn't break as
  // the tip rolls back past vertical.
  for(let j=10;j>=0;j--){
   const row=ridge[j].map(({x,y,z},i)=>{
    const {k,g}=path[i],theta=k*j/10,light=.77+.181*cos(theta+.88)+.13*sin(21*x);
    return paper(j===10?'#fcefd6':'#ebdac2',start+.461*g,.27+.059*j,
     {x,y:y-.0051*cos(theta),z:z+.0051*side*sin(theta),light})
   });
   sheet.strip(prev,row);
   for(const i of [0,row.length-1])if(j>0){
    sheet.strip([row[i],prev[i]],[ridge[j][i],ridge[j===10?10:j+1][i]])
   }
   prev=row
  }
 }
}

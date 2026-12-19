import {restoreMesh,storeMesh} from './mesh-store.js';
import {inflate,decodeBytes} from './unpack.js';
import {lip} from './lip.js';
import * as T from 'three';
import {v,meshData,put,TAU,mix,clamp,smooth,sat,rng,unit} from './base.js';
import {common,lens,marine} from './light.js';
import {hollow} from './grit.js';
import {aragonite} from './calcium.js';
import {skeleton} from './coquina.js';
import {minerals} from './strata.js';
import {erode} from './erosion.js';
import stoneData from './data/stone.gz';

const V=common+lens+`
 varying vec3 P,N;
 varying float A;
 attribute float occ;
 #ifndef IS_SAND
 attribute vec4 colony;
 varying vec4 runners;
 #endif
 #ifdef REFINE
 attribute vec3 rounded,refined;
 uniform float polish;
 #endif
 #ifdef IS_SAND
 attribute float underside;
 varying float lower;
 #endif
 void main(){
   P=position;N=normal;A=occ;
   #ifndef IS_SAND
   runners=colony;
   #endif
   #ifdef IS_SAND
   lower=underside;
   #endif
   #ifdef REFINE
   float weight=polish*(1.-smoothstep(.36,.936,distance(position,cameraPosition)));
   P+=weight*rounded;N=mix(N,refined,weight);
   #endif
   gl_Position=projectWet(P);
 }`;
const material=common+marine+minerals+`
 #ifdef IS_SAND
 uniform sampler2D grains;
 uniform vec3 porter[10];
 uniform sampler2D gritShadow;
 ${hollow}
 float sandContact(vec3 p){
   vec3 local=p-porter[0];
   if(dot(local,local)>.047)return 1.;
   float cover=.831*exp(-dot(local,local)*549.);
   vec3 cap=p-porter[1];
   cover+=.674*exp(-dot(cap,cap)*136.);
   for(int j=2;j<10;j+=2){
     vec3 pt=porter[j],end=porter[j+1];
     vec3 delta=p-pt,axis=end-pt;
     float u=sat(dot(delta,axis)/max(.000001,dot(axis,axis)));
     vec3 ray=delta-u*axis;
     cover+=1.56*exp(-dot(ray,ray)*63641.);
     cover+=.689*exp(-dot(p-end,p-end)*4227.);
   }
   return mix(.109,1.,exp(-cover*1.12));
 }
 #else
 uniform vec4 cleft,grips[58],vault;
 varying vec4 runners;
 uniform sampler2D mantle,carpet;
 // Keep growth continuous across curved faces. A second, rotated
 // window avoids mirrored colonies on either side of each tile seam.
 vec3 patchwork(vec3 P,vec3 n,vec3 variation){
   mat3 rot=mat3(.36,.48,-.8,-.8,.60,.0,.48,.64,.60);
   vec3 u=rot*P*2.713+vec3(.37,.633,-.47);
   vec3 g=rot*n;
   u+=.063*variation+.089*sin(u.zxy*2.117+u.yzx*.973);
   vec3 w=g*g;w*=w;w*=w;
   w/=max(.0001,w.x+w.y+w.z);
   vec3 edge=smoothstep(.304,.493,abs(fract(u)-.5));
   float seam=dot(w,vec3(max(edge.y,edge.z),max(edge.x,edge.z),max(edge.x,edge.y)));
   vec3 col=texture2D(mantle,u.yz).rgb*w.x+
            texture2D(mantle,u.zx-.3).rgb*w.y+texture2D(mantle,u.xy+.61).rgb*w.z;
   float footprint=max(length(dFdx(u)),length(dFdy(u)));
   float bias=clamp(log2(max(.0001,footprint)*1248.),.0,10.);
   if(seam>.001){
      mat2 turn=mat2(.876,.482,-.482,.876);
      vec3 b=textureLod(mantle,turn*u.zy+.31,bias).rgb*w.x+
          textureLod(mantle,turn*u.xz+.539,bias).rgb*w.y+
          textureLod(mantle,turn*u.yx-.197,bias).rgb*w.z;
      col=mix(col,b,.932*seam);
   }
   return col;
 }
 uniform vec4 nursery,grazer,tufts[7],pedal[10];
 // Coloured mats on the ledge. Their centres coincide with the
 // little siphons, polyps and sponge vents in the close lens.
 vec3 undergrowth(vec3 base,vec3 p,float salt){
    if(p.x<-.312||p.x>-.144||p.z<-.566||p.z>-.334||abs(p.y+1.14)>.058)return base;
    float gain=1.-smoothstep(.71,1.23,distance(p,cameraPosition));
    if(gain<.004)return base;
    vec2 st=(p.xz+vec2(.312,.566))*2000.+.5;
    vec4 matte=texture2D(carpet,st/vec2(336.,464.));
    vec3 ridge=texture2D(stone,st*.082).rgb;
    float spot=.144*(ridge.g-.5)+.316*(salt-.5);
    vec3 patina=mix(base,vec3(.096,.029,.09),.729*smoothstep(.168,.574,matte.r+spot));
    patina=mix(patina,vec3(.068,.143,.054),.78*smoothstep(.186,.716,matte.g+spot));
    vec3 oxide=mix(vec3(.236,.012,.008),vec3(.736,.109,.037),sat(salt+.391*ridge.b));
    patina=mix(patina,oxide,.913*smoothstep(.117,.611,matte.b+spot));
    patina*=.976+.348*(ridge.g-.5);
    return mix(base,patina*(1.-.838*matte.a),gain);
 }
 // Diffuse contact and a softer second impression beneath the raised
 // edge of the mantle. Follow the curve of the moving foot.
 float footfall(vec3 p){
   vec3 d=p-pedal[5].xyz;
   if(pedal[5].w<.01||dot(d,d)>.0049)return 1.;
   float depth=0.;
   for(int j=0;j<10;j++){
      vec3 q=(p-pedal[j].xyz)*1000.;
      vec3 slant=q+sun*5.;
      depth+=pedal[j].w*(1.187*exp(-dot(q,q)*.0112)+.731*exp(-.0048*dot(slant,slant))+.328*exp(-.00332*dot(q,q)));
   }
   return .137+.863*exp(-depth);
 }
 // Short soft-edged shadows anchor the stems. The descending
 // muzzle screens more light as it approaches the feeding patch.
 vec3 foragingLight(vec3 P){
   vec3 delta=P-nursery.xyz;
   float r2=dot(delta,delta);
   if(nursery.w<=.0||r2>.036)return vec3(1.);
   float algae=step(.008,nursery.w);
   float depth=.0;
   for(int i=0;i<7;i++){
     vec3 d=P-tufts[i].xyz;
     vec3 reach=d+sun*clamp(-dot(d,sun),.0,.023);
     float size=tufts[i].w;
     depth+=.93*exp(-dot(d,d)*size)+.731*exp(-dot(reach,reach)*size*.672);
   }
   vec3 m=P-grazer.xyz;
   vec3 gap=m+sun*clamp(-dot(m,sun),.0,.061);
   depth+=grazer.w*(.417*exp(-dot(m,m)*425.)+.962*exp(-dot(gap,gap)*2471.-dot(m,m)*313.));
   float mat=exp(-r2*127.)*(.691+.181*noise3(P.xz*9.43+P.y).r);
   vec3 stain=mix(vec3(.78,.528,.467),vec3(.419,.681,.167),algae);
   float fade=1.-smoothstep(1.219,1.867,distance(cameraPosition,nursery.xyz));
   return mix(vec3(1.),mix(vec3(1.),stain,mat)*(.114+.886*exp(-depth)),fade);
 }
 // A narrow overhang already blocks direct sun. Approximate the lost
 // skylight under each arm with a moving chain of tapered capsules.
 float shelter(vec3 P){
   vec3 offset=P-cleft.xyz;
   if(cleft.w<.001||dot(offset,offset)>.671)return 1.;
   float darkness=0.;
   for(int i=0;i<8;i++){
     vec4 a=grips[i*7];
     for(int j=1;j<7;j++){
       vec4 b=grips[i*7+j];
       vec3 axis=b.xyz-a.xyz;
       float k=clamp(dot(P-a.xyz,axis)/max(.00001,dot(axis,axis)),0.,1.);
       vec3 q=P-mix(a.xyz,b.xyz,k);
       float r=mix(a.w,b.w,k)+.004;
       float v=r*r/(r*r*.43+dot(q,q));
       darkness=max(darkness,v);
       a=b;
     }
   }
   for(int j=56;j<58;j++){
     vec4 head=grips[j];vec3 q=P-head.xyz;
     darkness=max(darkness,head.w*head.w/(.008+dot(q,q)));
   }
   return 1.-.887*min(.972,darkness)*cleft.w;
 }
 #endif
 varying vec3 P,N;
 varying float A;
 void main(){
   vec3 n=normalize(N);
   vec3 nw=n*n;nw*=nw;nw/=max(.0001,nw.x+nw.y+nw.z);
   vec3 q=P;
   vec4 fat=rockTex(q*vec3(.43,.61,.43),nw);
   vec4 detail=rockTex(q*vec3(1.58,2.49,1.55)+.28,nw);
   vec4 sand=rockTex(q*4.77+.17,nw);
   float ao=A;
   vec3 c;
 #ifdef IS_SAND
   vec2 xz=P.xz;
   vec4 grain=texture2D(carbonate,xz*1.97);
   float w=sin((xz.y+.3*xz.x+.25*fat.g)*42.+sin(xz.x*3.46)*.93+2.5*fat.r);
   float mound=texture2D(stone,xz*.64).r;
   float seam=smoothstep(-.4,.93,w);
   float contact=smoothstep(.32,.79,.6*fat.g+.4*mound);
   c=mix(vec3(.44,.29,.157),vec3(.96,.833,.617),.39+.61*sat(fat.g*1.35));
   c*=.68+seam*.18+.16*detail.g+.16*detail.b+.14*(sand.a-.5);
   c*=1.+.56*(grain.r-.5)+.81*(grain.a-.5);
   c=mix(c,c*vec3(.64,.74,.59),contact*.33);
   c+=vec3(.17,.16,.145)*smoothstep(.66,.84,grain.a);
   c*=.74+.26*smoothstep(.104,.423,grain.a);
   c*=.49+.51*ao;
   c*=.14+.86*texture2D(contacts,P.xz*.1+.5).r;
   vec2 filterLight=shelterBelow(P);
   c*=sandContact(P)*filterLight.y;
   vec2 where=grainUV(P);
   float islands=texture2D(gritShadow,where).r;
   float scooped=scooping(P);
   c*=mix(1.,islands,detailAt(P)*(1.-.691*scooped));
   c*=1.-.231*scooped;
   // Two independently rotated beds of minute hollow shards, distributed
   // by the low frequency currents that also cut the furrows. The
   // sampling footprint follows the actual surface, even at grazing angles.
   vec2 a=xz+.018*(fat.gb-.5);
   vec2 chartA=mat2(5.27,2.71,-2.71,5.27)*a;
   vec2 chartB=mat2(-2.03,7.141,-7.141,-2.03)*a+vec2(.131,.382);
   vec2 dx=dFdx(xz),dy=dFdy(xz);
   vec3 gritA=textureGrad(grains,chartA,mat2(5.27,2.71,-2.71,5.27)*dx,mat2(5.27,2.71,-2.71,5.27)*dy).rgb;
   vec3 gritB=textureGrad(grains,chartB,mat2(-2.03,7.141,-7.141,-2.03)*dx,mat2(-2.03,7.141,-7.141,-2.03)*dy).rgb;
   float fieldMix=smoothstep(.35,.531,detail.r-.13*fat.g+.137*(sand.b-.5));
   vec3 grit=mix(gritA,gritB,fieldMix);
   float close=1.-smoothstep(.731,2.76,distance(P,cameraPosition));
   c*=mix(vec3(1.),grit*grit*vec3(2.177,2.471,2.93),close*.664);
   n=relief(P,n,.0035*seam+.0018*detail.b+.004*sand.r+.00036*sand.a);
   n=grainNormal(n,vec3(grain.g-.5,0.,grain.b-.5)*(.92-.59*close));
   n=relief(P,n,.000321*grit.g*close);
   c*=.89+.11*smoothstep(-5.18,-4.31,P.y);
   c=mix(vec3(.036,.024,.018)*(.62+.86*fat.r+.23*sand.b),c,smoothstep(.09,.43,ao));
   // At the lip the aragonite gives way to cemented, perforated hardpan.
   // The top catches the sun. Light scattered from below is much cooler.
   if(lower>.001){
     float weight=lower*(1.-.934*reveal);
     vec3 crustN=normalize(N);
     float shelter=.25+.24*smoothstep(.22,.76,detail.r+.22*sand.b);
     float seam=smoothstep(.34,.69,detail.g+.168*grain.r-.098);
     vec3 crust=limestone(P,crustN,nw,shelter,fat,detail,sand);
     crust*=mix(vec3(.52,.774,.727),vec3(.903,.711,.564),seam);
     c=mix(c,crust,weight);ao=mix(ao,shelter,weight);
     n=normalize(mix(n,crustN,weight));
   }
 #else
   c=limestone(P,n,nw,ao,fat,detail,sand);
   // Purple coenenchyme around the buttons, spreading oxide sponges
   // and the dark grazing fringe below each raised head.
   vec3 roots=runners.yzw;
   float coating=.493*sand.g+.264*detail.b+.321*fat.r;
   float spot=.451*(sand.b-.5)+.139*(detail.r-.5);
   float purple=smoothstep(.149,.511,roots.x+spot);
   float oxide=smoothstep(.108,.574,roots.y+spot);
   float lawn=smoothstep(.081,.562,roots.z+spot);
   vec3 ground=mix(vec3(.019,.044,.024),vec3(.161,.193,.068),coating);
   vec3 sponge=mix(vec3(.231,.017,.009),vec3(.682,.238,.046),smoothstep(.271,.762,coating));
   vec3 maroon=mix(vec3(.075,.014,.062),vec3(.417,.079,.238),smoothstep(.224,.737,coating));
   c=mix(c,ground,.617*lawn);
   c=mix(c,maroon,.773*purple);
   c=mix(c,sponge,.842*oxide);
   vec3 growth=patchwork(P,normalize(N),fat.rgb-.5);
   float powder=smoothstep(.36,.735,.58*fat.g+.24*detail.b+.211*fat.r+.082*runners.x);
   float filmCover=.293+.446*powder;
   float deposit=lum(growth);
   float pink=smoothstep(.121,.279,growth.r-growth.g);
   float shell=smoothstep(.492,.721,deposit);
   vec3 living=pow(max(growth,vec3(.001)),vec3(2.12));
   living*=vec3(.839,.798,.779);
   vec3 merged=c*(.329+1.733*deposit);
   c=mix(merged,living,filmCover*(.81+.186*pink));
   c+=vec3(.076,.054,.053)*shell;
   n=relief(P,n,.00189*deposit+.00063*pink+.00044*shell);
   c=undergrowth(c,P,detail.b);
   c*=footfall(P)*shelter(P)*foragingLight(P)*(1.-.573*runners.x);
   ao*=1.-.291*runners.x;
 #endif
   #ifdef IS_SAND
     vec3 color=c*illumination(P,n,ao,.0,filterLight.x);
   #else
     vec3 color=c*illumination(P,n,ao,.0);
   #endif
   color*=.72+.28*ao;
   #ifndef IS_SAND
     vec3 mouth=P-vault.xyz;
     float gully=dot(mouth,mouth);
     if(gully<.287){
       float slant=sat(dot(n,normalize(vec3(.32,-.679,.766))));
       float source=.24+.76*slant;
       float falloff=(1.-smoothstep(.011,.273,gully))/(1.+19.*gully);
       color+=c*vec3(.137,.176,.226)*source*ao*falloff*(1.-day);
       color*=.227+.773*smoothstep(.001,.0069,gully);
     }
   #endif
   gl_FragColor=oceanColor(color,P);
 }
`;

async function decode(){
 const buff=await inflate(stoneData);
 let cur=0;
 function pull(Ty,count){
   let x=new Ty(buff.slice(cur,cur+=Ty.BYTES_PER_ELEMENT*count));return x;
 }
 const [n,m]=pull(Uint32Array,2),coords=pull(Int16Array,n*3),oct=pull(Int8Array,n*2),ao=pull(Uint8Array,n);
 const packed=pull(Uint8Array,m*12);
 const indices=new Uint32Array(m*3);
 let k=0;
 for(let i=0;i<m*3;i++)indices[i]=k+=packed[i]|packed[i+3*m]<<8|packed[i+6*m]<<16|packed[i+9*m]<<24;
 const normals=new Float32Array(3*n),pos=new Float32Array(3*n);
 for(let i=0;i<n;i++){
   let x=oct[i]/127,y=oct[i+n]/127,z=1.-Math.abs(x)-Math.abs(y);
   const t=Math.max(0,-z);
   x+=x<0?t:-t;y+=y<0?t:-t;
   let l=1/Math.hypot(x,y,z);
   normals.set([x*l,y*l,z*l],3*i);
   pos.set([coords[i]/5200,coords[i+n]/5200,coords[i+2*n]/5200],3*i);
 }
 const [sx,sy,sz]=pull(Uint32Array,3),field=pull(Int8Array,sx*sy*sz);
 // Preserve the growth distribution when the offline mesh loses loose
 // chips. Only the sparse index changes are stored alongside the field.
 const nRedirect=pull(Uint32Array,1)[0],redirect=pull(Uint32Array,nRedirect*2);
 const bank=new Uint32Array(n+nRedirect);
 for(let i=0,k=0;i<bank.length;i++){
   if(i===redirect[2*k]){bank[i]=redirect[2*k+1];k++}
   else bank[i]=i-k;
 }
 const geo=meshData(pos,new T.BufferAttribute(indices,1),normals);geo.setAttribute('occ',new T.Uint8BufferAttribute(ao,1,true));
 const raw={bank,field,sx,sy,sz};
 return {geo,pos,normals,ao,raw,...stoneQueries(raw)};
}
export function stoneQueries({bank,field,sx,sy,sz}){
 function siteIndex(random){return 3*bank[Math.floor(random(0,bank.length))]}
 function distance(x,y,z){
   x=(x+5)/.12;y=(y+5)/.12;z=(z+4.5)/.12;
   if(x<0||y<0||z<0||x>=sx-1||y>=sy-1||z>=sz-1)return 1.27;
   let a=x|0,b=y|0,c=z|0,sxStride=sy*sz,l=(a*sy+b)*sz+c;
   x-=a;y-=b;z-=c;
   const i0=mix(field[l],field[l+1],z),i1=mix(field[l+sz],field[l+sz+1],z);
   l+=sxStride;
   const j0=mix(field[l],field[l+1],z),j1=mix(field[l+sz],field[l+sz+1],z);
   return mix(mix(i0,i1,y),mix(j0,j1,y),x)*.01;
 }
 function normal(x,y,z){
   const d=.047;
   return v(distance(x+d,y,z)-distance(x-d,y,z),distance(x,y+d,z)-distance(x,y-d,z),distance(x,y,z+d)-distance(x,y,z-d)).normalize();
 }
 return {distance,normal,siteIndex};
}
export function bed(x,z){
 let r=Math.hypot(x,z);
 const trough=Math.exp(-Math.pow((x-.27*Math.cos(1.51*z)+.21*Math.sin(2.1*z))/.65,2));
 const edge=smooth(1.12,2.54,z)*smooth(1.99,.34,Math.abs(x));
 let base=-4.062+.027*r*r-.25*trough-.46*edge;
 base+=.058*Math.sin(x*4.1+z*1.96)+.032*Math.sin(z*7.4+x*3.14)+.017*Math.sin(z*19.4+1.68*x);
 return Math.max(base,-Math.sqrt(Math.max(0,5.941**2-r*r)));
}
export function sediment(stone,shared=null,baked=null){
 const d=meshData;
 const N=612,M=96,K=120;
 const rim=a=>4.21-.34*Math.cos(2*a)-.51*Math.cos(a)-.29*Math.cos(4*a-.18)+.11*Math.sin(a*11.)+.08*Math.cos(a*17);
 const count=N*(M+K+1);
 const radii=new Float32Array(N),sin=new Float64Array(N),cos=new Float64Array(N),edges=new Float64Array(N);
 const radius=new Float64Array(N);
 for(let i=0;i<N;i++){
   const a=TAU*i/N;
   radii[i]=radius[i]=rim(a);sin[i]=Math.sin(a);cos[i]=Math.cos(a);
   const lip=.31+.13*Math.sin(a*31)+.06*Math.sin(a*81);
   const groove=.269+.042*Math.sin(a*9.)+.036*Math.sin(5.67*Math.sin(a*3.)+.86)+
       .012*Math.sin(a*36.+.63*Math.cos(7*a))+.019*Math.cos(18*a+1.61*Math.sin(11*a))+.0051*Math.sin(71*a+1.1);
   edges[i]=mix(lip,groove,smooth(.46,.83,cos[i]));
 }
 let geometry;
 if(shared){
   geometry=new T.BufferGeometry();
   for(const [name,array] of Object.entries(shared))
     geometry.setAttribute(name,new T.BufferAttribute(array,name==='underside'?1:3));
 }else{
 const pos=new Float64Array(count*3),idx=new Uint32Array(N*(M+K)*6),ao=new Float32Array(count),underside=new Float32Array(count);
 const ready=baked?.length===count*8;
 if(ready){
   const decoded=new Uint32Array(count*2);
   for(let c=0;c<2;c++){
     let last=0,k=c*count*4;
     for(let i=0;i<count;i++,k++){
       last=(last+(baked[k]|baked[k+count]<<8|baked[k+count*2]<<16|baked[k+count*3]<<24))|0;
       decoded[c*count+i]=last;
     }
   }
   const f=new Float32Array(decoded.buffer);
   for(let i=0;i<count;i++){pos[3*i+1]=f[i];ao[i]=f[count+i]}
 }
 for(let j=0;j<M+K;j++)for(let i=0;i<N;i++){
   const p=j*N+i,q=j*N+(i+1)%N,a=p*6;
   idx[a]=p;idx[a+1]=p+N;idx[a+2]=q;idx[a+3]=p+N;idx[a+4]=q+N;idx[a+5]=q;
 }
 for(let j=0;j<=M;j++)for(let i=0;i<N;i++){
   const p=j*N+i,r=Math.pow(j/M,.94)*radius[i],x=r*sin[i],z=r*cos[i];
   pos[p*3]=x;pos[p*3+2]=z;underside[p]=.388*smooth(.932,1,j/M);
   if(ready)continue;
   const y=bed(x,z),h=stone.distance(x,y+.06,z);
   const sand=smooth(.02,.49,h),bottom=-Math.sqrt(5.9**2-r*r);
   const taper=smooth(.79,1.,j/M),over=smooth(5.71,5.94,Math.hypot(x,y,z));
   pos[p*3+1]=Math.max(y+.127*(1.-sand)*(1.-over)-edges[i]*taper,bottom);
   ao[p]=(.27+.73*sand)*(.97-.86*taper);
 }
 // The underside must stay below the top even in the deep grooves and
 // near the bubble, where there can be less than a handspan of water.
 for(let j=1;j<=K;j++)for(let i=0;i<N;i++){
   const a=TAU*i/N,t=j/K,r=radius[i]*(1.-t),x=r*sin[i],z=r*cos[i],k0=(j+M)*N+i;
   pos[3*k0]=x;pos[3*k0+2]=z;underside[k0]=.388+.612*smooth(0,.033,t);
   if(ready)continue;
   const seam=.071*Math.sin(4.1*x+z*2.78)+.044*Math.sin(z*7.62-x*3.1)+
       .018*Math.cos(x*11.46+z*12.31)+.008*Math.sin(z*18.9+x*6.7)+.0047*Math.sin(x*36.-z*27.);
   const k=M*Math.pow(1.-t,1/.94),row=Math.floor(k);
   const hi=mix(pos[3*(row*N+i)+1],pos[3*((row+1)*N+i)+1],k-row);
   const low=-Math.sqrt(5.937**2-r*r);
   const margin=(.096+.017*Math.cos(a*21.))*Math.sqrt(smooth(0,.096,t));
   const lip=pos[3*(M*N+i)+1]-.039*Math.sqrt(smooth(0,.027,t));
   const balanced=mix(lip,-5.081+.049*r*r+seam,smooth(0,.217,t));
   const crumb=(.0041*Math.sin(81*x+16*z)+.0021*Math.cos(29.4*x-73.1*z)+.006*Math.cos(37*x+8*z))*smooth(0,.045,t);
   const y=Math.max(low,Math.min(hi-margin,balanced+crumb));
   pos[3*k0+1]=y;ao[k0]=.106+.09*Math.abs(Math.sin(z*3.2+x));
 }
 geometry=d(pos,new T.BufferAttribute(idx,1),null,null,{occ:[ao,1],underside:[underside,1]});
 }
 const pos=geometry.attributes.position.array,heights=new Float32Array(count);
 for(let i=0;i<heights.length;i++)heights[i]=pos[3*i+1];
 function at(k,i,j,u){
   const a=Math.floor(k)*N,f=k-Math.floor(k);
   return mix(mix(heights[a+i],heights[a+j],u),mix(heights[a+N+i],heights[a+N+j],u),f);
 }
 function sandTop(x,z){
   const a=(Math.atan2(x,z)/TAU+1)%1*N,i=Math.floor(a),j=(i+1)%N,u=a-i;
   const limit=mix(radii[i],radii[j],u),s=Math.min(1,Math.hypot(x,z)/limit);
   return at(M*Math.pow(s,1/.94),i,j,u);
 }
 // For a foot a fraction of a millimetre above the sand, interpolate
 // the exact triangular face. The broad bilinear bed remains useful for
 // the camera and smooth normals.
 const ang=TAU/N,area=Math.sin(ang);
 const bands=Float64Array.from({length:M+1},(_,j)=>Math.pow(j/M,.94));
 function sandSkin(x,z){
   const a=(Math.atan2(x,z)/TAU+1)%1*N,i=Math.floor(a),j=(i+1)%N,u=a-i;
   const ratio=Math.hypot(x,z)/area;
   const left=ratio*Math.sin(ang*(1-u))/radii[i],right=ratio*Math.sin(ang*u)/radii[j];
   const f=left+right;
   if(f>=1)return sandTop(x,z);
   const row=Math.min(M-1,Math.floor(M*Math.pow(f,1/.94)));
   const lo=bands[row],hi=bands[row+1];
   const t=(f-lo)/(hi-lo);
   const p=row*N+i,q=row*N+j;
   if(lo>0&&right<=lo*(1-t)){
     return mix(heights[p],heights[p+N],t)+(heights[q]-heights[p])*right/lo;
   }
   return mix(heights[q],heights[q+N],t)+(heights[p+N]-heights[q+N])*left/hi;
 }
 function sandGap(x,y,z){
   if(y>-2.41)return 2;
   const a=(Math.atan2(x,z)/TAU+1)%1*N,i=Math.floor(a),j=(i+1)%N,u=a-i;
   const r=Math.hypot(x,z),limit=mix(radii[i],radii[j],u);
   if(r>limit+.15)return r-limit;
   const s=Math.min(1,r/limit);
   const hi=at(M*Math.pow(s,1/.94),i,j,u),lo=at(M+Math.min(K-.00001,(1.-s)*K),i,j,u);
   return Math.max(r-limit,y-hi,lo-y);
 }
 function sandLight(x,z){
   const h=stone.distance(x,bed(x,z)+.06,z);
   return .97*(.27+.73*smooth(.02,.49,h));
 }
 return {geometry,sandGap,sandTop,sandSkin,sandLight};
}
export async function geology(engine,onStone,detailMaps){
 const key=engine.mobile?'rock-small':'rock';
 const restored=restoreMesh(key);
 const order=restored.then(saved=>{
   if(!saved&&!engine.mobile&&typeof EDGE_STREAM==='string'&&EDGE_STREAM&&!navigator.connection?.saveData)
     return inflate(EDGE_STREAM).then(b=>new Uint8Array(b)).catch(()=>null);
 });
 // Share one bed between the render thread and the shell worker.
 const link=navigator.connection;
 const fast=!engine.mobile&&!link?.saveData&&(!link?.effectiveType||link.effectiveType==='4g');
 const table=fast&&typeof BED_TABLE==='string'&&BED_TABLE&&!location.search.includes('procedural')?
   inflate(BED_TABLE).then(b=>new Uint8Array(b)).catch(()=>null):null;
 const stone=await decode(),{U,land}=engine;
 const samples=await table;
 engine.bedSamples=!!samples;
 const {geometry,sandGap,sandTop,sandSkin,sandLight}=sediment(stone,null,samples);
 stone.bedAttributes=geometry.attributes;
 onStone?.(stone);
 // Tile synthesis can continue through rock refinement and fish setup.
 U.calyx=unit(null);U.relic=unit(null);
 const opts={vertexShader:V,fragmentShader:material,uniforms:{...U,carbonate:unit(null)},side:T.DoubleSide};
 const saved=await restored;
 let display;
 if(saved?.attrs?.position&&saved.index&&saved.edges&&saved.sphere){
   display=new T.BufferGeometry();
   for(const [name,[array,size,norm]] of Object.entries(saved.attrs))display.setAttribute(name,new T.BufferAttribute(array,size,norm));
   display.edges=saved.edges;display.boundingSphere=new T.Sphere().copy(saved.sphere);
   if(saved.seams){
     display.seams=new T.BufferAttribute(saved.seams,1);
     display.nearIndex=new T.BufferAttribute(saved.index,1);
     display.farIndex=stone.geo.index;display.setIndex(display.farIndex);
   }else display.setIndex(new T.BufferAttribute(saved.index,1));
   engine.rockCache=true;
 }else{
   const recipe=await order;
   display=lip(engine.mobile?stone.geo:erode(stone.geo,recipe));
   engine.edgeStream=!!recipe;
   const attrs={};
   for(const [name,a] of Object.entries(display.attributes))attrs[name]=[a.array,a.itemSize,a.normalized];
   storeMesh(key,{attrs,index:(display.nearIndex||display.index).array,seams:display.seams?.array,edges:display.edges,sphere:display.boundingSphere});
 }
 opts.uniforms.carpet=unit(null);opts.uniforms.pedal=unit(null);opts.uniforms.polish=unit(0);opts.uniforms.mantle=unit(null);
 opts.uniforms.nursery=unit(new T.Vector4(0,0,0,0));opts.uniforms.grazer=unit(new T.Vector4());
 opts.uniforms.tufts=unit(Array.from({length:7},()=>new T.Vector4()));
 const rock=put(land,display,new T.ShaderMaterial({...opts,defines:engine.mobile?{}:{REFINE:1}}),'Archive limestone');
 // The reference for all coral attachments is independent of the lens.
 const anchors=new T.Mesh(stone.geo,rock.material);
 function detail(camera,secondary=false){
   if(!display.nearIndex)return;
   const p=camera.position;
   const near=!secondary&&U.low.value<.5&&stone.distance(p.x,p.y,p.z)<1.184;
   opts.uniforms.polish.value=+near;
   display.setIndex(near?display.nearIndex:display.farIndex);
 }

 const sand=put(land,geometry,new T.ShaderMaterial({...opts,uniforms:{...U,carbonate:unit(null)},defines:{IS_SAND:1}}),'Aragonite channel');
 // Neighbouring faces in the packed reef are spatially coherent. Only
 // intersect blocks under the ray, retaining the original triangle order.
 const ray=new T.Raycaster(),blocks=[],stride=3*96;
 const {index,attributes,drawRange}=stone.geo,point=v();
 const bounds=typeof REEF_BOXES==='string'?new Int16Array(decodeBytes(REEF_BOXES).buffer):null;
 for(let i=0;i<index.count;i+=stride){
   const box=new T.Box3(),end=Math.min(index.count,i+stride);
   if(bounds){
     const base=6*blocks.length;
     for(let k=0;k<3;k++){
       box.min.setComponent(k,Math.fround(bounds[base+k]/5200));
       box.max.setComponent(k,Math.fround(bounds[base+3+k]/5200));
     }
   }else for(let j=i;j<end;j++)box.expandByPoint(point.fromBufferAttribute(attributes.position,index.array[j]));
   blocks.push(box);
 }
 function site(p,dir=v(0,-1,0)){
   ray.set(p,dir);
   const hits=[],{start,count}=drawRange;
   try{
     for(let i=0;i<blocks.length;i++)if(ray.ray.intersectsBox(blocks[i])){
       stone.geo.setDrawRange(i*stride,stride);
       anchors.raycast(ray,hits);
     }
   }finally{stone.geo.setDrawRange(start,count)}
   const hit=hits.sort((a,b)=>a.distance-b.distance)[0];
   if(!hit)return null;
   return {p:hit.point,n:hit.normal};
 }
 const pigments=Promise.resolve(detailMaps).then(maps=>{
   U.calyx.value=maps?.[0]??skeleton();
   opts.uniforms.carbonate.value=maps?.[1]??aragonite();
   sand.material.uniforms.carbonate.value=maps?.[2]??aragonite(true);
 });
 return {...stone,display,detail,rock,sand,site,bed,pigments,sandGap,sandTop,sandSkin,sandLight};
}
export {V as stoneV,material as stoneF};

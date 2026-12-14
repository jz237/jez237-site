import {T,V} from './stage.js'

// Split edges in the fitted rest pose. One rounded midpoint belongs to both
// incident faces. Blend the four strongest influences by joint, not by slot.
export function refine(g){
 const a=g.attributes,n=a.position.count,tri=g.index.array
 const lookup=new Map(),pairs=[],indices=[]
 function midpoint(i,j){
  if(i>j)[i,j]=[j,i]
  const edge=i*n+j
  if(lookup.has(edge))return lookup.get(edge)
  const id=n+pairs.length
  pairs.push([i,j]);lookup.set(edge,id);return id
 }
 for(let t=0;t<tri.length;t+=3){
  const i=tri[t],j=tri[t+1],k=tri[t+2]
  const ab=midpoint(i,j),bc=midpoint(j,k),ca=midpoint(k,i)
  indices.push(i,ab,ca,j,bc,ab,k,ca,bc,ab,bc,ca)
 }
 const count=n+pairs.length,flat={}
 for(let [key,b] of Object.entries(a)){
  let arr=flat[key]=new b.array.constructor(count*b.itemSize)
  arr.set(b.array)
  if(key==='skinWeight'||key==='skinIndex')continue
  let cursor=b.array.length
  for(let [i,j] of pairs)for(let c=0;c<b.itemSize;c++){
   arr[cursor++]=(arr[i*b.itemSize+c]+arr[j*b.itemSize+c])*.5
  }
 }
 let p=V(),v=V(),na=V(),nb=V()
 for(let m=0;m<pairs.length;m++){
  let [i,j]=pairs[m],id=n+m
  na.fromBufferAttribute(a.normal,i).normalize()
  nb.fromBufferAttribute(a.normal,j).normalize()
  p.fromBufferAttribute(a.position,i)
  v.fromBufferAttribute(a.position,j).sub(p)
  const d=Math.min(.125,.0038/Math.max(.0001,v.length()))
  p.addScaledVector(v,.5).addScaledVector(na,-d*na.dot(v)).addScaledVector(nb,d*nb.dot(v))
  p.toArray(flat.position,3*id)
  na.add(nb).normalize().toArray(flat.normal,3*id)
  const weights=new Map()
  for(let q of [i,j])for(let z=0;z<4;z++){
   let b=flat.skinIndex[q*4+z],w=flat.skinWeight[q*4+z]
   if(w)weights.set(b,(weights.get(b)||0)+w)
  }
  const bins=Array.from(weights).sort((a,b)=>b[1]-a[1]).slice(0,4)
  let sum=bins.reduce((s,b)=>s+b[1],0),take=255
  for(let j=0;j<bins.length;j++){
   let [b,w]=bins[j],use=Math.round(take*w/sum)
   flat.skinIndex[id*4+j]=b;flat.skinWeight[id*4+j]=use
   sum-=w;take-=use
  }
 }
 g.setIndex(indices)
 for(let [key,b] of Object.entries(flat)){
  const {itemSize,normalized}=a[key]
  g.setAttribute(key,new T.BufferAttribute(b,itemSize,normalized))
 }
}

// Left and right patterns use the same metric coordinates in the bind pose.
// Nail beds follow the distal phalanges. The thumb has a different roll.
export function patterns(rest,end){
 const crease=[],tip=[],sideways=[],bed=[]
 const radial=rest.index_01_l.clone().sub(rest.pinky_01_l).normalize()
 const axis=rest.middle_01_l.clone().sub(rest.hand_l).normalize()
 const up=radial.clone().cross(axis).normalize()
 for(let name of ['index','middle','ring','pinky','thumb']){
  const id=name+'_03_l',a=rest[id],b=end[id],z=b.clone().sub(a).normalize()
  const x=z.clone().cross(name==='thumb'?radial:up).normalize()
  const y=x.clone().cross(z).normalize()
  const scale=rest.hand_l.distanceTo(rest.middle_01_l)/.11
  const width=(name==='thumb'?.0067:name==='pinky'?.004:.0052)*scale
  crease.push(rest[name+'_02_l'],a,rest[name+'_01_l'])
  tip.push(b.clone().addScaledVector(z,-width*1.21))
  sideways.push(new T.Vector4(x.x,x.y,x.z,width))
  bed.push(new T.Vector4(y.x,y.y,y.z,scale))
 }
 return {crease,tip,sideways,bed,cuff:rest.hand_l,elbow:rest.lowerarm_l}
}
export const shopUniforms=`
#ifdef SHOP
 uniform vec3 crease[15],tip[5],cuff,elbow;
 uniform vec4 sideways[5],bed[5];
 uniform vec2 flexion;
 uniform vec4 shoulderAt[2],hingeAt[2],handAt[2],planeAt[2];
#endif
`
// All displacements are in metres. Arm surface motion is evaluated in the
// posed frame. Bind space selects the segment so a crossed hand cannot
// deform a sleeve on the other arm.
export const underLoad=`
#ifdef SHOP
 if((kind<.5||kind==7.)&&abs(rest.x)>.15){
  int side=rest.x>0.?0:1;
  vec4 shoulder=shoulderAt[side],hinge=hingeAt[side],palm=handAt[side];
  vec3 local=vec3(abs(rest.x),rest.yz),rel=local-elbow;
  vec3 axis=normalize(cuff-elbow);
  float x=dot(rel,axis),f=flexion[side];
  float load=shoulder.w;
  float u=x/length(cuff-elbow);
  if(u<1.025){
   vec3 z=normalize(palm.xyz-hinge.xyz);
   vec3 along=at-hinge.xyz;
   vec3 radial=along-z*dot(along,z);
   float fore=smoothstep(-.01,.26,u)*(1.-smoothstep(.78,1.02,u));
   float spinAngle=hinge.w*(smoothstep(.05,.96,u)-.76)*fore;
   vec4 twist=vec4(z*sin(spinAngle*.5),cos(spinAngle*.5));
   at+=spin(twist,radial)-radial;
   skinN=spin(twist,skinN);
   float contraction=clamp(f*2.49+.32*load,0.,1.);
   float belly=1.-smoothstep(.016,.168,abs(length(at-shoulder.xyz)-.176));
   float bicep=belly*(1.-smoothstep(-.092,.006,x))*smoothstep(.161,.24,abs(rest.x));
   float puff=contraction*(.0062*bicep+.0043*fore*(1.-.77*clamp(u,0.,1.)));
   if(kind>6.5){
    float a=dot(rel,normalize(cross(axis,vec3(0.,1.,0.))));
    float fold=sin(x*95.+sin(x*62.+a*11.)+2.1*sin(a*36.)+1.33*f);
    float bunch=exp(-dot(rel,rel)*108.)*(.42+.96*f);
    float pleat=sin(x*169.+.66*sin(a*86.)+a*43.);
    float cuffRoll=1.-smoothstep(.016,.065,abs(length(local-cuff)-.074));
    puff+=(.0059*fold+.0022*pleat)*(bunch+.44*cuffRoll);
   }
   at+=skinN*puff;
  }
  if(kind<.5&&u>1.12&&load>.001){
   vec4 plane=planeAt[side],origin=gripLines[side*2],shaft=gripLines[side*2+1];
   vec3 nearest=knuckles[side];
   float closest=length(at-nearest);
   for(int i=1;i<5;i++){
    vec3 pad=knuckles[side+2*i];
    float r=length(at-pad);
    if(r<closest){closest=r;nearest=pad;}
   }
   vec3 d=at-origin.xyz;
   vec3 outward=d-shaft.xyz*clamp(dot(d,shaft.xyz),-shaft.w,shaft.w);
   float gap=length(outward)-origin.w;
   outward/=max(.00001,length(outward));
   if(length(plane.xyz)>.9){
    outward=plane.xyz;
    if(plane.w>0.&&dot(nearest-origin.xyz,outward)<0.)outward*=-1.;
    gap=dot(d,outward)-plane.w;
   }
   // The soft pad spreads laterally as it flattens. Ease in at the edge of
   // each contact patch so a curved finger still reads in silhouette.
   float mask=(1.-smoothstep(.0095,.021,closest))*(1.-smoothstep(.001,.0065,gap));
   mask*=smoothstep(-.011,-.003,gap)*smoothstep(-.24,.63,-dot(outward,skinN));
   vec3 across=at-nearest;
   across-=outward*dot(across,outward);
   at+=mask*(clamp(-gap+.00014,-.002*load,.0035)*outward+load*.092*across);
   skinN=mix(skinN,-outward,mask*.57*load);
  }
 }
#endif
`
export const handTint=`
#ifdef SHOP
 if(web>.05&&dist<2.8){
  vec3 pa=vec3(abs(restP.x),restP.yz);
  vec3 local=(mitten*vec4(pa,1.)).xyz;
  float dorsal=smoothstep(.2,10.,local.y);
  float roll=1.-smoothstep(1.44,2.8,dist);
  float nail=0.,edge=0.,lip=0.,ridge=0.,joint=0.;
  for(int i=0;i<5;i++){
   vec3 ray=pa-tip[i],x0=sideways[i].xyz,y0=bed[i].xyz;
   float w=sideways[i].w;
   vec3 z0=cross(y0,x0);
   vec2 uv=vec2(dot(x0,ray),dot(z0,ray)*.84)/w;
   float plane=dot(y0,ray)/w;
   float curve=length(uv*uv);
   float facing=smoothstep(.29,.95,plane)*(1.-smoothstep(2.,2.6,plane));
   float field=(1.-smoothstep(.76,1.19,curve))*facing;
   nail+=field;
   edge+=field*smoothstep(.48,.86,uv.y);
   lip+=facing*exp(-abs(curve-1.22)*4.7);
   for(int j=0;j<3;j++){
    vec3 d=pa-crease[3*i+j];
    float r=length(d)/w;
    float zone=(1.-smoothstep(1.18,2.92,r));
    float dip=dot(d,z0)/w+.12*sin(dot(d,x0)*357.);
    float lines=min(abs(dip),abs(dip+.53));
    ridge+=zone*(1.-smoothstep(.06,.224,lines))*.25;
    joint+=zone;
   }
  }
  float knuckle=clamp(joint*.68,0.,1.);
  float tendon=sin(.265*local.x+.012*local.z+.384*sin(.05*local.z));
  float back=dorsal*smoothstep(16.,44.,local.z)*(1.-smoothstep(78.,114.,local.z));
  float vein=noise(local.xz*vec2(.26,.076)+tendon*.23);
  float shade=1.-.34*(1.-smoothstep(0.,.034,length(pa-cuff)));
  float force=restP.x>0.?shoulderAt[0].w:shoulderAt[1].w;
  rgb*=shade*(1.+(.042+.068*force)*tendon*back)*mix(vec3(1.),vec3(.865,.974,.995),back*smoothstep(.7,.92,vein));
  rgb*=1.-roll*(vec3(.032,.164,.172)*knuckle+ridge+.185*lip);
  rgb=mix(rgb,rgb*vec3(1.06,.99,1.07)+vec3(.107,.067,.061),clamp(nail*roll,0.,1.));
  rgb+=vec3(.123,.146,.152)*edge*roll;
  rgb+=vec3(.046,.049,.046)*force*clamp(nail+.41*knuckle,0.,1.)*roll;
  glint+=vec3(.018,.012,.009)*pow(max(tendon,0.),5.)*back*force;
  glint+=roll*nail*(.016+.27*pow(gloss,26.))*vec3(1.,.87,.76);
 }
#endif
`
export const sleeveTint=`
#ifdef SHOP
 if(sleeves>.01){
  vec3 p0=vec3(abs(restP.x),restP.yz);
  vec3 dir=normalize(cuff-elbow);
  vec3 d=p0-elbow;
  float x=dot(d,dir),f=restP.x>0.?flexion.x:flexion.y;
  float a=dot(d,normalize(cross(dir,vec3(0.,1.,0.))));
  float pile=smoothstep(.064,.138,x)*(1.-smoothstep(.182,.259,x));
  float crease=exp(-dot(d,d)*115.)*(.286+.83*f);
  float small=sin(x*169.+.66*sin(a*86.)+a*43.);
  float fold=sin(x*95.+sin(x*62.+a*11.)+2.1*sin(a*36.)+1.33*f);
  float rib=(.12*small+.224*fold-.226*pow(max(0.,-fold),4.))*(crease+.54*pile);
  float cuffBand=length(p0-cuff);
  float hem=1.-smoothstep(.0008,.0032,abs(cuffBand-.052));
  float cuffLight=smoothstep(.011,.061,cuffBand);
  rgb*=1.+rib-.28*hem-.26*(1.-cuffLight);
  glint*=1.+rib*1.6;
 }
#endif
`

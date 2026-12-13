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
  rgb*=shade*(1.+.048*tendon*back)*mix(vec3(1.),vec3(.865,.974,.995),back*smoothstep(.7,.92,vein));
  rgb*=1.-roll*(vec3(.032,.164,.172)*knuckle+ridge+.185*lip);
  rgb=mix(rgb,rgb*vec3(1.06,.99,1.07)+vec3(.107,.067,.061),clamp(nail*roll,0.,1.));
  rgb+=vec3(.123,.146,.152)*edge*roll;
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

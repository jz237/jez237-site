import {T,V} from './stage.js'

// Split edges in the fitted rest pose. One rounded midpoint belongs to both
// incident faces. Blend the four strongest influences by joint, not by slot.
export function refine(g,mask=null){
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
  const split=(a,b)=>!mask||mask[a]||mask[b]?midpoint(a,b):-1
  const ab=split(i,j),bc=split(j,k),ca=split(k,i)
  // Conform the neighbouring triangle to a newly inserted edge.
  if(ab<0&&bc<0&&ca<0)indices.push(i,j,k)
  else if(ab<0)indices.push(i,j,bc,i,bc,ca,ca,bc,k)
  else if(bc<0)indices.push(j,k,ca,j,ca,ab,ab,ca,i)
  else if(ca<0)indices.push(k,i,ab,k,ab,bc,bc,ab,j)
  else indices.push(i,ab,ca,j,bc,ab,k,ca,bc,ab,bc,ca)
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
    float tuck=dot(normalize(at-hinge.xyz+vec3(.000001)),normalize(shoulder.xyz+palm.xyz-2.*hinge.xyz));
    float bunch=exp(-dot(rel,rel)*108.)*(.42+.96*f)*(.87+.35*tuck);
    float pleat=sin(x*169.+.66*sin(a*86.)+a*43.);
    float cuffRoll=1.-smoothstep(.016,.065,abs(length(local-cuff)-.074));
    float diagonal=x*186.+a*56.+3.6*f+.42*load+sin(a*63.-f*4.);
    puff+=(.0059*fold+.0022*pleat+.0033*sin(diagonal)*tuck)*(bunch+.44*cuffRoll);
    puff-=.0031*max(tuck,0.)*bunch;
    skinN=normalize(skinN-z*(.16*cos(diagonal)*bunch+.21*fold*cuffRoll));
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
#ifdef HANDS
 if(web>.01&&dist<3.6){
  vec3 pa=vec3(abs(restP.x),restP.yz);
  vec3 local=(mitten*vec4(pa,1.)).xyz;
  float closeUp=1.-smoothstep(1.25,3.6,dist);
  float force=restP.x>0.?shoulderAt[0].w:shoulderAt[1].w;
  float cuffShade=.43*(1.-smoothstep(.007,.047,length(pa-cuff)));
  float back=smoothstep(1.,12.,local.y)*smoothstep(0.,32.,local.z)*(1.-smoothstep(81.,108.,local.z));
  float vein=noise(local.xz*vec2(.21,.038)+.54*noise(local.zx*.069));
  float warm=noise(st*310.)-.5;
  rgb*=mix(vec3(1.),vec3(.84,.98,1.03),back*smoothstep(.74,.92,vein));
  rgb*=1.-cuffShade-.26*fingerUV.w*closeUp+vec3(.091,.022,.016)*warm;
  float joint=0.;
  for(int j=0;j<15;j++){
   vec3 v=pa-crease[j];
   joint=max(joint,1.-smoothstep(.008,.018,length(v)));
  }
  rgb*=1.-joint*vec3(.012,.111,.129)+joint*force*.061;
  vec2 xy=fingerUV.xy;
  float pad=clamp(-fingerUV.z,0.,1.);
  float ring=length(vec2(xy.x+.143*sin(3.*xy.y),xy.y*.73-.19));
  float printFade=pad*(1.-smoothstep(.011,.056,fwidth(ring)))*(1.-smoothstep(.9,1.72,ring));
  rgb*=1.+.072*printFade*sin(ring*79.+xy.y);
  rgb+=pad*force*vec3(.044,.033,.019);
  float nail=clamp(fingerUV.z,0.,1.);
  if(nail>.02){
   float f=length(xy*xy);
   float mask=nail*(1.-smoothstep(.9,1.07,f));
   float groove=nail*exp(-abs(f-1.15)*7.);
   float tip=smoothstep(.74,.88,xy.y-.087*xy.x*xy.x);
   float moon=1.-smoothstep(.15,.26,length(vec2(xy.x*.375,xy.y+.945)));
   vec3 plate=mix(rgb*vec3(1.03,.81,.85)+vec3(.094,.074,.07),vec3(.625,.488,.387),.56*tip+.21*moon);
   plate+=vec3(.042,.053,.05)*force+.009*sin(71.*xy.x+xy.y);
   rgb=mix(rgb*(1.-.29*groove),plate,mask*closeUp);
   glint+=closeUp*mask*vec3(1.,.902,.841)*(.014+.228*pow(gloss,33.)+.024*rim);
  }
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
  float nap=(noise(st*vec2(114.,665.))-.5)*.065;
  rgb*=1.+rib-.28*hem-.26*(1.-cuffLight)+nap;
  float stitch=(1.-smoothstep(.0004,.0015,abs(cuffBand-.057)))*smoothstep(-.44,.03,sin(a*1190.));
  glint+=.026*stitch*vec3(.92,.856,.75);
  glint*=1.+rib*1.6;
 }
#endif
`

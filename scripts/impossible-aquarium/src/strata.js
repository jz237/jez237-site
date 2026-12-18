// Stone, the underside of the sand shelf and an animal pretending to be
// stone use exactly the same coordinates and pigment masks.
export const minerals=/*glsl*/`
 uniform sampler2D carbonate,calyx,relic;
 uniform float low;
 #ifdef IS_SAND
 uniform sampler2D contacts;
 varying float lower;
 #endif
 vec3 grainNormal(vec3 n,vec3 slope){
   return normalize(n+(slope-n*dot(n,slope)));
 }
 vec4 rockTex(vec3 p,vec3 wn){
   // Keep the low-frequency mineral bands separate from the scale of
   // individual particles. In particular, never use their grain to
   // distort the coordinates of the much smaller corallites.
   float span=max(length(dFdx(p)),length(dFdy(p)));
   float level=clamp(log2(max(.00001,span)*478.),1.61,9.);
   #ifdef IS_SAND
    return textureLod(stone,p.zy,level)*wn.x+textureLod(stone,p.xz,level)*wn.y+textureLod(stone,p.xy,level)*wn.z;
   #else
    // Two neighbouring faces cut through the same coloured seam even
    // when their normals are almost perpendicular.
    vec3 q=mat3(.36,.48,-.8,-.8,.60,.0,.48,.64,.60)*p;
    vec4 a=textureLod(stone,q.zy,level),b=textureLod(stone,q.xz+.361,level),c=textureLod(stone,q.xy-.091,level);
    return .5+.523*(a+b+c-1.5);
   #endif
 }
 // Perturb the incoming normal in the surface tangent frame.
 vec3 relief(vec3 p,vec3 n,float h){
   vec3 dx=dFdx(p),dy=dFdy(p),r1=cross(dy,n),r2=cross(n,dx);
   float det=dot(dx,r1);
   vec3 grad=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);
   vec3 bump=grad/max(1.e-11,abs(det));
   return normalize(n-bump*inversesqrt(1.+2.67*dot(bump,bump)));
 }
 vec2 veins(sampler2D tile,vec3 p,vec3 w,float level,out vec3 slope){
   vec4 a=textureLod(tile,p.zy,level),b=textureLod(tile,p.xz,level),c=textureLod(tile,p.xy,level);
   slope=vec3(.0);
   slope.zy+=w.x*(a.gb-.5);
   slope.xz+=w.y*(b.gb-.5);
   slope.xy+=w.z*(c.gb-.5);
   return a.ra*w.x+b.ra*w.y+c.ra*w.z;
 }
 float mineralLevel(vec3 p,vec3 w,float level){
   return dot(w,vec3(textureLod(carbonate,p.zy,level).r,textureLod(carbonate,p.xz,level).r,textureLod(carbonate,p.xy,level).r));
 }
 // Intersect a short camera ray with a height field a few millimetres
 // deep. Interpolate the crossing to avoid terracing on a moving shot.
 vec3 pocket(vec3 q,vec3 w,vec3 n,vec3 eye,float level,float k){
   vec3 ray=eye-dot(n,eye)*n;
   ray*=.00967*k/max(.37,abs(dot(eye,n)));
   vec3 start=q+ray*.469;
   float prior=.0,delta=.0;
   float f=.0;
   for(int j=0;j<10;j++){
      float u=float(j)/9.;
      delta=1.-u-mineralLevel(start-ray*u,w,level);
      if(delta<=.0){
         float t=prior/max(.000001,prior-delta);
         f=max(.0,(float(j)-1.+t)/9.);
         break;
      }
      prior=delta;
   }
   return start-f*ray;
 }
 // Infuse the weathered skeleton with finer mineral structure. The
 // same world-space coordinates continue from the shelf into the arch.
 // Rotate the specimen relative to the broad bands. Blend in a second
 // patch where a reflected tile would otherwise duplicate a whole cup.
 vec3 weathering(vec3 p,vec3 n,float lod,vec3 drift){
   mat3 turn=mat3(.36,.48,-.8,-.8,.60,.0,.48,.64,.60);
   vec3 s=turn*p*3.252+vec3(.453,.837,.214)+.038*drift;
   s+=.025*sin(11.51*p.zxy-9.13*p.yxz+.61);
   vec3 m=turn*n;
   vec3 w=m*m;
   w=w*w*w;w/=max(.00001,w.x+w.y+w.z);
   vec3 a=textureLod(relic,s.zy,lod).rgb;
   vec3 b=textureLod(relic,s.xz,lod).rgb;
   vec3 c=textureLod(relic,s.xy,lod).rgb;
   vec3 dye=a*w.x+b*w.y+c*w.z;
   vec3 edge=abs(fract(s)-.5);
   vec3 rim=smoothstep(vec3(.374),vec3(.499),edge);
   float seam=dot(w,vec3(max(rim.z,rim.y),max(rim.x,rim.z),max(rim.x,rim.y)));
   if(seam>.002){
     mat2 twist=mat2(.864,.597,-.597,.864);
     vec3 ink=textureLod(relic,twist*s.zy+.467,lod).rgb*w.x+
              textureLod(relic,twist*s.xz+.355,lod).rgb*w.y+
              textureLod(relic,twist*s.xy-.313,lod).rgb*w.z;
     dye=mix(dye,ink,.913*seam);
   }
   return dye;
 }
 vec3 limestone(vec3 P,inout vec3 n,vec3 nw,float ao,vec4 fat,vec4 detail,vec4 sand){
   vec3 eye=normalize(cameraPosition-P);
   float footprint=max(length(dFdx(P)),length(dFdy(P)));
   float lod=log2(max(footprint,.000012)*1248.);
   float closeView=1.-smoothstep(-.19,1.04,lod);
   float chalk=smoothstep(.287,.687,fat.r+.23*detail.r-.103);
   float strata=smoothstep(.12,.73,fat.g+.25*detail.r-.197);
   float plate=detail.g+.26*fat.g+.19*detail.b-.19*fat.r;
   float holes=1.-smoothstep(.286,.421,.44*detail.b+.31*detail.r+.25*sand.r);
   float ledge=smoothstep(.18,.93,n.y);
   // Avoid smearing small pits across thin, almost vertical edges.
   // Derive a projection normal at high magnification only.
   vec3 face=abs(normalize(cross(dFdx(P),dFdy(P))));
   float edge=1.-smoothstep(.57,.979,dot(abs(n),face));
   vec3 axis=mix(abs(n),face,(.093+.719*edge)*closeView);
   vec3 w=axis*axis;w*=w;w*=w;
   #ifdef SWIMMER
    w=nw*nw;
   #endif
   w/=max(.0001,w.x+w.y+w.z);
   vec3 q=P*vec3(2.42,2.26,2.53)+vec3(.78,.31,.53);
   float fossil=smoothstep(.576,.804,.826*sand.r+.411*detail.r-.18*fat.g);
   fossil*=.52+.48*smoothstep(.24,.62,detail.g+.19*fat.b-.084);
   float density=mix(.46,1.083,smoothstep(.22,.735,.54*fat.g+.46*detail.g+.19*sand.g-.087));
   density*=1.-.327*fossil;
   float bias=clamp(lod,.0,9.);
   vec3 path=q;
   if(closeView>.001&&low<.5)path=pocket(q,w,n,eye,bias,closeView*density);
   vec3 mac;
   vec2 crust=veins(carbonate,path,w,bias,mac);
   crust.x=mix(.488,crust.x,density);mac*=density;
   vec3 micro=vec3(0.);
   vec2 calc=vec2(.5);
   float fine=1.-smoothstep(.17,1.78,lod);
   if(fine>.001){
     vec3 st=P*vec3(10.33,11.52,10.87)+(path-q)*4.21;
     st+=.116*sin(22.96*P.zxy+17.33*P.xyz+.44)+.074*sin(13.96*P.yzx-24.6*P.xyz);
     calc=veins(calyx,st,w,clamp(lod+2.17,.0,9.),micro);
   }
   const vec3 mean=vec3(.683,.616,.55);
   float visible=1.-smoothstep(.81,3.493,lod);
   vec3 bone=mean;
   if(visible>.001)bone=weathering(P+(path-q)*.232,n,max(.0,lod+1.52),fat.gbr-.5);
   float mass=dot(bone,vec3(.286,.496,.218));
   float marbling=mass-.62;
   float cup=1.-smoothstep(.173,.459,mass);
   float rose=smoothstep(.052,.137,bone.b-bone.g)*smoothstep(.029,.122,bone.r-bone.g);
   // The fretted edge of a coralline mat grows over the exposed cups.
   float border=plate+.128*(sand.g-.5)+.168*(crust.x-.5)+.087*(calc.y-.5)+visible*(.127*marbling+.094*rose-.037*cup);
   float coating=smoothstep(.603,.706,border);
   float paleLip=1.-smoothstep(.004,.027,abs(border-.627));
   float lobes=1.-smoothstep(.004,.016,abs(border-.766));
   float chalky=1.-smoothstep(.121,.592,crust.x);
   float scrape=smoothstep(.661,.88,crust.y);
   float skeleton=fossil*.867;
   skeleton*=1.-.792*coating;
   float seam=1.-smoothstep(.0,.055,abs(.358-fat.b*.32-detail.r*.28-.174*detail.g+.052*sand.g));
   float filmGrain=.25*detail.g+.22*sand.b+.43*fat.g+.21*detail.b;
   float turf=smoothstep(.57,.788,filmGrain)*(.28+.72*ledge);
   vec3 lime=mix(vec3(.079,.047,.034),vec3(.474,.368,.253),chalk);
   lime=mix(lime,vec3(.071,.086,.046),.55*ledge*strata);
   lime=mix(lime,vec3(.63,.501,.36),.285*skeleton);
   vec3 algae=mix(vec3(.153,.028,.062),vec3(.497,.141,.179),strata);
   algae=mix(algae,vec3(.298,.071,.244),.78*smoothstep(.385,.662,sand.g));
   algae*=.92+.26*detail.b;
   algae+=vec3(.11,.046,.065)*smoothstep(.59,.76,marbling+.69*crust.y);
   vec3 c=mix(lime,algae,.814*coating);
   c=mix(c,c*vec3(.43,.652,.501),turf);
   c+=vec3(.161,.111,.095)*paleLip*(.44+.39*chalk);
   c+=vec3(.087,.042,.061)*lobes*fat.r;
   c*=.686+.263*detail.b+.34*sand.b;
   c*=1.-.726*holes;
   c*=1.-.369*pow(seam,3.)*smoothstep(.35,.57,detail.r);
   // Reduce skylight inside a pit, retain the chalk on the exposed rim.
   float pits=1.-smoothstep(.111,.38,crust.x);
   float strut=(calc.y-.5)*(.386+1.73*skeleton)+(.297+1.37*skeleton)*(calc.x-.461);
   c*=max(.021,1.+.725*(crust.x-.506)+.63*(crust.y-.5));
   c*=1.-.668*pits;
   c*=1.-.109*chalky;
   c=mix(c,vec3(.783,.636,.486),scrape*.734);
   float record=visible*(.471+.364*strata+.19*skeleton)*(1.-.534*coating);
   c*=max(.19,1.+fine*strut*(1.-.64*record));
   c*=mix(vec3(1.),clamp(bone*bone/vec3(.49,.406,.334),vec3(.064),vec3(2.09)),record);
   c*=1.-.451*cup*visible;
   c*=.38+.62*ao;
   float h=.0026*detail.b+.00132*sand.r+.00043*sand.b+.00173*coating-.004*holes+.00042*paleLip-.0011*seam;
   h+=record*(.000778*marbling-.00083*cup);
   n=relief(P,n,h);
   n=grainNormal(n,mac*(1.61-.48*coating)+micro*(.633+1.91*skeleton)*fine);
   return c;
 }
`;

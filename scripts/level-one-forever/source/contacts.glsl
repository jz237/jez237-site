// Half resolution, view-space ambient occlusion with a depth guide for upsampling.
// The range follows the physical size of the subject so the effect can run from
// the tip of a screw to the cliffs without outlining the skyline.
uniform sampler2D depthImage;
uniform vec2 pixelSize;
uniform vec4 photo;  // near, far, distance to film subject, full projected height
uniform float aspect,rotation;
uniform vec3 sunlight;
varying vec2 vUv;
float depthAt(vec2 q){
 float raw=textureLod(depthImage,q,0.).x;
 return photo.y*photo.x/(photo.y-raw*(photo.y-photo.x));
}
vec3 projectAt(vec2 q,float z){
 return vec3((q-.5)*vec2(aspect,1.)*z*(photo.w/photo.z),-z);
}
vec3 neighbor(vec2 q){return projectAt(q,depthAt(q));}
float ign(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 closer(vec3 a,vec3 b){return abs(a.z)<abs(b.z)?a:b;}
// Integrate light scattered down a sun ray through the actual tree / span
// silhouettes. Keep a depth guide and this light in spare channels of the AO pass.
float scatter(vec2 uv,float dist,float seed){
 vec2 s=sunlight.xy;
 float reach=length((s-uv)*vec2(aspect,1.));
 float strength=sunlight.z*(1.-smoothstep(.286,.964,reach));
 strength*=1.-smoothstep(.0,.24,max(max(-s.x,s.x-1.),max(-s.y,s.y-1.)));
 strength*=.17+.83*smoothstep(.91,1.82,dist/photo.z);
 if(strength<.013)return .0;
 float sum=.0;
 for(int i=0;i<RAYS;i++){
   float f=(float(i)+.17+.63*seed)/float(RAYS);
   vec2 t=mix(uv,s,f);
   float z=depthAt(t);
   float open=smoothstep(photo.z+.37,photo.z+27.,z);
   sum+=open*(1.38-.76*f);
 }
 return strength*pow(sum/float(RAYS),2.42)*(.63+.37*exp(-reach*6.));
}
void main(){
 vec2 uv=vUv;
 float z=depthAt(uv);
 // The coarse and fine parts interpolate independently in RGBA8. At
 // millimetre scale a single byte can hide a whole thread or a wing.
 float code=min(.9999,z*(.5/photo.z))*255.;
 float guide=floor(code)/255.,fine=fract(code);
 float shafts=scatter(uv,z,ign(floor(gl_FragCoord.yx)));
 if(z>=min(photo.y-.2,photo.z*2.45)){
   gl_FragColor=vec4(0.,guide,shafts,fine);return;
 }
 vec3 p=projectAt(uv,z);
 vec2 dx=vec2(pixelSize.x,0.),dy=vec2(0.,pixelSize.y);
 vec3 dpdx=closer(neighbor(uv+dx)-p,p-neighbor(uv-dx));
 vec3 dpdy=closer(neighbor(uv+dy)-p,p-neighbor(uv-dy));
 vec3 n=normalize(cross(dpdx,dpdy));
 float seed=fract(ign(floor(gl_FragCoord.xy))+rotation);
 float turn=6.2831853*seed;
 vec2 rotor=vec2(cos(turn),sin(turn));
 mat2 spin=mat2(-.737369,.67549,-.67549,-.737369);
 float radius=min(1.62,photo.w*.075);
 float shade=0.;
 float rf=radius*photo.z/(photo.w*z);
 for(int i=0;i<PROBES;i++){
   float fi=(float(i)+.62+.38*seed)/float(PROBES);
   vec2 stepVector=rotor*vec2(1./aspect,1.)*(rf*(fi*fi*.91+.025)+pixelSize.y);
   vec3 d=neighbor(uv+stepVector)-p;
   float dist2=dot(d,d);
   float cosine=max(0.,(dot(n,d)-radius*.0031)*inversesqrt(dist2+1.e-9)-.035);
   float range=max(0.,1.-dist2/(radius*radius));
   shade+=cosine*range*range;
   rotor=spin*rotor;
 }
 shade=clamp(shade*(2.18/float(PROBES)),0.,.88);
 // Trace a broad sky light over the tiny clearances between real surfaces.
 // Blur the penumbra with a different point on the light at each pixel.
 // A normal offset keeps engraving on the same plane from self-shadowing.
 if(photo.w<.245){
   float reach=radius*.974;
   vec3 from=p+n*(radius*.009+pixelSize.y*photo.w*.57);
   vec3 key=normalize(vec3(-.52,.73,.94)+vec3(rotor*.305,0.));
   float crest=0.;
   for(int j=0;j<12;j++){
     float f=(float(j)+.31+.61*seed)/12.;
     float delta=reach*(.027+.973*f*f);
     vec3 w=from+key*delta;
     vec2 at=.5+(w.xy/vec2(aspect,1.))*(-photo.z/(w.z*photo.w));
     float h=-w.z-depthAt(clamp(at,vec2(.0),vec2(1.)));
     float block=smoothstep(.0015,.034,h/radius)*(1.-smoothstep(.47,1.67,h/radius));
     crest=max(crest,block*(1.-.72*f*f));
   }
   float strength=1.-smoothstep(.126,.245,photo.w);
   shade+=strength*(1.-shade)*(.51*crest+.44*shade);
 }
 gl_FragColor=vec4(shade,guide,shafts,fine);
}

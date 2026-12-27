varying vec2 vUv;
uniform sampler2D front;
uniform sampler2D back;
uniform float frontKind;
uniform float backKind;
uniform float fade;
uniform float divider;
uniform float t;
uniform float aspect;
uniform vec2 pixel;
uniform vec2 centre;
uniform float grain;
uniform float bloom;
uniform vec4 photo;
uniform vec4 shutter;
uniform vec4 lensInfo;
uniform vec2 focusPoint;
uniform vec2 pixelSize;
uniform vec2 contactStep;
uniform sampler2D depthImage;
uniform sampler2D contactImage;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
// Luminance shoulder keeps warm metal highlights and the shadows below them.
vec3 film(vec3 color){
  vec3 c=max(vec3(0.),color);
  float peak=max(c.r,max(c.g,c.b));
  float knee=smoothstep(.66,5.,peak);
  c=mix(c,vec3(peak),knee*.23);
  c=(c*(1.89*c+.071))/(c*(1.93*c+.61)+.147);
  c=pow(clamp(c,0.,1.),vec3(.454545));
  float y=dot(c,vec3(.222,.702,.076));
  return mix(vec3(y),c,1.04);
}
float depthAt(vec2 uv){
  float d=textureLod(depthImage,uv,0.).x;
  return photo.y*photo.x/(photo.y-d*(photo.y-photo.x));
}
vec3 shadeAt(vec2 at,float z,float strength){
  vec4 pair=textureLod(contactImage,at,0.);
  float depth=pair.y+pair.a*(1./255.);
  float falloff=clamp(54.*photo.z/photo.w-63.,27.,1480.);
  float w=max(.001,1.-abs(depth-z)*falloff)*strength;
  return vec3(pair.x*w,w,pair.z*w);
}
vec2 occlusion(vec2 uv,float dist){
  float z=min(.9999,.5*dist/photo.z);
  vec2 dp=contactStep*.905;
  vec3 acc=shadeAt(uv,z,1.6);
  acc+=shadeAt(uv+vec2(dp.x,.0),z,1.);
  acc+=shadeAt(uv-vec2(dp.x,.0),z,1.);
  acc+=shadeAt(uv+vec2(.0,dp.y),z,1.);
  acc+=shadeAt(uv-vec2(.0,dp.y),z,1.);
  return acc.xz/acc.y;
}
float automaticPlane(float estimate){
  // Five fixed taps follow the surface under the centre of the view.
  // A median rejects gaps between the boots and thin intervening bars.
  vec2 mid=vec2(.5),dx=vec2(.078/aspect,0.),dy=vec2(0.,.059);
  float a=depthAt(mid-dx),b=depthAt(mid+dx);
  float c=depthAt(mid-dy),d=depthAt(mid+dy);
  float bottom=max(min(a,b),min(c,d)),top=min(max(a,b),max(c,d));
  float measured=clamp(depthAt(mid),min(bottom,top),max(bottom,top));
  float within=1.-smoothstep(.16,.39,abs(measured/estimate-1.));
  float strength=(1.-smoothstep(1.1,2.7,photo.w))*within;
  return mix(estimate,measured,.93*strength);
}
// Depth-guided lens. The aperture is closed during the crossing. Nearer
// edges stay in front of the defocused background when looking around.
vec3 focusSample(sampler2D src,vec2 uv,float dist,vec3 original,out float defocus){
  float focus=lensInfo.z;
  if(lensInfo.w>.5)focus=depthAt(focusPoint);
  else if(photo.w<2.7)focus=automaticPlane(focus);
  // The whole visitor spans just a few millimetres of depth. Scale the
  // focus tolerance with its projection, independent of screen resolution.
  float macro=1.-smoothstep(.038,.133,photo.w);
  float threshold=mix(lensInfo.w>.5?.013:.065,lensInfo.w>.5?.002:.009,macro);
  float coc=max(0.,abs(1.-focus/dist)-threshold);
  float radius=lensInfo.y*min(coc,.86);
  float px=radius/pixelSize.y;
  defocus=smoothstep(.68,5.5,px);
  if(px<.66)return original;
  vec2 dir=shutter.yz;
  mat2 spiral=mat2(-.737369,.67549,-.67549,-.737369);
  float lod=max(0.,log2(px*.369));
  // A pin-sharp copy in every sample leaves strands of distant grass
  // across an otherwise soft sky. Fade the centre ray as the iris opens.
  float weight=mix(.33,.003,defocus);
  vec3 accum=original*weight;
  for(int i=0;i<12;i++){
    vec2 where=uv+dir*vec2(1./aspect,1.)*radius*sqrt((float(i)+.55)/12.);
    float other=depthAt(where);
    float fraction=(other-focus)/max(.001,min(dist-focus,focus*.64));
    float w=dist>focus?smoothstep(.035,.46,fraction):1.;
    // Once both surfaces are behind the focus plane, let the bokeh
    // overlap instead of outlining each individual blade or needle.
    w=mix(w,1.,smoothstep(.18,.57,min(other,dist)/focus-1.));
    float safe=1.-smoothstep(.1,.32,abs(dist-other)/max(1.,dist));
    safe=max(safe,smoothstep(.09,.45,min(dist,other)/focus-1.));
    vec3 sampleColor=textureLod(src,where,lod*(.18+.82*safe)).rgb;
    w*=1.+.41*min(2.,dot(sampleColor,vec3(.27,.61,.12)));
    accum+=min(sampleColor,vec3(6.))*w;
    weight+=w;
    dir=spiral*dir;
  }
  return mix(original,accum/weight,smoothstep(.65,1.7,px));
}
vec3 paint(sampler2D source,vec2 uv,float j){
  vec3 c=texture2D(source,uv).rgb;
  if(j<2.5)return c;
  if(j<3.5){
    vec3 a=pow(max(vec3(0.),c),vec3(.47));
    float d=hash(floor(uv*vec2(604.*aspect,604.)));
    return floor(a*31.+d)/31.;
  }
  float visibility=1.;
  if(lensInfo.x>.5){
    float dist=depthAt(uv);
    float defocus=0.;
    if(lensInfo.y>.0001)c=focusSample(source,uv,dist,c,defocus);
    vec2 light=occlusion(uv,dist);
    float ao=light.x*(1.-defocus);
    float foreground=1.-smoothstep(photo.z,photo.z*2.13,dist);
    visibility=1.-min(.75,ao*(.74+.17*foreground));
    c*=vec3(visibility,mix(visibility,1.,.045),mix(visibility,1.,.105));
    c+=vec3(.139,.093,.042)*light.y*(1.-defocus*.83);
  }
  if(bloom>.5){
    vec3 nearGlow=max(vec3(0.),textureLod(source,uv,2.15).rgb-.88);
    vec3 middle=max(vec3(0.),textureLod(source,uv,4.1).rgb-.69);
    vec3 wide=max(vec3(0.),textureLod(source,uv,6.).rgb-.49);
    c+=nearGlow*.088+middle*.117+wide*vec3(.135,.124,.11);
  }
  float l=length((uv-.5)*vec2(.97,1.02));
  c*=1.-smoothstep(.27,.78,l)*.32;
  c+=vec3(.0018,.0039,.006);
  vec3 o=film(c*.91);
  o+=(hash(uv*vec2(1680.,1040.)+fract(t))-.5)*grain;
  return o;
}
void main(){
 vec2 uv=vUv;
 vec3 c=paint(front,uv,frontKind);
 if(fade>.00001){
   vec2 coord=vec2(uv.x,uv.y/aspect);
   float block=1./(frontKind<1.?75.:132.);
   float h=hash(floor(coord/block));
   float j=frontKind<1.5?floor(uv.y*85.)/85.:uv.y;
   float x=uv.x+(j-.5)*.123+sin(uv.y*5.+t*1.62)*.026;
   float k=(fade*1.32-.16)-x+(h-.5)*.112;
   if(divider>=0.){
     float ink=hash(floor(coord*191.));
     k=(divider-uv.x)*4.2+(ink-.5)*.043;
   }
   vec3 d=paint(back,uv,backKind);
   float f=smoothstep(-.034,.034,k);
   c=mix(c,d,f)+vec3(.94,.85,.58)*(.48*exp(-abs(k)*152.)+.047*exp(-abs(k)*14.));
 }
 // Integrate exposure in linear light in the high precision buffer.
 gl_FragColor=vec4(shutter.w>0.?c*c:c,shutter.x);
}

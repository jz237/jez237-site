uniform sampler2D uField,uUV,uCatalog,uStars,uUnresolved;
uniform sampler2D uCaps,uPolar;
uniform int uCapWidth,uSlots;
uniform float uCapSpan;
uniform vec3 uCenters[4];
vec3 starDirection(vec2 q){
  vec3 xyz=vec3(q.x,1.-abs(q.x)-abs(q.y),q.y);
  xyz.xz+=(1.-2.*step(vec2(0.),xyz.xz))*max(0.,-xyz.y);
  return normalize(xyz);
}
vec4 pointFlux(vec2 st,vec2 gx,vec2 gy,float c,vec3 n,vec3 nx,vec3 ny){
  vec4 mean=vec4(0.);
  vec2 cells=vec2(896.,448.);
  bool polar=c<.385;
  if(c>.385)mean=textureGrad(uCatalog,st,gx,gy);
  if(c<.465){
    // Stereographic projection is conformal. Divide the two projected
    // pixel axes by the same local magnification when filtering stars.
    float k=2./(1.+abs(n.y));
    vec2 plane=n.xz*k;
    vec2 cap=(plane/uCapSpan+.5)*vec2(.5,1.)+vec2(n.y>0.?.5:0.,0.);
    vec2 span=vec2(2.,1.)*uCapSpan/k;
    vec2 x=(nx.xz-.5*plane*sign(n.y)*nx.y)/span;
    vec2 y=(ny.xz-.5*plane*sign(n.y)*ny.y)/span;
    mean=mix(textureGrad(uCaps,cap,x,y),mean,smoothstep(.385,.465,c));
    if(polar){
      st=cap;
      cells=vec2(2.,1.)*float(uCapWidth);
    }
  }
  // The chart only locates the source. Evaluate the point spread
  // function in one angular tangent plane on both sides of a seam.
  vec3 right=normalize(cross(abs(n.y)<.8?vec3(0.,1.,0.):vec3(1.,0.,0.),n));
  vec3 up=cross(n,right);
  vec2 dx=vec2(dot(nx,right),dot(nx,up)),dy=vec2(dot(ny,right),dot(ny,up));
  float pixel=max(length(dx),length(dy));
  float blend=smoothstep(.0012,.0025,pixel);
  if(blend>.999)return mean;
  vec4 sum=vec4(0.);
  for(int k=0;k<min(4,uLimit);k++){
    vec3 axis=uCenters[k];
    if(dot(n,axis)<.96)continue;
    vec3 r=normalize(cross(vec3(0.,1.,0.),axis)),u=cross(axis,r);
    vec2 xy=vec2(dot(n,r),dot(n,u))/dot(n,axis);
    float w=1.-smoothstep(.15,.177,max(abs(xy.x),abs(xy.y)));
    vec2 tile=vec2(float(k%2),float(k/2));
    vec2 p=.5*(tile+.5+xy/.36);
    sum+=w*textureGrad(uUnresolved,p,vec2(dot(nx,r),dot(nx,u))/.72,vec2(dot(ny,r),dot(ny,u))/.72);
  }
  vec2 cell=floor(st*cells)+.5;
  // Convolve an unresolved disk with the local, anisotropic footprint
  // of one pixel. Flux follows the inverse determinant of the sky map.
  float a=dot(vec2(dx.x,dy.x),vec2(dx.x,dy.x))*.32;
  float b=dot(vec2(dx.y,dy.y),vec2(dx.y,dy.y))*.32;
  float ab=.32*(dx.x*dx.y+dy.x*dy.y);
  for(int i=-1;i<min(uLimit,2);i++)for(int j=-1;j<min(uLimit,2);j++){
    vec2 key=cell+vec2(float(i),float(j));
    for(int k=0;k<(polar?uSlots:1);k++){
      vec4 star=polar?texelFetch(uPolar,ivec2(key)+ivec2(0,k*uCapWidth),0):
          textureLod(uStars,key/cells,0.);
      if(star.z==0.)break;
      vec3 delta=starDirection(star.xy)-n;
      vec2 d=vec2(dot(delta,right),dot(delta,up));
      float spread=sq(.000061+.000028*sqrt(star.z));
      float det=(a+spread)*(b+spread)-ab*ab;
      float q=((b+spread)*d.x*d.x-2.*ab*d.x*d.y+(a+spread)*d.y*d.y)/max(1.e-20,det);
      if(q<=24.){
        float energy=star.z*sq(TAU/4096.)/(TAU*sqrt(max(1.e-20,det)));
        float psf=exp(-.5*q)+.012*exp(-.17*q);
        sum[int(star.w)%4]+=energy*psf;
      }
      if(star.w<4.)break;
    }
  }
  return mix(sum,mean,blend);
}
uniform mat3 uPatch;
uniform float uPulse;
uniform bool uTrue,uGrid;
// At r=52 the two equatorial cusps of the primary critical curve
// map to 169.87128 and 169.87602 degrees. A finite emitter straddles
// both. Its shape in the image is entirely a property of the incoming ray.
vec3 bentStar(vec3 n,float g,float pixel) {
  const vec3 pos=vec3(-.98442242,.17581953,0.);
  float r=distance(n,pos), radius=.0039;
  float width=max(.00008,pixel*.67);
  if(r>.06+pixel)return vec3(0.);
  float ball=(1.-smoothstep(radius-width,radius+width,r))*
      min(1.,sq(radius/max(.0001,width)));
  float limb=.64+.36*sqrt(sat(1.-sq(r/radius)));
  float corona=.0036*exp2(-abs(r-radius)*288.)+.000014*exp2(-r*46.);
  return planck(g*14100.)*(1.13*ball*limb+corona);
}
vec3 skyLight(vec3 n,float g,vec3 dnX,vec3 dnY,float emission){
  vec3 v=uPatch*n;
  vec3 dx=uPatch*dnX,dy=uPatch*dnY;
  float c=max(.005,length(v.xz));
  vec2 st=vec2(atan(v.x,v.z)/TAU,asin(clamp(v.y,-1.,1.))/PI)+.5;
  vec3 du=vec3(v.z,0.,-v.x)/(TAU*c*c), dv=vec3(-v.x*v.y,c*c,-v.z*v.y)/(PI*c);
  vec2 gx=vec2(dot(dx,du),dot(dx,dv)),gy=vec2(dot(dy,du),dot(dy,dv));
  vec4 opt=textureGrad(uField,st,gx,gy);
  vec4 lines=textureGrad(uUV,st,gx,gy);
  vec4 starlight=pointFlux(st,gx,gy,c,v,dx,dy);
  // Extra detail on a magnified section of the gas. Every physical
  // filament shares the same angular coordinates at every frequency.
  vec3 gasSpace=v*226.+rnd(v*53.).xyz*1.18;
  float freq=max(length(dx),length(dy));
  float textureFine=(noise3(gasSpace)-.5)*(1.-smoothstep(.002,.006,freq));
  float textureDust=(noise3(gasSpace*3.7)-.5)*(1.-smoothstep(.0008,.0019,freq));
  float cirrus=(noise3(gasSpace*.49)-.5)*.9+textureFine*.68+textureDust*.43;
  float fil=exp2(cirrus*1.93);
  opt*=fil;
  lines.xy*=fil;
  lines.zw*=sqrt(fil);
  float g4=sq(sq(g));
  vec3 ionized=opt.x*lineXYZ(656.3,g)*.86+opt.y*lineXYZ(500.7,g)*.44+
    opt.z*lineXYZ(486.1,g)*.36+opt.w*lineXYZ(672.,g)*.6+
    lines.x*lineXYZ(279.8,g)*1.3+lines.y*lineXYZ(154.9,g)*5.;
  vec3 diffuse=lines.z*planck(g*4800.)*.060+lines.w*planck(g*25200.)*.00084;
  vec3 gas=diffuse+.026*g4*ionized+rampart(v,g,freq)+island(v,g,freq);
  vec3 stars=starlight.x*planck(g*3550.)*6.4+starlight.y*planck(g*5600.)*.67+
    starlight.z*planck(g*8900.)*.093+starlight.w*planck(g*22500.)*.0078;
  // The two emitting caps are disjoint. Evaluate only the candidate
  // on this ray, sharing the photosphere and gas-bridge calculation.
  vec3 primary=normalize(vec3(-.23,.0895,1.));
  vec3 second=normalize(vec3(-.665,-.09,1.));
  bool first=dot(v,primary)>.98;
  float orbit=first?TAU*(emission+356.42)/65.39:TAU*(emission-1.71)/37.4;
  float background;
  vec3 binary=closePair(v,first?primary:second,orbit,first?1.:.472,g,freq,first,background);
  vec3 events=breakout(v,normalize(vec3(.123,-.10,1.)),emission+358.23,g,freq,.89);
  events+=breakout(v,normalize(vec3(-.117,-.067,1.)),emission+4.84,g,freq,.52);
  gas+=spiralJets(v,g,freq,emission);
  float b=length(v.xy);
  float pulsar=(v.z>0.?exp2(-sq(b/.00119))*65.+.18*exp2(-b/.005):0.);
  vec2 poles=rot(.58)*v.xy;
  float jets=v.z>0.?fall(abs(poles.y)/.0104)*bell(poles.x/(.00038+.042*abs(poles.y))):0.;
  vec3 pulse=planck(g*30500.)*(.033*pulsar*(.086+uPulse)+.058*jets*(.012+uPulse));
  vec3 xyz=background*((uTrue?.08:1.)*gas+(uTrue?.21:1.)*(stars+events)+pulse+bentStar(n,g,freq))+binary;
  if(uGrid){
    vec2 grid=st*vec2(24.,12.);
    vec2 width=abs(fract(grid-.5)-.5)/max((abs(gx)+abs(gy))*vec2(24.,12.),vec2(.0002));
    xyz+=vec3(.18,.21,.23)*(1.-sat(min(width.x,width.y)));
  }
  return displayGamut(xyz);
}

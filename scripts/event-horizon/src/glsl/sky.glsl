uniform sampler2D uField,uUV,uCatalog,uStars,uUnresolved;
uniform vec3 uCenters[4];
vec4 pointFlux(vec2 st,vec2 gx,vec2 gy,float c,vec3 n,vec3 nx,vec3 ny){
  vec4 mean=textureGrad(uCatalog,st,gx,gy);
  vec2 scale=vec2(TAU*c,PI);
  vec2 dx=scale*gx,dy=scale*gy;
  float pixel=max(length(dx),length(dy));
  float blend=smoothstep(.0012,.0025,pixel);
  if(blend>.999 || c<.18)return mean;
  vec4 sum=vec4(0.);
  for(int k=0;k<4;k++){
    vec3 axis=uCenters[k];
    if(dot(n,axis)<.96)continue;
    vec3 r=normalize(cross(vec3(0.,1.,0.),axis)),u=cross(axis,r);
    vec2 xy=vec2(dot(n,r),dot(n,u))/dot(n,axis);
    float w=1.-smoothstep(.15,.177,max(abs(xy.x),abs(xy.y)));
    vec2 tile=vec2(float(k%2),float(k/2));
    vec2 p=.5*(tile+.5+xy/.36);
    sum+=w*textureGrad(uUnresolved,p,vec2(dot(nx,r),dot(nx,u))/.72,vec2(dot(ny,r),dot(ny,u))/.72);
  }
  const vec2 cells=vec2(896.,448.);
  vec2 cell=floor(st*cells)+.5;
  // Convolve an unresolved disk with the local, anisotropic footprint
  // of one pixel. Flux follows the inverse determinant of the sky map.
  float a=dot(vec2(dx.x,dy.x),vec2(dx.x,dy.x))*.32;
  float b=dot(vec2(dx.y,dy.y),vec2(dx.y,dy.y))*.32;
  float ab=.32*(dx.x*dx.y+dy.x*dy.y);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec4 star=textureLod(uStars,(cell+vec2(float(i),float(j)))/cells,0.);
    if(star.z==0.)continue;
    vec2 d=star.xy-st;
    d.x-=round(d.x);
    d*=scale;
    float spread=sq(.000061+.000028*sqrt(star.z));
    float det=(a+spread)*(b+spread)-ab*ab;
    float q=((b+spread)*d.x*d.x-2.*ab*d.x*d.y+(a+spread)*d.y*d.y)/max(1.e-20,det);
    if(q>24.)continue;
    float energy=star.z*sq(TAU/4096.)/(TAU*sqrt(max(1.e-20,det)));
    float psf=exp(-.5*q)+.012*exp(-.17*q);
    int channel=int(star.w);
    sum[channel]+=energy*psf;
  }
  return mix(sum,mean,max(blend,1.-smoothstep(.18,.44,c)));
}
uniform mat3 uPatch;
uniform float uPulse;
uniform bool uTrue,uGrid;
vec3 twin(vec3 n,float g,vec3 star,float size,float T){
  float r=distance(n,star)/size;
  float mu=sqrt(sat(1.-r*r));
  float surface=.84;
  float spicules=1.;
  if(r<2.){
    vec3 p=(n-star)/size;
    vec3 q=vec3(p*11.+rnd(n*1240.).xyz);
    float cell=wisp(q);
    float thread=wisp(q*4.2+cell*2.);
    float spot=smoothstep(.18,.4,wisp(p*3.1)+cell*.36);
    surface=clamp(.84+cell*.69+thread*.47+.35*wisp(n*16020.),.32,1.29)*(1.-.55*spot);
    spicules=exp2(1.45*cell+1.24*thread);
  }
  float disk=(1.-smoothstep(.948,1.055,r))*(.21+.79*mu)*surface;
  float corona=.081*exp2(-max(0.,r-1.)*2.1)+.007*exp2(-r*.41);
  return planck(g*T)*(disk+corona*mix(1.,spicules,1.-smoothstep(1.38,2.,r)));
}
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
vec3 skyLight(vec3 n,float g,vec3 dnX,vec3 dnY){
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
  vec3 orange=normalize(vec3(-.253,.096,1.));
  vec3 blue=normalize(vec3(-.207,.083,1.));
  vec3 delta=blue-orange;
  float m=sat(dot(v-orange,delta)/dot(delta,delta));
  vec3 gasArc=mix(orange,blue,m)+vec3(0.,.024*m*(1.-m),0.);
  float bridge=exp2(-sq(distance(v,gasArc)/(.0017+.023*sq(m-.52))));
  if(bridge>.002){
    vec3 q=v*vec3(340.,1490.,515.);
    float lane=wisp(q+1.46*rnd(q*.57).xyz);
    float wire=wisp(q*3.5+lane);
    bridge*=exp2(3.27*lane+2.13*wire)*(.5+.5*bell((m-.47)*2.6));
  }
  float screen=min(distance(v,orange)/.00865,distance(v,blue)/.00496);
  float background=smoothstep(.95,1.04,screen);
  vec3 binary=twin(v,g,orange,.00865,3810.)*364.+twin(v,g,blue,.00496,18400.)*1.83+
      planck(g*8400.)*.67*bridge*mix(.34,1.,background);
  // A small, hot chromosphere stays visible to a receding observer.
  binary+=planck(g*5990.)*11.*exp2(-sq(distance(v,orange)/.0061));
  float b=length(v.xy);
  float pulsar=(v.z>0.?exp2(-sq(b/.00119))*65.+.18*exp2(-b/.005):0.);
  vec2 poles=rot(.58)*v.xy;
  float jets=v.z>0.?fall(abs(poles.y)/.0104)*bell(poles.x/(.00038+.042*abs(poles.y))):0.;
  vec3 pulse=planck(g*30500.)*(.033*pulsar*(.086+uPulse)+.058*jets*(.012+uPulse));
  vec3 xyz=background*((uTrue?.08:1.)*gas+(uTrue?.21:1.)*stars+pulse+bentStar(n,g,freq))+binary;
  if(uGrid){
    vec2 grid=st*vec2(24.,12.);
    vec2 width=abs(fract(grid-.5)-.5)/max((abs(gx)+abs(gy))*vec2(24.,12.),vec2(.0002));
    xyz+=vec3(.18,.21,.23)*(1.-sat(min(width.x,width.y)));
  }
  return displayGamut(xyz);
}

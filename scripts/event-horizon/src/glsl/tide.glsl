// The stellar experiment uses the same equatorial ray events as the
// photosphere. Each event queries an independent grid of timelike
// geodesics at its *own* retarded Kerr-Schild time.
uniform sampler2D uTissue;
uniform bool uBaseDisk;
const float stellarR=.063325531;
const int rowEnd=1868;
vec4 tdGet(int i,int row){
  return texelFetch(uTissue,ivec2(i,row),0);
}
vec4 tdParcel(int i,int row,float s){
  vec4 a=tdGet(i,row),b=tdGet(i,row+1);
  vec2 v=mix(a.zw,b.zw,s);
  vec2 d=b.xy-a.xy;
  // Hermite interpolation over 0.5 M, with coordinate velocities.
  vec2 p=a.xy+s*(d*s*(3.-2.*s)+.5*(1.-s)*((1.-s)*a.zw-s*b.zw));
  return vec4(p,v);
}
float tdHeat(int i,int row,float s){
  int c=258+i/4, j=i%4;
  return mix(tdGet(c,row)[j],tdGet(c,row+1)[j],s);
}
bool tdInside(int i,int row,vec2 xy,float pad){
  vec4 box=tdGet(i,row);
  return all(greaterThanEqual(xy,box.xy-pad))&&all(lessThanEqual(xy,box.zw+pad));
}
struct TDFrame{mat2 lift;vec2 ell;vec2 p;float f;float E;};
TDFrame tdBasis(vec4 hit,Constants j){
  float a=uHole.x,r=length(hit.xy),R=sqrt(r*r+a*a);
  vec2 rad=hit.xy/r,tanDir=vec2(-rad.y,rad.x);
  mat2 lift=(r/R)*outerProduct(rad,rad)+(R/r)*outerProduct(tanDir,tanDir);
  vec2 ell=(r*rad-a*tanDir)/R;
  float b=ksFactor(1./r,hit.w,j);
  float kt=j.E+2.*b/r;
  float angular=(j.L-a*j.E+a*b)/(r*r)-a*hit.w/(R*R);
  vec2 k=rad*(hit.w*r/R)+tanDir*(angular*R);
  vec2 p=k+ell*(2./r)*(kt+dot(ell,k));
  return TDFrame(lift,ell,p,2./r,j.E);
}
// Physical screen distance at emission. Project the displacement onto
// the two-plane orthogonal to both photon and emitter. The contractions
// also give the Doppler and gravitational shift without a colour ramp.
mat2 tdProject(TDFrame m,vec2 velocity,out float g){
  vec2 v=m.lift*velocity;
  float b=1.+dot(m.ell,v);
  float norm=1.-dot(v,v)-m.f*b*b;
  if(norm<=0.||m.E<=dot(m.p,v)){g=0.;return mat2(1.);}
  float ut=inversesqrt(norm);
  g=1./(ut*(m.E-dot(m.p,v)));
  vec2 u=ut*(v+m.f*b*m.ell);
  vec2 n=g*m.p-u;
  mat2 h=mat2(1.)+m.f*outerProduct(m.ell,m.ell)+outerProduct(u,u)-outerProduct(n,n);
  return m.lift*h*m.lift;
}
struct TDFilament{
  float rho;
  float shift;
  float q;
  float heated;
  float stretch;
  float radius;
  vec2 offset;
};
void tdPiece(int i,int nextI,vec4 p,vec4 endP,TDFrame m,vec2 xy,int row,float s,float fp,inout TDFilament best){
  // No straight interpolation across the capture separatrix.
  if(i==63&&row>433)return;
  if(length(p.xy)<=uHole.y&&length(endP.xy)<=uHole.y)return;
  vec2 delta=endP.xy-p.xy;
  float d2=dot(delta,delta);
  float u=sat(dot(xy-p.xy,delta)/max(1.e-18,d2));
  vec4 parcel=mix(p,endP,u);
  if(length(parcel.xy)<uHole.y)return;
  float g;
  mat2 plane=tdProject(m,parcel.zw,g);
  if(g<=0.)return;
  u=sat(dot(xy-p.xy,plane*delta)/max(1.e-19,dot(delta,plane*delta)));
  parcel=mix(p,endP,u);
  vec2 center=parcel.xy;
  float r=mix(length(p.xy),length(endP.xy),u);
  if(d2>.00002)center*=r/length(center);
  vec2 off=xy-center;
  float distanceSq=max(0.,dot(off,plane*off));
  float qa=tdGet(i,rowEnd+1).x,qb=tdGet(nextI,rowEnd+1).x;
  float q=mix(qa,qb,u);
  float density=sqrt(max(.001,1.-q*q));
  float heat=mix(tdHeat(i,row,s),tdHeat(nextI,row,s),u);
  float stretch=sqrt(d2)/max(1.e-7,(qb-qa)*stellarR);
  float width=stellarR*(.51+.49*inversesqrt(max(1.,stretch)));
  width*=mix(.57,1.,density)*(1.+2.13*log2(1.+min(heat,6.)));
  float rho=distanceSq/(width*width+fp*fp);
  if(rho<best.rho)best=TDFilament(rho,g,q,heat,stretch,width,off);
}
// Hot gas left by the second crossing. The ten tracer packets
// represent successive points on one swept shock, not ten flashes.
vec4 tdWind(TDFrame m,vec2 xy,float t,int row,float s,float fp){
  if(t<752.||!tdInside(418,row,xy,3.85))return vec4(0.);
  float best=100.,age=0.,shift=0.,abscissa=0.;
  vec4 a=tdParcel(408,row,s);
  float width=.08;
  vec2 offset=vec2(0.);
  for(int k=0;k<min(9,uLimit);k++){
    float ta=tdGet(408+k,rowEnd+1).x;
    float tb=tdGet(409+k,rowEnd+1).x;
    if(t<ta)break;
    bool front=t<tb;
    vec4 b=front?tdGet(409+k,row+1):tdParcel(409+k,row,s);
    vec2 diff=b.xy-a.xy;
    float f=sat((t-ta)/(tb-ta));
    float x=clamp(dot(xy-a.xy,diff)/max(1.e-8,dot(diff,diff)),0.,f);
    float g;
    mat2 H=tdProject(m,mix(a.zw,b.zw,x),g);
    x=clamp(dot(xy-a.xy,H*diff)/max(1.e-8,dot(diff,H*diff)),0.,f);
    float r=mix(length(a.xy),length(b.xy),x);
    vec2 off=xy-r*normalize(a.xy+x*diff);
    float d=max(0.,dot(off,H*off));
    if(g>0.&&d<best){
      best=d;offset=off;
      age=t-mix(ta,tb,x);shift=g;abscissa=float(k)+x;
      width=.056+.95*(1.-exp2(-age*.146));
    }
    a=b;
  }
  if(best>12.*(width*width+fp*fp)||shift<=0.)return vec4(0.);
  float r=length(xy);
  vec2 radial=xy/r;
  vec2 tangent=vec2(-radial.y,radial.x);
  float u=dot(offset,radial)/width;
  float h=sqrt(best/(width*width+fp*fp));
  float v=abscissa+.7*dot(offset,tangent);
  // Cooling clumps expand around the moving centerline. Structure is
  // advected in packet coordinates with no modification of the ray.
  vec3 p=vec3(v*1.47,u*1.1,age*.072);
  float coarse=wisp(p);
  vec3 curl=rnd(p*1.76+coarse).xyz-.5;
  float cloud=wisp(3.2*p+1.6*curl);
  float gas=neb(7.2*p+cloud*3.23+3.*curl)-.506;
  float fine=wisp(31.*p+cloud*3.6+gas*2.2)*(1.-smoothstep(.022,.18,fp/width));
  float q=coarse*.97+cloud*.92+gas*.71+fine*.54;
  float envelope=bell(h*1.68*clamp(1.-.97*q,.54,1.76))*(1.-smoothstep(2.5,3.4,h));
  float compression=bell((h-.87-.51*q)*6.4);
  float ions=exp2(5.22*q)*envelope;
  float T=shift*(6200.+13100.*exp2(-age*.112))*clamp(1.+.52*q,.61,1.48);
  float cooling=exp2(-.082*age)*smoothstep(.0,.68,t-752.);
  float weight=cooling*width/sqrt(width*width+fp*fp);
  vec3 emission=planck(T)*(.022*ions+.009*compression*ions);
  emission+=planck(.67*T)*(.21*compression+.098)*ions;
  return vec4(displayGamut(emission)*weight,sat(.89*ions*weight));
}
vec4 tdLight(vec4 hit,Constants j,float footprint) {
  if(hit.z>=0.)return vec4(0.);
  float t=uHole.w+hit.z;
  if(t< -60.||t>=874.)return vec4(0.);
  vec2 xy=hit.xy;
  float r=length(xy);
  if(r<=uHole.y||r>33.)return vec4(0.);
  float at=2.*(t+60.);
  int row=int(floor(at));
  float s=fract(at);
  float fp=min(1.,footprint*r*.235);
  float pad=1.09+fp*1.7;
  bool nearby=tdInside(407,row,xy,pad);
  if(!nearby&&t<752.)return vec4(0.);
  TDFrame m=tdBasis(hit,j);
  vec4 wind=tdWind(m,xy,t,row,s,fp);
  if(!nearby)return wind;
  vec4 center=tdParcel(257,row,s);
  vec2 v=xy-center.xy;
  float centralG;
  mat2 plane=tdProject(m,center.zw,centralG);
  TDFilament closest=TDFilament(1.e8,1.,0.,0.,1.,stellarR,v);
  // The initial stellar ball becomes a tube as the elements separate.
  // Traverse coarse to fine, rejecting all but nearby worldline segments.
  // A projected ellipsoid resolves the early photosphere as one
  // continuous surface. Its long axis is the integrated rest diameter.
  // Hand over to the bent tube once curvature becomes significant.
  float deform=smoothstep(118.,146.,t);
  if(deform>0.){
    for(int g=0;g<min(4,uLimit);g++){
      if(!tdInside(403+g,row,xy,pad))continue;
      for(int h=g*4;h<g*4+min(4,uLimit);h++){
        if(!tdInside(387+h,row,xy,pad))continue;
        for(int k=h*4;k<h*4+min(4,uLimit);k++){
          if(!tdInside(323+k,row,xy,pad))continue;
          vec4 a=tdParcel(k*4,row,s);
          for(int i=k*4;i<k*4+min(4,uLimit);i++){
            vec4 b=tdParcel(i+1,row,s);
            tdPiece(i,i+1,a,b,m,xy,row,s,fp,closest);
            a=b;
          }
        }
      }
    }
  }
  if(deform<1.){
    vec2 halfChord=.5*(tdParcel(256,row,s).xy-tdParcel(0,row,s).xy);
    float stretch=max(1.,length(m.lift*halfChord)/stellarR);
    float radius=stellarR*(.51+.49*inversesqrt(stretch));
    float det=sqrt(max(0.,determinant(plane)));
    mat2 screen=(plane+mat2(det))*inversesqrt(max(1.e-7,plane[0][0]+plane[1][1]+2.*det));
    vec2 diam=screen*halfChord;
    vec2 axis=normalize(diam);
    vec2 disp=screen*v;
    float visible=sat(dot(diam,diam)/sq(stretch*stellarR));
    float len=sqrt(mix(radius*radius,sq(stretch*stellarR),visible));
    float along=dot(disp,axis);
    vec2 transverse=disp-axis*along;
    float depth=along/len;
    float surface=dot(transverse,transverse)/(sq(radius)+fp*fp)+sq(along)/(sq(len)+fp*fp);
    closest.rho=mix(surface,closest.rho,deform);
    closest.shift=mix(centralG,closest.shift,deform);
    closest.offset=mix(transverse+axis*depth*radius,closest.offset,deform);
    closest.q=mix(clamp(depth,-1.,1.),closest.q,deform);
    closest.stretch=mix(stretch,closest.stretch,deform);
    closest.radius=mix(radius,closest.radius,deform);
  }
  float u=sqrt(closest.rho);
  if(u>4.3)return wind;
  float compress=pow(26.634/max(2.,r),.762);
  float shock=log2(1.+closest.heated);
  float R=closest.radius,g=closest.shift;
  float vis=R/sqrt(R*R+fp*fp);
  float limb=sqrt(sat(1.-u*u));
  vec2 rel=closest.offset/R;
  float q=closest.q;
  vec3 coord=vec3(rel,t*.017+limb*.48);
  if(t>90.){
    vec2 axis=vec2(-xy.y,xy.x)/r;
    coord=mix(coord,vec3(dot(axis,rel),dot(xy/r,rel),q*(1.+8.*smoothstep(108.,175.,t))+t*.023+limb*.47),smoothstep(90.,156.,t));
  }
  // Resolve smaller, advected structure in the highly stretched tails.
  vec2 drift=xy-closest.offset;
  float elongation=smoothstep(11.,160.,closest.stretch);
  float irregular=wisp(vec3(drift,1.6*q)*2.15+vec3(0.,0.,t*.047))*elongation;
  coord.xy+=.42*vec2(irregular,-irregular);
  coord.z+=elongation*dot(drift,vec2(.93,.62));
  float wide=wisp(coord*2.63);
  float plasma=wisp(coord*9.31+wide*1.9)*(1.-smoothstep(.03,.29,fp/R));
  float fine=wisp(coord*33.4+plasma*2.72)*(1.-smoothstep(.01,.09,fp/R));
  // Corrugated convection cells and narrow dark intergranular lanes.
  float cell=neb(coord*16.9+wide*3.1+plasma*1.42)-.49;
  float fold=bell((cell+.078)*12.)*(1.-smoothstep(.041,.31,fp/R));
  float boiling=wide*.76+plasma*.65+fine*.53-.171*fold+.72*irregular;
  float limbWidth=clamp(.015+1.14*fp/R,.023,.97);
  float eddies=(.042+.59*deform)*boiling;
  float ball=1.-smoothstep(1.-limbWidth,1.+limbWidth,u-eddies);
  float gas=bell(max(0.,u-1.)*2.23);
  float thread=bell((u-.76+.31*boiling)*7.)*(.23+.64*deform);
  float activity=exp2(5.5*boiling);
  float heat=1.+mix(1.19,.21,smoothstep(1.,3.6,compress))*min(1.,shock)+.04*max(0.,shock-1.);
  float temperature=mix(3170.,3480.,deform)*compress*heat*clamp(1.+.43*boiling,.64,1.54);
  float stretch=max(1.,closest.stretch);
  float density=pow(stretch,-.106)*mix(1.,sqrt(max(.021,1.-q*q)),deform);
  float power=vis*density*(uTrue?1.:2.71)*exp2(-1.49*max(0.,compress-2.16)*smoothstep(40.,890.,stretch)+.57*irregular);
  vec3 source=planck(g*temperature)*power*(ball*(.15+.85*limb)*(.6+.38*activity)+.039*gas*activity+thread*.35);
  float veil=bell(u/(1.52+.21*shock));
  source+=planck(g*temperature*1.48)*power*veil*(.00085+.0023*shock)*activity;
  float alpha=vis*(ball+.035*gas)*mix(1.,.97*sqrt(density),deform);
  float boundary=1.-smoothstep(2.84,4.23,u);
  return wind+(1.-wind.a)*vec4(displayGamut(source),sat(alpha))*boundary;
}

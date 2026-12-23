// A spherically distributed gas field. These two targets contain emission
// measures for six narrow lines and two continua, never display colours.
layout(location=0) out vec4 optical;
layout(location=1) out vec4 ultraviolet;
float peak(vec3 n,vec3 axis,float radius){
  vec3 x=n-normalize(axis);
  return exp2(-dot(x,x)/(radius*radius));
}
vec2 galaxy(vec3 n,vec3 axis,float size,float tilt) {
  vec3 ex=normalize(cross(vec3(0.,1.,0.),axis)), ey=cross(axis,ex);
  vec2 p=rot(tilt)*vec2(dot(ex,n),dot(ey,n))/size;
  p.y*=3.3;
  float r=length(p);
  if(r>2.6 || dot(n,axis)<.8)return vec2(0.);
  float a=atan(p.y,p.x);
  vec3 q=vec3(p*5.,43.);
  float grains=fBm(q*5.)-.5;
  float phase=2.*a-7.8*log(.14+r)+1.9*(fBm(q)-.5)+.6*grains;
  float arm=pow(.5+.5*cos(phase),4.);
  float lane=pow(.5+.5*cos(phase+.91+grains*2.),8.);
  float dust=exp2(-lane*max(0.,2.4+9.*grains)*smoothstep(.04,.2,r));
  float glow=exp2(-3.8*r)*(1.-smoothstep(1.,2.5,r))*dust;
  float core=bell(length(vec2(p.x,p.y*.56))*7.);
  return vec2(glow*(.45+arm*1.4)+core*3.+8.*fall(r*42.),glow*(.4+arm*5.)*exp2(7.*grains));
}
void main(){
  float lon=(uv.x-.5)*TAU,lat=(uv.y-.5)*PI;
  vec3 n=vec3(sin(lon)*cos(lat),sin(lat),cos(lon)*cos(lat));
  // The spine of the complex curves across more than a hemisphere.
  vec3 base=n*vec3(5.1,5.8,4.7)+vec3(14.3,21.7,33.);
  vec3 warp=(rnd(base*.91).xyz-.5)*1.16+(rnd(base*2.31).yzx-.5)*.63;
  vec3 q=base*1.7+warp;
  vec3 fine=rnd(q*3.6).zyx-.5;
  q+=fine*.18;
  vec3 folds=vec3(fBm(q),fBm(q+23.),fBm(q-21.5))-.5;
  q+=folds*1.42;
  float filaments=neb(3.1*q), grains=fBm(q*6.)-.5;
  float ridge=n.y-.27*n.x+.062*n.z+.10*sin(n.x*5.1+n.z*2.1)-.08;
  ridge+=.11*warp.y+.27*folds.y+.050*grains;
  float patchy=peak(n,vec3(.3,.04,1.),.38)+.68*peak(n,vec3(-.7,-.19,.6),.4)+peak(n,vec3(1.,.4,-.3),.52);
  float envelope=(.26+patchy*2.5)*exp2(4.2*folds.z);
  float front=fall((ridge+.018)/.013);
  float shell=fall((ridge-.056)/.075);
  float fog=bell((ridge-.03)/.21);
  float wisps=fall((filaments-.47+ridge*.76)*42.);
  float tendril=fall((folds.x+.38*ridge)*72.);
  float thread=exp2((filaments-.52)*7.5+grains*3.6);
  // Pillars protruding through the ionization front.
  vec3 pillar=vec3(n.x+.28*n.y,n.y,n.z)*vec3(33.,6.,17.);
  float dust=fBm(pillar+folds*.74+2.4*warp);
  float opaque=smoothstep(.43,.64,dust+grains*.13-.31*ridge);
  float shade=exp2(-opaque*(2.6+2.*fog)-max(0.,folds.x+.07)*5.);
  float lip=bell((dust-.507-.25*ridge)*43.);
  float light=shade*envelope*thread;
  // A scalloped shell, split into an ionized skin and an outer ridge.
  // The same material is present when its strongest line leaves the eye.
  vec3 knot=normalize(vec3(.106,-.092,1.));
  float arc=distance(n,knot);
  vec3 lace=rnd(n*53.+23.).xyz-.5;
  float corrugation=arc+.010*lace.x+.005*grains+.021*folds.z;
  float cavity=1.-smoothstep(.053,.093,corrugation);
  float shroud=fall((corrugation-.080)/.0036)+.57*fall((corrugation-.065)/.0049);
  float lip2=shade*exp2(3.45*lace.y+4.8*grains)*shroud;
  light*=1.-.47*cavity;
  float ion=light*(.085*fog+.45*shell+1.26*front+.41*shell*wisps+.58*fog*lip+.16*fog*tendril)+.47*lip2;
  float veil=light*fog*exp2(folds.y*6.)*(.13+.28*wisps);
  float warm=smoothstep(.22,.64,fBm(.85*base+3.2*folds));
  float cold=smoothstep(.28,.65,fBm(1.42*base+3.2*folds.zxy));
  float m=peak(n,vec3(-.2,.08,1.),.085);
  // Dust and stellar glow along a separate, much finer galactic plane.
  float band=dot(n,normalize(vec3(.18,1.,-.065)))+.055*warp.x+.08*folds.z;
  float milky=fall(band/.076)*exp2(-9.*max(0.,.59-dust)+grains*5.+folds.z*3.6);
  float drift=milky*(.38+2.8*fall(band/.012))*(.29+1.2*patchy);
  vec2 spiral=
    .58*galaxy(n,normalize(vec3(-1.,.31,-.42)),.10,.64);
  optical=vec4(.18+warm,.06+cold,.12+cold*.34,.11+warm*.3)*ion+
    vec4(.82,.07,.14,.54)*veil;
  float mg=ion*(.36+1.4*warm)+veil*(1.2+.4*cold)+.8*m*thread+.32*lip2;
  float carbon=ion*(.18+1.3*cold)+veil*1.55+1.8*lip2;
  float orange=.22*milky+.13*drift+ion*warm*.08+.025*fog*envelope+.018*fBm(base);
  float blue=(.014+.06*fog+.36*cold*shell)*shade*thread+.07*milky+.08*drift+.54*veil+.07*m*thread;
  ultraviolet=vec4(mg,carbon,orange+spiral.x*7.,blue+spiral.y*3.7);
}

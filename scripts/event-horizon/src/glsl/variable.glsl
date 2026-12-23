// Variable sources in the same celestial sphere as the line catalogue.
// 'epoch' is the incoming null coordinate t_KS + r at infinity. Every
// image sees its own epoch. Orbital periods and radii describe authored
// sources, in geometric time units and apparent angles respectively.
vec3 photosphere(vec3 n,vec3 axis,float radius,float temp,float g,float phase,
                  float pixel,out float coverage){
  float r=distance(n,axis)/radius;
  float w=max(.009,pixel*.56/radius);
  coverage=(1.-smoothstep(1.-w,1.+w,r))*min(1.,1./sq(w));
  if(r>13.+w)return vec3(0.);
  float mu=sqrt(sat(1.-r*r));
  float intensity=1., fil=1., rim=0., heat=1.;
  if(r<2.8 && w<.81){
    vec3 surface=(n-axis)/radius-axis*mu;
    vec3 p=surface;
    p.xz=rot(phase+.23*surface.y*surface.y)*p.xz;
    vec3 v=p*6.4+vec3(3.9,17.,6.);
    vec3 curl=rnd(v*1.54).xyz-.5;
    float cell=wisp(v*1.7+1.92*curl+sin(phase*3.1)*.43);
    float granule=wisp(v*5.7+cell*3.4+curl+.67*cos(phase*5.27));
    float spot=smoothstep(.145,.285,wisp(v*.37+curl*.34)+cell*.46);
    float penumbra=smoothstep(.02,.285,wisp(v*.37+curl*.34)+cell*.46);
    float vein=bell((cell+.21*granule-.035)*48.);
    float detail=1.-smoothstep(.025,.68,w);
    float small=1.-smoothstep(.004,.09,w);
    intensity=mix(1.,clamp(.83+cell*2.47+small*(granule*1.97+vein*.35),.105,1.95)*(1.-.91*spot),detail);
    heat=1.+detail*(.19*cell+.08*small*granule-.17*penumbra);
    vec3 radial=normalize(n-axis+vec3(0.,0.,1.e-8));
    float plume=wisp(radial*8.7+surface*1.8+phase*.53);
    fil=exp2(detail*(6.*plume+1.8*cell+2.91*granule*small));
    float limb=r-1.-.12*plume-.02*cell;
    rim=bell(limb/(.018+w))*.10*fil;
  }
  float edge=exp2(-max(.0,r-1.)*3.6)*(.65*fil+.35);
  float veil=.005*exp2(-r*.51)*(1.-smoothstep(9.,13.,r));
  return planck(g*temp*heat)*(coverage*(.056+.944*mu)*intensity)
      +planck(g*temp)*(.048*edge+rim+veil);
}
// Inclined circular orbit. At conjunction the front photosphere masks
// the far component. The stream is evaluated on the same projected orbit.
vec3 closePair(vec3 n,vec3 center,float phase,float scale,float g,float px,
               bool mainPair,out float visible){
  visible=1.;
  if(dot(n,center)<1.-.019*scale*scale)return vec3(0.);
  vec3 ex=normalize(cross(vec3(0.,1.,0.),center));
  vec3 ey=cross(center,ex);
  vec2 axis=rot(mainPair?-.245:.911)*vec2(cos(phase),(mainPair?.054:.095)*sin(phase));
  vec3 slope=.02285*scale*(axis.x*ex+axis.y*ey);
  vec3 orange=normalize(center-slope),blue=normalize(center+slope);
  float r1=scale*.00865,r2=scale*.00496;
  float c1=0.,c2=0.;
  vec3 fire=vec3(0.),ice=vec3(0.);
  for(int k=0;k<min(2,uLimit);k++){
    bool warm=k==0;
    float temp=warm?(mainPair?3680.:5400.):(mainPair?17100.:11300.);
    float coverage;
    vec3 colour=photosphere(n,warm?orange:blue,warm?r1:r2,temp,g,phase*(warm?.827:1.17),px,coverage);
    if(warm){fire=colour*(mainPair?29.:11.);c1=coverage;}
    else{ice=colour*(mainPair?.158:.46);c2=coverage;}
  }
  fire+=planck(g*7390.)*.136*exp2(-sq(distance(n,orange)/(.007*scale)));
  visible=(1.-c1)*(1.-c2);
  vec3 pair=sin(phase)<0.?fire+(1.-c1)*ice:ice+(1.-c2)*fire;
  if(!mainPair)return pair;
  vec3 delta=blue-orange;
  float m=sat(dot(n-orange,delta)/max(1.e-8,dot(delta,delta)));
  vec3 spine=mix(orange,blue,m)+ey*(.024*m*(1.-m)*cos(phase));
  float distanceToStream=distance(n,spine);
  float filament=exp2(-sq(distanceToStream/(.00145+.012*sq(m-.52)+px*.3)));
  if(filament>.0004){
    vec3 align=normalize(delta);
    vec3 up=cross(center,align);
    float spin=m*14.7-phase*2.1;
    float bend=(.58+.48*sin(PI*m))*(sin(spin)+.23*cos(spin*2.4));
    float u=dot(n-spine,up)*1060.;
    vec3 q=vec3(m*9.-phase*2.,u+.48*bend,dot(n-spine,center)*1124.);
    float tendril=bell((u-1.07*bend)*3.)+.71*bell((u+.83*bend)*4.3);
    float lane=wisp(q+1.46*rnd(q*.57).xyz);
    float wire=wisp(q*3.5+lane);
    filament*=exp2(5.4*lane+3.6*wire)*(.13+.52*tendril+.19*bell((m-.47)*2.6));
  }
  return pair+planck(g*8700.)*.42*filament*visible*smoothstep(.05,.42,length(axis));
}
// Two separate stellar explosions. Prompt luminous shock, expanding
// and cooling photosphere, long cooling tail. No looping on the film.
vec3 breakout(vec3 n,vec3 center,float age,float g,float px,float strength){
  float dist=distance(n,center);
  if(age<=0. || dist>.043+px)return vec3(0.);
  float front=smoothstep(.0,.64,age);
  float shock=front*exp2(-age*.97),tail=front*exp2(-age*.020);
  float width=.00063+.00147*(1.-exp2(-age*.084));
  float radius=width+.48*px;
  float source=bell(dist/radius)*sq(width/radius);
  float hot=8040.+18800.*exp2(-age*.29);
  float veil=.0037*exp2(-dist/.0049)+.082*exp2(-dist/(.00123+width));
  return strength*(source+veil)*(planck(g*hot)*(.37*tail+1.24*shock)+planck(g*37800.)*.16*shock);
}
// The spiral's bipolar outflow. Knots brighten at successive shocks.
// The opposite cone is partly extinguished by dust in the host.
vec3 spiralJets(vec3 n,float g,float px,float epoch){
  vec3 ax=normalize(vec3(.314,.105,1.));
  if(dot(n,ax)<.982)return vec3(0.);
  vec3 ex=normalize(cross(vec3(0.,1.,0.),ax));
  vec2 p=rot(-.42)*vec2(dot(n,ex),dot(n,cross(ax,ex)));
  float z=abs(p.y);
  if(z>.145 || abs(p.x)>.03)return vec3(0.);
  float dir=sign(p.y),d=dir*.004*sin(z*44.)+dir*.0012*sin(z*97.);
  float width=.00079+.033*z;
  float crossJet=p.x-d;
  float u=crossJet/(width+.48*px);
  float window=(1.-smoothstep(.088,.145,z))*smoothstep(.003,.013,z);
  float thread=wisp(vec3(p.x*633.,p.y*178.,1.21+epoch*.00078));
  float ridge=bell((abs(u+thread*.66)-.71)/.38);
  float shock=bell((z-.028)/.0023)+.87*bell((z-.051)/.004)+.58*bell((z-.089)/.005);
  float knot=(ridge*.44+bell(u)*.76)*(.22+shock*1.8)*exp2(4.9*thread);
  float light=(knot+.037*bell(u/3.8))*window*(p.y<0.?.18:1.)*width/(width+px);
  return light*(.00324*planck(g*31400.)+sq(sq(g))*(.059*lineXYZ(500.7,g)+.42*lineXYZ(279.8,g)));
}

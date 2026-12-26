// A shearing sheet. Density is advected in overlapping local orbit
// intervals. Renewal bounds the shear without resetting the material.
float diskShift(float r,float dv,Constants j){
  float a=uHole.x, ri=uHole.z, w=sqrt(max(r,ri));
  float den=sqrt(max(.000001,w*w*w*(w*w*w-3.*w+2.*a)));
  if(r>=ri)return den/(j.E*(w*w*w+a)-j.L);
  // ISCO energy and angular momentum continue into a ballistic plunge.
  float e=(w*w*w-2.*w+a)/den;
  float l=(w*w*w*w-2.*a*w+a*a)/den;
  float q=sq(l-a*e)+r*r;
  float p=e*(r*r+a*a)-a*l, delta=r*r-2.*r+a*a;
  float vr=-sqrt(max(0.,p*p-delta*q))/(r*r);
  float b=q/(p-r*r*vr);
  float vt=e+2.*b/r, vp=(l-a*e+a*b)/(r*r);
  float pr=ksFactor(1./r,dv,j)-j.E;
  float emitted=j.E*vt-j.L*vp-pr*vr;
  return emitted>0.?1./emitted:0.;
}
float diskNoise(vec3 p,float width){
  float w=1.-smoothstep(.27,1.45,width);
  return (noise3(p)-.5)*w;
}
vec3 flows(vec2 dir,float r,float lr,float phase,float life,float footprint,float layer) {
  float t=fract(phase+layer);
  float age=t-.5;
  float seed=floor(phase+layer)+layer;
  // An exact circular frequency in KS time, plus differential shear.
  float om=1./(sqrt(r)*r+uHole.x);
  vec2 s=rot(-age*life*om+.18*lr)*dir;
  vec3 p=vec3(lr*3.8,s*2.8+vec2(17.,9.)*seed);
  float large=diskNoise(p,.8*footprint);
  float lane=diskNoise(vec3(p.x*4.,p.yz*1.78)+large*.79,footprint*2.);
  vec3 b=vec3(37.*lr+large*1.42+lane*.55,s*7.+vec2(27.,15.)*seed);
  float filament=diskNoise(b,footprint*9.);
  float knot=diskNoise(b*vec3(1.8,4.,4.)+filament,footprint*17.);
  float twist=sin(63.*lr+2.1*filament+5.*large+dot(s,vec2(9.,8.)));
  float braid=twist*(.65+.65*knot);
  vec3 f=vec3(136.*lr+2.8*large+.7*lane+filament*1.42+.37*braid,b.yz*2.4);
  float fine=diskNoise(f,footprint*34.);
  float strand=bell(19.*(fine+.06*braid+.17*knot))*(1.-smoothstep(.16,1.,footprint*38.));
  float sparks=0.;
  if(uDetail>0){
    float hair=diskNoise(f*vec3(3.4,2.,2.)+fine*1.32,footprint*100.);
    float pin=diskNoise(f*vec3(8.3,8.2,8.2)+hair*2.1,footprint*240.);
    fine+=hair*.63+pin*.34;
    sparks=pow(max(0.,knot+pin*1.4+.35),6.);
  }
  float activity=1.-smoothstep(.05,.74,abs(age));
  float spot=exp2(11.*(knot+.51*filament-.49))*activity;
  float flow=large*.79+lane*.78+filament*.51+knot*.34+fine*.34;
  return vec3(flow,strand*.25+spot*.11+sparks*.22,filament*.54+large*.61+.25*knot);
}
// Local transfer within one thin equatorial layer. All positions are in
// (log radius, longitude, height/r); the tangent is the direction of the
// SAME KS geodesic that supplied this equatorial event. Heights are samples
// of a shearing photosphere. No post-projection displacement is used.
vec2 orbitCoord(float lr,vec2 xy,float omega,float t) {
  return vec2(lr,atan(xy.y,xy.x)-omega*t);
}
float heightField(vec2 p,float key,vec3 band) {
  vec2 axis=vec2(cos(p.y),sin(p.y));
  vec3 q=vec3(p.x*54.,axis*23.+key*vec2(12.,17.));
  vec3 w=rnd(q).rgb;
  w=(w-.5)*band.x+.5;
  float low=w.r-.5;
  float hill=(noise3(q*2.47+w.zxy*.64)-.5)*band.y;
  float crag=(noise3(q*vec3(7.9,5.1,5.1)+1.03*hill+.9*w)-.5)*band.z;
  // Long tilted ridges carry finer convective ridges on both faces.
  vec3 ring=vec3(p.x*14.7,axis*9.3+key*vec2(32.,9.));
  float floorLevel=noise3(ring+.28*w)-.5;
  float fold=1.-abs(2.*noise3(ring*vec3(2.12,1.58,1.58)+hill*.54)-1.);
  float cusp=mix(.28,pow(fold,3.),.26+.74*band.x)*smoothstep(-.44,.37,floorLevel+low*.64);
  return clamp(.0178+.018*floorLevel+.017*low+.0077*hill+.0037*crag+.016*cusp,.003,.052);
}
// The resolved layer extends down to a few times 10^-5 r. A hierarchy
// of distorted sheet coordinates gives filaments within convection cells.
vec2 plasma(vec3 p,float fp){
  vec3 swash=rnd(p*.58).xyz-.5;
  vec3 a=p*vec3(2.4,1.5,1.5)+swash*2.05;
  float low=1.-smoothstep(.0006,.0025,fp);
  float med=1.-smoothstep(.00016,.00089,fp);
  float high=1.-smoothstep(.000038,.00027,fp);
  vec3 u=rnd(a).xyz-.5;
  vec3 b=a*3.08+2.18*u+swash*.53;
  vec3 v=rnd(b).xyz-.5;
  vec3 c=b*2.64+v*1.51+u*.79;
  vec3 t=rnd(c).xyz-.5;
  float pin=diskNoise(c*2.79+1.71*t,fp*5600.);
  float vein=u.x+.36*v.x*med+.175*t.x*high+.094*pin;
  float current=bell((vein-.073)*17.);
  float edge=bell((v.z+.28*t.y+.14*pin)*9.7);
  float eddies=1.-abs(v.x*2.+t.z*.92*high);
  float cell=low*(.52*u.y+.21*current-.042)+med*(.46*v.y+.23*(eddies-.5))
      +high*(.46*t.z+.21*edge+.22*pin-.047);
  float jet=low*current*exp2(3.9*u.z)*(med*(.6+edge*3.2)*exp2(3.5*v.y)+.3);
  return vec2(cell,jet);
}
// Integrate a Gaussian strand over the segment's closest approach.
// Resolving the normal part of the ray within the sample prevents thin
// filaments from breaking into a dotted string on an oblique view.
float rope(vec2 delta,vec2 deriv,float dz,float width){
  float l2=dot(deriv,deriv)+1.e-10;
  float h=clamp(-dot(delta,deriv)/l2,-.5*dz,.5*dz);
  vec2 closest=delta+h*deriv;
  return exp2(-dot(closest,closest)/sq(width))*min(1.,width*1.44/(dz*sqrt(l2)));
}
// Insert arcade model
struct Weather {float par; float diffuse; float arches; float low; float knots; float sparks; vec4 eruption;};
Weather column(vec2 xy,float lr,float r,float time,float mu,float g,float dv,float rotRay,
               float clockRate,float footprint){
  float initialHeight=.012+.014*noise3(vec3(8.*xy,lr*11.));
  Weather w=Weather(initialHeight/max(.17,mu),1.,0.,0.,0.,0.,vec4(0.));
  float visible=1.-smoothstep(.0045,.017,footprint);
  if(visible<=0.||lr<-.06||r>36.)return w;
  float a=uHole.x;
  float omega=1./(sqrt(r)*r+a);
  float cycle=72., phase=time/cycle;
  float aspect=max(.091,mu);
  // The fixed-height slab uses the local limit of the separated
  // equations. Keep it thin at grazing incidence.
  vec2 scale=g*vec2(dv,-rotRay);
  float blend=sq(sin(PI*phase));
  vec2 seed=floor(phase+vec2(0.,.5))+vec2(0.,.5);
  vec2 age=(phase-seed+vec2(-.5,.5))*cycle;
  vec2 ca=orbitCoord(lr,xy,omega,age.x);
  vec2 cb=orbitCoord(lr,xy,omega,age.y);
  vec2 stretch=1.5*age*omega*(1.-omega*a);
  float advection=scale.y-omega*clockRate*g;
  // At a grazing skim the eye may be lower than the highest arch.
  // Truncate the local transfer at the actual time of reception.
  float nearest=max(0.,(uHole.w-time)/max(1.e-6,clockRate*g));
  vec2 rayA=vec2(scale.x,advection+stretch.x*scale.x);
  vec2 rayB=vec2(scale.x,advection+stretch.y*scale.x);
  float depth=0.,sum=0.,trans=1.;
  // Grazing rays cross many narrow ridges at once. Low-pass their
  // heights before composing opacity to avoid sampling terraces.
  float width=max(footprint,.00126*max(length(rayA),length(rayB))/aspect);
  vec3 band=vec3(1.)-smoothstep(vec3(.0047,.00175,.00046),vec3(.019,.0094,.0038),vec3(width));
  // At low resolution integrate the same column with fewer, broader
  // samples. Keep its relief, occlusion and the large reconnection sites.
  int slices=uDetail>0?24:8, shadows=uDetail>0?5:3;
  float stepHeight=.05232/float(slices);
  float feather=(uDetail>0?.0042:.0069)+.35*min(.019,width);
  float meanSquare=0.;
  // Integrate the opacity from the near face inward. Finite support
  // in height suppresses both self-intersection and layer popping.
  for(int k=0;k<slices;k++){
    float z=.0523-float(k)*stepHeight;
    float s=z/aspect;
    if(s>nearest)continue;
    float h=mix(heightField(cb+rayB*s,seed.y,band),heightField(ca+rayA*s,seed.x,band),blend);
    float alpha=smoothstep(-feather,1.29*feather,h-z)*smoothstep(0.,stepHeight,(nearest-s)*aspect);
    meanSquare+=alpha*trans*s*s;
    sum+=s*alpha*trans;
    trans*=1.-alpha;
    if(trans<.001)break;
  }
  depth=sum;
  ca+=rayA*depth;
  cb+=rayB*depth;
  float par=depth*aspect;
  float zenith=mix(heightField(cb,seed.y,band),heightField(ca,seed.x,band),blend);
  // Sample the horizon of the central illumination over two widening
  // cones. A high ridge interrupts inward light. Eddies on the far face
  // still receive scattered light from less obscured neighbours.
  float horizon=-1.8, cavity=0.;
  vec2 radial=vec2(-1.,.126);
  for(int k=0;k<shadows;k++){
    float l=(.0032+.4*width)*exp2((float(k)*4./float(shadows-1))*(1.18-21.*min(.017,width)));
    vec2 side=vec2(0.,l*(k%2==0?.079:-.117));
    vec2 toA=radial*l+side-vec2(0.,l*stretch.x);
    vec2 toB=radial*l+side-vec2(0.,l*stretch.y);
    float z=mix(heightField(cb+toB,seed.y,band),heightField(ca+toA,seed.x,band),blend);
    horizon=max(horizon,(z-zenith)/l);
    cavity+=sat((z-zenith+.001)/(.011+.24*l))/float(shadows);
  }
  float shadow=smoothstep(-.40,.84,horizon);
  float exposure=smoothstep(.003,.047,zenith);
  float spread=sqrt(max(.0,meanSquare-depth*depth))*aspect;
  float shade=(.49+1.58*exposure)*(1.22-.94*shadow)*(1.-.65*cavity);
  shade+=.15*sat(spread*212.);
  w.diffuse=mix(1.,clamp(shade,.089,2.29),visible*(.75+.25*band.x));
  w.par=mix(w.par,depth,visible);
  // Erupting bundles of arched field lines. At each sample, choose
  // the cell *at that height*, including cells beyond a foreground ridge.
  // Each arch fits inside its cell, with support fading before the seam.
  float arc=0.,pedestal=0.;
  float activeBand=smoothstep(-.012,.085,lr)*(1.-smoothstep(12.,23.,r))*
      (1.-smoothstep(.00155,.009,footprint))*smoothstep(.056,.23,mu);
  if(uDetail>0 && activeBand>0.)for(int event=0;event<min(2,uLimit);event++){
    float key=seed[event];
    float present=event==0?blend:1.-blend;
    if(present<.022)continue;
    vec2 tangent=event==0?rayA:rayB;
    vec2 origin=(event==0?ca:cb)-depth*tangent;
    vec2 size=vec2(11.,46./TAU);
    vec2 ray=tangent/aspect;
    const float dz=.00149;
    float rayLength=length(ray);
    float strength=0.;
    for(int k=0;k<min(38,uLimit);k++){
      float height=dz*(float(k)+4.5);
      float transmission=smoothstep(-.002,.003,height-par)*smoothstep(.0,.003,nearest*aspect-height);
      if(transmission<.001)continue;
      vec2 field=(origin+ray*height)*size;
      vec2 cell=floor(field);
      vec2 code=vec2(cell.x,mod(cell.y,46.));
      vec4 dice=textureLod(uNoise,(vec3(code,key*2.)+.5)/64.,0.);
      if(dice.z<.482)continue;
      vec2 p=(field-cell-(.337+.326*dice.xy))/size;
      if(dot(p,p)>.0026)continue;
      float pulse=sat(.5+(phase-seed[event]-(event==0?.5:-.5))*1.69+.33*(dice.w-.52));
      float growth=sq(sin(PI*pulse));
      float reach=.009+.024*dice.w, rise=.006+(.010+.024*dice.x)*growth;
      mat2 orient=rot(1.18*(dice.y-.5));
      p=orient*p;
      if(abs(p.x)>.024)continue;
      float h=height-.017;
      float local=present*smoothstep(.482,.94,dice.z)*transmission;
      local*=1.-smoothstep(.015,.023,abs(p.x));
      vec3 place=vec3(p*169.,h*175.+key*3.);
      vec3 ruffle=rnd(place*.36).xyz-.5;
      vec3 plume=rnd(place+ruffle*.7).xyz-.5;
      vec3 jet=rnd(place*3.4+1.2*plume).xyz-.5;
      vec2 radius=vec2(p.y*rise/reach,h);
      float latitude=atan(h,radius.x);
      float q=length(radius)-rise;
      vec2 rayP=orient*ray;
      vec2 dr=vec2(rayP.y*rise/reach,1.);
      float da=dot(vec2(-radius.y,radius.x),dr)/max(1.e-9,dot(radius,radius));
      float lean=.003+.011*(.5-dice.x);
      float d=p.x-lean*sin(latitude)-.0041*ruffle.y-.00105*plume.z;
      float turns=1.34+3.5*dice.w;
      float braid=latitude*turns+4.*dice.w+plume.x*.57+6.3*pulse;
      vec2 side=vec2(d,q+.004*ruffle.x+.0014*plume.y+.00036*jet.z);
      vec2 slope=vec2(rayP.x-lean*cos(latitude)*da,dot(normalize(radius),dr));
      float breadth=.00074+.00189*dice.y;
      vec2 strand=breadth*vec2(sin(braid),cos(braid));
      vec2 ds=vec2(strand.y,-strand.x)*turns*da;
      float width=.000218+.161*footprint;
      float wire=rope(side+strand,slope+ds,dz,width)+rope(side-strand,slope-ds,dz,width);
      vec2 streamer=vec2(-strand.y,strand.x)*1.63;
      vec2 slope3=slope+vec2(-ds.y,ds.x)*1.63;
      wire+=.39*rope(side+streamer,slope3,dz,width*1.23);
      float u=dot(side,vec2(sin(braid*.47),cos(braid*.47)));
      float ridge=bell((u+.00038*jet.x)/.00059);
      float glow=rope(side,slope,dz,.00351+.26*footprint)*(.25+ridge*1.34);
      float flick=exp2(3.87*plume.x+4.13*jet.y+ruffle.z*2.71);
      float head=fall(h/.004)*bell(p.x/.011)*bell((abs(p.y)-reach)/.012);
      pedestal+=local*head*.34;
      strength+=local*flick*(.0014*wire/width+.129*glow);
    }
    arc+=strength;
  }
  w.arches=arc*activeBand;
  if(mu>.045 && footprint<.015 && r<19. && r>3.8)
     w.eruption=arcade(xy,lr,r,time,par,nearest*aspect,footprint,scale/aspect,clockRate*g/aspect)
        *smoothstep(.045,.103,mu)*visible;
  w.low=pedestal*activeBand;
  if(uDetail==0)return w;
  // Nested, storm-sized cells resolved only as the disk approaches.
  vec3 q=vec3(ca.x*426.,156.*vec2(cos(ca.y),sin(ca.y))+seed.x*13.);
  vec3 b=vec3(cb.x*426.,156.*vec2(cos(cb.y),sin(cb.y))+seed.y*13.);
  vec3 curl=mix(rnd(b).yzx,rnd(q).yzx,blend);
  float grain=mix(diskNoise(b*2.61+curl,footprint*315.),diskNoise(q*2.61+curl,footprint*315.),blend);
  vec2 convect=mix(plasma(b,footprint),plasma(q,footprint),blend);
  w.knots=(curl.g-.5+grain*.86)*(1.-smoothstep(.00067,.004,footprint))*.71+convect.x*1.24;
  w.sparks=convect.y;
  return w;
}
// Advect fine lanes in local frames as well. A longitude of omega * t
// without a finite lifetime would wind these wisps to sub-pixel widths.
float crest(vec2 xy,float lr,float om,float phase,float seed,float gas,float footprint) {
  float age=(fract(phase+seed)-.5)*46.;
  vec2 co=rot(-age*om)*xy;
  vec2 key=vec2(4.,13.)*(floor(phase+seed)+seed);
  float bend=noise3(vec3(co*8.+key,lr*46.))-.5;
  float shear=lr+.0165*bend+.0083*gas;
  float folds=diskNoise(vec3(82.*shear,co*7.+key),footprint*23.);
  float wires=diskNoise(vec3(257.*shear+.91*folds,co*13.+key),footprint*71.);
  float dust=diskNoise(vec3(747.*shear+1.6*wires,co*21.+key),footprint*184.);
  return folds*.69+wires*.47+dust*.42;
}
// Hot gas on the illuminated sides of the ridges. A nearly tangent
// ray sees through several shearing structures. Integrate through
// cylindrical shells, so the narrow dimension of a feature is height
// above the disk, independent of the large radial pixel footprint.
vec2 curtain(vec2 dir,float lr,float om,float time,float h,float seed,float span){
  float phase=time/12.+seed;
  float age=12.*(fract(phase)-.5);
  vec2 s=rot(.19*lr-om*age+1.35*h)*dir;
  vec2 key=(floor(phase)+seed)*vec2(21.,39.);
  vec3 broad=vec3(62.*s+key,lr*9.+h*157.);
  vec3 warp=rnd(broad).xyz-.5;
  vec3 q=vec3(208.*s+key,lr*11.+h*504.)+2.63*warp;
  vec3 swell=rnd(q).xyz-.5;
  vec3 plume=vec3(0.),cloud=vec3(0.);
  if(uDetail>0){
    plume=rnd(q*2.37+swell*2.27+warp*1.42).xyz-.5;
    cloud=rnd(q*6.21+2.4*plume+swell).xyz-.5;
  }
  float low=1.-smoothstep(.0011,.0062,span);
  float mid=uDetail>0?1.-smoothstep(.00041,.0026,span):0.;
  float fine=1.-smoothstep(.00011,.00099,span);
  float field=warp.x*.72+low*swell.x*.87+mid*plume.z*.45+fine*cloud.y*.29;
  float arc=bell((.09+field)*9.5)*low+.71*bell((swell.z+.27*plume.y)*9.)*mid;
  return (1.-smoothstep(.0025,.011,span))*vec2(field,arc);
}
vec2 rimGas(vec2 dir,float r,float lr,float time,float mu,float g,float dv,
            float rotation,float clockRate,float fp,float angular){
  float phase=floor(lr*16.);
  float slope=max(.14,-dv*g);
  vec2 light=vec2(0.);
  float total=.062;
  float width=max(angular,fp*(mu/slope+.005));
  if(width>=.011)return light;
  for(int k=0;k<6;k++){
    float l=(phase-float(k))*.0625;
    float ratio=exp(l-lr);
    float s=(1.-ratio)/slope;
    float h=mu*s/ratio;
    float weight=smoothstep(.0,.0029,h)*(1.-smoothstep(.0068,.0143,h))
        *(1.-smoothstep(.18,.36,s))*smoothstep(-.07,.06,l);
    float dt=s*g*clockRate;
    weight*=smoothstep(0.,.03,uHole.w-time-dt)*(1.-smoothstep(.25,.375,lr-l));
    if(weight<.001)continue;
    float R=r*ratio;
    vec2 xy=rot(-s*g*rotation/ratio)*dir;
    float om=1./(sqrt(R)*R+uHole.x);
    float t=time+dt;
    vec2 knots=mix(curtain(xy,l,om,t,h,.5,width),curtain(xy,l,om,t,h,.0,width),sq(sin(PI*t/12.)));
    light+=weight*knots;
    total+=weight;
  }
  return light/total;
}
vec4 diskRadiance(vec4 event,Constants j,float footprint,float angular) {
  float r=length(event.xy);
  if(!uDisk || r<.83*uHole.y || r>46.)return vec4(0.);
  float g=diskShift(r,event.w,j), ri=uHole.z,a=uHole.x;
  if(g<=.00001)return vec4(0.);
  vec2 dir=event.xy/r;
  float time=uHole.w+event.z;
  float mu=sat(g*sqrt(max(.000001,j.K-sq(j.L-a*j.E)))/r);
  float lr=log(r/ri);
  float life=38.;
  float phase=time/life;
  // Finite photospheric depth. Evaluate the first corrugation at an
  // offset along the ray, measured in local scale heights.
  float rotRay=(a*j.E-j.L-a*ksFactor(1./r,event.w,j))/r+a*event.w*r/(r*r+a*a);
  float clockRate=j.E*r+2.*ksFactor(1./r,event.w,j);
  Weather cloud=column(dir,lr,r,time,mu,g,event.w,rotRay,clockRate,footprint);
  float par=cloud.par;
  float offset=clamp(event.w*g*par,-.097,.097);
  vec2 xy=rot(clamp(-par*g*rotRay,-.07,.07))*dir;
  float logR=lr+offset;
  vec3 pat=flows(xy,r,logR,phase,life,footprint,0.);
  vec3 other=flows(xy,r,logR,phase,life,footprint,.5);
  vec3 gas=mix(other,pat,sq(sin(PI*phase)));
  // Thin bright braids and cooler absorption lanes survive below the
  // scale at which individual knots are resolved.
  float local=time/46.,omega=1./(sqrt(r)*r+a);
  float thread=mix(crest(xy,logR,omega,local,.5,gas.x,footprint),
                   crest(xy,logR,omega,local,0.,gas.x,footprint),
                   sq(sin(PI*local)))+.63*cloud.knots;
  float inner=lr+gas.z*.025+.011*thread;
  float dense=smoothstep(-.016,.04,inner)*(1.-smoothstep(12.,29.5,r));
  // Narrow optically thin streams, advected through the ISCO.
  float rr=logR-.12*gas.z;
  vec2 sw=rot(1.48*rr-time/(sqrt(ri)*ri+a))*xy;
  float plume=pow(sat((noise3(vec3(sw*16.,rr*3.))-.34)*1.69),4.);
  // Substructure follows the plunge. Filaments nearly tangent to the
  // velocity field can stay sharp in a magnified primary image.
  vec3 strandCoord=vec3(sw*154.,rr*7.);
  float wake=diskNoise(strandCoord,.18*footprint*120.);
  float wake2=diskNoise(strandCoord*3.4+vec3(.65*wake),.21*footprint*400.);
  float vort=diskNoise(strandCoord*8.9+.89*wake2,footprint*160.);
  float hair=bell(27.*(wake+.31*wake2+.098*vort))*(1.-smoothstep(.0006,.006,footprint));
  float flame=exp2(wake*4.9+wake2*3.4+vort*1.4)*(.14+hair*3.7);
  float stream=plume*bell((lr+.025)/.285)*.012*flame*smoothstep(.84*uHole.y,uHole.y,r)*(1.-smoothstep(-.02,.14,lr));
  float clumps=exp2(2.52*gas.x+.95*gas.z+1.24*thread);
  // The more distant, cooler gas has a lower column density.
  float opacity=mix(7.1,3.54,smoothstep(4.3,10.7,r));
  float opaque=(dense*dense*sqrt(clumps)*opacity+stream*clumps*1.60)/max(.23,mu);
  float alpha=1.-exp2(-opaque);
  float hot=pow(ri/max(ri,r),.48)*pow(.19+1.65*sqrt(sat(1.-ri/r)),.25);
  float physical=uTrue?51500.:3450.;
  float temp=physical*hot*clamp(1.+.21*gas.x+.076*gas.z+.192*thread,.64,1.37);
  float shadow=exp2(-max(0.,-gas.z-.033)*3.92);
  float flux=(.89+.55*smoothstep(.95,1.85,cloud.diffuse))*cloud.diffuse*(1.+cloud.low*1.76)*shadow*(.85+gas.y*1.14)*exp2(gas.x*1.17+thread*3.31)*(uTrue?1.:4.9);
  vec3 xyz=planck(g*temp)*flux;
  xyz+=.045*gas.y*planck(g*temp*1.52);
  // A hotter, low-column layer has a different radial fall-off. In
  // particular this illuminates the receding side without a colour ramp.
  float coronal=pow(ri/max(r,ri),1.18)*(.62+.95*(gas.y+exp2(3.6*thread)*.45));
  xyz+=planck(g*(uTrue?120000.:7300.)*pow(hot,.28))*(mix(.056,.048,float(uTrue))*coronal*shadow);
  // Scattered light from hotter neighbouring inclines. The corona is
  // optically thin, making subphotospheric filaments visible through it.
  xyz+=planck(g*(uTrue?63000.:4710.)*pow(hot,.24))*
     ((.196+.58*smoothstep(7.,18.,r))*coronal*exp2(2.61*thread+gas.x*1.48)*shadow*mix(.58,1.12,cloud.diffuse));
  xyz*=mix(.084,1.28,smoothstep(.10,1.62,cloud.diffuse));
  // Reconnection heats dilute arches above the dense photosphere.
  xyz+=planck(g*physical*1.89*pow(hot,.46))*(.014*cloud.low+.0059*cloud.sparks);
  xyz+=planck(g*physical*2.27*pow(hot,.47))*.157*cloud.arches;
  xyz+=planck(g*physical*1.15*pow(hot,.35))*.73*sqrt(cloud.arches);
  // A sparse, hot skin. In redshifted directions the main thermal
  // surface can drop entirely below the visible band. This layer has
  // the same footprint, surface shadow and Doppler factor as the gas.
  float scatter=exp2(clamp(2.47*gas.x+3.33*thread,-5.,3.5));
  float lace=.23+.52*scatter*shadow+.28*sqrt(max(.0,gas.y));
  // The slant path through an optically thin corona is longer at
  // grazing incidence. Cap it at a finite horizontal extent.
  float slant=1.-exp(-.022/max(mu,.016));
  float skin=(.00016+.0052*slant)*pow(ri/max(ri,r),.72)*lace*(.27+.72*cloud.diffuse);
  xyz+=planck(g*(uTrue?153000.:20700.)*pow(hot,.105))*skin;
  // Finite grazing column of ionized material above the film
  // photosphere. The exposed, inward-facing ridges radiate into
  // the open cavity. Both continua move with the gas.
  if(!uTrue){
    float angle=1.-exp(-.024/sqrt(sq(mu)+.00015));
    float inward=smoothstep(.10,.8,-event.w*g);
    float coverage=2.98*angle*angle*exp(-16.*mu)*pow(ri/max(ri,r),1.51)*(.001+.999*inward);
    vec2 structure=vec2(0.);
    if(coverage>.0009 && inward>0. && footprint<.15)
      structure=rimGas(dir,r,lr,time,mu,g,event.w,rotRay,clockRate,footprint,angular)*
        smoothstep(.0009,.009,coverage)*inward*(1.-smoothstep(.04,.15,footprint));
    float variation=.18+exp2(.77*gas.x+1.02*thread+.61*gas.z)*sqrt(shadow);
    float ridges=(.61+.36*cloud.diffuse)*(.90+gas.y*.51);
    float heat=clamp(5.31*structure.x,-3.82,2.64);
    float turbulent=exp2(heat)*(.49+1.14*structure.y)+.17;
    vec3 source=.27*balmer(g)+.89*planck(g*(13000.+684.*heat));
    xyz+=source*coverage*variation*ridges*turbulent;
  }
  // A low density ionized skin also radiates in two strong UV lines.
  // A drop in frequency may put these inside the visible interval.
  xyz+=(uTrue?1.:.18)*sq(sq(g))*lace*((1.39+1.7*slant)*lineXYZ(154.9,g)+.058*lineXYZ(279.8,g));
  vec4 heat=cloud.eruption;
  float veil=exp2(-.88*heat.y-.22*heat.x-.45*heat.w);
  xyz=xyz*veil+planck(g*physical*1.7*pow(hot,.31))*(heat.y*.20+heat.x*.13)
       +planck(g*physical*2.51*pow(hot,.46))*(heat.x*.079+heat.z*.42);
  // Cooler coronal rain carries the heat front back down to the disk.
  // It goes through the same spectral shift and transfer as the loop.
  if(heat.w>.00001)xyz+=planck(g*physical*.85*pow(hot,.21))*heat.w*2.56;
  // Limb darkening in the comoving frame.
  return vec4(displayGamut(xyz)*(.45+mu*.95)*alpha,alpha);
}

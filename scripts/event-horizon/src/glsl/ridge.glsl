// A foreground ionization front seen in projection. The edge is cut by
// dense columns of colder gas. Longitudinal noise and transverse folds
// have distinct physical scales, so the lanes fork rather than repeat.
float wisp(vec3 p){
  vec3 u=vec3(p.xy*.71,p.z*.51);
  return .47*(noise3(u)-.5)+.26*(noise3(turn*u*2.13)-.5)+.16*(noise3(u*4.85)-.5)+.10*(noise3(turn*u*9.68)-.5)+.06*(noise3(u*19.1)-.5);
}
vec3 rampart(vec3 n,float g,float footprint){
  if(n.z<.28)return vec3(0.);
  vec2 p=n.xy/n.z;
  float u=p.x+.24*p.y, v=p.y-.23*p.x;
  float front=.128-.64*sq(u-.09)+.045*sin(6.*u-1.3);
  float band=v-front;
  float window=bell(u/.49)*bell((band+.009)/.229);
  if(window<.002)return vec3(0.);
  vec3 z=vec3(u*7.,v*9.,16.);
  vec3 curl=(rnd(z*.84).xyz-.5)+.34*(rnd(z*2.94).xyz-.5);
  vec3 q=vec3(z.xy+curl.xy*.59,5.1+curl.z*.43);
  vec3 distort=rnd(q*3.27).xyz-.5;
  q+=.142*distort;
  float crag=wisp(q*vec3(6.,2.3,1.7));
  float ripples=wisp(q*9.+6.*crag);
  float grains=wisp(q*37.+9.54*crag);
  float grainFade=1.-smoothstep(.001,.0039,footprint);
  grains*=grainFade;
  float warp=band+.16*crag+.023*ripples+.02*curl.x+.0048*grains;
  // Spectrally cold silhouette of a finger of dust inside the shell.
  float fingers=wisp(vec3(u*51.+.8*curl.x+.36*distort.y,v*9.3,17.));
  float point=warp+.187*fingers;
  float whorls=exp2(ripples*3.3+crag*2.8+grains*3.);
  float slope=smoothstep(-.035,.059,point);
  float shade=exp2(-4.1*smoothstep(.0,.09,point)*max(.0,.7+fingers));
  float wall=fall(warp/.041)*shade+.41*fall(point/.011)+.11*fall((warp-.039)/.015);
  float cloud=(.14*bell(warp/.16)+.6*wall)*whorls;
  float membrane=fall((point+.008)/.0017)+1.5*fall((warp+.004)/.0013)+.24*fall((warp+.012)/.0027);
  float edge=(membrane+.74*fall(warp/.009))*whorls*exp2(3.5*fingers);
  float frost=bell((point+.053)/.103)*exp2(4.7*ripples+grains*3.)*fall((warp+.047)/.082);
  float warm=smoothstep(-.25,.21,.7*curl.y+crag+grains*.5);
  vec3 ions=lineXYZ(279.8,g)*(.36+.72*warm)+lineXYZ(154.9,g)*3.6+
            lineXYZ(656.3,g)*.28+lineXYZ(500.7,g)*.048+lineXYZ(486.1,g)*.11;
  vec3 cold=planck(31500.*g), pale=planck(15700.*g);
  vec3 dustLight=cold*(.00041*cloud+.00025*frost*(1.-slope))+
      pale*(.0019*cloud+.0017*edge)*(1.+warm);
  return window*(sq(sq(g))*ions*(.122*cloud+.42*edge)+dustLight);
}
// Spiral host, tilted to expose the near dust lanes. Evaluate only on the
// correct great-circle patch. The core and arms are different populations.
vec3 island(vec3 n,float g,float footprint) {
  vec3 axis=normalize(vec3(.314,.105,1.));
  if(dot(n,axis)<.93)return vec3(0.);
  vec3 ex=normalize(cross(vec3(0.,1.,0.),axis)),ey=cross(axis,ex);
  vec2 p=rot(-.42)*vec2(dot(ex,n),dot(ey,n))/.095;
  vec2 face=p*vec2(1.,3.42);
  float r=length(face);
  if(r>2.28)return vec3(0.);
  vec3 q=vec3(face,4.12)*11.;
  float grains=wisp(q*5.21)*(1.-smoothstep(.001,.005,footprint));
  float fog=wisp(q*.87);
  float phi=atan(face.y,face.x);
  float arm=phi*2.-8.54*log(.125+r)+1.19*fog;
  float fil=pow(.5+.5*cos(arm+.75*grains),3.8);
  float ray=pow(.5+.5*cos(arm*2.6-phi*1.2+5.*fog),3.);
  float near=1.-smoothstep(-.21,-.05,p.y);
  float lane=pow(.5+.5*cos(arm-.82+1.1*grains),7.);
  float dust=exp2(-max(0.,lane*(4.4+grains*13.)+ray*.76+near*(.36+1.72*fog))*smoothstep(.056,.22,r));
  float mantle=fall(3.64*r)*(1.-smoothstep(1.,2.25,r));
  float core=fall(12.7*length(p*vec2(1.,1.85)));
  float bulge=bell(length(p*vec2(1.,2.4))*5.6);
  float knots=exp2(7.1*grains+1.9*fog);
  float old=mantle*(.17+.42*fil)*sqrt(knots)+bulge*.37+1.95*core;
  float young=mantle*(fil+.23*ray+.11)*knots;
  vec3 glow=old*planck(10400.*g)*.34+young*planck(31400.*g)*.0057;
  glow+=core*core*planck(14400.*g)*.064;
  return glow*dust;
}

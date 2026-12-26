// An arcade is specified on the gas, never in the camera. Two sheared
// arches twist towards one another. At the contact their four feet pair
// differently. A short loop sinks, an upper loop and a bright knot lift.
// Integrate a Gaussian bundle in the local ray column at each disk hit.
// This is an emission and opacity model, not a plasma dynamics solver.
vec4 arcade(vec2 xy,float lr,float r,float time,float foot,float top,float fp,
            vec2 path,float dtime){
  if(top<foot+.002 || fp>.015)return vec4(0.);
  vec4 result=vec4(0.);
  // (orbital radius, longitude at contact, contact time, scale)
  const vec4 sites[4]=vec4[4](
    vec4(13.25,-.081,-132.6,1.04),vec4(11.42,-.04,-114.,.62),
    vec4(8.12,-.086,-95.,.88),vec4(5.8,.68,3.9,.72));
  for(int i=0;i<min(uLimit,4);i++){
    vec4 ref=sites[i];
    float size=ref.w, period=86.+float(i)*13.;
    float now=mod(time-ref.z+.5*period,period)-.5*period;
    float orbit=1./(ref.x*sqrt(ref.x)+uHole.x);
    float z0=foot-.001,z1=min(top,.017+.158*size);
    float phase=now/(size*15.8);
    if(z1<=z0 || abs(phase)>1.85)continue;
    vec2 P=vec2(log(r/ref.x),mod(atan(xy.y,xy.x)-ref.y-orbit*now+PI,TAU)-PI);
    vec2 D=path-vec2(0.,orbit*dtime);
    // Differential rotation across the bases pulls the two arcades apart.
    float shear=1.5*orbit*now*(1.-uHole.x*orbit);
    D.y+=shear*D.x;
    P.y+=shear*P.x;
    float closest=clamp(-dot(P,D)/max(.000001,dot(D,D)),z0,z1);
    if(length(P+D*closest)>.187*size)continue;
    mat2 pose=rot(i==0?-1.2:i==1?1.46:i==2?.86:-.42);
    P=pose*P/size;
    D=pose*D/size;
    float reach=i==0?.124:i==1?.076:.101;
    float closeup=1.-smoothstep(.003,.015,fp);
    float line=0.,haze=0.,knot=0.,rain=0.;
    // Clip the integral to the lateral extent of the emitting volume.
    float hz=sqrt(max(0.,sq(.185)-dot(P+D*closest,P+D*closest))/max(.00001,dot(D,D)));
    z0=max(z0,closest-hz);z1=min(z1,closest+hz);
    if(z1<=z0)continue;
    int N=uDetail>0?38:16;
    float dz=(z1-z0)/float(N);
    for(int k=0;k<min(N,uLimit);k++){
      float z=z0+(float(k)+.5)*dz;
      vec2 p=P+z*D;
      if(abs(p.x)>reach+.024 || abs(p.y)>.069)continue;
      float t=(now+dtime*z)/(size*15.8);
      float start=smoothstep(-1.1,-.32,t);
      float life=start*(1.-smoothstep(.29,.91,t));
      if(life<=.0001)continue;
      float height=(z-.016)/size;
      float roof=(.036+.061*start)*(i==1?.69:1.);
      float contact=smoothstep(-.26,.019,t);
      float split=smoothstep(.0,.46,t);
      float flash=bell(t/.093);
      float join=smoothstep(-.061,.051,t);
      float ax=p.x/reach;
      float trough=abs(ax)*.047;
      float occ=smoothstep(foot-.001,foot+.005,z)*(1.-smoothstep(top-.007,top,z));
      float fade=life*occ*(1.-smoothstep(1.04,1.18,abs(ax)));
      if(fade<.002)continue;
      vec3 field=vec3(p,height);
      vec3 noise=rnd(57.*field+vec3(18.4*t,float(i)*4.2,-3.1*t)).xyz-.5;
      vec3 ribbon=rnd(261.*field+1.51*noise+5.6*t).xyz-.5;
      float scatter=exp2(2.36*noise.y+2.5*ribbon.x);
      // Heating in the common sheet and a knot that rises after contact.
      vec3 plasmoid=vec3(p.x,p.y-.019*split,height-roof-.047*split);
      float core=exp2(-dot(plasmoid,plasmoid)/sq(.005+.011*split));
      float sheet=bell(p.x/.023)*bell(p.y/.008)*bell((height-roof)/.009);
      knot+=fade*scatter*(core*(2.3*flash+.65*contact)+sheet*flash)*dz/size;
      for(int j=0;j<min(2,uLimit);j++){
        float pol=j==0?1.:-1.;
        float rise=roof+pol*(.017*(1.-contact)+.046*split);
        rise=max(.005,rise-.029*split);
        float tilt=.009*sin(9.*t+ax*1.97)*(.36+.64*start);
        float side=pol*mix(.047*ax,sqrt(sq(trough)+sq(.012*split)),join);
        float dx=pol*.047*mix(1.,ax/max(.01,sqrt(ax*ax+sq(.255*split))),join)/reach;
        float depth=p.y-side-tilt;
        if(abs(depth)>.032)continue;
        vec2 q=vec2(p.x*rise/reach,height);
        float a=atan(q.y,q.x);
        vec2 v=vec2(D.x*rise/reach,1./size);
        vec2 slope=vec2(D.y-(dx+.017*cos(9.*t+ax*1.97)/reach)*D.x,dot(q,v)/max(.00001,length(q)));
        float change=dot(vec2(-q.y,q.x),v)/max(.000001,dot(q,q));
        vec2 dist=vec2(depth,length(q)-rise);
        dist+=.0046*noise.xz+.00121*ribbon.yz;
        float twisting=4.7*a+9.2*t+pol*mix(2.44,PI,flash)+.45*noise.y;
        vec2 twist=vec2(sin(twisting),cos(twisting))*(.0039+.0012*noise.x);
        vec2 dt=vec2(twist.y,-twist.x)*4.7*change;
        float width=.00051+.13*fp/size;
        float threads=rope(dist+twist,slope+dt,dz,width)+rope(dist-twist,slope-dt,dz,width);
        float glow=rope(dist,slope,dz,.0044+width);
        float ratio=dz/size;
        // Two heat fronts travel from the reconnection sheet down
        // each strand. Their cooler, denser tails drain into the feet.
        // Distance is measured along this loop, evaluated at emission.
        float along=abs(2.*a/PI-1.);
        float age=t-.032*pol-.049*ax;
        float front=1.46*age+1.24*age*age;
        float lag=front-along;
        float burst=contact*(bell(lag/.085)+.63*bell((lag-.29)/.061));
        float strand=threads*.00135/width;
        float trail=contact*smoothstep(-.18,.06,lag)*(1.-smoothstep(.32,.87,lag));
        vec2 offset=vec2(-.008*pol-.004*ribbon.x,.011*trail+.002*noise.x);
        float spray=rope(dist+offset+twist,slope+dt,dz,.00143+width)
                   +rope(dist+.62*offset-twist,slope-dt,dz,.00079+width);
        float clumps=exp2(2.7*ribbon.z+1.3*noise.x);
        float impact=bell((along-.91)/.15)*bell((age-.5)/.18);
        line+=ratio*fade*scatter*(strand*(1.18+3.6*burst)+glow*(flash*.34+burst*.45));
        haze+=ratio*fade*scatter*glow*(.8+bell((ribbon.x+.31*noise.y)*4.5));
        rain+=ratio*fade*scatter*(trail*(spray*clumps*1.84+glow*.43+strand*1.55)+impact*(glow+spray)*1.55);
      }
    }
    result+=closeup*vec4(line*293.,haze*35.,knot*375.,rain*220.);
  }
  return max(vec4(0.),result);
}

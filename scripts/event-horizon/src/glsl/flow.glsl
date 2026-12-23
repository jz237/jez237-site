// Ingoing KS null geodesics in Mino parameter, increasing to the past.
// y = (n_x,n_y,cos(theta),v=1/r). n uses a rotating azimuth so we can
// integrate through either pole. The omitted rotation is integrated below.
// v'^2 = E^2 - B v^2 + 2 K v^3 + C v^4. Its derivative is regular at turns.
vec4 accel(vec4 y, Constants j, float ae2, vec3 radial){
  float v=y.w;
  vec3 a=-(j.B+ae2*(1.+2.*y.z*y.z))*y.xyz;
  a.z+=ae2*y.z;
  return vec4(a,v*(radial.x+v*(1.5*radial.y+2.*radial.z*v)));
}
float rootFraction(float l,float r,float dl,float dr) {
  float x=sat(l/(l-r));
  float c=3.*(r-l)-2.*dl-dr, d=dl+dr-2.*(r-l);
  x=sat(x-(l+x*(dl+x*(c+x*d)))/(dl+x*(2.*c+3.*x*d)));
  return x;
}
// (P - dr/dchi)/Delta = K/(P + dr/dchi). Use the form with no
// cancellation at the horizon for the rays that traverse it.
float ksFactor(float v,float dv,Constants j) {
  float a=uHole.x,w=j.E+j.b*v*v;
  float delta=1.-2.*v+a*a*v*v;
  if(w>=0. && dv<=0.)return j.K*v*v/max(1.e-12,w-dv);
  if(delta<0.)return (w+dv)/min(-1.e-10,delta);
  return max(0.,w+dv)/max(1.e-10,delta);
}
// Approaching the outer horizon from outside along a captured ray,
// w = K v²/(E + b v² + dv) + 2 dv/Delta. Integrate the smooth first
// term numerically and add the two logarithms of the second only at
// an emission event. Even the last fractional step can cover most of
// the remaining distance to the horizon.
float regularKS(float v,float dv,Constants j,bool split){
  return split?j.K*v*v/max(1.e-12,j.E+j.b*v*v+dv):ksFactor(v,dv,j);
}
vec2 poleIntegral(float start,float v,float gap) {
  float p=uHole.y,m=2.-p;
  float outer=log(max(1.e-12,gap)/(1./p-start));
  float inner=log((1.-m*v)/(1.-m*start));
  return vec2(2.*(inner-outer)/(p-m),4.*(log(v/start)+(m*inner-p*outer)/(p-m)));
}
// A clock for a source at infinity. The common radial flight time is
// infinite. Along the past ray t_KS + r has a finite limit. Evaluate
// -(d/dchi)(t_KS+r), rationalising E+dv when v tends to zero, so the
// direct and wound images can show different phases of the same event.
float distantRate(float v,float dv,float c,float ks,Constants j){
  float radial=dv<0. ? (j.B-v*(2.*j.K+j.C*v))/max(1.e-15,j.E-dv)
                     : (j.E+dv)/max(1.e-15,v*v);
  float w=2.*ks/max(1.e-12,v);
  return radial+w+j.E*sq(uHole.x*c);
}
// In the thin higher images use a finer interval than the full-frame
// direction field. Keep this factor in one place for the GPU checks.
const float ringInterval=.53;
struct RayMap {vec4 sky; vec4 front; vec4 back; vec4 third; vec4 fourth; vec4 fifth; float skyTime; vec2 pole;};
// Correct only the last near-horizon hit. Keeping this outside the
// propagation loop allows all detector taps to share one calculation.
void refineTerminal(inout RayMap m,vec2 tap){
  if(m.pole.x<=0.)return;
  bool fifth=m.pole.y>0.;
  float gap=horizonGap(tap,abs(m.pole.y),m.pole.x,fifth?4:3);
  float phase=log(gap/m.pole.x)/(uHole.y-1.);
  vec4 e=fifth?m.fifth:m.fourth;
  e.xy=rot(uHole.x*phase)*e.xy;
  e.z+=2.*uHole.y*phase;
  if(fifth)m.fifth=e;
  else m.fourth=e;
}
void traceKerr(vec3 d,float interval,vec2 tap,out RayMap m) {
  m=RayMap(vec4(0),vec4(0),vec4(0),vec4(0),vec4(0),vec4(0),uEye.x,vec2(0.));
  Constants j=invariants(d);
  bool escape=escapeCone(j);
  float a=uHole.x, ae2=sq(a*j.E), c=uEye.y,s=uEye.z;
  vec4 y=vec4(s,0.,c,1./uEye.x);
  vec4 z=vec4(-c*j.pTheta,-j.L/s,s*j.pTheta,j.dv);
  float phi=uEye.w-atan(a*y.w), dt=0.;
  int hits=0;
  float poleStart=0.;
  bool outside=uEye.x>=uHole.y;
  // Near an unstable circular photon orbit, direct propagation
  // amplifies an O(epsilon) energy error exponentially. Shift to
  // x=v-vc, where the exact radial quartic has no linear term:
  // (dv/dchi)^2 = minimum + x^2 (A + x (D + x C)).
  float centre=0., minimum=0.;
  vec3 radial=vec3(-j.B,2.*j.K,j.C);
  if(interval<.9 && uMode==0 && j.E>0. && j.B>0.){
    float disc=9.*j.K*j.K+8.*j.C*j.B;
    if(disc>0.){
      float vc=2.*j.B/(3.*j.K+sqrt(disc));
      float f=j.E*j.E+vc*vc*(-j.B+vc*(2.*j.K+vc*j.C));
      // The prograde capture boundary spreads the fourth and fifth
      // images over a wider range of minima at high spin.
      float band=.0055+.04*smoothstep(.90,.985,a);
      if(abs(f)<band*sq(j.E) && vc*uHole.y<1. && (y.w-vc)*z.w<=0.){
        minimum=criticalDepth(vc,tap,j);
        centre=vc;
        z.x=-c*j.pTheta;
        z.z=s*j.pTheta;
        ae2=sq(a*j.E);
        radial=vec3(j.B+2.*j.C*vc*vc,2.*j.K+4.*j.C*vc,j.C);
        float x=y.w-vc;
        float d=sq(x)*(radial.x+x*(radial.y+x*radial.z));
        if(d+minimum>1.e-7*sq(j.E))z.w=sign(z.w)*sqrt(d+minimum);
        escape=minimum<0.?y.w<vc:z.w<0. && (outside || 2.*uHole.y*j.E>a*j.L);
      }
    }
  }
  if(!escape && !uDisk)return;
  y.w-=centre;
  float freq=max(max(abs(j.B)+ae2,j.K*.25),.0001);
  // Tighten the step as the infaller approaches the inner horizon.
  // A full detector tap already resolves the direction. Choose its
  // integration interval from conditioning, not from canvas size.
  // Keep the closest approaches and the outgoing horizon branch
  // finer. The debris pass supplies its own smaller step.
  float width=interval*uStep;
  if(uMode==0 && uStep>.1 && interval<.9){
    width=.145;
    if(centre!=0.){
      float q=abs(minimum)/sq(j.E);
      width=q<.00048 || (outside && !escape)?.093:.108;
      // At high spin the two horizon poles approach each other.
      // Small radial errors then produce much larger angular errors.
      width*=1.-.5*smoothstep(.90,.985,a);
    }
    interval=width/.15;
  }
  float spacing=width*mix(.48,1.,smoothstep(.02,.88,uEye.x-(2.-uHole.y)));
  float hScale=spacing*inversesqrt(freq);
  bool forbidden=2.*uHole.y*j.E<=a*j.L;
  vec4 carry=vec4(0.);
  int count=int(float(uLimit)/interval);
  for(int i=0;i<count;i++){
    float v=y.w+centre;
    // Resolve the steep inner radial potential and critical whirls.
    float h=min(hScale,spacing*inversesqrt(max(.0001,abs(-j.B+6.*v*(j.K+j.C*v)))));
    h=min(h,.68/max(.0001,abs(j.E)));
    // Fourth order Runge–Kutta–Nyström. The Hermite extension is used
    // for equatorial events, infinity and delay quadrature.
    vec4 k1=accel(y,j,ae2,radial);
    vec4 k2=accel(y+h*(.5*z+.125*h*k1),j,ae2,radial);
    vec4 k3=accel(y+h*(z+.5*h*k2),j,ae2,radial);
    vec4 move=h*(z+(h/6.)*(k1+2.*k2));
    vec4 push=(h/6.)*(k1+4.*k2+k3);
    vec4 next=y+move;
    vec4 vel=z+push;
    if(centre!=0.){
      // The polar and radial phases set the distance of a crossing
      // from the horizon. Carry the rounding of both between steps.
      // Match the phase of the linearised oscillator and the
      // exponential radial mode. For y''=k y the RKN step misses
      // h^5 k^2 y'/120 in y and overshoots h^5 k^2 y''/480 in y'.
      // The mean phase defect is (1/120 - 1/480)/2 = 1/320.
      vec2 g=vec2(j.B,radial.x);
      vec2 phase=(sq(h*h)*h/320.)*g*g;
      carry.xy+=phase*z.zw;
      carry.zw+=phase*k1.zw;
      vec4 delta=vec4(move.zw,push.zw)+carry;
      vec4 start=vec4(y.zw,z.zw);
      vec4 finish=uintBitsToFloat(floatBitsToUint(start+delta)&uvec4(0xfffffffeu));
      carry=(start-finish)+delta;
      next.zw=finish.xy;
      vel.zw=finish.zw;
      // Project both components onto the same radial integral. At a
      // turn adjust the position, on a fast leg adjust the momentum.
      // This stays regular where taking a signed square root would
      // require a branch change. Keep the small x across steps.
      float r=next.w, rr=r*r, dd=vel.w*vel.w;
      float f=rr*(radial.x+r*(radial.y+r*radial.z));
      float slope=rr*(radial.x+r*(1.5*radial.y+2.*r*radial.z));
      float drift=vel.w*carry.w-r*(radial.x+r*(1.5*radial.y+2.*r*radial.z))*carry.y;
      float eps=dd+slope>1.e-25?(.5*(dd-f-minimum)+drift)/(dd+slope):0.;
      carry.yw+=eps*vec2(r,-vel.w);
    }
    float relative=next.w;
    y.w=v;
    next.w+=centre;
    if(!outside && forbidden && (next.w*uHole.y<=1. || vel.w>0.))return;
    bool far=next.w<=0.;
    bool polar=uDisk && (y.z>0.)!=(next.z>0.);
    float end=far?rootFraction(v,next.w,h*z.w,h*vel.w):1.;
    float x=polar?rootFraction(y.z,next.z,h*z.z,h*vel.z):2.;
    vec4 p=h*z,q=3.*(next-y)-h*(2.*z+vel),o=h*(z+vel)+2.*(y-next);
    if(centre!=0. && !escape && outside && poleStart==0. && v*uHole.y>.71 && z.w>0. && !forbidden)poleStart=v;
    bool split=poleStart>0.;
    float w1=regularKS(v,z.w,j,split);
    vec4 halfStep=y+.5*(p+.5*(q+.5*o));
    float halfVel=z.w+(q.w+.75*o.w)/h;
    float w2=regularKS(halfStep.w,halfVel,j,split);
    float w3=regularKS(next.w,vel.w,j,split);
    float avg=(w1+4.*w2+w3)/6.;
    if(escape && !far){
      m.skyTime-=h*(distantRate(v,z.w,y.z,w1,j)+4.*distantRate(halfStep.w,halfVel,halfStep.z,w2,j)
          +distantRate(next.w,vel.w,next.z,w3,j))/6.;
    }
    // Integral of the interpolating quadratic at the event.
    if(x<end || far) {
      float t0=min(x,end);
      vec4 hit=y+t0*(p+t0*(q+t0*o));
      float w=w1+t0*(2.*w2-.5*w3-1.5*w1+t0*(2./3.)*(w1+w3-2.*w2));
      // Do not extrapolate the delay across the outer horizon. An
      // unresolved outgoing photon can straddle the pole within a step.
      // Re-evaluate the quadrature on the physical part up to the hit.
      float u=.5*t0;
      vec4 mid=y+u*(p+u*(q+u*o));
      float vm=z.w+u*(2.*q.w+3.*u*o.w)/h;
      float ve=z.w+t0*(2.*q.w+3.*t0*o.w)/h;
      float wm=regularKS(mid.w,vm,j,split),we=regularKS(hit.w,ve,j,split);
      if(x<end)w=(w1+4.*wm+we)/6.;
      float az=phi+h*t0*a*(j.E-w);
      if(x<end && hit.w>1./48. && hit.w<1./(.83*uHole.y) && (hit.w*uHole.y<=1. || !outside) && (outside || !forbidden || hit.w*uHole.y>1.)){
        float r=1./hit.w;
        // The integral of 1/v^2 for a linear v is h/(v0*v1).
        float inv2=r/v+2./3.*(1./sq(mid.w)-4./sq(v+hit.w));
        float polarDelay=a*a*(sq(y.z)+4.*sq(mid.z))/6.;
        float delay=dt-h*t0*(j.E*(inv2+polarDelay)+(w1/v+4.*wm/mid.w+we*r)/3.);
        if(split){
          float gap=1./uHole.y-hit.w;
          if(gap<.002 && minimum>0. && hits>=3 && uEye.x>uHole.y && j.dv>0.)
            m.pole=vec2(gap,hits==4?centre:-centre);
          vec2 exact=poleIntegral(poleStart,hit.w,gap);
          az-=a*exact.x;
          delay-=exact.y;
        }
        float dv=ve;
        vec4 event=vec4(rot(az+atan(a*hit.w))*normalize(hit.xy)*r,delay,dv);
        if(hits==0)m.front=event;
        else if(hits==1)m.back=event;
        else if(hits==2)m.third=event;
        else if(hits==3)m.fourth=event;
        else if(hits==4)m.fifth=event;
        hits++;
      }
    }
    if(far) {
      if(escape){
        vec3 n=y.xyz+end*(p.xyz+end*(q.xyz+end*o.xyz));
        float s0=.5*end;
        vec4 center=y+s0*(p+s0*(q+s0*o));
        float velocity=z.w+s0*(2.*q.w+3.*s0*o.w)/h;
        m.skyTime-=h*end*(distantRate(v,z.w,y.z,w1,j)+4.*distantRate(center.w,velocity,center.z,ksFactor(center.w,velocity,j),j)
            +distantRate(0.,-j.E,n.z,0.,j))/6.;
        float w=w1+end*(2.*w2-.5*w3-1.5*w1+end*(2./3.)*(w1+w3-2.*w2));
        m.sky=vec4(normalize(vec3(rot(phi+h*end*a*(j.E-w))*n.xy,n.z)),1./j.E);
      }
      return;
    }
    if(!escape && ((outside && next.w*uHole.y>=1.) || (z.w>0. && v*uHole.y>1.)
       || (!outside && next.w*uHole.y<=1. && 2.*uHole.y*j.E<=uHole.x*j.L)))return;
    float midV=v+.5*(p.w+.5*(q.w+.5*o.w));
    float midZ=y.z+.5*(p.z+.5*(q.z+.5*o.z));
    float invSquare=1./(v*next.w)+2./3.*(1./sq(midV)-4./sq(v+next.w));
    dt-=h*(j.E*(invSquare+a*a*(sq(y.z)+4.*sq(midZ)+sq(next.z))/6.)
      +(w1/v+4.*w2/midV+w3/next.w)/3.);
    phi+=h*a*(j.E-avg);
    outside=outside||next.w*uHole.y<1.;
    y=next;
    y.w=relative;
    z=vel;
  }
  // Only the unresolved sub-pixel critical tail can reach the iteration cap.
  if(escape)m.sky=vec4(normalize(vec3(rot(phi)*y.xy,y.z)),1./j.E);
  return;
}

// Ingoing KS null geodesics in Mino parameter, increasing to the past.
// y = (n_x,n_y,cos(theta),v=1/r). n uses a rotating azimuth so we can
// integrate through either pole. The omitted rotation is integrated below.
// v'^2 = E^2 - B v^2 + 2 K v^3 + C v^4. Its derivative is regular at turns.
vec4 accel(vec4 y, Constants j, float ae2){
  float v=y.w;
  vec3 a=-(j.B+ae2*(1.+2.*y.z*y.z))*y.xyz;
  a.z+=ae2*y.z;
  return vec4(a,v*(-j.B+v*(3.*j.K+2.*j.C*v)));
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
struct RayMap {vec4 sky; vec4 front; vec4 back; vec4 third; vec4 fourth; vec4 fifth; float skyTime;};
void traceKerr(vec3 d,float interval,out RayMap m) {
  m=RayMap(vec4(0),vec4(0),vec4(0),vec4(0),vec4(0),vec4(0),uEye.x);
  Constants j=invariants(d);
  bool escape=escapeCone(j);
  if(!escape && !uDisk)return;
  float a=uHole.x, ae2=sq(a*j.E), c=uEye.y,s=uEye.z;
  vec4 y=vec4(s,0.,c,1./uEye.x);
  vec4 z=vec4(-c*j.pTheta,-j.L/s,s*j.pTheta,j.dv);
  float phi=uEye.w-atan(a*y.w), dt=0.;
  int hits=0;
  float freq=max(max(abs(j.B)+ae2,j.K*.25),.0001);
  // Tighten the step as the infaller approaches the inner horizon.
  float spacing=interval*uStep*mix(.48,1.,smoothstep(.02,.88,uEye.x-(2.-uHole.y)));
  float hScale=spacing*inversesqrt(freq);
  bool outside=uEye.x>=uHole.y;
  bool forbidden=2.*uHole.y*j.E<=a*j.L;
  int count=int(float(uLimit)/interval);
  for(int i=0;i<count;i++){
    float v=y.w;
    // Resolve the steep inner radial potential and critical whirls.
    float h=min(hScale,spacing*inversesqrt(max(.0001,abs(-j.B+6.*v*(j.K+j.C*v)))));
    h=min(h,.68/max(.0001,abs(j.E)));
    // Fourth order Runge–Kutta–Nyström. The Hermite extension is used
    // for equatorial events, infinity and delay quadrature.
    vec4 k1=accel(y,j,ae2);
    vec4 k2=accel(y+h*(.5*z+.125*h*k1),j,ae2);
    vec4 k3=accel(y+h*(z+.5*h*k2),j,ae2);
    vec4 next=y+h*(z+(h/6.)*(k1+2.*k2));
    vec4 vel=z+(h/6.)*(k1+4.*k2+k3);
    if(!outside && forbidden && (next.w*uHole.y<=1. || vel.w>0.))return;
    bool far=next.w<=0.;
    bool polar=uDisk && (y.z>0.)!=(next.z>0.);
    float end=far?rootFraction(v,next.w,h*z.w,h*vel.w):1.;
    float x=polar?rootFraction(y.z,next.z,h*z.z,h*vel.z):2.;
    vec4 p=h*z,q=3.*(next-y)-h*(2.*z+vel),o=h*(z+vel)+2.*(y-next);
    float w1=ksFactor(v,z.w,j);
    vec4 halfStep=y+.5*(p+.5*(q+.5*o));
    float halfVel=z.w+(q.w+.75*o.w)/h;
    float w2=ksFactor(halfStep.w,halfVel,j);
    float w3=ksFactor(next.w,vel.w,j);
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
      float wm=ksFactor(mid.w,vm,j),we=ksFactor(hit.w,ve,j);
      if(x<end)w=(w1+4.*wm+we)/6.;
      float az=phi+h*t0*a*(j.E-w);
      if(x<end && hit.w>1./48. && hit.w<1./(.83*uHole.y) && (hit.w*uHole.y<=1. || !outside) && (outside || !forbidden || hit.w*uHole.y>1.)){
        float r=1./hit.w;
        // The integral of 1/v^2 for a linear v is h/(v0*v1).
        float inv2=r/v+2./3.*(1./sq(mid.w)-4./sq(v+hit.w));
        float polarDelay=a*a*(sq(y.z)+4.*sq(mid.z))/6.;
        float delay=dt-h*t0*(j.E*(inv2+polarDelay)+(w1/v+4.*wm/mid.w+we*r)/3.);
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
    z=vel;
  }
  // Only the unresolved sub-pixel critical tail can reach the iteration cap.
  if(escape)m.sky=vec4(normalize(vec3(rot(phi)*y.xy,y.z)),1./j.E);
  return;
}

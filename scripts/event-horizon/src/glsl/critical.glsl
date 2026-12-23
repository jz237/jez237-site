// The sign and small magnitude of the minimum of the radial potential
// distinguish capture, a turn, and a long orbit near the critical curve.
// Calculate it for each critical ray from the pixel, before rounding
// the direction. Each pair carries the high part and its signed remainder.
// The ordinary sky, foreground and most subpixel taps skip this work.
uniform mat4 uRayHigh,uRayLow;
uniform vec4 uRayScale;
float leading(float x){
  // An explicit rounding boundary keeps the shader compiler from
  // combining an expression with its own rounding error.
  return uintBitsToFloat(floatBitsToUint(x)&0xfffffffeu);
}
vec2 combine(float a,float b){
  float s=leading(a+b);
  float e=abs(a)>=abs(b)?(a-s)+b:(b-s)+a;
  return vec2(s,e);
}
// The product and the sum of the high words dominate their
// residuals. Preserve the exact difference without sorting the pair.
vec2 pack2(float hi,float tail){
  float s=leading(hi+tail);
  return vec2(s,(hi-s)+tail);
}
vec2 add2(vec2 a,vec2 b){
  vec2 c=combine(a.x,b.x);
  return pack2(c.x,c.y+(a.y+b.y));
}
vec2 mul2(vec2 a,vec2 b){
  // Split the operands at 12 significant bits so that the high ×
  // high product fits in one binary32 word.
  vec2 hi=uintBitsToFloat(floatBitsToUint(vec2(a.x,b.x))&uvec2(0xfffff000u));
  vec2 lo=vec2(a.x,b.x)-hi;
  float p=leading(a.x*b.x);
  float e=((hi.x*hi.y-p)+hi.x*lo.y+lo.x*hi.y)+lo.x*lo.y;
  return pack2(p,e+(a.x*b.y+a.y*b.x));
}
vec2 row2(int i,vec2 x,vec2 y,vec2 w) {
  vec4 a=uRayHigh[i],b=uRayLow[i];
  vec2 left=add2(mul2(vec2(a.x,b.x),x),mul2(vec2(a.y,b.y),y));
  return add2(left,add2(vec2(a.z,b.z),mul2(vec2(a.w,b.w),w)));
}
float quotient(vec2 a,vec2 b){
  float q=a.x/b.x;
  return q+add2(a,-mul2(vec2(q,0.),b)).x/b.x;
}
void detectorForms(vec2 tap,out vec2 len2,out vec2 norm,
                   out vec2 energy,out vec2 b,out vec2 polar,out vec2 l){
  vec2 h=sensorPosition()-.5*uSize;
  vec2 x=combine(h.x,tap.x),y=combine(h.y,tap.y);
  len2=add2(vec2(1.,0.),mul2(uRayScale.xy,add2(mul2(x,x),mul2(y,y))));
  norm=vec2(sqrt(len2.x),0.);
  norm=pack2(norm.x,add2(len2,-mul2(norm,norm)).x*(.5/norm.x));
  // E, b, p_theta and L/sin(theta)-a E sin(theta) depend linearly on
  // the unnormalised input ray and its length. Normalise only at the end.
  // uLimit is at least 100 for every detailed pass. Keeping the
  // small loops uniform-bounded prevents expansion of the paired
  // arithmetic into many copies in the shader compiler.
  vec2 forms[4];
  for(int i=0;i<min(4,uLimit);i++)forms[i]=row2(i,x,y,norm);
  energy=forms[0];
  b=forms[1];
  polar=forms[2];
  l=forms[3];
}
float criticalDepth(inout float v,vec2 tap,inout Constants j){
  vec2 len2,norm,energy,b,polar,l;
  detectorForms(tap,len2,norm,energy,b,polar,l);
  vec2 K=add2(mul2(polar,polar),mul2(l,l));
  // Refine the stationary point once. Also round the angular and
  // radial coefficients from the same initial data so the two
  // phases stay locked together over many turns.
  vec2 B=add2(K,-2.*mul2(b,energy));
  vec2 C=add2(mul2(b,b),-mul2(uRayScale.zw,K));
  vec2 initial=vec2(v,0.);
  vec2 residual=add2(-B,mul2(initial,add2(mul2(vec2(3.,0.),K),2.*mul2(initial,C))));
  v-=residual.x/(3.*K.x+4.*v*C.x);
  j.E=quotient(energy,norm);
  j.b=quotient(b,norm);
  j.pTheta=quotient(polar,norm);
  j.B=quotient(B,len2);
  j.C=quotient(C,len2);
  j.K=quotient(K,len2);
  vec2 vv=mul2(vec2(v,0.),vec2(v,0.));
  vec2 P=add2(energy,mul2(b,vv));
  vec2 delta=add2(combine(1.,-2.*v),mul2(uRayScale.zw,vv));
  vec2 minimum=add2(mul2(P,P),-mul2(mul2(K,vv),delta));
  return quotient(minimum,len2);
}

// Very close to the outer horizon, even the rounded inverse radius
// of an otherwise accurate event is too coarse for the azimuthal log.
// Reconstruct the small gap from the difference of the separated
// radial and polar Mino times. No nearly equal radii are subtracted.
uniform vec4 uRayOrigin;
uniform vec2 uRayCos;
vec2 sq2(vec2 a){return mul2(a,a);}
vec2 div2(vec2 a,vec2 b){
  float q=leading(a.x/b.x);
  return pack2(q,add2(a,-mul2(vec2(q,0.),b)).x/b.x);
}
vec2 root2(vec2 a){
  float q=leading(sqrt(max(0.,a.x)));
  return pack2(q,.5*add2(a,-sq2(vec2(q,0.))).x/max(q,1.e-18));
}
// Carlson's symmetric integral RF. Duplication divides the spread
// by four. The mean has only a second-order residual after 9 steps.
vec2 carlson(vec2 x,vec2 y,vec2 z){
  for(int i=0;i<min(9,uLimit);i++){
    vec2 a=root2(x),b=root2(y),c=root2(z);
    vec2 l=add2(mul2(a,add2(b,c)),mul2(b,c));
    x=.25*add2(x,l);
    y=.25*add2(y,l);
    z=.25*add2(z,l);
  }
  vec2 total=add2(x,add2(y,z));
  return div2(root2(mul2(vec2(3.,0.),total)),total);
}
// A panel uses the eight Gauss-Legendre nodes in symmetric pairs.
// A cubic map concentrates evaluations near the radial minimum.
const vec2 gaussX[4]=vec2[4](
  vec2(0.1834346354007721,7.094877713109682e-9),
  vec2(0.5255324244499207,-1.4533591663479228e-8),
  vec2(0.7966665029525757,-2.5538948955627916e-8),
  vec2(0.9602898359298706,2.0567665681703318e-8));
const vec2 gaussW[4]=vec2[4](
  vec2(0.3626837730407715,1.0337590505837824e-8),
  vec2(0.313706636428833,9.449054316768013e-9),
  vec2(0.22238104045391083,-6.000536317829486e-9),
  vec2(0.10122853517532349,1.1150528139713956e-9));
float horizonGap(vec2 tap,float vc,float raw,int hits){
  vec2 len2,norm,E,b,pt,L;
  detectorForms(tap,len2,norm,E,b,pt,L);
  vec2 K=add2(sq2(pt),sq2(L)),B=add2(K,-2.*mul2(b,E));
  vec2 C=add2(sq2(b),-mul2(uRayScale.zw,K)),E2=sq2(E);
  vec2 aE=mul2(uRayScale.zw,E2),mu2=sq2(uRayCos);
  vec2 pol=add2(sq2(pt),-mul2(mu2,sq2(pt)));
  vec2 Q=add2(pol,mul2(mu2,add2(B,mul2(aE,mu2))));
  if(Q.x<=0.)return raw;
  // z is the squared cosine at the polar turning point.
  vec2 z=div2(2.*Q,add2(B,root2(add2(sq2(B),4.*mul2(aE,Q)))));
  vec2 A=add2(B,mul2(aE,z)),U=add2(A,mul2(aE,mu2));
  // Complete polar quarter-period and the portion between the
  // equator and the observer, in the same normalisation as R.
  vec2 quarter=carlson(vec2(0.),add2(A,mul2(aE,z)),A);
  vec2 initial=mul2(div2(uRayCos.x>=0.?uRayCos:-uRayCos,root2(z)),
      carlson(div2(mul2(A,pol),mul2(z,U)),U,A));
  bool outward=uRayCos.x*pt.x>0.;
  vec2 polar=add2(mul2(vec2(2.*float(hits+(outward?1:0)),0.),quarter),outward?-initial:initial);
  vec2 H=uRayOrigin.zw,peak=vec2(vc,0.);
  vec2 integral=-polar;
  int panels=min(16,uLimit);
  for(int side=0;side<min(2,uLimit);side++){
    vec2 span=add2(side==0?uRayOrigin.xy:H,-peak);
    vec2 sum=vec2(0.);
    for(int i=0;i<8*panels;i++){
      int k=i%4;
      vec2 t=add2(vec2(float(2*(i/8)+1),0.),i%8<4?gaussX[k]:-gaussX[k])*(.5/float(panels));
      vec2 t2=sq2(t);
      vec2 v=add2(peak,mul2(span,mul2(t,t2)));
      vec2 p=add2(-B,mul2(v,add2(2.*K,mul2(v,C))));
      vec2 R=add2(E2,mul2(sq2(v),p));
      if(R.x<=0.)return raw;
      sum=add2(sum,div2(mul2(gaussW[k],t2),root2(R)));
    }
    integral=add2(integral,(side==0?-1.:1.)*mul2(span,mul2(vec2(1.5/float(panels),0.),sum)));
  }
  // Taylor expansion back from v = 1/r+ using dv, d²v and d³v.
  float dt=integral.x, u=H.x;
  float P=E.x+b.x*u*u;
  float accel=u*(-B.x+u*(3.*K.x+2.*u*C.x));
  float slope=-B.x+u*(6.*K.x+6.*u*C.x);
  float gap=dt*(P+dt*(-.5*accel+dt*slope*P/6.));
  // An inner branch, a double root or a skipped first event beyond
  // the emitting disk can invalidate this monotonic radial segment.
  return gap>0. && abs(gap-raw)<.00001?gap:raw;
}

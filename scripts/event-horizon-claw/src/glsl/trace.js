// Backward light tracing through Kerr in ingoing Kerr–Schild coordinates.
// Every ray ends in one of three ways: it reaches the far sky, it is absorbed in the disk's
// light, or it piles up on the outer horizon and never resolves. The last kind is the black.
export const kerrGLSL = /* glsl */ `
uniform float A; uniform float RP;
float kr(vec3 x){ float b=dot(x,x)-A*A, q=2.*A*x.z, d=sqrt(b*b+q*q); return b>=0.? sqrt(.5*(b+d)) : abs(q)*.5/sqrt(.5*(d-b)); }
void flow(vec3 x, vec3 p, float pt, out vec3 dx, out vec3 dp, out float dt, out float r){
  r=kr(x); float r2=r*r, AA=r2+A*A, D=r2*r2+A*A*x.z*x.z, iD=1./D, iA=1./AA;
  float f=2.*r2*r*iD; vec3 l=vec3((r*x.x+A*x.y)*iA,(r*x.y-A*x.x)*iA,x.z/r);
  float S=-pt+dot(l,p), q=f*S, h=.5*S*S;
  vec3 gr=vec3(r2*r*x.x,r2*r*x.y,r*x.z*AA)*iD;
  float fr=6.*r2*iD-8.*r2*r2*r2*iD*iD, fz=-4.*r2*r*A*A*x.z*iD*iD;
  float K=(x.x*p.x+x.y*p.y)*iA-(l.x*p.x+l.y*p.y)*2.*r*iA-x.z*p.z/r2;
  dx=p-q*l; dt=-pt+q;
  dp=h*fr*gr+q*(K*gr+vec3((r*p.x-A*p.y)*iA,(A*p.x+r*p.y)*iA,p.z/r)); dp.z+=h*fz;
}`;

export const traceGLSL = kerrGLSL + /* glsl */ `
uniform vec3 uX; uniform vec4 uU, uE1, uE2, uE3; // position; covariant frame legs (t,x,y,z)
uniform float uSlab, uRin, uRout; uniform float uTol;
#define MAXSTEP 150
struct Hit { uvec4 a,b,c,d; };
float slabH(vec3 x){ float q=length(x.xy); return uSlab*q; }
vec3 gradUp(vec3 x){ return vec3(x.xy,0.); }
float slabF(vec3 x){ return abs(x.z)-slabH(x); }
vec3 herm(vec3 a, vec3 b, vec3 va, vec3 vb, float h, float u){ float w=1.-u;
  return (1.+2.*u)*w*w*a+u*u*(3.-2.*u)*b+h*(u*w*w*va-u*u*w*vb); }
// An eye level with the disk but outside it starts in the open: the gas begins only when the ray gets there.
// Local direction n (inward, up, spinward) -> everything that ray can tell us.
Hit traceRay(vec3 n){
  vec4 P=uU-n.x*uE1-n.y*uE2-n.z*uE3; float pt=P.x; vec3 p=P.yzw, x=uX; float t=0.;
  float L=x.x*p.y-x.y*p.x;
  vec3 k1,k2,k3,k4,k5,k6,k7,q1,q2,q3,q4,q5,q6,q7; float t1,t2,t3,t4,t5,t6,t7,r;
  flow(x,p,pt,k1,q1,t1,r);
  float h=-.04*max(r,.15)/length(k1); uint fate=1u, np=0u, sides=0u; uvec4 pass[3];
  pass[0]=uvec4(0u); pass[1]=uvec4(0u); pass[2]=uvec4(0u);
  uint spec=0u; bool inside=slabF(x)<0.&&uRout>0.; float wall=uRout*1.15; bool level=inside&&length(x.xy)>wall; if(level) inside=false;   vec3 ent=x; float entT=0.; bool open=inside, done=false; uint entSide=x.z>=0.?1u:0u, way=0u; float cR=0.; bool cW=false, eW=dot(gradUp(x),-k1)>0.;
  float rprev=r; vec3 sky=vec3(0,0,1);
  for(int i=0;i<MAXSTEP;i++){
    float d1,rr; 
    flow(x+h*(.2*k1), p+h*(.2*q1), pt,k2,q2,t2,rr);
    flow(x+h*(.075*k1+.225*k2), p+h*(.075*q1+.225*q2), pt,k3,q3,t3,rr);
    flow(x+h*(44./45.*k1-56./15.*k2+32./9.*k3), p+h*(44./45.*q1-56./15.*q2+32./9.*q3), pt,k4,q4,t4,rr);
    flow(x+h*(2.9525986892*k1-11.5957933242*k2+9.8228928517*k3-.2908093278*k4), p+h*(2.9525986892*q1-11.5957933242*q2+9.8228928517*q3-.2908093278*q4), pt,k5,q5,t5,rr);
    flow(x+h*(2.8462752525*k1-10.7575757576*k2+8.9064227177*k3+.2784090909*k4-.2735313036*k5), p+h*(2.8462752525*q1-10.7575757576*q2+8.9064227177*q3+.2784090909*q4-.2735313036*q5), pt,k6,q6,t6,rr);
    vec3 xn=x+h*(.0911458333*k1+.4492362983*k3+.6510416667*k4-.3223761792*k5+.1309523810*k6);
    vec3 pn=p+h*(.0911458333*q1+.4492362983*q3+.6510416667*q4-.3223761792*q5+.1309523810*q6);
    float rn; flow(xn,pn,pt,k7,q7,t7,rn);
    vec3 e=h*(.0012326389*k1-.0042527703*k3+.0369791667*k4-.0508637972*k5+.0419047619*k6-.025*k7);
    vec3 eq=h*(.0012326389*q1-.0042527703*q3+.0369791667*q4-.0508637972*q5+.0419047619*q6-.025*q7);
    float err=max(length(e)/(rn+.2), length(eq)/(length(pn)+.05))/uTol;
    if(!(err<4.)) { h*=(err<1e9)?max(.2,.9*pow(err,-.2)):.2; continue; }
    float dt=h*(.0911458333*t1+.4492362983*t3+.6510416667*t4-.3223761792*t5+.1309523810*t6);
    // the glowing slab, resolved inside the step
    if(!done && np<3u && min(rprev,rn)<uRout*8. && uRout>0.){
      vec3 a=x; float ua=0., Fa=slabF(a);
      for(int j=1;j<=4;j++){ float ub=float(j)*.25; vec3 b=j==4?xn:herm(x,xn,k1,k7,h,ub); float Fb=slabF(b);
        bool cross0=(a.z>0.)!=(b.z>0.);
        float lo=ua, hi=ub; bool graze=false; float ug=0.;
        if(!open && Fb>=0. && !cross0 && min(Fa,Fb)<.6*distance(a,b)){ // a shallow dip into the slab between samples
          float l0=ua,h0=ub; for(int m=0;m<9;m++){ float m1=mix(l0,h0,.382), m2=mix(l0,h0,.618); if(slabF(herm(x,xn,k1,k7,h,m1))<slabF(herm(x,xn,k1,k7,h,m2))) h0=m2; else l0=m1; } ug=.5*(l0+h0); graze=slabF(herm(x,xn,k1,k7,h,ug))<0.; }
        if(level){ if(length(b.xy)<wall){ float l0=ua,h0=ub; for(int m=0;m<9;m++){ float c=.5*(l0+h0); if(length(herm(x,xn,k1,k7,h,c).xy)<wall) h0=c; else l0=c; } level=false; eW=false; ent=herm(x,xn,k1,k7,h,h0); entT=t+dt*h0; entSide=ent.z>0.?1u:0u; open=slabF(ent)<0.; cR=0.; cW=false; lo=h0; if(open) cross0=(ent.z>0.)!=(b.z>0.); } else { a=b; ua=ub; Fa=Fb; if(Fb>=0.) level=false; continue; } }
        if(!open && (Fb<0. || cross0 || graze)){
          float um=graze?ug:ub; if(!graze&&Fb>=0.){ float l0=ua,h0=ub; for(int m=0;m<7;m++){ um=.5*(l0+h0); vec3 c=herm(x,xn,k1,k7,h,um); if((c.z>0.)==(a.z>0.)) l0=um; else h0=um; } um=.5*(l0+h0); }
          float l1=ua,h1=um; for(int m=0;m<9;m++){ float c=.5*(l1+h1); if(slabF(herm(x,xn,k1,k7,h,c))<0.) h1=c; else l1=c; }
          ent=herm(x,xn,k1,k7,h,h1); eW=kr(herm(x,xn,k1,k7,h,h1+.03))>kr(herm(x,xn,k1,k7,h,h1-.03)); entT=t+dt*h1; entSide=a.z>0.?1u:0u; open=true; lo=um; cR=0.; cW=false;
        }
        if(open && cross0){ // the exact radius where this ray meets the midplane, and which way it was moving there
          float l0=ua,h0=ub; for(int m=0;m<12;m++){ float c=.5*(l0+h0); if((herm(x,xn,k1,k7,h,c).z>0.)==(a.z>0.)) l0=c; else h0=c; } float c=.5*(l0+h0); cR=kr(herm(x,xn,k1,k7,h,c)); cW=kr(herm(x,xn,k1,k7,h,c+.03))>kr(herm(x,xn,k1,k7,h,c-.03)); }
        if(open && Fb>=0.){
          float l1=lo,h1=ub; for(int m=0;m<9;m++){ float c=.5*(l1+h1); if(slabF(herm(x,xn,k1,k7,h,c))<0.) l1=c; else h1=c; }
          vec3 ex=herm(x,xn,k1,k7,h,h1); float re=min(kr(ent),kr(ex)), rm=max(kr(ent),kr(ex));
          if(re<uRout && rm>uRin && np<3u){ uint es=b.z>0.?1u:0u;
            pass[np]=uvec4(floatBitsToUint(ent.x),floatBitsToUint(ent.y),packHalf2x16(ex.xy-ent.xy),packHalf2x16(vec2(entT,cR))); if(cW) way|=8192u<<np; if(eW) way|=65536u<<np; if(kr(herm(x,xn,k1,k7,h,h1+.03))>kr(herm(x,xn,k1,k7,h,h1-.03))) way|=524288u<<np;
            sides|=(entSide|(es<<1))<<(2u*np); np++; }
          open=false;
        }
        a=b; ua=ub; Fa=Fb; }
    }
    if(open && np<3u && fate==1u && rn>uRout*1.2 && rn>rprev && slabF(xn)<0.){ spec=512u; // leaves almost level: keep its height at the exit
      pass[np]=uvec4(floatBitsToUint(ent.x),floatBitsToUint(ent.y),packHalf2x16(xn.xy-ent.xy),packHalf2x16(vec2(entT,xn.z/slabH(xn)))); if(eW) way|=65536u<<np; way|=524288u<<np; sides|=entSide<<(2u*np); np++; open=false; done=true; }
    t+=dt; x=xn; p=pn; k1=k7; q1=q7; t1=t7; float rl=rprev; rprev=rn;
    if(rn>400. && dot(x,-k1)>0.){ fate=0u; break; }
    float pp=length(p);
    if(abs(rn-RP)<.02 && pp>90.) break;
    if(pp>1e6) break;
    float g=clamp(.9*pow(max(err,1e-6),-.2),.3,4.); h*=g;
    float lim=(rn<uRout*1.5?.45:rn<uRout*8.?.8:1.6)*rn/length(k1); if(abs(h)>lim) h=-lim;
  }
  if(open && np<3u && min(kr(ent),kr(x))<uRout*8.){ // ended while still inside the slab
    pass[np]=uvec4(floatBitsToUint(ent.x),floatBitsToUint(ent.y),packHalf2x16(x.xy-ent.xy),packHalf2x16(vec2(entT,cR))); if(cW) way|=8192u<<np; if(eW) way|=65536u<<np; if(dot(gradUp(x),-k1)>0.) way|=524288u<<np; sides|=(entSide|((x.z>0.?1u:0u)<<1))<<(2u*np); np++; }
  if(fate==0u){ sky=-normalize(k1); float R=length(x); vec3 q=x/R; float c=dot(sky,q); q-=c*sky; sky=normalize(sky-q*(2./R)/(1.+c)); }
  Hit H; H.a=uvec4(floatBitsToUint(sky), fate|(np<<1)|(sides<<3)|spec|way); H.b=pass[0]; H.c=pass[1]; H.d=pass[2]; return H;
}`;

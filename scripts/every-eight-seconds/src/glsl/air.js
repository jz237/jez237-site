// The air over the bay. Lit country makes the air above it glow; this is what stands up as a wall.
export const airGLSL = /* glsl */ `
uniform float uFog, uAir, uB; const float RE=6371e3;
float hgt(float y0,float dy,float s){ return y0+dy*s+s*s*(1.-dy*dy)/(2.*RE); }
vec2 airDens(vec2 p,float y){ float bank=.55+1.1*fb(p/3900.+vec2(uFT*.004,0.),3)+.7*fb(p/760.+vec2(uFT*.02,3.),3); bank=clamp(bank,.05,1.6); float a=exp(-max(y,0.)/(330.+430.*bank))*(.40+.62*bank), b=exp(-max(y,0.)/(30.+60.*bank*bank))*bank*3.6; return vec2(a+b*uFog,a+b*uFog*.7); }
// returns light scattered toward the eye, and what survives from behind
vec4 litAir(vec3 o,vec3 d,float smax,float j,const int N,vec3 dusk){ float B=uB; vec3 L=vec3(0.); float T=1.,s0=0.; for(int i=0;i<N;i++){ float u=(float(i)+1.)/float(N), s1=smax*u*u; float s=mix(s0,s1,j), ds=s1-s0; s0=s1; float y=hgt(o.y,d.y,s); if(y>3600.&&d.y>0.) break; vec2 p=o.xz+d.xz*s; vec2 q=airDens(p,y); float dd=behind(p); float vf=litBelow(dd,y*.8+25.); vf*=mix(.25+.75*kindle(max(dd,0.),.5),.62,smoothstep(0.,2500.,-dd)); // light thrown forward by the droplets, ahead of the front
   float t=exp(-B*q.y*ds); L+=T*(1.-t)*(uLight*vf*uAir*1.25+dusk); T*=t; } return vec4(L,T); }

// The warm light lifts mist off cold water. A bank of it rides just behind the front: this is the face of the thing.
uniform float uBank; uniform vec3 uSkySide;
vec2 ring(vec3 o,vec3 d,float r){ vec2 q=o.xz-uL0; float a=dot(d.xz,d.xz),b=dot(q,d.xz),c=dot(q,q)-r*r,h=b*b-a*c; if(h<0.) return vec2(1e9,-1e9); h=sqrt(h); return vec2(-b-h,-b+h)/a; }
float mist(vec2 p,float y,float dd,float far){ float top=170.+430.*clamp(.5+1.15*fb(p/1500.+vec2(0.,uFT*.012),3),0.,1.4); float puff=fb(p/420.+vec2(uFT*.03,y/330.),4)+.6*fb(vec2(p.x+p.y*.4,y*1.9)/190.+uFT*.06,3)*(1.-far); top*=.72+.75*puff+.28; float land=smoothstep(-300.,900.,length(p-uL0)-50400.); float env=smoothstep(-90.,160.+120.*puff,dd)*exp(-max(dd-200.,0.)/1500.)*mix(1.,.22,land); return env*smoothstep(top,top*.38,y)*(.65+.9*puff); }
vec4 mistBank(vec3 o,vec3 d,float smax,float j,const int N){ vec2 a=ring(o,d,uR+90.); float s0=max(a.x,0.), s1=min(a.y,smax); if(uR<3000.||s0>=s1) return vec4(0.,0.,0.,1.); vec2 b=ring(o,d,max(uR-4200.,1.)); if(b.x<b.y&&b.x>s0) s1=min(s1,b.x); s1=min(s1,s0+9000.); vec3 L=vec3(0.); float T=1.,ds=(s1-s0)/float(N), far=smoothstep(6000.,22000.,s0);
  for(int i=0;i<N;i++){ float s=s0+ds*(float(i)+j); float y=hgt(o.y,d.y,s); if(y<-5.||y>1300.) continue; vec2 p=o.xz+d.xz*s; float dd=behind(p); float q=mist(p,y,dd,far)*uBank; if(q<=0.) continue; float t=exp(-q*2.3e-3*ds); float up=mist(p,y+140.,dd,1.); float thin=1.-clamp(q*.75,0.,1.); vec3 e=uLight*(1.75*exp(-y/(150.+260.*thin))+.10)*(1.-.62*clamp(up,0.,1.))*kindle(max(dd+60.,0.),.4)*(.8+.35*flare(max(dd,0.)))+uSkySide*(.55+.75*clamp(y/500.,0.,1.)); L+=T*(1.-t)*e; T*=t; if(T<.02) break; }
  return vec4(L,T); }
`;

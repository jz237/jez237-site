// The centre supplies the derivatives and sample count. Later batches
// visit the same taps with the same integration intervals as the loop
// in light.frag. Save widths before the terminal phase correction.
layout(location=0) out vec4 front;
layout(location=1) out vec4 back;
layout(location=2) out vec4 third;
layout(location=3) out vec4 fourth;
layout(location=4) out vec4 fifth;
layout(location=5) out vec4 sky;
layout(location=6) out vec4 extra;
layout(location=7) out vec4 spread;

void main(){
  RayMap m;
  vec2 offset=vec2(0.);
  float retrace=0.;
  bool ring=false;
  int samples=1;
  if(uTap==0){
    Constants j=invariants(viewRay(sensorUV()));
    ring=nearRing(j);
    sampleRays(j,ring,m,retrace);
  }else{
    samples=int(texelFetch(uActive,sensorPixel(),0).y);
    offset=taps[rayIndex()-1];
    retrace=samples==9?ringInterval:.72;
  }
  if(retrace>0.)traceKerr(viewRay(sensorUV()+offset/uSize),retrace,offset,m);
  spread=vec4(0.);
  vec2 rearWidth=vec2(0.);
  if(uTap==0){
    vec3 dx=dFdx(m.sky.xyz),dy=dFdy(m.sky.xyz);
    vec3 widths=vec3(fp(m.front),fp(m.back),fp(m.third));
    spread=vec4(widths,transverse(m.front));
    samples=sampleCount(ring,m,widths,dx,dy);
    rearWidth=vec2(fp(m.fourth),fp(m.fifth));
  }
  refineTerminal(m,offset);
  front=m.front;back=m.back;third=m.third;fourth=m.fourth;fifth=m.fifth;
  sky=m.sky;
  extra=vec4(m.skyTime,float(samples),rearWidth);
}

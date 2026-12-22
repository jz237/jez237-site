layout(location=0) out vec4 skyMap;
layout(location=1) out vec4 hit1;
layout(location=2) out vec4 hit2;
layout(location=3) out vec4 hit3;
void main(){
  vec2 xy=uSize==uTraceSize?uv:(gl_FragCoord.xy-.5)/(uTraceSize-1.);
  RayMap ray=traceKerr(viewRay(xy));
  skyMap=ray.sky; hit1=ray.front; hit2=ray.back; hit3=ray.third;
}

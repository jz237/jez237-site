// The live pass gets g exactly from the observation direction. Reuse
// the remaining channel for delay. The optical test pass stores g.
uniform bool uSkyTime;
layout(location=0) out vec4 skyMap;
layout(location=1) out vec4 hit1;
layout(location=2) out vec4 hit2;
layout(location=3) out vec4 hit3;
void main(){
  vec2 xy=uSize==uTraceSize?uv:(gl_FragCoord.xy-.5)/(uTraceSize-1.);
  RayMap ray;
  traceKerr(viewRay(xy),1.,vec2(0.),ray);
  skyMap=ray.sky;
  if(uSkyTime)skyMap.w=ray.sky.w>0.?ray.skyTime:0.;
  hit1=ray.front; hit2=ray.back; hit3=ray.third;
}

// Single-pass route for devices without eight floating-point outputs.
void main(){
  vec3 d=viewRay(uv);
  Constants j=invariants(d);
  RayMap map;
  float retrace;
  bool ring=nearRing(j);
  sampleRays(j,ring,map,retrace);
  if(retrace>0.)traceKerr(d,retrace,vec2(0.),map);
  vec3 dx=dFdx(map.sky.xyz),dy=dFdy(map.sky.xyz);
  vec3 widths=vec3(fp(map.front),fp(map.back),fp(map.third));
  float shortAxis=transverse(map.front);
  vec2 rearWidth=vec2(fp(map.fourth),fp(map.fifth));
  int samples=sampleCount(ring,map,widths,dx,dy);
  float cone=inversesqrt(float(samples));
  vec3 radiance=vec3(0.);
  Cover cover=clearRay();
  vec4 primary=vec4(0.);
  vec2 centre=map.front.xy;
  for(int tap=0;tap<samples;tap++){
    if(tap>0) {
      vec3 ray=viewRay(uv+taps[tap-1]/uSize);
      traceKerr(ray,samples==9?ringInterval:.72,taps[tap-1],map);
      j=invariants(ray);
    }
    refineTerminal(map,tap==0?vec2(0.):taps[tap-1]);
    vec4 sky=map.sky;
    vec3 bg=vec3(0.);
    if(sky.w>0.)bg=skyLight(normalize(sky.xyz),sky.w,cone*dx,cone*dy,uHole.w+map.skyTime);
    float transmission=layers(map,j,tap,cone,widths,rearWidth,shortAxis,centre,
                              false,false,primary,cover,radiance);
    radiance+=transmission*bg;
  }
  vec3 col=radiance/float(samples)+lamps(d,cover.delay,cover.transparency,cover.farTime,cover.farThrough);
  color=vec4(clamp(col,0.,20000.),1.);
}

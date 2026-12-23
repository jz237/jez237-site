// uTap = -1 stores only the centre's first layer where the sky or gas
// needs extra taps. The normal centre pass and both groups can reuse it.
uniform sampler2D uFront,uBack,uThird,uFourth,uFifth,uBg;
uniform sampler2D uPrimary,uWidths,uCenterFront;
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  ivec2 centrePixel=sensorPixel();
  vec4 meta=texelFetch(uActive,centrePixel,0);
  int tap=rayIndex();
  vec2 st=sensorUV();
  vec3 d=viewRay(st);
  Constants j=invariants(tap==0?d:viewRay(st+taps[tap-1]/uSize));
  RayMap map=RayMap(vec4(0.),texelFetch(uFront,p,0),texelFetch(uBack,p,0),
    texelFetch(uThird,p,0),texelFetch(uFourth,p,0),texelFetch(uFifth,p,0),0.,vec2(0.));
  vec4 size=texelFetch(uWidths,centrePixel,0);
  vec2 centre=texelFetch(uCenterFront,centrePixel,0).xy;
  vec4 primary=uTap>=0 && meta.y>1.?texelFetch(uPrimary,centrePixel,0):vec4(0.);
  Cover cover=clearRay();
  vec3 radiance=vec3(0.);
  float transmission=layers(map,j,tap,inversesqrt(meta.y),size.xyz,meta.zw,size.w,centre,
    uTap<0,uTap==0 && meta.y>1.,primary,cover,radiance);
  if(uTap<0){color=primary;return;}
  radiance+=transmission*texelFetch(uBg,p,0).rgb;
  // The lamp is a detector response, once per pixel, after attenuation.
  // Multiplying by the count cancels the average in the resolve pass.
  if(tap==0)radiance+=meta.y*lamps(d,cover.delay,cover.transparency,cover.farTime,cover.farThrough);
  color=vec4(radiance,meta.y);
}

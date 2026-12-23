// Angular filters are tied to the centre ray. Some adjacent fragments
// need no extra taps, so their gradients must be saved before masking.
uniform sampler2D uSky,uExtra;
layout(location=0) out vec4 light;
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  vec4 sky=texelFetch(uSky,p,0),extra=texelFetch(uExtra,p,0);
  vec3 dx,dy;
  if(uTap==0){dx=dFdx(sky.xyz);dy=dFdy(sky.xyz);}
  else{dx=texelFetch(uDx,sensorPixel(),0).xyz;dy=texelFetch(uDy,sensorPixel(),0).xyz;}
  float cone=inversesqrt(extra.y);
  vec3 bg=vec3(0.);
  if(sky.w>0.)bg=skyLight(normalize(sky.xyz),sky.w,cone*dx,cone*dy,uHole.w+extra.x);
  light=vec4(bg,extra.y);
}

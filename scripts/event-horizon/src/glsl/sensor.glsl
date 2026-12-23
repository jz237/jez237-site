// Coordinates of a detector pixel, shared by the trace and photometry.
// In a group of four extra rays the original pixel occupies a 2 by 2
// block. Recover its centre before adding the original subpixel offset.
#ifdef GROUPED
uniform int uTap,uRow;
uniform sampler2D uActive,uDx,uDy,uRows;
#ifdef CAPTURE_RAYS
uniform sampler2D uColumns;
#endif
ivec2 sensorPixel(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  return uTap>0?p/2:p;
}
int rayIndex(){
  ivec2 q=ivec2(gl_FragCoord.xy)&ivec2(1);
  return uTap>0?uTap+q.x+2*q.y:0;
}
vec2 sensorPosition(){
  return vec2(sensorPixel())+vec2(.5,float(uRow)+.5);
}
vec2 sensorUV(){
  ivec2 p=sensorPixel();
  vec2 home=uv;
  if(uTap<=0){
    ivec2 last=ivec2(uSize)-1;
    int y=p.y+uRow;
    vec4 row=texelFetch(uRows,ivec2(0,min(y,last.y)),0);
    home.y=y>last.y?row.y+row.w:row.y;
    #ifdef CAPTURE_RAYS
    if((last.x&1)==0){
      vec4 col=texelFetch(uColumns,ivec2(min(p.x,last.x),0),0);
      home.x=p.x>last.x?col.x+col.z:col.x;
    }
    #endif
  }else home=vec2(texelFetch(uDx,p,0).w,texelFetch(uDy,p,0).w);
  return home;
}
#else
vec2 sensorPosition(){return gl_FragCoord.xy;}
vec2 sensorUV(){return uv;}
#endif

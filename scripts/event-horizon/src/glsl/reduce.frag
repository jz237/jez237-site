uniform sampler2D uImage;
uniform bool uFirst;
uniform vec2 uPixel;
layout(location=0) out vec4 color;
vec4 getCol(vec2 p){
  vec4 data=texture(uImage,p);
  if(!uFirst)return data;
  vec3 c=data.rgb;
  float b=max(c.r,max(c.g,c.b));
  float logExposure=log2(1.+dot(c,vec3(.2126,.7152,.0722)));
  return vec4(c*smoothstep(.08,1.42,b)/(1.+b*.018),logExposure);
}
void main(){
  vec2 x=vec2(uPixel.x,0),y=vec2(0,uPixel.y);
  vec4 c=getCol(uv)*4.+getCol(uv-x)+getCol(uv+x)+getCol(uv-y)+getCol(uv+y);
  c+=2.*(getCol(uv-.5*(x+y))+getCol(uv+.5*(x+y))+getCol(uv-.5*(x-y))+getCol(uv+.5*(x-y)));
  color=c/16.;
}

varying vec2 vUv;
uniform sampler2D front;
uniform sampler2D back;
uniform float frontKind;
uniform float backKind;
uniform float fade;
uniform float divider;
uniform float t;
uniform float aspect;
uniform vec2 pixel;
uniform vec2 centre;
uniform float grain;
uniform float bloom;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
vec3 film(vec3 c){
  c=max(vec3(0.),c);
  c=(c*(1.92*c+.078))/(c*(1.93*c+.57)+.15);
  c=pow(clamp(c,0.,1.),vec3(.454545));
  float y=dot(c,vec3(.222,.702,.076));
  return mix(vec3(y),c,1.085);
}
vec3 paint(sampler2D source,vec2 uv,float j){
  vec3 c=texture2D(source,uv).rgb;
  if(j<2.5)return c;
  if(j<3.5){
    vec3 a=pow(max(vec3(0.),c),vec3(.47));
    float d=hash(floor(uv*vec2(604.*aspect,604.)));
    return floor(a*31.+d)/31.;
  }
  if(bloom>.5){
    vec3 a=textureLod(source,uv,3.).rgb;
    vec3 b=textureLod(source,uv,5.).rgb;
    c+=max(vec3(0.),a-.74)*.125+max(vec3(0.),b-.52)*.16;
  }
  float l=length((uv-.5)*vec2(.97,1.02));
  c*=1.-smoothstep(.28,.76,l)*.31;
  c+=vec3(.003,.007,.012);
  vec3 o=film(c*.94);
  o+=(hash(uv*vec2(1680.,1040.)+fract(t))-.5)*grain;
  return o;
}
void main(){
 vec2 uv=vUv;
 vec3 c=paint(front,uv,frontKind);
 if(fade>.00001){
   vec2 coord=vec2(uv.x,uv.y/aspect);
   float block=1./(frontKind<1.?75.:132.);
   float h=hash(floor(coord/block));
   float j=frontKind<1.5?floor(uv.y*85.)/85.:uv.y;
   float x=uv.x+(j-.5)*.123+sin(uv.y*5.+t*1.62)*.026;
   float k=(fade*1.32-.16)-x+(h-.5)*.112;
   if(divider>=0.){
     float ink=hash(floor(coord*191.));
     k=(divider-uv.x)*4.2+(ink-.5)*.043;
   }
   vec3 d=paint(back,uv,backKind);
   float f=smoothstep(-.034,.034,k);
   c=mix(c,d,f)+vec3(.94,.85,.58)*(.48*exp(-abs(k)*152.)+.047*exp(-abs(k)*14.));
 }
 gl_FragColor=vec4(c,1.);
}

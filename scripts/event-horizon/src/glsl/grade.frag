uniform sampler2D uScene,uB0,uB1,uB2,uB3,uB4,uB5;
uniform float uBloom,uExposure,uFade;
uniform vec2 uFocus;
uniform bool uTrue;
layout(location=0) out vec4 color;
vec3 soft(vec3 x){
  return x*(2.51*x+.03)/(x*(2.43*x+.59)+.14);
}
vec3 encode(vec3 x){
  return mix(12.92*x,1.055*pow(max(x,0.),vec3(1./2.4))-.055,step(.0031308,x));
}
// Reconstruction from the glare pyramid. A four-bilinear B-spline
// keeps the coarsest levels free of square edges through a pan.
vec4 spline(sampler2D image,vec2 coord){
  vec2 size=vec2(textureSize(image,0));
  vec2 q=coord*size-.5, f=fract(q);
  vec2 a=(1.-f)*(1.-f)*(1.-f)/6., d=f*f*f/6.;
  vec2 b=(4.-6.*f*f+3.*f*f*f)/6., c=1.-a-b-d;
  vec2 g=a+b;
  vec2 left=(floor(q)+.5-a/g)/size, right=(floor(q)+1.5+d/(c+d))/size;
  return mix(mix(texture(image,right),texture(image,vec2(left.x,right.y)),g.x),
             mix(texture(image,vec2(right.x,left.y)),texture(image,left),g.x),g.y);
}
void main(){
  vec4 picture=texture(uScene,uv);
  vec3 hdr=picture.rgb;
  vec2 sceneSize=vec2(textureSize(uScene,0));
  float radius=sceneSize.y*.012*mix(uFocus.y,uFocus.x,picture.a);
  if(!uTrue && radius>.2) {
    vec2 d=vec2(1.,0.);
    float weight=1.;
    for(int k=0;k<36;k++){
      d=rot(2.39996323)*d;
      vec4 p=texture(uScene,uv+d*(radius*sqrt((float(k)+.5)/36.))/sceneSize);
      float w=1.-uFocus.x*picture.a*(1.-p.a);
      hdr+=p.rgb*w;
      weight+=w;
    }
    hdr/=weight;
  }
  vec4 b2=spline(uB2,uv), b3=spline(uB3,uv), b4=spline(uB4,uv), b5=spline(uB5,uv);
  vec3 glare=.039*texture(uB0,uv).rgb+.042*texture(uB1,uv).rgb+.034*b2.rgb
    +.029*b3.rgb+.024*b4.rgb+.021*b5.rgb;
  vec2 p=uv*2.-1.;
  vec3 q=(hdr+uBloom*glare)*uExposure;
  vec3 c;
  if(uTrue)c=log2(1.+.86*hdr)/12.;
  else{
    // The local surround raises the adaptation threshold. Treat broad
    // areas of a hot disk differently from an isolated point source.
    float surround=dot(b4.rgb*.5+b5.rgb*.5,vec3(.2126,.7152,.0722));
    float localStops=dot(vec4(b2.a,b3.a,b4.a,b5.a),vec4(.21,.29,.31,.19));
    float broad=1.+1.31*pow(max(.0,surround),.81);
    float eye=exp2(localStops*.95);
    q*=1./max(broad,eye*1.41-.49);
    // Adapt to the faint end too. The same monotone response applies
    // at every location and time. An unilluminated ray still gives zero.
    float dim=2.15/(1.+32.*dot(q,vec3(.2126,.7152,.0722)));
    q*=1.+dim/(1.+54.*localStops+13.*surround);
    q*=1.-.14*dot(p,p);
    float l=dot(q,vec3(.2126,.7152,.0722));
    vec3 compressed=q/(1.+.082*q);
    c=mix(soft(compressed),q*(soft(vec3(l/(1.+.082*l))).x/max(1.e-8,l)),.41);
    c=pow(max(c,0.),vec3(.9));
  }
  vec3 srgb=encode(c);
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  srgb+=(noise-.5)*(uTrue?.0039:.0064);
  color=vec4(clamp(srgb,0.,1.)*uFade,1.);
}

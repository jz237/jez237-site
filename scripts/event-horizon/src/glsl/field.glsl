precision highp sampler3D;
uniform sampler3D uNoise;
vec4 rnd(vec3 p){
  // Make the correction vanish on both sides of an integer. On D3D,
  // independent floor/fract can disagree by a cell after FMA fusion.
  vec3 f=fract(p);
  return textureLod(uNoise,(p+f*(f*(3.-2.*f)-1.)+.5)/64.,0.);
}
float noise3(vec3 p){return rnd(p).x;}
const mat3 turn=mat3(0.,-.8,-.6,.8,.36,-.48,.6,-.48,.64);
float fBm(vec3 p){
  float a=.51,f=0.;
  for(int i=0;i<7;i++){
    f+=a*noise3(p);
    p=turn*p*2.03+3.124;
    a*=.5;
  }
  return f;
}
float neb(vec3 p){
  float a=.47,f=0.;
  for(int i=0;i<6;i++){
    f+=a*(1.-abs(noise3(p)-.5)*2.);
    p=turn*p*2.092+2.141;
    a*=.52;
  }
  return f;
}
float bell(float x){return exp2(-x*x);}
float fall(float x){return exp2(-abs(x));}

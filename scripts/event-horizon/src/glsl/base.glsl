precision highp float;
precision highp int;
precision highp sampler2D;
in vec2 uv;
const float PI=3.141592653589793, TAU=6.283185307179586;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
uniform vec2 uSize,uTraceSize;
uniform mat3 uView;
uniform vec2 uSpan;
uniform int uMode;
uniform mat4 uK,uP;
uniform vec4 uEye; // r, cos(theta), sin(theta), psi
uniform vec4 uHole; // spin, outer, isco, time
uniform float uStep;
uniform int uLimit;
uniform bool uDisk;
vec3 viewRay(vec2 st) {
  if(uMode==1){
    float y=2.*st.y-1., l=(st.x-.5)*TAU, b=sqrt(max(0.,1.-y*y));
    return vec3(b*sin(l),y,b*cos(l));
  }
  if(uMode==2){
    float p=(st.y-.5)*PI,l=(st.x-.5)*TAU;
    return vec3(sin(l)*cos(p),sin(p),cos(l)*cos(p));
  }
  return normalize(uView*vec3((2.*st-1.)*uSpan,1.));
}
// Initial tangent and Killing covector in KS coordinates.
struct Constants {
  float E;
  float L;
  float K;
  float B;
  float C;
  float b;
  float pTheta;
  float dv;
};
Constants invariants(vec3 d) {
  vec4 k=uK*vec4(d,1.), p=uP*vec4(d,1.);
  float r=uEye.x,c=uEye.y,s=uEye.z,a=uHole.x;
  float R=sqrt(r*r+a*a);
  // Only rotate the initial data, not the metric.
  float L=p.y*R*s, E=-p.w, pt=R*c*p.x-r*s*p.z;
  float K=pt*pt+sq(L/s-a*E*s), b=a*(a*E-L);
  float dv=(r*R*s*k.x+R*R*c*k.z)/(r*r);
  return Constants(E,L,K,K-2.*b*E,b*b-a*a*K,b,pt,dv);
}
// The radial quartic has at most one minimum between infinity and
// the first barrier. Its sign determines the separatrix without tracing
// a nearly critical photon until rounding pushes it off its orbit.
bool escapeCone(Constants j){
  if(j.E<=0.)return false;
  float disc=9.*j.K*j.K+8.*j.C*j.B;
  if(disc>0. && j.B>0.){
    float v=2.*j.B/(3.*j.K+sqrt(disc));
    float f=j.E*j.E+v*v*(-j.B+v*(2.*j.K+j.C*v));
    if(f<0. && v*uHole.y<1.)return uEye.x*v>1.;
  }
  return j.dv<0. && (uEye.x>uHole.y || 2.*uHole.y*j.E>uHole.x*j.L);
}

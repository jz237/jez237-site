uniform int uDetail;
const vec2 taps[8]=vec2[8](vec2(.32,.112),vec2(-.112,.32),vec2(-.32,-.112),vec2(.112,-.32),
      vec2(.43,-.277),vec2(.277,.43),vec2(-.43,.277),vec2(-.277,-.43));

struct RayMap {vec4 sky; vec4 front; vec4 back; vec4 third; vec4 fourth; vec4 fifth; float skyTime; vec2 pole;};

// (P - dr/dchi)/Delta = K/(P + dr/dchi). Use the form with no
// cancellation at the horizon for the rays that traverse it.
float ksFactor(float v,float dv,Constants j) {
  float a=uHole.x,w=j.E+j.b*v*v;
  float delta=1.-2.*v+a*a*v*v;
  if(w>=0. && dv<=0.)return j.K*v*v/max(1.e-12,w-dv);
  if(delta<0.)return (w+dv)/min(-1.e-10,delta);
  return max(0.,w+dv)/max(1.e-10,delta);
}

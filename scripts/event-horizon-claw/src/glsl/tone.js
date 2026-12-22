// Eye response: exposure in, display out. A smooth shoulder per channel in Rec.2020, then a gentle
// gamut fit into sRGB. No hue is chosen here.
export const toneGLSL = /* glsl */ `
const mat3 M709=mat3(1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187);
// long shoulder: +9.5 stops above middle grey before white; a firm toe keeps black black
vec3 curve(vec3 x){ const float hi=9.5, lo=-9.; vec3 t=clamp((log2(max(x,1e-7)/.18)-lo)/(hi-lo),0.,1.); vec3 s=t*t*t*(t*(t*6.-15.)+10.); return pow(mix(s,t,.06),vec3(2.5)); }
vec3 display(vec3 c){ c=max(c,0.); float Y=dot(c,vec3(.2627,.678,.0593)); c=mix(vec3(Y),c,1.12); c=max(c,0.);
  // very bright light leaves the colour receptors no room: ease toward white
  float over=smoothstep(6.,300.,Y); c=mix(c,vec3(max(Y,0.)),over*.75); c=curve(c); vec3 s=M709*c; float L=dot(s,vec3(.2126,.7152,.0722)), mn=min(s.r,min(s.g,s.b)); L=clamp(L,0.,1.); if(mn<0.) s=L+(s-L)*(L/max(L-mn,1e-6)); float mx=max(s.r,max(s.g,s.b)); if(mx>1.) s=L+(s-L)*((1.-L)/max(mx-L,1e-6));
  s=clamp(s,0.,1.); return mix(12.92*s,1.055*pow(s,vec3(1./2.4))-.055,step(.0031308,s)); }
`;

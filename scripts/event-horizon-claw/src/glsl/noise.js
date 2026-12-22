// uK is always 1. Because the compiler cannot know that, Direct3D keeps these as loops instead of unrolling them into
// one enormous program (which took a minute to load).
export const noiseGLSL = /* glsl */ `
uniform int uK;
uvec3 pcg3(uvec3 v){ v=v*1664525u+1013904223u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; v^=v>>16u; v.x+=v.y*v.z; v.y+=v.z*v.x; v.z+=v.x*v.y; return v; }
vec3 h3(ivec3 p){ return vec3(pcg3(uvec3(p+ivec3(32768))))*(2./4294967295.)-1.; }
vec3 u3(ivec3 p){ return vec3(pcg3(uvec3(p+ivec3(32768))))*(1./4294967295.); }
float gn(vec3 p){ ivec3 i=ivec3(floor(p)); vec3 f=p-vec3(i), u=f*f*f*(f*(f*6.-15.)+10.);
#define G(a,b,c) dot(h3(i+ivec3(a,b,c)),f-vec3(a,b,c))
 return mix(mix(mix(G(0,0,0),G(1,0,0),u.x),mix(G(0,1,0),G(1,1,0),u.x),u.y),mix(mix(G(0,0,1),G(1,0,1),u.x),mix(G(0,1,1),G(1,1,1),u.x),u.y),u.z); }
float fbm(vec3 p,int n){ float a=.5,s=0.; for(int i=0;i<n*uK;i++){ s+=a*gn(p); p=p.yzx*2.03+vec3(17.1,3.7,9.2); a*=.5; } return s; }
float ridge(vec3 p,int n){ float a=.5,s=0.,w=1.; for(int i=0;i<n*uK;i++){ float v=1.-abs(gn(p))*1.9; v*=v; v*=w; w=clamp(v*1.8,0.,1.); s+=a*v; p=p.zxy*2.07+vec3(5.3,11.7,2.9); a*=.52; } return s; }
float billow(vec3 p,int n){ float a=.5,s=0.; for(int i=0;i<n*uK;i++){ s+=a*abs(gn(p)); p=p.yzx*2.05+vec3(7.1,1.7,4.2); a*=.52; } return s; }
`;

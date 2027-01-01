// Shared shader pieces.
// Parts of 1.7 taken back for a look side by side: ?old=a1,a3,a4 in the address
export const old = k => new URLSearchParams(globalThis.location?.search || '').get('old')?.split(',').includes(k);
// For passes over the whole picture: every plain look into a texture asks for its first level. Where a look may need a smaller copy it needs the pixel's neighbours too, and Direct3D then works out both sides of the `if` it stands in, loops and all.
// Only for shaders whose textures have no smaller copies (textureGrad stays what it is). Put it round the finished text, after everything that searches in it
export const flat = fs => old('a1') || fs.includes('#define texture(') ? fs : fs.replace(/precision highp usampler2D;/, m => m + '\n#define texture(a,b) textureLod(a,b,0.)\n');
export const COMMON = /* glsl */`
precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DArray; precision highp usampler2D;
#define PI 3.14159265
float sat(float v){return clamp(v,0.,1.);} vec3 sat3(vec3 v){return clamp(v,0.,1.);}
// pow of a negative number is undefined, and some phones answer NaN, which bloom then spreads over the picture: every pow here is of the size of a number
float powA(float a,float b){return pow(abs(a),b);} vec2 powA(vec2 a,vec2 b){return pow(abs(a),b);} vec3 powA(vec3 a,vec3 b){return pow(abs(a),b);} vec4 powA(vec4 a,vec4 b){return pow(abs(a),b);}
#define pow(a,b) powA(a,b)
// The same for the rest of what a card may answer with "not a number" or with infinity: a root of less than nothing, the direction of a vector with no length, the angle at (0,0), a step of no width (and GLSL leaves a step
// from high to low undefined as well), e to a large power. Where the plain functions are defined these give the same. They keep their names, so write them as usual
float sqrtA(float v){return sqrt(max(v,0.));} vec2 sqrtA(vec2 v){return sqrt(max(v,0.));} vec3 sqrtA(vec3 v){return sqrt(max(v,0.));} vec4 sqrtA(vec4 v){return sqrt(max(v,0.));}
float expA(float v){return exp(min(v,80.));} vec2 expA(vec2 v){return exp(min(v,80.));} vec3 expA(vec3 v){return exp(min(v,80.));} vec4 expA(vec4 v){return exp(min(v,80.));}
vec2 normA(vec2 v){return dot(v,v)>1e-30?normalize(v):vec2(1.,0.);} vec3 normA(vec3 v){return dot(v,v)>1e-30?normalize(v):vec3(0.,0.,1.);} vec4 normA(vec4 v){return dot(v,v)>1e-30?normalize(v):vec4(0.,0.,0.,1.);}
float atanA(float v){return atan(v);} vec2 atanA(vec2 v){return atan(v);} vec3 atanA(vec3 v){return atan(v);} vec4 atanA(vec4 v){return atan(v);} float atanA(float y,float x){return atan(y,abs(x)+abs(y)>0.?x:1.);} vec2 atanA(vec2 y,vec2 x){return vec2(atanA(y.x,x.x),atanA(y.y,x.y));}
float stepA(float a,float b,float x){float w=b-a;x=clamp((x-a)/(w+step(abs(w),float(0.))*1e-9),0.,1.);return x*x*(3.-2.*x);} vec2 stepA(vec2 a,vec2 b,vec2 x){vec2 w=b-a;x=clamp((x-a)/(w+step(abs(w),vec2(0.))*1e-9),0.,1.);return x*x*(3.-2.*x);} vec3 stepA(vec3 a,vec3 b,vec3 x){vec3 w=b-a;x=clamp((x-a)/(w+step(abs(w),vec3(0.))*1e-9),0.,1.);return x*x*(3.-2.*x);} vec4 stepA(vec4 a,vec4 b,vec4 x){vec4 w=b-a;x=clamp((x-a)/(w+step(abs(w),vec4(0.))*1e-9),0.,1.);return x*x*(3.-2.*x);} vec2 stepA(float a,float b,vec2 x){return stepA(vec2(a),vec2(b),x);} vec3 stepA(float a,float b,vec3 x){return stepA(vec3(a),vec3(b),x);} vec4 stepA(float a,float b,vec4 x){return stepA(vec4(a),vec4(b),x);}
#define sqrt sqrtA
#define exp expA
#define normalize normA
#define atan atanA
#define smoothstep stepA
// The last guard: what is still not a number becomes nothing, and what has no end gets one, before it can spread. It reads the bits, for some drivers take isnan() out. Ask before min and max: a card may answer min(NaN,60.) with 60
bool nanA(vec4 c){return any(greaterThan(floatBitsToUint(c)&uvec4(0x7fffffffu),uvec4(0x7f800000u)));}
vec4 sane(vec4 c){return nanA(c)?vec4(0.):clamp(c,-3e4,3e4);} vec3 sane(vec3 c){return sane(c.rgbb).rgb;} float sane(float c){return sane(vec4(c)).r;}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float vnoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float vfbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vnoise(p);p=p*2.03+vec3(7.1,3.7,1.9);a*=.5;}return s;}
vec2 octE(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return n.xy;}
vec3 octD(vec2 e){vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));float t=max(-n.z,0.);n.x+=n.x>=0.?-t:t;n.y+=n.y>=0.?-t:t;return normalize(n);}
vec3 blackbody(float t){return vec3(1.,.38,.08)*smoothstep(.05,.5,t)*t*2.2+vec3(.2,.55,.35)*smoothstep(.45,1.,t)*t*2.+vec3(0.,.1,.75)*smoothstep(.75,1.25,t)*t;}
`;
// Distance volume + bounced-light volume lookups. Neither has smaller copies, so they are asked for their first level: see flat() above, the same holds for the bodies that walk a ray through the rock
export const VOLUME = /* glsl */`
uniform sampler3D tSdf; uniform vec3 uVolO,uVolN; uniform float uVox; uniform sampler2D tGi; uniform vec3 uGiN,uGiS; uniform vec2 uGiT; uniform vec3 uAmb;
float sdf(vec3 p){return textureLod(tSdf,((p-uVolO)/uVox+.5)/uVolN,0.).r;}
vec3 sdfN(vec3 p){float h=uVox*.8;return normalize(vec3(sdf(p+vec3(h,0,0))-sdf(p-vec3(h,0,0)),sdf(p+vec3(0,h,0))-sdf(p-vec3(0,h,0)),sdf(p+vec3(0,0,h))-sdf(p-vec3(0,0,h)))+1e-5);}
vec2 giUV(vec2 xz,float y){vec2 t=vec2(mod(y,uGiT.x),floor(y/uGiT.x));return (t*uGiN.xz+clamp(xz,vec2(0.),uGiN.xz-1.)+.5)/(uGiT*uGiN.xz);}
uniform vec4 uWave[4],uWaveC[4]; uniform float uWaveW[4];
vec3 waveAt(vec3 p){vec3 c=vec3(0.);for(int i=0;i<4;i++){if(uWaveC[i].a<=0.)continue;float d=distance(p,uWave[i].xyz)-uWave[i].w,w=uWaveW[i];float k=exp(-d*d/(w*w))+step(d,0.)*.35*exp(d/(w*3.2));c+=uWaveC[i].rgb*k*uWaveC[i].a;}return c;}
vec3 giAt(vec3 p){vec3 u=clamp((p-uVolO)/uGiS-.5,vec3(0.),uGiN-1.);float y=floor(u.y);return mix(textureLod(tGi,giUV(u.xz,y),0.).rgb,textureLod(tGi,giUV(u.xz,min(y+1.,uGiN.y-1.)),0.).rgb,u.y-y)+uAmb;}
// Bounced light arriving at a surface: bright from the side the surface faces
vec3 giN(vec3 p,vec3 n){vec3 a=giAt(p+n*uGiS.x*.55),b=giAt(p+n*uGiS.x*1.6);return max(a*.6+b*.75-giAt(p-n*uGiS.x*.3)*.12,0.);}
`;
// The dynamic lights, sorted into screen tiles on the CPU
export const LIGHTS = /* glsl */`
uniform sampler2D tLights; uniform usampler2D tTiles; uniform vec2 uTiles; uniform vec4 uLampPos; uniform vec4 uLampDir; uniform vec3 uLampCol; uniform float uShadowSteps;
struct Light{vec3 pos;float rad;vec3 col;float flags;};
Light getLight(int i){vec4 a=texelFetch(tLights,ivec2(i,0),0),b=texelFetch(tLights,ivec2(i,1),0);return Light(a.xyz,a.w,b.rgb,b.a);}
int tileCount(vec2 uv,out ivec2 t){t=ivec2(clamp(uv,0.,.9999)*uTiles);int k=t.y*int(uTiles.x)+t.x;t=ivec2(k,0);return int(texelFetch(tTiles,ivec2(k,0),0).r);}
int tileLight(ivec2 t,int i){return int(texelFetch(tTiles,ivec2(t.x,i+1),0).r);}
float falloff(float d2,float r){float q=d2/(r*r);q=sat(1.-q*q);return q*q/(d2+1.);}
float lampCone(vec3 l){float c=dot(-l,uLampDir.xyz);float w=smoothstep(uLampDir.w,1.,c);return w*w*(1.+1.6*smoothstep(.975,1.,c))+.02*smoothstep(-.2,.9,c);}
float softShadow(vec3 p,vec3 l,float mx,float k,float steps,float j){float t=.7+j*.9,r=1.;for(float i=0.;i<steps;i++){if(t>mx)break;float h=sdf(p+l*t);r=min(r,.15+k*h/t);if(h<-.12){return 0.;}t+=clamp(h*.85,.35,9.);}return smoothstep(0.,1.,sat(r));}
`;
export const FULLVERT = /* glsl */`out vec2 vUv;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));vUv=p;gl_Position=vec4(p*2.-1.,0.,1.);}`;
// Writes one opaque surface into the G-buffer
export const GOUT = /* glsl */`
layout(location=0) out vec4 g0; layout(location=1) out vec4 g1; layout(location=2) out vec4 g2;
struct Surface{vec3 albedo;float metal;vec3 normal;float rough;vec3 emissive;float sss;};
void writeG(Surface s,float dist){g0=vec4(sqrt(sat3(s.albedo)),s.metal);g1=sane(vec4(octE(normalize(s.normal)),clamp(s.rough,.045,1.),s.sss));g2=vec4(min(sane(s.emissive),vec3(120.)),dist);}
`;

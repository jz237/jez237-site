// A monochrome chart of the actual title rays while the spectral
// integrator compiles. Trace equatorial radii and celestial meridians.
// Line width and antialiasing come from the local magnification.
uniform sampler2D uSkyMap,uHit1,uHit2,uHit3;
layout(location=0) out vec4 color;
float ruling(float x){
  float w=max(.0001,fwidth(x));
  float d=abs(fract(x-.5)-.5);
  return exp2(-sq(d/(.68*w)))*(1.-smoothstep(.15,.57,w));
}
vec2 sheet(vec4 hit,Constants j) {
  float r=max(length(hit.xy),.0001);
  float base=uHole.z;
  float x=log(r/base);
  float contour=ruling(x*14.)+.51*ruling(x*42.);
  float angle=atan(hit.y,hit.x+.00001);
  float radial=ruling(24.*angle/TAU);
  float envelope=smoothstep(-.003,.03,x)*(1.-smoothstep(10.,26.,r));
  float root=sqrt(max(base,r)),p=root*root*root;
  float g=sqrt(p*max(p-3.*root+2.*uHole.x,0.))/max(.01,j.E*(p+uHole.x)-j.L);
  float light=mix(.21,.91,smoothstep(.49,1.46,g));
  float field=light*(.172+.64*contour+.24*radial+.46*exp2(-abs(x)*3.));
  return vec2(field,1.)*envelope;
}
void main(){
  Constants j=invariants(viewRay(uv));
  vec4 path=texture(uSkyMap,uv);
  vec3 n=path.xyz;
  float v=asin(clamp(n.z,-1.,1.))*12./PI;
  float u=atan(n.y,n.x+.00001)*24./TAU;
  float grid=ruling(u)+ruling(v);
  float sky=path.w>0.?(.068+.18*grid):0.;
  vec2 front=sheet(texture(uHit1,uv),j);
  vec2 back=sheet(texture(uHit2,uv),j);
  vec2 inner=sheet(texture(uHit3,uv),j);
  float total=front.x+(1.-front.y)*(back.x+(1.-back.y)*inner.x);
  sky*=(1.-front.y)*(1.-back.y)*(1.-inner.y);
  vec3 gold=vec3(1.,.79,.57),ink=vec3(.022,.024,.036);
  vec3 lines=ink+vec3(.49,.69,.99)*sky+gold*total;
  color=vec4(lines,1.);
}

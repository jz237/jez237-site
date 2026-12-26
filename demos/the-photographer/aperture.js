// A small circle of confusion in sensor coordinates. The world-space
// radius protects the type on the counterfoil and the inner lip of gold.
// This path is dark outside the five close-ups.
export const closeFocus=`
uniform vec4 iris;
float subject(vec3 world){
 int i=int(iris.w);
 float r=i==0?.058:i==1?.088:i==2?.0207:i==3?.137:.0259;
 return distance(origin[i],world.xz)/r;
}
vec3 focus(vec3 src,vec2 uv,vec3 p,float z,float grit){
 float d=subject(p);
 float offset=abs((iris.x-z)/max(.06,z));
 float stripe=smoothstep(.022,.19,offset);
 float outside=smoothstep(.90,1.77,d);
 float confusion=iris.y*clamp(.55*outside+stripe*(.22+.87*outside),0.,1.);
 if(confusion<.04)return src;
 vec2 disk=pixel*clamp(inset.y*.008,4.,10.)*confusion;
 vec2 walk=vec2(cos(grit*6.28),sin(grit*6.28));
 vec3 sum=vec3(0.);
 for(int j=0;j<12;j++){
  walk=mat2(-.73737,.67549,-.67549,-.73737)*walk;
  vec2 q=uv+disk*walk*sqrt((float(j)+.47)/12.);
  sum+=texture2D(colorMap,q).rgb;
 }
 return mix(src,sum/12.,smoothstep(.066,.57,confusion)*.935);
}
`;
export const develop=`
 if(iris.y>0.){
  float radius=subject(p);
  float halo=smoothstep(0.,.79,iris.z)*(1.-smoothstep(.83,2.61,radius));
  float tint=smoothstep(-.24,.16,iris.z*2.51-.45*radius-.15+.075*noise(uv*23.));
  vec3 proof=mix(col,grade,.978*tint);
  vec3 paperTone=mix(vec3(.816,.786,.74),vec3(1.106,1.06,1.02),1.-uv.x);
  float key=.066*halo+.055*(1.-uv.y);
  proof=proof*paperTone+key*proof;
  col=mix(col,proof,iris.y);
 }
`;

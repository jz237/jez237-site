// Shared by the height field, rock outcrops, the baked cave and the stream.
// Sample in world space. Fractures and strata keep their scale across meshes
// without UV seams, an extra texture download or another lighting pass.
export const grain = `
float jtChip(vec3 p){
  p=fract(p*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yxz+33.33);
  return fract((p.x+p.y)*p.z);
}
float jtGrit(vec3 p){
  vec3 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  vec4 a=vec4(jtChip(i),jtChip(i+vec3(1,0,0)),jtChip(i+vec3(0,1,0)),jtChip(i+vec3(1,1,0)));
  i.z+=1.;
  vec4 b=vec4(jtChip(i),jtChip(i+vec3(1,0,0)),jtChip(i+vec3(0,1,0)),jtChip(i+vec3(1,1,0)));
  vec4 k=mix(a,b,f.z);
  return mix(mix(k.x,k.y,f.x),mix(k.z,k.w,f.x),f.y);
}
`;
export const strata =
  grain +
  `
struct JtStone {vec3 pigment;float relief;float moss;};
JtStone jtBasalt(vec3 p,vec3 n,float detail,float humid){
  vec3 q=vec3(p.x+.23*p.z,p.y-.081*p.x+.047*p.z,p.z-.18*p.x);
  float warp=jtGrit(q*3.85+1.42);
  float grit=jtGrit(q*31.1);
  float small=jtGrit(q*123.7+1.4);
  float point=jtGrit(q*278.1);
  float salt=(small-.5)*detail;
  float speck=(point-.5)*detail;
  vec3 r=q+vec3(.031,.064,.042)*(warp-.5)+.012*(grit-.5)+.003*salt;
  float streak=jtGrit(r*vec3(4.,27.,6.));
  float quartz=jtGrit(r*vec3(18.,99.,25.));
  // Bedding slopes through the whole formation. Dirt collects on the
  // shelves. Cross joints weather independently of the horizontal breaks.
  float level=r.y*4.65+streak*.17+salt*.08;
  float ledge=abs(fract(level+.5)-.5);
  float fissure=(1.-smoothstep(.008,.074,ledge))*(.25+.75*warp);
  vec3 planes=vec3(r.x*3.17+r.z*2.25,r.z*4.34-r.x*1.33,r.x*.58+r.y*.83);
  float fracture=abs(jtGrit(planes)-.51+.014*salt);
  float joint=(1.-smoothstep(.0017,.023,fracture))*smoothstep(.31,.71,streak+grit*.12);
  float rim=(1.-smoothstep(.018,.056,fracture))*(1.-joint);
  float mineral=smoothstep(.23,.82,warp*.35+streak*.42+grit*.23);
  vec3 basalt=mix(vec3(.083,.088,.092),vec3(.223,.205,.163),mineral);
  vec3 rust=vec3(.258,.158,.078);
  basalt=mix(basalt,rust,smoothstep(.68,.9,streak*.66+grit*.34+salt*.13)*.51);
  basalt+=vec3(.096,.085,.071)*smoothstep(.68,.89,quartz+salt*.14)*detail;
  basalt*=.94+.48*salt+.37*speck+.19*rim+.18*(grit-.5);
  basalt*=1.-.48*max(fissure,joint);
  float wash=jtGrit(q*vec3(16.,2.4,18.));
  basalt*=.84+.23*wash;
  // Heather-green cushions with pale, scalloped lichen at the margins.
  float field=warp*.43+grit*.25+small*.17+wash*.15+speck*.11;
  float moss=smoothstep(.59,.73,field+.34*n.y-.097+humid*.079);
  float fleck=smoothstep(.645,.708,field+salt*.17)*smoothstep(-.28,.3,n.y);
  vec3 lichen=mix(vec3(.31,.323,.171),vec3(.235,.24,.161),grit);
  basalt=mix(basalt,lichen,fleck*.8);
  vec3 velvet=mix(vec3(.035,.069,.017),vec3(.171,.221,.058),clamp(.42*grit+.37*warp+.34*salt+.12,0.,1.));
  velvet*=.94+.64*speck+.21*salt;
  JtStone s;
  s.pigment=mix(basalt,velvet,moss);
  s.relief=(streak-.5)*.0052+(grit-.5)*.0047+(.0025*salt+.0012*speck)+
    (moss*.004+fleck*.0016)-max(joint*.0033,fissure*.0067);
  s.moss=moss;
  return s;
}
`;

// A height gradient in a non-orthogonal derivative basis. Cap it on
// silhouettes so a single-pixel ledge cannot flip the lighting.
export const relief = `
vec3 jtRaised(vec3 p,vec3 n,float h){
  vec3 dx=dFdx(p),dy=dFdy(p);
  vec3 v=cross(dy,n),w=cross(n,dx);
  float det=dot(dx,v);
  vec3 g=sign(det)*(dFdx(h)*v+dFdy(h)*w)/max(abs(det),1e-10);
  return normalize(n-g*min(1.,.76/max(.001,length(g))));
}
`;

// Material-scale detail is tied to world distance. Mip filtering removes
// fibres and tiny chips before they can shimmer in a distant room.
export const reliefGLSL=`
uniform sampler2D patina;
float grit(vec2 q){return texture2D(patina,q/128.).r;}
vec2 flatCoords(vec3 p,vec3 n){
  vec3 a=abs(n);
  return a.y>max(a.x,a.z)?p.xz:(a.x>a.z?p.zy:p.xy);
}
void fineSurface(inout vec3 colour,inout vec3 n,vec3 p,vec3 view,float dist){
  vec2 q=flatCoords(p,n);
  float detail=1.-smoothstep(1.47,5.77,dist);
  float h=0.;
  #ifdef timber
    // Wavy cathedral grain, tight pores and knots. Boards on the walls
    // run upright; the flooring follows the sawn direction.
    vec2 s=abs(n.y)>.69?q:q.yx;
    #ifdef floorOak
      s.x+=floor(p.z*5.5357)*.493;
    #endif
    float v=grit(s*vec2(2.65,19.14)),u=grit(s*vec2(19.69,87.21));
    vec2 cell=fract(s*vec2(.776,5.5357)+vec2(.35,0.))-.5;
    float knot=length(cell*vec2(3.44,1.34)+vec2(.07*(u-.5),0.));
    float swirl=exp(-6.2*knot)*(.39+.61*v);
    s.y+=.022*v+.00194*u+.054*swirl;
    float grain=grit(s*vec2(10.,289.))-.5;
    float lines=grit(s*vec2(35.,947.))-.5;
    colour*=1.+detail*(.057*(v-.5)+.082*grain+.055*lines-.43*swirl);
    h=.000082*grain+.000047*lines+.00018*v;
    // Chips are concentrated at kick height and hardware, not sprayed
    // uniformly over an entire facade.
    #ifdef coated
      float ragged=.51*grit(q*26.)+.29*grit(q*91.)+.2*grit(q*305.);
      float rub=1.-smoothstep(.1,.46,p.y);
      float chip=smoothstep(.767,.822,ragged+rub*.072)*step(p.x,-3.79);
      float primer=smoothstep(.743,.784,ragged+rub*.072)*step(p.x,-3.79);
      colour=mix(colour,vec3(.729,.64,.495),primer*.67*detail);
      colour=mix(colour,vec3(.366,.201,.111)*(.69+.57*u),chip*detail);
      h-=.00089*chip;
    #endif
  #endif
  #ifdef lime
    float broad=grit(q*4.9),fine=grit(q*74.),tooth=grit(q*386.);
    float irregular=.42*broad+.32*fine+.26*tooth;
    float cut=abs(grit((q+.007*fine)*13.)-.522)+.061*fine;
    float hairline=(1.-smoothstep(.018,.039,cut))*smoothstep(.48,.69,broad);
    colour*=1.+detail*(.174*(irregular-.5)-.28*hairline);
    h=.0031*broad+.00074*fine+.000163*tooth-.00064*hairline;
  #endif
  #ifdef silky
    vec2 v=p.xz+p.y*vec2(.407,1.);
    vec2 twist=vec2(v.x+.003*sin(v.y*27.),v.y+.002*sin(v.x*49.));
    vec2 uv=twist*vec2(361.,523.);
    float weft=grit(uv*vec2(.146,1.))-.5;
    float warp=grit(uv*vec2(1.,.179))-.5;
    float raised=grit(twist*37.);
    float nap=weft*.57+warp*.46;
    h=.00067*nap+.00042*raised;
    float worn=(1.-smoothstep(.038,.2,abs(p.y-.464)))*smoothstep(2.24,2.7,p.x)*(1.-smoothstep(-4.12,-3.61,p.z));
    float sheen=pow(1.-abs(dot(view,n)),2.);
    colour*=1.+(.37*nap+.108*(raised-.5))*detail;
    colour+=vec3(.113,.075,.063)*detail*worn*(.45+raised*.55)*(.35+.65*sheen);
  #endif
  // Perturb the differential frame instead of assigning fake object-space
  // normals; this follows the chair's curves and the embroidered seams.
  vec3 dx=dFdx(p),dy=dFdy(p);
  vec3 r=cross(dy,n),basisY=cross(n,dx);
  float det=dot(dx,r);
  vec3 slope=(dFdx(h)*r+dFdy(h)*basisY)*sign(det)/max(abs(det),1.e-10);
  slope=clamp(slope,vec3(-.34),vec3(.34));
  n=normalize(n-detail*.69*slope);
  colour*=1.+dot(normalize(vec3(-.43,.86,.317)),slope)*detail*.36;
}`;

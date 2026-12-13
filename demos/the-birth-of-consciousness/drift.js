// Subtle travel: match luminance perceptually and hand off depth from the
// centre outwards. The six paths refract light without replacing the view.
export const drift=`

vec3 passage(vec2 uv,vec3 source){
 float u=progress, k=sin(u*3.14159265);k*=k;
 vec2 scale=vec2(aspect,1.);
 vec2 p=(uv-.5)*scale;
 float r=length(p),a=atan(p.y,p.x);
 float arrival=u;
 vec2 bend=vec2(0.);
 vec3 veil=vec3(0.);
 if(quiet<.5){
 float phase=sector*1.53;
 float d=r/(.5*length(scale));
 float depth=1./(.33+r);
 float z=depth+u*3.;

 if(route<.5){
  float turn=.061*k*depth;
  bend=(mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*p-p);
  arrival+=k*(.16-.32*d);
  float dust=noise(5.*vec2(cos(a+z*.5),sin(a+z*.5))+z);
  veil=vec3(.012,.033,.062)*dust*dust*(.52+.48*cos(13.*z+phase+2.*dust));
 }else if(route<1.5){
  float lane=a*121.,v=hash(vec2(floor(lane),sector));
  float trail=fract(log(.01+r)*.58-u*(1.1+v*.63)+v*11.);
  float streak=pow(max(0.,1.-abs(fract(lane)-.5)*2.),4.)*pow(max(0.,sin(trail*3.14159)),8.);
  veil=vec3(.047,.064,.087)*streak*smoothstep(.22,.72,d)*smoothstep(.4,.93,v);
  arrival+=k*(.13-.26*d);
  bend=-p*.035*k;
 }else if(route<2.5){
  vec2 delta=p-vec2(1.5*(u-.5),-.12);
  bend=-.013*k*delta/(dot(delta,delta)+.047);
  arrival+=.14*k*sin(2.1*p.x-.6*p.y);
  veil=vec3(.067,.026,.009)*exp(-abs(length(delta)-.27)*34.);
 }else if(route<3.5){
  vec2 q=p*4.;
  float facet=sin(q.x+q.y)*sin(q.x-q.y)*cos(2.*q.y+phase);
  bend=.016*k*vec2(facet,cos(q.y)*sin(q.x));
  arrival+=.095*k*facet;
  veil=vec3(.019,.027,.033)*pow(abs(facet),4.);
 }else if(route<4.5){
  float fold=p.x+.34*p.y+(u-.5)*1.8;
  bend=vec2(.026,.009)*k*sin(5.*fold)*exp(-2.*abs(fold));
  arrival+=k*.16*tanh(3.*fold);
  veil=vec3(.032,.019,.009)*exp(-abs(fold)*15.);
 }else{
  vec2 q=abs(p);
  float radius=pow(pow(q.x,4.)+pow(q.y,4.)+.0001,.25);
  float wave=cos(log(radius+.08)*18.-u*10.);
  bend=p*.011*wave*k;
  arrival+=k*(.14-.25*radius);
  veil=vec3(.003,.013,.016)*smoothstep(.64,1.,wave)*smoothstep(.06,.49,radius);
 }
 }
 float blend=smoothstep(.12,.88,arrival);
 // Both transforms go to identity with zero velocity at the join.
 vec2 aUV=uv+(bend-p*.105*k*u)/scale;
 vec2 bUV=uv+(bend-p*.084*k*(1.-u))/scale;
 vec3 x=max(vec3(0.),texture2D(img,aUV).rgb);
 vec3 y=max(vec3(0.),texture2D(nextFrame,bUV).rgb);
 vec3 v=mix(sqrt(x),sqrt(y),blend);
 return v*v+veil*k*k;
}
`

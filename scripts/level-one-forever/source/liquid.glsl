uniform samplerCube bay;
uniform sampler2D lightfield,film;
uniform float strength,night;
varying vec3 toEye,N,baseN,up,across;
varying vec2 st,zone;
varying float size;
vec3 outside(vec3 d,float mip){
  vec3 w=normalize((vec4(d,0.)*viewMatrix).xyz);
  vec2 coords=vec2(.49+.465*sin(atan(w.x,w.z)*1.28+.52),.206+.68*abs(w.y));
  vec3 fallback=textureLod(lightfield,coords,mip).rgb;
  vec3 c=mix(fallback,textureLod(bay,w,mip).rgb,strength);
  // The sky, the white cap of the lamp and a small second light inside
  // the pressure window are separate sources, all in scene-linear colour.
  float sun=max(0.,dot(w,normalize(vec3(.37,.247,-.861))));
  c+=vec3(1.,.817,.577)*(4.5*pow(sun,480.)+36.*pow(sun,11000.))*(1.-night);
  c+=vec3(.011,.034,.065)*smoothstep(-.34,.15,w.y);
  return c;
}
// A small, closed air pocket. The bright inner edge is the critical
// angle of water against air. The projected centre shifts with depth.
float bead(vec2 p,vec2 offset,float r){
  vec2 q=(p-offset)/r;
  float l=length(q);
  if(l>1.12)return 0.;
  float highlight=max(.0,dot(vec3(q,sqrt(max(0.,1.-dot(q,q)))),vec3(.392,.662,.638)));
  float light=clamp(.48+.28*q.x+.46*q.y,.0,1.);
  float dark=(1.-smoothstep(.97,1.04,l))*(.23+.42*smoothstep(.67,.86,l));
  return light*exp(-41.*abs(l-.949))+.3*(1.-light)*exp(-23.*abs(l-.763))
       +2.3*pow(min(1.,highlight),67.)*(1.-smoothstep(.91,1.,l))-.77*dark;
}
void main(){
  vec3 n=normalize(N),v=normalize(toEye),b=normalize(baseN);
  float nv=clamp(dot(n,v),.0,1.);
  float nb=clamp(dot(n,b),.001,1.);
  float F=.02033+.97967*pow(1.-nv,5.);
  vec3 ray=-v;
  // Air to water, oblique return from the glass, then water back to air.
  // Refract neighbouring wavelengths independently around the critical angle.
  vec3 inner=refract(ray,n,.7504);
  vec3 rim=reflect(inner,b);
  vec3 outgoing=refract(rim,-n,1.3327);
  vec3 bounce=reflect(rim,n);
  float k=dot(rim,n);
  float reflection=1.-smoothstep(.662,.702,k);
  vec3 bend=normalize(mix(outgoing,reflect(bounce,b),reflection)+n*.00001);
  vec3 front=reflect(ray,n);
  float blur=clamp(.00034/max(.0001,size),.147,1.86);
  vec3 sky=outside(front,blur);
  vec3 scene=outside(bend,blur+.018);
  if(size>.003){
    vec3 shift=(n-b)*(.009+.024*reflection);
    scene.r=outside(bend-shift,blur+.02).r;
    scene.b=outside(bend+shift,blur+.02).b;
  }
  vec3 light=outside(rim,1.27);
  vec3 transmittance=mix(scene,light,.123)*vec3(.801,.936,.976);
  transmittance*=1.-.83*reflection;
  float edge=smoothstep(.88,.997,length(st));
  float caustic=exp(-abs(k-.662)*64.);
  float crescent=smoothstep(.19,.9,-n.y)*smoothstep(.19,.71,nb);
  vec3 col=transmittance*.57+sky*(.195+.59*F);
  col*=1.-.67*edge;
  col+=vec3(1.,.787,.445)*(.048+.73*crescent)*caustic;
  col+=vec3(.83,.89,1.)*(.019+.073*F)*light;
  float d=length(st);
  vec3 cool=vec3(.465,.901,1.);
  float focus=pow(max(0.,dot(front,normalize(vec3(.871,-.288,.401)))),119.);
  col+=cool*(focus*.738+.133*exp(-abs(d-.969)*136.));
  float key=max(0.,dot(front,normalize(vec3(-.547,.74,.372))));
  col+=vec3(1.,.906,.731)*(1.-.71*night)*(.43*pow(key,31.)+2.8*pow(key,370.)+18.*pow(key,7660.));
  vec3 keyAxis=normalize(vec3(-.547,.74,.372));
  vec3 keyX=normalize(cross(keyAxis,vec3(.127,.26,1.)));
  vec2 uv=vec2(dot(front,keyX),dot(front,cross(keyAxis,keyX)));
  float slit=length(max(abs(uv+vec2(.007,-.005))-vec2(.024,.052),0.));
  col+=smoothstep(.72,.99,key)*vec3(1.,.89,.77)*(9.-6.*night)*exp(-slit*166.);
  col+=pow(max(0.,dot(front,normalize(vec3(-.467,.764,.381)))),1871.)*vec3(3.,2.7,2.3);
  if(size>.003){
    vec2 slope=vec2(dot(across,inner),dot(up,inner)/1.19);
    vec2 p=st+slope*.148;
    float froth=bead(p,vec2(-.31,-.494),.029)+bead(p,vec2(-.336,-.433),.009)
       +bead(p,vec2(.48,.213),.014)+bead(p,vec2(.495,.157),.007)
       +bead(st+slope*.36,vec2(.348,-.426),.0207)+bead(st+slope*.31,vec2(.36,-.372),.006)
       +bead(st+slope*.239,vec2(.372,-.456),.0049);
    // Light through the meniscus pools on one side of the footprint.
    // Spectral splitting grows as the internal ray skims the window.
    float scrape=exp(-abs(k-.66)*149.)*crescent;
    float contact=exp(-abs(d-.991+.0037*sin(zone.y*2901.+zone.x*1389.))*284.);
    float lower=smoothstep(-.27,.93,-st.y+.336*st.x);
    col+=scrape*vec3(.726,.34,.092)+vec3(.62,.78,.82)*contact*(.103+.342*lower);
    col+=vec3(1.,.754,.405)*lower*exp(-abs(d-.957)*65.)*.169;
    float deposit=texture2D(film,zone*47.).r;
    col=col*(1.+min(.0,froth))+vec3(.63,.84,1.)*max(.0,froth);
    col+=deposit*(.042+.76*edge)*vec3(.67,.84,.91);
  }
  gl_FragColor=vec4(col,clamp(.846+F*.21+caustic*.13,.0,.99));
}

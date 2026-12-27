// Periodic wave elevation, analytic gradient and distance to a bubble
// edge. Calculated just once. The volume of each cell follows its own
// random centre and meets the adjacent cell at exactly the same edge.
varying vec2 at;
float pebble(vec2 p){
  vec3 q=fract(mod(p.xyx,64.)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
void main(){
  vec2 pos=at*64.;
  vec2 id=floor(pos),p=fract(pos),t=p*p*(3.-2.*p);
  vec2 slope=p*(1.-p)*6.;
  float a=pebble(id),b=pebble(id+vec2(1.,0.));
  float c=pebble(id+vec2(0.,1.)),d=pebble(id+1.);
  float y=mix(mix(a,b,t.x),mix(c,d,t.x),t.y);
  vec2 grad=slope*vec2(mix(b-a,d-c,t.y),mix(c-a,d-b,t.x));
  float low=4.,next=4.;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
    vec2 k=vec2(float(i),float(j));
    vec2 jitter=vec2(pebble(id+k),pebble(id+k+4.13));
    vec2 e=k+.131+.738*jitter-p;
    float r2=dot(e,e);
    next=min(next,max(low,r2));
    low=min(low,r2);
  }
  float line=sqrt(next)-sqrt(low);
  gl_FragColor=vec4(y,.5+grad/3.,line);
}

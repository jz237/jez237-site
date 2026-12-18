import {T,V,U,mesh,common,gate,smooth,PI} from './core.js'
// A finger-like extension of the chamber lining. A rotating material frame
// follows the convex glass; the distal surface compresses to its radius.
export function printmaker(scene,u,ridges){
 const geo=new T.PlaneGeometry(1,1,128,132)
 const mat=new T.ShaderMaterial({uniforms:{...u,...U({ridges,az:0,lift:1,pressure:0})},side:T.DoubleSide,
 vertexShader:`
  uniform float az,lift,pressure,time;
  varying vec3 P,S;varying vec2 coord;
  void main(){
   float j=1.-uv.y,a=uv.x*6.2831853;
   float y=pow(j,1.37);
   float w=y*2.24;
   float pulp=smoothstep(.0,.116,w);pulp=sqrt(max(.0,1.-max(.0,1.-w*8.)*max(.0,1.-w*8.)));
   float grow=.107+.031*sin(8.1*w+.14)+.025*smoothstep(.19,1.64,w);
   float joint=.017*exp(-pow(abs(w-.304)*26.,2.))+.013*exp(-pow(abs(w-.738)*15.,2.))+.022*exp(-pow(abs(w-1.14)*15.,2.));
   float r=pulp*(grow-joint)*(.993+.034*sin(a*5.+w*8.7)+.025*sin(3.*a-w*5.));
   float turn=az*(1.-smoothstep(.12,1.97,w))+.21*smoothstep(.24,1.54,w);
   float curl=.056*sin(w*6.)+.12*smoothstep(.32,.8,w)+.24*smoothstep(.86,1.43,w);
   float pad=1.-smoothstep(.16,.29,w);
   float t=turn+.061*sin(y*6.2)+.098*smoothstep(.36,1.,y);
   vec3 tangent=vec3(cos(t),0.,-sin(t)),normal=vec3(sin(t),0.,cos(t));
   vec3 index=vec3(r*sin(a)*(1.+.094*pressure*pad),w,r*cos(a)*.875);
   float orbit=1.035+curl-.056*pad*pressure;
   orbit+=.023*sin(time*.9-4.*y)*y+.079*lift;
   vec3 p=tangent*index.x+normal*(orbit+index.z)+vec3(0.,-.065+w+lift,.0);
   float wall=.927+.056*smoothstep(.942,1.005,p.y);
   float distanceToGlass=length(p.xz);
   if(distanceToGlass<wall)p.xz*=wall/distanceToGlass;
   S=index;P=p;coord=vec2(uv.x,w);
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }`,
 fragmentShader:`
  ${common}
  uniform sampler2D ridges;uniform float pressure;
  varying vec3 P,S;varying vec2 coord;
  void main(){
   vec3 v=normalize(cameraPosition-P),n=normalize(cross(dFdx(P),dFdy(P)));
   if(dot(n,v)<0.)n=-n;
   vec2 uv=coord*vec2(1.,2.);
   vec3 tex=texture2D(mapBio,uv).rgb,small=texture2D(mapBio,uv*3.87).rgb;
   vec2 p=(S.xy-vec2(.003,.135))*vec2(3.,2.1)+.5;
   float rid=texture2D(ridges,p).r;
   float thin=sin(394.*S.y+5.1*sin(S.x*36.)+tex.g*1.1);
   float folded=exp(-pow(abs(S.y-.303)*17.,2.))+exp(-pow(abs(S.y-.742)*15.,2.));
   float vein=sat(.92*tex.r+.58*small.r+.41*tex.b);
   float dermal=noise(S.xy*390.+tex.gb);
   n=normalize(n+.104*(small.gbr-.23)+.11*(tex.bgg-.22)+.053*vec3(rid,thin,rid*.29));
   float slope=sat(dot(n,v));
   vec3 base=mix(vec3(.244,.057,.034),vec3(.692,.466,.256),.29+.31*tex.g+.21*small.g+.23*rid);
   base=mix(base,vec3(.088,.016,.011),vein);
   base*=.61+.23*dermal+.29*rid+.083*thin-.26*folded;
   vec3 l=normalize(lamp-P);
   vec3 c=base*(vec3(.161,.197,.213)+vec3(.88,.734,.552)*lit*sat(.33+dot(n,l)*.74));
   c+=glint(P,n,v,.045)*(.13+.32*rid+.112*dermal);
   c+=vec3(.108,.049,.027)*pow(1.-slope,2.);
   c+=vec3(.044,.039,.027)*rid*pressure;
   gl_FragColor=vec4(c,1.);
  }`})
 const obj=mesh(scene,geo,mat);obj.frustumCulled=false
 obj.update=s=>{
   obj.visible=s.answer!=null&&s.f>594&&s.f<609
   if(!obj.visible)return
   const u=mat.uniforms
   u.az.value=-.49+1.04*smooth(598.1,604.95,s.f)
   u.lift.value=1.891*(1.-gate(594,600.39,602.98,609,s.f))
   u.pressure.value=gate(599.5,600.59,602.18,604.3,s.f)
 }
 return obj
}

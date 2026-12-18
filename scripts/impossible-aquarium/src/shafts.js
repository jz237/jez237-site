// Single scattering along the path from the near water surface to the
// first solid object. Both the stone and the live animals interrupt it.
// The volume is integrated in HDR space before the surface reflection.
export const suspended=/*glsl*/`
 uniform sampler2DShadow shadow,swimmerShadow;
 uniform mat4 sunMat;
 uniform float photo;
 uniform vec4 visitor;
 vec3 volume(vec3 start,vec3 direction,float travel){
   float strength=day+.123*moon;
   if(travel<.027||strength<.0001||reveal>.999)return vec3(0.);
   vec3 ray=normalize(direction);
   float facing=dot(sun,ray);
   float forward=pow(max(.01,1.2025-.9*facing),-1.5);
   float phase=.271+.133*forward;
   vec3 end=start+travel*ray;
   vec2 q0=sunPlane(start),span=sunPlane(end)-q0;
   vec3 entry=(sunMat*vec4(start,1.)).xyz*.5+.5;
   vec3 path=(sunMat*vec4(ray*travel,.0)).xyz*.5;
   int steps=photo>.5?42:travel<2.4?(low>.5?4:9):(low>.5?7:19);
   float count=float(steps);
   // An interleaved starting position suppresses marching bands. Keep
   // the sample sequence fixed in a stationary view, including photos.
   float jitter=hash(gl_FragCoord.xy+vec2(5.1,14.7));
   float seed=.5+.527*(jitter-.5);
   float blur=clamp(log2(1.+length(span)*2.61/count),.0,2.74);
   vec3 energy=vec3(0.);
   for(int j=0;j<42;j++){
     if(j>=steps)break;
     float u=(float(j)+mix(seed,1.-seed,mod(float(j),2.)))/count;
     vec3 d=entry+path*u;
     float free=textureLod(shadow,vec3(d.xy,d.z+.000345),0.);
     float clear=textureLod(swimmerShadow,vec3(d.xy,d.z+.00091),0.);
     float weight=free*mix(mix(.31,.026,visitor.w),1.,clear);
     vec3 point=start+ray*(u*travel);
     vec2 waterPath=ball(point,sun);
     float depth=waterPath.x+waterPath.y;
     vec2 q=q0+span*u;
     float gate=sqrt(.13+.87*portLight(q));
     vec2 uv=(q+.065*point.y)/17.+.5;
     float rays=textureLod(pool,uv,blur+1.28).r;
     float ca=textureLod(pool,uv,blur+.307).r;
     float n=textureLod(stone,q*vec2(.13,.055)+vec2(.007,.003)*time,2.51).g;
     n+=.144*sin(dot(q,vec2(6.51,2.38))+time*.5);
     float strand=smoothstep(.401,.804,n);
     float top=sat(.46+.097*point.y);
     float sheet=1.-smoothstep(2.93,5.4,abs(q.x-.55*q.y-.8));
     float direct=(.029+1.354*strand*strand*sheet)*(.292+1.19*top);
     direct*=.563+.31*min(2.32,rays)+.129*min(3.24,ca);
     vec3 transmission=exp(-vec3(.134,.077,.058)*(max(.0,depth)*.58+u*travel*.614));
     energy+=transmission*gate*weight*direct;
   }
   // In the near field there is little path length for the bright
   // sheets of scattered light to build up between the polyps.
   float column=(1.-exp(-travel*.297))*(1.-.641*(1.-smoothstep(.832,5.74,travel)));
   return energy/count*vec3(.841,1.326,1.349)*skylightTint()*column*phase*strength;
 }
`;

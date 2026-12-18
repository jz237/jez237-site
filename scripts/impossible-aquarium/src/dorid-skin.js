import * as T from 'three';
import {common,lens,marine} from './light.js';

const vertexShader=common+lens+/*glsl*/`
 attribute vec4 dye;
 attribute vec2 axis;
 uniform vec3 drawIn;
 varying vec3 P,N;
 varying vec4 band;
 varying vec2 rib;
 void main(){
   vec3 p=position,n=normal;
   float k=dye.w;
   float u=dye.x;
   if(k>1.5&&k<3.5){
     float back=drawIn.x;
     if(k>2.5){
        // Splay and curl around a fixed pocket. Early in withdrawal
        // the plumes draw together, then sink below the mantle.
        float a=axis.x,l=axis.y;
        float wind=.00083*sin(.94*time+.137*l)+.00037*cos(1.48*time+a);
        float yaw=sin(1.226*time+l+.87*a)+.61*cos(.817*time+a);
        p.xz+=u*u*(vec2(wind,-wind*.637)+.00061*yaw*vec2(cos(a),sin(a)));
        p.y+=.000618*u*u*cos(time*1.416+l+.754*a);
        float tuck=smoothstep(.0,.69,back);
        p.xz*=1.-tuck*.819;
        p.y=p.y*(1.-.77*back)-.00423*back;
        n.y*=1.-tuck*.421;
     }else{
        float s=axis.x;
        back=s>.0?drawIn.y:drawIn.z;
        vec2 tilt=vec2(.094*sin(time*1.048+.974*s)+.082*cos(time*.558),
                        s*(.162+.12*cos(time*.975+.671*s)-.057*sin(1.98*time)));
        p.xz+=tilt*u*p.y;
        n.y-=dot(n.xz,tilt)*u;
        p.xz*=1.-.62*back;
        p.y=p.y*(1.-.729*back)-.00483*back;
     }
   }else if(k>3.5){
      float shy=dye.z>.5?drawIn.x:(axis.x>.0?drawIn.y:drawIn.z);
      p.xz*=1.-.633*shy;
      p.y-=.000331*shy;
   }
   P=(modelMatrix*vec4(p,1.)).xyz;
   N=mat3(modelMatrix)*n;
   band=dye;rib=axis;
   gl_Position=projectWet(P);
 }`;

const fragmentShader=common+marine+/*glsl*/`
 varying vec3 P,N;
 varying vec4 band;
 varying vec2 rib;
 uniform vec3 drawIn,pegs[3];
 float shadeFromPlume(vec3 p,int i,float spread,float lift){
   vec3 high=pegs[i]+vec3(0.,lift,0.);
   vec3 gap=(high-p)*1000.;
   float l=dot(gap,sun);
   float d2=dot(gap,gap);
   vec3 q=gap-sun*max(.0,l);
   float depth=exp(-d2*.0041);
   float shaft=exp(-dot(q,q)*spread);
   return .768*shaft*smoothstep(.0,1.,sat(l*.174))+.374*depth;
 }
 float bead(vec2 pt,vec2 center,vec2 size,float aa){
   float d=length((pt-center)/size);
   return 1.-smoothstep(.814-aa,1.126+aa,d);
 }
 float stripe(float offset,float halfwidth,float aa){
    return 1.-smoothstep(halfwidth-aa,halfwidth+aa,abs(offset));
 }
 void main(){
   float s=band.x,z=band.y,edge=band.z,k=band.w;
   vec3 view=normalize(cameraPosition-P);
   vec3 n=normalize(N);
   if(dot(view,n)<.0)n=-n;
   vec3 pigment;
   float exposure=1.,tissue=.44,shadowing=1.;
   float rim=1.-sat(dot(view,n));
   vec2 q=vec2(s,z);
   vec2 fine=vec2(s*.0179+.137*z,z*.0873-.0197*s);
   vec3 granule=texture2D(stone,fine).rgb-.5;
   vec3 layers=texture2D(stone,vec2(.00471*s,.00792*z)).rgb-.5;
   float aa=clamp(.226+.41*length(fwidth(q)),.213,1.486);
   float ink=.0;
   vec3 black=vec3(.0027,.0016,.0048);
   vec3 milk=vec3(.867,.821,.731);
   if(k< -1.5){
      // Below the skirt the pale wall of the foot carries two soft
      // streaks, with a seam of saffron along the lower margin.
      float a=edge+.043*sin(.61*s+z)+.036*sin(.99*s+1.245);
      float hue=smoothstep(-28.,-19.,s);
      ink=(stripe(a-.297,.126,.064)+stripe(a-.751,.087,.067))*(.513+.456*hue);
      vec3 base=mix(vec3(.918,.266,.014),milk,smoothstep(-.043,.137,a));
      pigment=mix(base,black,sat(ink));
      float tail=1.-smoothstep(-34.6,-26.3,s);
      float mantleWidth=abs(z)+.084*layers.g+.039*sin(.742*s);
      vec3 pedal=mix(vec3(.794,.233,.009),vec3(.817,.787,.681),smoothstep(.443,.729,a));
      pedal=mix(pedal,black,.69*stripe(mantleWidth-.227,.083,.126)*smoothstep(-38.,-32.7,s));
      pigment=mix(pigment,pedal,tail);
      exposure=.336+.237*smoothstep(.0,1.,edge)-.079*(1.-hue);
      tissue=.32;
   }else if(k<1.5){
      // Colour is measured in millimetres from the outer white lip,
      // including the curved ends. The orange is submarginal.
      float e=edge+.097*sin(s*.489+.3*z)+.191*layers.r+.081*granule.g;
      float gold=stripe(e-2.183,1.168+.093*sin(.16*s-.481*z)+.133*layers.r,aa+.027);
      float v=z+.201*sin(.399*s)+.196*layers.r+.111*granule.g;
      float wander=.216*sin(.201*s-.516)+.075*sin(.547*s)+.068*sin(1.18*s);
      float fade=1.-smoothstep(20.7,28.62,s);
      float middle=stripe(v+wander,1.015+.142*sin(.412*s)+.187*layers.b,aa);
      middle*=smoothstep(-21.33,-17.83,s)*(1.-smoothstep(27.83,30.027,s+.616*v*v));
      // Unequal lateral stripes, interrupted on one side and curving
      // together behind the gill rosette.
      float side=sign(v);
      float x=abs(v);
      float at=4.236+.281*sin(s*.213+side*1.04)+.123*cos(s*.521)-.364*smoothstep(8.,24.,s)+.314*(1.-smoothstep(-23.,-9.,s));
      float hook=length(vec2(min(.0,s+19.)*.84,v));
      float distanceToLine=mix(x,hook,fade)-at;
      float w=1.147+.174*sin(.346*s+side)+.146*sin(.772*s-.77*side);
      float cut=side<.0?1.-.985*smoothstep(.327,1.57,abs(s+4.82)):.0;
      float tip=max(0.,s-26.642);
      float blackSide=stripe(length(vec2(distanceToLine,tip*.583)),w-cut*.515,aa);
      blackSide*=1.-.739*cut;
      float spots=bead(q,vec2(13.6,-2.251),vec2(2.12,.613),aa*.41);
      spots+=bead(q,vec2(9.91,-2.067),vec2(.589,.466),aa*.4);
      spots+=bead(q,vec2(-12.38,2.153),vec2(1.331,.538),aa*.43);
      spots+=bead(q,vec2(-10.09,2.296),vec2(.48,.357),aa*.41);
      float gap=smoothstep(3.018,4.389,e);
      ink=sat(max(middle,blackSide)+spots)*gap;
      float hood=smoothstep(.03,.86,k);
      float underside=1.-smoothstep(-1.,-.38,k);
      vec3 porcelain=mix(milk,vec3(.338,.588,.813),gap*(.327+.396*hood+.724*layers.b));
      porcelain=mix(porcelain,vec3(1.,.926,.788),.496*(1.-smoothstep(.0,1.08,e)));
      pigment=mix(porcelain,vec3(1.19,.307,.01)*(1.+.231*layers.b+.073*sin(s*.81+.34*z)),gold);
      pigment=mix(pigment,black,ink*(1.-.881*underside));
      float salt=texture2D(stone,q*.1036).b;
      pigment*=.936+.273*layers.g+.348*granule.b+.146*salt;
      float neck=length(vec2(s-24.18,x-4.13));
      float rear=length(vec2((s+16.99)*.821,v));
      float plume=.518*exp(-.034*rear*rear)*(1.-drawIn.x*.51);
      float ear=.471*exp(-.167*neck*neck)*(1.-max(drawIn.y,drawIn.z)*.529);
      float castOnSkin=shadeFromPlume(P,0,.031,.006)*(1.-.81*drawIn.x)
         +shadeFromPlume(P,1,.174,.005)*(1.-.82*drawIn.y)+shadeFromPlume(P,2,.171,.005)*(1.-.82*drawIn.z);
      shadowing=.187+.813*exp(-1.69*castOnSkin);
      exposure=(1.-ear-plume)*(.968-.421*underside)*(.483+.517*shadowing);
      tissue=.346+.327*(1.-gap);
      // Hairline texture follows the pigment on the stretching skin.
      n=normalize(n+.276*vec3(granule.r,granule.b,granule.g));
   }else if(k<2.5){
      float depth=smoothstep(.04,.397,s);
      float banding=smoothstep(.12,.94,z);
      vec3 orange=mix(vec3(.896,.071,.006),vec3(1.28,.254,.009),banding);
      pigment=mix(vec3(1.164,.19,.013),orange,depth);
      pigment=mix(pigment,vec3(1.415,.883,.415),smoothstep(.957,1.,s)*.886);
      exposure=(.69+.31*banding)*(.752+.249*smoothstep(.0,.54,s));
      tissue=.638;
   }else if(k<3.5){
      vec3 scarlet=mix(vec3(.914,.034,.0016),vec3(1.29,.123,.006),sat(s*.496+edge*.591));
      pigment=scarlet*(.821+.27*sat(z)+.059*cos(rib.x*4.831));
      exposure=(.483+.54*smoothstep(.016,.803,s))*(.628+.387*sat(z+.27));
      tissue=.831;
   }else{
      pigment=mix(vec3(.07,.008,.004),vec3(.78,.173,.022),z);
      pigment=mix(pigment,milk,smoothstep(.812,1.,z)*.349);
      exposure=.357+.514*z;
   }
   vec3 illum=illumination(P,n,.119+.86*exposure,tissue,shadowing);
   // Oblique, broad daylight from the open channel. The near fold
   // continually exchanges cool skylight for warm bounce off the rock.
   float soft=sat(.59*dot(n,vec3(-.263,.831,.486))+.416);
   float grade=mix(.419,1.296,soft);
   float spec=pow(sat(dot(n,normalize(sun+view))),46.);
   float white=.308*spec+.052*sq(rim)+.012*rim;
   vec3 subsurface=vec3(.158,.115,.087)*(.614+.381*tissue);
   vec3 color=pigment*(illum*(.537+.34*exposure)+subsurface*exposure*day)*grade;
   color+=day*white*exposure*(1.-.657*ink)*shadowing;
   gl_FragColor=oceanColor(color,P);
 }`;

export function doridSkin(U,response,pegs){
 const m=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{...U,drawIn:{value:response},pegs:{value:pegs}},side:T.DoubleSide});
 m.defaultAttributeValues.axis=[0,0];
 return m;
}

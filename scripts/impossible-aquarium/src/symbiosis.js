// Pigment at the base, the growing edge and the central disc. Neighbours
// share a colour strain and vary in shade, wear and exposure.
export const strains=[
 [[0x653020,0xf2a53d,0x74d79b],[0x512d5d,0x90d969,0xea7638],[0x337279,0x9de694,0xffbc63],
  [0x8d3425,0xff6f37,0xf8c950],[0x504381,0xe17ca1,0xb2f6bf],[0x424d39,0xb3b383,0x78b074]],
 [[0x323881,0x96c4e3,0x86edc5],[0x2d836d,0x8cd58b,0xf4bc86],[0xa13237,0xd07b71,0xb2e79c],
  [0x79395d,0xd57aa2,0xa2c2cd],[0x2f637f,0x7fc9c5,0xc0f787],[0x6a7052,0xb1be78,0xe7b354]],
 [[0x9f4633,0xff7058,0xfeb684],[0x497e52,0x9bdd91,0xe09a7d],[0x83647c,0xe8b9e4,0x97e0d9],
  [0x2c877d,0x78e8bf,0xf58c75],[0x9c6331,0xe99b50,0xf8c67b],[0x6d5b43,0xc4c977,0xdc866f]],
 [[0x515035,0xcddb8d,0xa7e67b],[0x4d956e,0xc9f3bb,0x94e276],[0xa9762c,0xffd694,0xe28e2d],
  [0x695590,0xf1cded,0x8dffc3],[0x8e4731,0xf79a7d,0xf3d169],[0x846146,0xd7e6c4,0xc6e478]],
 [[0x995347,0xf5b698,0xf7bdad],[0x884864,0xe285af,0xffbfa6],[0x835847,0xd5b598,0xf9dda6],
  [0x9a7132,0xe7bf6f,0xfdd1b0],[0x664956,0xc6a6af,0xf3d9c9],[0x9c6659,0xd79175,0xfadb9c]],
 [[0x933228,0xf08832,0xffba61],[0xc46717,0xef9f25,0xffbf82],[0x87241b,0xc74421,0xf88b3f],
  [0x743b51,0xa55e72,0xeba081],[0x684536,0xa87757,0xe2ae7d],[0x453251,0x784668,0xbe7197]],
 [[0x567356,0xb7d8a7,0x91c6a4],[0x6e4d70,0xba8ec3,0xad93b6],[0x9c5948,0xf9b395,0xffcab9],
  [0x57446b,0xa48ced,0xb7bddf],[0x956639,0xeeba79,0xebcd9c],[0x73703b,0xced675,0xf9eead]],
 [[0x433550,0x81d853,0xc6e293],[0x513853,0x8ccc99,0xf8e5af],[0x4f4745,0xbcaf5e,0xe1edca],
  [0x544063,0xab89dc,0xffcb9f],[0x563235,0xec806d,0xf8cc9c],[0x5b5453,0x82cba8,0xe9e8ba]],
 [[0x294686,0x6299da,0x96c8de],[0x643983,0xb985cf,0xdcbcd6],[0xb17321,0xeab344,0xfdcd7f],
  [0x255e6b,0x82c4ad,0xede6af],[0x844334,0xb46943,0xf2bd90],[0x4c5675,0xb3aac1,0xb2d8d9]]
];
import {common,lens,marine} from './light.js';

export const feedingVertex=common+lens+/*glsl*/`
 uniform float family;
 uniform vec4 wafts[5],hearth;
 uniform int waftCount;
 attribute vec4 tissue,pointing,throat;
 #ifdef HOST
   attribute vec3 cord,rest;
   uniform highp sampler2D cushion;
   uniform float contactDetail;
   vec4 holdAt(int i,int j){
     return texelFetch(cushion,ivec2(clamp(i,0,14),j),0);
   }
   // Keep each ring circular as a tentacle bends. This is the
   // shortest rotation from the resting tangent to the new one.
   vec3 steering(vec3 a,vec3 b,vec3 p){
      vec3 axis=cross(a,b);
      return p+cross(axis,p)+cross(axis,cross(axis,p))/max(.024,1.+dot(a,b));
   }
   vec4 yieldAt(int row,float t,out vec3 tangent){
      float q=t*14.;
      int i=min(int(q),13);
      float h=q-float(i);
      vec4 a=holdAt(i-1,row),b=holdAt(i,row),c=holdAt(i+1,row),d=holdAt(i+2,row);
      vec4 x=i==0?c-b:.5*(c-a),y=i==13?c-b:.5*(d-b);
      vec4 bend=3.*(c-b)-2.*x-y,turn=x+y-2.*(c-b);
      tangent=normalize(x.xyz+h*(2.*bend.xyz+3.*h*turn.xyz)+vec3(.0000001));
      return b+h*(x+h*(bend+h*turn));
   }
   uniform vec4 companions[4],reaching[4],cradle;
 #endif
 #ifdef BULB
  attribute vec4 gauze;
  varying vec3 filmSkin;
 #endif
 attribute vec3 dye;
 varying vec3 P,N,local,face;
 varying vec4 oral,ink,marks;
 varying vec3 centre;
 void main(){
   float f=family;
   float part=tissue.x,t=tissue.y,flex=tissue.z,seed=tissue.w;
   float s=pointing.w;
   vec3 root=instanceMatrix[3].xyz;
   mat3 orient=mat3(instanceMatrix);
   float size=length(orient[0]);
   vec3 p=position;
   vec3 n=normal;
   vec3 flow=current(root,time,surge);
   vec3 ot=transpose(orient)/max(.00001,size)*flow;
   float stir=.0;
   for(int j=0;j<5;j++){
     if(j>=waftCount)break;
     vec3 d=wafts[j].xyz-root;
     stir=max(stir,wafts[j].w/(1.+17.*dot(d,d)));
   }
   #ifdef HOST
    if(distance(root,hearth.xyz)<.012)stir=hearth.w;
   #endif
   float tide=time*(1.07+.36*s)+8.79*s;
   float shimmer=tide+.28*sin(time*1.47+13.79*s);
   float tension=.5+.5*sin(tide*.49+root.x*1.87);
   float follow=.989*(1.-(1.-t)*(1.-t));
   float moving=part==2.?mix(t,follow,.43)*smoothstep(.0,.716,t):clamp(p.y*.8,.0,1.);
   vec2 wave=vec2(sin(shimmer-1.344*t+1.362*seed),cos(shimmer*.831-1.137*t-1.237*seed));
   vec2 flutter=vec2(cos(2.9*time+31.*seed-4.166*t),sin(3.61*time-5.1*t+39.713*seed));
   float gather=.0;
   // Octocorals pulse by curling each of their eight pinnae, then
   // slowly extend them again. Each head has its own recovery time.
   if(f==4.||f==7.){
     float beat=time*(1.42+.521*s)+s*4.732+root.z*6.77+.247*sin(.952*time+s);
     float pinch=smoothstep(-.55,.963,cos(beat+.132*seed));
     float shut=f==4.?pinch*.857:.142*tension+.519*(1.-day);
     gather=max(shut,smoothstep(.083,.82,stir)*.879);
     float load=part==2.?t:.0;
     p.xz*=1.-gather*load*(.66+.355*load);
     p.y+=gather*load*(1.271-.957*load);
     float z=clamp(p.y-.07,.0,1.5);
     p.xz+=ot.xz*z*z*(f==4.?.119:.18)+z*.094*wave;
     p.y*=1.-.147*gather;
   }
   if(f==2.||f==3.){
     gather=.081*tension+.197*(1.-day)+.618*smoothstep(.147,.651,stir);
     p.xz*=1.-.423*gather;
     p.y*=1.-.399*gather;
     if(part==2.){
       vec2 move=(.973*ot.xz+.56*wave+.129*flutter)*flex*moving;
       p.xz+=move;p.y-=.283*dot(move,move);
       p.y+=.048*moving*sin(shimmer-t*3.75+seed*13.);
       n.y-=dot(n.xz,move)*(.96-.563*t);
     }
   }
   if(f==.0){
     gather=clamp((1.-day)*.56+.61*smoothstep(.116,.778,stir)+.066*tension,.0,.91);
     float tip=part==2.?t:.0;
     p.xz*=1.-gather*smoothstep(.06,.868,p.y)*(.52+.371*tip);
     p.y+=tip*.397*gather;
     p.y*=1.-.372*gather;
     p.xz+=wave*tip*.059;
     p.y+=.041*tip*sin(tide+3.*seed);
     p.y+=.038*sin(atan(p.z,p.x+.001)*6.+s*6.28318)*length(p.xz);
   }
   if(f==1.)p.y+=.063*dot(p.xz,wave)*clamp(length(p.xz),.0,1.);
   if(f==5.||f==6.||f==8.){
      float roundness=.082*sin(p.y*5.1+s*17.)+.057*cos(p.z*6.3-p.x*2.17+s*22.);
      p.xz*=1.+roundness;
      if(f==8.){
        float close=smoothstep(.797,.981,cos(.791*time+17.*s+seed))*.39;
        p.xz*=1.-.29*close*smoothstep(1.23,1.744,p.y);
        p.y*=1.-.089*close;
      }
   }
   float roll=s*8.2;
   p.xz+=.073*max(.0,p.y)*vec2(cos(roll),sin(roll));
   vec3 pigment=mix(instanceColor,pointing.rgb,dye.x);
   pigment=mix(pigment,vec3(.991,.943,.862),dye.y);
   P=root+orient*p;
   float squeeze=1.;
   vec3 liveNormal=vec3(.0);
   float covered=.0;
   #ifdef HOST
    if(f==2.&&part==2.&&distance(root,companions[0].xyz)<.798){
       if(contactDetail>.0&&distance(root,hearth.xyz)<.012)covered=contactDetail;
       if(covered<1.){
         // A whole section moves together. Testing individual surface
         // vertices against a passing flank would squash a fleshy tip.
         float held=.0;
         if(cradle.w>.0&&distance(root,cradle.xyz)<.012){
           // Carry the same cross-section all the way around each pliant
           // tip. Its seed survives every change in mesh resolution.
           for(int j=0;j<4;j++){
             if(abs(seed-reaching[j].w)<.000002){
               float pinch=smoothstep(.21,.993,t);
               P+=reaching[j].xyz*pinch;
               held=cradle.w*pinch;
               n.xz+=.226*held*n.y*normalize(position.xz+vec2(.0001));
             }
           }
         }
         vec3 stem=P+orient*(cord-position)*(1.-.424*gather);
         float skin=length(orient*(position-cord));
         vec3 currentAxis=normalize(orient[1]);
         for(int j=0;j<4;j+=2){
           vec3 end=companions[j+1].xyz;
           vec3 lengthwise=companions[j].xyz-end;
           float path=clamp(dot(stem-end,lengthwise)/max(1.e-8,dot(lengthwise,lengthwise)),.0,1.);
           vec3 gap=stem-(end+path*lengthwise);
           float d=length(gap);
           float radius=skin+mix(companions[j+1].w,companions[j].w,path);
           float skirt=.019;
           float tuck=smoothstep(.02,.49,t)*(1.-.979*held);
           vec3 away=gap+.0008*currentAxis;
           if(d<.002)away+=normalize(orient[0])*.001;
           P+=normalize(away)*max(.0,radius+skirt-d)*tuck*
              (1.-smoothstep(.15*radius,radius+skirt,d)*.44);
         }
       }
       if(covered>.0){
          vec3 tangent;
          vec4 lift=yieldAt(int(gauze.w+.5),t,tangent);
          squeeze=mix(1.,lift.w,covered);
          vec3 fixedAxis=normalize(orient*rest);
          vec3 shell=steering(fixedAxis,tangent,orient*(position-cord));
          liveNormal=normalize(steering(fixedAxis,tangent,orient*normal));
          P=mix(P,lift.xyz+shell*squeeze,covered);
       }
    }
   #endif
   N=normalize(mix(normalize(orient*n),liveNormal,covered));
   #ifdef BULB
    filmSkin=vec3(gauze.xy,gauze.z*squeeze);
   #endif
   local=position;face=normal;
   oral=vec4(part,t,seed,s);
   ink=vec4(pigment,dye.z*(1.-.719*(1.-squeeze)));
   centre=throat.rgb;marks=vec4(instanceColor,throat.w);
   gl_Position=projectWet(P);
 }`;

export const feedingFragment=common+marine+/*glsl*/`
 uniform float family;
 #ifdef BULB
   varying vec3 filmSkin;
 #endif
 uniform sampler2D buttonMap,calyx;
 #ifdef HOST
   uniform vec4 companions[4];
   // The partner blocks a wide part of the sky in contact, then
   // leaves only a soft penumbra under its belly as it swims up.
   float shelterAt(vec3 p,vec3 n,vec4 nose,vec4 tail){
     vec3 axis=nose.xyz-tail.xyz;
     vec3 d=tail.xyz-p;
     if(dot(d,d)>.131)return .0;
     float t=sat(-dot(d,axis)/max(1.e-7,dot(axis,axis)));
     vec3 close=d+t*axis;
     float r=mix(tail.w,nose.w,t)*.844;
     float h=length(close);
     float cover=1.-smoothstep(r,3.6*r,h);
     cover*=.693+.307*sat(dot(n,close)/max(.0001,h));
     vec3 light=skyDir[0];
     vec3 e=d-light*dot(d,light);
     vec3 v=axis-light*dot(axis,light);
     float q=sat(-dot(e,v)/max(1.e-7,dot(v,v)));
     float along=dot(d+axis*q,light);
     r=mix(tail.w,nose.w,q)*.741;
     float width=r+.293*max(.0,along);
     float soft=1.-smoothstep(.247*width,1.36*width,length(e+q*v));
     soft*=smoothstep(.0,r,along)*(1.-smoothstep(r,.173,along));
     return max(cover,soft*.894);
   }
 #endif
 varying vec3 P,N,local,face;
 varying vec4 oral,ink,marks;
 varying vec3 centre;
 // A short, irregular pattern of pits distributed around each raised lobe.
 // Derivative filtering keeps internal ridges from flickering at a distance.
 vec2 pores(vec3 q,float k){
    vec2 p=(q.xz+.639*q.yx)*k+.376*q.zy*k;
    vec2 u=floor(p),a=fract(p)-.5;
    float nearest=2.,seed=.0;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
       vec2 o=vec2(float(i),float(j));
       float g=hash(u+o);
       vec2 d=a-o-.774*(vec2(g,hash(u+o+.331))-.5);
       float h=dot(d,d);if(h<nearest){nearest=h;seed=g;}
    }
    return vec2(sqrt(nearest),seed);
 }
 vec3 bumps(vec3 n,float height){
    vec3 dx=dFdx(P),dy=dFdy(P);
    vec3 a=cross(dy,n),b=cross(n,dx);
    float det=dot(dx,a);
    vec3 grad=(dFdx(height)*a+dFdy(height)*b)*sign(det)/max(1.e-12,abs(det));
    return normalize(n-grad*inversesqrt(1.+1.92*dot(grad,grad)));
 }
 void main(){
   vec3 eye=normalize(cameraPosition-P),n=normalize(N);
   if(dot(eye,n)<.0)n=-n;
   float part=oral.x,t=oral.y,seed=oral.z,s=oral.w;
   float f=family;
   vec3 body=ink.rgb;
   float ao=ink.a;
   float r=length(local.xz),a=atan(local.z,local.x+.00001);
   float sampleSize=max(length(dFdx(local)),length(dFdy(local)));
   float near=1.-smoothstep(.018,.201,sampleSize);
   float micro=1.-smoothstep(.0051,.0341,sampleSize);
   float glint=.0,glowPigment=.0;
   float softness=.39;
   vec3 scatter=vec3(.0);
   vec3 field=noise3((local.xz+local.y*vec2(.72,.083))*.192+.341*s);
   vec3 grit=noise3((P.zy+.74*P.xz)*18.3);
   body*=.733+.314*field.r+.21*grit.b;
   float skin=0.;
   if(f==.0||f==1.){
     float line=a*(f==.0?32.:64.)+1.19*sin(4.*a+r*6.84)+6.7*s;
     float septa=cos(line)*near;
     float fan=cos(line*.5+.083*field.r)*near;
     float d=r+.086*(field.g-.5)+.016*fan;
     if(part<1.5){
       float faceMask=smoothstep(f==.0?.719:.22,f==.0?.875:.32,local.y);
       float mouth=1.-smoothstep(.054,.092,abs(local.z)*2.6+abs(local.x)*.673);
       float ring=1.-smoothstep(.023,.061,abs(d-.139));
       float zone=1.-smoothstep(.146,.292,d);
       float lips=faceMask*(1.-smoothstep(.023,.06,length(local.xz*vec2(.62,2.66))));
       body=mix(body,centre,(.746*zone+.14*ring)*faceMask);
       body*=1.-.917*lips;
       body*=1.+faceMask*(.201*septa+.122*fan+.132*ring-.451*mouth);
       glowPigment=faceMask*(zone+ring+.323*max(.0,septa));
       skin=.00033*faceMask*(.31*fan+septa-ring);
       if(f==.0){
          // Sample only pigment from the surface of the central disc.
          // Its colour channels follow the animal's own colour strain.
          vec2 uv=vec2(.4996,.4787)+local.xz*vec2(.411,.406);
          vec3 plate=texture2D(buttonMap,uv).rgb;
          float gold=smoothstep(.037,.351,plate.r-plate.g);
          float olive=smoothstep(.067,.388,plate.g-plate.b);
          float stains=.269+1.662*lum(plate);
          vec3 inked=mix(marks.rgb,centre,gold*1.166);
          inked=mix(inked,mix(ink.rgb,vec3(.463,.591,.117),.26),olive);
          inked*=stains*stains;
          float lip=smoothstep(.491,.91,lum(plate));
          inked+=vec3(.27,.196,.136)*lip;
          body=mix(body,inked,.76*faceMask*(1.-mouth));
          skin+=.000469*(lum(plate)-.39)*faceMask;
          glowPigment*=.69;
       }else{
          body*=1.+.281*cos(a*11.+3.*r)*near;
          float bumps=pores(local,6.7).x;
          float bump=1.-smoothstep(.069,.271,bumps);
          body*=.833+.63*bump*near;
          skin+=.00133*bump*near;
       }
     }else if(part>2.5){
       body*=1.18+.277*septa+.16*field.r;glowPigment=.34*t;
     }
     if(f==.0&&part>1.5){
       body*=.682+.442*grit.b+.046*field.g;
       body+=.097*smoothstep(.742,.864,grit.g)*micro;
     }
     glint=.214;
   }else if(f==2.||f==3.){
     if(part>1.5){
       #ifdef BULB
       // Each shaft has a thin outside layer over a darker column.
       // Follow its width, angle to the lens and direction to the
       // skylight to vary the optical path across the swollen tip.
       bool bubble=f==2.;
       vec2 u=filmSkin.xy/max(length(filmSkin.xy),.13);
       float radius=filmSkin.z;
       float width=clamp(radius*(bubble?13.:16.),.0,1.);
       float cosV=abs(dot(n,eye)),cosL=dot(n,sun);
       float rimV=1.-cosV;
       float wrap=.472+.528*cosL;
       float thickness=width*sqrt(max(.0,cosV));
       vec3 film=exp(-thickness*vec3(2.46,1.73,1.306));
       float facing=pow(sat(dot(n,normalize(vec3(-.613,.744,.34)))),2.);
       float ring=.901+ .017*cos(23.711*seed)+.013*sin(1.91*u.x-2.7*u.y+3.7*seed)+.009*(field.r-.5);
       float tip=smoothstep(ring+.009,ring+.077,t);
       float cuff=(1.-smoothstep(.002,.038,abs(t-ring+.027)))*near;
       float swollen=smoothstep(.421,.782,t)*(1.-smoothstep(.891,.982,t));
       // Microscopic pale beads, axial striations and flecks of
       // pigment. None of the colour coordinates depend on the eye.
       float longitude=atan(u.y,u.x+1.e-5);
       // A material-space projection keeps the smallest flecks round
       // where a broad shoulder narrows into a point.
       vec3 projection=face*face;projection*=projection;
       projection/=max(.000001,projection.x+projection.y+projection.z);
       vec3 knot=local*.874+vec3(.517*seed,.739*s,1.17*seed+s);
       vec3 grain=noise3(knot.xy)*projection.z+noise3(knot.zy)*projection.x+noise3(knot.xz)*projection.y;
       vec3 q=local*.27+.37*seed;
       vec3 granule=noise3(q.yz+q.xy*.491);
       vec3 stain=noise3(q.zx*1.61+.553*q.yz+granule.gb*.0034);
       float ray=longitude*12.+seed*31.62+t*3.456+(stain.r-.5)*.916;
       float keel=pow(.5+.5*cos(ray),4.);
       float fibre=(granule.g-.464)*.427+(.5+.5*cos(ray*2.))*keel*.046;
       float bloom=1.-smoothstep(.0,.743,t);
       float mist=smoothstep(.617,.785,grain.b)*micro;
       float beads=smoothstep(.648,.743,stain.b)*smoothstep(.269,.713,granule.r)*micro;
       vec3 under=body*(.509+.461*seed+.077*swollen);
       under=mix(under,vec3(.317,.152,.061)*(.619+.327*seed),.491*(1.-smoothstep(.216,.825,t)));
       under*=.743+.361*granule.g+.141*grain.g+.281*fibre*micro+.147*stain.b;
       vec3 membrane=mix(ink.rgb,centre,.28+.269*(1.-swollen));
       membrane*=.807+.254*granule.b+.037*keel*micro+.093*grain.r;
       if(bubble){
          vec3 flush=mix(vec3(1.,.144,.082),centre,.137+.369*seed);
          float hue=.429+.574*seed;
          under=mix(under,flush*(.494+.318*wrap+.166*granule.b),hue*tip);
          membrane=mix(membrane,mix(flush,vec3(.99,.513,.461),.261),tip);
          membrane+=vec3(.781,.931,.857)*cuff*(.261+.519*seed);
       }else{
          float end=smoothstep(.773,.945,t+.015*fibre+.008*cos(4.*longitude));
          under=mix(under,ink.rgb*.874,end);
          membrane=mix(membrane,centre+vec3(.217,.236,.173),end*.673);
       }
       float volume=.708+.292*wrap;
       body=mix(under*volume,membrane,film*.711+.082);
       body*=.873+.211*wrap+.129*facing+.034*keel*micro+.047*width;
       float shine=.007+.24*beads+.114*mist;
       body*=.851+.132*stain.r+.217*grain.b;
       body=mix(body,mix(centre,ink.rgb,.562)*(.736+.31*grain.b),bloom*.374);
       body+=vec3(.912,.976,.814)*shine*(.227+.641*t+.326*swollen);
       // Cool peripheral light and warmer transmitted light travel
       // across different chords through the same piece of tissue.
       float inner=.441+.559*pow(sat(.731-.709*cosL),2.);
       scatter=membrane*(.076+.202*swollen+.128*tip)*inner*(film+.336);
       scatter+=vec3(.157,.229,.242)*(.194+.768*wrap)*rimV*rimV*rimV;
       scatter+=vec3(.184,.196,.222)*pow(facing,19.)*(.103+.631*width);
       ao*=.774+.226*smoothstep(.261,.967,t);
       skin+=.000067*(.21*keel*micro+.731*fibre+.317*mist+.476*beads)+.000077*granule.r;
       glowPigment=.166+.287*swollen+.18*tip+.271*beads;
       glint=.416+.584*swollen;
       softness=.79;
       #endif
     }else{
       float fold=cos(57.*a+.819*sin(13.*a+4.4*r)+r*3.6);
       float lip=1.-smoothstep(.064,.261,r);
       body*=.711+.153*fold*near+.34*field.r;
       body=mix(body,centre,.368*lip);
       skin+=.000737*fold*near;
       glint=.41;
     }
   }else if(f==4.||f==7.){
     body*=.846+.225*field.g+.127*s;
     glowPigment=f==7.?.767*t:.196*t;
     softness=.816;
   }else if(f==8.){
     float stripes=.5+.5*cos(22.*a+3.*local.y+seed);
     float fold=.5+.5*cos(local.y*46.91-3.1*a);
     body*=.853+.22*stripes*near+.093*fold*near;
     body=mix(body,centre,.503*smoothstep(.743,.96,stripes)*near);
     glint=.76;softness=.737;
   }else{
     bool hard=f==6.;
     vec3 axis=face*face;axis*=axis;axis/=max(1.e-6,axis.x+axis.y+axis.z);
     vec3 set=local+vec3(.742,.037,.367)*s;
     vec2 pores0=pores(set,6.7);
     float d=pores0.x;
     float dots=(1.-smoothstep(.073,.219,d))*near;
     float lip=(1.-smoothstep(.019,.148,abs(d-.253)))*near;
     float at=hard?.083:1.-smoothstep(.71,.901,t);
     if(!hard){
       float freckle=pores(local.zyx,12.51).x;
       float hole=1.-smoothstep(.073,.221,freckle);
       body*=vec3(.982,.856,.803)*(.663+.534*field.r-.27*hole*near);
       skin-=.000183*hole;
     }
     body*=1.+at*(.357*lip-.701*dots);
     body*=1.+.793*(field.r-.5)+.39*(grit.b-.5)*near;
     skin+=(hard?.00139:.00074)*at*(.241*lip-dots+.35*grit.g*micro);
     if(hard){
       // Mineral cups in three projections prevent streaks along a branch.
       vec3 q=set*1.937;
       vec4 cups=texture2D(calyx,q.yz)*axis.x+texture2D(calyx,q.zx)*axis.y+texture2D(calyx,q.xy)*axis.z;
       float pit=1.-smoothstep(.13,.463,cups.a);
       body*=mix(1.,.648+1.027*cups.r-.351*pit,near);
       body=mix(body,centre,.423*smoothstep(.79,.968,t));
       skin+=.001271*near*(cups.r-pit*.396);
       glowPigment=.341*t;
     }
     else {softness=.361;glint=.123;}
   }
   float access=.657+.333*marks.w;
   n=bumps(n,skin+.00019*micro*(grit.r-.5));
   float rim=1.-abs(dot(n,eye));
   vec3 light=illumination(P,n,.13+.87*ao*access,softness);
   float spec=pow(sat(dot(n,normalize(eye+sun))),54.);
   vec3 c=body*(.84+.216*ao)*light;
   c+=scatter*(.057+.943*day)*ao*ao;
   c+=(.018+.117*glint)*day*(.56*rim*rim*rim+.692*spec)*ao;
   c+=body*(.069+.113*softness)*day*ao*ao;
   c+=body*glowPigment*(vec3(.06,.181,.149)+vec3(.014,.094,.104)*(1.-day));
   #ifdef HOST
     float shade=max(shelterAt(P,n,companions[0],companions[1]),shelterAt(P,n,companions[2],companions[3]));
     c*=1.-vec3(.631,.518,.432)*shade*(.45+.55*day);
   #endif
   gl_FragColor=oceanColor(c,P);
 }`;

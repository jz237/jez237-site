// Colour is sampled in anatomical coordinates. Only the pigment comes
// from the colour studies. Wet response, the view-dependent move of each
// glint, transmitted light, shadow and iridophore reflection are live.
export const pigment=/*glsl*/`
uniform vec3 socket;
varying vec2 stPlate;
vec3 studyAt(float part){
 vec3 pigment=texture2D(study,stPlate).rgb;
 if((kind==3.||kind==10.)&&(part<5.||part>10.)){
   // Sample an adjacent band of flank under the moving pectoral.
   // Keep the transparent membrane exclusively on its articulated rays.
   vec2 pix=stPlate*vec2(textureSize(study,0));
   vec2 g=kind==3.?(pix-vec2(1514.,468.))/vec2(176.,148.):(pix-vec2(927.,601.))/vec2(88.,84.);
   float zone=1.-smoothstep(.86,1.163,length(g+vec2(.19*g.y,.091*g.x)));
   if(kind==3.)zone=max(zone,smoothstep(1334.,1372.,pix.x)*(1.-smoothstep(1639.,1698.,pix.x))*smoothstep(418.,461.,pix.y));
   vec2 source=kind==3.?vec2(pix.x-456.,min(522.,pix.y-13.+.027*(1514.-pix.x))):vec2(pix.x-153.,pix.y+11.);
   pigment=mix(pigment,texture2D(study,source/vec2(textureSize(study,0))).rgb,zone);
 }
 if(kind==9.&&local.x>.447&&(part==3.||part==0.)){
   // Continue the cheek pigment around the thickness of the lips.
   float lip=smoothstep(.466,.494,local.x);
   vec2 uv=vec2(min(.975,stPlate.x),clamp(stPlate.y,.449,.523));
   pigment=mix(pigment,texture2D(study,uv).rgb,lip*.931);
 }
 if(part==0.||part==11.||part==3.){
   // A lateral colour study cannot see over the skull. Pull a strip
   // from the nape to bridge the sockets, and another under the chin.
   float middle=1.-smoothstep(.019,.065,abs(local.z));
   if(kind==3.){
     float cap=smoothstep(.027,.057,local.y);
     float distanceX=abs(local.x-.391);
     float tray=middle*cap*(1.-smoothstep(.03,.078,distanceX));
     if(tray>.001){
       vec2 field=vec2(1798.+(local.x-.392)*1192.,204.+775.*abs(local.z));
       vec3 crown=texture2D(study,field/vec2(textureSize(study,0))).rgb;
       pigment=mix(pigment,crown,tray);
     }
   }
   if(kind==8.){
     // Remove the reference organ from the cheek. The iris below
     // the eye has a separate lid and an independent light response.
     float organ=length((local.xy-vec2(.372,-.022))*vec2(18.7,33.6));
     float fit=1.-smoothstep(.85,1.29,organ);
     pigment=mix(pigment,texture2D(study,stPlate+vec2(-.106,.036)).rgb,fit);
   }
   if(kind==2.){
     float roof=smoothstep(.352,.447,local.x)*(1.-smoothstep(.456,.479,local.x))*middle;
     roof*=smoothstep(-.011,.022,local.y);
     if(roof>.001){
       vec3 cap=texture2D(study,stPlate+vec2(-.081,.12)).rgb;
       pigment=mix(pigment,cap,roof*.726);
     }
   }
 }
 return pigment;
}
vec3 decodeStudy(vec3 tint){
 // Leave room for scattered light from translucent scales. Compensate
 // for the warm spectral loss before the water path is integrated.
 vec3 c=tint*tint;
 if(kind==0.){
   c*=vec3(.947,.906,.873);
 }else if(kind==1.){
   c*=vec3(1.32,1.079,.944);
 }else if(kind==2.){
   c=mix(c,vec3(.28,.50,.91)*lum(c),.115*smoothstep(.0,.28,c.b-c.r));
   c.g+=.109*c.b;
   c*=vec3(1.29,1.021,.926);
 }else if(kind==3.){
   c*=vec3(1.038,.998,.967);
   c.g+=.049*max(0.,tint.b-tint.r);
 }else if(kind==10.){
   float pale=smoothstep(.31,.72,tint.g);
   c=mix(c*vec3(.772,.864,1.058)+vec3(.001,.001,.002),c,pale);
 }else if(kind==4.){
   float rose=smoothstep(.32,.99,variant);
   c*=mix(vec3(1.419,1.265,.78),vec3(1.331,.737,1.26),rose);
   c+=vec3(.098,.011,.12)*rose*c.r;
   c.g+=.038*c.r;
 }else if(kind==5.){
   float jade=sat(.38+variant*.512+smoothstep(-.039,.207,local.y)*.37);
   c*=mix(vec3(.71,.991,1.043),vec3(.963,.867,.439),jade);
   c.r+=c.g*jade*.104;
 }else if(kind==6.){
   c*=vec3(1.096,1.046,.958);
   c*=.864+.216*variant;
 }else if(kind==8.){
   c*=vec3(.901,1.214,1.478);
 }else if(kind==9.){
   float red=smoothstep(.086,.491,tint.r-tint.b);
   float ember=(1.-smoothstep(.074,.207,tint.g))*(1.-red);
   // The smaller animal retains more red at the margin of its saddle.
   c*=mix(vec3(1.272,1.136,1.018),vec3(1.41,1.247,.96),red);
   c.g+=red*c.r*(.023+.049*variant);
   c+=ember*vec3(.116,.019,.008)*variant*variant;
   c+=.081*tint*vec3(.633,.461,.452);
   c+=vec3(.006,.007,.012)*(.75+.25*variant);
 }else if(kind==7.){
   c*=vec3(1.412,1.216,.72);
   c.g+=.057*c.r;
 }
 return c;
}
vec3 pigmentAt(vec3 tint,float part,float u,float r){
 vec3 dyed=decodeStudy(tint);
 if(part==8.){
   if(kind==4.)return mix(vec3(1.14,.349,.054),vec3(.726,.316,.213),r);
   if(kind==5.)return mix(vec3(.309,.559,.457),vec3(.239,.475,.536),r);
   if(kind==6.)return mix(vec3(.434,.516,.574),vec3(.187,.207,.22),r);
   if(kind==9.)return mix(vec3(1.32,.214,.032),vec3(1.098,.359,.072),r);
   if(kind==8.)return mix(vec3(.069,.116,.134),vec3(.036,.071,.098),r);
   if(kind==0.)return mix(vec3(.45,.55,.528),vec3(.173,.201,.177),r);
   if(kind==3.){
     vec2 base=vec2(1654.+18.*(u-.5),408.-78.*(u-.5));
     vec2 outline=vec2(1349.+312.*pow(abs(u-.539)*1.78,2.),486.-158.*sin(3.41*(u-.488)));
     vec3 sampleWeb=texture2D(study,mix(base,outline,.963*r)/vec2(textureSize(study,0))).rgb;
     return sampleWeb*sampleWeb*vec3(1.07,1.,.912);
   }
   if(kind==10.)return mix(vec3(.029,.019,.029),vec3(.012,.018,.028),r);
   if(kind==7.)return mix(vec3(1.41,.638,.003),vec3(.918,.641,.086),r);
   if(kind==1.)return mix(vec3(.98,.55,.086),vec3(.466,.453,.359),smoothstep(.051,.46,r));
   return vec3(.019,.054,.194);
 }
 if(part==5.||part==6.||part==7.||part==9.){
   if(kind==4.){
     float edge=max(smoothstep(.823,.993,r),smoothstep(.329,.496,abs(u-.5)));
     float margin=part==5.?edge:.64*smoothstep(.541,.931,r);
     vec3 carotene=vec3(1.31,.439-.16*variant,.014+.031*variant);
     float membrane=1.-smoothstep(.053,.288,tint.r-tint.b);
     vec3 warm=mix(dyed*vec3(1.164,1.109,.757),carotene,(.213+.524*margin)*membrane+.163);
     if(part==5.)warm=mix(carotene,warm,smoothstep(.016,.63,r)*.883);
     return warm;
   }
   if(kind==5.){
     vec3 foil=vec3(.128,.382,.39);
     float ink=1.-smoothstep(.013,.29,tint.b-tint.r);
     return mix(dyed*vec3(.791,.959,1.041),foil,.228+.491*ink);
   }
   if(kind==6.){
     float edge=smoothstep(.16,.83,lum(tint));
     return mix(vec3(.008,.007,.009)+dyed*.529,dyed*1.47,edge);
   }
   if(kind==9.){
     if(part==7.||part==9.)return dyed*.39+vec3(.017,.012,.019);
     vec3 ochre=vec3(1.195,.211+.146*variant,.021);
     return mix(ochre,dyed,.734*smoothstep(.054,.371,tint.r-tint.b));
   }
   if(kind==8.&&part==9.)return vec3(.037,.058,.084);
   if(kind==0.)return vec3(.161,.21,.233)+dyed*.38;
   if(kind==2.&&part==9.)return vec3(.01,.034,.18);
   if(kind==3.){
     float stripe=hash(vec2(floor(u*15.),part+kind));
     return vec3(.043,.032,.026)+dyed*vec3(.947,.953,.983)+stripe*.028;
   }
   if(kind==1.){
     if(part==5.)return vec3(.12,.171,.172)+dyed*.611;
     if(part==9.)return mix(vec3(1.348,.586,.011),vec3(1.195,.831,.243),band(u,.266,.056,.108));
   }
   if(kind==7.){
     if(part==9.)return vec3(1.189,.742,.013);
     dyed=mix(vec3(1.163,.636,.009),dyed,smoothstep(.107,.381,tint.r-tint.b));
   }
 }
 return dyed;
}
float relief(vec3 pixel){
 return dot(pixel,vec3(.278,.434,.288));
}
void enamel(inout vec3 c,inout vec3 n,inout vec3 sheen,vec3 V,vec3 H,vec2 p,vec3 tint,vec3 grain,vec3 wash){
 vec2 stepSize=1./vec2(textureSize(study,0));
 vec2 spacing=fwidth(stPlate)/stepSize;
 float resolvable=1.-smoothstep(1.6,8.9,length(spacing));
 vec2 dx=vec2(stepSize.x,0.),dy=vec2(0.,stepSize.y);
 vec3 a=texture2D(study,stPlate+dx).rgb;
 vec3 b=texture2D(study,stPlate-dx).rgb;
 vec3 e=texture2D(study,stPlate-dy).rgb;
 vec3 d=texture2D(study,stPlate+dy).rgb;
 vec2 dH=clamp(vec2(relief(a-b),relief(e-d)),vec2(-.18),vec2(.18));
 float bump=kind==0.?.297:kind==1.?.42:kind==7.?.756:.694;
 float ridge=relief(tint-.25*(a+b+e+d));
 if(kind==3.||kind==10.){
   // Under the moving shoulder there are scales instead of stationary rays.
   vec2 area=kind==3.?(p-vec2(.154,-.046))/vec2(.09,.077):(p-vec2(.127,-.019))/vec2(.073,.061);
   float outside=smoothstep(.834,1.18,length(area));
   dH*=outside;ridge*=outside;
 }
 vec3 slant=dH.x*bodyX+dH.y*bodyY;
 float dull=1.-smoothstep(socket.x-.12,socket.x-.014,p.x);
 float pores=kind==2.?.087:.061;
 vec3 tilt=(grain.y*bodyX+grain.x*bodyY)*pores;
 float face=abs(dot(n,normalize(cross(bodyX,bodyY))));
 vec3 baseN=n;
 if(kind==1.||kind==2.||kind==7.||kind==10.){
   vec3 sideN=normalize(cross(bodyX,bodyY));
   if(dot(sideN,V)<0.)sideN*=-1.;
   float web=(1.-smoothstep(.002,.034,abs(local.z)))*smoothstep(-.336,-.253,p.x);
   web*=1.-smoothstep(.093,kind==1.?.26:.31,p.x);
   web*=smoothstep(.036,.124,abs(p.y));
   n=normalize(mix(n,sideN,web*.909));
 }
 n=normalize(n+tilt-bump*slant*resolvable*face);
 c*=max(.61,1.+ridge*resolvable*1.34);
 float f=sat(dot(n,V)),rim=sq(1.-f);
 vec3 R=reflect(-V,n);
 float rough=sat(.51+.86*grain.r+.91*dH.y+.43*wash.g);
 float halfway=sat(dot(n,H));
 float lamps=pow(halfway,21.);
 float polished=pow(halfway,114.-47.*rough);
 float blue=smoothstep(-.142,.83,R.y);
 float intensity=kind==10.?.039:kind==3.?.077:kind==5.?.236:kind==6.?.162:kind==0.?.417:kind==1.?.121:kind==2.?.098:.099;
 vec3 sky=mix(vec3(.078,.092,.052),vec3(.151,.391,.531),blue);
 vec3 bounced=textureCube(garden,normalize(P+R*3.1),3.56).rgb;
 sky+=min(vec3(.58),bounced)*.33;
 // The surface layers lie at slightly different angles across each
 // scale, giving an irregular roll-off on a sustained turn.
 float filmAng=dot(baseN,V)*17.4+7.41*p.y+.36*wash.x+1.64*dH.y+2.13*dH.x;
 vec3 layers=vec3(.69)+.31*cos(filmAng+vec3(.78,2.6,4.92));
 float chrome=kind==5.?.876:kind==6.?.61:kind==0.?.984:kind==1.?.581:.28;
 vec3 pearl=vec3(.944,1.,1.09)*mix(vec3(1.),layers,chrome*.67);
 vec3 outLight=(sky*(.099+rim*.31)+skylightTint()*(.54*lamps+1.83*polished));
 sheen=pearl*intensity*outLight*(.739+.91*rough);
 sheen+=sky*sq(rim)*.18;
 float ambient=sat(dot(n,bodyY)*.936+.53);
 c*=mix(.75,1.062,ambient);
 if(kind==9.){
   // Sample the lit and shadowed lips of the individual scales in
   // the study. A broad red saddle becomes warm umber at grazing light.
   float bark=(1.-smoothstep(.129,.329,tint.g))*(1.-smoothstep(.201,.366,p.x));
   float lip=smoothstep(.044,.427,tint.r-.46*tint.g);
   float ridgeR=clamp(dH.x*4.17+dH.y*3.9,-.71,.71);
   vec3 flick=mix(vec3(.039,.058,.079),vec3(.207,.086,.047),layers.r);
   float grainLight=sat(.081+.742*lip+ridgeR);
   c+=bark*vec3(.189,.062,.023)*lip*(.61+.694*variant);
   n=normalize(n-(dH.x*bodyX+dH.y*bodyY)*bark*resolvable*.532);
   sheen*=.463+.183*resolvable;
   sheen+=bark*(.072+.71*polished+.189*lamps+.277*rim)*grainLight*flick;
   sheen+=vec3(.041,.036,.031)*ridge*resolvable;
 }
 // The silverside has two quite different reflectors. A narrow ordered
 // band gives a directional return above a softer white peritoneum.
 if(kind==0.){
   float upper=smoothstep(.001,.057,p.y);
   float belly=1.-smoothstep(-.048,-.009,p.y);
   float reflectance=sat((tint.b-.34)*2.4);
   float window=peak((p.y-.014+.007*smoothstep(.166,.307,-p.x))/.0137)*dull;
   float sheet=reflectance*(.253+.728*window+.21*belly);
   vec3 slate=mix(vec3(.309,.359,.385),vec3(.944,1.126,1.164),blue);
   vec3 silver=slate*(.63+1.22*lamps)+bounced*.339;
   float flicker=.68+.32*cos((dH.x+dH.y)*3.+filmAng*.65);
   c*=mix(1.-.227*upper,.584+.298*blue,sheet);
   c*=mix(vec3(1.),vec3(.276,.471,.536),upper*dull*.968);
   sheen+=pearl*silver*flicker*sheet*1.04;
   sheen+=vec3(.18,.326,.451)*window*sq(rim);
 }
 if(kind==5.){
   float face=1.-smoothstep(.146,.381,p.x);
   vec3 nacre=vec3(.571,.873,.713)*pearl;
   sheen+=.163*nacre*sq(1.-abs(n.y))*face;
   c*=mix(vec3(1.),layers*1.116,.321*face);
 }
 if(kind==1.){
   float pearlTint=smoothstep(.24,.78,tint.b);
   sheen*=.49+.612*pearlTint;
   c*=mix(vec3(1.),pearl*(.98+.13*blue),pearlTint*.674);
 }
 // Tiny dome shadows around the gill and eye are fixed on the animal,
 // independent of the number of pixels between it and the observer.
 vec2 dr=(p-socket.xy)/socket.z;
 float orbit=length(dr+vec2(-.06,.086));
 c*=1.-.306*(1.-smoothstep(.93,1.74,orbit));
 float skin=texture2D(stone,(p+.49*abs(local.z))*3.94).a;
 c*=1.+(.14*(skin-.5)+.157*grain.b)*resolvable*(1.-dull);
}
`;

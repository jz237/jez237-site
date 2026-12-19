// Skin, chromatophores, suckers and the lens of the day octopus.
import * as T from 'three';
import {v,key,unit,put,meshData,TAU,mix,PI,rng} from './base.js';
import {common,lens,marine} from './light.js';
import {reflections} from './eyes.js';
import {minerals} from './strata.js';

// Isotropic, periodically tiled pigment volume. An arm can turn through
// 180 degrees without pulling the white flecks out into UV streaks.
function pigment(){
 const R=rng(9315),size=56,data=new Uint8Array(4*size**3);
 for(let i=0;i<data.length;i++)data[i]=Math.floor(R()*256);
 const t=new T.Data3DTexture(data,size,size,size);
 t.format=T.RGBAFormat;t.type=T.UnsignedByteType;
 t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;
 t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter;
 t.generateMipmaps=true;t.needsUpdate=true;return t;
}
const bodyVertex=common+lens+`
 attribute vec4 traits;
 uniform float display,vent,shiver;
 varying vec3 P,N,Q,printNormal;
 varying vec4 info;
 #ifdef FLEX
  attribute vec3 anchor;
 #endif
 void main(){
   info=traits;
   vec3 p=position,n=normal;
   Q=position;printNormal=normal;
   if(traits.x<.5){
     // The mantle fills and squeezes water out at the siphon. Texture space
     // stays on the skin. Raised papillae flatten slowly after the colour turns.
     float k=1.-smoothstep(-.195,-.044,p.z);
     p.x*=1.+.054*k*vent;
     p.y+=k*((p.y-.103)*.058+.011)*vent;
     p.z+=k*.0108*vent;
     float raised=.5+.5*sin(24.*p.x+31.*p.z+time*1.23+vent);
     p-=n*traits.y*(display*.0029+.00066*raised*(.45+.55*display));
     float brow=smoothstep(.162,.199,p.y)*smoothstep(-.013,.014,p.z);
     p.y-=brow*display*.017;
     p.z+=brow*shiver*.005;
   }
   #ifdef FLEX
    Q=anchor;
    vec2 axis=anchor.xz-floor(traits.w)*vec2(.078,.0367);
    printNormal=traits.x<2.5?normalize(vec3(axis.x,.0001,axis.y)):vec3(.0,1.,.0);
   #endif
   #ifdef USE_INSTANCING
    // Each sucker has its own attachment, normal and muscular collar.
    P=(modelMatrix*instanceMatrix*vec4(p,1.)).xyz;
    N=normalize(mat3(modelMatrix*instanceMatrix)*n);
    Q=P;
   #else
    P=(modelMatrix*vec4(p,1.)).xyz;
    N=normalize(transpose(mat3(viewMatrix))*normalMatrix*n);
   #endif
   gl_Position=projectWet(P);
 }`;
const bodyFragment=common+`
 #define SWIMMER
`+marine+minerals+`
 varying vec3 P,N,Q,printNormal;
 varying vec4 info;
 uniform float display,signal,arousal,shiver;
 uniform sampler2D dapples;
 uniform highp sampler3D pigment;
 // Mirror the swatch out past its edge. Use the resting surface for
 // both the sample and its weight so colours stay attached during a turn.
 vec3 chromatophores(vec3 q,vec3 slope,vec3 drift){
    mat3 axes=mat3(.18,.96,-.214,-.821,.269,.503,.541,.087,.836);
    vec3 s=axes*normalize(slope);
    vec3 a=s*s;a*=a*a;
    a/=max(.00001,a.x+a.y+a.z);
    vec3 p=(axes*q)*4.973+.051*drift;
    return a.x*texture2D(dapples,p.yz+.326,-.28).rgb+
           a.y*texture2D(dapples,p.xz-.174,-.28).rgb+
           a.z*texture2D(dapples,p.xy+.653,-.28).rgb;
 }
 vec4 cells(vec3 p){return texture(pigment,p);}
 void main(){
    vec3 V=normalize(cameraPosition-P),n=normalize(N);
    if(dot(n,V)<0.)n=-n;
    float part=floor(info.x+.5);
    float ao=.89;
    float r=info.y,s=info.z;
    vec3 skin,spec=vec3(0.);
    float warm=display;
    float veil=1.-smoothstep(.07,.93,display);
    vec3 w=n*n;w*=w;w/=max(.0001,dot(w,vec3(1.)));
    vec3 h=normalize(V+sun);
    // Tissue is painted in its resting coordinates. This keeps the little
    // white patches from sliding down an arm as it reaches toward the lens.
    vec4 m=cells(Q*.207+.773);
    vec4 detail=cells(Q*.968+.019*m.bgr);
    vec4 spots=.62*cells(Q*.43+.007*detail.rgb)+.38*detail;
    vec4 grains=.71*cells(Q*3.165+.011*detail.brg)+.29*cells(Q*7.19);
    float scatter=.46*spots.r+.27*m.g+.27*spots.b;
    float pores=.59*grains.r+.41*grains.g;
    float edge=pow(1.-sat(dot(n,V)),2.1);
    vec4 flecks=cells(Q*11.33+vec3(.133));
    float dotting=smoothstep(.655,.87,grains.a*.32+pores*.29+flecks.g*.39);
    if(part==4.){
      // Concave acetabulum, radial striae, cream rim and darker stalk.
      float groove=.55+.24*sin(info.w*99.)+.21*sin(info.w*137.+2.*s);
      skin=mix(vec3(.347,.073,.042),vec3(.917,.608,.427),smoothstep(.23,.74,s));
      skin=mix(skin,vec3(1.02,.862,.623),.57*smoothstep(.74,.926,s));
      skin*=.76+.29*groove+.23*(grains.b-.5);
      skin*=.54+.46*smoothstep(.06,.51,r);
      skin+=vec3(.16,.191,.21)*peak((r-.73)/.058);
      ao=.64+.36*s;
      spec+=vec3(.29,.318,.302)*s*pow(sat(dot(n,h)),27.);
      veil*=.59;
    }else{
      vec3 dots=chromatophores(Q,printNormal,spots.rgb-.5);
      float warmth=dots.r-.31*dots.g;
      float fleck=smoothstep(.523,.751,dots.g+.147*(grains.a-.5));
      float papilla=smoothstep(.24,.577,dots.g-.27*dots.b);
      float stipple=dots.r*.71+dots.g*.29;
      vec3 printInk=dots*dots*vec3(1.052,1.156,1.212);
      printInk+=vec3(.006,.005,.003);
      printInk=mix(printInk,vec3(lum(printInk))*vec3(.94,.95,.728),.146+.19*fleck);
      float arm=step(1.5,part)*(1.-step(3.5,part));
      float travel=(signal-.5)*1.36+.5;
      float ripple=peak((r-travel)*11.4)*arm*smoothstep(.0,.181,r);
      float front=.47+.373*sin(.513*time+6.74*Q.z)+.148*cos(time*.874-14.7*Q.y);
      float flush=peak((front-(.471*m.r+.529*spots.b))*8.23);
      float spread=smoothstep(.13,.91,.071+display*1.05+.38*(m.g-.47)+.219*(scatter-.55)+.13*ripple);
      warm=max(.053,spread);
      veil=1.-spread;
      float pale=smoothstep(.568,.688,scatter+.077*(pores-.4));
      float blot=smoothstep(.381,.636,.79*m.r+.21*spots.g);
      float white=smoothstep(.658,.749,.32*m.r+.33*spots.g+.18*detail.b+.17*grains.g);
      white=max(white,.84*smoothstep(.747,.841,detail.g*.79+.21*m.r));
      float ring=peak((scatter-.558)/.019);
      vec3 madder=mix(vec3(.075,.009,.007),vec3(.512,.067,.033),blot);
      madder=mix(madder,vec3(.75,.201,.067),ripple*.6+.14*arousal);
      skin=mix(madder,vec3(.69,.254,.109),pale*.62);
      skin*=.65+.56*detail.r+.16*grains.a;
      skin=mix(skin,vec3(.77,.444,.251),smoothstep(.67,.851,grains.r)*.65);
      skin=mix(skin,vec3(1.09,.842,.536),white*.93);
      skin+=vec3(.061,.037,.012)*ring;
      skin*=.68+.43*spots.b+.29*grains.b;
      skin*=.95+.136*grains.a;
      skin=mix(skin,vec3(.97,.836,.576),dotting*.84);
      skin*=.67+.24*smoothstep(.11,.58,pores)+.24*flecks.a;
      skin+=vec3(.25,.149,.094)*smoothstep(.704,.917,grains.g*.37+flecks.r*.63);
      skin*=1.-.42*smoothstep(.648,.934,flecks.b*.74+grains.g*.26);
      // The high-contrast white patches change size ahead of the body
      // colour. Leave a warm centre in each expanded pigment cell.
      float expansion=sat(spread+.35*(scatter-.5)+.31*(warmth-.39)+.12*ripple);
      float rim=smoothstep(.483,.929,.74*detail.g+.321*papilla+.4*fleck-.137*expansion);
      vec3 cream=vec3(.896,.697,.439)*(.653+.587*dots.g);
      vec3 printColour=printInk*mix(vec3(.691,.771,.618),vec3(1.39,1.097,.931),expansion);
      printColour*=.683+.362*spots.r+.319*detail.b+.124*blot;
      printColour=mix(printColour,cream,clamp(.361*rim+.446*white+.378*fleck,.0,.891));
      skin=mix(skin*(.141+1.672*stipple),printColour,.712);
      skin+=vec3(.113,.052,.027)*smoothstep(.49,.64,warmth)*ripple;
      skin*=1.-.164*flush*(.22+.78*arousal);
      skin+=vec3(.082,.051,.022)*flush*papilla;
      if(part<.5){
        ao=info.z;
        // A dusting of white, darker folds by the siphon and a false eye
        // just behind the real eye on either side of the head.
        float bar=length((Q.yz-vec2(.085,-.017))*vec2(1.,.91));
        float ring=smoothstep(.074,.093,abs(Q.x));
        skin=mix(skin,vec3(.027,.019,.021),.89*ring*(1.-smoothstep(.015,.02,bar)));
        skin+=vec3(.042,.239,.488)*ring*peak((bar-.018)/.00164);
        float fold=peak((Q.z+.064+Q.y*.096)/.019);
        skin*=1.-.36*fold;
        skin+=vec3(.217,.127,.081)*r*(.33+.64*m.g);
      }else if(part==1.){
        // Radiating folds of the hood.
        float furrow=sin(r*22.+s*8.34+4.38*spots.r)+.38*cos(r*37.-7.*s);
        skin*=.91+.167*furrow+.147*(fleck-.37);
        skin*=.414+.57*smoothstep(.043,.23,s);
        float trim=peak((s-.196+.047*(detail.g-.5))/.054);
        skin=mix(skin,vec3(.683,.417,.157)*(.49+.751*stipple),.433*trim);
        skin+=vec3(.131,.149,.143)*peak((s-.118)/.039)*(.451+.429*grains.r);
        skin*=.723+.281*smoothstep(.011,.347,s);
        ao=.81+.19*s;
      }else if(part==2.){
        float stripe=sin(r*63.2+floor(info.w)*5.27+2.27*m.g+.84*sin(r*22.));
        float band=smoothstep(.1,.85,stripe);
        float ventral=smoothstep(.42,.88,s);
        skin*=.69+.38*band;
        skin*=1.-.83*fract(info.w)*(.47+.79*sat(1.-n.y));
        skin+=vec3(.23,.214,.161)*smoothstep(.66,.93,pores+.23*spots.r)*(.45+.67*band);
        skin+=vec3(.131,.066,.041)*smoothstep(.412,.593,s)*band;
        skin=mix(skin,vec3(.846,.389,.229),ventral*.82);
        skin+=vec3(.042,.138,.195)*peak((s-.48-.097*m.g)/.046)*(.53+.37*stripe);
        ao=.73+.23*smoothstep(.04,.25,r);
      }else if(part==3.){
        skin*=.78+.19*s+.12*sin(r*4.39+s*21.+spots.b);
        ao=.72+.16*s;
      }else{
        skin=mix(vec3(.076,.016,.005),vec3(.724,.286,.132),s)*(.94+.16*spots.r);
        ao=.61+.37*s;
      }
      float height=.00161*spots.r+.00147*detail.g+.00079*grains.g+.00049*grains.b+.00091*pale+.00021*dotting;
      height+=.00113*papilla+.00037*fleck+.00052*stipple;
      n=relief(P,n,height*mix(1.,.58,warm));
      float reflected=pow(sat(dot(n,h)),37.);
      spec+=vec3(.267,.251,.206)*reflected*(.47+.58*pores+.17*fleck);
      spec+=vec3(.082,.118,.157)*edge*(.27+.45*pores+.31*stipple);
    }
    // Sample the exact limestone recipe when watching from the crack.
    // The most exposed cups and ridges retain a trace of the animal's pigment.
    if(veil>.001){
      vec3 a=normalize(N);
      vec4 base=rockTex(P*vec3(.43,.61,.43),w);
      vec4 layer=rockTex(P*vec3(1.58,2.49,1.55)+.28,w);
      vec4 fleck=rockTex(P*4.77+.17,w);
      vec3 stoneTint=limestone(P,a,w,ao,base,layer,fleck);
      skin=mix(skin,stoneTint,veil*.916);
      n=normalize(mix(n,a,veil*.67));
    }
    float open=smoothstep(-.22,.34,P.x*.71+P.z*.704+.486);
    ao*=.51+.43*open;
    vec3 lit=skin*illumination(P,n,ao,.084);
    float side=sat(dot(n,normalize(vec3(.31,.53,.73))));
    // Warm first bounce from the sand at the mouth of the cave.
    lit+=skin*vec3(.216,.159,.137)*(.09+.88*side)*(.31+.63*ao)*(.053+.947*day)*warm;
    lit+=spec*(.058+.85*day)*(.085+.66*warm);
    lit*=mix(.42+.34*open,.43+.61*open,warm);
    lit*=.56+.63*smoothstep(-.72,.514,N.y+.38*side);
    lit*=mix(vec3(.67,.79,.91),vec3(1.),warm);
    gl_FragColor=oceanColor(lit,P);
 }`;

export function hideMaterials(w,controls){
 const uniforms={...w.U,...controls,dapples:unit(w.U.coats?.value.cyanea),pigment:unit(pigment()),carbonate:w.reef.rock.material.uniforms.carbonate};
 const options={uniforms,vertexShader:bodyVertex,fragmentShader:bodyFragment,side:T.DoubleSide};
 return {skin:new T.ShaderMaterial(options),flex:new T.ShaderMaterial({...options,defines:{FLEX:1}})};
}

const eyeV=common+lens+`
 varying vec3 N,P,local,viewEye;
 void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;
   local=position;
   viewEye=(cameraPosition-P)*mat3(modelMatrix);
   N=normalize(transpose(mat3(viewMatrix))*normalMatrix*normal);
   gl_Position=projectWet(P);
 }`;
const eyeF=common+marine+reflections+`
 varying vec3 N,P,local,viewEye;
 uniform vec2 gaze;
 uniform float display,arousal,side;
 uniform sampler2D speckle;
 void main(){
    vec3 n=normalize(N),V=normalize(cameraPosition-P);
    vec3 eye=normalize(viewEye);
    vec2 parallax=eye.xy*(.163*sat(local.z)-.051)/(.41+.765*max(.0,eye.z));
    vec2 p=local.xy-parallax-.811*gaze;
    // The pupil lies behind a clear dome. Along its horizontal edge the
    // stroma bends with the aperture, broadening in the dark.
    float footprint=clamp(length(fwidth(p)),.0003,.57);
    float dilation=mix(.143,.419,1.-smoothstep(.03,.89,day))+.013*arousal;
    vec3 grains=texture2D(speckle,p*.213+vec2(.161,.239)*side,-.33).rgb;
    vec2 aperture=p;
    aperture.y+=.032*p.x*p.x+.009*sin(p.x*7.+side*.71)+.0037*(grains.g-.38);
    vec2 b=abs(aperture/vec2(.721,dilation));
    float slit=pow(pow(b.x,3.68)+pow(b.y,2.23),.434);
    float theta=atan(aperture.y,aperture.x);
    float r=length(p);
    float turn=theta/(2.*PI);
    float edge=clamp(footprint*1.97,.013,.13);
    float pupil=1.-smoothstep(1.-edge,1.+edge,slit);
    vec2 spiral=vec2(4.*turn+.018*grains.r,.17*r+.013*side);
    vec3 threads=texture2D(stone,spiral,-.23).grb;
    vec3 noise=texture2D(stone,p*.717+side*.271).rgb;
    float reach=1.-smoothstep(.013,.069,footprint);
    float wav=sin(theta*6.+r*12.)+.76*sin(theta*4.+r*2.);
    float stripe=cos(theta*81.+8.13*threads.r+1.17*wav-4.*r)+.52*cos(theta*226.+6.*noise.b+5.*r);
    float iris=sat(.22+1.32*(threads.x-.41)+.64*(noise.g-.48)+.106*stripe*reach+.28*grains.g);
    float corona=peak((slit-1.224)/.413);
    vec3 gold=mix(vec3(.133,.072,.026),vec3(1.173,.783,.299),iris);
    vec3 patina=mix(vec3(.047,.048,.028),vec3(.777,.774,.494),noise.r+.213*stripe*reach);
    vec3 c=mix(gold,patina,.42*smoothstep(-.18,.55,noise.g-.42-p.y));
    c*=.67+.613*grains.r+.217*(threads.b-.37);
    c+=vec3(.369,.251,.137)*corona*(.257+.67*threads.b);
    c*=.404+.49*sat(.47-.77*local.y);
    c*=.848+.24*grains.r;
    c+=vec3(.26,.217,.103)*smoothstep(.54,.661,grains.g)*reach;
    float low=1.-smoothstep(.1,.33,p.y);
    c*=.29+.719*(1.-smoothstep(.52,.91,r+.228*abs(p.y)));
    c*=.61+.39*(1.-smoothstep(.05,.461,local.y));
    vec3 ink=vec3(.0019,.0031,.0036)+vec3(.008,.014,.012)*peak((slit-.72)/.22)*low;
    c=mix(c,ink,pupil);
    c+=vec3(.149,.107,.047)*peak((slit-1.024)/.039)*(1.21-.59*abs(b.x))*threads.x;
    float exposure=.076+.679*display;
    vec3 lit=c*exposure*mix(vec3(.036,.070,.121),vec3(1.,.952,.873),day);
    // The two highlights come from the room and the reflected reef.
    vec3 ref=tearFilm(P,V,n,footprint);
    vec3 rfl=reflect(-V,n);
    float sky=peak((rfl.y-.729)/.046)*peak((rfl.x-.09)/.309);
    float glint=pow(sat(dot(rfl,normalize(vec3(.236,.69,.717)))),631.);
    float streak=peak((rfl.y-.501-.126*(rfl.x-.1))/.059)*peak((rfl.x-.413)/.147);
    float caress=peak(length((local.xy-vec2(-.201*side,.147))*vec2(18.,25.)));
    float haze=peak(length((local.xy-vec2(-.189*side,.141))*vec2(6.,11.)));
    vec3 gloss=1.117*ref+vec3(.76,.914,1.)*(.171*sky+.88*glint+.147*streak+.389*caress+.026*haze);
    float hood=smoothstep(.18,.97,length(local.xy*vec2(.9,1.612)));
    lit+=gloss*(.19+.83*display)*(.131+.869*day)*(1.-.72*hood);
    lit+=vec3(.033,.079,.111)*peak((local.y+.138-.181*local.x*local.x)/.095)*(.31+.627*noise.g)*exposure*day;
    lit*=1.-.66*hood;
    gl_FragColor=oceanColor(lit,P);
 }`;

// A ring with a non-circular aperture folds around a separately tracked eye.
function hood(){
 const pos=[],index=[],attrs=[];
 const rows=[[.0231,.0144,.0193],[.0248,.0157,.0219],[.0274,.0181,.0224],[.0298,.0203,.0199],
    [.0307,.0216,.0183],[.0327,.0246,.0187],[.0354,.0278,.0181],[.0376,.0294,.0157],[.0398,.0328,.0101],
    [.0415,.0352,.0018],[.042,.0363,-.009],[.041,.035,-.023]];
 const N=132,H=37,smoothLid=t=>.294+.686*Math.sin(t*PI);
 const curve=rows.map((r,i)=>[i/(rows.length-1),...r]);
 for(let j=0;j<=H;j++){
   const t=j/H,[rx,ry,z]=key(t,curve,.92);
   for(let i=0;i<=N;i++){
     const a=(i/N-.5)*TAU,c=Math.cos(a),s=Math.sin(a);
     const bulgeMask=smoothLid(t);
     const bump=bulgeMask*(.00061*Math.sin(17*a+.83*Math.sin(3*a)+6.1*t)+.00039*Math.cos(9*a-5.17*t)
                +.00036*Math.sin(23*a+.71*Math.cos(11*a)+2.18*t)+.00019*Math.sin(38*a-4.7*t));
     const bulge=.0046*Math.pow(Math.max(0,s),2)*Math.sin(t*PI);
     pos.push((rx+.47*bump)*c,(ry+bump)*s+.00026*c-.00169*c*c,z+bump+bulge-.0081*t*c*c-.0038*t*t);
     attrs.push(1,a,t,s);
     if(i&&j){let k=(N+1)*j+i;index.push(k-N-2,k-1,k,k-N-2,k,k-N-1)}
   }
 }
 const g=meshData(pos,index,null,null,{traits:[attrs,4]});
 // The angular attribute unwraps at the canthus. Weld the normals only.
 const n=g.attributes.normal;
 for(let j=0;j<=H;j++){
   const i=j*(N+1);
   const a=v().fromBufferAttribute(n,i).add(v().fromBufferAttribute(n,i+N)).normalize();
   for(const k of [i,i+N])n.setXYZ(k,a.x,a.y,a.z);
 }
 return g;
}
export function newEye(w,controls,root,material,side){
 const mount=new T.Group(),gaze=new T.Vector2(0,0);
 mount.position.set(side*.083,.123,.052);
 mount.rotation.set(-.039,side*.758,0,'YXZ');root.add(mount);
 const uniforms={...w.U,...controls,speckle:unit(w.U.coats?.value.cyanea),side:unit(side),gaze:unit(gaze)};
 const ball=put(mount,new T.SphereGeometry(1,78,58),new T.ShaderMaterial({
   uniforms,vertexShader:eyeV,fragmentShader:eyeF}),'Octopus · horizontal pupil');
 ball.scale.set(.0271,.0236,.0237);ball.position.z=.00236;
 const rim=put(mount,hood(),material,'Octopus · orbital hood');
 const look=v(),inverse=new T.Quaternion();
 function track(observer,time,attention){
   look.copy(observer).sub(mount.position).normalize().applyQuaternion(inverse.copy(mount.quaternion).invert());
   let s=time*.719+side*1.56;
   // An individual pause, then a small saccade. The pupil stays level.
   let glance=.059*Math.tanh(5.9*(Math.sin(s)+.35*Math.cos(1.63*s)));
   let k=.088+.19*attention;
   gaze.set(look.x*k+glance,look.y*k*.68+.024*Math.sin(1.23*s));
   rim.scale.y=.876-.125*(1-attention)+.027*Math.cos(s);
 }
 return {mount,gaze,ball,rim,track};
}

// A short ventral siphon with an open throat and folded lip.
export function funnel(root,mat){
 const path=[[0,.0174,.6],[.024,.015,.81],[.042,.0132,.9],[.058,.0151,.98],[.067,.0142,1.],[.07,.013,1.],[.0704,.0098,.77],[.066,.0089,.29],[.055,.0065,.06],[.048,.001,.0]];
 const p=[],meta=[],idx=[],N=32;
 for(let j=0;j<path.length;j++){
   const [z,r,s]=path[j];
   for(let i=0;i<=N;i++){
     const a=i/N*TAU,k=r*(1.+.043*Math.sin(11*a+.55*j));
     p.push(Math.cos(a)*k-z*z*1.72,Math.sin(a)*k*.853+.73*z*z,z);
     meta.push(5,z,s,a);
     if(i&&j){let q=j*(N+1)+i;idx.push(q-N-2,q-N-1,q,q-N-2,q,q-1)}
   }
 }
 const tip=put(root,meshData(p,idx,null,null,{traits:[meta,4]}),mat,'Octopus · funnel');
 tip.position.set(-.084,.064,-.057);tip.rotation.set(.592,-.768,.09,'YXZ');
 return tip;
}

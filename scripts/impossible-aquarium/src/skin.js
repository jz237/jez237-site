// Skin, chromatophores, suckers and the lens of the day octopus.
import * as T from 'three';
import {v,unit,put,meshData,TAU,mix,PI,rng} from './base.js';
import {common,lens,marine} from './light.js';
import {minerals} from './geology.js';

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
 varying vec3 P,N,Q;
 varying vec4 info;
 #ifdef FLEX
  attribute vec3 anchor;
 #endif
 void main(){
   info=traits;
   vec3 p=position,n=normal;
   Q=position;
   if(traits.x<.5){
     // The mantle fills and squeezes water out at the siphon. Texture space
     // stays on the skin. Raised papillae flatten slowly after the colour turns.
     float k=1.-smoothstep(-.195,-.044,p.z);
     p.x*=1.+.054*k*vent;
     p.y+=k*((p.y-.103)*.058+.011)*vent;
     p.z+=k*.0108*vent;
     p-=n*traits.y*display*.0029;
     float brow=smoothstep(.162,.199,p.y)*smoothstep(-.013,.014,p.z);
     p.y-=brow*display*.017;
     p.z+=brow*shiver*.005;
   }
   #ifdef FLEX
    Q=anchor;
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
 varying vec3 P,N,Q;
 varying vec4 info;
 uniform float display,signal,arousal,shiver;
 uniform highp sampler3D pigment;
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
      float lateral=1.-smoothstep(.029,.156,abs(Q.x));
      float arm=step(1.5,part)*(1.-step(3.5,part));
      float ripple=peak((r-.22-.84*signal)*8.3)*arm;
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
        skin*=.91+.137*furrow;
        skin*=.49+.53*smoothstep(.021,.28,s);
        skin=mix(skin,vec3(.89,.563,.212),.57*peak((s-.16)/.068));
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
      float height=.0026*spots.r+.0021*detail.g+.00116*grains.g+.00071*grains.b+.0012*pale+.00024*dotting;
      n=relief(P,n,height*mix(1.,.58,warm));
      float reflected=pow(sat(dot(n,h)),37.);
      spec+=vec3(.41,.356,.299)*reflected*(.55+.58*pores);
      spec+=vec3(.096,.153,.201)*edge*(.39+.55*pores);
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
 const uniforms={...w.U,...controls,pigment:unit(pigment()),carbonate:w.reef.rock.material.uniforms.carbonate};
 const options={uniforms,vertexShader:bodyVertex,fragmentShader:bodyFragment,side:T.DoubleSide};
 return {skin:new T.ShaderMaterial(options),flex:new T.ShaderMaterial({...options,defines:{FLEX:1}})};
}

const eyeV=common+lens+`
 varying vec3 N,P,local;
 void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;
   local=position;
   N=normalize(transpose(mat3(viewMatrix))*normalMatrix*normal);
   gl_Position=projectWet(P);
 }`;
const eyeF=common+marine+`
 varying vec3 N,P,local;
 uniform vec2 gaze;
 uniform float display,arousal,side,lid;
 void main(){
    vec3 n=normalize(N),V=normalize(cameraPosition-P);
    vec2 p=local.xy-gaze;
    float r=length(p);
    float theta=atan(p.y,p.x);
    // The horizontal pupil opens into a broad ellipse as the room darkens.
    float dilation=mix(.154,.572,1.-smoothstep(.03,.89,day))+.035*arousal;
    vec2 b=abs(p/vec2(.754,dilation));
    float pupil=pow(pow(b.x,3.26)+pow(b.y,2.17),.404);
    vec3 noise=texture2D(stone,p*.43+side*.23).rgb;
    float wav=sin(theta*4.16+r*7.)+.69*sin(theta*6.+r*2.)+2.49*noise.b;
    float filaments=sin(theta*71.0+9.*r+wav)+.44*sin(theta*37.-12.*r+.9*wav);
    float corona=peak((pupil-1.227)/.403);
    vec3 iris=mix(vec3(.091,.024,.008),vec3(.551,.304,.059),noise.r);
    iris=mix(iris,vec3(.461,.493,.237),.61*sat(.52-.73*p.y)*noise.g);
    iris*=.53+.17*filaments+.57*noise.b;
    iris+=vec3(.141,.086,.021)*corona*(.68+.59*noise.g);
    iris*=1.-smoothstep(.641,.976,r)*.86;
    iris*=1.-.58*smoothstep(.12,.87,local.y);
    float inner=pupil+(noise.b-.5)*.065;
    vec3 c=mix(vec3(.0021,.0033,.0041),iris,smoothstep(.97,1.03,inner));
    c+=vec3(.118,.097,.029)*peak((inner-1.057)/.036);
    c+=vec3(.074,.096,.139)*peak((r-.826)/.024)*smoothstep(-.13,.64,-p.y);
    vec3 rfl=reflect(-V,n);
    float fres=pow(1.-sat(dot(n,V)),2.44);
    float catchLight=pow(sat(dot(rfl,normalize(vec3(.173,.78,.595)))),121.);
    float stripe=peak((rfl.y-.628)/.074)*peak((rfl.x-.11)/.36);
    float glow=peak(length((local.xy-vec2(-.198*side,.275))*vec2(18.,22.)));
    vec3 filmic=vec3(.026,.119,.19)*(.47*pow(sat(n.y),3.)+.61*fres);
    filmic+=vec3(1.43,1.92,2.16)*(catchLight*.76+glow*.52+stripe*.25);
    filmic+=vec3(.037,.127,.169)*peak((p.y+.27-.37*p.x*p.x)/.146)*(.31+noise.g);
    c*=.39+.67*(1.-smoothstep(.16,.92,abs(local.y)+.67*abs(local.x)));
    c*=.63+.34*sat(1.-dot(local.xy,local.xy));
    vec3 lit=c*(.104+.65*display)*mix(vec3(.042,.079,.134),vec3(1.,.94,.861),day);
    lit+=filmic*(.27+.59*display)*(.16+.84*day);
    lit+=vec3(.267,.419,.593)*peak(length((local.xy+vec2(-.32*side,-.146))*vec2(11.,26.)))*(.26+.65*display);
    lit*=1.-smoothstep(.81,1.,length(local.xy))*.81;
    gl_FragColor=oceanColor(lit,P);
 }`;

// A ring with a non-circular aperture folds around a separately tracked eye.
function hood(){
 const pos=[],index=[],attrs=[];
 const rows=[[.0231,.0144,.0193],[.0248,.0157,.0219],[.0274,.0181,.0224],[.0298,.0203,.0199],
    [.0307,.0216,.0183],[.0327,.0246,.0187],[.0354,.0278,.0181],[.0376,.0294,.0142],[.0398,.0328,.0081],
    [.0415,.0352,.0018],[.042,.0363,-.009],[.041,.035,-.023]];
 const N=72;
 for(let j=0;j<rows.length;j++){
   const [rx,ry,z]=rows[j],t=j/(rows.length-1);
   for(let i=0;i<=N;i++){
     const a=(i/N-.5)*TAU,c=Math.cos(a),s=Math.sin(a);
     const bump=.00088*Math.sin(17*a+.71*j)+.00067*Math.cos(9*a-j*.36);
     const bulge=.0046*Math.pow(Math.max(0,s),2)*Math.sin(t*PI);
     pos.push((rx+.48*bump)*c,(ry+bump)*s+.00069*c,z+bump+bulge-.0081*t*c*c);
     attrs.push(1,a,t,s);
     if(i&&j){let k=(N+1)*j+i;index.push(k-N-2,k-1,k,k-N-2,k,k-N-1)}
   }
 }
 return meshData(pos,index,null,null,{traits:[attrs,4]});
}
export function newEye(w,controls,root,material,side){
 const mount=new T.Group(),gaze=new T.Vector2(0,0);
 mount.position.set(side*.083,.123,.052);
 mount.rotation.set(-.039,side*.758,0,'YXZ');root.add(mount);
 const uniforms={...w.U,...controls,side:unit(side),gaze:unit(gaze)};
 const ball=put(mount,new T.SphereGeometry(1,48,38),new T.ShaderMaterial({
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

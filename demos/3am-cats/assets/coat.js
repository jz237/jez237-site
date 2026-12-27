import * as T from './three.module.min.js';
import {vec,cos,sin,mesh,clamp,damp} from './shapes.js';
import {model,step} from './shapes.js';
import {glowLevel,sensitivity} from './optics.js';
import {reflectionFields,polishGLSL} from './polish.js';

// Short hairs are stitched into the same draw as their hinge. For the
// undercoat a tiny mipmapped field keeps distant fur from sparkling.
function sequence(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
const rand=sequence(301);
export const nap=new T.DataTexture(Uint8Array.from({length:16384},()=>rand()*256),128,128,T.RedFormat);
nap.wrapS=nap.wrapT=T.RepeatWrapping;nap.magFilter=T.LinearFilter;
nap.generateMipmaps=true;nap.minFilter=T.LinearMipmapLinearFilter;nap.needsUpdate=true;
export const satin=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x0a0c14,shininess:7});
satin.onBeforeCompile=s=>{
  s.uniforms.nap={value:nap};s.uniforms.heat=glowLevel;s.uniforms.exposureLevel=sensitivity;
  const vary='varying vec3 napP,napN,napWorld;\n';
  s.vertexShader='attribute vec3 bristle;\n'+vary+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    napP=bristle; napN=normal; napWorld=(modelMatrix*vec4(position,1.)).xyz;`);
  s.fragmentShader=vary+'uniform sampler2D nap;uniform float heat,exposureLevel;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
    #include <normal_fragment_begin>
    // A loose fibre can show either side; use the coat's outward normal.
    if(dot(normal,vViewPosition)<0.)normal=-normal;
  `).replace('#include <opaque_fragment>',`
    // Comb away from the centreline with a slight backwards sweep.
    vec3 p=napP;
    vec3 blend=pow(abs(napN),vec3(4.));blend/=max(.00001,blend.x+blend.y+blend.z);
    vec3 fibre=vec3(
      texture2D(nap,vec2(6.8*(p.y-.26*p.z-.004*sin(54.*p.z)),p.z*.99)).r,
      texture2D(nap,vec2(6.2*(p.x+.123*p.z+.002*cos(61.*p.z)),p.z*.85)).r,
      texture2D(nap,vec2(6.7*(p.x+p.x*p.y*2.32),p.y*1.18)).r);
    float silk=dot(fibre,blend)-.5;
    float fur=1.-smoothstep(.56,.86,max(vColor.r,max(vColor.g,vColor.b)));
    vec3 win=napWorld.x< -3.8?vec3(-7.94,1.92,-2.94):napWorld.z>0.?vec3(3.52,1.77,3.11):vec3(.38,1.8,-5.23);
    vec3 L=normalize(mat3(viewMatrix)*(win-napWorld));
    vec3 V=normalize(vViewPosition);
    float edge=pow(1.-clamp(dot(normal,V),0.,1.),2.4);
    float back=smoothstep(-.47,.48,dot(L,normal)-.275*dot(L,V));
    outgoingLight*=1.+fur*silk*.884;
    outgoingLight+=fur*(.6+silk*.87)*edge*(.27+.73*back)*vec3(.051,.103,.169);
    vec3 fireRay=vec3(3.108,.48,-2.55)-napWorld;
    if(napWorld.z<0.&&napWorld.x> -3.8){
      float warm=heat*max(0.,dot(normal,normalize(mat3(viewMatrix)*fireRay)))*3.6/(1.98+dot(fireRay,fireRay));
      outgoingLight+=vec3(1.67,.55,.185)*(.015+diffuseColor.rgb)*warm;
    }
    outgoingLight*=exposureLevel;
    #include <opaque_fragment>`);
};

// A pointed lock: rounded normals at the root, light grazing the tip.
function brush(){
  const p=[],n=[],v=vec(),across=vec();
  function lock(root,normal,dir,len,width){
    across.crossVectors(normal,dir).normalize().multiplyScalar(width);
    v.copy(root).addScaledVector(normal,-.00036);
    p.push(...v.add(across).toArray(),...v.addScaledVector(across,-2).toArray(),
      ...v.copy(root).addScaledVector(dir,len).toArray());
    for(let j=0;j<3;j++)n.push(...normal.toArray());
  }
  function sew(add,color,paint){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    add(g,color,0,0,0,1,1,1,[0,0,0],paint);
  }
  return {lock,sew};
}
// Physical lid coordinates in metres. The closing line, rim and cheek
// skirt travel on the same ellipsoid, so the canthi stay fixed in a blink.
const eyeVS=`
uniform float opening,side,spacing,lilt,identity;
uniform vec2 look;
uniform vec3 windowPos;
varying vec2 where,domain,spec,torch,view;
varying vec3 at,ray;
varying float returnLight,incidence,occluded;
void main(){
  float u=uv.x,t=uv.y,fold=max(abs(t)-1.,0.);
  // Narrow both canthi, the inside one more than the outside. The lower
  // arc follows the gaze very gently; the upper lid does most of a blink.
  float r=pow(max(0.,1.-u*u),.554)*(.997+.073*u-.03*u*u);
  float dx=.01141*u+.00318*fold*u;
  float goldEye=smoothstep(.71,.881,identity);
  float inward=1.-smoothstep(-.96,-.125,u);
  float slope=(.00158+.00015*goldEye-.00013*side)*u;
  float canthus=slope-.00074*r*u-.000127+.00027*r*u*u+.000143*r*sin(u*6.1+1.23*side);
  canthus+=.00029*(1.-goldEye)*inward-.000086*side;
  float tilt=side*.00026+.00094*look.y;
  float scallop=.00017*sin(8.7*u+1.5*side+2.6*identity)+.000139*cos(4.87*u+.9*side);
  float rim=t>0.?(.00793+.00064*u+tilt+.00024*u*u+scallop):(-.00822+.00053*u+.57*tilt-.56*scallop);
  float amount=opening*(1.+lilt*(1.-.53*u));
  float y=canthus+r*mix(-.00206,rim*clamp(abs(t),0.,1.),amount);
  y+=sign(t)*fold*(.00226+.00358*r);
  float dy=y-side*.00043;
  float base=-.416*dx-11.2*dx*dx-11.7*dy*dy;
  vec2 co=vec2(dx*side,y);
  vec2 arc=vec2(dx/.0133,(y-.00124*u)/.01141);
  // Aspheric anterior cornea. Flatten out toward the limbus; the
  // aqueous lens remains behind the lid as the aperture closes.
  float rho=dot(arc,arc);
  float cap=.00379*(1.-rho)*(1.+.164*(1.-min(rho,1.)));
  float seat=.00064+max(0.,cap);
  float edge=1.-smoothstep(.02,.769,fold);
  float bump=(.00021+.000067*sin(u*8.)+.00015*step(t,0.))*exp(-33.*fold*fold);
  float height=base+mix(-.00362,seat+bump*smoothstep(.907,1.,abs(t)),edge);
  vec3 p=vec3(co.x,dy/opening,height);
  domain=uv;
  where=vec2(co.x/.01136,(y-.00172*u)/.01055);
  vec3 centre=modelMatrix[3].xyz;
  vec3 v=normalize(cameraPosition-centre),w=normalize(windowPos-centre);
  vec3 F=normalize(vec3(3.108,.44,-2.55)-centre);
  vec3 front=normalize(modelMatrix[2].xyz);
  mat3 R=mat3(normalize(modelMatrix[0].xyz),normalize(modelMatrix[1].xyz),front);
  vec3 A=v*R,B=w*R,H=F*R;
  view=A.xy;
  vec2 N=vec2(.178*side,.019)+where*vec2(.744,.801)*(1.+.052*(1.-min(rho,1.)));
  vec3 n=normalize(vec3(N,sqrt(max(.02,1.-dot(N,N)))));
  at=centre;
  ray=R*reflect(-A,n);
  incidence=clamp(dot(n,A),0.,1.);
  vec3 wh=normalize(B+A),hf=normalize(H+A);
  spec=n.xy-wh.xy;
  torch=n.xy-hf.xy;
  occluded=smoothstep(.02,.6,wh.z)*smoothstep(-.54,.16,B.z);
  returnLight=smoothstep(.972,.9978,dot(w,v))*smoothstep(.47,.91,dot(front,w));
  float sill=centre.x< -3.8?1.22:centre.z>0.?.909:.789;
  vec3 low=normalize(vec3(windowPos.x,sill,windowPos.z)-centre);
  float reflex=smoothstep(.984,.9967,dot(low,v))*smoothstep(.46,.92,dot(front,low));
  returnLight=max(returnLight,.517*reflex);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const eyeFS=`
varying vec2 where,domain,spec,torch,view;
varying vec3 at,ray;
varying float returnLight,incidence,occluded;
uniform float dilation,warmth,side,embers,exposure,opening,identity;
uniform vec2 lacrima;
uniform vec4 neighbour[4];
uniform float infrared;
${polishGLSL}
uniform vec3 iris,margin;
uniform sampler2D cells;
uniform vec2 look;
void main(){
  vec2 w=where;
  float u=domain.x,v=domain.y;
  // Corneal refraction and parallax. A deep, almost spherical night
  // pupil occludes the iris in dim corners; the iris itself never scales.
  vec2 mid=w-look+vec2(.022*side,-.097)+(.138-.061*dot(w,w))*(view-vec2(.11*side,0.));
  float rad=length(mid);
  float a=atan(mid.y,mid.x);
  vec2 tangent=mid/max(.0001,rad);
  float aa=clamp(fwidth(rad)*.56,.003,.16);
  float fade=1.-smoothstep(.016,.112,aa);
  // Long stromal cords, interrupted by irregular crypts at the collarette.
  // The signature of the fibres differs between cats and between eyes.
  vec2 seed=vec2(.138*side+identity,.272+.34*identity);
  float cloud=texture2D(cells,tangent*.057+.037*mid+seed).r-.5;
  vec2 wave=tangent+vec2(tangent.y,-tangent.x)*(.039*cloud+.0081*sin(a*23.+rad*7.));
  float web=texture2D(cells,wave*.268+.048*mid+seed).r-.5;
  float chroma=texture2D(cells,mid*.098+.09*tangent+seed).r;
  float line=sin(a*81.+cloud*4.+sin(a*27.)+rad*8.)*.098+.059*cos(a*145.+sin(13.*a+2.*rad));
  float melt=texture2D(cells,vec2(rad*.341,wave.x*.49+wave.y*.316)+seed).r;
  float crystal=texture2D(cells,vec2(a*.18,rad*.45)+seed).r;
  float filaments=web*.473+cloud*.373+line*fade*.429+.624*(melt-.5)+.362*(crystal-.5);
  vec3 outer=iris*vec3(.826,.637,.401)+vec3(.018,.027,.029);
  vec3 inner=iris*vec3(.846,.943,.768)+vec3(.018,.037,.018);
  vec3 grain=mix(inner,outer,smoothstep(.54,.933,rad+cloud*.23+web*.194));
  grain+=vec3(.023,.029,.012)*(.911+cloud)*max(.0,1.-4.*abs(rad-.513));
  grain*=1.+.082*fade*sin(92.*rad+11.*cloud+2.81*web);
  float crypts=exp(-42.*abs(rad-.727+.071*cloud+.056*web));
  float pits=max(0.,.388-chroma-.342*web)*fade;
  grain*=clamp(.537+.72*filaments+.312*chroma-.146*crypts-.436*pits,.145,1.21);
  grain*=.393+.418*smoothstep(-.45,.53,-w.y+.171*side*w.x);
  grain+=vec3(.097,.092,.059)*pow(max(0.,-w.y+.196),2.)*(.44+filaments);
  vec3 limbus=vec3(.016,.0146,.016);
  vec3 colour=mix(grain,limbus,smoothstep(.765,1.081,rad+web*.056));
  float sizeY=.52+.289*dilation;
  // A little compression on the inside edges as the sphincter pulls
  // nearly shut. The upper half of the pupil remains under the lid.
  vec2 aperture=mid+vec2(.018*mid.y*side+.009*cloud,.004*web);
  float pupil=length(aperture/vec2(dilation*.806+.013*web,sizeY));
  pupil+=.55*(1.-smoothstep(.241,.608,dilation))*abs(mid.y);
  float fw=clamp(fwidth(pupil)*.57,.009,.195);
  colour*=1.-.572*exp(-13.*abs(1.032-pupil));
  // Discontinuous flecks of pigment in the radial iris stroma.
  float seeds=texture2D(cells,vec2(a*.117+.045*cloud,rad*.131)+seed).r;
  float flake=smoothstep(.152,.553,cloud+web*.37+seeds*.61-.33);
  colour=mix(colour,colour*vec3(.449,.323,.169),.639*flake*fade);
  colour+=vec3(.076,.093,.069)*smoothstep(.41,.739,seeds)*fade*max(0.,filaments+.23)*smoothstep(.013,.48,-w.y);
  colour+=vec3(.054,.043,.018)*exp(-14.*abs(1.137-pupil))*(1.+filaments);
  vec3 dark=vec3(.00054,.00079,.00176);
  vec3 tapetum=mix(iris,vec3(.31,.886,.292),.72);
  dark+=tapetum*max(returnLight,infrared*smoothstep(.79,.987,incidence)*.746)*(1.-.51*min(1.,pupil*pupil))*(1.184+.218*filaments);
  colour=mix(dark,colour,smoothstep(1.-fw,1.+fw,pupil));
  // The tear film sits on the cornea, not on the moving iris. Reflect
  // the room's actual local cube probe, then resolve the two bright
  // sources that are much smaller than a texel in the room capture.
  float lid=max(abs(v),u*u);
  float top=smoothstep(.008,.955,v);
  colour*=mix(1.,.223,smoothstep(.748,1.,lid))*(1.-.66*top);
  colour*=.746+.214*opening;
  float fres=pow(max(0.,1.-incidence),3.);
  float sky=smoothstep(.029,.514,w.y+view.y*.194+.121*w.x*side);
  // A sweep deposits liquid behind the upper margin, then drains
  // towards the lower medial corner. The irregular front bends the
  // reflected ray, not the iris, and only rolls right after a blink.
  float tide=(1.-lacrima.x)*1.879-.939+.086*sin(3.1*u+side)+.052*u;
  float sheen=exp(-84.*(v-tide)*(v-tide))*lacrima.y;
  float drift=sin(7.*u+side+lacrima.x*4.7);
  vec2 slope=vec2(.0091*drift,.024-.003*cos(12.*u))*sheen;
  vec3 reflected=normalize(ray+vec3(slope,0.));
  float footprint=length(fwidth(reflected));
  float rough=clamp(log2(1.+52.*footprint),.86,3.26);
  vec3 room=environmentAt(at,reflected,rough,false);
  vec3 film=pow(max(room,vec3(0.)),vec3(2.04))*(.063+.348*fres);
  film+=vec3(.035,.058,.103)*sky*(.262+fres*.99);
  vec2 q=spec+slope;q.y+=.106*q.x;
  q.x+=.056*q.y+.123*q.y*q.y-.017*side;
  q.y+=.174*q.x*q.x-.013*side;
  vec2 b=abs(q);
  float bar=.431+.569*smoothstep(.002,.014+.25*aa,min(b.x,b.y));
  float pane=1.-smoothstep(.092-aa*.53,.117+aa*.67,max(b.x,b.y*.866));
  float paneDust=texture2D(cells,q*.57+seed).r;
  film+=vec3(.699,.881,1.18)*occluded*(pane*bar*(.423+.451*paneDust)+.075*exp(-21.*dot(q,q)));
  film+=vec3(1.,.414,.155)*embers*warmth*(1.08*exp(-207.*dot(torch,torch))+.196*exp(-25.*dot(torch,torch)));
  // A broad secondary reflection with a broken edge, almost gone at
  // grazing incidence. It moves independently of the retinal return.
  vec2 soft=w+vec2(.147*side,-.09*w.x*w.x)-.349*view-vec2(-.224,.32);
  soft.y-=.21*soft.x;
  float level=dot(soft,soft);
  float arc=length(soft*vec2(.741,1.32));
  float catchlight=(1.-smoothstep(.052,.117+aa,arc))*(.25+.75*smoothstep(.002,.019+aa,abs(soft.x)));
  float hush=clamp(.394+.37*view.y-.311*view.x*side+.118*identity,.17,.75);
  film+=vec3(.612,.78,1.)*(.165*exp(-73.*level)+catchlight*.429)*hush;
  // Break up the moist glint nearest the sill with a tiny drop at
  // the inferior lid. This is separate from the upper pane reflection.
  vec2 pearl=soft+vec2(-.027,.026);
  film+=vec3(.986,1.091,1.119)*exp(-dot(pearl,pearl)*1406.)*(.371+hush);
  // Lacrimal film is brightest at its lower margin, broken by the
  // inner corner and a change in lid curvature under the pupil.
  float m=v+.934-.051*lacrima.y*(1.+.39*drift);
  float crescent=exp(-96.*m*m);
  film+=vec3(.019,.027,.039)*sheen*(.352+.264*drift+.413*occluded);
  film+=vec3(.083,.081,.071)*crescent*(.5+.31*chroma+.227*cos(9.*u))*(1.-u*u);
  // The palpebral fissure catches a darker, curved image of the
  // room. A small off-axis gleam rolls over it as the head turns.
  vec2 arcMark=w-vec2(-.074+.27*view.x-.062*side,.227+.138*view.y+.043*side);
  arcMark.y+=.54*arcMark.x*arcMark.x;
  float glisten=exp(-dot(arcMark,arcMark*vec2(157.,363.)));
  film+=vec3(.681,.796,.939)*glisten*(.443+.427*paneDust)*(.57+.244*side*view.x);
  float veil=smoothstep(.57,.779,rad)*smoothstep(.059,.58,w.y);
  film+=vec3(.026,.034,.046)*veil*(.31+.479*cloud);
  // The baked room has no moving animals. Two head and two chest
  // volumes are registered to the actual neighbours in world space.
  // Trace only the tiny corneal area. Nothing gets reflected through a wall.
  for(int j=0;j<4;j++){
    vec4 proxy=neighbour[j];
    vec3 rel=proxy.xyz-at;
    float along=dot(rel,reflected);
    if(proxy.w>.0&&along>.018&&along<1.55){
      float closest=length(rel-along*reflected)/proxy.w;
      float feather=clamp(footprint*along/proxy.w*.51,.08,.62);
      float solid=(1.-smoothstep(1.-feather,1.+feather,closest))*(1.-smoothstep(.91,1.53,along));
      film=mix(film,vec3(.004,.0048,.007)+vec3(.028,.025,.026)*smoothstep(.57,.991,closest),solid*.884);
    }
  }
  colour+=film*(1.-.643*top);
  colour*=1.-.682*smoothstep(.886,1.015,lid);
  colour+=vec3(.059,.082,.112)*smoothstep(.933,1.,-v)*(1.-u*u)*(.56+.34*sin(u*11.));
  colour*=smoothstep(.031,.217,opening);
  // A narrow pigmented rim, wet meniscus and medial pink tear duct
  // disappear under the short fur as the lids round over the globe.
  float corner=smoothstep(.871,1.,abs(u))*(u<0.?1.21:1.092);
  float h=max(abs(v),corner)-1.;
  float gold=smoothstep(.68,.813,identity);
  float width=v>0.?.046:.096+.064*gold+.014*sin(6.*u+side);
  float wetness=.51+.32*sin(18.*u+side)*cos(25.*u)+.11*chroma;
  float duct=1.-smoothstep(-.97,-.773,u);
  // Very fine branching vessels confined to the conjunctiva, rather
  // than colouring the pupil or painting over the iris.
  float network=0.;
  for(int j=0;j<3;j++){
    float fi=float(j)+identity+side*.11;
    float axis=.035+.051*float(j)+.021*sin(14.*u+fi*3.)+.013*sin(39.*u+fi);
    float twig=abs(h-axis-.095*max(0.,u+.861));
    float trunk=abs(h-axis);
    network+=exp(-7800.*trunk*trunk)+.67*exp(-13400.*twig*twig);
  }
  vec3 flesh=mix(vec3(.0114,.0081,.0079),vec3(.049,.023,.018),duct);
  float meniscus=.038+.023*lacrima.y*(.62+.38*drift)+.022*sin(3.92*u+side)+.019*gold;
  float tear=exp(-874.*(h-meniscus)*(h-meniscus))*(1.-corner*.619);
  float sparkle=pow(max(0.,cos(15.*u+2.*side)),12.)*.422+.21*sin(32.*u)+.37;
  flesh+=(wetness+sparkle*.36)*tear*(v<0.?vec3(.196,.169,.154):vec3(.011,.01,.009));
  flesh+=vec3(.054,.047,.041)*duct*exp(-61.*h*h);
  flesh*=1.-vec3(-.136,.39,.29)*clamp(network,0.,1.)*duct*(1.-smoothstep(.007,.051,aa));
  float lacrimal=exp(-91.*(h-.061)*(h-.061))*smoothstep(-.975,-.619,u)*(1.-.78*corner);
  if(v<0.)flesh+=vec3(.099,.064,.059)*lacrimal*(.589+gold*.536)*(.624+wetness)*opening;
  float pool=1.-smoothstep(.017,.128,length(vec2((u+.914)*2.71,v+.763)));
  flesh+=vec3(.37,.29,.202)*pool*opening;
  float fuzz=texture2D(cells,vec2(.59*u-.085*h,.073*h)+seed).r;
  float guard=texture2D(cells,vec2(.959*u-.306*h,.124*h)+seed).r;
  vec3 hairs=margin*(.431+.921*fuzz+.45*guard);
  flesh=mix(flesh,hairs,smoothstep(width*.42,width+.225,h+.153*guard-.049));
  float seam=clamp(fwidth(h)*.508,.017,.164);
  colour=mix(colour,flesh,smoothstep(-seam,seam,h));
  gl_FragColor=vec4(colour*exposure,1.);
  #include <colorspace_fragment>
}`;
function lens(s){
  const pos=[],uv=[],idx=[];
  for(let j=-26;j<=26;j++)for(let i=0;i<=54;i++){
    const u=-Math.cos(i*Math.PI/54);
    const v=Math.abs(j)<=16?j/16:Math.sign(j)*(1+(Math.abs(j)-16)*.10);
    pos.push(s*.013*u,.009*v,0);uv.push(u,v);
    if(i<54&&j<26){const a=(j+26)*55+i;idx.push(a,a+1,a+55,a+1,a+56,a+55)}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(idx);return geo;
}
export function eyes(head,blink,colour,cosmo,id){
  const centre=vec(),front=vec(),win=vec(),fire=vec(),delta=vec(),local=vec();
  const spacing=.02655;
  const lacrima=new T.Vector2(1,0),neighbour=Array.from({length:4},()=>new T.Vector4(0,0,0,0));
  let sinceBlink=4;
  const shared={...reflectionFields,neighbour:{value:neighbour},lacrima:{value:lacrima},infrared:{value:0},identity:{value:cosmo?.614:id==='luca'?.036:.879},cells:{value:nap},opening:{value:1},spacing:{value:spacing},iris:{value:new T.Color(colour)},dilation:{value:.55},warmth:{value:0},windowPos:{value:win},exposure:sensitivity,embers:glowLevel};
  const gaze=[],lids=[];
  for(let x of [-1,1]){
    const look=new T.Vector2();gaze.push(look);
    const lilt={value:0};lids.push(lilt);
    const uniforms={...shared,lilt,side:{value:x},look:{value:look},margin:{value:new T.Color(id==='taco'&&x>0?'#3e2b21':'#1b191c')}};
    const finish=new T.ShaderMaterial({uniforms,vertexShader:eyeVS,fragmentShader:eyeFS,side:T.DoubleSide});
    const eye=mesh(blink,lens(x),finish,x*spacing,0,.06055);eye.name='Iris';eye.frustumCulled=false;
  }
  let first=true;
  return (dt,time=0,attention=0,cam=null)=>{
    shared.opening.value=clamp(blink.scale.y,.025,1.02);
    head.getWorldPosition(centre);head.getWorldDirection(front);
    const owner=head.parent.parent,world=owner.parent?.userData;
    if(shared.opening.value<.243)sinceBlink=0;
    else sinceBlink=Math.min(4,sinceBlink+Math.max(0,dt));
    lacrima.set(step(0,.629,sinceBlink),Math.exp(-2.63*sinceBlink));
    shared.infrared.value=world?.infrared||0;
    let k=0;
    if(world?.otherEyes)for(const c of world.otherEyes){
      const p=c.root.position;
      if(c.root===owner||!c.root.visible||p.distanceToSquared(centre)>3.54)continue;
      if((p.x< -3.8)!==(centre.x< -3.8)||(p.z>0)!==(centre.z>0))continue;
      c.skull.getWorldPosition(local);
      neighbour[k++].set(local.x,local.y,local.z,.082);
      c.skull.parent.localToWorld(local.set(0,.182,0));
      neighbour[k++].set(local.x,local.y,local.z,.136);
    }
    for(;k<4;k++)neighbour[k].w=0;
    const {x,z}=centre;
    if(x< -3.8)win.set(-7.94,1.92,-2.94);
    else if(z>0)win.set(3.52,1.77,3.11);
    else win.set(.38,1.8,-5.23);
    function exposure(point,range){
      delta.subVectors(point,centre);
      const fall=1/(1+delta.lengthSq()/range);
      return fall*(.227+.773*clamp(.32+.71*front.dot(delta.normalize())));
    }
    const heat=x< -3.8||z>0?.032:exposure(fire.set(3.108,.439,-2.55),6.5);
    const light=clamp(heat*1.32+exposure(win,8)*1.42);
    const width=(cosmo?.902:id==='taco'?.774:.841)-(id==='taco'?.594:.548)*light;
    shared.warmth.value=heat;
    const u=shared.dilation;
    u.value=first?width:damp(u.value,width,width<u.value?6.42:3.38,dt);
    // Paired saccades, small independent vergence and a head-relative fix.
    const glance=Math.tanh(6*sin(2.19*time+.62*sin(5.71*time)));
    let dx=.105*glance+.045*cos(time*1.07),dy=.062*sin(2.37*time);
    const cue=head.userData;
    const lazy=cue.sleep||0;
    if(cam){
      head.worldToLocal(local.copy(cam.position)).normalize();
      const notice=step(.243,.844,local.z)*(.71+.29*attention);
      dx+=notice*(clamp(local.x*.67,-.329,.329)-dx);
      dy+=notice*(clamp(local.y*.61,-.224,.224)-dy);
    }
    for(let i=0;i<2;i++){
      const g=gaze[i],s=i*2-1;
      const refix=step(.876,.96,sin(time*(1.57+.037*i)+3.094+i*.114));
      const delay=lazy>0?lazy*(.972+s*.026):0;
      const twitch=(.032*refix+.012*sin(5.1*time+i*3.7))*(1.-lazy);
      lids[i].value=s*(cosmo?.027:-.03)+.046*sin(.901*time+i*1.063)+.087*attention-.034*light-.052*refix;
      if(delay)lids[i].value-=delay*.108;
      g.x=damp(g.x,clamp(dx+(cue.fixX||0)+s*(.011*sin(3.74*time+i)-.022*attention+twitch),-.384,.384),16+4*i,dt);
      g.y=damp(g.y,dy+(cue.fixY||0)+.011*sin(time*2.664+i)+twitch*.42,15+i*2,dt);
    }
    first=false;
  };
}
export function plumeHair(add,color,paint,tube,fluff){
  const {lock,sew}=brush(),r=sequence(7124);
  const position=tube.attributes.position,normal=tube.attributes.normal;
  const p=vec(),n=vec(),d=vec(),a=vec(),b=vec();
  for(let i=0;i<4670;i++){
    const j=Math.floor(r()*59),k=Math.floor(r()*10),h=j*11+k,f=r(),u=r();
    p.fromBufferAttribute(position,h).lerp(a.fromBufferAttribute(position,h+1),f);
    b.fromBufferAttribute(position,h+11).lerp(a.fromBufferAttribute(position,h+12),f);
    n.fromBufferAttribute(normal,h).lerp(a.fromBufferAttribute(normal,h+1),f).normalize();
    const arc=.234*sin(1.869*j+4.931*k)+.144*cos(1.129*j-.862*k);
    const guard=r()>.873;
    d.subVectors(b,p).normalize().addScaledVector(n,.292+r()*.381+(guard?.192:0));
    d.x+=n.z*arc;d.z-=n.x*arc;d.normalize();
    p.lerp(b,u);
    const wave=1+.096*sin(1.37*j+.985*k);
    lock(p,n,d,(.0067+r()*.0059)*(fluff?1.22:1.)*wave*(guard?1.417:1),(.000116+r()*.000215)*(guard?.57:1));
  }
  sew(add,color,paint);
}

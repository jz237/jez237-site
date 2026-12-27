import * as T from './three.module.min.js';
import {vec,clamp,mix,group,sin,cos,PI,model} from './shapes.js';
import {reflectionFields,polishGLSL} from './polish.js';
import {nap} from './coat.js';

// The collar and coat share one shoulder deformation, including the arc
// of the throat when the head dips to drink. All dimensions in metres.
export const fitted=`
float joint(vec3 a){
  return smoothstep(.169,.316,a.y)*smoothstep(.064,.189,a.z);
}
float collarZone(vec3 a){
  float d=abs(dot(a.yz-vec2(.254,.169),vec2(.651,.759)));
  return (1.-smoothstep(.006,.013,d))*smoothstep(.137,.157,a.y)*smoothstep(.071,.109,a.z);
}
vec3 shoulders(vec3 p, vec3 a, mat4 neck, vec3 living, vec4 swing){
  bool front=a.z>0.;
  float blade=smoothstep(.12,.213,a.y)*smoothstep(.025,.068,abs(a.z))*
    (1.-smoothstep(.143,.219,abs(a.z)))*smoothstep(.009,.058,abs(a.x));
  float lift=swing[(a.x<0.?0:2)+(front?1:0)]*blade;
  float top=smoothstep(.162,.279,a.y);
  float over=swing[(a.x<0.?0:2)+(front?1:0)]*top*top*
             smoothstep(.011,.047,abs(a.x))*smoothstep(.029,.091,abs(a.z));
  // Scapular glide follows a different arc at the withers and at
  // the elbow; the opposite hip folds as the spine twists.
  p.y+=lift*(front?.008:.005)+over*(front?.0083:.0053);
  p.x+=sign(a.x)*(.0047*abs(lift)+.0017*over);
  p.z+=lift*(front?.013:.009)+over*(front?.0079:.0031);
  float chest=(1.-smoothstep(.0,.172,abs(p.z-.025)))*smoothstep(.09,.20,a.y);
  p.x*=1.+living.x*.034*chest;
  p.y+=living.x*.0036*chest;
  p.x+=living.y*.0063*chest;
  p.y+=.00165*living.z*blade;
  // A shoulder blade translates under the skin; the bulge, intervening
  // hollow and normal all follow the two planted limb solutions.
  float downstroke=swing[a.x<0.?1:3];
  float rear=swing[a.x<0.?0:2];
  vec2 scapula=vec2((abs(a.x)-.044)*44.,(a.z-.087-.025*downstroke+.34*(a.y-.245))*35.);
  float ridge=exp(-dot(scapula,scapula))*smoothstep(.15,.268,a.y);
  float hiproll=smoothstep(.113,.235,a.y)*exp(-633.*(a.z+.145-.024*rear)*(a.z+.145-.024*rear));
  float muscle=abs(downstroke)*.0043+.00179*(1.+downstroke);
  p.y+=ridge*muscle+hiproll*.0028*abs(rear);
  p.x+=sign(a.x)*(.6*muscle*ridge+.004*hiproll*rear*smoothstep(.014,.063,abs(a.x)));
  // The low, loose pouch lags the rib cage as weight changes sides.
  float pouch=(1.-smoothstep(.117,.178,a.y))*smoothstep(.063,.107,a.y)
    *(1.-smoothstep(.034,.105,abs(a.z+.037)))*(1.-smoothstep(.038,.079,abs(a.x)));
  p.x+=pouch*(.0059*living.y-.0038*(swing.x-swing.z));
  p.y-=pouch*(.0084+.0028*living.x+.0031*(swing.x+swing.z));
  p.z+=pouch*(.0027*living.x+.0024*living.z);
  return mix(p,(neck*vec4(p,1.)).xyz,joint(a));
}`;

// Fitted on 37 radial planes at each of the two edges and centre.
const section=[[78.39,78.12,77.29,75.94,74.2,72.14,69.93,67.65,65.42,63.33,61.43,59.75,58.34,57.22,56.37,55.7,55.24,55.02,55.1,55.49,56.17,57.17,58.43,59.9,61.56,63.42,65.35,67.1,68.2,68.04,66.77,65.15,63.85,63.09,62.83,62.86,62.9],[77.19,76.91,76.08,74.76,73.05,71.04,68.9,66.71,64.58,62.56,60.71,59.07,57.69,56.58,55.72,55.05,54.57,54.3,54.25,54.48,54.99,55.77,56.82,58.07,59.45,60.91,62.36,63.63,64.47,64.65,64.24,63.54,62.94,62.61,62.57,62.66,62.71],[75.42,75.16,74.35,73.08,71.42,69.52,67.49,65.43,63.41,61.52,59.78,58.23,56.9,55.84,54.99,54.33,53.85,53.58,53.52,53.68,54.07,54.71,55.58,56.66,57.86,59.11,60.32,61.39,62.19,62.59,62.63,62.47,62.3,62.26,62.41,62.54,62.59]];
function band(a,h=0,lift=0){
  const t=clamp(Math.abs(a)*36/PI,0,35.999),i=Math.floor(t);
  const s=k=>mix(section[k][i],section[k][i+1],t-i);
  const r=.001*mix(s(1),s(h>0?2:0),Math.abs(h)/.006)+.00096+lift;
  return [r*sin(a),.254-.759*r*cos(a)+.651*h,.169+.651*r*cos(a)+.759*h];
}

// Keep brass, coloured enamel and cotton in one draw call. Stamp a
// finish mask before the colours are lit; a gold stitch isn't a rivet.
function hardware(object,alloys){
  const geo=object.geometry,colour=geo.attributes.color;
  const bits=new Uint8Array(colour.count);
  const colours=alloys.map(v=>new T.Color(v));
  for(let k=0;k<bits.length;k++){
    for(const a of colours){
      if(Math.abs(colour.getX(k)-a.r)+Math.abs(colour.getY(k)-a.g)+Math.abs(colour.getZ(k)-a.b)<.00003){
        bits[k]=255;break;
      }
    }
  }
  geo.setAttribute('brass',new T.BufferAttribute(bits,1,true));
}
const castVS='attribute float brass;varying float alloy;varying vec3 threadAt,place;\n';
const castFS=`
varying float alloy;
varying vec3 threadAt,place;
uniform float embers,exposure;
uniform sampler2D blemish;
${polishGLSL}
vec3 finishPiece(vec3 base,vec3 lit,vec3 facing){
  vec3 N=normalize(facing*mat3(viewMatrix)),V=normalize(cameraPosition-place);
  vec3 R=reflect(-V,N);
  vec2 uv=threadAt.xy+threadAt.yz*vec2(.15,.321);
  float wear=texture2D(blemish,uv*19.13).r-.5;
  float brush=texture2D(blemish,uv*vec2(1.03,41.27)).r-.5;
  float fresh=clamp(.62+.371*wear+.216*brush,0.,1.);
  float rim=pow(1.-max(.0,dot(N,V)),3.);
  vec3 room=environmentAt(place,R,1.976-fresh*1.358,false);
  vec3 lamp=place.x< -3.8?vec3(-6.15,2.085,-2.18):place.z>0.?vec3(-3.12,1.18,1.55):vec3(1.81,1.16,-3.92);
  vec3 win=place.x< -3.8?vec3(-7.94,1.92,-2.94):place.z>0.?vec3(3.52,1.77,3.11):vec3(.38,1.8,-5.23);
  vec3 L=lamp-place,F=vec3(3.097,.46,-2.55)-place;
  float fire=(place.x> -3.8&&place.z<0.)?embers*3.79/(2.+dot(F,F)):0.;
  float wick=pow(max(0.,dot(R,normalize(L))),84.)*5.2/(.89+dot(L,L));
  float sky=pow(max(0.,dot(R,normalize(win-place))),25.);
  float glow=pow(max(0.,dot(R,normalize(F))),31.)*fire;
  vec3 spec=vec3(1.,.639,.312)*wick+vec3(.411,.683,1.29)*sky+vec3(1.42,.441,.123)*glow;
  vec3 hall=max(.0,room.r)*room*.491+room*room*.98;
  vec3 glaze=lit*(.822+.206*wear)+(.012+.113*rim)*hall+spec*.093;
  vec3 bronze=mix(base,vec3(.912,.732,.512),.18+.39*rim);
  vec3 metal=lit*(.181+.108*wear)+bronze*(.088+hall*(.84+.514*fresh)+spec);
  vec3 finish=mix(glaze,metal,alloy);
  finish+=base*(.82*fire*max(0.,dot(N,normalize(F)))+.044)*vec3(1.,.485,.185);
  return finish*exposure;
}
`;
function casting(s){
  Object.assign(s.uniforms,reflectionFields,{blemish:{value:nap}});
  s.vertexShader=castVS+s.vertexShader.replace('#include <project_vertex>',`
    alloy=brass;threadAt=position;place=(modelMatrix*vec4(transformed,1.)).xyz;
    #include <project_vertex>`);
  s.fragmentShader=castFS+s.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight=finishPiece(diffuseColor.rgb,outgoingLight,normal);
    #include <opaque_fragment>`);
}

function ribbon(hip,tint,skin,id){
  const brass='#cc9852',patina='#957343';
  const accent=new T.Color(tint).multiplyScalar(.413),thread=new T.Color(tint).lerp(new T.Color('#fff0cf'),.36);
  const web=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:41,specular:0x282222});
  const base=skin.material.uniforms;
  web.onBeforeCompile=s=>{
    for(let key of ['neck','living','swing'])s.uniforms[key]=base[key];
    casting(s);
    s.vertexShader=fitted+'\nuniform mat4 neck;uniform vec4 swing;uniform vec3 living;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=shoulders(position,position,neck,living,swing);`);
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 q=threadAt.yz-vec2(.254,.169);
      float crosswise=dot(q,vec2(.651,.759));
      float arc=atan(threadAt.x,dot(q,vec2(-.759,.651)));
      vec2 warp=vec2(arc*377.,crosswise*7330.);
      float detail=1.-smoothstep(1.33,5.71,length(fwidth(warp)));
      float weave=.61*sin(warp.y)*cos(warp.x)+.39*cos(warp.y+warp.x);
      float wale=texture2D(blemish,vec2(arc*.641,crosswise*32.)).r-.5;
      float mill=texture2D(blemish,vec2(arc*.067,crosswise*3.4)).r-.5;
      float lip=smoothstep(.00366,.0057,abs(crosswise));
      float seam=1.-smoothstep(.00012,.00076,abs(abs(crosswise)-.00371));
      float cotton=.911+.47*weave*detail+.372*wale+.268*mill-.221*lip-.247*seam;
      float fall=1.-.283*(1.-smoothstep(.0,.99,abs(arc)));
      outgoingLight*=mix(cotton*fall,1.,alloy);
      #include <opaque_fragment>`);
  };
  const width=.0059,side=id==='cosmo'?-1:1;
  const buckle=side*1.043;
  const strap=model(hip,({add,ball,cord})=>{
    const shape=new T.PlaneGeometry(1,1,180,6);
    const p=shape.attributes.position;
    for(let i=0;i<p.count;i++)p.setXYZ(i,...band(p.getX(i)*PI*2,p.getY(i)*width*2));
    shape.computeVertexNormals();add(shape,accent);
    for(const s of [-1,1]){
      cord(accent,Array.from({length:145},(_,i)=>band((i/72-1)*PI,s*width)),.00091,173,5);
      for(let i=-77;i<77;i++){
        const a=i*PI/77;
        cord(thread,[band(a,s*.00432,.0001),band(a+.014,s*.00432,.00056),band(a+.027,s*.00432,.00011)],.000226,3,3);
      }
    }
    for(let s of [-1,1]){
      cord(brass,[-1,-.5,0,.5,1].map(k=>band(buckle+k*.123,s*.0085,.002)),.00137,9,7);
      cord(patina,[-1,-.5,0,.5,1].map(k=>band(buckle+s*.123,k*.0085,.002)),.00135,8,7);
    }
    cord(brass,[-1,0,1].map(k=>band(buckle+k*.112,0,.00364)),.001,6,6);
    for(let j=0;j<3;j++){
      const a=buckle-side*(.208+j*.107);
      ball('#382b22',...band(a,0,.00014),.00154,.00152,.00155);
    }
    // Folded end, small keeper and a polished tang at the side buckle.
    const back=buckle+.201*side;
    for(let h of [-.0007,.0004])
      cord(accent,[-1,-.6,0,.6,1].map(k=>band(back+h*26,k*.0062,.0014)),.00115,10,6);
    cord(brass,[band(buckle-.079*side,0,.00195),band(buckle-.153*side,.00035,.003),
      band(buckle-.195*side,0,.0014)],.00078,9,6);
    for(let s of [-1,1])ball(brass,...band(.034*s,-.003,.001),.00187,.0019,.002);
    cord(brass,[band(-.04,-.002,.0017),[-.003,.186,.2215],[.003,.186,.2215],band(.04,-.002,.0017)],.00094,11,6);
  },web);
  hardware(strap,[brass,patina]);strap.name='Stitched webbing';
}
const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:51,specular:0x938069});
metal.onBeforeCompile=casting;
function attach(hip,tint,id){
  const ring=group(hip,0,.186,.2215),tag=group(ring,0,-.008,0);
  tag.name='Name tag';
  const link=model(ring,({add})=>{
    add(new T.TorusGeometry(.00532,.000925,7,20),'#eac47f',0,-.0036,.0006,1,1,1,[0,.65,0]);
  },metal);
  hardware(link,['#eac47f']);
  const disc=model(tag,({add,ball,cord})=>{
    const brass='#d8a85a',edge='#ecc988';
    add(new T.CylinderGeometry(.012,.0126,.0028,48),brass,0,-.012,0,1,1,1,[PI/2,0,0]);
    add(new T.TorusGeometry(.01143,.00063,8,48),edge,0,-.012,.0014);
    add(new T.TorusGeometry(.01066,.00032,6,48),'#9a6935',0,-.012,.00171);
    ball(tint,0,-.012,.00134,.01047,.01047,.00076);
    ball('#604632',0,-.00317,.002,.0013,.0013,.000813);
    const letter={luca:[[-.003,.004],[-.003,0],[-.003,-.004],[0,-.004],[.0034,-.004]],
      cosmo:[[.003,.003],[-.0005,.004],[-.0037,.001],[-.0033,-.002],[0,-.004],[.003,-.003]],
      taco:[[-.004,.0037],[0,.0037],[.004,.0037]]}[id];
    const line=path=>cord('#4b3124',path.map(([x,y])=>[x,y-.012,.00198]),.000709,14,6);
    line(letter);if(id==='taco')line([[0,.0037],[0,0],[0,-.004]]);
  },metal);
  hardware(disc,['#d8a85a','#ecc988','#9a6935']);
  return {ring,tag};
}
// Integrate a damped pendulum using the support acceleration in body
// space. A character switch, skip or replay must not launch the tag.
export function necklace(hip,tint,id,root,reduced){
  const skin=hip.getObjectByName('Mantle');
  ribbon(hip,tint,skin,id);
  const {ring,tag}=attach(hip,tint,id);
  const prev=vec(),v=vec(),accel=vec(),pv=vec(),flow=new T.Vector4();
  let last=-1,X=0,Z=0,vx=0,vz=0,ripple=0,side=0,lastTurn=0;
  function motion(t,pace,cycle,impact){
    const dt=t-last,turn=root.rotation.y;
    const reset=last<0||dt<0||dt>.15||prev.distanceToSquared(root.position)>.048;
    if(reset||reduced){
      X=Z=vx=vz=ripple=side=0;pv.setScalar(0);
    }else if(dt>.0001){
      v.subVectors(root.position,prev).multiplyScalar(1/dt);
      accel.subVectors(v,pv).multiplyScalar(1/dt).clampLength(0,30);
      pv.copy(v);
      const spin=clamp(sin(turn-lastTurn)/dt,-5,5);
      const lateral=accel.x*cos(turn)-accel.z*sin(turn);
      const forward=accel.z*cos(turn)+accel.x*sin(turn);
      const fx=clamp(-.037*lateral+.21*cycle-.078*spin,-.79,.79);
      const fz=clamp(.041*forward-.22*pace+.16*Math.cos(20*t)*pace-.53*impact,-.68,.26);
      const n=Math.ceil(dt*144),h=dt/n;
      for(let i=0;i<n;i++){
        vx+=h*((fx-X)*155-vx*7.4);
        vz+=h*((fz-Z)*191-vz*8.2);
        X=clamp(X+h*vx,-.83,.83);Z=clamp(Z+h*vz,-.84,.39);
        ripple+=h*17*(clamp(-.032*accel.y-.7*impact,-1,1)-ripple);
        side+=h*13*(fx-side);
      }
    }
    prev.copy(root.position);last=t;lastTurn=turn;
    // Mount just below the neck blend where only the torso moves.
    ring.position.set(0,.186,.2215);
    const bounce=reduced?0:pace*(.76+.24*cycle);
    ring.rotation.set(Z+clamp(-hip.rotation.x,-.68,.583),.16*X,X,'ZXY');
    tag.rotation.y=.21*sin(X*3)+.034*vx;
    tag.rotation.z=.047*vx;
    flow.set(t*16.47,bounce,side,ripple);
    return flow;
  }
  const fixed=ring.position.clone(),hinge=vec();
  motion.mount=()=>{
    hinge.copy(fixed).applyMatrix4(skin.material.uniforms.neck.value);
    ring.position.lerpVectors(fixed,hinge,.03704);
  };
  return motion;
}

// The longcase: a convex crystal, lower glazed door and a turned
// pendulum bob. Concentric tool marks run around its local spindle.
import * as T from './three.module.min.js';
import {group,mesh,model,PI} from './shapes.js';
import {polishGLSL,reflectionFields} from './polish.js';
import {nap} from './coat.js';
const transform=`
  varying vec3 pigment,location,N,here;
  void main(){
    here=position;
    #ifdef USE_COLOR
      pigment=color;
    #else
      pigment=vec3(1.);
    #endif
    N=mat3(modelMatrix)*normal;
    vec4 world=modelMatrix*vec4(position,1.);
    location=world.xyz;
    gl_Position=projectionMatrix*viewMatrix*world;
  }`;
function finish(glass){
  return new T.ShaderMaterial({uniforms:{...reflectionFields,abrasion:{value:nap}},
    defines:glass?{crystal:1}:{},transparent:glass,depthWrite:!glass,
    vertexColors:!glass,vertexShader:transform,
    fragmentShader:`
      uniform float exposure,embers;
      uniform sampler2D abrasion;
      varying vec3 pigment,location,N,here;
      ${polishGLSL}
      void main(){
        vec3 n=normalize(N),V=normalize(cameraPosition-location);
        float edge=pow(clamp(1.-dot(V,n),0.,1.),3.87);
        float r=length(here.xy+vec2(0.,.726));
        float p=texture2D(abrasion,here.xy*3.627).r;
        float broad=texture2D(abrasion,here.xy*.31).r;
        vec3 L=normalize(vec3(.38,1.77,-5.63)-location);
        vec3 warm=normalize(vec3(1.81,1.162,-3.92)-location);
        vec3 reflected=reflect(-V,n);
        #ifdef crystal
          vec3 m=normalize(n+.049*vec3(sin(here.x*11.),cos(here.y*18.+here.x*5.),0.));
          vec3 face=environmentAt(location,reflect(-V,m),.794,false);
          float dust=smoothstep(.823,.975,p)*(.243+.673*broad);
          float glint=.287*pow(max(0.,dot(reflect(-V,m),L)),15.);
          gl_FragColor=vec4(face+.242*dust+.177*glint,clamp(.143+.33*edge+.125*dust+glint,.1,.8));
        #else
          float roll=sin(r*2123.)*(1.-smoothstep(.00041,.0022,fwidth(r)));
          vec3 metal=sqrt(max(pigment,vec3(0.)));
          vec3 trace=environmentAt(location,reflected,1.07+.645*broad,false);
          float moon=pow(max(0.,dot(reflected,L)),17.18);
          float lamp=pow(max(0.,dot(reflected,warm)),57.);
          vec3 returning=vec3(.483,.681,.864)*moon+vec3(1.,.673,.34)*lamp;
          vec3 body=mix(trace*1.06,vec3(.267,.197,.157)*(.609+.69*abs(n.y)+.17*p),.392);
          vec3 colour=body*(.33+.89*metal)+returning*.638+edge*.121;
          colour*=.85+.092*p+.116*broad+.052*roll;
          gl_FragColor=vec4(colour,1.);
        #endif
      }`});
}
// A wound alarm, printed in the local coordinates of its face. The tiny
// chips stay under the hands, which cast offset shadows onto the enamel.
function clockwork(scene,a){
  const frame=group(scene,...a);frame.rotation.y=1.001;
  const disc=document.createElement('canvas');disc.width=disc.height=512;
  const pen=disc.getContext('2d');
  pen.translate(256,256);
  const paper=pen.createRadialGradient(-17,12,80,0,0,260);
  paper.addColorStop(0,'#e8deb7');paper.addColorStop(.684,'#d5c8a3');
  paper.addColorStop(.93,'#a38456');paper.addColorStop(1,'#493223');
  pen.fillStyle=paper;pen.fillRect(-256,-256,512,512);
  pen.lineWidth=2;
  const circle=(x,y,r,fill)=>{
    pen.beginPath();pen.arc(x,y,r,0,PI*2);
    if(fill){pen.fillStyle=fill;pen.fill()}else pen.stroke();
  };
  pen.strokeStyle='#694d30';
  circle(0,0,237);circle(0,0,230);circle(0,0,209);
  pen.textAlign='center';pen.textBaseline='middle';
  for(let i=0;i<60;i++){
    const a=i*PI/30,x=Math.sin(a),y=-Math.cos(a),major=i%5===0;
    pen.strokeStyle='#302824';pen.lineWidth=major?6.7:2.08;
    pen.beginPath();pen.moveTo(x*230,y*230);pen.lineTo(x*(major?201:219),y*(major?201:219));pen.stroke();
    if(!major)continue;
    const b=i%15===0;
    pen.font=b?'bold 65px Georgia,serif':'bold 55px Georgia,serif';
    pen.fillStyle='#362e26';pen.fillText(String(i/5||12),x*162,y*162+4);
    circle(217*x,217*y,4.2,'#cacf9a');
  }
  pen.font='bold 13px Georgia,serif';pen.fillStyle='#57422f';pen.fillText('N O C T U R N E',0,76);
  pen.beginPath();pen.moveTo(-31,89);pen.lineTo(31,89);pen.lineWidth=1.5;pen.stroke();
  pen.font='12px Georgia,serif';pen.fillText('7  JEWELS',0,104);
  let seed=13772;
  const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<6813;i++){
    const q=r()*2*PI,d=252*Math.sqrt(r());
    circle(d*Math.cos(q),d*Math.sin(q),.38+2.14*r()**6,i%3?'#6d351617':'#fffdd43d');
  }
  const plate=new T.CanvasTexture(disc);plate.anisotropy=4;
  const tick={value:new T.Vector3()};
  const mat=new T.ShaderMaterial({uniforms:{face:{value:plate},angles:tick,exposure:reflectionFields.exposure},
    vertexShader:`varying vec2 points;
      void main(){points=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D face;uniform vec3 angles;uniform float exposure;
      varying vec2 points;
      float shade(vec2 p,float a,float l,float w){
        vec2 k=vec2(-sin(a),cos(a));
        float d=length(p-k*clamp(dot(p,k),-.136,l));
        return 1.-smoothstep(.0,w+.034+fwidth(d),d);
      }
      void main(){
        vec2 p=points*2.-1.;
        float dim=shade(p+vec2(.019,.038),angles.x,.568,.052)+
                  shade(p+vec2(.022,.058),angles.y,.817,.031)+
                  .509*shade(p+vec2(.027,.066),angles.z,.882,.016);
        vec3 ink=texture2D(face,points).rgb;
        vec3 col=ink*mix(vec3(.379,.408,.494),vec3(.711,.533,.393),.53-.32*p.y+.14*p.x);
        gl_FragColor=vec4(col*sqrt(exposure)*(1.-.362*min(dim,1.)),1.);
      }`});
  const face=mesh(frame,new T.CircleGeometry(.05595,72),mat,0,0,-.00617);
  face.name='Alarm enamel';
  const ink=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const hands=[.031,.0444,.048].map((length,i)=>{
    const pivot=group(frame,0,0,-.00458+.00138*i);
    pivot.name=['Small hour hand','Small minute hand','Small second hand'][i];
    model(pivot,({box,ball,add})=>{
      const paint=i===2?'#a5391c':'#272028',width=[.00397,.00263,.00088][i];
      box(paint,0,length*.407,0,width,length*1.176,.00062);
      if(i!==2){
        ball(paint,0,length*.737,0,width*1.083,.00721,.00053);
        ball('#b6be80',0,length*.737,.00049,width*.637,.00528,.00016);
      }else{
        add(new T.TorusGeometry(.00352,.00069,5,18),paint,0,-.0117,0);
        ball('#bb8840',0,0,.00025,.0042,.0042,.00118);
        ball('#593825',0,0,.0013,.00167,.00167,.00047);
      }
    },ink);
    return pivot;
  });
  return (a,b,c,t)=>{
    const phase=t-Math.floor(t);
    const d=c+.047*Math.cos(phase*87.)*Math.exp(-phase*33.);
    hands[0].rotation.z=a;hands[1].rotation.z=b;hands[2].rotation.z=d;
    tick.value.set(a,b,d);
  };
}

export function longcase(scene,a){
  const pend=group(scene,...a.pendulum);pend.name='Clock bob';
  const metal=finish(false);
  model(pend,({ball,box,add})=>{
    box('#b5844d',0,-.371,0,.019,.743,.008);
    box('#694124',0,-.369,.004,.008,.734,.003);
    for(const s of [-1,1])box('#e5b75f',s*.0091,-.369,.006,.0029,.732,.0041);
    box('#9c7a43',0,-.602,.002,.048,.062,.017);
    ball('#bd8f45',0,-.726,0,.1,.1,.031);
    const disc=new T.SphereGeometry(1,54,21);
    add(disc,'#e1af67',0,-.726,.009,.092,.092,.033);
    for(const [r,w,z] of [[.098,.004,.01],[.092,.003,.018],[.081,.0024,.026],[.059,.0016,.035],[.018,.0021,.042]])
      add(new T.TorusGeometry(r,w,8,58),'#dda858',0,-.726,z);
    ball('#b47e36',0,-.726,.043,.012,.012,.005);
    box('#412c1e',0,-.726,.0479,.017,.0021,.001,[0,0,.378]);
    add(new T.CylinderGeometry(.006,.006,.049,14),'#cda058',0,-.838,0);
    add(new T.CylinderGeometry(.014,.014,.013,22),'#bc7633',0,-.858,0);
  },metal);
  const clear=finish(true);
  const [x,y,z]=a.dial;
  const glass=new T.SphereGeometry(1,54,22,0,2*PI,0,PI/2);
  glass.rotateX(PI*.5);glass.scale(.278,.278,.023);
  const cover=mesh(scene,glass,clear,x,y,z+.016);
  cover.renderOrder=-2;cover.name='Clock crystal';
  const door=mesh(scene,new T.PlaneGeometry(.365,1.061),clear,x,1.006,z+.008);
  door.name='Pendulum glass';door.renderOrder=-2;
  const surround=group(scene,x,1.006,z+.009);
  model(surround,({box,ball})=>{
    for(let s of [-1,1]){
      box('#694321',s*.19,0,0,.021,1.039,.012);
      box('#d0ac74',s*.181,0,.005,.004,1.014,.003);
      box('#af884c',0,s*.508,0,.38,.017,.009);
      for(let t of [-1,1])ball('#e0a95d',s*.184,t*.495,.007,.006,.006,.005);
    }
    box('#8d6531',.197,.026,.011,.022,.076,.01);
    ball('#dfb776',.195,.037,.019,.009,.011,.007);
  },metal);
  if(a.alarm){
    const dial=new T.SphereGeometry(1,39,10,0,PI*2,0,PI/2);
    dial.rotateX(PI/2);dial.scale(.0578,.0578,.0051);
    const crystal=mesh(scene,dial,clear,...a.alarm);
    crystal.rotation.y=1.001;crystal.name='Alarm glass';crystal.renderOrder=-2;
  }
  if(a.spectacles){
    const rim=group(scene,...a.spectacles);rim.rotation.y=.338;
    const lens=new T.SphereGeometry(1,36,9,0,PI*2,0,PI/2);
    lens.scale(.0302,.0031,.0302);
    for(const s of [-1,1]){
      const dome=mesh(rim,lens,clear,s*.038,.0001,0);
      dome.name='Reading lens';dome.renderOrder=-2;
    }
  }
  return {pend,alarm:a.alarm?clockwork(scene,a.alarm):null};
}

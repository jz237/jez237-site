import * as T from './three.module.min.js';
import {vec,mesh,cos,sin,PI} from './shapes.js';
import {windGLSL} from './squall.js';
import {sensitivity} from './optics.js';

// The projection matches the three actual sash openings and the winter
// directions used by the direct-light bake, not a screen-space vignette.
export const boughs={value:null};
const casements=[
  [.38,1.7925,-5.6,2.59,2.075,.455,.737,0],
  [3.8,1.875,3.11,2.24,1.99,.222,.715,-PI*.5],
  [-8.2,1.96,-2.99,1.88,1.54,.37,.92,PI*.5]
];
function stream(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function silhouettes(){
  if(boughs.value)return;
  const bitmap=document.createElement('canvas');
  bitmap.width=1536;bitmap.height=512;
  const g=bitmap.getContext('2d',{alpha:false});
  g.fillStyle='#000';g.fillRect(0,0,1536,512);
  for(let k=0;k<3;k++){
    g.save();g.translate(k*512,0);g.beginPath();g.rect(0,0,512,512);g.clip();
    g.lineCap='round';const rand=stream(25818+837*k);
    function branch(x,y,angle,len,w,depth){
      const sign=rand()<.5?-1:1;
      g.lineWidth=w;g.strokeStyle='rgb('+Math.floor(187+68*rand())+',0,0)';
      g.beginPath();g.moveTo(x,y);
      for(let j=0;j<4;j++){
        angle+=.291*(rand()-.5);
        x+=cos(angle)*len*.25;y+=sin(angle)*len*.25;
        g.lineTo(x,y);
      }
      g.stroke();if(depth<1)return;
      branch(x,y,angle+sign*(.07+.17*rand()),len*(.66+.23*rand()),w*.705,depth-1);
      branch(x,y,angle-sign*(.28+.73*rand()),len*(.54+.23*rand()),w*.61,depth-1);
      if(depth===3||depth===5)branch(x,y,angle+sign*(.34+.53*rand()),len*.61,w*.49,depth-2);
    }
    branch(37+rand()*32,489,-1.197,151,16.4,8);
    branch(513,416+rand()*52,-2.405,139,14.2,8);
    branch(486,267,-2.914,94,5.16,7);
    g.restore();
  }
  const t=new T.CanvasTexture(bitmap);
  t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
  boughs.value=t;
}
export const moonMath=`
${windGLSL}
uniform sampler2D bareTree;
float windowIndex(vec3 p){return p.x< -3.8?2.:p.z>0.?1.:0.;}
vec3 apertureAt(vec3 p,float zone){
  vec3 u;
  if(zone<.5){
    u.z=p.z+5.6;u.xy=(p.xy-vec2(.38,1.7925)+u.z*vec2(.455,.737))/vec2(2.59,2.075);
  }else if(zone<1.5){
    u.z=3.8-p.x;u.xy=(p.zy-vec2(3.11,1.875)+u.z*vec2(.222,.715))/vec2(2.24,1.99);
  }else{
    u.z=p.x+8.2;u.xy=(vec2(-p.z,p.y)-vec2(2.99,1.96)+u.z*vec2(.37,.92))/vec2(1.88,1.54);
  }
  u.xy+=.5;return u;
}
vec2 sway(vec2 uv,float t,float zone){
  float tips=.21+.79*smoothstep(.01,.87,uv.y);
  float gust=1.64*crosswind(t-.197*zone)+.48*sin(t*.86+zone*2.7)+.31*sin(t*1.91+3.*uv.y);
  return tips*vec2(.016*gust+.0038*sin(t*3.14+uv.x*8.+uv.y*13.),.004*sin(uv.x*7.+t*1.47+zone));
}
float tree(vec2 uv,float t,float zone,float blur){
  vec2 coord=uv+sway(uv,t,zone);
  vec2 clip=clamp(coord,.009,.991);
  return textureLod(bareTree,vec2((zone+clip.x)/3.,clip.y),blur).r;
}
float bars(vec2 uv,float zone){
  vec2 panes=vec2(zone<.5?6.:4.,4.);
  vec2 dist=abs(fract(uv*panes)-.5);
  vec2 mask=1.-smoothstep(vec2(.322),vec2(.495),dist);
  vec2 w=smoothstep(vec2(.003),vec2(.029),.5-abs(uv-.5));
  return mask.x*mask.y*w.x*w.y;
}
float occluder(vec2 uv,float t,float zone,float width){
  vec2 shift=zone<.5?vec2(.053,.107):zone<1.5?vec2(.03,.108):vec2(.059,.179);
  return tree(.25+.5*uv+shift,t,zone,width);
}
`;
// Integrate single scattering on the visible segment, clipped against
// the tilted light shaft. A chair, baseboard or wall ends the integration.
export const shaftGLSL=moonMath+`
vec3 winterAir(vec3 colour,vec3 p,float t,float depth){
  float zone=windowIndex(p);
  vec3 finish=apertureAt(p,zone),start=apertureAt(cameraPosition,zone);
  if(min(start.z,finish.z)>4.1)return colour;
  vec3 dir=finish-start;
  vec3 safe=mix(dir,vec3(.000002),lessThan(abs(dir),vec3(.000002)));
  vec3 a=(vec3(.0,.0,.016)-start)/safe;
  vec3 b=(vec3(1.,1.,4.1)-start)/safe;
  vec3 enter=min(a,b),leave=max(a,b);
  float nearT=max(0.,max(enter.x,max(enter.y,enter.z)));
  float farT=min(1.,min(leave.x,min(leave.y,leave.z)));
  if(farT<=nearT)return colour;
  float r=depth*(farT-nearT);
  vec3 segment=dir*(farT-nearT);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  float air=0.;
  for(int j=0;j<6;j++){
    vec3 probe=start+dir*nearT+segment*((float(j)+.383+.234*jitter)/6.);
    float penumbra=occluder(probe.xy,t,zone,2.15);
    float gate=exp(-91.*pow(abs(probe.x-.426),2.))+.66*exp(-239.*pow(abs(probe.x-.721),2.));
    float shaft=(.35+gate*1.74)*(.64+.36*smoothstep(.13,.64,probe.y));
    air+=shaft*bars(probe.xy,zone)*(1.-.89*penumbra)*(1.-smoothstep(1.39,4.06,probe.z));
  }
  if(finish.z>.01&&finish.z<4.1&&max(abs(finish.x-.5),abs(finish.y-.5))<.5){
    float shadow=occluder(finish.xy,t,zone,1.47+.35*finish.z);
    float intensity=bars(finish.xy,zone)*(1.-smoothstep(2.5,4.12,finish.z));
    colour*=1.-vec3(.383,.466,.498)*shadow*intensity;
  }
  float column=r*air/6.;
  float veil=1.-exp(-.214*column);
  return mix(colour,vec3(.49,.703,.918),veil*.74);
}`;
export function winterWindows(scene,clock){
  silhouettes();
  for(let [k,[x,y,z,w,h,ax,ay,rot]]of casements.entries()){
    const mat=new T.ShaderMaterial({
      uniforms:{clock,bareTree:boughs,zone:{value:k}},transparent:true,depthWrite:false,
      vertexShader:`varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:moonMath+`
        uniform float clock,zone;varying vec2 q;
        void main(){
          float alpha=tree(q,clock,zone,.43);
          gl_FragColor=vec4(mix(vec3(.042,.069,.114),vec3(.098,.163,.246),q.y),alpha*.581);
        }`
    });
    const m=mesh(scene,new T.PlaneGeometry(w*2,h*2),mat,x-.606*sin(rot),y,z-.606*cos(rot));
    m.name='Winter boughs';m.renderOrder=-7;m.rotation.y=rot;
  }
}

export function suspended(scene,time,pass){
  const data=[],phase=[],rand=stream(67349);
  for(let [k,[x,y,z,w,h,ax,ay,rot]]of casements.entries()){
    for(let j=0;j<1350;j++){
      const d=rand()*(k===2?2.66:3.55);
      const lateral=w*(rand()-.5)-ax*d;
      const height=y+h*(rand()-.5)-ay*d;
      const floorDust=j%5===0;
      data.push(x+lateral*cos(rot)+d*sin(rot),
         floorDust?.031+.39*rand():Math.max(.035,height),
         z-lateral*sin(rot)+d*cos(rot));
      phase.push(rand()*43,Math.pow(rand(),3),k);
    }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(data,3));
  geom.setAttribute('seed',new T.Float32BufferAttribute(phase,3));
  const shader=new T.ShaderMaterial({
    uniforms:{time,bareTree:boughs,swirl:pass.fields.swirl,exposure:sensitivity},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:moonMath+`
      uniform vec4 swirl[3];
      uniform float time;
      attribute vec3 seed;varying float dust;
      void main(){
        float t=time,q=seed.x;
        vec3 p=position+.088*vec3(sin(.172*t+q),.71*cos(.263*t+q*3.),sin(.206*t+q*7.));
        p.y=abs(p.y)+.017;
        float loft=0.;
        for(int i=0;i<3;i++){
          vec2 to=p.xz-swirl[i].xy;
          float wake=exp(-5.31*dot(to,to)-3.57*p.y*p.y);
          vec2 drag=swirl[i].zw;
          float power=length(drag);
          p.xz+=wake*(.194*drag+power*vec2(to.y,-to.x)*.47);
          loft+=wake*power;
        }
        p.y+=loft*(.24+.051*sin(q+time*3.1));
        vec3 uv=apertureAt(p,seed.z);
        float lit=bars(uv.xy,seed.z)*(.98-.82*occluder(uv.xy,t,seed.z,2.));
        float glitter=.74+.26*sin(q+t*1.953);
        vec4 v=viewMatrix*vec4(p,1.);
        dust=(.065+lit*.62+.22*loft)*(.27+.73*seed.y)*glitter*smoothstep(.092,.43,-v.z)*(1.-smoothstep(4.,7.6,-v.z));
        gl_Position=projectionMatrix*v;
        gl_PointSize=clamp((1.22+6.*seed.y)/max(.001,-v.z),1.,9.);
      }`,
    fragmentShader:`
      uniform float exposure;varying float dust;
      void main(){
        vec2 a=gl_PointCoord-.5;
        float f=exp(-17.*dot(a,a));
        gl_FragColor=vec4(vec3(.729,.859,1.)*exposure,dust*f);
      }`
  });
  const motes=new T.Points(geom,shader);motes.name='Dust in the beams';motes.renderOrder=1;scene.add(motes);
}

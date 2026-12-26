import * as T from 'three';
import {random} from './grain.js';
const crepe=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
crepe.onBeforeCompile=s=>{
 s.vertexShader='varying vec2 crease;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\n crease=uv;');
 s.fragmentShader='varying vec2 crease;\n'+s.fragmentShader.replace('#include <map_fragment>',`
  #ifdef USE_MAP
   vec2 petal=vec2(.018+1.846*clamp(crease.x,0.,.52),.514+.466*clamp(crease.y,0.,1.));
   vec3 fibre=texture2D(map,petal).rgb;
   diffuseColor.rgb*=clamp(fibre*1.64,.43,1.49);
  #endif
 `).replace('#include <opaque_fragment>',`
  vec3 leafN=normalize((vec4(normal,0.)*viewMatrix).xyz);
  float edge=smoothstep(.82,.99,crease.y);
  float ao=pow(clamp(crease.y,.021,1.),1.55);
  float lit=dot(leafN,normalize(vec3(.71,.52,-.26)))*.5+.5;
  float rib=.5+.5*cos(crease.x*112.+crease.y*4.);
  vec3 tint=diffuseColor.rgb;
  outgoingLight*=.12+.57*ao;
  outgoingLight+=tint*(.94*lit*lit+.19*rib)*ao;
  outgoingLight+=sqrt(tint)*(.27*edge*lit+.018*ao);
  outgoingLight*=vec3(1.,.72,.67)+vec3(0.,.28,.33)*ao;
  #include <opaque_fragment>`);
};
const foliage=0x345831;
// A run of serrated petals, rolled one inside another with a scalloped lip.
function fringe(whorls,seed){
 const rand=random(54+seed),p=[],ix=[],uv=[],outline=[];
 for(let i=0;i<whorls;i++){
  const t=(i+.25)/whorls;
  const lobes=4+i*2,N=lobes*(whorls===4?8:6),skip=p.length/3;
  if(i===0||i===whorls-1){
   const sides=i===0?6:lobes*2;
   for(let j=0;j<sides;j++){
    const a=skip+3*Math.round(j*N/sides),b=skip+3*Math.round((j+1)*N/sides);
    outline.push(a,b,b+2,a,b+2,a+2)
   }
  }
  const theta=(seed*.11+i*.85);
  for(let j=0;j<=N;j++){
   const u=j%N/N,turn=u*Math.PI*2+theta;
   const fold=.5+.5*Math.sin((turn-theta)*lobes);
   const kink=Math.sin(31*turn)*.027;
   const tooth=rand()*.136;
   for(const k of [0,1,2]){
    const v=k*.5;
    const curl=.045*Math.sin(19*turn)+.029*Math.sin(37*turn)+tooth;
    const d=(.122+.96*t)*(.42+.775*v)+(.12*fold+kink+curl*.68)*v;
    const y=v*(.88-.50*t*t+.239*fold+curl)+(1-v)*(-.48+.1*t);
    uv.push(u,v*(.87+.12*fold)+.056*t);
    const a=turn+.24*v+v*.12*fold;
    p.push(d*Math.sin(a),y,d*Math.cos(a));
    const a0=skip+3*j+k;
    if(j>0&&k>0)ix.push(a0-4,a0-1,a0,a0-4,a0,a0-3)
   }
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.userData.pencil=outline;g.setIndex(ix);g.computeVertexNormals();return g
}
const crowns=[fringe(4,1),fringe(3,2),fringe(3,3),dianthus(473),dianthus(636)];
const calyx=new T.ConeGeometry(.48,.81,7,1,true);
const leaf=new T.SphereGeometry(1,5,3);
export function petals(map=null){
 const paper=crepe.clone();paper.map=map;paper.onBeforeCompile=crepe.onBeforeCompile;return paper
}
export function stem(b,from,to,r,color,turn=0,type=0,paper=crepe){
 const [x,y,z]=to;
 b.rod(from,to,.0021,foliage,null,5);
 for(let j=0;j<3;j++){
  const k=.79-.122*j;
  const x0=from[0]*(1-k)+x*k,y0=from[1]*(1-k)+y*k,z0=from[2]*(1-k)+z*k;
  const a=turn*2.8+j*2.46,s=Math.sin(a),c=Math.cos(a);
  b.add(leaf,x0+c*.018,y0+.026,z0-s*.018,.0054,.034,.002,j%2?0x487146:0x587948,null,[0,a,-.62,'YXZ']);
 }
 b.add(calyx,x,y-r*.45,z,r,r,r,0x486536,null,[Math.PI,turn,0]);
 const rot=[.39*Math.sin(12*turn)+.28,turn,-.51*Math.sin(turn*3.7),'YXZ'];
 b.add(crowns[type],x,y,z,r,r,r,color,paper,rot);
 b.add(leaf,x,y+.68*r,z,.237*r,.36*r,.237*r,color,paper,rot)
}

// Close view from the taxi's rear window. Wide guard petals first,
// each notched at a different angle. Inner petals stand taller and
// fold in on themselves. Catch the light on the paper-thin outer edge.
function dianthus(seed){
 const r=random(seed),p=[],uv=[],dye=[],ix=[],soft=[];
 const {sin,cos,PI}=Math;
 let offset=0;
 for(const [amount,root,span,height,arc]of [[6,.47,1,.54,1.39],[6,.28,.81,.763,1.57],
    [5,.18,.54,.916,1.5],[4,.071,.313,1.03,2.05],[2,0,.142,1.12,3.38]]){
  offset+=1.453;
  for(let k=0;k<amount;k++){
   const at=k*PI*2/amount+offset+.232*r();
   const begin=p.length/3;
   const shade=.79+.3*r(),lean=.5-r(),h=height-.05+.122*r();
   const wing=span*(.917+.12*r()),curl=.813+.39*r();
   const n=12;
   for(let j=0;j<=3;j++){
    const t=[0,.49,.854,1][j];
    for(let l=0;l<=n;l++){
     const u=2*l/n-1,a=at+arc*u*(.18+.38*t)+t*.31;
     const notch=(l%2===0?.004:.057)+r()*.047;
     const vein=.039*sin(9*u+at+.42*t)+.028*cos(u*16-at);
     const flare=.974-.267*u*u+.27*lean*u;
     const bend=t*t*curl;
     const d=root*(1-t)+wing*t*(.18+.966*bend)*flare
          +t*(vein*1.6+.081*sin(3*u+at))+.012;
     const y=-.342+(h+.342)*Math.sin(1.52*t)+
       t*(vein*1.54-.126*u*u+.12*lean*u+.056*sin(4*u+.5*at))-(j===3?notch:0);
     p.push(sin(a)*d,y,cos(a)*d);
     uv.push((u+1)*.26,t*(.96+.041*sin(at))+(j===3?.041:0));
     dye.push(shade*(j===3?1.159:j===2?1.07:.827)*(1+.091*sin(l*2.13+at)));
     if(j&&l){
      const a=p.length/3-1;
      ix.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
     }
    }
   }
   for(let j=0;j<n;j+=3){
    const a=begin+j,b=a+3*(n+1);
    soft.push(a,a+3,b,b,a+3,b+3)
   }
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size]of [['position',p,3],['uv',uv,2],['dye',dye,1]])
  g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.userData.pencil=soft;g.setIndex(ix);g.computeVertexNormals();
 return g
}

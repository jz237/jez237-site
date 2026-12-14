// A broken shrimp tail with a little flesh still attached.
// The narrow end sits between the two lips. Each overlapping plate
// has a rolled edge, a shell pigment and a shallow translucent tip.
import * as T from 'three';
import {v,unit,TAU,smooth,rng} from './base.js';
import {common,marine,lens} from './light.js';
import {frame} from './growth.js';

// Centre line in millimetres. Use this curve for the flesh and
// shell, and for the point grasped by a tentacle after release.
export function spine(x,out){
 if(x<=0)return out.set(0,x,0);
 if(x<=5)return out.set(.102*x*x,x-.031*x*x,-.023*x*x);
 const u=x-5;
 return out.set(2.55+1.02*u,4.225+.69*u-.036*u*u,-.575-.23*u+.071*u*u-.0037*u*u*u);
}
export function morsel(w){
 const pts=[],ink=[],marks=[],idx=[],nrm=[];
 const R=rng(7743);
 const colour=c=>new T.Color(c);
 const pale=colour(0xfcdcb0),pear=colour(0xfff7ca),joint=colour(0xd96c36);
 const red=colour(0xe94a19),orange=colour(0xff873b),tip=colour(0xffc669);
 const q=v(),s=v(),c=new T.Color(),a=v(),b=v(),n=v(),axis=v();
 function at(p,n,k,t,f,h){
   const i=pts.length/3;
   pts.push(p.x*.001,p.y*.001,p.z*.001);
   nrm.push(n.x,n.y,n.z);
   ink.push(k.r,k.g,k.b);marks.push(t,f,h);
   return i;
 }
 function link(j,last,N,closed=true){
    for(let k=0;k<N-Number(!closed);k++){
      const next=(k+1)%N;
      idx.push(j+k,last+k,j+next,j+next,last+k,last+next);
    }
 }
 // All these dimensions are in millimetres. The shell curves away
 // from the lip along the short axis, leaving the tail free to turn.
 function muscleRadius(x){
    const body=1.814*smooth(2.89,5.74,x)*(1.-.816*smooth(7.11,14.2,x));
    return (.998+body)*(1.-.269*smooth(7.8,14.8,x))*smooth(-3.37,-.93,x);
 }
 function ring(x,width,N,kind,t,open){
    const start=pts.length/3;
    spine(x,q);
    const [u,f]=frame(axis.subVectors(spine(x+.02,a),spine(x-.02,b)).normalize());
    for(let i=0;i<N;i++){
       const angle=open?(i/(N-1)-.5)*5.411:i/N*TAU;
       const cos=Math.cos(angle),sin=Math.sin(angle);
       n.copy(u).multiplyScalar(cos).addScaledVector(f,sin);
       const r=width*(1.+.097*sin*cos+.041*Math.sin(5*angle+.471*x)+.019*Math.cos(7.36*x-5.32*angle));
       s.copy(q).addScaledVector(n,r);
       if(open){
         const edge=smooth(.791,.981,t);
         const thread=Math.pow(Math.abs(Math.cos(4*angle)),6);
         s.addScaledVector(axis,-.483*(1.-.633*cos)*t+.214*thread+.192*Math.sin(3.1*angle-1.43*x)*t);
         c.copy(orange).lerp(red,.947*(1.-t)+.144*sin);
         c.lerp(pale,.037+.214*thread).lerp(tip,edge);
       }else{
         c.copy(pale).lerp(pear,.16+.296*Math.abs(sin)).multiplyScalar(.724+.171*cos+.131*Math.cos(8.*angle+x));
         c.lerp(red,.53*smooth(1.49,6.,x)+.09*Math.sin(3.*angle));
       }
       at(s,n,c,kind,t,.91+.09*Math.sin(8.*angle+1.27*x));
    }
    return start;
 }
 let last;
 const N=22;
 for(let j=0;j<=49;j++){
   const x=-3.39+j*(17.81/49);
   const r=muscleRadius(x)*(.12+.88*smooth(14.48,13.98,x));
   const i=ring(x,r,N,0,j/49,false);
   if(j)link(i,last,N);
   last=i;
 }
 for(let k=0;k<5;k++){
   for(let j=0;j<=11;j++){
      const t=j/11,x=2.644+2.169*k+t*2.913;
      const radius=muscleRadius(x)*(1.037+.202*smooth(.0,.496,t)-.052*smooth(.779,1.,t));
      const cur=ring(x,radius,N,1,t,true);
      if(j)link(cur,last,N,false);
      last=cur;
   }
 }
 // Two thin tail blades and a narrow central point.
 for(let k=-1;k<=1;k++){
    const len=k===0?6.84:6.19,width=k===0?1.097:1.41;
    for(let j=0;j<=16;j++){
       const t=j/16;
       const girth=width*(.069+.93*Math.pow(Math.abs(Math.sin(Math.PI*t)),.597));
       const x=12.24+t*len*(1.-.201*t);
       const p=spine(x,q);
       p.z+=k*(.176+3.14*t);
       p.y+=t*(1.136+.57*k*k);
       const offset=pts.length/3;
       for(let u=0;u<10;u++){
         const m=u/4.5-1;
         s.copy(p);s.z+=girth*m;s.y+=.267*m*m+.131*Math.sin(6.*m)*t;
         s.x-=k*m*.579*girth*t;
         n.set(.589,-.79,.197*m).normalize();
         c.copy(red).lerp(tip,.72*Math.abs(m)+.139*t);
         at(s,n,c,2,t,.714+.19*Math.cos(m*14.7));
       }
       if(j)link(offset,last,10,false);
       last=offset;
    }
 }
 for(let side of [-1,1])for(let j=0;j<13;j++){
    const x=R(3.,11.6),span=R(1.064,3.14),angle=R(.11,1.941);
    const base=spine(x,v()),index=pts.length/3;
    for(let k=0;k<=5;k++){
       const t=k/5,q=base.clone();
       q.y+=t*(2.363+1.21*Math.sin(t*2.44+angle));
       q.x+=span*t;
       q.z+=side*(.766+t*span*1.217);
       for(let l=-1;l<=1;l+=2){
          s.copy(q);s.x+=.116*l*(1.-t*.772);s.y-=.071*l;
          n.set(.79,.11,.29*side).normalize();
          at(s,n,c.copy(joint).lerp(pear,t),3,t,.872+.103*t);
       }
       if(k)link(index+2*k,index+2*k-2,2,false);
    }
 }
 const g=new T.BufferGeometry();
 for(const [name,values] of [['position',pts],['normal',nrm],['pigment',ink],['marks',marks]]){
    g.setAttribute(name,new T.Float32BufferAttribute(values,3));
 }
 g.setIndex(idx);
 const mesh=new T.Mesh(g,new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide,uniforms:{...w.U,shellInk:unit(w.U.coats?.value.carapace||w.U.stone.value)}}));
 mesh.frustumCulled=false;
 mesh.name='Shrimp tail • a mouthful';mesh.visible=false;
 w.fauna.add(mesh);
 return mesh;
}
const vertex=common+lens+/*glsl*/`
 attribute vec3 pigment,marks;
 varying vec3 P,N,food,layers,segment;
 void main(){
   vec3 p=position;
   float end=smoothstep(.007,.017,p.x);
   p.z+=.00127*sin(9.38*time-p.x*37.)*end;
   if(marks.x>2.5)p.z+=.00061*sin(14.19*time+p.y*157.)*marks.y;
   P=(modelMatrix*vec4(p,1.)).xyz;
   N=normalize(mat3(modelMatrix)*normal);
   food=pigment;layers=marks;segment=position*1000.;
   gl_Position=projectWet(P);
 }`;
const fragment=common+marine+/*glsl*/`
 uniform sampler2D shellInk;
 varying vec3 P,N,food,layers,segment;
 void main(){
   vec3 n=normalize(N),eye=normalize(cameraPosition-P);
   if(dot(n,eye)<.0)n=-n;
   float ao=.81+.179*layers.z;
   float fres=1.-abs(dot(n,eye));
   float glint=pow(sat(dot(n,normalize(eye+sun))),48.);
   vec2 st=segment.xz*.0394+segment.yx*vec2(.0348,.007)+vec2(.132,.389);
   vec3 coat=texture2D(shellInk,st).rgb;
   vec4 lobe=texture2D(stone,st*1.395);
   vec4 fleck=texture2D(stone,st*.563+.31);
   float row=.5+.5*cos(segment.z*5.166+segment.y*.42);
   float rough=smoothstep(.284,.679,coat.r+.23*lobe.b);
   float sweep=smoothstep(.036,.156,layers.y)*(1.-smoothstep(.721,.989,layers.y));
   float soft=1.-step(.5,layers.x);
   float joint=1.-smoothstep(.129,.411,layers.y);
   float red=smoothstep(.361,.741,lobe.g*.643+coat.r);
   vec3 hue=mix(food*vec3(1.,.687,.594),coat*1.179,.37);
   hue=mix(hue,vec3(.829,.071,.028),(.36+.178*row)*red*(1.-soft));
   hue+=vec3(.216,.178,.126)*rough+vec3(.256,.186,.116)*lobe.b*fleck.b;
   hue*=.768+.217*layers.z+.712*(fleck.g-.5);
   hue*=1.-(.715*joint+.139*(1.-sweep))*(1.-soft);
   float brush=smoothstep(.742,.996,layers.y);
   float stripe=1.-smoothstep(.018,.071,abs(layers.y-.847));
   hue+=vec3(.232,.161,.082)*(1.-soft)*(brush+stripe*.463);
   hue*=.873+.168*row+.337*(lobe.b-.5);
   hue*=mix(.714+.76*smoothstep(.0,2.8,segment.y),1.,1.-soft);
   hue*=.88+.13*smoothstep(0.,4.,segment.x);
   float rim=pow(fres,2.72);
   float sideLight=sat(dot(n,normalize(vec3(-1.,.53,-.42))));
   float ink=1.-smoothstep(.0,.287,layers.y+.127*(fleck.g-.5));
   hue=mix(hue,hue*vec3(.574,.362,.317),ink*(1.-soft));
   vec3 c=hue*illumination(P,n,ao,.273)*(.918+.315*sideLight)+day*(hue*vec3(.129,.072,.039)+.332*glint+.092*rim);
   c+=hue*vec3(.136,.083,.061)*day*sideLight;
   gl_FragColor=oceanColor(c,P);
 }`;

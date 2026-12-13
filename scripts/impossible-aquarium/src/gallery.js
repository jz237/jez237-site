import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {v,put,meshData,rng,floorY,up,unit} from './base.js';
import {common} from './light.js';
const vert=`
varying vec3 P,N;
varying vec4 trim;
uniform vec2 eyeSize;
attribute vec4 part;
void main(){
 P=position;N=normal;trim=part;
 trim.w*=.5*eyeSize.y*projectionMatrix[1][1];
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`;
const stoneLight=`
varying vec3 P,N;
float joints(vec2 p,vec2 widths){
 vec2 a=abs(fract(p/widths+.5)-.5)*widths;
 vec2 g=1.-smoothstep(vec2(.0),.006+fwidth(p)*.8,a);
 return max(g.x,g.y);
}
float skylight(vec3 p){
 vec2 q=p.xz-sun.xz*(p.y-24.)/sun.y;
 vec2 a=abs(q-vec2(-12.05,-6.35));
 float mask=1.-smoothstep(4.68,5.11,max(a.x,a.y*.83));
 float grate=smoothstep(.015,.07,abs(fract((q.y+.4)*.44)-.5));
 return mask*mix(.24,1.,grate);
}
vec3 shafts(vec3 c,vec3 p){
 vec3 view=p-cameraPosition;
 float distanceToEye=length(view);
 vec3 d=normalize(view);
 vec3 fog=mix(vec3(.006,.009,.016),vec3(.026,.053,.079),day);
 float h=smoothstep(-5.,17.,p.y);
 c+=fog*(.14+.62*h)*(1.-exp(-distanceToEye*.035));
 if(capture>.5)return c;
 // Haze caught between the slats of the single large roof opening.
 float ds=distanceToEye/10.;
 float dust=.5+.18*(hash(gl_FragCoord.xy)-.5),s=0.;
 for(int i=0;i<10;i++){
  vec3 x=cameraPosition+d*ds*(float(i)+dust);
  float w=smoothstep(-3.7,7.,x.y);
  vec2 a=x.xz-sun.xz*(x.y-24.)/sun.y;
  float b=1.-smoothstep(.4,5.75,abs(a.x+12.05));
  b*=1.-smoothstep(2.,6.,abs(a.y+6.35));
  float slit=pow(max(.0,cos((a.y+.4)*2.765)),6.);
  s+=b*(1.-.79*slit)*(.072+w*.8);
 }
 float angle=pow(max(.0,dot(d,sun)),4.);
 c+=vec3(1.,.85,.63)*skylightTint()*s*min(3.,ds)*(.005+angle*.12)*(day+moon*.214);
 return c;
}
`;
const stoneFragment=common+stoneLight+`
varying vec4 trim;
uniform float showTest;
// Integrate a narrow highlight over a finite footprint. Keeping its area
// approximately constant avoids a dotted line on the distant handrail.
float brassBand(float x,float scale,float spread){
   float w=1.+spread*scale*scale;
   return peak(x*scale*inversesqrt(w))*inversesqrt(w);
}
void main(){
 vec3 n=normalize(N);
 vec3 view=normalize(cameraPosition-P);
 vec2 st=abs(n.x)>.68?P.zy:abs(n.z)>.64?P.xy:P.xz;
 float x=trim.x;
 float ao=trim.y;
 float age=trim.z;
 vec4 pat=texture2D(stone,st*vec2(.125,.077)+age);
 vec4 flake=texture2D(stone,st*.67);
 float salt=texture2D(stone,st*vec2(.27,.012)+.63).g;
 float joint=joints(st+vec2(1.12,.2),vec2(3.,1.42));
 float pit=length((fract((st+.22)/vec2(1.5,.71))-.5)*vec2(1.5,.71));
 float holes=1.-smoothstep(.016,.024+length(fwidth(st))*.16,pit);
 vec3 base=mix(vec3(.33,.306,.265),vec3(.15,.179,.191),age);
 base*=.52+.33*pat.r+.29*flake.b+.15*pat.b+.22*(salt-.45);
 base*=1.-.38*joint-.52*holes;
 float upLight=sat((P.y+6.)*.061);
 float upBounce=max(.0,n.y);
 float edge=pow(max(0.,1.-dot(view,n)),3.);
 float light=skylight(P);
 float side=.08+.88*max(.0,dot(n,sun));
 float west=max(0.,-n.x);
 float fall=smoothstep(-6.23,-4.1,P.y);
 float occ=ao*(.47+.53*fall);
 vec3 ambient=vec3(.043,.068,.092)*(.13+upLight*1.17+.43*upBounce+.4*side);
 ambient+=vec3(.061,.044,.025)*(.66*west+upLight);
 // High slit that opens onto the landing. The jambs throw oblique shadows.
 float wedge=P.x+P.y*.66+(sun.x+.463)*19.;
 float window=smoothstep(9.,9.6,wedge)*(1.-smoothstep(19.4,20.,wedge))*smoothstep(.6,1.18,P.y);
 window*=smoothstep(0.,.25,abs(fract((wedge-9.1)*.28)-.5));
 float sill=smoothstep(-11.,-17.,P.z);
 window*=sill;
 vec3 warm=vec3(1.,.79,.51)*skylightTint();
 ambient*=mix(vec3(1.),vec3(1.54,.846,.697),amber);
 vec3 daylight=ambient*occ+warm*(light*side*2.6+window*(.15+.92*side)*.72)*ao;
 vec3 ca=vec3(.035,.235,.258);
 vec3 w=P;w.y*=1.35;
 float poolFall=exp(-.0069*dot(P.xz,P.xz)-.011*sq(w.y+3.));
 float painted=caustic(vec3(st.x-.4*P.z,st.y,st.y+P.x*.28)*.39);
 vec3 sheen=ca*poolFall*(1.+1.75*painted)*ao;
 float flight=clamp((rippleClock-4.35)*.36,0.,1.);
 float stripe=peak((P.y+5.5-27.*flight+1.9*pat.r-.65*P.x)*.81);
 float wave=peak((rippleClock-5.67)*.91)*3.25*stripe*smoothstep(.6,4.,P.x);
 sheen+=vec3(.54,.95,.96)*wave*(.32+painted);
 sheen+=ca*peak((P.y-2.1+P.x*.22)*.44)*panic*painted*.81;
 vec3 c=base*(daylight+sheen);
 c+=.009*edge*occ;
 c*=mix(vec3(.031,.052,.112),vec3(1.),day);
 c+=sheen*(.02+.17*glow)*ao;
 if(x>.5&&x<1.5){
    // Brass rail, thin specular lights grazing the cylindrical edges.
    vec3 r=reflect(-view,n);
    vec3 dx=dFdx(r),dy=dFdy(r);
    float footprint=min(1.,dot(dx,dx)+dot(dy,dy));
    float spread=.164*min(1.72,dx.y*dx.y+dy.y*dy.y);
    float streak=brassBand(r.y-.37,11.,spread)+.4*brassBand(r.y+.12,40.,spread);
    float power=1.+1.69*footprint;
    float shine=pow(sat(dot(r,sun)),19./power)*inversesqrt(power);
    float brightness=.032+side*.17+edge*.31+streak*.96+light*.22+shine*5.;
    if(trim.w>0.){
      float width=trim.w*gl_FragCoord.w;
      float blend=1.-smoothstep(.491,3.24,width);
      float mean=.184+side*.076+.22*light+.231*edge+.323*shine;
      brightness=mix(brightness,mean,.93*blend);
    }
    c=vec3(.78,.41,.12)*brightness;
    c*=.77+.46*flake.b;c*=.12+.63*day;
 }
 if(x>1.5&&x<2.5)c+=warm*(1.43+age*1.83)*(.28+.72*day);
 if(x>2.5&&x<3.5)c+=skylightTint()*mix(vec3(.34,.57,.92),vec3(1.,.94,.83),upLight)*(.04+day*age+moon*.162);
 if(x>3.5&&x<4.5)c*=.09;
 if(x>4.5)c+=base*mix(.21,1.21,step(.5,fract(P.y*.93)))*day;
 c=shafts(c,P);
 gl_FragColor=vec4(c*(1.-.941*reveal),distance(cameraPosition,P));
}`;

const basalt=common+stoneLight+`
uniform sampler2D mirror;
uniform mat4 mirrorVP;
uniform float showTest;
void main(){
 vec2 p=P.xz;
 float l=length(P-cameraPosition);
 vec3 view=normalize(cameraPosition-P);
 vec4 large=texture2D(stone,p*vec2(.11,.088));
 vec4 med=texture2D(stone,p*vec2(.69,.92));
 vec4 fine=texture2D(stone,p*vec2(3.3,4.6));
 float d=length(p);
 float seam=joints(p+vec2(.89,.23),vec2(3.1,2.03));
 float polish=.39+.45*large.r+.15*med.g;
 float spec=pow(1.-sat(view.y),4.);
 float poolRadial=length(p*.87-vec2(.56,-.32));
 float c=caustic(vec3(p.x+3.66,-3.7,p.y+2.44));
 float ca=caustic(vec3(p.x+3.52,-3.7,p.y+2.35));
 float seal=length(vec2(p.x-.06,p.y*.88));
 float inner=1.-smoothstep(.1,4.,seal);
 float impact=max(-1.,pearl);
 float front=d-impact*.714;
 float ring=impact>.0?peak(front*10.6)*exp(-impact*1.02)*cos(front*86.):.0;
 vec4 pr=mirrorVP*vec4(P,1.);
 vec2 uv=pr.xy/pr.w*.5+.5;
 vec2 wobble=(large.gb-.5)*.006+(med.rg-.5)*.008+(fine.ab-.5)*.003;
 wobble*=mix(.16,1.6,1.-inner)*(.64+spec);
 wobble*=1.-.8*reveal;
 float align=smoothstep(569.,574.,film)*(1.-smoothstep(579.,586.,film));
 wobble*=1.-.936*align;
 wobble+=p/(d+.001)*ring*.143;
 vec2 err=vec2(.00049,.0036)*(.24+1.-inner)*(1.-.95*align);
 vec4 ref=texture2D(mirror,clamp(uv+wobble,.001,.999));
 vec3 refl=(ref.rgb*.52+.24*(texture2D(mirror,clamp(uv+wobble+err,.001,.999)).rgb+
                                      texture2D(mirror,clamp(uv+wobble-err,.001,.999)).rgb));
 float m=step(.0,pr.w)*smoothstep(.0,.018,min(uv.x,1.-uv.x))*smoothstep(.0,.029,min(uv.y,1.-uv.y));
 vec3 b=vec3(.019,.024,.027)*(.35+large.x*.78+.23*med.g);
 vec2 shadeCenter=-sun.xz/sun.y*6.19;
 float shadow=1.-smoothstep(3.95,6.2,length(p-shadeCenter));
 float sunlit=skylight(P)*(1.-shadow*.98);
 float shines=sat(.38*skylight(P+vec3(.16,0.,.13))+.62*sunlit);
 b*=.38+.55*large.b+shines*vec3(3.6,3.,2.2)*skylightTint();
 float focus=exp(-.054*sq(poolRadial-3.1));
 float spangle=pow(max(.006,c+.13*ca),1.63);
 vec3 bent=vec3(.009,.113,.17)*(.23+.32*c);
 bent+=vec3(.053,.218,.216)*spangle*max(.0,1.-.29*large.r);
 float sunspot=peak(.3*(p.x-shadeCenter.x))*peak(.32*(p.y-shadeCenter.y));
 vec3 floorBeam=vec3(.73,.63,.41)*sunspot*skylightTint();
 b+=focus*(.16+.84*smoothstep(.46,2.9,seal))*((.39+.19*large.g)*bent+floorBeam*(.087+.027*spangle));
 b+=vec3(.017,.053,.061)*focus*(abs(ring)+.17);
 b+=vec3(.036,.055,.047)*shines*med.g;
 b*=mix(vec3(.013,.057,.092),vec3(1.),day);
 b+=vec3(.029,.124,.19)*focus*glow*spangle;
 b+=vec3(.012,.038,.092)*moon*shines*(.32+.66*med.g);
 float amount=m*mix(.21,.91,spec)*polish*(1.-.62*seam);
 amount=mix(amount,.94*m,inner*.76);
 amount=mix(amount,.997*m,align);
 b*=1.-.961*align;
 b*=1.-.975*reveal;
 b+=refl*amount;
 b*=1.-.39*seam*(1.-align);
 b+=vec3(.08,.52,.54)*max(.0,ring)*.46;
 b=shafts(b,P);
 gl_FragColor=vec4(b,mix(l,max(l,ref.a),m*max(inner,reveal)*.99));
}`;

export function gallery(U,air,test){
 const rng0=rng(25);
 const pos=[],norm=[],info=[],indices=[];
 function add(g,loc,type,ao,shade,rot,radius=0){
   if(rot)g.applyQuaternion(rot);g.translate(...loc);
   const o=pos.length/3;
   pos.push(...g.attributes.position.array);norm.push(...g.attributes.normal.array);
   for(let i=0;i<g.attributes.position.count;i++)info.push(type,ao,shade,radius);
   if(g.index)for(const j of g.index.array)indices.push(o+j);
   else for(let i=0;i<g.attributes.position.count;i++)indices.push(o+i);
   g.dispose();
 }
 function block(x,y,z,w,h,d,type=0,ao=1,shade=.58,bevel=0){
   let g=bevel?new RoundedBoxGeometry(w,h,d,1,bevel):new T.BoxGeometry(w,h,d);
   add(g,[x,y,z],type,ao,shade);
 }
 function rail(a,b,r,t=1){
   const x=v(...a),y=v(...b),d=y.clone().sub(x);
   add(new T.CylinderGeometry(r,r,d.length(),12),x.lerp(y,.5).toArray(),t,1,.76,new T.Quaternion().setFromUnitVectors(up,d.normalize()),r);
 }
 const y=floorY;
 block(0,9,-23.5,39,31,1,0,.79,.47);
 block(0,9,29.5,39,31,1,0,.68,.5);
 block(-19.35,9,2,.7,31,56,0,.61,.74);
 block(19.35,9,2,.7,31,56,0,.73,.40);
 block(0,24.7,2,39,1,56,0,.45,.8);
 block(-12.,24.,-6.35,9.7,.25,11.7,3,1,9.);
 for(let k=0;k<6;k++)block(-12,23.67,-12+k*2.25,10.4,.58,.115,4);
 block(-17.01,23.1,-6.35,.43,1.94,12.5);
 block(-7.02,23.1,-6.35,.43,1.94,12.5);
 if(test){
   block(-1.2,6.1,-12.,3.,24.6,2.1,5,1,.5,.045);
 }else{
   // Split levels in poured stone. The tall fins screen the far wall.
   for(const side of [-1,1]){
     const z=side>0?25.28:-19.4;
     block(0,1.94,z,38,.53,4.1,0,.54,.83,.041);
     block(0,2.71,z+1.22*side,38,1.04,1.62,0,.86,.73,.035);
     block(0,1.46,z-1.54*side,37.9,.047,.09,2,.75,1);
     block(0,1.36,z-2*side,37.98,.19,.29,4);
     block(0,9.86,z,38,.48,3.1,0,.45,.67);
     block(0,10.21,z-1.34*side,38,.38,.42,4);
     block(0,16.8,z,38,.44,3.1,0,.48,.74);
     for(let i=-4;i<=4;i++){
       let x=i*4.18+.58;
       block(x,8.92,z-2.3*side,1.34,30.24,2.32,0,1,rng0(.37,.82),.064);
       block(x-.61,8.92,z-3.51*side,.16,30.24,.23,0,.92,.48,.025);
       block(x+.56,8.92,z-3.49*side,.17,30.24,.24,0,.85,.51,.022);
       block(x-.88,y+.091,z-2.6*side,.14,.18,1.79,1);
       block(x-.82,y+.12,z-3.48*side,.21,.044,.24,2);
       if(i!==0)block(x-.36,y+1.19,z-3.48*side,.027,1.42,.05,2,.91,.03);
       if(i<4){
         for(let k=1;k<=6;k++){
           block(x+.68+k*.403,12.93,z+.23*side,.083,21.9,.65,0,.81,.5);
         }
         if(i===-2||i===-1||i===0){
           block(x+2.15,16.,side*22.54,2.63,13.6,.21,3,1,2.7);
         }
       }
     }
   }
   for(const sign of [-1,1]){
     block(17.7*sign,1.94,0,2.6,.51,35,0,.48,.7);
     block(17.5*sign,9.92,0,3.,.51,35,0,.48,.7);
     for(let i=-3;i<=3;i++){
       const z=i*5.06;
       block(15.8*sign,9,z,2.2,30.37,1.43,0,.65,.63,.055);
       for(let k=0;k<4;k++)block((15.9-k*.24)*sign,8.95,z+.85,.16,30.32,.2,0,.91,.46);
       if(i<3)block(18.6*sign,11,z+1.85,.08,18.,.21,3,1,1.35);
     }
   }
   // The west stair turns away. Each tread has a rounded, worn lip.
   for(const side of [-1,1]){
     const x=side*12.94,width=3.38;const count=46;
     const dz=.337,dh=8.15/count;
     const z0=side>0?3.2:-1.1;
     for(let i=0;i<count;i++){
       const top=y+(i+1)*dh;
       let z=z0-i*dz;
       block(x,(top+y)*.5,z,width,top-y,dz,0,.74,.38,0);
       block(x,top-.039,z+.014,width+.022,.078,dz+.038,0,.94,rng0(.14,.56),.016);
       if(i%4===0)block(x-side*1.54,top-.096,z+dz*.5,.19,.029,.025,2);
     }
     for(const off of [-1.54,1.54]){
       let a=x+off;
       for(let j=0;j<=45;j+=3){
         let b=z0-j*dz,l=y+(j+1)*dh;
         rail([a,l,b],[a,l+.951,b],.021);rail([a,l,b],[a,l+.09,b],.046);
       }
       for(const [h,r] of [[.45,.015],[.95,.039]])rail([a,y+dh+h,z0],[a,y+46*dh+h,z0-45*dz],r);
       rail([a,y+dh+.95,z0+.4],[a,y+dh+.95,z0],.039);
     }
     for(let i=0;i<6;i++){
       const x=side*(16.4-i*.42);
       block(x,y+.071*(6-i),8.,.43,.142*(6-i),14.6,0,1,.41,.022);
     }
   }
 }
 const walls=put(air,meshData(pos,indices,norm,null,{part:[info,4]}),new T.ShaderMaterial({uniforms:U,vertexShader:vert,fragmentShader:stoneFragment}),'The gallery');
 const g=new T.PlaneGeometry(41,60);
 g.rotateX(-Math.PI/2);g.translate(0,y,0);g.setAttribute('part',new T.BufferAttribute(new Float32Array(16),4));
 const floor=put(air,g,new T.ShaderMaterial({uniforms:U,vertexShader:vert,fragmentShader:basalt}),'Rain polished basalt');
 return {walls,floor};
}

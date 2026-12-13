// A mould, not a second character. A negative distance field keeps the webs
// between the fingers, the underarms and the two legs from folding through one
// another when the mould closes. Height and stretch live in material space.
import {T,mesh,U,common,PI,clamp,mix,smooth,bell,sin,cos} from './core.js'
function pocketDistance(x,y){
 const soft=(a,b,k)=>{
   const h=Math.max(k-Math.abs(a-b),0)/k
   return Math.min(a,b)-h*h*k*.25
 }
 const segment=(ax,ay,bx,by,r1,r2)=>{
   const u=bx-ax,v=by-ay,w=x-ax,z=y-ay
   let q=clamp((w*u+z*v)/(u*u+v*v))
   return Math.sqrt((w-q*u)**2+(z-q*v)**2)-mix(r1,r2,q)
 }
 // Intentional lean, one shoulder raised. Every dimension is in station metres.
 let d=Math.sqrt(((x-.020)*1.23)**2+(y-.795)**2)-.151
 const join=(a,b,c,e,r,s,k)=>d=soft(d,segment(a,b,c,e,r,s),k)
 join(.021,.735,-.001,.558,.082,.072,.028)
 join(.005,.445,-.021,.067,.213,.151,.060)
 join(-.02,.092,-.012,-.087,.154,.186,.038)
 for(let sign of [-1,1]){
   let r=sign>0?.026:-.01
   join(.013,.535,.234*sign,.512+r,.091,.092,.046)
   join(.234*sign,.509+r,.314*sign,.226+r,.086,.059,.030)
   join(.314*sign,.237+r,.398*sign,-.021+r,.062,.039,.019)
   join(.398*sign,-.023+r,.427*sign,-.110+r,.043,.041,.019)
   for(let i=0;i<4;i++)join(sign*(.396+.018*i),-.100+r,sign*(.404+.024*i),r-.180-.024*sin(i*.98+.35),.0115,.0095,.005)
   join(.379*sign,-.050+r,.354*sign,-.128+r,.021,.013,.013)
   join(.1*sign-.013,-.08,.126*sign,-.468,.112,.067,.043)
   join(.126*sign,-.466,.149*sign,-.807,.07,.041,.019)
   join(.149*sign,-.786,.172*sign,-.891,.043,.055,.012)
   join(.164*sign,-.888,.218*sign,-.903,.051,.033,.022)
 }
 return d
}
function cast(){
 const nx=352,ny=294,g=new T.PlaneGeometry(1,1,nx,ny),p=g.attributes.position,dist=new Float32Array(p.count)
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   let u=i/nx*2-1,v=j/ny*2-1
   let x=.968*u+.947*u**5,y=.087+1.315*v+.338*v**5
   let d=pocketDistance(x,y),a=Math.atan2(y+.031,x+.025)
   let strain=sin(34*x+11*y+2*sin(y*13))+cos(52*y-27*x+sin(23*x))
   d+=.0017*strain+.0016*sin(44*x-23*y)
   let edge=smooth(-.028,.048,d),radius=Math.sqrt((.905*x)**2+(y-.13)**2)
   let q=1.-smooth(-.068,.024,d)
   let lip=bell(d,.039,.026),flange=bell(d,.127,.052)
   let z=.108+.099*smooth(.4,1.39,radius)
   z+=q*(.28+.36*smooth(.0,.167,-d))+.052*bell(d,.078,.027)-.062*lip-.032*flange
   z+=(.012*cos(31.*d+2.1*sin(7*a))+.018*cos(16*a+.37*sin(14*d))+.012*sin(23*y-9*x+1.1*sin(13*x)))*edge
   z+=.011*strain+.005*sin(67*y-49*x+3*sin(21*x+22*y))
   z+=.012*bell(d,.282,.31)*sin(73*d+1.31*sin(16*a+8*d)+strain*.31)
   let k=j*(nx+1)+i;p.setXYZ(k,x,y,z);dist[k]=d
 }
 g.setAttribute('contour',new T.BufferAttribute(dist,1))
 g.computeVertexNormals();return g
}
export function impression(parent,u,print){
 const params={...u,...U({print,seal:0,twist:0,respire:0,impact:0,ringAge:20})}
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:params,
 vertexShader:`
   attribute float contour;
   uniform float seal,twist,respire,time,impact,ringAge;
   varying vec3 P,S,N;varying float d,bruise;
   void main(){
    S=position;d=contour;
    vec3 p=S;
    float chest=exp(-pow(abs(p.y-.29)*2.7,2.));
    float reach=exp(-pow(abs(p.x)*1.58,4.))*(1.-smoothstep(.91,1.30,abs(p.y)));
    float diaphragm=reach*(.48+.42*chest);
    float wave=length((p.xy-vec2(.056,.32))*vec2(1.,.86))-ringAge*1.37;
    bruise=impact*exp(-wave*wave*58.);
    p.z-=.056*bruise;
    p.z+=diaphragm*respire*(.63+chest);
    p.x+=respire*.67*diaphragm*sign(p.x)*smoothstep(.0,.16,abs(p.x));
    p.x-=twist*reach*(.11+.22*p.z+.06*chest);
    p.z+=twist*S.x*reach*.37;
    float zip=seal*(1.-smoothstep(.99,1.26,abs(S.y)));
    float take=(1.-smoothstep(.51,1.16,abs(S.x)))*zip;
    p.x*=1.-.987*take;
    p.y+=.026*take*sin(4.*S.y);
    p.z+=take*(.067-.5*p.z+.034*sin(39.*S.y+6.*S.x));
    p.z+=.009*sin(4.*S.y+time*1.17+7.*S.x)*(1.-take);
    N=mat3(modelMatrix)*normal;
    P=(modelMatrix*vec4(p,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
   }`,
 fragmentShader:`
  ${common}
  varying vec3 P,S,N;varying float d,bruise;
  uniform sampler2D print;
  uniform float seal,twist,respire;
  void main(){
    vec3 v=normalize(cameraPosition-P);
    vec3 n=normalize(N),face=normalize(cross(dFdx(P),dFdy(P)));
    if(dot(face,v)<0.)face=-face;
    if(dot(n,v)<0.)n=-n;
    n=normalize(mix(n,face,.118+.76*seal+.08*twist));
    vec2 anchor=S.xy+vec2(.041*sin(4.*S.y),.037*cos(7.*S.x))+.197*S.z;
    vec2 uv=anchor*vec2(.54,.75)+vec2(.17,.48);
    vec3 a=texture2D(mapBio,uv).rgb;
    vec3 b=texture2D(mapBio,uv*2.9+vec2(.22,.078)).rgb;
    vec3 f=texture2D(mapBio,vec2(uv.y,-uv.x)*7.2).rgb;
    float capillary=sat(.83*a.r+.41*b.r+.19*f.r);
    float fleck=noise(anchor*117.+b.gb)+noise(uv*483.)*.41;
    float living=noise(uv*9.+.26*b.gb);
    float q=1.-smoothstep(-.046,.046,d);
    float wound=1.-smoothstep(-.017,.099,d);
    float lip=peak((d-.036)*40.);
    float band=peak((d-.091)*43.);
    float radial=atan(S.y-.12,S.x);
    float wrinkle=sin(193.*d+2.8*sin(7.*radial+1.9*living)+4.3*living);
    float cord=pow(sat(.5+.5*sin(66.*d+2.*sin(13.*radial)+3.14*living)),7.);
    vec2 tip=vec2(S.x*1.97+.12*(S.z-.4),S.y*.8+.07*sin(6.*S.x))+.5;
    float printCurve=texture2D(print,tip).r;
    float alv=peak((d-.205)*3.4);
    vec3 viscera=mix(vec3(.189,.125,.076),vec3(.345,.287,.206),living);
    viscera=mix(viscera,vec3(.065,.015,.010),.36*band+.29*cord*alv+.19*f.b+.25*a.b);
    viscera=mix(viscera,vec3(.211,.042,.024),wound*.83);
    viscera=mix(viscera,vec3(.135,.031,.021),q);
    viscera=mix(viscera,vec3(.061,.007,.004),capillary*(1.-.43*lip));
    viscera*=.51+.19*a.g+.14*f.g+.20*fleck+.098*wrinkle*alv+.17*b.g+.17*lip;
    viscera+=vec3(.041,.018,.007)*b.r*living;
    viscera+=vec3(.098,.054,.029)*lip;
    float glaze=pow(sat(.15+.33*f.g+.24*a.g+.29*living+.4*lip),2.);
    n=normalize(n+(b.gbr-.25)*.068+(f.bgr-.21)*.061+vec3(.054*wrinkle*alv,.021*fleck,.018));
    float ao=(.57+.43*smoothstep(-.002,.072,d))*(1.-.32*band);
    float core=1.-smoothstep(-.102,-.006,d);
    ao*=1.-.88*core;
    vec3 L=normalize(lamp-P);
    float falloff=1.-.86*smoothstep(.83,1.42,length(vec2(S.x*.89,S.y-.14)));
    vec3 cold=vec3(.147,.211,.259)*(1.+.41*white);
    vec3 lampLight=vec3(1.,.846,.709)*(sat(dot(n,L))*.48+.10)*lit;
    vec3 warm=vec3(.83,.36,.185)*.30*sat(dot(n,normalize(vec3(-.76,.71,3.92)-P)));
    vec3 color=viscera*(cold+lampLight+warm)*ao;
    vec3 refl=reflect(-v,n);
    color+=glint(P,n,v,.044)*(.09+.34*glaze)*ao;
    color+=textureCube(env,vec3(-refl.x,refl.yz)).rgb*(.047+.13*pow(1.-sat(dot(n,v)),3.))*ao;
    color+=vec3(.56,.43,.30)*pow(sat(dot(refl,normalize(vec3(-.76,.71,3.92)-P))),141.)*glaze*ao*.58;
    color+=vec3(.121,.027,.009)*(pulse*.65+bruise*1.8)*(.58*capillary+.22*lip+.6*band)*ao;
    color+=vec3(.048,.016,.004)*printCurve*q*(.25+.41*q+.62*bruise)*(.23+.77*living);
    color+=vec3(.031,.007,.004)*peak((d+.047)*44.)*sat(dot(v,n));
    color*=falloff*(1.-.68*seal*peak((P.x-.002)*59.));
    gl_FragColor=vec4(color,1.);
  }`})
 const pouch=mesh(parent,cast(),mat)
 pouch.frustumCulled=false
 return {pouch,update(s){
   let cue=s.answer??582
   let elapsed=s.f-(s.f>=cue?cue:s.f>=574?574:571.87)
   params.impact.value=elapsed>=0?Math.exp(-elapsed*3.32):0
   params.ringAge.value=elapsed
   params.seal.value=s.collapse;params.twist.value=s.refuse
   params.respire.value=.023*sin(s.t*1.28+sin(s.t*.923))+.016*s.beats[1]+.013*s.beats[2]
 }}
}

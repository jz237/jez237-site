// Full-screen passes of the deferred renderer.
import { COMMON, VOLUME, LIGHTS } from './glsl.js';
const IN = 'in vec2 vUv; layout(location=0) out vec4 o0;\n';
export const GI = COMMON + VOLUME + IN + /* glsl */`
uniform sampler3D tStatic; uniform sampler2D tLights; uniform int uLightN; uniform vec3 uGlow; uniform vec4 uLiquid; uniform vec3 uLiqGlow; uniform float uGiKeep; uniform vec4 uLampHit[6]; uniform vec3 uLampHitC;
vec3 cell(vec3 c){vec2 t=vec2(mod(c.y,uGiT.x),floor(c.y/uGiT.x));return texelFetch(tGi,ivec2(t*uGiN.xz+c.xz),0).rgb;}
void main(){vec2 px=floor(gl_FragCoord.xy),t=floor(px/uGiN.xz);vec3 c=vec3(px.x-t.x*uGiN.x,t.x+t.y*uGiT.x,px.y-t.y*uGiN.z);if(c.y>=uGiN.y){o0=vec4(0);return;}
 float g=uGiS.x;vec3 p=uVolO+(c+.5)*uGiS;float s=sdf(p);if(s<-g*1.1){o0=vec4(0.);return;}
 vec3 sum=vec3(0.);float ws=0.;for(int a=0;a<3;a++)for(float d=-1.;d<2.;d+=2.){vec3 o=vec3(0.);o[a]=d;vec3 q=c+o;if(q[a]<0.||q[a]>=uGiN[a])continue;float v=smoothstep(-.42*g,.12*g,min(sdf(p+o*uGiS*.5),sdf(p+o*uGiS)));sum+=cell(q)*v;ws+=v;}
 vec3 L=sum/6.*uGiKeep+ (6.-ws)/6.*cell(c)*.62; // light meeting rock is part absorbed, part returned
 vec4 I4=texelFetch(tStatic,ivec3(c),0);vec3 I=I4.rgb; // alpha: how much a room with its own glow replaces the hollow's
 for(int i=0;i<uLightN;i++){vec4 a=texelFetch(tLights,ivec2(i,0),0);vec3 d=p-a.xyz;float q=dot(d,d)/(g*g);if(q<4.)I+=texelFetch(tLights,ivec2(i,1),0).rgb*exp(-q*1.5)*.0075;}
 for(int i=0;i<6;i++){vec3 d=p-uLampHit[i].xyz;float q=dot(d,d)/(g*g);if(q<5.)I+=uLampHitC*uLampHit[i].w*exp(-q*1.2);}
 I+=uGlow*.0035*(1.-I4.a)*smoothstep(g,0.,abs(s))*step(.55,vnoise(p*.03+20.));
 I+=uLiqGlow*uLiquid.y*smoothstep(g*1.1,0.,abs(p.y-uLiquid.x));
 I+=waveAt(p)*.10*smoothstep(g*2.2,0.,abs(s)); vec3 r=(L+I)*smoothstep(-1.1*g,-.1*g,s); o0=vec4(min(sane(r),vec3(60.)),1.);}`;

export const LIGHT = COMMON + VOLUME + LIGHTS + IN + /* glsl */`
uniform sampler2D tG0,tG1,tG2,tDepth,tHist; uniform mat4 uInvVP,uVP,uPrevVP; uniform vec3 uEye,uFog; uniform vec2 uRes; uniform float uFrame,uTime,uFogD,uSSR,uAO,uExposurePrev; uniform vec4 uLiquid; uniform vec3 uLiqCol;
vec3 wpos(vec2 uv,float z){vec4 h=uInvVP*vec4(vec3(uv,z)*2.-1.,1.);return h.xyz/h.w;}
float D(float a,float nh){float q=nh*nh*(a*a-1.)+1.;return a*a/(PI*q*q+1e-6);}
vec3 brdf(vec3 N,vec3 V,vec3 L,vec3 dif,vec3 f0,float r,float sss,float sh){float nl=dot(N,L);float w=sss*.55;float dl=sat((nl+w)/((1.+w)*(1.+w)));if(dl<=0.)return vec3(0.);vec3 H=normalize(V+L);float nh=sat(dot(N,H)),nv=sat(dot(N,V))+1e-3,lh=sat(dot(L,H)),a=r*r,k=a*.5+.02;nl=sat(nl);float vis=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k));vec3 F=f0+(1.-f0)*pow(1.-lh,5.);return dif*dl*.318+F*min(D(max(a,.004),nh)*vis,80.)*nl;}
vec4 ssr(vec3 p,vec3 r,float j){vec3 q=p+r*.25;float st=.55;q+=r*st*j;for(int i=0;i<22;i++){vec4 h=uVP*vec4(q,1.);if(h.w<=0.)break;vec2 u=h.xy/h.w*.5+.5;if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))break;float d=texture(tG2,u).a,z=distance(q,uEye);if(d>0.&&z>d&&z-d<st*1.6+.6){vec4 ph=uPrevVP*vec4(q,1.);vec2 pu=ph.xy/ph.w*.5+.5;vec2 e=smoothstep(vec2(0.),vec2(.12),pu)*smoothstep(vec2(1.),vec2(.88),pu);return vec4(min(texture(tHist,pu).rgb,vec3(30.)),e.x*e.y);}st*=1.17;q+=r*st;}return vec4(0.);}
void main(){vec2 uv=vUv;float z=texture(tDepth,uv).r;vec4 a=texture(tG0,uv),b=texture(tG1,uv),c=texture(tG2,uv);if(z>=1.){o0=vec4(uFog*.5,1.);return;}
 vec3 P=wpos(uv,z),N=octD(b.xy),V=normalize(uEye-P);float R=b.z,sss=b.w,M=a.a,dist=c.a;vec3 al=a.rgb*a.rgb;vec3 dif=al*(1.-M),f0=mix(vec3(.04),al,M);float nv=sat(dot(N,V));
 float j=fract(ign(gl_FragCoord.xy)+uFrame*.61803);
 // occlusion: the distance volume for big shapes, the screen for small ones
 float ao=1.;{float s=0.;for(float i=1.;i<4.;i++){float t=i*i*.9;s+=sat(sdf(P+N*t)/t)/3.;}ao=dist<2.2?1.:mix(.12,1.,s*s*(1.6-.6*s));}
 if(uAO>0.){float o=0.;float rd=clamp(1.3/dist,.004,.13);for(float i=0.;i<uAO;i++){float t=(i+j)/uAO,an=t*17.+j*6.28;vec2 u=uv+vec2(cos(an),sin(an)*uRes.x/uRes.y)*rd*sqrt(t);float zz=texture(tDepth,u).r;vec3 d=wpos(u,zz)-P;float l2=dot(d,d);o+=max(0.,dot(d,N)-.02-.004*dist)/(l2+.05)*step(l2,3.);}ao*=1./(1.+o*2.2/uAO);}
 vec3 col=c.rgb;
 vec3 gi=giN(P,N);col+=dif*gi*ao*1.15; if(sss>0.)col+=al*sss*giAt(P-N*2.5)*.9;
 // glossy bounce: walk the distance field along the reflection and read the light volume where it lands
 vec3 rr=reflect(-V,N);rr=normalize(mix(rr,N,R*R*.7));float t=1.;for(int i=0;i<4;i++)t+=clamp(sdf(P+rr*t),.4,16.);vec3 sp=giAt(P+rr*max(t-uGiS.x*.5,1.))*1.15;float occ=sat(ao+.15);
 if(uSSR>0.&&R<.42&&dist>2.2){vec4 s=ssr(P,normalize(rr+(h33(vec3(gl_FragCoord.xy,uFrame))-.5)*R*.35),j);sp=mix(sp,s.rgb,s.a*smoothstep(.42,.2,R));}
 vec3 F=f0+(max(vec3(1.-R),f0)-f0)*pow(1.-nv,5.);col+=sp*F*occ*mix(1.,.55,R);
 // the lantern
 {vec3 l=uLampPos.xyz-P;float d2=dot(l,l),d=sqrt(d2);l/=max(d,1e-3);float at=falloff(d2,uLampPos.w)*lampCone(l)*(d2+1.)/(d2*.6+130.);if(at>1e-4&&dist>2.2){float sh=dot(N,l)>-sss*.55?softShadow(P+N*.55,l,d-1.2,7.,uShadowSteps,j):0.;
  if(uAO>0.&&sh>0.){for(float i=1.;i<7.;i++){vec3 q=P+N*.05+l*(i-.5+j*.5)*.16*(1.+dist*.02);vec4 h=uVP*vec4(q,1.);vec2 u=h.xy/h.w*.5+.5;float dd=texture(tG2,u).a,zz=distance(q,uEye);if(dd>2.2&&zz>dd+.04&&zz<dd+.7){sh*=.35;break;}}}
  col+=uLampCol*at*sh*brdf(N,V,l,dif,f0,R,sss,sh);}else if(dist<=2.2)col+=al*.02*uLampCol/60.;}
 ivec2 tl;int n=tileCount(uv,tl);for(int i=0;i<n;i++){Light L=getLight(tileLight(tl,i));vec3 l=L.pos-P;float d2=dot(l,l);if(d2>L.rad*L.rad)continue;float d=sqrt(d2);l/=max(d,1e-3);float at=falloff(d2,L.rad);float sh=1.;if(L.flags>.5&&uShadowSteps>9.)sh=softShadow(P+N*.5,l,d-.9,5.,9.,j);if(sh>0.)col+=L.col*at*sh*brdf(N,V,l,dif,f0,R,sss,sh);if(sss>0.)col+=L.col*at*al*sss*.10*exp(-max(0.,-sdf(P+l*2.))*.5);}
 if(dist>2.2){vec3 wv=waveAt(P);col+=wv*al*(.5+.9*(1.-ao))+wv*.10*pow(1.-nv,2.);}
 // caustics and murk near the liquid
 if(uLiquid.z>.5&&uLiquid.z<1.5){float below=uLiquid.x-P.y;vec2 q=P.xz*.22;float ca=0.;for(float i=0.;i<3.;i++){q+=vec2(sin(q.y*1.7+uTime*.5+i),cos(q.x*1.9-uTime*.43+i))*.55;ca+=1./(.15+abs(sin(q.x+q.y)));}ca=pow(ca*.16,3.);float k=below>0.?exp(-below*.05):.6*exp(below*.12);col+=al*uLiqCol*ca*k*sat(N.y*.5+.6)*(giAt(P)*3.+.05);}
 o0=vec4(min(sane(col),vec3(200.)),1.);}`;

export const VOL = COMMON + VOLUME + LIGHTS + IN + /* glsl */`
uniform sampler2D tDepth,tG2; uniform mat4 uInvVP; uniform vec3 uEye,uFog; uniform float uFrame,uTime,uFogD,uSteps,uBeat,uBass,uMurk; uniform vec4 uLiquid; uniform vec3 uLiqCol,uLiqGlow; uniform sampler3D tAir; uniform float uAirOn;
void main(){float dist=texture(tG2,vUv).a;if(dist<=0.)dist=220.;vec4 h=uInvVP*vec4(vUv*2.-1.,1.,1.);vec3 rd=normalize(h.xyz/h.w-uEye);
 float mx=min(dist,170.),j=fract(ign(gl_FragCoord.xy)+uFrame*.61803);vec3 S=vec3(0.);float T=1.,t0=0.;bool under=uLiquid.z>.5&&uEye.y<uLiquid.x;
 for(float i=0.;i<uSteps;i++){float t1=mx*pow((i+1.)/uSteps,1.7),dt=t1-t0,t=t0+dt*j;vec3 p=uEye+rd*t;t0=t1;float s=sdf(p);if(s<-.6)continue;
  float n=vnoise(p*.045+vec3(0.,-uTime*.05,uTime*.03))*.65+vnoise(p*.13+vec3(uTime*.08,0.,0.))*.35;float fd=uFogD;vec3 tint=vec3(1.),haze=uFog*.06;if(uAirOn>.5){vec4 ar=texture(tAir,(p-uVolO)/(uGiS*uGiN));ar*=ar;fd=ar.a*.05;haze=ar.rgb*.12;tint=mix(vec3(1.),ar.rgb/(max(ar.r,max(ar.g,ar.b))+1e-4),.3);} // each room has its own air, seen from outside as well
  float d=fd*(.25+1.7*n*n*1.6);d+=fd*1.3*exp(-max(s,0.)*.45)*n; if(uLiquid.z>.5){float q=p.y-uLiquid.x;d+=uFogD*(uLiquid.z>1.5?3.:2.)*exp(-max(q,0.)*.16)*step(0.,q)*n;if(q<0.&&uLiquid.z<1.5)d+=uMurk;}
  vec3 L=giAt(p)*.85*tint+haze+waveAt(p)*.35; vec3 l=uLampPos.xyz-p;float d2=dot(l,l),ld=sqrt(d2);l/=max(ld,.01);float at=falloff(d2,uLampPos.w)*lampCone(l)*(d2+1.)/(d2*.6+130.);if(at>1e-4){float sh=1.,q=1.;for(int k=0;k<4;k++){float hh=sdf(p+l*q);if(hh<0.){sh=0.;break;}q+=max(hh,1.);if(q>ld-1.)break;}float ph=.35+.9*pow(sat(dot(-l,-rd)*.5+.5),6.);L+=uLampCol*at*sh*ph*.011;}
  if(under&&uLiquid.z<1.5)L=L*uLiqCol*6.+uLiqGlow*.02;
  float a=exp(-d*dt);S+=T*(1.-a)*L;T*=a;if(T<.02)break;}
 ivec2 tl;int n=tileCount(vUv,tl);for(int i=0;i<n;i++){Light L=getLight(tileLight(tl,i));vec3 q=uEye-L.pos;float b=-dot(rd,q),c=dot(q,q)+1.2,hh=sqrt(max(c-b*b,.05));if(hh>L.rad)continue;float I=(atan((mx-b)/hh)+atan(b/hh))/hh;float w=1.-hh*hh/(L.rad*L.rad);S+=L.col*max(I,0.)*w*w*uFogD*.075*exp(-uFogD*max(b,0.)*.8);}
 o0=vec4(min(sane(S),vec3(60.)),sane(T));}`;

export const COMP = COMMON + IN + /* glsl */`
uniform sampler2D tLit,tVol,tG2; uniform vec2 uVolRes;
void main(){vec2 px=1./uVolRes;float d=texture(tG2,vUv).a;vec4 s=vec4(0.);float w=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 u=vUv+vec2(x,y)*px*.85;float q=exp(-abs(texture(tG2,u).a-d)*.25/(1.+d*.05))+.001;q*=x==0&&y==0?1.6:1.;s+=sane(texture(tVol,u))*q;w+=q;}s/=w;o0=vec4(sane(texture(tLit,vUv).rgb)*s.a+s.rgb,1.);}`;

// The history is as large as the canvas (uOut), the picture of now may be smaller (uRes) and lies a little beside its place each time (its samples stand at + uJit): each point takes what fell near it, and leans on what was where little did.
// Where the history is thrown away, a machine that flies past for instance, a coarse picture would show its steps: there a wider, softer sum is taken (cw), only while the picture is smaller than the canvas. The same sum is the middle of what the history may be, or soft edges that drift (a cloud) show the coarse grid
// The cockpit (cab) goes with the ship, but it sways: uPit is where each of its points stood a picture ago. So its edges gather as those of a thing that stands still, and what is suddenly brighter (cur over H) must not be let through there at once: at an edge that is only the sky behind it, seen past the brass in every second picture
export const TAA = COMMON + IN + /* glsl */`
uniform sampler2D tCur,tHist,tDepth,tG2; uniform mat4 uInvVPn,uPrevVPn,uPit; uniform vec2 uRes,uJit,uOut; uniform float uReset;
vec3 Y(vec3 c){c=c/(1.+max(c.r,max(c.g,c.b)));return vec3(.25*c.r+.5*c.g+.25*c.b,.5*c.r-.5*c.b,-.25*c.r+.5*c.g-.25*c.b);} vec3 iY(vec3 c){float t=c.x-c.z;vec3 r=max(vec3(t+c.y,c.x+c.z,t-c.y),0.);return r/max(1.-max(r.r,max(r.g,r.b)),.004);}
vec3 hist(vec2 uv){vec2 p=uv*uOut,c=floor(p-.5)+.5,f=p-c;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w12=w1+w2;vec2 a=(c-1.)/uOut,b=(c+w2/w12)/uOut,d=(c+2.)/uOut;vec3 r=texture(tHist,vec2(b.x,a.y)).rgb*w12.x*w0.y+texture(tHist,vec2(a.x,b.y)).rgb*w0.x*w12.y+texture(tHist,b).rgb*w12.x*w12.y+texture(tHist,vec2(d.x,b.y)).rgb*w3.x*w12.y+texture(tHist,vec2(b.x,d.y)).rgb*w12.x*w3.y;float s=w12.x*w0.y+w0.x*w12.y+w12.x*w12.y+w3.x*w12.y+w12.x*w3.y;return max(r/s,0.);}
void main(){vec2 px=1./uRes,ip=vUv*uRes,cc=floor(ip)+.5,dc=cc-ip,cu=cc*px,rk=uOut/uRes;vec2 best=cu;float bz=1.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 u=cu+vec2(x,y)*px;float z=texture(tDepth,u).r;if(z<bz){bz=z;best=u;}}
 vec3 m=vec3(0.),m2=vec3(0.),cur=vec3(0.);float ws=0.,wt=0.;vec3 cw=vec3(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec3 c=Y(texture(tCur,cu+vec2(x,y)*px).rgb);m+=c;m2+=c*c;vec2 o=dc+vec2(x,y)+uJit;float w=exp(-dot(o,o)*.9);cw+=c*w;wt+=w;o*=rk;w=exp(-dot(o,o)*2.);cur+=c*w;ws+=w;}float conf=sat(ws*.72);cur/=max(ws,1e-6);cw/=wt;m/=9.;vec3 sg=sqrt(max(m2/9.-m*m,0.));float up=sat((rk.x-1.)*4.);m=mix(m,cw,up);
 float dist=texture(tG2,best).a;vec2 pu=vUv;bool cab=dist>0.&&dist<=2.2;if(cab){vec4 h=uPit*vec4(vec3(best,bz)*2.-1.,1.);pu=vUv+(h.xy/h.w*.5+.5-best);}else{vec4 h=uInvVPn*vec4(vec3(best,bz)*2.-1.,1.);vec4 q=uPrevVPn*vec4(h.xyz/h.w,1.);pu=vUv+(q.xy/q.w*.5+.5-best);}
 float k=.08*mix(.3,1.,conf);if(any(lessThan(pu,vec2(0.)))||any(greaterThan(pu,vec2(1.)))||uReset>.5)k=1.;float sp=length((pu-vUv)*uOut);vec3 H=Y(hist(pu));vec3 e=sg*mix(1.35,.85,sat(sp/12.))+.0015;vec3 d=H-m;float q=max(abs(d.x/e.x),max(abs(d.y/e.y),abs(d.z/e.z)));if(q>1.)H=m+d/q;k=max(k,sat(sp/60.)*.2);if(!cab)k=max(k,smoothstep(.05,.30,cur.x-H.x)*.8);cur=mix(cur,cw,smoothstep(.12,.5,k)*up); o0=vec4(sane(iY(mix(H,cur,k))),1.);}`;

export const DOWN = COMMON + IN + /* glsl */`
uniform sampler2D tIn; uniform vec2 uPx; uniform float uFirst;
vec3 s(vec2 o){vec3 c=min(texture(tIn,vUv+o*uPx).rgb,vec3(80.));if(uFirst>.5)c/=1.+max(c.r,max(c.g,c.b))*.12;return c;}
void main(){vec3 c=s(vec2(0))*.125+(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125+(s(vec2(-2,0))+s(vec2(2,0))+s(vec2(0,-2))+s(vec2(0,2)))*.0625+(s(vec2(-2,-2))+s(vec2(2,-2))+s(vec2(-2,2))+s(vec2(2,2)))*.03125;o0=vec4(c,1.);}`;
export const UP = COMMON + IN + /* glsl */`
uniform sampler2D tIn,tAdd; uniform vec2 uPx; uniform float uMix;
void main(){vec3 c=vec3(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)c+=texture(tIn,vUv+vec2(x,y)*uPx).rgb*(x==0?2.:1.)*(y==0?2.:1.)/16.;o0=vec4(mix(texture(tAdd,vUv).rgb,c,uMix),1.);}`;
export const EXPOSE = COMMON + IN + /* glsl */`
uniform sampler2D tIn,tPrev; uniform float uDt,uReset;
void main(){float s=0.,w=0.;for(int y=0;y<6;y++)for(int x=0;x<6;x++){vec2 u=(vec2(x,y)+.5)/6.;float k=1.-.6*length(u-.5);s+=log(dot(texture(tIn,u).rgb,vec3(.25,.6,.15))+.002)*k;w+=k;}float l=exp(s/w);float e=clamp(.20/(l+.05),.10,2.2);float p=texture(tPrev,vec2(.5)).r;if(uReset>.5||nanA(vec4(p))||p<=0.)p=e;o0=vec4(mix(p,e,1.-exp(-uDt*(e<p?7.:1.5))),l,0.,1.);}`;

export const FINAL = COMMON + IN + /* glsl */`
uniform sampler2D tCur,tBloom,tExp,tDepth,tG2; uniform vec2 uRes,uOut; uniform mat4 uInvVPn,uPrevVPn; uniform vec4 uShock[6]; uniform vec4 uLens[2]; uniform vec3 uLift,uTint; uniform float uTime,uBlur,uHurt,uBloomK,uAspect,uFade,uGrain,uExpo,uAberr,uBeat; uniform vec3 uFadeCol; uniform vec4 uUnder;
vec3 cas(vec2 u){vec2 p=1./uRes;vec3 c=texture(tCur,u).rgb,a=texture(tCur,u+vec2(p.x,0)).rgb,b=texture(tCur,u-vec2(p.x,0)).rgb,d=texture(tCur,u+vec2(0,p.y)).rgb,e=texture(tCur,u-vec2(0,p.y)).rgb;vec3 mn=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e)));vec3 w=-sqrt(sat3(min(mn,1.+0.*mx)/(mx+.05)))*.13;return max((c+(a+b+d+e)*w)/(1.+4.*w),0.);}
// Filmic curve that keeps hue in very bright glows
vec3 tone(vec3 c){const mat3 I=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104);const mat3 O=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116);c=I*max(c,1e-6);c=clamp((log2(c)+12.47393)/16.5,0.,1.);vec3 x2=c*c,x4=x2*x2;c=15.5*x4*x2-40.14*x4*c+31.96*x4-6.868*x2*c+.4298*x2+.1191*c-.00232;float l=dot(c,vec3(.2126,.7152,.0722));c=pow(max(c,0.),vec3(1.38));l=pow(l,1.38);c=l+(c-l)*1.38;return sat3(O*c);}
void main(){vec2 uv=vUv,q=(uv-.5)*vec2(uAspect,1.);float ab=uAberr;vec2 off=vec2(0.);
 for(int i=0;i<6;i++){vec4 s=uShock[i];if(s.w<=0.)continue;vec2 d=q-s.xy;float l=length(d),w=.03+s.z*.18;float k=smoothstep(w,0.,abs(l-s.z));off-=normalize(d+1e-5)*k*s.w;ab+=k*s.w*.1;}
 float hole=1.,ring=0.;for(int i=0;i<2;i++){vec4 s=uLens[i];if(s.w<=0.)continue;vec2 d=q-s.xy;float l=length(d);float b=s.z*s.z/max(l,1e-3);off-=normalize(d+1e-5)*b*s.w*smoothstep(s.z*7.,s.z,l);hole*=mix(1.,smoothstep(s.z*.82,s.z*1.02,l),sat(s.w));ring+=exp(-pow((l-s.z*1.12)/(s.z*.09),2.))*s.w;}
 if(uUnder.w>0.)off+=vec2(sin(uv.y*22.+uTime*1.6),cos(uv.x*19.+uTime*1.3))*.0018*uUnder.w;
 uv+=off/vec2(uAspect,1.);
 vec2 vel=vec2(0.);if(uBlur>0.){float z=texture(tDepth,uv).r,ds=texture(tG2,uv).a;if(ds>2.2){vec4 h=uInvVPn*vec4(vec3(uv,z)*2.-1.,1.);vec4 p=uPrevVPn*vec4(h.xyz/h.w,1.);vel=(uv-(p.xy/p.w*.5+.5))*uBlur;float l=length(vel);vel*=min(1.,.035/max(l,1e-5));}}
 vec2 r=(uv-.5);float rr=dot(r,r);vec2 ca=r*rr*ab;vec3 c;
 if(length(vel)*uRes.x>1.5){c=vec3(0.);float j=ign(gl_FragCoord.xy)-.5;for(float i=0.;i<8.;i++){vec2 u=uv+vel*((i+j)/7.-.5);float t=i/7.;vec3 s=texture(tCur,u+ca*(t-.5)*2.).rgb;c+=s;}c/=8.;}
 else{c=cas(uv);c.r=mix(c.r,texture(tCur,uv+ca).r,step(1e-6,ab));c.b=mix(c.b,texture(tCur,uv-ca).b,step(1e-6,ab));}
 c*=hole;c+=vec3(1.,.72,.42)*ring*2.5;
 vec3 bl=texture(tBloom,uv).rgb;c=mix(c,bl,uBloomK);c+=bl*bl*.012;
 float e=texture(tExp,vec2(.5)).r*uExpo;c*=e;c*=uLift;c*=1.-rr*.85;
 c+=vec3(1.,.10,.05)*uHurt*smoothstep(.08,.62,rr)*.55;
 c=tone(c);c+=(h12(gl_FragCoord.xy+fract(uTime*7.)*91.)-.5)*uGrain*(1.-c*.6);c=mix(c,uFadeCol,uFade);
 o0=vec4(pow(sat3(c),vec3(1./1.0)),1.);}`;

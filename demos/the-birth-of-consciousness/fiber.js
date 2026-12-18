import * as T from './vendor/three.module.js'
export {T}
export const V=(...a)=>new T.Vector3(...a),tau=Math.PI*2
let seed=9187
export function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
export const U={}
for(let k of 'time film focus stop bloom fog grade signal left right load recall shut storm flash travel grow steer bridge pupil iris gaze shadow density compare mode neutral still repeat meet bypass variant approach scar trial'.split(' '))U[k]={value:0}
U.grain={value:new T.TextureLoader().load('grain.jpg')};U.grain.value.wrapS=U.grain.value.wrapT=T.MirroredRepeatWrapping
U.routes={value:Array.from({length:16},()=>new T.Vector4())}
U.contact={value:Array.from({length:8},()=>new T.Vector4(0,0,0,-99))}
U.mood={value:new T.Vector4()};U.answer={value:new T.Vector4()};U.feeler={value:V()};U.ink={value:new T.Vector4()};U.recoil={value:0};U.crossing={value:-100}
U.phrase={value:new T.Vector4()}
U.eye={value:new T.Vector2()}
U.aim={value:V()}
const head=`
uniform float time,film,focus,stop,bloom,fog,grade,signal,left,right,load,recall,shut,storm,flash,travel,grow,steer,bridge,pupil,iris,gaze,shadow,density,compare,mode,neutral,still,repeat,meet,bypass,variant,approach,scar,trial;
uniform vec4 mood,answer;uniform vec3 feeler;uniform vec4 ink;uniform float recoil,crossing;
uniform vec4 routes[16],contact[8],phrase;
uniform vec2 eye;uniform vec3 aim;uniform sampler2D grain;
varying vec3 N,P;varying vec4 A,B;varying float Z;
float sat(float x){return clamp(x,0.,1.);}
float gauss(float x){return exp(-x*x);}
float bell(float x){return sin(3.14159*clamp(x,0.,1.));}
`
const vertexShader=head+`
attribute vec4 meta,info;
void main(){
 float s=meta.x,k=meta.y,f=meta.z,id=meta.w,rad=info.x;
 vec4 rt=routes[int(id)];
 vec3 p=position;
 float scale=1.+(rt.x*.36+rt.y*.07)*(1.-compare);
 if(k==1.)scale+=left*.09*s;
 if(k==2.){scale+=right*.09*(1.-s);p.x+=recoil*.03*pow(1.-s,9.);}
 if(k==26.){float w=1.-smoothstep(10.,34.,length(p.xy-vec2(0,-20)));p.xy+=normalize(p.xy-vec2(0,-20))*pupil*w+eye*(.25+w);}
 if(k==27.)scale*=bridge;
 if(k==28.||k==29.)scale*=smoothstep(.25,2.8,crossing);
 if(k==4.){scale*=bridge*(1.+.12*sin(time*2.+s*8.));p.y-=.006*bell(s)*(1.-bridge);}
 if(k==5.||k==6.){
 float tip=k==5.?grow:clamp(grow*2.-f*.42,0.,1.)*(1.-smoothstep(.41,.85,grow)*.91);
 scale*=smoothstep(s-.012,s+.024,tip)*(.24+.76*smoothstep(.68,1.,grow)+.63*gauss((s-tip+.017)*46.));
 p.y+=s*steer*(1.-smoothstep(.35,1.,grow))+.16*bell(s)*sin(3.*time+f*43.)*(1.-grow)-.22*bell(s)*smoothstep(.55,1.,grow);
 }
 if(k==7.||k==12.||k==30.||k==31.){
 vec3 delta=feeler-position;
 float attention=mood.x*exp(-dot(delta,delta)*.38);
 float aimStrength=attention*(.36+.19*mood.z)-mood.y*.35;
 float tip=k==31.?s*s*.25:k==7.?s*s*.41:k==30.?bell(s)*.23:s*s;
 p+=delta*tip*aimStrength*exp(-length(delta)*.4);
 p.z-=mood.y*tip*.47;
 scale*=1.+tip*(attention*.29-mood.y*.39);
 }
 if(k==30.){
 float onset=smoothstep(253.+f*14.,261.+f*14.,film);
 scale*=onset*(.61+.38*mood.z+.21*sin(s*11.+time*.52+f*31.))*(1.-compare);
 p.z+=bell(s)*.14*sin(time*.38+f*37.)*(1.-mood.y);
 }
 if(k==34.)p.y+=.004*s*sin(time*2.+s*6.+f*81.);
 if(k==7.)p.x+=s*s*.13*sin(time*.67+2.*f+id);
 if(k==9.)scale*=.067+max(bypass,routes[7].y*.34);
 if(k==10.||k==11.){scale*=1.-.96*compare;if(k==11.)scale*=smoothstep(f*13.+395.,f*13.+401.,film);}
 if(k==12.)p+=normalize(aim-position)*.58*gaze*s*s;
 vec3 d=p-vec3(0,-20,-3);float r=length(d.xy);
 if((k>=13.&&k<=15.)||k==23.){float w=1.-smoothstep(10.,34.,r);p.xy+=normalize(d.xy)*pupil*w+eye*(.25+w);p.z+=w*.36*sin(f*24.+time*.24);scale*=.85+.15*sin(s*7.+time*.36+f*55.);}
 if(k==8.||k==7.)p.z+=storm*.41*sin(time*1.57+p.x+p.y);
 p+=normal*rad*scale;
 N=normal;P=p;A=meta;B=info;
 vec4 v=modelViewMatrix*vec4(p,1.);Z=-v.z;gl_Position=projectionMatrix*v;
}`
const fragmentShader=head+`
void main(){
 float s=A.x,k=A.y,f=A.z,id=A.w,r=B.x,v=B.y,rate=B.z;
 if((k==4.&&bridge<=.001)||(k==11.&&film<395.))discard;
 vec4 rt=routes[int(id)];
 vec3 n=normalize(N),view=normalize(cameraPosition-P);
 vec2 uv=vec2(s*B.w,v);
 float mar=texture2D(grain,uv*.62+f).r-.78;
 float g=texture2D(grain,uv*vec2(4.,2.)+f).r-.78;
 float stria=sin(v*158.+mar*4.+sin(s*22.)+f)*.5+.5;
 n=normalize(n+vec3(mar,g,mar-g)*(.28+.08*stria)*(1.-trial));
 float rim=pow(1.-abs(dot(n,view)),2.65);
 vec3 R=reflect(-view,n),L=normalize(vec3(-.36,.79,.48));
 float spec=pow(sat(dot(R,L)),46.)+.54*pow(sat(dot(R,normalize(vec3(.8,-.45,.6)))),86.);
 float line=pow(sat(1.-abs(R.y+.26*R.x-.33)),36.)*(.4+.55*R.z);
 float wet=spec*1.1+max(line,0.)*.55;
 float side=sat(.32+.68*dot(n,L));
 vec3 plum=vec3(.125,.054,.088),ice=vec3(.49,.81,1.),gold=vec3(1.,.46,.108);
 vec3 base=mix(plum,vec3(.16,.265,.32),smoothstep(.24,.87,f));
 float ivory=float(k==3.||k==10.||k==12.);
 base=mix(base,vec3(.79,.62,.41),ivory*.86);
 vec3 c=base*(.26+.63*side+mar*.8+g*.52+.09*stria)+ice*(rim*.34+wet*.85)+gold*.14*pow(sat(-dot(n,L)),3.);
 float a=rt.y*.6*(1.-compare),cold=0.,bright=1.;
 vec3 D=P-vec3(0.,-20.,-3.);float rad=length(D.xy);
 float region=sin(P.x*.64+P.z*.46)+cos(P.y*.7+P.x*.28);
 float phase=fract(time*rate+f*27.);
 float flow=gauss((s-phase)*54.);
 float traffic=gauss((fract(s*4.-time*rate*2.+f*140.)-.5)*33.);
 float back=gauss((fract(s*3.+time*rate*3.+f*63.)-.5)*48.);
 float city=smoothstep(178.,202.,film)*(1.-smoothstep(242.,266.,film));
 float wave=P.x+.45*P.y+P.z*.73+region*.63;
 if(film>320.&&film<395.)wave=.49*P.x+.64*P.y+1.36*P.z+region*.46+6.;
 float front=storm*(.024+gauss((wave-travel)*.51)+.68*gauss((wave-travel+6.)*.86)+.52*gauss((wave-travel+11.)*.48));
 float wake=storm*smoothstep(-2.,6.,travel-wave);
 cold+=wake*.24*back;
 float hush=shut*smoothstep(shadow-1.,shadow+1.,wave);
 cold+=shut*gauss((wave-shadow)*1.4);
 if(k==1.||k==2.||k==3.||k==0.){
 float q=length((P-vec3(signal,0.,0.))*vec3(1.,.37,.4));
 if(k!=2.)a+=1.68*gauss(q/.065)+.31*gauss(q/.21);
 if(k==2.)a+=right*gauss((P.x-.055)/.129)*2.;
 else a+=left*gauss((P.x+.05)/.115)*1.7;
 if(k==3.)a*=.34;
 if(k==1.||k==2.)a+=.10*gauss((fract(s*11.-time*.4+sin(v*32.)*.07)-.5)*24.)*stria;
 bright=.033+.82*smoothstep(1.,10.,film);
 if(k==0.) bright*=mix(.36,.76,smoothstep(-.31,-.12,P.z));
 if(k==1.||k==2.){
 float vein=pow(sat(.5+.5*sin(v*92.+s*6.+mar*2.+g)),6.);
 float bubbles=pow(sat(.5+.5*sin(191.*s-3.*time+v*6.+sin(v*68.)+g*2.3)),14.)*vein;
 c+=ice*(.19*vein+.49*bubbles)*side;
 a*=.64+.41*vein+.41*bubbles;
 c+=gold*exp(-abs(P.x-signal)*9.)*(rim+.25)*.42;
 }
 if(k==3.)c*=vec3(1.12,1.24,1.51);
 }
 if(k==4.)a+=bridge*(.25+1.62*gauss((s-fract(time*.76))*6.));
 if(k==5.||k==6.){if(k==5.&&s>grow+.024)discard;a+=grow*(.11+1.7*flow)*smoothstep(.65,1.,grow)+gauss(32.*(s-grow))*.47;}
 if(k==7.){a+=flow*.46+gauss((s-phrase[int(id)-2])*15.)*2.;}
 if(k==8.){a+=.018+city*(traffic*1.8+.13)+flow*.6;cold+=back*city*step(.62,f);}
 if(k==18.||k==19.)a+=.08+gauss((s-(k==18.?phrase.x:phrase.y))*16.)*2.;
 if(k==9.)a+=bypass*(gauss((s-smoothstep(237.31,254.,film))*15.)*3.+.24);
 if((k==10.||k==11.)&&compare>.5)discard;
 if(k==10.||k==11.){a+=.14+gauss((s-recall)*14.)*3.1+smoothstep(s,s+.1,recall)*.32;
 if(k==10.&&s<.52)a*=1.-scar;
 if(k==11.)a*=.6+.4*sin(f*11.+time);}
 if(k==12.){a+=.26*flow+repeat*.34;bright*=.36;}
 if((k>=13.&&k<=15.)||k==23.){
 float theta=atan(D.y,D.x);
 float arc=smoothstep(-.1,.18,iris-abs(theta)/3.14159);
 float u=theta-.16*sin((rad-10.)*.15+theta*2.)-.011*rad;
 float ribs=sin(25.*u+.62*sin(theta*11.)+1.5*sin(rad*.33+theta*9.));
 float veins=.5+.5*sin(u*96.+sin(theta*11.)*2.+ribs*1.3);
 float throat=smoothstep(8.,16.,rad);
 float fold=.06+.94*pow(.5+.5*ribs,2.);
 float vessel=pow(veins,7.);
 float cloud=.15+.85*smoothstep(-1.,.9,region);
 float band=gauss((rad-14.-pupil-1.4*sin(theta*9.))*.22);
 float fade=1.-smoothstep(33.,48.,rad+region*2.);
 c=mix(c,c.bgr,.23)+base*.34*veins;
 a+=.06*flow+traffic*(.09+.48*city)+arc*(.055+veins*.15+band*(.18+flow*1.7)+.38*traffic);
 cold+=arc*.22*back;
 bright=(.34+.87*arc)*fade*(.74+.24*region);
 float grainy=.47+f*.85;
 c*=grainy*mix(vec3(.41,.18,.23),vec3(1.05,1.12,1.17),fold);
 bright*=.15+.47*fold+.23*cloud;
 a*=.1+.52*vessel+.23*fold;
 a+=arc*band*(.65*vessel*cloud+.24*pow(1.-veins,18.))*fade;
 cold*=.6;
 if(k==23.){
 float flare=pow(sat(1.-abs(s-.28+.09*sin(theta*15.) )*4.),2.);
 float inky=.12+.88*pow(.5+.5*cos(f*9.+s*13.),3.);
 c=vec3(.05,.019,.036)+ice*(rim*.17+wet*.93+side*.09+mar*.08);
 bright=.36*inky+.68*arc*inky;
 a=arc*(.044+.13*traffic+flare*.78+pow(1.-s,4.)*.39)*(.18+inky);
 if(f<.08)a+=arc*(.12+.5*flow);
 }
 if(k==14.){c+=ice*(.083+.26*veins);bright*=1.29;a+=arc*(.11+.24*flow)*fold;}
 if(k==15.){a+=arc*(.13+.33*flow+.27*band);bright*=1.4;}
 }
 a+=front*(.53+2.3*traffic+flow+.65*abs(region)+sat(.5+dot(n,L))*.36)+.27*storm*traffic;
 a*=1.-.38*wake;
 if(k!=10.&&k!=11.)bright*=1.-wake*.28;
 bright*=1.-storm*.51;
 if(k==10.&&film>368.&&film<395.)a+=.18;
 if(k==3.&&film>376.&&film<394.)bright+=.82;
 a*=(1.-hush)*rt.z;if(k==10.)a+=hush*.18;
 bright*=mix(1.,.058,hush)*rt.z;
 if(k==3.&&film>376.&&film<394.)bright+=.42;
 if(mode>0.)for(int i=0;i<8;i++){
 vec4 e=contact[i];float d=distance(P,e.xyz);float age=time-e.w;
 a+=exp(-age*1.64)*(2.1*gauss(d/(.05+.12*age))+.95*gauss((d-age*.85)/(.042+age*.035)));}
 if(k==16.){a+=.41;bright=1.;c=vec3(.9,.38,.015)*(.48+side)+ice*spec;}
 if(k==25.||k==26.||k==27.){
 if((k==25.&&film>190.)||(k==26.&&(film<520.||film>560.))||(k==27.&&bridge<.01))discard;
 float sweep=gauss((s-ink.x)*18.)*ink.z;
 a+=ink.y*(.18+.48*ink.w+1.76*sweep);
 bright*=ink.y;c+=ice*.17*ink.y;
 if(k==26.){a*=.88;bright*=.69;}
 }
 if(k==2.)cold+=recoil*gauss((P.x-.09-.4*(1.-recoil))/.11);
 if(k==28.||k==29.){
 if(crossing<.25)discard;
 float wave=mod(crossing,5.);
 if(k==28.)a+=1.92*gauss((s-smoothstep(1.6,3.85,wave))*10.);
 else a+=2.2*gauss((wave-3.52)*3.2)*gauss(s*5.);
 }
 if(k==30.){
 if(compare>.5||film<253.)discard;
 float crest=gauss((s-recall)*10.)+answer.x*gauss((s-answer.y)*16.);
 c=mix(c,vec3(.32,.29,.18)*side+ice*wet,.37);
 a+=.035+crest*.86+flow*.12;bright*=.76;
 }
 if(k==31.){a+=.086+.36*pow(s,4.)+.26*flow+answer.x*gauss((s-answer.y)*20.);cold+=mood.y*.36;}
 if(k==7.||k==12.||k==30.||k==31.){
 a+=mood.x*.48*exp(-2.*distance(P,feeler));cold+=mood.y*.15;
 }
 if(k==10.||k==25.||k==11.)a+=answer.x*gauss((s-mix(answer.y,1.-answer.y,answer.z))*14.)*1.72;
 if(k==1.||k==2.)a+=answer.x*answer.w*gauss((P.x-mix(-.53,.53,answer.y))/.085)*1.38;
 if(k==32.||k==33.||k==34.){
 float q=k==32.?s:f;
 float flight=(film-44.2)/9.;
 float crest=gauss((q-flight-.18)*11.);
 float awaken=smoothstep(39.,44.,film);
 a+=awaken*(.028+.21*flow+crest*(.47+.54*stria));
 cold+=.2*back;
 c+=ice*(.06+.14*side)+vec3(.17,.065,.14)*stria;
 if(k==33.)c+=ice*.24;
 if(k==34.)a+=.4*pow(s,4.);
 bright*=.14+.86*awaken;
 }
 if(k==24.){a+=1.17+flow;c+=gold*.45;}
 if(k==17.){a+=meet*2.;cold+=repeat;}
 if(k>=20.&&k<23.){float secret=k==20.?still:k==21.?repeat:meet;if(secret<.001)discard;bright=secret*.9;a+=secret*(.15+flow*1.8);cold+=secret*float(k==21.);}
 if(k==18.||k==19.)a+=.08;
 a*=1.-.5*flash;
 float transmit=.58+.52*rim+.27*stria+.33*mar;
 c*=max(.012,bright);c+=gold*a*transmit+vec3(.24,.42,.95)*cold*1.7+vec3(.23,.35,.61)*pow(min(1.,a*.34),4.);
 c+=neutral*(base*.58+.14);
 float mist=exp(-fog*.46*max(0.,(Z-focus)/max(.24,focus*.44)));
 vec3 nacre=.5+.5*cos(vec3(1.9,3.25,4.32)+dot(n,view)*6.2+mar*3.+.32*sin(s*12.+time*.34));
 float irid=(.17+.09*mood.w)*(.49*rim+wet)*bright;
 c+=nacre*irid*(.6+.54*smoothstep(.1,1.3,focus));
 c*=mist;
 if(film>470.&&film<507.)c*=1.-.81*smoothstep(470.,486.,film)*(1.-smoothstep(489.,507.,film));
 if(k==32.||k==33.||k==34.)c*=smoothstep(.0,.085,Z);
 
 if(film<5.)c*=mix(.018,1.,smoothstep(.13,2.9,film));
 if(k==2.&&bridge>.1)c+=gold*bridge*gauss((P.x-.39)/.036)*(.6+.34*sin(time*3.));
 gl_FragColor=vec4(max(vec3(.0),c),sat(abs(Z-focus)/max(.04,focus)*stop));
}`
export const mat=new T.ShaderMaterial({uniforms:U,vertexShader,fragmentShader})
export class Batch{
 constructor(scene){this.scene=scene;this.meshes=[];this.clear()}
 clear(){this.p=[];this.n=[];this.a=[];this.b=[];this.i=[]}
 tube(points,width,k,id,steps=20,sides=6,f=rand(),speed=.1+rand()*.24,custom){
 let path=new T.CatmullRomCurve3(points.map(q=>V(...q))),ps=path.getPoints(steps)
 let prev=V(0,0,1),len=path.getLength(),at=this.p.length/3
 for(let i=0;i<=steps;i++){
 let s=i/steps,p=ps[i],t=ps[Math.min(steps,i+1)].clone().sub(ps[Math.max(0,i-1)]).normalize()
 if(Math.abs(prev.dot(t))>.999)prev=V(0,1,0)
 let bin=t.clone().cross(prev).normalize();prev=bin.clone().cross(t).normalize()
 let rad=width*(custom?custom(s):(.86+.12*Math.sin(s*11+f*8)+.05*Math.sin(s*37+f*70))*(.08+.92*Math.min(1,Math.sqrt(s*20),Math.sqrt((1-s)*20))))
 for(let j=0;j<=sides;j++){
 let v=j/sides,an=v*tau,n=prev.clone().multiplyScalar(Math.cos(an)).addScaledVector(bin,Math.sin(an))
 this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.a.push(s,k,f,id);this.b.push(rad,v,speed,Math.min(48,len/width*.14))
 if(i&&j){let d=at+i*(sides+1)+j,c=d-sides-1;this.i.push(c-1,c,d-1,c,d,d-1)}
 }}
 if(this.p.length>176000)this.flush()
 return path
 }
 flush(){
 if(!this.p.length)return
 let g=new T.BufferGeometry()
 for(let [k,v,s] of [['position',this.p,3],['normal',this.n,3],['meta',this.a,4],['info',this.b,4]])g.setAttribute(k,new T.Float32BufferAttribute(v,s))
 g.setIndex(this.i);g.computeBoundingSphere();g.boundingSphere.radius+=3
 let m=new T.Mesh(g,mat);this.scene.add(m);this.meshes.push(m);this.clear()
 }
 dispose(){for(let m of this.meshes){this.scene.remove(m);m.geometry.dispose()}this.meshes=[]}
}
export function lens(renderer,optics){
 const target=new T.WebGLRenderTarget(1,1,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
 let tex=new T.Vector2(),quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{...U,pic:{value:target.texture},px:{value:tex}},vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D pic;uniform vec2 px;uniform float grade,bloom;
 void main(){
 vec2 uv=gl_FragCoord.xy*px;vec4 p=texture2D(pic,uv);
 vec3 c=p.rgb,halo=vec3(0.);float count=1.;
 vec2 d=vec2(1.,0.);
 for(int i=0;i<16;i++){
 d=mat2(-.737,.676,-.676,-.737)*d;
 float r=sqrt((float(i)+.5)/16.);
 vec4 q=texture2D(pic,uv+d*r*p.a*.011*vec2(px.x/px.y,1.));
 float w=.15+.85*smoothstep(p.a-.3,p.a+.05,q.a);
 c+=q.rgb*w;count+=w;
 halo+=max(texture2D(pic,uv+d*r*r*.066*vec2(px.x/px.y,1.)).rgb-.51,0.)*(1.-r*.5);
 }
 c=c/count+halo*bloom*.081;
 c*=1.-grade*.91*dot(uv-.5,uv-.5);
 c=1.-exp(-c*1.21);c=pow(max(c,vec3(0)),vec3(.78));
 float noise=fract(sin(dot(gl_FragCoord.xy,vec2(41.15,19.31)))*43758.);
 gl_FragColor=vec4(c+grade*(noise-.5)*.014,1.);
 }`}))
 let cam=new T.Camera();quad.frustumCulled=false
 return (scene,camera)=>{
 let w=renderer.domElement.width,h=renderer.domElement.height
 target.setSize(w,h);tex.set(1/w,1/h);renderer.setRenderTarget(target);renderer.render(scene,camera);optics?.(renderer,camera,target);renderer.setRenderTarget(null);renderer.render(quad,cam)}
}

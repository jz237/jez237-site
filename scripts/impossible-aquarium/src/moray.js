import * as T from 'three';
import {v,up,smooth,TAU,clamp} from './base.js';
import {common,marine,lens} from './light.js';

// The head and lower mandible share a hinge. The skin runs from inside a
// limestone pocket to the nostrils, with a separate lining on each jaw.
const vertex=common+lens+`
 attribute vec3 pigment;
 attribute vec4 motion;
 varying vec3 p,P,N,ink;
 varying float tissue;
 void main(){
   vec3 q=position,n=normal;
   p=q;ink=pigment;tissue=motion.x;
   // Buccal expansion travels from the jaws to the throat and then
   // the gill opening. Evaluate every surface in the same rest space
   // so the palate, teeth, lip edges and cheek never lag one another.
   float phase=2.18*time+.61*sin(.81*time)+.33*sin(.39*time);
   float depth=.78+.15*sin(.611*time)+.07*sin(.919*time);
   float scent=smoothstep(.51,.94,sin(.38*time-.19)+.21*cos(.726*time));
   float swallow=smoothstep(.92,.994,sin(.218*time+.34));
   float gulp=exp(-sq(32.*(p.x-.204)-2.1*cos(.218*time+.34)*5.));
   float open=smoothstep(-.94,.88,sin(phase))*depth*(1.-.26*swallow);
   float throat=smoothstep(-.91,.93,sin(phase-.86))*depth;
   float gill=smoothstep(-.91,.96,sin(phase-2.36))*depth;
   float jaw=motion.y,hand=sign(p.z);
   float fraction=sat((p.x-.214)/.082);
   float hinge=smoothstep(.204,.239,p.x);
   float cheek=exp(-sq((p.x-.211)*30.)-sq((p.y-.047)*32.));
   float floorMask=1.-smoothstep(.016,.054,p.y);
   float neck=exp(-sq((p.x-.187)*25.));
   // Pressure recedes down each cheek at a slightly different time.
   float pulse=sin(phase-1.25+24.*(p.x-.19)+hand*.27);
   q.z+=p.z*.048*neck*pulse*depth;
   q.y-=.00234*floorMask*neck*pulse;
   n.x+=.047*neck*floorMask*cos(phase-1.25+24.*(p.x-.19));
   float cheekRise=.0033*throat-.0017*open;
   q.y-=.0038*swallow*gulp*floorMask;
   q.z+=p.z*.083*swallow*gulp;
   q.z+=hand*cheek*.00081*scent*sin(phase-.88+hand*.29)*smoothstep(.002,.018,abs(p.z));
   q.z+=p.z*(cheek*(.161*throat-.057*open)+.108*neck*gill);
   q.x+=cheek*(.0028*open-.0019*throat);
   q.y-=floorMask*(.0078*neck*throat+.0037*cheek*open);
   q.y+=cheek*cheekRise*smoothstep(.035,.076,p.y);
   n.y+=.35*neck*throat*floorMask*(p.y-.046)*19.;
   n.x+=cheek*(p.x-.211)*6.4*throat;
   // Lift the soft edge of the upper lip first. The lower edge cups
   // inward on closing. Preserve a thin gap at the front of the mouth.
   float line=.056-.0045*sin(3.14159*fraction)+.0037*fraction*fraction;
   float corner=sin(3.14159*fraction);
   float lip=exp(-sq((p.y-line)*134.))*corner;
   float curl=.0021*open+.0014*sin(phase+.67-3.16*fraction)*open;
   q.y+=lip*mix(curl,-.0019*throat,jaw);
   q.x-=.00155*lip*throat;
   q.y+=.00087*hand*lip*scent*sin(phase-.31+2.9*fraction)*smoothstep(.002,.013,abs(p.z));
   q.z+=hand*lip*(.00129*open+.00049*sin(phase+hand)) * smoothstep(.006,.019,abs(p.z));
   float angle=hinge*mix(.011+.068*open,-.012-.344*open,jaw);
   mat2 turn=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
   q.xy=turn*(q.xy-vec2(.214,.055))+vec2(.214,.055);
   n.xy=turn*n.xy;
   // Only the free portion of each naris bends with the current.
   float cilium=motion.z*smoothstep(.282,.292,p.x);
   q.z+=cilium*(.00154*sin(time*3.41+hand)+hand*.00169*open);
   q.x+=cilium*.00141*cos(time*4.73+hand*.82);
   q.y+=cilium*.00113*scent*sin(6.81*time+.93*hand);
   float reach=smoothstep(-.02,.225,p.x);
   float delay=time*.917-6.1*p.x;
   float scan=.5+.5*sin(.746*time);
   float window=mod(time,311.);
   float probe=smoothstep(2.,6.,window)*(1.-smoothstep(17.,21.,window));
   float investigate=max(probe,smoothstep(.56,.96,sin(time*.314)+.24*sin(.564*time)));
   q.x+=.018*investigate*reach;
   q.y+=.0037*investigate*reach*sin(time*2.03);
   float glance=.088*investigate*sin(time*.898)+.176*sin(.521*time)+.083*sin(1.07*time+.6)+.059*sin(time*1.92)*scan;
   float yaw=glance*smoothstep(.018,.199,p.x);
   float nod=(.092*sin(.697*time+.51)+.043*open-.034*throat)*smoothstep(.07,.204,p.x);
   mat2 lift=mat2(cos(nod),sin(nod),-sin(nod),cos(nod));
   q.xy=lift*(q.xy-vec2(.146,.055))+vec2(.146,.055);
   n.xy=lift*n.xy;
   mat2 look=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw));
   q.xz=look*(q.xz-vec2(.124,0.))+vec2(.124,0.);
   n.xz=look*n.xz;
   q.z+=reach*(.013*sin(delay)+.009*sin(.438*time));
   q.y+=reach*(.006*sin(.711*time)+.0026*throat);
   q.x-=reach*(.019*(.5+.5*cos(time*.503))-.009*probe);
   P=(modelMatrix*vec4(q,1.)).xyz;
   N=normalize(mat3(modelMatrix)*n);
   gl_Position=projectWet(P);
 }`;
const fragment=common+marine+`
 varying vec3 p,P,N,ink;
 varying float tissue;
 void main(){
   vec3 n=normalize(N),eye=normalize(cameraPosition-P),c=ink;
   if(dot(n,eye)<0.)n=-n;
   vec2 st=vec2(p.x+.13*p.z,p.y+.485*p.z);
   vec3 grains=texture2D(stone,st*17.3).rgb;
   vec3 fleck=texture2D(stone,p.xy*82.+p.zy*34.3).rgb;
   float beam=coneLight(P);
   float facing=sat(dot(n,eye));
   float glimmer=0.;
   if(tissue<.5){
     // Two broken, staggered rows of rosettes. Distort the edges at
     // two scales, but keep the golden centres inside their dark rims.
     float nose=smoothstep(.187,.284,p.x);
     float y=p.y-.056*smoothstep(-.056,.213,p.x);
     vec2 uv=vec2(p.x*18.6,(y+.006*sin(p.x*35.)+.11*abs(p.z))*24.);
     uv.x+=.106*sin(5.2*uv.y)+.058*sin(6.3*uv.x);
     uv+=.321*(grains.rg-.5)+.166*(fleck.rg-.5);
     uv.x+=.39*floor(uv.y);
     vec2 id=floor(uv);
     float a=hash(id),b=hash(id+vec2(4.,17.));
     vec2 dp=(fract(uv)-.5)+.26*(vec2(a,b)-.5);
     float theta=atan(dp.y,dp.x);
     float d=length(dp)+.057*sin(6.*theta+8.*a)+.029*cos(9.*theta)+.143*(fleck.b-.5);
     float size=.26+.16*a-.201*nose;
     float inked=1.-smoothstep(size-.033,size+.025,d);
     vec2 spots=st*vec2(113.,135.)+.51*(grains.gr-.5);
     float dotSize=.063+.216*hash(floor(spots));
     float pepper=1.-smoothstep(dotSize-.05,dotSize+.068,length(fract(spots)-.5));
     float core=(1.-smoothstep(.072,.18,d+.037*b+.25*nose))*smoothstep(.04,.32,a);
     vec3 skin=mix(vec3(.246,.192,.12),vec3(.682,.617,.463),grains.b*.68+fleck.g*.29);
     c=mix(skin,vec3(.013,.009,.011)+.021*grains,inked);
     c=mix(c,vec3(.852,.416,.014)*(.57+.78*fleck.g),core);
     c*=.64+.43*fleck.g;
     float muzzle=smoothstep(.217,.277,p.x);
     c*=1.-.33*muzzle*(1.-smoothstep(.001,.009,abs(y-.001)));
     float eyeR=length((p.xy-vec2(.256,.07))*vec2(99.,112.));
     c*=.44+.56*smoothstep(.53,1.11,eyeR);
     c*=.79+.21*smoothstep(-.02,.036,p.y-.054);
     c*=1.-pepper*(.39+.37*nose);
     c*=.55+.45*smoothstep(-.041,.014,y);
     n=normalize(n+.139*(fleck-.5));
   }else if(tissue==3.){
     vec2 coord=(p.xy-vec2(.256,.07))/.00513;
     // Alternate short eye movements and longer periods of fixation.
     float hand=sign(p.z);
     float tau=time*(.71+.052*hand)+hand*1.33;
     float fix=floor(tau),glide=smoothstep(.0,.126,fract(tau));
     vec2 gaze=mix(vec2(sin(fix*5.13),cos(fix*3.47)),vec2(sin((fix+1.)*5.13),cos((fix+1.)*3.47)),glide);
     coord+=vec2(.174,.113)*gaze+.047*sin(vec2(.88,1.27)*time);
     float radius=length(coord),theta=atan(coord.y,coord.x);
     float rays=.63+.18*cos(36.*theta+3.*radius)+.14*sin(81.*theta+4.*radius)+.13*fleck.g;
     c=mix(vec3(.006,.008,.006),vec3(.506,.311,.067)*rays,smoothstep(.46,.511,radius));
     c*=1.-.86*smoothstep(.81,1.,radius);
     glimmer=peak(length((coord-vec2(.23,.32))*vec2(6.7,11.)))+.31*peak((radius-.756)*28.)*max(.0,-coord.y);
   }else if(tissue==2.){
     c*=.69+.52*fleck.r;
   }else if(tissue==1.){
     float folds=cos(677.*p.x+179.*abs(p.z)+3.6*grains.b);
     c*=.54+.54*grains.g+.104*folds;
     n=normalize(n+vec3(.075*folds,0.,0.));
   }
   float ao=.084+.916*smoothstep(.012,.171,p.x);
   float lightWrap=.49+.51*smoothstep(-.88,.63,n.y+.204*n.z);
   vec3 lit=c*illumination(P,n,ao,.129)*lightWrap;
   vec3 H=normalize(eye+normalize(vec3(.31,.92,.47)));
   float shine=pow(sat(dot(n,H)),73.)+.31*pow(1.-facing,3.);
   float key=(.21+day+.62*beam)*ao;
   lit+=vec3(.127,.181,.19)*shine*key;
   if(tissue==1.||tissue==2.)lit+=vec3(.71,.58,.49)*key*(.33+.56*fleck.g)*pow(sat(dot(n,H)),114.);
   if(tissue==3.)lit+=vec3(.82,.971,1.)*key*(glimmer+pow(sat(dot(n,H)),154.));
   if(tissue==0.)lit+=vec3(.085,.089,.071)*key*pow(sat(dot(n,H)),18.)*(.12+grains.g);
   gl_FragColor=oceanColor(lit,P);
 }`;

export function moray(w,brush){
 const rock=w.reef;
 // Outward-facing limestone pocket above the octopus shelf. The
 // feeding coral lower down has its own unobstructed space.
 const anchor=rock.site(v(-.37,-2.16,2.32),v(-1,0,0))?.p||v(-2.349,-2.16,2.32);
 const group=new T.Group();group.position.copy(anchor);w.fauna.add(group);
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,uniforms:w.U,side:T.DoubleSide});
 const B=brush(w,'Snowflake moray',group,mat);
 const zero=v(),skin=0xb69865;
 B.set(0,zero,0);
 const body=x=>.056*smooth(-.056,.213,x);
 const cross=(x,a)=>{
   const tail=1.-smooth(.068,.212,x);
   const z=.038*tail*Math.sin(x*27.);
   const radius=.035+.008*tail;
   return v(x,body(x)+radius*Math.cos(a)*(1.+.22*tail),z+radius*.79*Math.sin(a));
 };
 B.grid(36,73,skin,(u,t)=>cross(-.147+.361*t,TAU*u),0);
 // A low dorsal ridge continues back through the cleft.
 B.grid(5,47,0xb59862,(u,t)=>{
   const x=t*.269-.084,h=cross(x,(u-.5)*.39);
   h.y+=(.013+.0012*Math.sin(t*108))*Math.sin(Math.PI*u)*smooth(.187,.091,x);
   return h;
 },0);
 // Rounded muzzle, thickened lips and a flexible corner of the mouth.
 for(const side of [1,-1]){
   const jaw=side<0?1:0;
   const length=jaw?.078:.082;
   function mouth(t,u){
     const edge=Math.sqrt(Math.max(.000001,1.-t**4));
     const span=.02765*edge*(1.-.128*t);
     const lip=.056-.0045*Math.sin(Math.PI*t)+.0037*t*t;
     const crown=.035*(1.-(jaw?.57:.26)*t)*edge;
     return v(.214+length*t,lip+side*(.0012*t+crown*Math.cos(u*Math.PI*.5)),span*Math.sin(u*Math.PI*.5));
   }
   // The pleated skin at the two corners stretches across the gap.
   if(jaw)for(const d of [-1,1]){
     B.set(1,zero,0);
     B.grid(18,14,0x873f37,(t,u)=>{
       const f=.39*t,span=.02765*Math.sqrt(1.-f**4)*(1.-.128*f);
       const pleat=.0012*Math.sin(16*u)*Math.sin(Math.PI*u);
       return v(.214+.08*f,.056-.0045*Math.sin(Math.PI*f)+.0037*f*f+(.5-u)*.003,
         d*(span-.001-pleat-.0041*t));
     },u=>u);
   }
   B.set(0,zero,0);
   B.grid(48,58,skin,(u,t)=>mouth(t,u*2-1),jaw);
   B.set(1,zero,0);
   B.grid(22,37,0x50241f,(u,t)=>{
     const p=mouth(t,1);p.z*=2*u-1;p.y+=side*.009*Math.sin(Math.PI*u)*(1-t);return p;
   },jaw);
   for(const sign of [-1,1]){
     B.set(2,zero,0);
     B.tube(t=>mouth(t,sign),t=>.00091+.00051*Math.sin(t*Math.PI*1.19)+.00023*Math.sin(17*t),jaw?0x8e7254:0x6b4c35,jaw,39,9);
     B.tube(t=>mouth(t,sign*.98).add(v(0,-side*.0013,-.0029*sign)),.00196,0xa76f5b,jaw,29,8);
     // Low, rounded teeth rather than a row of needle-like spikes.
     for(let j=0;j<11;j++){
       const wear=Math.sin(j*17.39+sign*2.7+side*.91),t=.223+j*.071+.0092*wear;
       const p=mouth(t,sign);p.z*=.75;p.y-=side*(.0011+.00044*Math.sin(4*j));
       const radius=.00113+.00041*Math.cos(2.32*j);
       B.oval(p,radius,.0012+.00074*t+.00027*wear,radius,0xbfad8b,jaw,-side*.14,8);
     }
   }
 }
 B.set(1,zero,0);
 B.oval(v(.216,.054,0),.019,.019,.026,0x441918,0,0,18);
 for(const d of [-1,1]){
   B.set(1,zero,0);
   B.oval(v(.156,.045,.031*d),.0067,.00174,.0026,0x201416,0,.98,14);
   const centre=v(.256,.07,.0206*d);
   B.set(0,zero,0);
   B.oval(centre,.00843,.00822,.00508,skin,0,0,28);
   B.set(3,zero,0);
   B.oval(centre.clone().add(v(0,0,.0037*d)),.00528,.00519,.00321,0x341913,0,0,34);
   B.set(2,zero,1);
   const tube=t=>v(.283+.0071*t,.0721+.007*t-.0016*t*t,d*(.0103+.0037*t));
   B.tube(tube,t=>.00148+.00067*Math.sin(Math.PI*t)+.00051*t,0xe9a827,0,13,11);
   B.oval(tube(1),.00118,.00114,.00131,0x3c240d,0,0,12);
   B.set(2,zero,0);
   B.oval(v(.265,.074,.0193*d),.00151,.00132,.0013,0x35271a,0,0,11);
   for(let j=0;j<5;j++){
     const t=.482+.106*j;
     const point=v(.214+.082*t,.056-.0045*Math.sin(Math.PI*t)+.0037*t*t+.004,d*.0273*Math.sqrt(1-t**4)*(1.-.128*t));
     B.oval(point,.00078,.00071,.00064,0x261c16,0,0,8);
   }
 }
 B.finish();
 function update(e,instant){
   const peeking=w.morayVisit>=0;
   group.visible=peeking||w.U.day.value<.72;
   if(!group.visible)return;
   const shelter=smooth(.031,.72,w.U.day.value)*(peeking?.14+.36*(1-smooth(0,5,w.morayVisit)):1);
   group.position.x=anchor.x-.042-.282*shelter-.033*(1+Math.cos(.279*e));
 }
 function view(a,e){
   const aim=anchor.clone().add(v(.142-.031*Math.cos(.279*e),.052,.014*Math.sin(.521*e)));
   const pos=aim.clone().add(v(.195+.035*Math.cos(e*.217),.033,.313));
   return {pos,aim,iris:.167,fov:clamp(43/a,42,91),focus:pos.distanceTo(aim)};
 }
 return {group,view,update};
}

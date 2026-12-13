import * as T from 'three';
import {v,up,forward,TAU,PI,col,rng,put,unit,clamp,gate,smooth,mix,key,blendAlpha} from './base.js';
import {MeshBatch,colonyShader} from './tissue.js';
import {common,marine,lens} from './light.js';
import {flank} from './fish.js';
import {stepping,sweep} from './cleaning.js';
import {carapace} from './exoskeleton.js';

// A segmented caridean. Model units are body lengths. The two pairs of
// antennae attach to the rostrum and bend from the base out, independently.
function animal(w,glass=false){
 const shell=new MeshBatch(),eyes=new MeshBatch(),feelers=new MeshBatch(),R=rng(731);
 const red=col(0xe5421f),lemon=col(0xf4902e),milk=col(0xfff5d6),ivory=col(0xfdfbf4);
 const blood=col(0x9e1811),light=col(0xdcd7ad),copper=col(0xc37945),jet=col(0x070f17);
 const orange=glass?col(0xc6cf87):lemon,white=glass?col(0xe0ecd2):milk;
 const tube=(b,points,width,ca,cb,k=0,seed=0,n=7)=>b.tube(points.map(a=>v(...a)),width,ca,cb,k,0,n,seed);
 if(!glass)carapace(shell);
 else{
   // Thorax, six overlapping saddles, a leaf-shaped telson and paired uropods.
   shell.oval(v(.127,.034,0),v(.229,.114,.106),red,0,.2,28,18);
   shell.oval(v(.302,.038,0),v(.097,.082,.083),lemon,0,.31,22,14);
   tube(shell,[[.231,.089,0],[.29,.123,0],[.357,.112,0],[.473,.152,0]],[.032,.029,.017,.0007],blood,milk,0,.34,10);
   for(let i=0;i<6;i++){
     let s=i/5;
     let q=new T.Quaternion().setFromAxisAngle(v(0,0,1),.15*s+.49*Math.sin(s*PI));
     let p=v(-.054-.336*s,.023-.154*s*s+.012*Math.sin(s*PI),0);
     shell.oval(p,v(.089,.115-.069*s,.097-.061*s),i%2?red:lemon,0,i/6,19,14,q);
     if(i<5)for(let sign of [-1,1]){
       tube(shell,[p.toArray(),[p.x-.048,p.y-.096,sign*.036],[p.x-.083,p.y-.128,sign*.046]],
        [.013,.014,.002],orange,white,2,.117*i*sign);
     }
   }
   for(let i=-2;i<=2;i++){
     let t=i*.5;
     tube(shell,[[-.388,-.121,0],[-.478,-.177,.045*t],[-.527,-.191,.085*t],[-.549+.058*t*t,-.205,.117*t]],
       [.021,.031,.027,.002],red,white,2,t,11);
   }
 }
 for(const side of [-1,1]){
   // Eyes and transparent corneas sit clear of the rostrum.
   tube(shell,[[.267,.053,side*.054],[.337,.119,side*.095]],[.033,.019],orange,white,7);
   const eye=v(.348,.121,.103*side);
   eyes.oval(eye,v(.031,.032,.03),jet,5,side,26,19);
   eyes.oval(eye.clone().add(v(.014,.015,.021*side)),v(.006,.0049,.0048),ivory,6,side,12,8);
   eyes.oval(eye.clone().add(v(-.006,.024,.016*side)),v(.0031,.003,.0024),white,6,side,9,6);
   if(glass)for(let i=0;i<5;i++){
     // Coxa, merus, carpus and narrow dactyl. Three walking pairs and two
     // shorter, independently picking forelimbs.
     let s=i/4,u=-.062+s*.328;
     let seed=(s+.28)*side;
     let elbow=[u+.027,-.075,side*.109];
     let knee=[u-.153+.26*s,-.098+.016*Math.sin(i),side*(.232-.034*s)];
     let foot=[u-.261+.39*s,-.239+.039*s,side*(.196-.047*s)];
     let toe=[foot[0]+.028,foot[1]-.023,foot[2]-.026*side];
     tube(shell,[[u,-.027,.045*side],elbow,knee,foot,toe],[.021,.014,.012,.009,.0012],i<2?orange:milk,white,1,seed);
     shell.oval(v(...knee),v(.015,.015,.015),white,1,seed);
     if(i>2){
       tube(shell,[foot,[foot[0]+.006,foot[1]-.026,foot[2]-.044*side],toe],
         [.012,.006,.002],white,white,1,seed);
     }
   }
   for(let j=0;j<3;j++){
     let seq=[];
     for(let i=0;i<=25;i++){
       let s=i/25;
       let forward=j===0?1.93:j===1?1.28:.537;
       let lift=j===0?1.38:j===1?.17:-.05,out=j===0?.39:j===1?1.06:.16;
       seq.push(v(.341+forward*s*(1.-.19*s),.078+lift*s*(1.-.59*s)-.19*s*s,side*(.049+out*s)));
     }
     feelers.tube(seq,seq.map((_,i)=>mix(glass?.0081:j===2?.0041:.00546,.00096,i/25)),white,ivory,3,0,8,side*(1.+j*.34));
   }
   for(let j=0;j<4;j++){
     tube(shell,[[.279,.031,side*.033],[.354,-.016,side*.064],[.455,-.06-j*.026,side*(.07+.017*j)]],
      [.008,.006,.001],orange,milk,1,side*(1.2+j*.1));
   }
 }
 // On the glass animal the thin digestive tract and a few amber speckles are
 // the only solid parts other than the stalk eyes.
 if(glass){
   tube(eyes,[[.29,.035,0],[.174,.075,0],[0,.056,0],[-.21,.024,0],[-.363,-.086,0]],
    [.006,.017,.009,.006,.002],copper,light,7,0,10);
   for(let j=0;j<29;j++){
     let x=R(-.291,.26),z=R(-.067,.067);
     eyes.oval(v(x,.072-.47*x*x+.082*x,z),v(.005,.0034,.003),R()>.5?copper:white,7,0,6,5);
   }
 }
 const root=new T.Group();w.fauna.add(root);root.scale.setScalar(glass?.035:.096);
 const uniforms={...w.U,glass:unit(glass?1:0),busy:unit(0),gleam:unit(0)};
 const vertexShader=common+lens+`
 attribute vec4 life;
 attribute vec3 aCol;
 varying vec3 baseC,N,P,local;
 varying vec4 meta;
 uniform float busy,glass;
 void main(){
   vec3 p=position;
   baseC=aCol;meta=life;local=position;
   float s=life.w,t=time*(glass>.5?1.21:1.);
   if(life.x==1.){
     float k=smoothstep(.037,.239,-p.y);
     float a=t*(7.2+busy*6.1)+7.23*s;
     p.x+=k*(.038+.024*busy)*sin(a);
     p.z+=k*(.043+.022*busy)*sin(s*13.+t*3.2);
     p.y+=k*max(.0,cos(a))*(.033+busy*.055);
   }else if(life.x==2.){
     p.z+=.017*life.y*sin(11.2*t+p.x*8.);
   }else if(life.x==3.){
     float k=life.y*life.y;
     p.z+=k*(.39*sin(t*1.5+s*2.4)+.163*sin(t*2.88+s));
     p.y+=k*(.36*cos(t*1.89+s*1.14)+.096*sin(t*2.79+s*1.26));
     p.x-=k*.125*sin(t*1.25+s);
   }
   N=normalize(mat3(modelMatrix)*normal);
   P=(modelMatrix*vec4(p,1.)).xyz;
   gl_Position=projectWet(P);
 }`;
 const fragmentShader=common+marine+`
 varying vec3 baseC,N,P,local;
 varying vec4 meta;
 uniform float glass,busy,gleam;
 void main(){
   vec3 n=normalize(N),V=normalize(cameraPosition-P);
   n=faceforward(n,-V,n);
   float part=floor(meta.x+.5);
   vec3 c=baseC;
   float rim=pow(1.-abs(dot(n,V)),2.);
   float a=1.;
   vec3 H=normalize(V+sun);
   float spec=pow(sat(dot(n,H)),43.);
   float tissue=.48;
   float h=meta.y;
   vec2 st=vec2(local.x-.731*local.z,local.y-.36*local.x+.64*local.z);
   vec4 shell=texture2D(stone,st*1.309);
   vec4 grit=texture2D(stone,st*4.61+.328);
   float freckles=smoothstep(.597,.931,.47*grit.r+.53*grit.b+.22*shell.g);
   float scattering=.0;
   if(part<.5&&glass<.5){
     float piece=floor(meta.w+.5);
     float back=clamp((meta.w-piece)/.324,-1.,1.);
     float ring=1.-smoothstep(.078,.312,h);
     float straw=smoothstep(-.053,.281,.21-back+.22*grit.r-.15*grit.g);
     float stripe=.025+.0032*sin(13.31*local.x+shell.g)+.0034*(shell.r-.5)+.0024*(grit.g-.5);
     stripe*=.47+.53*smoothstep(-.402,-.199,local.x);
     float white=(1.-smoothstep(stripe-.003,stripe+.0047,abs(local.z)))*smoothstep(.65,.821,back);
     vec3 sienna=vec3(.891,.207,.013);
     vec3 caramel=mix(sienna,vec3(.871,.501,.178),.467*shell.g+.361*grit.b);
     vec3 scarlet=mix(vec3(.571,.012,.004),vec3(1.044,.059,.012),.19+.47*shell.r+.184*grit.g);
     c=mix(scarlet,caramel,straw);
     c=mix(c,vec3(1.33,1.42,1.286),white);
     float fringe=smoothstep(.58,.88,grit.g+.17*shell.r);
     c*=.694+.31*shell.g+.219*grit.b+.163*(grit.a-.5);
     c+=vec3(.389,.198,.114)*freckles*(.291+.512*straw);
     c+=vec3(.236,.123,.017)*fringe*straw;
     scattering=.3*straw+.292*white;
     if(piece<5.5){
        float edge=1.-smoothstep(.0,.109,h);
        float seam=smoothstep(.72,1.,h);
        c=mix(c,caramel,.42*edge);
        c*=1.-.23*seam;
        c+=vec3(.087,.068,.023)*ring;
     }
     n=normalize(n+vec3(grit.b-.5,grit.r-.5,grit.g-.5)*.068);
     spec=pow(sat(dot(n,H)),67.)*(.27+.468*shell.r+.11*ring);
     tissue=.38+.427*straw;
   }else if(part==9.){
     float index=floor(meta.w+.5),f=(meta.w-index)/.47;
     float seam=smoothstep(.32,.97,abs(f));
     float spot=1.-smoothstep(.123,.181,length(vec2(h-.76,f*.187)));
     float pearl=abs(index)<.5?1.-smoothstep(.44,.649,h):spot;
     c=mix(vec3(.794,.061,.014),vec3(.913,.387,.126),seam);
     c=mix(c,vec3(1.24,1.39,1.28),pearl);
     c*=.724+.332*grit.r+.067*cos(f*29.+.544*shell.b);
     spec*=.284;tissue=.786;
   }else if(part==8.||part==1.){
     c*=.632+.39*grit.r+.248*shell.b;
     c*=.876+.124*cos(22.18*h);
     c=mix(c,vec3(.421,.176,.061),.438*freckles);
     tissue=.786;spec*=.32;
   }else if(part==3.){
     c*=.716+.274*shell.g+.071*sin(450.*h+meta.w);
     tissue=.85;spec*=.075;
   }
   vec3 lit=c*illumination(P,n,.891,tissue)+vec3(.697,.384,.217)*c*day*.246;
   lit+=vec3(.659,.694,.623)*spec*(.21+day*.716);
   lit+=vec3(.113,.148,.161)*rim*(.617+.383*shell.g);
   lit+=c*(.063+.141*day)*scattering;
   if(part==3.)lit+=c*(.16+day*.273);
   if(part==5.){
     float window=pow(sat(dot(n,normalize(V+vec3(.31,.91,.237)))),52.);
     lit=vec3(.002,.005,.008)+vec3(.024,.051,.058)*rim+spec*.31+vec3(.38,.61,.663)*window;
     lit+=vec3(.015,.027,.028)*grit.b;
   }
   if(part==6.)lit=vec3(1.35,1.7,1.53)*(.47+day*.7+gleam*6.8);
   if(glass>.5&&part<4.){
     lit=vec3(.46,.67,.52)*illumination(P,n,.92,.66)+vec3(.31,.48,.52)*rim+spec*1.81;
     a=sat(.033+rim*.16+spec*.45+gleam*.051);
     if(part>=1.)a+=.083;
   }
   gl_FragColor=oceanColor(lit,P);
   #ifdef THIN
     gl_FragColor.a=a;
   #endif
 }`;
 const opts={uniforms,vertexShader,fragmentShader,side:T.DoubleSide};
 const bodyMat=new T.ShaderMaterial(glass?blendAlpha({...opts,defines:{THIN:1},forceSinglePass:true}):opts);
 const eyeMat=glass?new T.ShaderMaterial(opts):bodyMat;
 put(root,shell.make(),bodyMat,'Segmented carapace');
 put(root,feelers.make(),bodyMat,'Flagella');
 put(root,eyes.make(),eyeMat,'Stalk eyes');
 return {root,p:root.position,q:root.quaternion,uniforms,bodyMat};
}

export function station(w){
 const cleaner=animal(w);
 const tenant=animal(w,true);
 const B=new MeshBatch(),base=col(0x854650),tip=col(0xe5b891),R=rng(15);
 const ledge=v(1.355,-2.15,1.347);
 const end=v(1.27,-2.385,1.397);
 // A shaded sponge anchored to the underside of the cleaning ledge.
 for(let j=0;j<8;j++){
   let x=R(-.04,.14),z=R(-.156,.078),h=R(.48,1.08);
   let finish=ledge.clone().lerp(end,h).add(v(x,0,z));
   let thick=R(.014,.031);
   B.tube([ledge.clone().add(v(x,.09,z)),ledge.clone().add(v(x,0,z)),finish.clone().add(v(.02,.065,.016)),finish.clone().add(v(0,.023,0)),finish],
     [thick,thick*1.3,thick*.89,thick*.72,thick*.98],base,tip,6,0,10);
   B.oval(finish.clone().add(v(0,-.0006,0)),v(.73*thick,.003,.73*thick),col(0x321521),6,.17,12,6);
 }
 put(w.land,B.make(),colonyShader(w.U),'Hanging sponges');
 const {tang}=w.life;
 const gait=stepping(cleaner,tang,cleaner.bodyMat);
 const normal=new T.Quaternion(),poise=new T.Quaternion(),rake=new T.Quaternion(),walking=v(),arrival=v(),zAxis=v(0,0,1);
 const shelter=v(1.327,-2.314,1.45);
 const basis=new T.Matrix4(),axis=v(),outward=v(),lat=v();
 function update(t,e,dt,reset){
   const release=1-smooth(.005,.164,w.roam);
   const emerge=gate(t,165,178,202,208)*release;
   const deck=gate(t,180.04,183.45,198.4,201.84)*(1-smooth(.0,.021,w.roam));
   const busy=gate(t,183,186,197,199)*release;
   const groom=busy*sweep(e);
   const s=key(t,[[158,.0,.0,.0],[168,-.006,.013,.016],[174,-.037,-.031,.021],[179,-.071,-.075,.019],
     [182,-.075,-.13,.047],[187,-.055,-.14,.06],[199,-.055,-.14,.06],[201,-.063,-.116,.036],[204,-.051,-.048,.017],[208,0,0,0]]);
   cleaner.p.copy(shelter).addScaledVector(walking.set(...s),release);
   cleaner.p.x+=.0027*Math.sin(e*3.41);
   cleaner.p.y+=.004*Math.cos(e*2.13);
   normal.setFromAxisAngle(zAxis,-1.86+.28*Math.sin(e*.51)+.34*emerge);
   normal.multiply(rake.setFromAxisAngle(forward,.93+.27*emerge));
   cleaner.q.copy(normal);
   if(deck>0){
     const x=.064+.032*groom,y=.055-.021*groom;
     const z=flank(tang,x,y);
     const dx=(flank(tang,x+.001,y)-flank(tang,x-.001,y))*500;
     const dy=(flank(tang,x,y+.001)-flank(tang,x,y-.001))*500;
     axis.set(1,0,dx).normalize();outward.set(-dx,-dy,1).normalize();
     lat.crossVectors(axis,outward).normalize();
     arrival.set(x,y,z).addScaledVector(outward,.0214+.00087*Math.cos(e*5.2));
     arrival.applyQuaternion(tang.q).add(tang.p);
     cleaner.p.lerp(arrival,deck);
     poise.copy(tang.q).multiply(rake.setFromRotationMatrix(basis.makeBasis(axis,outward,lat)));
     poise.multiply(rake.setFromAxisAngle(up,.12+.24*groom+.07*Math.sin(e*2.61)))
       .multiply(rake.setFromAxisAngle(zAxis,-.078-.11*groom+.048*Math.sin(e*4.13)));
     cleaner.q.slerp(poise,deck);
   }
   gait.update(e,deck,busy);
   cleaner.uniforms.busy.value=busy;
   let shy=gate(t,262,270,281,291);
   let withdraw=gate(t,243,252,264,269);
   tenant.p.set(1.376-.016*shy+.0027*Math.sin(e*.56),-1.793+.00074*Math.sin(e*2.)-.027*withdraw,1.363+.008*shy+.002*Math.sin(e*.42));
   tenant.q.setFromEuler(new T.Euler(-.13,2.99+.091*Math.sin(e*.72),-.072,'YXZ'));
   tenant.uniforms.gleam.value=gate(t,270,273,274,276)+.072*Math.sin(e*1.56);
 }
 return {cleaner,tenant,gait,update};
}

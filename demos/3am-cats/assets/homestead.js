// Three places from Cat Corner, rebuilt out of actual upholstery, posts,
// corrugated stock and toys. Local +Z is out of the front of each piece.
import * as T from './three.module.min.js';
import {group,model,mesh,vec,shadow,step,PI,sin,cos,clamp,mix} from './shapes.js';
import {nap} from './coat.js';
import {shadowsGLSL} from './shadows.js';
import {glowLevel,sensitivity} from './optics.js';
export const tree=[-3.223,.625,-1.058],stool=[2.775,.471,1.86],chest=[-2.815,.006,-4.214];
export const perchT='Taco’s tree',perchC='Cosmo’s ottoman';
export const owns=seat=>seat===perchT||seat===perchC;
export function furnish(props){
  const {blocks,ledges}=props;
  if(ledges.some(p=>p.id===perchT))return;
  blocks.push([tree[0]-.023,tree[2],.75,.757,1.162,'cat tree'],
    [stool[0],stool[2],.814,.868,.465,'ottoman'],
    [chest[0],chest[2],.449,.553,.191,'hoard']);
  ledges.push({id:perchT,p:tree.slice(),yaw:PI/2,pitch:-.283,front:.435},
    {id:perchC,p:stool.slice(),yaw:-PI/2,pitch:-.228});
}
// Bevel on the actual silhouette. Redistribute rings to both fillets;
// normalise each rounded corner analytically to remove box seams.
export function cushion(w,h,d,r,tuft=0,n=8){
  r=Math.min(r,.499*Math.min(w,h,d));
  const g=new T.BoxGeometry(w,h,d,n,n,n),p=g.attributes.position,N=g.attributes.normal;
  const v=vec(),q=vec(),l=vec(w/2-r,h/2-r,d/2-r),a=vec().copy(l).negate();
  for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i);
    v.set(.5*w*sin(PI*v.x/w),.5*h*sin(PI*v.y/h),.5*d*sin(PI*v.z/d));
    q.copy(v).clamp(a,l);v.sub(q).normalize();
    N.setXYZ(i,v.x,v.y,v.z);q.addScaledVector(v,r);
    if(tuft){
      const u=q.x/w,z=q.z/d,f=(1.-4*u*u)*(1.-4*z*z);
      q.y+=tuft*Math.max(0,v.y)*f*(.762+.112*cos(u*25)*sin(z*22)+.126*sin(6*u+z));
    }
    p.setXYZ(i,q.x,q.y,q.z);
  }
  return g;
}
export function wrapCord(cord,c,x,y,z,w,d,r,width){
  const ring=[];
  for(let j=0;j<4;j++)for(let i=0;i<=8;i++){
    const a=(j+i/8)*PI/2;
    ring.push([x+(j===0||j===3?1:-1)*(w/2-r)+r*cos(a),y,z+(j<2?1:-1)*(d/2-r)+r*sin(a)]);
  }
  cord(c,[...ring,ring[0]],width,76,6);
}
export function cloth(illumination){
  return new T.ShaderMaterial({uniforms:{...illumination,fuzz:{value:nap},exposure:sensitivity,embers:glowLevel},
    vertexColors:true,side:T.DoubleSide,
    vertexShader:`varying vec3 at,woven,N,dye;
    void main(){
      at=(modelMatrix*vec4(position,1.)).xyz;
      N=normalize(mat3(modelMatrix)*normal);dye=color;woven=position;
      gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
    }`,
    fragmentShader:`
    varying vec3 at,woven,N,dye;
    uniform sampler2D fuzz;
    ${shadowsGLSL}
    void main(){
      vec3 n=normalize(N);if(!gl_FrontFacing)n=-n;
      vec3 eye=normalize(cameraPosition-at);
      vec2 uv=vec2(woven.x*.93+woven.z*.71,woven.y+.431*woven.z-.321*woven.x);
      float fibre=texture2D(fuzz,uv*6.53).r;
      float flake=texture2D(fuzz,uv*1.461).r;
      float worn=texture2D(fuzz,uv*.669).r;
      vec2 lines=uv*vec2(1990.,2750.);
      float warp=.052*sin(lines.x+.87*flake)*sin(lines.y)*(1.-smoothstep(1.,3.,length(fwidth(lines))));
      vec3 albedo=dye*(.58+.44*fibre+.27*flake+.134*worn+warp);
      vec3 source=at.z>0.?vec3(3.51,1.72,3.17):vec3(.124,1.73,-5.34);
      vec3 key=normalize(source-at);
      float light=max(0.,dot(n,key)),up=.5+.5*n.y;
      vec3 shade=vec3(.099,.123,.18)+up*vec3(.105,.111,.127)+light*vec3(.356,.458,.637);
      vec3 d=(at.z>0.?vec3(-2.86,1.04,1.57):vec3(1.81,1.12,-3.92))-at;
      shade+=vec3(1.,.547,.237)*max(0.,dot(n,normalize(d)))*1.79/(1.43+dot(d,d));
      float glint=pow(1.-max(0.,min(1.,dot(n,eye))),3.);
      vec3 tint=albedo*shade+(.003+albedo*.015)*glint*(.46+fibre);
      tint*=mix(.466,1.,smoothstep(.01,.129,at.y));
      tint=lamplight(tint,albedo,at,n);
      gl_FragColor=vec4(max(tint,vec3(.0002))*exposure,1.);
      #include <colorspace_fragment>
    }`});
}
function spring(cord,dye,x,y,z,r=.018){
  const chain=[];
  for(let k=0;k<=88;k++){
    const a=k*PI/6;
    chain.push([x+k*.00094,y+r*cos(a),z+r*sin(a)]);
  }
  cord(dye,chain,.00255,116,5);
}
function post(a,x,y,z,h,r,c){
  const {add,cord}=a;
  add(new T.CylinderGeometry(r,r*1.009,h,30,1),c,x,y+h/2,z);
  const path=[];
  const loops=Math.ceil(h/.008);
  for(let i=0;i<=loops*12;i++){
    const ang=i*PI/6,dr=r*(1+.011*sin(ang*1.176));
    path.push([x+dr*sin(ang),y+h*i/(12*loops),z+dr*cos(ang)]);
  }
  cord(c==='#191823'?'#292631':'#bf9d71',path,.00383,loops*13,4);
}
function tower(root,fabric){
  const g=group(root,tree[0],0,tree[2]);g.rotation.y=PI/2;g.name='Cherry and charcoal · Taco';
  const ink='#191823',red='#ac2136';
  const piece=model(g,a=>{
    const {add,ball,box,cord}=a;
    const platform=(x,y,z,w,d)=>{
      add(cushion(w,.043,d,.019,.002,15),ink,x,y-.021,z);
      const radius=Math.min(.132,w*.21);
      // A split red binding disappears under the black pile.
      add(cushion(radius*2,.0436,d+.001,.019,.001,12),red,x-w*.19,y-.0208,z);
      add(cushion(w,.007,d*.83,.003),ink,x,y-.045,z);
      for(let k=0;k<87;k++){
        const u=sin(71.9*k);
        const X=x+w*.465*u,Y=y-.015+.011*sin(k*18.3),Z=z+d*.5;
        const C=Math.abs(X-x+w*.19)<radius?'#ce4350':'#46414a';
        cord(C,[[X,Y,Z-.002],[X+.003,Y+.001,Z+.001],[X+.006,Y+.004*sin(k),Z+.002]],.00046,3,3);
      }
    };
    platform(0,.053,0,.694,.7);
    platform(0,.623,0,.637,.668);
    platform(.004,1.087,-.082,.629,.504);
    for(const side of [-1,1]){
      const x=side*.216;
      post(a,x,.05,-.162,.526,.052,ink);
      post(a,side<0?-.166:.185,.622,side<0?-.087:.129,.416,.052,ink);
    }
    post(a,-.203,.053,.225,.52,.046,'#b3997c');
    // Low felt-lined hide, recessed opening with bound arched lip.
    add(cushion(.365,.269,.334,.058),ink,.033,.189,-.068);
    ball('#060509',.035,.17,.1,.116,.114,.007);
    const arch=Array.from({length:41},(_,i)=>[.035+.118*cos(i*PI/20),.17+.115*sin(i*PI/20),.105]);
    cord('#753342',arch,.0067,58,7);
    cord('#44404a',[[.251,.579,.219],[.251,.481,.222],[.253,.391,.217]],.00195);
    ball('#bb2943',.253,.371,.217,.031,.033,.031);
    // Concentric wood race with captive cork ball from the carpet photo.
    for(let j=0;j<3;j++){
      const r=.104-.034*j;
      add(new T.CylinderGeometry(r,r+.004,.033,42),'#b88956',.418,.029+.033*j,.273);
      add(new T.TorusGeometry(r,.0041,7,42),'#6e4631',.418,.04+.033*j,.273,1,1,1,[PI*.5,0,0]);
      const a=1.83*j+.214;
      ball(['#df7e48','#ba3347','#b59426'][j],.418+r*cos(a),.031+.033*j,.273+r*sin(a),.013,.014,.013);
    }
  },fabric);
  piece.name='Taco’s cat tree';
  shadow(g,1.24,1.257).position.y=.019;
  // Back of a folded square of cocoa-and-cream carpet is visible from floor level.
  model(g,({add,cord})=>{
    add(cushion(1.39,.008,1.02,.004),0x634635,.029,.006,.094);
    for(let j=0;j<4;j++)for(let k=0;k<3;k++){
      add(cushion(.344,.005,.336,.0024),['#b8a28b','#4d382c','#d3bf9d','#997762'][(j+(k===1?1:3)+k*j)%4],(j-1.5)*.345+.029,.0116,(k-1)*.337+.094);
    }
    spring(cord,'#f551a6',-.502,.033,.26);
  },fabric);
  return g;
}
function ottoman(root,fabric){
  const g=group(root,stool[0],0,stool[2]);g.name='Pale chenille · Cosmo';
  g.rotation.y=-PI/2;
  const shade=shadow(g,1.531,1.513);shade.position.y=.014;
  model(g,({add,cord,box,ball})=>{
    for(let s of [-1,1])for(let d of [-1,1]){
      add(new T.CylinderGeometry(.052,.034,.094,14),'#644937',s*.324,.048,d*.312);
    }
    add(cushion(.846,.261,.789,.054,.008,18),'#c3b3a0',0,.203,0);
    wrapCord(cord,'#b2a590',0,.108,0,.847,.791,.041,.0041);
    add(cushion(.817,.058,.768,.022),'#a6998b',0,.339,0);
    add(cushion(.862,.129,.807,.062,.0085,27),'#e5d8c4',0,.398,0);
    wrapCord(cord,'#dfc9b1',0,.392,0,.865,.808,.054,.0042);
    for(let i=0;i<57;i++){
      const x=-.367+i*.013;
      cord('#f1ebd8',[[x,.391,.407],[x+.002,.39,.408],[x+.007,.392,.408]],.00084,3,4);
    }
    // A few of the black hairs left on light chenille.
    for(let i=0;i<61;i++){
      const x=.319*sin(i*7.761),z=.26*sin(i*27.9);
      const y=.463+.007*(1-x*x*5.4)*(1-z*z*6.1);
      cord('#675b54',[[x,y,z],[x+.007,y+.0007,z+.003],[x+.014,y,z+.004*sin(7*i)]],.00028,4,3);
    }
    spring(cord,'#da3472',.173,.029,.466);
  },fabric).name='Cosmo’s ottoman';
  return g;
}
function hoard(root,fabric){
  const g=group(root,...chest);g.rotation.y=PI/2;g.name='The parcel · Luca';
  shadow(g,1.08,.818).position.y=.013;
  const kraft='#b18559',inside='#805436',edge='#dfb477';
  model(g,({box,add,ball,cord})=>{
    box(inside,0,.009,0,.535,.013,.406);
    for(let s of [-1,1]){
      box(kraft,.265*s,.097,0,.006,.179,.403);
      for(let i=0;i<32;i++)box(i%2?edge:kraft,.265*s,.188,i*.0125-.195,.005,.004,.01);
    }
    box(kraft,0,.094,-.201,.53,.177,.006);
    box('#ac7543',0,.071,.201,.53,.129,.006);
    for(let i=0;i<68;i++){
      const y=.013-.011*step(.62,.971,i/68)+.006*sin(123.36*i)+.003*cos(i*1.7);
      box(kraft,-.261+i*.0078,.135+y/2,.201,.00784,y,.006);
      box(edge,-.261+i*.0078,.135+y,.201,.005,.0019,.0061);
    }
    // One creased flap and strips of trailing kraft tape. Label is fictitious.
    box(kraft,0,.217,-.259,.485,.005,.144,[.536,0,-.007]);
    box('#ce7842',-.191,.074,.205,.082,.122,.0026);
    for(let i=0;i<17;i++)box('#442c1a',.169+i*.004,.074,.2048,i%4?.001:.0024,.068,.0016);
    for(let y of [.056,.093])box('#523729',.018,y,.205,.184,.0022,.0017);
    for(let i=0;i<3;i++)ball('#543e2e',-.095+i*.009,.088+(i===1?.017:.01),.205,.004,.006,.0018);
    ball('#543e2e',-.086,.088,.205,.009,.006,.0018);
    const dyes=['#7dcae8','#8fc4af','#d85b83','#f2cc74','#6665c2','#fff4c9','#e98668'];
    for(let i=0;i<22;i++){
      const x=(i%5-2)*.087+.009*cos(i*17);
      const z=Math.floor(i/5)*.069-.137;
      const r=.035+.005*sin(11*i);
      ball(dyes[(i*3)%7],x,r+.021,z,r,r*1.08,r);
      if(i%3===0)ball(dyes[(i+1)%7],x+.023,.101,z-.012,r*.91,r,r*.911);
    }
    spring(cord,'#efe352',-.123,.114,.087,.024);
    spring(cord,'#514fac',.05,.096,-.012);
    cord('#b73939',[[.205,.119,.141],[.04,.168,0],[-.181,.214,-.149]],.0059);
    cord('#f2ddbe',[[-.178,.215,-.146],[-.2,.224,-.186],[-.249,.251,-.203]],.013,16,8);
    for(let i=0;i<5;i++)ball(['#e6d0b8','#edaaa0','#eec4c7','#b5ded9','#ce92be'][i],-.25,.239+.022*i,-.177,.021,.015,.021);
    for(let s of [-1,1])ball('#0c0b17',-.25+s*.008,.33,-.157,.0036,.0039,.003);
    cord('#dab860',[[-.25,.34,-.177],[-.253,.413,-.182],[-.288,.437,-.22]],.0013);
    cord('#b79461',[[-.259,.17,-.19],[-.302,.39,-.212],[-.287,.437,-.22]],.005);
    // Frayed feather vanes.
    for(let i=0;i<26;i++){
      let x=-.21+.0043*i,z=.268;
      for(let s of [-1,1])cord(i%2?inside:edge,[[x,.018,z],[x+.02,.021,z+s*.008],[x+.033,.017,z+s*.017*sin(i*PI/26)]],.00092,4,3);
    }
    cord(inside,[[-.232,.018,.268],[-.163,.022,.268],[-.076,.015,.268]],.00152);
  },fabric).name='Luca’s toys';
  model(g,({add})=>add(cushion(1.416,.008,1.275,.004),'#a9937e',.001,.003,.247),fabric);
  return g;
}
export function keepsakes(scene,props,illumination){
  furnish(props);
  const root=group(scene);root.name='Cat Corner';root.userData.reflect=true;
  const material=cloth(illumination);
  const tree=tower(root,material),pouf=ottoman(root,material),parcel=hoard(root,material);
  return {root,material,tree,pouf,parcel};
}

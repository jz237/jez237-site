import * as T from './three.module.min.js';
import {model,group,glow,shadow,mesh,vec,step,clamp,mix,PI,sin,cos,unlit} from './shapes.js';
import {knocks} from './sound.js';
export const truthTime=7.6, humanTime=11.62;
function mouse(scene){
  const root=group(scene),body=group(root),head=group(body,0,.047,.054);
  const feet=[];
  shadow(root,.147,.224);
  model(body,({ball,cord})=>{
    ball('#8b7060',0,.036,-.013,.037,.038,.064);
    ball('#b9a387',0,.023,-.001,.033,.019,.054);
    ball('#735646',0,.042,-.042,.035,.038,.036);
    cord('#c98d7e',[[0,.026,-.059],[-.018,.007,-.103],[-.032,.006,-.153],[-.02,.005,-.206],[.024,.006,-.225]],.0033,19);
  });
  model(head,({ball,cord})=>{
    ball('#8f7560',0,0,0,.029,.028,.035);
    ball('#c4a480',0,-.009,.023,.018,.014,.024);
    ball('#d39b87',0,-.006,.045,.006,.004,.004);
    for(let s of [-1,1]){
      ball('#68473b',s*.021,.023,-.014,.019,.023,.009,[0,s*.629,0]);
      ball('#d4938a',s*.022,.023,-.009,.016,.018,.005,[0,s*.629,0]);
      ball('#14121a',s*.021,.005,.02,.007,.007,.007);
      ball('#ffffff',s*.023,.008,.025,.0021,.0021,.0021);
      for(let j=0;j<4;j++)cord('#f3dbc0',[[s*.011,-.009,.039],[s*.037,-.014+j*.002,.046],[s*.059,-.018+j*.008,.032+j*.004]],.00038,6,4);
    }
    ball('#ffc477',0,-.022,.034,.016,.006,.005,[0,-.35,.03]);
    cord('#9b622e',[[-.011,-.022,.034],[0,-.021,.039],[.012,-.023,.042]],.0007,4,4);
  });
  for(let j=0;j<4;j++){
    let x=(j%2===0?-1:1)*.021,z=j<2?.037:-.032;
    const foot=group(body,x,.023,z);
    model(foot,({ball})=>{
      ball('#825b45',0,-.004,0,.007,.015,.009);
      ball('#e4aa94',0,-.018,.004,.006,.004,.014);
    });feet.push(foot);
  }
  const curve=new T.CatmullRomCurve3([[2.241,.116,.121],[2.24,.106,.235],[2.235,.009,.368],[2.02,.003,.644],[2.122,.003,.743],[2.345,.003,.737],[2.656,.004,.641],[3.235,.001,.65]].map(p=>vec(...p)));
  return {root,head,update(t){
    let u=step(.43,2.86,t)*.387+step(4.567,6.718,t)*.613;
    let move=step(.44,.92,t)*(1-step(2.27,2.847,t))+step(4.545,4.848,t)*(1-step(6.544,6.751,t));
    root.position.copy(curve.getPointAt(u));
    let tangent=curve.getTangentAt(Math.max(.064,u));
    root.rotation.y=Math.atan2(tangent.x,tangent.z)-.398*(1-move);
    body.position.y=.002*sin(t*6)+move*Math.abs(.009*sin(t*25));
    head.rotation.y=.47*sin(t*2.6)+.165*cos(t*6);
    head.rotation.x=-.467*(1-move)+.09*sin(t*11);
    head.position.y=.048+.006*sin(t*5)+(1-move)*.014;
    for(let i=0;i<4;i++)feet[i].rotation.x=sin(t*24+i*3)*.849*move;
  }};
}
function tumbler(scene,anchor){
  let root=group(scene),cup=group(root,0,-.076,0);
  const [x,y,z]=anchor;
  const mat=new T.MeshPhongMaterial({color:0xa3d7ec,transparent:true,opacity:.26,shininess:122,specular:0xffffff,side:T.DoubleSide,depthWrite:false});
  const profile=[[0,0],[.041,0],[.05,.151],[.046,.151],[.037,.012],[0,.012]].map(p=>new T.Vector2(...p));
  mesh(cup,new T.LatheGeometry(profile,32),mat);
  let water=mesh(cup,new T.CylinderGeometry(.044,.037,.088,28),mat.clone(),0,.056,0);water.material.opacity=.37;
  model(cup,({add,cord})=>{
    for(let [h,r] of [[.15,.048],[.099,.045],[.012,.039],[.003,.04]]){
      add(new T.TorusGeometry(r,.00185,5,28),h===.099?'#8ec2df':'#e2eef3',0,h,0,1,1,1,[PI/2,0,0]);
    }
    for(let j of [.426,.57,2.7,3.619,4.255]){
      let p=h=>[sin(j)*(.04+h*.067),h,cos(j)*(.04+h*.067)];
      cord('#d9efee',[p(.012),p(.071),p(.147)],j<1?.0015:.00085,4,3);
    }
  },unlit);
  const bits=group(scene,x-.461,.013,z-.338);
  let pool=mesh(bits,new T.CircleGeometry(.375,30),new T.MeshBasicMaterial({color:0x95d7f7,transparent:true,opacity:.167,depthWrite:false}));
  pool.rotation.x=-PI/2;
  const pieces=[];
  for(let i=0;i<5;i++){
    const batch=group(bits);
    model(batch,({add,ball})=>{
      for(let j=0;j<9;j++){
        let a=(i*9+j)*2.399,r=.035+.515*((j*17+i*3)%21)/21;
        add(new T.TetrahedronGeometry(1),['#8db5c9','#cbebfd','#ffe4af','#5d93ae'][j%4],r*cos(a),.012+j*.001,r*sin(a),.018+j*.003,.006,.012,[.125,a,.129]);
      }
    },unlit);pieces.push(batch);
  }
  const glint=glow(scene,[x,y+.119,z],'#a4ddff',.23,.35);
  let touch=null;
  const toe=vec();
  return {root,bits,get touch(){return touch},update(t=-1,paw=null){
    const end=knocks[3];
    if(t<0)touch=null;
    if(paw&&t>=knocks[2]&&!touch){
      toe.set(0,-.149,.023);paw.localToWorld(toe);
      const r=Math.hypot(toe.x-x,toe.z-z);
      if(r<.087&&toe.y>y-.019&&toe.y<y+.171)touch={at:t,r,point:toe.toArray()};
    }
    const start=(touch?.at??end)+.137;
    const k=touch?step(start,end,t):0,pre=touch?step(touch.at,start,t):0;
    root.visible=!touch||t<end;bits.visible=!root.visible;
    const fall=touch?clamp((t-start)/Math.max(.105,end-start)):0;
    root.position.set(x-.409*fall-.052*pre,y+.076+.018*pre-.737*fall*fall,z-.307*fall-.031*pre);
    root.rotation.set(-k*1.655-.073*pre,k*1.67,k*2.82+.217*pre);
    glint.visible=root.visible;glint.position.copy(root.position);glint.position.y+=.047;
    if(!bits.visible)return;
    pool.scale.set(.33+step(0,1.7,t-end),.128+.42*step(0,1.22,t-end),1);
    for(let [i,g] of pieces.entries()){
      let u=clamp((t-end)/(.42+i*.116));
      g.position.y=Math.abs(sin(PI*1.965*u))*(1-u)*(.142+i*.043);
      g.rotation.y=u*.35;g.scale.set(.051+u,1,.051+u);
    }
  }};
}
function hop(cat,t,when,from,to,angle,len,arc){
  let u=clamp((t-when)/len+1);
  cat.root.visible=u>0;
  if(u===0)return;
  cat.root.position.lerpVectors(from,to,u);cat.root.position.y+=sin(u*PI)*arc;
  cat.root.rotation.y=angle;
  cat.root.rotation.x=sin((u-.5)*PI)*.25*(1-step(when-.034,when+.157,t));
  cat.pose(t,1-step(.83,1,u),.176+.175*step(when,when+.156,t));
  cat.shade.visible=u>.975;
}
export function finale(scene,props,cast){
  const thief=mouse(scene),glass=tumbler(scene,props.anchors.glass);
  const {luca,cosmo,taco}=cast;
  const bed=vec(-2.874,1.077,2.668),start=vec(2.02,.253,1.187);
  const gaze=vec(),eye=vec();
  function reset(){thief.root.visible=false;glass.update();for(let c of Object.values(cast)){c.root.rotation.x=0;c.shade.visible=true}}
  reset();
  function reveal(camera,t,aspect,subdued){
    for(let c of Object.values(cast))c.root.visible=false;
    thief.root.visible=t>.386&&t<6.733;thief.update(t);glass.update();
    let p=thief.root.position;
    const close=step(.4,2.91,t),exit=step(4.39,6.61,t);
    eye.set(1.969+.083*close+.58*exit,.239-.092*close+.088*exit,1.062+.127*close+.083*exit);
    if(subdued)eye.set(2.14,.224,1.396);
    camera.position.copy(eye);
    gaze.copy(p);gaze.y+=.063;gaze.z+=.043;gaze.x+=.021;
    camera.lookAt(gaze);
    return {title:'What the cats knew',caption:t>1.15&&t<6.67?'One mouse. One stolen oat.':null,
      lid:1-step(0,.65,t)+step(6.073,7.41,t),fov:(subdued?42:43-13*close+12*exit)+(aspect<1?Math.min(40,15/aspect):0)};
  }
  function replay(camera,t,aspect,subdued){
    thief.root.visible=false;
    hop(luca,t,knocks[0],vec(-.438,.41,-1.167),vec(-.542,.012,.406),.255,.811,.298);
    if(t>knocks[0]){
      let z=step(2.22,3.733,t);
      luca.root.position.set(-.542+2.005*z,.014,.406+.257*z);
      luca.root.rotation.y=.255+1.562*step(2.079,2.492,t);
      luca.pose(t,sin(PI*z),.129);
    }
    hop(cosmo,t,knocks[1],vec(1.041,.766,4.753),vec(-1.428,.827,3.124),-2.174,.933,.554);
    if(t>knocks[1]){
      const u=step(4.87,6.892,t);
      cosmo.root.position.set(-1.428,.827-.016*sin(PI*step(4.51,4.856,t)),3.124);
      cosmo.root.rotation.y=-2.174-1.507*u;
      cosmo.pose(t,.05,.086+.3*step(7.093,7.872,t),.45);
    }
    hop(taco,t,knocks[2],vec(-1.43,.849,2.652),vec(-.632,.661,1.623),-2.62,.708,.498);
    if(taco.root.visible){
      taco.root.rotation.y=-.069-2.551*step(6.341,6.93,t);
      taco.pose(t,1-step(6.82,6.947,t),.41*step(6.89,7.361,t),.083);
      taco.legs[3].rotation.x-=1.087*(step(7.02,7.217,t)-step(7.291,7.632,t));
      taco.skull.rotation.y=-.147+.543*step(8.044,9.561,t);
    }
    glass.update(t,taco.legs[3]);
    let lid=.975,jolt=0,caption='';
    for(let i=0;i<4;i++){
      let w=t-knocks[i];
      if(w<0)continue;
      const a=[.386,.519,.849,1][i];
      lid-=a*step(-.087,.233,w)*(i===3?1:1-step(.239,.923,w));
      jolt+=Math.exp(-7*w)*sin(w*17)*(i===3?1.85:.83);
      if(w<(i===3?1.65:.748))caption=i===3?'Glass.':'Thump.';
    }
    if(subdued)jolt=0;
    let wake=step(7.48,8.573,t);
    camera.position.copy(bed);camera.position.y+=.155*wake+.017*jolt;
    const one=step(1.34,2.08,t)-step(2.69,3.89,t),two=step(3.58,4.4,t)-step(5.31,6.471,t);
    const move=subdued?0:1;
    camera.lookAt(-.428-.37*wake,.579-.261*wake+.052*jolt-(one*.227-two*.185)*move,1.42-.128*wake+move*(1.547*two-.718*one));
    return {title:'What woke the human',caption,lid:clamp(lid+step(10.236,11.62,t)),fov:aspect<1?83:53};
  }
  return {reset,reveal,replay,thief,glass};
}

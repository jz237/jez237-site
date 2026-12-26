import * as T from './three.module.min.js';
import {model,group,step,unlit,sin,cos,mix} from './shapes.js';
import {balance} from './weight.js';
import {satin,cheeks,tips,plumeHair,eyes} from './coat.js';
const coats={
  luca: {base:'#222129',iris:'#dbc858',accent:'#de9c4a'},
  cosmo:{base:'#1e232b',iris:'#86c79c',accent:'#78dccc'},
  taco: {base:'#241e23',iris:'#b9d76f',accent:'#ec9094'}
};
const wide=new T.SphereGeometry(1,48,32),face=new T.SphereGeometry(1,64,44),small=new T.SphereGeometry(1,28,20);

// A fixed 3D field in rest space, sampled once when the meshes are built.
// Shared coordinates carry patches across the muzzle, toes and haunches.
function grain(x,y,z){
  const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);
  const u=step(0,1,x-a),v=step(0,1,y-b),w=step(0,1,z-c);
  function hash(i,j,k){
    let h=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,1442695041);
    h=Math.imul(h^(h>>>13),1274126177);
    return (h^(h>>>16))/2147483648;
  }
  const row=(j,k)=>mix(hash(a,j,k),hash(a+1,j,k),u);
  const layer=k=>mix(row(b,k),row(b+1,k),v);
  return mix(layer(c),layer(c+1),w);
}
const soot=new T.Color(coats.taco.base),rust=new T.Color('#a64a21');
const amber=new T.Color('#eea14d'),swatch=new T.Color();
function tortie(x,y,z){
  const n=k=>grain(x*k+5.8,y*k+1.7,z*k-2.3);
  const coarse=n(14),fine=n(43),fleck=n(104);
  let patch=coarse+.61*fine+.4*fleck;
  // An off-centre copper flash, broken up by smaller dark flecks.
  if(z>.226&&y>.198){
    const blaze=1-step(.008,.039,Math.abs(x+.018+(y-.286)*.36+fine*.019));
    patch+=.75*blaze-.19;
  }
  const edge=step(.045,.224,patch);
  return swatch.copy(rust).lerp(amber,step(-.22,.88,n(26)+fleck*.39)).lerp(soot,1-edge);
}
function fur(id,part){
  if(id!=='taco')return;
  const {x,y,z}=part.position,s=part.scale;
  return v=>tortie(x+s.x*v.x,y+s.y*v.y,z+s.z*v.z);
}
function coatBall({add,ball},id,part){
  const {base}=coats[id],paint=fur(id,part);
  return (x,y,z,w,h,d,rot=[0,0,0],geo=small)=>{
    if(!paint||w<.023)return ball(base,x,y,z,w,h,d,rot,paint);
    add(geo,base,x,y,z,w,h,d,rot,paint);
  };
}
function ear(head,x,id){
  const a=coats[id].base,b=id==='taco'&&x===1?'#b95e2f':a;
  const g=group(head,x*.057,.053,0);
  const tri=[[-.052,0,.03],[.045,.002,.008],[.028,.099,-.024],[0,-.02,-.045]];
  model(g,({add,cord})=>{
    let pts=[];
    for(let i of [0,1,2,0,2,3,2,1,3,0,3,1]){
      const [p,q,r]=tri[i];pts.push(p*x,q,r);
    }
    let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pts,3));geom.computeVertexNormals();
    add(geom,b);add(geom,'#a36662',0,.012,.012,.66,.69,.65);
    tips(add,b,x);
    cord(b,tri.slice(0,3).map(([p,q,r])=>[p*x,q,r]),.005,6,4);
    for(let i=0;i<4;i++)cord('#e1c4a5',[[.021*x,-.01,.03],[x*(i-2)*.008,.028+.005*i,.016]],.0013,3,3);
  },satin);
  return g;
}
function headParts(head,id){
  const {iris}=coats[id],dark='#100f16';
  const ears=[ear(head,-1,id),ear(head,1,id)];
  model(head,parts=>{
    const {ball,cord}=parts,pelt=coatBall(parts,id,head);
    pelt(0,0,0,.105,.092,.098,undefined,face);
    cheeks(parts.add,coats[id].base,fur(id,head));
    for(let s of [-1,1]){
      pelt(.026*s,-.023,.083,.037,.035,.034);
      for(let i=0;i<5;i++){
        let y=-.036+i*.006;
        ball('#65514d',s*(.031+i%2*.007),y,.115,.0017,.0014,.0014);
        cord('#eae0cf',[[s*.029,y,.111],[s*.087,y+.01,.127],[s*(.153+.006*i),y+.013*(i-2),.099]],.00084,8,3);
      }
      cord(dark,[[0,-.032,.114],[.013*s,-.039,.116],[.028*s,-.035,.111]],.0014,4,4);
    }
    ball(id==='taco'?'#8b514a':'#4e3841',0,-.014,.118,.015,.009,.008);
    ball('#341f28',0,-.022,.118,.006,.006,.004);
    cord(dark,[[0,-.022,.118],[0,-.033,.115]],.002,3,4);
  },satin);
  const blink=group(head,0,.012,.072);
  model(blink,({ball})=>{
    for(let x of [-1,1]){
      const r=[.091,x*.422,x*(id==='cosmo'?.282:.159)];
      ball(dark,x*.047,.001,.009,.031,.026,.013,r);
    }
  },unlit);
  return {blink,ears,light:eyes(head,blink,iris,id==='cosmo')};
}
// Each tail is a tapered skin, not a chain of overlapping beads.
function plume(parent,id){
  let path={
    luca:[[0,0,0],[-.051,.112,-.117],[-.135,.197,-.147],[-.169,.297,-.116],[-.105,.336,-.129]],
    cosmo:[[0,0,0],[.024,.08,-.098],[.091,.225,-.157],[.069,.354,-.149],[-.012,.434,-.133],[-.087,.401,-.105]],
    taco:[[0,0,0],[.042,.082,-.086],[.104,.167,-.15],[.146,.295,-.106],[.233,.332,-.082],[.255,.245,-.05]]
  }[id];
  let curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
  let geo=new T.TubeGeometry(curve,60,.031,10),points=geo.attributes.position;
  let tip=curve.getPointAt(1),v=new T.Vector3();
  for(let i=0;i<points.count;i++){
    let u=Math.floor(i/11)/60,axis=curve.getPointAt(u);
    v.fromBufferAttribute(points,i).sub(axis)
      .multiplyScalar((1-u*.35)*(id==='cosmo'?1.25:1)).add(axis);
    points.setXYZ(i,...v.toArray());
  }
  geo.computeVertexNormals();
  model(parent,({add,ball})=>{
    const {base}=coats[id],paint=fur(id,parent);
    add(geo,base,0,0,0,1,1,1,[0,0,0],paint);
    plumeHair(add,base,paint,geo,id==='cosmo');
    const r=id==='cosmo'?.0255:.0205;
    ball(base,tip.x,tip.y,tip.z,r,r,r,[0,0,0],paint);
  },satin);
}
export function cat(scene,id,phase){
  const root=group(scene),shade=group(root),hip=group(root),skull=group(hip,0,.274,.199);
  const {accent}=coats[id],legs=[];
  const cosmo=id==='cosmo',luca=id==='luca';
  if(cosmo){skull.scale.set(1.084,.98,.974);root.scale.set(1.057,1.071,1.034)}
  if(luca){skull.scale.set(.972,1.023,1.016);root.scale.set(.914,1.015,.977)}
  if(id==='taco'){skull.scale.set(1.063,.973,1.059);skull.position.y-=.01}
  const {blink,ears,light}=headParts(skull,id);
  const rest=skull.position.clone();
  model(hip,parts=>{
    const {ball,cord,add}=parts,pelt=coatBall(parts,id,hip);
    pelt(0,.196,-.025,.112,.127,.227,undefined,wide);
    pelt(0,.208,.112,.093,.13,.118,[-.235,0,0],wide);
    pelt(0,.202,.176,.068,.082,.061);
    if(cosmo){
      // Her small white spot is on the throat, not the moving jaw or collar.
      const black=new T.Color(coats.cosmo.base),white=new T.Color('#fafbff');
      add(wide,coats.cosmo.base,0,.201,.208,.049,.035,.047,[0,0,0],v=>{
        if(v.z<.238)return black;
        const y=(v.y-.193)/.010,x=(v.x-.0015*y)/.014;
        const edge=x*x*(1-.21*y)+y*y+.18*sin(8*x+3*y)+.11*cos(6*y-4*x);
        return swatch.copy(black).lerp(white,step(1.17,.69,edge));
      });
    }
    add(new T.TorusGeometry(.088,.01,6,20),accent,0,.231,.152,1,1,1,[1.05,0,0]);
    cord(accent,[[-.079,.21,.181],[-.056,.183,.229],[0,.171,.245],[.056,.183,.229],[.079,.21,.181]],.009,12,6);
    ball('#c08d31',0,.15,.242,.018,.019,.012);
    ball(accent,0,.15,.247,.013,.014,.011);
    ball('#f6cca0',-.006,.157,.256,.004,.004,.002);
    cord('#664629',[[-.009,.144,.255],[0,.142,.259],[.009,.144,.255]],.0018,6,3);
    for(let s of [-1,1])pelt(s*.071,.163,-.153,.066,.112,.103,undefined,wide);
  },satin);
  for(let s of [-1,1])for(let t of [-1,1]){
    const foot=group(hip,s*(luca?.061:.068),.17,t*.139+(cosmo?.027*s:luca?-.031*s:0));
    model(foot,parts=>{
      const pelt=coatBall(parts,id,foot);
      pelt(0,-.064,0,.036,.09,.039,[.06,0,0]);
      pelt(0,-.133,.003,.037,.029,.037);
      pelt(0,-.149,.023,.042,.023,.058);
      for(let j=-1;j<2;j++)pelt(j*.019,-.152,.058,.014,.018,.024);
    },satin);
    legs.push(foot);
  }
  const tail=group(hip,0,.207,-.199);
  plume(tail,id);
  root.name=id;
  const weight=balance(root,hip,skull,legs,tail,shade);
  let stride=0;
  function pose(t,run=0,watch=0,tailDrop=0){
    weight.reset();stride=run;
    let k=t+phase;
    skull.position.copy(rest);hip.rotation.x=0;
    hip.position.y=(.5+.5*sin(k*2.78))*.006+Math.abs(sin(k*15))*.017*run;
    skull.rotation.set(.036+sin(k*1.5)*.052+watch,sin(k*.729)*.245,cos(k*1.299)*.046+(cosmo?.095:luca?-.054:.026));
    const interest=Math.pow(.5+.5*sin(k*1.109),9);
    skull.rotation.z+=(luca?-.11:.167)*interest;
    for(let i=0;i<legs.length;i++)legs[i].rotation.x=sin(k*15)*(i===0||i===3?1:-1)*run*.66;
    blink.scale.y=.046+(luca?.931:cosmo?.85:.974)*step(.018,cosmo?.234:.151,Math.abs((k%(cosmo?5.79:4.987))-2.964));
    ears[0].rotation.z=.064+Math.pow(.5+.5*sin(k*2.4),16)*.31;
    ears[1].rotation.z=-.075-Math.pow(.5+.5*cos(k*2.07),20)*.31;
    tail.rotation.z=sin(k*(cosmo?1.14:luca?1.82:1.48))*.235+run*.29;
    tail.rotation.x=-.18-tailDrop*1.31;
  }
  function habit(action,t){
    const {sniff,lift,gaze,look}=action;
    if(sniff){
      hip.rotation.x=.162*sniff;
      skull.position.y-=.067*sniff;
      skull.position.z+=.032*sniff;
      skull.rotation.x+=sniff*(cosmo?.748:.82);
      skull.rotation.y=sniff*sin(t*5.2)*.143;
      ears[0].rotation.z+=sniff*.21;
      tail.rotation.z-=sniff*.164;
    }
    if(lift||gaze){
      legs[3].rotation.x-=1.31*lift;
      skull.rotation.x+=(.24-.36*gaze)*lift;
      skull.rotation.y+=look*gaze-.147*lift;
      ears[1].rotation.z-=gaze*.27;
    }
  }
  function plant(bed,impact,onBed){weight.plant(bed,impact,onBed,stride)}
  return {root,pose,habit,tail,skull,shade,legs,light,plant};
}

import * as T from './three.module.min.js';
import {model,group,step,unlit,sin,cos,PI,shadow,mix} from './shapes.js';
const coats={
  luca:['#494459','#211f2c','#eee3cf','#dbc858','#de9c4a'],
  cosmo:['#9b9b9c','#434150','#ded9d1','#86c79c','#78dccc'],
  taco:['#db7940','#953a1e','#f8e5c7','#b9d76f','#ec9094']
};
function ear(head,x,a,b){
  const g=group(head,x*.057,.053,0);
  const tri=[[-.052,0,.03],[.045,.002,.008],[.028,.099,-.024],[0,-.02,-.045]];
  model(g,({add,cord})=>{
    let pts=[];
    for(let i of [0,1,2,0,2,3,2,1,3,0,3,1]){
      const [p,q,r]=tri[i];pts.push(p*x,q,r);
    }
    let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(pts,3));geom.computeVertexNormals();
    add(geom,a);add(geom,'#cc8a7f',0,.012,.012,.66,.69,.65);
    cord(b,tri.slice(0,3).map(([p,q,r])=>[p*x,q,r]),.005,6,4);
    for(let i=0;i<4;i++)cord('#e1c4a5',[[.021*x,-.01,.03],[x*(i-2)*.008,.028+.005*i,.016]],.0013,3,3);
  });
  return g;
}
function headParts(head,id){
  let [a,b,bib,iris,accent]=coats[id],dark='#161523';
  const ears=[ear(head,-1,a,b),ear(head,1,a,b)];
  model(head,({ball,cord})=>{
    ball(a,0,0,0,.105,.092,.098,[0,0,0],(v,q,i)=>{
      if(v.y<-.043||(id==='luca'&&v.z>.046&&Math.abs(v.x)<.017-v.y*.28))return bib;
      return v.y>.031&&sin(v.x*164+v.z*28)>.462?b:a;
    });
    for(let s of [-1,1]){
      ball(bib,.026*s,-.023,.083,.037,.035,.034);
      for(let i=0;i<3;i++){
        cord(b,[[s*.076,.002-i*.013,.055],[s*.1,.014-i*.016,.024],[s*.095,.031-i*.018,-.021]],.0054-i*.0006,6,5);
        cord(b,[[s*(.013+i*.014),.037,.084-i*.004],[s*(.012+i*.013),.075,.057],[s*(.006+i*.013),.089,.019]],.0041,6,4);
      }
      for(let i=0;i<5;i++){
        let y=-.036+i*.006;
        ball('#65514d',s*(.031+i%2*.007),y,.115,.0017,.0014,.0014);
        cord('#eae0cf',[[s*.029,y,.111],[s*.087,y+.01,.127],[s*(.153+.006*i),y+.013*(i-2),.099]],.00084,8,3);
      }
      cord(dark,[[0,-.032,.114],[.013*s,-.039,.116],[.028*s,-.035,.111]],.0014,4,4);
    }
    ball('#b57272',0,-.014,.118,.015,.009,.008);
    ball('#764044',0,-.022,.118,.006,.006,.004);
    cord('#512f37',[[0,-.022,.118],[0,-.033,.115]],.002,3,4);
  });
  const blink=group(head,0,.012,.072);
  model(blink,({ball})=>{
    for(let x of [-1,1]){
      const r=[.091,x*.422,x*(id==='cosmo'?.282:.159)];
      ball(dark,x*.047,.001,.009,.031,.026,.013,r);
      ball(iris,x*.049,.002,.011,.027,.023,.014,r,(v)=>{
        if(v.y>.012)return id==='luca'?'#917331':id==='cosmo'?'#387b75':'#809548';
        return v.y<-.007?id==='luca'?'#f4da8a':id==='cosmo'?'#b3f1d3':'#d5ed99':iris;
      });
      ball('#0d1018',x*.05,.002,.018,id==='cosmo'?.016:.014,.021,.012,r);
      ball('#fcfff3',x*.051-.005,.013,.029,.0057,.0057,.004);
      ball('#bce4d4',x*.054+.007,-.006,.029,.0023,.0026,.002);
    }
  },unlit);
  return {blink,ears};
}
// Each tail is a tapered skin, not a chain of overlapping beads.
function plume(parent,id,a,b,bib){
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
    add(geo,a,0,0,0,1,1,1,[0,0,0],(v,q,i)=>{
      let u=Math.floor(i/11)/60;
      return u>.91?bib:sin(2*PI*u*(id==='taco'?6:4)+v.y*6)>.24?b:a;
    });
    const r=id==='cosmo'?.0255:.0205;
    ball(bib,tip.x,tip.y,tip.z,r,r,r);
  });
}
export function cat(scene,id,phase){
  const root=group(scene),shade=shadow(root,.673,1.01),hip=group(root),skull=group(hip,0,.274,.199);
  let [a,b,bib,iris,accent]=coats[id],legs=[];
  const {blink,ears}=headParts(skull,id);
  const grey=id==='cosmo',black=id==='luca';
  if(grey){skull.scale.set(1.084,.98,.974);root.scale.set(1.057,1.071,1.034)}
  if(black){skull.scale.set(.972,1.023,1.016);root.scale.set(.914,1.015,.977)}
  if(!black&&!grey){skull.scale.set(1.063,.973,1.059);skull.position.y-=.01}
  const paint=(v,q,i)=>v.y<.124?bib:sin(v.z*94+v.y*24+cos(v.x*36))>.23?b:a;
  model(hip,({ball,cord,add})=>{
    ball(a,0,.196,-.025,.112,.127,.227,[0,0,0],paint);
    ball(a,0,.208,.112,.093,.13,.118,[-.235,0,0],paint);
    ball(bib,0,.202,.176,.068,.082,.061);
    add(new T.TorusGeometry(.088,.01,6,20),accent,0,.231,.152,1,1,1,[1.05,0,0]);
    cord(accent,[[-.079,.21,.181],[-.056,.183,.229],[0,.171,.245],[.056,.183,.229],[.079,.21,.181]],.009,12,6);
    ball('#c08d31',0,.15,.242,.018,.019,.012);
    ball(accent,0,.15,.247,.013,.014,.011);
    ball('#f6cca0',-.006,.157,.256,.004,.004,.002);
    cord('#664629',[[-.009,.144,.255],[0,.142,.259],[.009,.144,.255]],.0018,6,3);
    for(let s of [-1,1])ball(a,s*.071,.163,-.153,.066,.112,.103,[0,0,0],paint);
  });
  for(let s of [-1,1])for(let t of [-1,1]){
    const foot=group(hip,s*(black?.061:.068),.17,t*.139+(grey?.027*s:black?-.031*s:0));
    const pad=shadow(root,.206,.278);
    pad.position.set(foot.position.x,.004,foot.position.z+.03);
    pad.material.opacity=.87;
    model(foot,({ball})=>{
      ball(a,0,-.064,0,.036,.09,.039,[.06,0,0]);
      ball(bib,0,-.133,.003,.037,.029,.037);
      ball(bib,0,-.149,.023,.042,.023,.058);
      for(let j=-1;j<2;j++)ball(bib,j*.019,-.152,.058,.014,.018,.024);
    });
    legs.push(foot);
  }
  const tail=group(hip,0,.207,-.199);
  plume(tail,id,a,b,bib);
  root.name=id;
  function pose(t,run=0,watch=0,tailDrop=0){
    let k=t+phase;
    hip.position.y=(.5+.5*sin(k*2.78))*.006+Math.abs(sin(k*15))*.017*run;
    skull.rotation.set(.036+sin(k*1.5)*.052+watch,sin(k*.729)*.245,cos(k*1.299)*.046+(grey?.095:black?-.054:.026));
    const interest=Math.pow(.5+.5*sin(k*1.109),9);
    skull.rotation.z+=(black?-.11:.167)*interest;
    for(let i=0;i<legs.length;i++)legs[i].rotation.x=sin(k*15)*(i===0||i===3?1:-1)*run*.66;
    blink.scale.y=.046+(black?.931:grey?.85:.974)*step(.018,grey?.234:.151,Math.abs((k%(grey?5.79:4.987))-2.964));
    ears[0].rotation.z=.064+Math.pow(.5+.5*sin(k*2.4),16)*.31;
    ears[1].rotation.z=-.075-Math.pow(.5+.5*cos(k*2.07),20)*.31;
    tail.rotation.z=sin(k*(grey?1.14:black?1.82:1.48))*.235+run*.29;
    tail.rotation.x=-.18-tailDrop*1.31;
    shade.material.opacity=.67-run*.18;
  }
  return {root,pose,tail,skull,shade,legs};
}

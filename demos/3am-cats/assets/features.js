import * as T from './three.module.min.js';
import {group,model,mesh,vec,sin,cos,PI,step} from './shapes.js';
import {satin,eyes} from './coat.js';

function grid(w,h,at){
  const p=[],ix=[],uv=[];
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    const u=2*i/w-1,v=j/h;
    p.push(...at(u,v));uv.push(u,v);
    if(i<w&&j<h){const a=j*(w+1)+i;ix.push(a,a+1,a+w+1,a+1,a+w+2,a+w+1)}
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  return g;
}
function pinna(head,s,id,base){
  const g=group(head,s*.047,.039,-.006);
  g.name='Pinna';
  const tips=id==='cosmo'?.089:id==='luca'?.085:.081;
  const fur=id==='taco'&&s>0?'#98522f':base;
  const lining=new T.Color(id==='taco'?'#985f54':'#845753'),margin=new T.Color(fur),shade=new T.Color();
  function surface(u,v,back=false){
    const taper=Math.pow(1-v,.784);
    const x=s*(.023*v+.042*u*taper+.005*sin(PI*v));
    const y=-.018+(tips+.018)*v-.012*(1-v)*u;
    const z=.014-.033*v-.012*u*(1-v)+(back?-.031:-.019)*(1-u*u)*taper;
    return [x,y,z];
  }
  model(g,({add,cord})=>{
    add(grid(20,19,(u,v)=>surface(u,v,true)),fur);
    add(grid(29,24,surface),fur,0,0,0,1,1,1,[0,0,0],q=>{
      const v=(q.y+.018)/(.018+tips);
      const off=(Math.abs(q.x)-.023*v-.005*sin(PI*v))/.042;
      const bare=step(.05,.43,v)*step(.92,.67,v)*step(.75,.25,Math.abs(off)/(1.07-v)**.57);
      return shade.copy(margin).lerp(lining,bare*.78);
    });
    for(const a of [-1,1]){
      cord(fur,Array.from({length:11},(_,i)=>surface(a,i/10)),.00234,18,6);
      cord('#503536',Array.from({length:7},(_,i)=>surface(a*(.76-.04*i),.12+i*.074)),.00123,10,5);
    }
    // Fine pale furnishings grow across the opening, not through the back.
    for(let j=0;j<48;j++){
      const v=.068+.0094*j,u=sin(67*j)*.167+(j%2?.63:-.68);
      const [x,y,z]=surface(u,v);
      const l=.0057+.01*(.5+.5*cos(j*33.42));
      cord(j%4===0?'#ba937d':j%3?'#80625a':fur,[[x,y,z],[x-u*s*l*.32,y+.6*l,z+.004],[x-u*s*l*.79,y+l,z+.006]],.00022+(j%3)*.000075,4,3);
    }
  },satin);
  return g;
}
const nose=new T.MeshPhongMaterial({vertexColors:true,color:0xffffff,shininess:26,specular:0x51413c,side:T.DoubleSide});
export function face(head,id,{base,iris}){
  const ears=[pinna(head,-1,id,base),pinna(head,1,id,base)];
  model(head,({add,ball,cord})=>{
    const leather=id==='taco'?'#975950':'#533c43';
    const dark='#170f18';
    const spot=grid(26,14,(u,v)=>{
      const width=.0019+.0103*Math.sin(v*1.897);
      const x=u*width,y=-.027+.0138*v+.00185*u*u-.00126*v**8*Math.exp(-u*u*7);
      const z=.102+.0058*(1-u*u)*sin(.65+v*2.15)+.00054*cos(u*8)*v;
      return [x,y,z];
    });
    add(spot,leather);
    for(let s of [-1,1]){
      ball(leather,s*.00854,-.0179,.1021,.00481,.0041,.00427);
      ball(dark,s*.00757,-.0184,.10592,.00327,.00154,.00091,[.08,s*.41,s*-.34]);
      cord(dark,[[s*.009,-.01785,.106],[s*.01172,-.01742,.105],[s*.01284,-.0166,.103]],.00043,6,4);
      cord('#24171c',[[0,-.038,.0949],[s*.009,-.042,.0926],[s*.022,-.044,.0933],[s*.032,-.0446,.0887]],.00088,12,5);
      ball('#473237',s*.0096,-.0202,.10618,.00134,.00056,.00038);
      for(let j=0;j<3;j++){
        const x=s*(.021+.007*j);
        cord('#756456',[[x,.037,.071],[x*1.5,.054,.077],[x*1.67,.073+.005*j,.065]],.000219,5,3);
      }
    }
    cord('#24161b',[[0,-.026,.105],[0,-.031,.097],[0,-.038,.0948]],.00074,6,4);
  },nose);
  const blink=group(head,0,.0085,0);
  const light=eyes(head,blink,iris,id==='cosmo');
  return {blink,ears,light};
}
export function necklace(hip,tint){
  const accent=new T.Color(tint).multiplyScalar(.75);
  model(hip,({add,ball,cord})=>{
    function band(u,v){
      const a=u*PI,c=cos(a);
      return [.081*sin(a),.219-.043*c+.0116*(v-.5),.145+.084*c+.006*(v-.5)];
    }
    add(grid(72,3,band),accent);
    for(let v of [0,1])cord(tint,Array.from({length:41},(_,i)=>band(i/20-1,v)),.00136,84,4);
    ball(accent,0,.171,.227,.0047,.0054,.0029);
    add(new T.TorusGeometry(.0059,.00123,6,16),'#cfa558',0,.164,.23);
    ball('#d7b37c',0,.168,.231,.0021,.0021,.0018);
    ball('#c39a49',0,.151,.229,.013,.013,.0034);
    ball(accent,0,.151,.232,.01,.01,.0015);
    cord('#63452a',[[-.006,.148,.233],[0,.145,.234],[.006,.148,.233]],.00095,5,4);
  },satin);
}

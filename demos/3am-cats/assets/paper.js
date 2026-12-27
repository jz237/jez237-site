import * as T from './three.module.min.js';
import {group,model,mesh,shadow,vec,PI,sin,cos,step} from './shapes.js';
import {cushion} from './homestead.js';

export function volume(root,m,b,i){
  const face=['#994638','#1c696a','#45577d'][i],y=b.H*.5,w=b.w,d=b.D/2;
  const gilt='#dbb971',g=group(root);
  model(g,({add,ball,box,cord})=>{
    add(cushion(2*w-.012,b.H-.012,b.D-.011,.0025),'#e0ceaa',0,0,.001);
    for(let j=0;j<17;j++)box(j%3?'#baa280':'#ffe4ae',(j-8)*(w-.007)/8,.001,d-.0043,.00054,b.H-.016,.00085);
    for(const side of [-1,1]){
      const X=side*(w-.0028);
      add(cushion(.006,b.H,b.D,.00265),face,X,0,0);
      for(const q of [-1,1]){
        box(gilt,side*(w+.00037),q*(y-.014),0,.00087,.00177,b.D-.026);
        box(gilt,side*(w+.00037),0,q*(d-.013),.00087,b.H-.027,.0017);
      }
      const mark=side*(w+.00081);
      cord(gilt,[[mark,-.027,0],[mark,.003,-.027],[mark,.032,0],[mark,.003,.027],[mark,-.027,0]],.00104,24,5);
      // A different number of pressed stars on each cover.
      for(let j=0;j<=i;j++)ball(gilt,mark,.002,(j-i/2)*.012,.0015,.007,.0032);
    }
    add(cushion(w*2,.999*b.H,.017,.008),face,0,0,-d+.005);
    for(const k of [-.86,-.78,-.53,.51,.78,.86])
      add(cushion(w*2+.001,.0037,.018,.00181),gilt,0,y*k,-d+.0045);
    for(let k=0;k<4;k++){
      const Y=.036-.0086*k;
      for(let n=0;n<6;n++){
        const h=.0012+.0026*Math.abs(sin(31.7*(k+4*i)+n));
        box(gilt,w*(n-2.5)*.202,Y,-d-.00363,.0023,h,.0009);
      }
    }
    cord(gilt,[[0,-.031,-d-.004],[-.009,-.022,-d-.004],[0,-.012,-d-.004],[.009,-.022,-d-.004],[0,-.031,-d-.004]],.00116,16,5);
  },m).name='The gilded volumes · '+(i+1);
  return g;
}
// The stems keep their shape until they actually brush the ground.
// Their bases pivot with the soil, not the screen.
export function planter(root,m){
  let g=group(root);
  model(g,({add,ball})=>{
    const ring=(r,h,w,c)=>add(new T.TorusGeometry(r,w,7,42),c,0,h,0,1,1,1,[PI*.5,0,0]);
    const profile=[[0,-.101],[.054,-.101],[.06,-.097],[.06,-.086],[.056,-.082],[.078,.067],
      [.087,.068],[.089,.073],[.089,.099],[.085,.102],[.077,.102],[.076,.099],[.074,.077],[.06,.054],[0,.05]];
    add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),42),'#c36a48');
    ring(.087,.072,.0037,'#8d4535');ring(.083,.101,.0029,'#df8b6c');
    ring(.075,.051,.0017,'#db9973');ring(.073,.043,.0021,'#e5bc91');
    ring(.059,-.097,.0028,'#934533');
    ball('#513826',0,.076,0,.076,.016,.076);
    for(let i=0;i<47;i++){
      const r=.067*Math.sqrt(i/47),a=i*2.4;
      ball(['#78553b','#423124','#b88d5e'][i%3],r*cos(a),.088+.003*sin(i*11.3),r*sin(a),.005,.004,.005);
    }
  },m).name='Fired clay';
  const leaves=model(g,({add,cord})=>{
    for(let j=0;j<57;j++){
      const a=2.4*j,r=.013+.045*Math.sqrt(j/57),t=.105+.089*(.5+.5*cos(j*21.78));
      const blade=new T.PlaneGeometry(1,1,2,9),p=blade.attributes.position;
      const centre=[];
      for(let i=0;i<p.count;i++){
        let u=p.getX(i),v=p.getY(i)+.5,R=r+.086*(.49+r*9)*v*v;
        let w=u*(.0067+.006*sin(j*11.34)**2)*(1-v**4);
        let x=R*cos(a)+w*sin(a),z=R*sin(a)-w*cos(a);
        let y=.082+v*t-v**3*.071*(r/.064)+Math.abs(w)*.436;
        p.setXYZ(i,x,y,z);if(!u)centre.push([x,y,z]);
      }
      blade.computeVertexNormals();
      add(blade,['#649640','#77a141','#7c9d37','#5b8a42','#9db94d'][j%5]);
      if(j%3===0)cord('#9ea750',centre,.00066,10,3);
    }
  },m);
  leaves.name='Oat grass';
  const p=leaves.geometry.attributes.position,rest=Float32Array.from(p.array);
  let last=0;
  function bend(b){
    const s=sin(b.angle),c=cos(b.angle);
    if(!s&&!last)return;
    last=b.angle;
    for(let i=0;i<p.count;i++){
      let x=rest[3*i],y=rest[3*i+1],z=rest[3*i+2],k=step(.076,.223,y);
      x-=.008*b.spin*k*.23;
      const dist=b.y+s*x+c*y;
      const rise=dist<.024?(dist<0?.006-dist:.006*(1-dist/.024)**4):0;
      p.setXYZ(i,x+s*rise,y+c*rise,z-.62*rise);
    }
    p.needsUpdate=true;leaves.geometry.computeVertexNormals();
  }
  return {g,bend};
}
export function treasures(root,m){
  return Array.from({length:5},(_,j)=>{
    const g=group(root),r=[.043,.036,.039,.033,.036][j],c=['#cd427c','#5778be','#c2c84a','#a666be','#f3a84c'][j];
    model(g,({add,ball,cord})=>{
      ball(c,0,0,0,r,r,r);
      for(let i=0;i<15;i++){
        const a=.44*i;
        add(new T.TorusGeometry(r,.00121,4,24),i%4?c:'#eee0ab',0,0,0,1,1,1,[i*.69,cos(a)*1.2,a]);
      }
      if(j%2){
        for(let k of [-1,1]){
          ball('#2e1d20',k*.011,.013,.032,.005,.005,.005);
          ball('#f3acac',k*.021,.025,.011,.012,.021,.006,[0,0,-k*.412]);
        }
        ball('#ffd4bb',0,0,.036,.006,.005,.005);
      }
    },m).name='Felt and string '+(j+1);
    return {g,r,key:'toys',shade:shadow(root,3.81*r,3.81*r),dx:0,dz:0};
  });
}
export function scratches(root,m){
  const items=[];
  for(let k=0;k<4;k++){
    let scuff=model(root,({cord})=>{
      for(let j=0;j<4;j++){
        let x=-2.218+j*.015+.059*k,z=-.503-.031*sup(k)-j*.004;
        let y=.00149+.0001*(j%2);
        let line=[[x,y,z],[x-.009,y,z+.038],[x+.004,y,z+.107+.007*sin(j)]];
        cord('#351e12',line,.00079,8,4);
        cord('#e6b776',line.map(([x,y,z])=>[x+.00088,y+.00012,z-.002]),.00058,8,4);
      }
    },m);scuff.visible=false;items.push(scuff);
  }
  return items;
}
const sup=k=>(k*11)%4;
export function swipe(root,m,id){
  const g=group(root),dark=id==='taco'?'#815b41':'#151721';
  model(g,({ball,cord,add})=>{
    for(let j=0;j<5;j++)ball(dark,0,0,-.033*j,.0293,.026,.051);
    for(let j=0;j<4;j++){
      const shade=id==='taco'?['#d2c09a','#deb990','#a38a66','#5d5146'][j]:j%2?'#211e25':'#1d1d26';
      ball(shade,.0165*(j-1.5),-.002,.032+.004*sin(j),.0114,.019,.022);
      cord('#9c8876',[[.0165*(j-1.5),0,.044],[.0165*(j-1.5),-.002,.056],[.0165*(j-1.5),-.007,.058]],.00097,6,4);
    }
    for(let k=0;k<83;k++){
      let x=.028*cos(k*2.399),y=.026*sin(k*2.399),z=-.113+.121*k/83;
      cord(k%5?dark:'#595153',[[x,y,z],[1.04*x,1.033*y,z+.009],[x*1.12,y*1.12,z+.02]],.00036,3,3);
    }
  },m);
  g.name='A quick right paw · '+id;g.visible=false;
  return g;
}

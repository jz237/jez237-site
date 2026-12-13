import {T,tex,scene,group,box,board,rod,line,bake,surface,shader,animate,s,rng} from './stage.js'
import {finishes} from './industrial.js'
import {meadow} from './canopy.js'

const metal=0x6e726e,dark=0x393d40,iron=0x343a3b,alum=0x9c998b
let cell,office
function materials(){
 if(cell)return
 cell=shader(`
 uniform sampler2D skyDay,skyEvening;
 void main(){
  vec3 n=normalize(N);
  vec3 v=normalize(cameraPosition-P),r=reflect(-v,n);
  vec2 uv=vec2(.5+atan(r.z,r.x)/6.283185,.5+asin(clamp(r.y,-1.,1.))/3.141593);
  vec3 refl=pow(mix(texture2D(skyEvening,uv).rgb,texture2D(skyDay,uv).rgb,sun),vec3(2.2));
  vec2 local=st*vec2(6.,10.);
  vec2 inner=abs(fract(local)-.5);
  vec2 m=fwidth(local);
  vec2 edge=smoothstep(vec2(.492)-m*.47,vec2(.502)+m*.53,inner);
  float bar=smoothstep(.855,.995,inner.x+inner.y);
  float detail=(1.-smoothstep(.36,1.3,max(m.x,m.y)));
  float rim=max(max(edge.x,edge.y),bar)*detail;
  vec2 frame=smoothstep(vec2(.478)-fwidth(st)*.42,vec2(.493)+fwidth(st)*.51,abs(st-.5));
  float angle=pow(1.-abs(dot(n,v)),3.);
  float chip=h(floor(local)+floor(C.rr*361.85));
  vec3 silicon=vec3(.011,.029,.06)*(.61+chip*.327);
  vec3 c=silicon*(.51+.84*sun)+refl*(.104+.214*angle);
  c+=vec3(.043,.064,.091)*(.38+.62*sun);
  c+=vec3(.077,.085,.087)*rim;
  float dust=noise(P.xz*5.6);
  c*=.83+.19*dust+.047*noise(st*69.);
  c=mix(c,vec3(.189,.204,.211)*(.54+.38*sun),max(frame.x,frame.y));
  gl_FragColor=vec4(fog(c),1.);
 }`,{skyDay:tex.day,skyEvening:tex.sky})
 office=shader(`
 uniform sampler2D daySky,nightSky,rooms;
 void main(){
  vec3 n=normalize(N);
  vec3 eye=normalize(cameraPosition-P);
  float t=h(floor(vec2(C.r,C.g)*913.));
  vec3 right=vec3(n.z,0.,-n.x);
  vec3 r=reflect(-eye,normalize(n+.027*(t-.5)*right));
  vec2 env=vec2(.5+atan(r.z,r.x)/6.283185,.5+asin(clamp(r.y,-1.,1.))/3.141593);
  vec3 sky=pow(mix(texture2D(nightSky,env).rgb,texture2D(daySky,env).rgb,sun),vec3(2.2));
  vec2 w=vec2(dot(right,eye),eye.y);
  vec2 uv=st-w*vec2(.338,.183);
  vec2 id=floor(vec2(C.b*1.991,t*1.998));
  vec3 room=texture2D(rooms,(id+vec2(fract(uv.x*.537+.3),clamp(uv.y,.018,.98)))/vec2(2.)).rgb;
  float working=smoothstep(.66+.22*sun,.813+.14*sun,C.r);
  float sash=1.-smoothstep(.002,.016,abs(st.y-.792));
  float blind=step(.57,C.g)*smoothstep(.441+.336*t,.452+.336*t,st.y);
  float slats=.81+.19*cos(st.y*234.)*(1.-smoothstep(.007,.04,fwidth(st.y)));
  room=mix(room,vec3(.52,.558,.523)*slats,blind);
  vec3 warmth=mix(vec3(.418,.704,.837),vec3(1.,.84,.581),step(.17,C.g));
  vec3 pane=pow(room,vec3(2.2))*warmth*(.14+working*1.52);
  float fresnel=pow(1.-abs(dot(eye,n)),3.);
  float line=smoothstep(-.288,.254,r.y+.094*sin(r.x*17.)+.024*noise(r.xy*11.));
  pane+=mix(vec3(.019,.027,.035),vec3(.016,.036,.049)+sky*(.217+.49*fresnel),line);
  pane*=.77+.26*smoothstep(.12,.464,st.y);
  pane*=1.-sash*.69;
  gl_FragColor=vec4(fog(pane),1.);
 }`,{daySky:tex.day,nightSky:tex.sky,rooms:tex.interiors})
}
// Individual modules on a pair of cross rails. Positive Z is the low end.
function bank(g,cx,y,z,w,detail=true){
 materials()
 const {zinc}=finishes(),count=Math.max(2,Math.round(w/1.048))
 const step=w/count,slope=.231
 for(let k of [-1,1]){
  let x=cx+k*(w*.5-.286)
  for(let d of [-1,1]){
   let top=.263-d*.127
   box(g,x,y+.035,z+d*.54,.229,.068,.341,dark,zinc)
   box(g,x,y+top/2,z+d*.54,.061,top,.063,alum,zinc)
   if(k<0)box(g,cx,y+top,z+d*.54,w-.147,.047,.052,metal,zinc)
  }
  if(detail)rod(g,[x,y+.05,z-.51],[x,y+.194,z+.19],.017,metal,zinc)
 }
 for(let i=0;i<count;i++){
  let x=cx+(i+.5-count*.5)*step
  box(g,x,y+.311,z,step-.016,.047,1.47,dark,zinc).rotation.x=slope
  board(g,x,y+.336,z+.0058,step-.026,1.468,cell,0,new T.Color(.079+i*.06,.21,.13)).rotation.x=slope-Math.PI/2
  if(detail)box(g,x,y+.157,z+.721,step-.015,.029,.018,metal,zinc)
 }
}
export function retrofit(g,w,top,near,chimney){
 const {zinc}=finishes()
 const x=chimney?.295:0,span=w-(chimney?1.36:.931),y=top+.141
 for(let j=0;j<3;j++)bank(g,x,y,-2.38-j*1.746,span,near)
 if(!near)return
 box(g,-w*.5+.366,y+.026,-3.966,.059,.052,4.61,metal,zinc)
 box(g,-w*.5+.376,y+.131,-1.411,.417,.247,.45,0x75776f,zinc)
 for(let i=0;i<5;i++)box(g,-w*.5+.376,y+.076+.027*i,-1.182,.332,.011,.009,dark,zinc)
 line(g,[[-w*.5+.359,y+.04,-4.71],[-w*.5+.395,y+.1,-4.587],[-w*.5+.517,y+.097,-4.59],[x,y+.139,-4.59],[x,y+.15,-4.286]],.034,0x302d2a,zinc,8)
}
// The new volume is set in from the masonry below. Shadow gaps, copper
// sun screens and a planted service deck break the reflections in the curtain wall.
export function adaptedFoundry(){
 materials()
 const {zinc,tar}=finishes(),r=rng(9645)
 const crown=group(scene,5,11.156,-32),under=surface('lit',null,1.259)
 for(let i=0;i<3;i++){
  const row=group(crown,0,i*3.23,0)
  box(row,0,1.532,0,23.62,3.072,8.913,dark,zinc)
  for(let side of [-1,1]){
   for(let n=0;n<2;n++){
    let count=n?6:16
    for(let j=0;j<count;j++){
     let u=(j+.5-count*.5)*1.478
     let x=n?side*11.822:u,z=n?u:side*4.47
     let yaw=n?side*Math.PI/2:side<0?Math.PI:0
     board(row,x,1.572,z,1.452,2.692,office,yaw,new T.Color(r(),r(),r()))
     box(row,n?x:u+.724,1.562,n?u+.724:z,.079,2.942,.078,iron,zinc)
     if(j%4===3&&i!==1)continue
     let xx=x+side*(n?.269:0),zz=z+side*(n?0:.311)
     for(let off of [-.13,.13])box(row,xx+(n?0:off),1.552,zz+(n?off:0),n?.348:.045,2.967,n?.045:.348,i===1?0x8c6147:0x875334,zinc,n?-.133:.147)
     for(let y of [.327,2.787])box(row,xx,y,zz,n?.476:.309,.059,n?.31:.476,metal,zinc)
    }
   }
   box(row,0,.134,4.562*side,23.819,.278,.21,0x4e5556,zinc)
   box(row,0,2.966,4.665*side,23.891,.148,.408,iron,zinc)
   box(row,11.963*side,1.546,4.478, .283,3.06,.287,dark,zinc)
   box(row,0,3.164,5.14*side,24.865,.12,.096,0x857970,zinc)
   for(let x=-11.25;x<12;x+=2.5)box(row,x,3.077,5.103*side,2.131,.023,.129,0xf3b973,under)
   box(row,12.341*side,3.174,0,.114,.138,10.359,metal,zinc)
  }
  box(row,0,3.138,0,24.771,.137,10.247,0xb8ac96,'cement')
  if(i===2){
   box(row,0,3.211,0,24.613,.051,10.149,0xafa699,tar)
   for(let k of [-1,1]){
    box(row,0,3.37,5.038*k,24.817,.296,.098,metal,zinc)
    box(row,12.298*k,3.37,0,.099,.297,10.135,metal,zinc)
   }
   for(let j=-2;j<3;j++){
    const x=j*4.36
    for(let m=0;m<2;m++)bank(row,x,3.244,1.122+m*1.922,4.064,false)
    box(row,x,3.387,-2.298,4.047,.296,3.614,0x64594d,zinc)
    box(row,x,3.547,-2.298,3.922,.036,3.496,0x372b1d,tar)
    meadow(row,x,3.571,-2.298,3.61,3.27,32,24*j)
   }
  }
  bake(row)
  animate(e=>{row.scale.y=s(2051+i*9,2056+i*9,e.year);row.visible=row.scale.y>.001})
 }
}

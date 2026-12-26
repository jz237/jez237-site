import * as T from 'three';
import {basic,label,paint,vec} from './batch.js';
import {random} from './grain.js';

// A 1940s table loupe. The real bands and the virtual image come from
// exactly the same lathed profiles. No screen quad and no extra camera:
// project the enlarged image back onto a very shallow layer behind the
// lens, preserving the reflected view and the relief of both gold edges.
function pad(){
 return label('watch',864,648,(g,w,h)=>{
  const rnd=random(1946),shade=g.createRadialGradient(303,160,6,432,325,531);
  shade.addColorStop(0,'#355950');shade.addColorStop(.495,'#24463e');shade.addColorStop(1,'#08191a');
  g.fillStyle=shade;g.fillRect(0,0,w,h);
  for(let i=0;i<57048;i++){
   g.fillStyle=rnd()>.57?'#edfcda1c':'#00100729';
   g.fillRect(rnd()*w,rnd()*h,rnd()*2.6,.53+rnd()*1.33)
  }
  for(const [l,clr]of [[6,'#0c1110'],[12,'#7b8668'],[15,'#102321'],[21,'#728469']]){
   g.lineWidth=l===6?8:2;g.strokeStyle=clr;g.strokeRect(l,l,w-2*l,h-2*l)
  }
  g.textAlign='center';g.fillStyle='#e6cf88';
  g.font='24px Caslon';g.fillText('M A R K E T    •    J E W E L E R S',432,102);
  g.font='32px Hand';g.fillText('W  &  R',432,244);
  g.font='22px Caslon';g.fillText('18   ·   VI   ·   1946',432,413);
  g.font='20px Caslon';g.fillText('H A N D    E N G R A V E D',432,559);
  for(const k of [-1,1]){
   g.save();g.translate(432+49*k+5,333);g.scale(k<0?.98:.88,.79);
   const q=g.createRadialGradient(0,0,0,0,0,50);
   q.addColorStop(0,'#00000046');q.addColorStop(.7,'#000503cf');q.addColorStop(1,'#00000000');
   g.fillStyle=q;g.fillRect(-50,-50,100,100);g.restore()
  }
 })
}
const r=.0865,pitch=.222;
const normal=vec(0,Math.sin(pitch),Math.cos(pitch));
const flat=[-pitch,0,0];
function inscription(){
  return paint(448,128,(g,w,h)=>{
   g.fillStyle='#000';g.fillRect(0,0,w,h);
   g.font='111px Georgia,serif';g.textAlign='center';
   g.fillStyle='#666';g.fillText('W to R',w/2+2,108);
   g.fillStyle='#fff';g.fillText('W to R',w/2,104)
  })
}
function image(photo,origin,axis,magnified,engraving){
 const m=basic(photo,{side:T.DoubleSide});
 m.customProgramCacheKey=()=>magnified?'loupe':'pad';
 m.onBeforeCompile=s=>{
  s.uniforms.insideMark={value:engraving};
  s.uniforms.pole={value:origin};s.uniforms.axis={value:axis};
  const vars='uniform vec3 pole,axis;varying vec3 mirror,spot;varying float rim;\n';
  const pass=magnified?`
   vec3 virtualPoint=pole+(position-pole)*3.65;
   vec3 atEye=virtualPoint-cameraPosition;
   float depth=dot(pole-position,axis);
   float a=dot(pole-cameraPosition,axis)/min(-.002,dot(atEye,axis));
   spot=cameraPosition+atEye*a-pole;
   transformed=cameraPosition+atEye*a*(1.+depth*.027);
  `:'spot=vec3(0.);';
  s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   `+pass+`
   vec3 sight=normalize(cameraPosition-transformed);
   mirror=reflect(-sight,normal);
   rim=abs(dot(normal,sight));
  `);
  const limit=magnified?`
   float size=length(spot);
   if(size>.08665||dot(cameraPosition-pole,axis)<.043)discard;
  `:'';
  const flare=magnified?`
   float crescent=smoothstep(.072,.086,size);
   float streak=pow(max(.0,.995-2.45*abs(spot.y-.42*spot.z-.066)),22.);
   diffuseColor.rgb=diffuseColor.rgb*vec3(.984,.997,1.)+vec3(.021,.035,.047)*(.36+3.11*crescent+streak);
  `:'';
  s.fragmentShader=vars+'uniform sampler2D insideMark;\n'+s.fragmentShader
   .replace('#include <map_fragment>',limit)
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    if(vColor.b>.93){
     diffuseColor.rgb*=texture2D(map,vMapUv).rgb;
    }else{
     vec3 r=normalize(mirror);
     float stuff=dot(r,vec3(.331,.944,-.11));
     float inlay=sin(13.7*stuff+3.4*r.x)*.213;
     float dark=smoothstep(-.49,-.21,stuff)*(1.-smoothstep(-.18,-.059,stuff));
     float high=pow(max(0.,1.-abs(stuff-.394)),12.);
     float glow=pow(abs(r.x),28.)+pow(max(0.,r.y),16.);
     float reflected=.741+inlay+.693*stuff-.56*dark;
     vec3 metal=diffuseColor.rgb*max(.104,reflected)+vec3(1.,.753,.414)*(.766*high+2.16*glow);
     diffuseColor.rgb=mix(metal,vec3(1.,.792,.391),pow(max(0.,1.-rim),3.1)*.731);
     // The last two profile points return down the INSIDE of the band.
     // From there the rear half of the lathe runs right to left.
     vec2 mark=vec2(.5+(.5-vMapUv.x)*4.81,(1.-vMapUv.y)*13.);
     vec3 flashed=texture2D(insideMark,mark).rgb;
     if(vColor.g<.492&&mark.y<1.0){
      float incised=smoothstep(.09,.931,flashed.r);
      float bevel=4.*flashed.r*(1.-flashed.r);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.031,.014,.003),incised)+.136*bevel*vec3(1.,.72,.34);
     }
    }
   `+flare)
 };
 return m
}
function band(b,x,y,z,s,m){
 const r=s<0?.0115:.0099,h=s<0?.0028:.0021;
 const section=[
  [-.00175,-.71],[-.00161,-.96],[-.00131,-1],[-.00043,-1],
  [-.00021,-.864],[0,-.721],[.00046,0],[0,.721],[-.00021,.864],
  [-.00043,1],[-.00131,1],[-.00161,.96],[-.00175,.71],[-.00175,-.71]
 ].map(([dx,a])=>new T.Vector2(r+dx,a*h));
 const phi=s<0?.91:.76;
 b.add(new T.LatheGeometry(section,49),x,y,z,1,1,1,s<0?0xeab14e:0xf1c16b,m,[phi,.057*s,s*.287]);
}
export function loupe(b,x,deck,z,{gold,grain}){
 const y=deck+.411,padDepth=.115;
 const c=vec(x,y,z),back=d=>c.clone().addScaledVector(normal,-d);
 const foot=back(padDepth+.018),velvet=back(padDepth+.012),rings=back(padDepth);
 const origin=c.clone().applyMatrix4(b.basis);
 const axis=normal.clone().transformDirection(b.basis);
 const print=pad(),engraving=inscription();
 for(const virtual of [false,true]){
  const lacquer=image(print,origin,axis,virtual,engraving);
  const backing=new T.PlaneGeometry(.19,.1425,8,6);
  b.add(backing,velvet.x,velvet.y,velvet.z,1,1,1,0xffffff,lacquer,flat);
  for(const s of [-1,1])band(b,rings.x+s*.0136,rings.y,rings.z,s,lacquer)
 }
 b.box(foot.x,foot.y,foot.z,.203,.151,.011,0x936337,gold,flat);
 const under=back(padDepth+.032);
 b.box(x,under.y,under.z,.211,.157,.019,0x482b19,grain,flat);
 for(const [size,wire,depth,clr]of [[r+.003,.0041,0,0xc7914c],[r+.009,.0021,-.002,0x563314],
  [r+.005,.0021,.0035,0xedc176],[r+.005,.0021,-.005,0x956329]]){
  const center=back(-depth);
  b.add(new T.TorusGeometry(size,wire,8,65),x,center.y,center.z,1,1,1,clr,gold,flat)
 }
 // A period double knuckle and a removable glass. Both pivots have
 // their own screw heads; the brass foot sits on the front shelf.
 for(const s of [-1,1]){
  const a=x+s*.102;
  b.rod([x+s*.09,y,z],[a+s*.009,y,z],.006,0xbb8742,gold,12);
  b.rod([a,y,z-.008],[a,y,z+.009],.012,0xa47037,gold,13);
  b.box(a,y,z+.009,.011,.0015,.0011,0x3e2414,null,[0,0,.481*s]);
  b.rod([a,y-.004,z],[x+s*.117,deck+.023,z-.118],.005,0xb28549,gold,9);
  b.rod([a,y,z-.011],[x+s*.078,y-.077,z-.181],.005,0xa77341,gold,8);
  b.rod([x+s*.117,deck+.044,z-.123],[x+s*.117,deck+.012,z-.114],.008,0xd8a55a,gold,9)
 }
 b.box(x,deck+.017,z-.151,.295,.032,.163,0x453020,grain);
 b.box(x,deck+.032,z-.151,.289,.007,.157,0xc7984d,gold);
 for(const s of [-1,1]){
  const a=x+s*.078;
  b.rod([a,y-.077,z-.181],[a,y-.081,z-.123],.005,0xa77341,gold,9);
  b.rod([a,y-.091,z-.139],[a,y-.049,z-.155],.007,0xb48845,gold,12);
  b.rod([a,y-.084,z-.141],[a,y-.083,z-.125],.011,0x97653a,gold,14)
 }
}

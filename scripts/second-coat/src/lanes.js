import {T,tex,scene,group,box,rod,board,line,orb,shader,surface,canvas,copy,bake,dated,rng,glow,animate} from './stage.js'
import {finishes,stopPipe,flattentree,hood,glazing} from './industrial.js'

const pi=Math.PI, r=rng(37614),black=0x252525,brick=0xe0bb9d,zinc=0x685f50,cast=0x393d3c,stone=0xc4b9a3
function sash(g,x,y,w,h,glass,c,full=true){
 box(g,x,y,.014,w+.14,h+.131,.046,black)
 board(g,x,y,.048,w,h,glass,0,new T.Color(r(),r(),r()))
 box(g,x,y-.5*h-.073,.092,w+.318,.144,.223,stone,'cement')
 box(g,x,y+.5*h+.089,.062,w+.28,.171,.14,stone,'cement')
 for(let k of [-1,1]){
  box(g,x+k*(w*.5+.013),y,.067,.059,h+.026,.059,c)
  box(g,x,y+k*(h*.5-.013),.068,w,.056,.073,c)
 }
 box(g,x,y+.026,.081,w,.072,.062,c)
 if(full)box(g,x,y,.071,.037,h,.051,c)
}
function biscuit(g){
 const sign=canvas(1600,1024,(c,w,h)=>{
  c.fillStyle='#254743';c.fillRect(0,0,w,h)
  c.fillStyle='#a13821';c.fillRect(28,708,w-56,286)
  c.strokeStyle='#e3cb8c';c.lineWidth=13;c.strokeRect(28,28,w-56,h-56)
  copy(c,'M A R I S',800,247,1260,159,'#f3d99e','italic 180px Georgia')
  copy(c,'BREAD',800,649,1374,333,'#f0dea7','bold 380px Georgia')
  copy(c,'F R E S H     D A I L Y',800,910,1318,114,'#f6dfa4','700 140px Barlow')
 })
 const fading=shader(`
 uniform sampler2D poster,shell,shellN;
 void main(){
  vec2 q=vec2(P.z,P.y),uv=q/2.38;
  vec3 brick=pow(texture2D(shell,uv).rgb,vec3(2.2));
  vec3 n=normalTex(normalize(N),uv,texture2D(shellN,uv).rgb*2.-1.);
  float wear=noise(q*5.1)*.42+noise(q*32.)*.31+.27*noise(q*1.62);
  float strength=1.-smoothstep(.383,.754,wear);
  float age=smoothstep(1948.,2063.,year);
  vec3 art=pow(texture2D(poster,st).rgb,vec3(2.2));
  float luma=dot(brick,vec3(.295,.573,.132));
  vec3 b=mix(brick*vec3(.92,.74,.61),art*(.398+luma*1.68),max(.0,strength-age*.31));
  gl_FragColor=vec4(fog(b*lightAt(n)),1.);
 }`,{poster:sign,shell:tex.row,shellN:tex['row-n']})
 board(g,2.569,7.288,.017,5.181,3.424,fading)
}
function cellar(g,x,w,tint){
 const {zinc:metal}=finishes()
 box(g,x,1.433,.04,w+.153,2.731,.124,0x2e2824)
 box(g,x,1.396,.109,w,2.57,.057,tint,'oak')
 glazing(g,x,1.977,.146,w-.168,.925,.654,3,3)
 for(let a of [-1,1]){
  box(g,x+a*w*.527,1.413,.143,.097,2.72,.146,0x76634b)
  box(g,x+a*w*.211,.847,.149,w*.32,.978,.039,0x564832,'oak')
  box(g,x+a*w*.214,.844,.163,w*.254,.901,.046,tint,'oak')
 }
 box(g,x,2.769,.141,w+.246,.182,.213,stone,'cement')
 for(let i=0;i<2;i++)box(g,x,.089+i*.13,.395-i*.13,w+.34-i*.114,.153,.716-i*.23,stone,'cement')
 box(g,x+.371,1.347,.174,.11,.241,.026,0x806744,metal)
 orb(g,x+.371,1.345,.225,.049,.049,.058,0xb1965d,metal)
}
export function backLot(g,x,z,w,h,trim,c,glass){
 const {tar,zinc:metal}=finishes()
 const hero=x===-5.5, opposite=Math.abs(x+21.81)<.1
 const near=Math.abs(x)<30
 if(Math.abs(z)!==8||Math.abs(x)>65)return
 box(g,0,h+.056,-5.797,w-.054,.156,11.5,0xb7b3a9,tar)
 for(let a of [-1,1]){
  let dx=a*(w*.5-.088)
  box(g,dx,h+.14,-5.762,.164,.289,11.57,c,'row')
  box(g,dx,h+.311,-5.762,.185,.066,11.571,stone,'cement')
 }
 box(g,0,h+.176,-11.511,w,.35,.16,c,'row')
 box(g,0,h+.379,-11.52,w+.027,.072,.209,0x938779,metal)
 if(near){
  const ventX=w*.5-1.11
  box(g,ventX,h+.228,-8.09,1.048,.22,1.4,cast,metal)
  box(g,ventX,h+.358,-8.09,1.106,.058,1.476,0x73736b,metal)
  let pipe=-w*.5+1.428
  rod(g,[pipe,h,-9.54],[pipe,h+.829,-9.54],.162,zinc,metal)
  rod(g,[pipe,h+.547,-9.54],[pipe,h+.614,-9.54],.182,black,metal)
  rod(g,[pipe,h+.807,-9.54],[pipe,h+.87,-9.54],.251,cast,metal,.141)
  rod(g,[pipe-.489,h,-6.513],[pipe-.489,h+.813,-6.513],.069,cast,metal)
 }
 const back=group(g,0,0,-11.613,pi)
 for(let y=h-2.192;y>2.98;y-=3.071){
  for(let a of [-1,1])sash(back,a*w*.247,y,1.087,1.737,glass,trim,near)
 }
 if(near){
  cellar(back,-w*.242,1.007,trim)
  sash(back,w*.236,1.927,1.32,1.398,glass,trim)
  stopPipe(back,w*.5-.23,.473,.127,h-.169)
  hood(back,-w*.241,3.047,.092,1.679,.678)
  line(back,[[-w*.5,3.549,.188],[0,3.407,.208],[w*.5,3.549,.188]],.024,black,'base',8)
  for(let a of [-1,1])box(back,a*w*.442,3.499,.069,.077,.13,.203,cast)
 }
 flattentree(back)
 if(!(hero||opposite))return
 const side=group(g,(hero?-1:1)*(w*.5+.003),0,-5.8,hero?-pi/2:pi/2)
 const sign=hero&&z<0
 box(side,0,.254,.038,11.644,.562,.089,0xbeb39f,'cement')
 box(side,0,h-.171,.041,11.6,.156,.127,0x4e4641)
 for(let y=h-2.045;y>3.21;y-=3.029){
  for(let j=0;j<4;j++){
   if(sign&&j>1)continue
   sash(side,-4.31+j*2.85,y,1.193,1.842,glass,trim)
  }
 }
 if(sign)biscuit(side)
 for(let q of [0,1]){
  const x=2.112+q*2.38
  sash(side,x,1.947,1.428,1.53,glass,trim)
  for(let j=-3;j<=3;j++)rod(side,[x+j*.194,1.102,.169],[x+j*.194,2.744,.169],.012,cast)
  for(let y of [1.276,2.558])box(side,x,y,.163,1.57,.042,.047,cast)
 }
 cellar(side,-3.94,1.174,sign?0x485849:0x703f31)
 hood(side,-3.933,3.011,.108,1.78,.817)
 box(side,-3.921,2.921,.179,.376,.164,.093,0xffba59,finishes().lamps)
 stopPipe(side,-5.281,.463,.151,h-.217,.073)
 box(side,-1.339,1.409,.179,.537,.652,.229,0x6e736b,metal)
 rod(side,[-1.341,1.482,.27],[-1.341,1.482,.419],.144,cast,metal)
 rod(side,[-1.341,1.482,.414],[-1.341,1.482,.45],.12,stone,'glass')
 for(let k of [-1,1]){
  line(side,[[-1.337+k*.12,.152,.098],[-1.337+k*.12,1.021,.098],[-1.337+k*.12,1.196,.137]],.033,0x75746b,metal,4)
  line(side,[[-1.337+k*.12,1.71,.137],[-1.337+k*.12,3.479,.109],[-1.198+k*.12,3.63,.109],[4.182,3.636+k*.075,.109],[5.8,3.636+k*.075,.107]],.024,cast,metal,16,false)
 }
 flattentree(side)
}
export function partingRoof(party){
 const {tar,zinc:metal}=finishes()
 box(party,4,11.176,-13.921,12.127,.096,11.896,0xa19f98,tar)
 for(let k of [-1,1]){
  box(party,4+k*5.889,11.339,-13.822,.157,.374,11.527,brick,'row')
  box(party,4+k*5.889,11.553,-13.822,.197,.087,11.612,0xb5a993,'cement')
 }
 box(party,4,11.343,-19.53,12,.381,.213,brick,'row')
 box(party,4,11.562,-19.54,12.208,.078,.274,stone,'cement')
 for(let z of [-14.3,-17.391]){
  box(party,4,11.381,z,5.372,.338,1.752,0x544d42,metal)
  for(let k of [-1,1]){
   for(let i=0;i<5;i++){
    box(party,1.884+i*1.057,11.722,z+k*.38,1.047,.063,.868,0x4f6665,metal).rotation.x=k*.413
    board(party,1.884+i*1.057,11.757,z+k*.394,.971,.839,finishes().steelGlass,0,new T.Color(.08+.039*i,.21,.24)).rotation.x=k*.413-pi/2
   }
   if(k===1)box(party,4,11.919,z,5.32,.099,.159,cast,metal)
  }
 }
 for(let x of [1.529,3.17,4.81,6.45])for(let k of [-1,1]){
  rod(party,[x,12.424,-12+k*.218],[x,12.879,-12+k*.218],.135,0x8c503a,metal)
  rod(party,[x,12.801,-12+k*.218],[x,12.891,-12+k*.218],.163,0xa36342,metal)
  rod(party,[x,12.892,-12+k*.218],[x,12.895,-12+k*.218],.129,black)
 }
}

export function connections(){
 const g=group(),{zinc:metal}=finishes()
 for(let k of [-1,1]){
  // Curbs turn north. Narrow flagstones meet brick piers and curb inlets.
  const x=-14+4.413*k
  for(let j=0;j<31;j++){
   const z=-8.091-j*1.519
   box(g,x,.138,z,.96,.012,.013,0x4c4a40)
   box(g,x+.5*k,.154,z,.228,.029,.021,0x545047)
   if(j%8===2){
    box(g,x-.722*k,.01,z,.391,.015,1.016,black)
    for(let i=-4;i<=4;i++)box(g,x-.722*k,.018,z+i*.091,.334,.014,.039,0x605b51,metal)
   }
  }
  for(let z of [-23.1,-36.09]){
   const yy=z<-30?9.731:9.28,tx=x-.027*k
   rod(g,[tx,0,z],[tx,yy,z],.141,0x6f5544,'oak',.093,10)
   box(g,tx,yy-.621,z,2.347,.147,.18,0x584435,'oak')
   for(let j=-1;j<=1;j++){
    const a=tx+.918*j
    rod(g,[a,yy-.562,z],[a,yy-.278,z],.036,cast,metal)
    for(let m=0;m<3;m++)rod(g,[a,yy-.542+m*.078,z],[a,yy-.496+m*.078,z],.084,0xbabcac,metal,.062)
    if(z<-30)line(g,[[a,yy-.29,z],[a+.08,yy-1.113,-29.533],[a,9,-23.1]],.014,black,'base',18)
   }
   for(let a of [-1,1])rod(g,[tx,yy-1.381,z],[tx+a*.754,yy-.69,z],.026,cast)
   if(k===1){
    rod(g,[tx-.387,yy-3.41,z],[tx-.387,yy-2.2,z],.317,0x707169,metal)
    for(let v of [2.18,2.36,3.32])rod(g,[tx-.387,yy-v-.069,z],[tx-.387,yy-v,z],.343,0x4d5351,metal)
    for(let i of [-1,1])line(g,[[tx-.387,yy-2.186,z+i*.192],[tx-.445,yy-1.811,z+i*.216],[tx-.56,yy-1.67,z+i*.054],[tx+i*.918,yy-.264,z]],.015,black)
   }
   line(g,[[tx,5.413,z],[tx-k*.475,5.711,z],[tx-k*1.331,5.859,z],[tx-k*1.737,5.819,z]],.049,0x686c68,metal,10)
   rod(g,[tx-k*1.771,5.671,z],[tx-k*1.771,5.868,z],.32,cast,metal,.092)
   orb(g,tx-k*1.771,5.634,z,.226,.091,.217,0xffd698,finishes().lamps)
   const gl=glow(g,tx-k*1.771,5.58,z,2.754,0xffab51,.241)
   animate(e=>gl.material.opacity=.334*(1-e.sun))
  }
  line(g,[[x,7.614,-36.09],[x+.08,6.392,-29.638],[x,7.672,-23.1],[x-.284,6.428,-15.281],[-9+10*(k-1)*.5,7.24,-5.77]],.021,black,'base',27)
  for(let j=0;j<2;j++)line(g,[[x,6.273+.111*j,-23.1],[x+k*.329,5.662+j*.119,-20.584],[x+k*.694,6.074+j*.111,-19.51]],.014,black)
 }
 for(let z of [-35.91,-23.1])for(let k of [-1,1]){
  let y=z< -30?9.469:8.991
  line(g,[[-18.443+.918*k,y,z],[-14,y-.81,z-.21],[-9.61+.918*k,y,z]],.014,black,'base',16)
 }
 for(let z of [-12.691,-26.86,-33.691]){
  rod(g,[-14,.001,z],[-14,.016,z],.348,cast,metal,.348,24)
  for(let j=-3;j<4;j++)box(g,-14,.016,z+j*.074,.309,.021,.018,black)
 }
 for(let z of [-17.09,-27.08]){
  const px=-18.638
  for(let [a,b,d] of [[.135,.251,.189],[.241,.766,.134],[.674,.741,.158],[.767,.951,.166],[.95,1.041,.182]])rod(g,[px,a,z],[px,b,z],d,0x8d3727,metal)
  orb(g,px,1.041,z,.181,.102,.181,0x932f1f,metal)
  rod(g,[px-.224,.787,z],[px+.222,.787,z],.078,0x892f21,metal)
 }
 bake(g)
}

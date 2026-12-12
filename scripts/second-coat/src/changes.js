import {T,V,scene,group,box,board,rod,orb,line,bake,rng,dated,animate,shader,surface,copy,label,canvas,s,mix,frac,cam} from './stage.js'
import {noMirror,noShadow} from './renderer.js'
const iron=0x383e41,black=0x241c19,gold=0xe8be74,cream=0xf5ebd2,red=0x883523,pi=Math.PI
const rand=rng(1935)
export const registry=[
 ['The wall','Foundry west annex',4,-8,1906,'red brick and lime','1926 oil enamel / 1968 patch / 1992 steel plate / 2009 tracks / 2012 mounted print / 2063 light skin / 2126 exposed and retouched'],
 ['Shop','South frontage',2,8,1894,'red brick, oak, painted metal','1926 Vale / 1953 electric / 1984 film / 2011 print / 2039 flood / 2061 cooperative'],
 ['Tile','Shop sill',-3.175,8.825,1926,'glazed squares','retained'],
 ['Bracket','Shop fascia',-1.96,7.92,1938,'black steel','1953 tube / 1989 stripped / 2048 planter'],
 ['Address','Chamfer',-3.175,8.825,1914,'enameled plate','1967 covered'],
 ['Chart','Left door jamb',-2.34,8.22,1949,'pencil','eight marks'],
 ['Diamond','Upper sash',-.33,7.82,1907,'amber glass','retained'],
 ['Step','Doorway',-3.55,8.42,1894,'white marble','chipped / 2046 barrier sockets'],
 ['Tree','Planter',-5.74,6.18,2046,'nursery stock','grows to 2090'],
 ['Bakery','West return',-5.5,-8,1901,'wood fascia','1941 pie cabinet / 1968 shopfront / 1991 replacement window / 2009 awning / 2056 shade'],
 ['Hardware','East return',13.55,-8,1916,'lettered fascia','1965 expanded / 1988 new identity / 2026 repaired cornice'],
 ['Rear room','Annex north side',4,-22,1915,'paper over plaster','demolished 1969–73 / witness marks'],
 ['Foundry','Yard',5,-32,1897,'steel and masonry','2051–74 upper workshops'],
 ['Road deck','River side',0,-49,1963,'steel and concrete','staged spans / traffic from 1972'],
 ['Tram line','Street center',0,1.65,1900,'paired rails','bus eras / PCC restoration / 2056 retrofit']
]
function fascia(){
 // A second set of fixings deliberately reuses the old holes.
 function sign(a,b,x,y,z,w,h,title,bg,fg,font){
  let g=dated(group(scene,x,y,z),a,b)
  box(g,0,0,0,w,h,.149,iron,'metal')
  board(g,0,0,.077,w-.061,h-.066,surface('lit',label(title,bg,fg,w/h,font,.061,true),.831))
  for(let i of [-1,1])for(let j of [-1,1])rod(g,[i*(w/2-.083),j*(h/2-.073),.074],[i*(w/2-.083),j*(h/2-.073),.086],.014,0xb2adb1,'metal')
  return bake(g)
 }
 sign(1966,1988,13.55,3.466,-7.365,6.55,.967,'FENNER  HARDWARE','#15433c','#f7dda6','bold 100px Georgia')
 sign(1988,2048,13.55,3.466,-7.349,6.55,.967,'FENNER   /   SUPPLY','#222f45','#ffd962','italic bold 100px Arial')
 sign(2048,3000,13.55,3.466,-7.365,6.55,.967,'T I D E   •   R E P A I R','#132c2b','#ffdca5','600 100px Barlow')
 sign(1968,1991,-5.5,3.465,-7.38,6.571,.988,'MARIS   •   BREAD   &   PIES','#7c2e26','#ffe5c6','bold 100px Georgia')
 sign(1991,2009,-5.5,3.465,-7.365,6.571,.988,'MARIS    B A K E R Y','#134346','#efd8ab','italic bold 100px Georgia')
 let cabinet=dated(group(),1951,1986)
 box(cabinet,-7.93,5.294,-7.53,.803,2.62,.327,0x813723)
 let typ=canvas(400,1280,(c,w,h)=>{
  c.fillStyle='#6e221b';c.fillRect(0,0,w,h);c.lineWidth=8;c.strokeStyle='#e7bb79';c.strokeRect(18,18,w-36,h-36)
  for(let j=0;j<5;j++)copy(c,'BREAD'[j],200,238+239*j,182,171,'#ffe4a0')
 })
 board(cabinet,-7.93,5.294,-7.361,.79,2.576,surface('lit',typ,2))
 for(let y of [4.24,6.327])box(cabinet,-7.93,y,-7.831,.644,.09,.366,iron)
 bake(cabinet)
 let ply=dated(group(),1971,1984)
 for(let j=0;j<3;j++){
  box(ply,12.96+j*.728,5.1,-7.777,.716,1.943,.065,0xb69c78,'oak')
  for(let y of [4.25,5.931])rod(ply,[12.968+j*.728,y,-7.751],[12.968+j*.728,y,-7.724],.023,iron)
 }
 bake(ply)
 let strips=dated(group(),1968,2009)
 for(let i=0;i<22;i++)box(strips,-5.5,6.894+i*.041,-7.818,6.814,.039,.026,i%2?0x889689:0xbdb5ab)
 for(let x of [-7.342,-4.849]){
  box(strips,x,4.701,-7.699,.733,.413,.531,0xc2baa6,'metal')
  for(let j=0;j<8;j++)box(strips,x,4.537+j*.04,-7.417,.61,.019,.033,iron)
 }
 bake(strips)
 let retrofit=dated(group(),2053)
 for(let x of [-8.654,-6.237,-4.641,-2.342]){
  box(retrofit,x,6.932,-7.741,.045,.674,.241,iron)
  rod(retrofit,[x,7.357,-7.848],[x,6.945,-7.146],.017,0x849793)
 }
 for(let j=0;j<6;j++)box(retrofit,-5.5,7.103-j*.037,-7.814+j*.124,6.691,.034,.124,0x9a8157,'metal')
 box(retrofit,-5.5,6.821,-7.177,6.691,.035,.047,0xffbb62,surface('lit',null,1.653))
 for(let j=0;j<21;j++)orb(retrofit,-8.51+j*.304,7.219+rand()*.112,-7.712,.23,.104+rand()*.163,.173,j%2?0x687343:0x4d652a,'leaf')
 bake(retrofit)
 let repair=dated(group(),1968)
 for(let j=0;j<7;j++)for(let k=0;k<4;++k)box(repair,8.611+j*.151+(k%2)*.076,.557+k*.077,-7.97,.148,.071,.042,0x895643)
 for(let x of [-.642,8.599]){
  let flange=dated(group(),1992)
  box(flange,x,1.784,-7.911,.433,.214,.069,iron,'metal')
  for(let j of [-1,1])rod(flange,[x+j*.137,1.784,-7.868],[x+j*.137,1.784,-7.804],.024,0x928c7e,'metal',.024,6)
  bake(flange)
 }
 bake(repair)
 let breakage=dated(group(),1934,1937)
 for(let j=0;j<8;j++){
  let a=j*pi*.25
  line(breakage,[[2.187,1.881,7.984],[2.187+Math.cos(a)*.203,1.881+Math.sin(a)*.21,7.983],[2.188+Math.cos(a+.177)*.42,1.881+Math.sin(a+.177)*.427,7.984]],.009,0xd1cfd3,'metal',5,false)
 }
 bake(breakage)
 let replacement=dated(group(),1937,1984)
 board(replacement,2.921,1.814,7.982,2.933,1.893,surface('glass',null,.35),pi,0x386070)
 noShadow.push(replacement)
 let notice=dated(group(),1942,1946)
 board(notice,2.12,1.757,7.976,.9,.561,surface('base',label('SAVE  PAPER','#e0caa2','#692f23',1.69,'700 100px Barlow')),pi)
 let high=dated(group(),2045)
 for(let i=0;i<3;i++){
  box(high,7.382,1.872+i*.327,7.77,.354,.273,.186,0x575f60,'metal')
  rod(high,[7.383,1.862+i*.327,7.691],[7.383,1.862+i*.327,7.63],.092,0x9aaead,'metal')
 }
 bake(high)
}
function waterline(){
 let leaves=group()
 for(let i=0;i<26;i++)orb(leaves,4+rand()*.604-.302,.055,-5.173+rand()*.277-.139,.061,.018,.046,i%2?0x7b4d2e:0x796433)
 bake(leaves)
 let silt=dated(group(),2039,2058)
 for(let j=0;j<9;j++)box(silt,-1.835+j*.405,.478+rand()*.01,7.962,.389,.022+rand()*.019,.019,0x614836)
 bake(silt)
 let marker=group()
 rod(marker,[0,0,0],[-.062,.034,-.213],.014,0xb19258,'metal')
 rod(marker,[0,0,0],[-.007,.0034,-.024],.003,0xffeec9,'base',.011)
 orb(marker,-.078,.022,-.147,.052,.074,.049,0x47392f)
 for(let i=0;i<4;i++)line(marker,[[-.064,.061-i*.021,-.127],[-.023,.052-i*.021,-.119],[-.019,.049-i*.021,-.146]],.011,0x4e4134,'base',6)
 rod(marker,[-.092,.026,-.172],[-.154,-.124,-.628],.057,0x364b51,'base',.094)
 bake(marker)
 animate(e=>{
  leaves.visible=e.year>2034&&e.year<2042
  leaves.position.y=Math.max(0,e.flood-.046)
  marker.visible=e.directed&&e.t>=451&&e.t<=459
  let draw=s(452,457,e.t)
  marker.position.set(-3.937-.179*draw,.628,-.018+9.276+.179*draw)
  marker.position.z-=.19*(1-s(451,452,e.t)+s(457,459,e.t))
 })
}
function vapor(){
 const steam=group()
 let cloud=canvas(128,128,(c,w,h)=>{
  let v=c.createRadialGradient(64,64,4,64,64,62);v.addColorStop(0,'#f7eae1');v.addColorStop(1,'#ffe1c500');c.fillStyle=v;c.fillRect(0,0,w,h)
 })
 for(let i=0;i<15;i++){
  let a=new T.Sprite(new T.SpriteMaterial({map:cloud,transparent:true,opacity:.1,depthWrite:false,blending:T.AdditiveBlending}))
  steam.add(a);let id=rand()
  animate(e=>{
   let f=frac(e.time*.47+id)
   a.position.set(-7.663+.39*Math.sin(i*12+f*2.1)+.443*f,1.49+1.295*f,-7.32+.53*f)
   a.scale.setScalar(.26+.738*f)
   a.material.opacity=Math.sin(pi*f)*.117*(e.directed?s(383,390,e.t)*(1-s(392,398,e.t)):e.wet*.45)
  })
 }
 noShadow.push(steam)
}
export function changes(){fascia();waterline();vapor()}

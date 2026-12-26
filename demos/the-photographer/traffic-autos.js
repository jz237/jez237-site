import {lamp,yellow,stopLamp} from './sealbeam.js';
import {struck,tubing} from './coach-curves.js';
import {tyres} from './balloon.js';
import { Batch, STEEL, BRASS, IRON, SIDES } from './traffic-coachwork.js';

import {receiver,farebox} from './meter.js';
const tire=.366, wheelbase=1.447, rubber=0x201e1b;
const lacquer=.155;
const mirror=(points,s)=>points.map(([x,y,z,a])=>[s*x,y,z,a]);
const around=half=>[...half,...mirror(half.slice(1,-1).reverse(),-1)];

export function buildCar(shop, type, paint, roof, plate, moving) {
  const van=type==='van', coupe=type==='coupe', taxi=type==='cab';
  const trim=taxi?0x202223:paint;
  const car=shop.start(type+' • '+plate,2.02,5.04,moving,tire);
  Object.assign(car,{van,coupe,taxi,paint,roof,plate,trim,moving});
  chassis(car);
  for(const s of SIDES) {
    for(const end of SIDES) fender(car,s,end);
    runningBoard(car,s);
    const z=s*wheelbase;
    const pair=moving?new Batch():car.body;
    for(const side of SIDES) {
      wheel(pair,side,moving?0:tire,moving?0:z,trim,!van&&!taxi,car.art.crest);
      car.shadows.push([side*.79,z,.44,.73,.87]);
    }
    if(moving) car.axle(pair,z);
  }
  greenhouse(car);
  furniture(car);
  front(car);
  stern(car);
  for(const s of SIDES) bumper(car,s);
  if(type==='sedan'&&!moving) touringKit(car);
  car.shadows.push([0,0,2.46,5.63,.53],[0,0,1.88,4.87,.58]);
  return car.finish();
}

function touringKit({body:b,paint,at,art}) {
  // Fender-mounted radio mast and telescoping ferrule.
  b.rod([-.681,.933,.832],[-.697,1.019,.81],.021,STEEL,.8,8,.013,true);
  b.rod([-.697,1.015,.81],[-.736,1.861,.561],.005,STEEL,.78,5,.0028);
  b.egg(-.736,1.861,.561,.008,.011,.008,0x2c251b,.157,7,4);
  for(const s of SIDES){
    const rail=[-1.23,-.91,-.53,.22,.528,.744,.925,1.135,1.486];
    b.line(rail.map(z=>{
      const [,w,h]=at(z);
      return [w*.981*s,h-.094,z];
    }),.0035,0xd4a973,.315,4);
    if(paint===0x323c49 || (paint===0x191e23 && s<0)) continue;
    const x=s*.576;
    b.rod([x,.374,2.437],[x,.501,2.437],.014,STEEL,.69,6);
    yellow(b,art,x)
  }
}

function chassis(car) {
  const {body:b,paint,van,coupe}=car;
  b.box(0,.278,0,1.23,.19,4.34,0x211e1a);
  const back=van?1.04:coupe ? .966:1.018;
  // Longitudinal master buck: station, half breadth, crown and sill.
  const plans=[
    [van?-2.22:-2.34,.38,van ? .929:.672,.397],[van?-2.196:-2.284,.566,van?1.01:.783,.307],
    [-2.138,.646,van?1.045:.89,.27],[-1.93,.692,van?1.048:.964,.263],
    [-1.67,.725,back,.251],[-1.42,.733,van?1.047:back+.02,.243],
    [-1.23,.75,1.048,.241],[-.91,.78,1.049,.24],
    [-.53,.792,1.05,.24],[.22,.794,1.054,.24],[.528,.782,1.053,.24],
    [.744,.738,1.048,.24],[.925,.648,1.04,.252],[1.135,.588,1.021,.27],
    [1.486,.52,.992,.279],[1.816,.46,.962,.294],[2.014,.42,.925,.318],
    [2.194,.354,.893,.342],[2.265,.285,.823,.367],[2.301,.22,.751,.405]
  ];
  const rows=plans.map(([z,w,h,l])=>around([
    [0,l,z,.38],[w*.772,l,z,.37],[w*.918,l+.038,z,.53],
    [w*.976,Math.min(.505,h-.188),z,.77],[w,Math.min(.735,h-.143),z,.94],[w*.992,h-.118,z],
    [w*.949,h-.046,z],[w*.816,h-.012,z],[w*.58,h,z],[0,h+.012,z]
  ]));
  // Drop the hood line to the floor pan inside the passenger compartment.
  for(const [j,[z,w]] of plans.entries()){
    if(z < (van?-1.93:coupe?-.91:-1.42) || z>.528)continue;
    rows[j][8]=[.806*w,.493,z,.29];rows[j][9]=[0,.487,z,.21];
    rows[j][10]=[-.806*w,.493,z,.29];
  }
  b.surface(rows,paint,lacquer,true,0,[
    [0,2,4,6,8,9,10,12,14,16],
    [0,1,2,4,5,6,8,10,11,13,16,18,19]
  ]);
  b.face(rows[0],paint,lacquer);
  b.face(rows.at(-1),paint,lacquer);
  car.at=z=>{
    const hi=plans.findIndex(p=>p[0]>=z);
    if(hi<1) return plans[hi===0?0:plans.length-1];
    const p=plans[hi-1],q=plans[hi],f=(z-p[0])/(q[0]-p[0]);
    return p.map((v,i)=>v+(q[i]-v)*f);
  };
}

function fender({body:b,trim,coupe},s,end) {
  const front=end===1, center=end*wheelbase;
  const stations=front?
    [[-1.17,.284,.352,.842],[-.948,.272,.51,.891],
     [-.658,.261,.714,.934],[-.488,.262,.814,.956]]:
    [[-1.01,.296,.35,.823],[-.82,.263,.536,.904],
     [-.63,.247,.683,.943],[-.48,.247,.793,.962]];
  const arch=[];
  for(let i=0;i<=14;i++){
    const t=i*Math.PI/14, d=-.412*Math.cos(t);
    const bottom=tire+.411*Math.sin(t);
    const width=.985-.018*(d/.412)**2;
    stations.push([d,bottom,front ? .951-.44*d*d+.052*d:.891-.41*d*d-.018*d,width]);
    arch.push([s*(width-.031),bottom+.012,center+d*end]);
  }
  if(front) stations.push([.48,.264,.848,.957],[.648,.292,.82,.914],
    [.765,.322,.746,.838],[.846,.361,.596,.704],[.875,.402,.493,.56]);
  else stations.push([.479,.259,.768,.951],[.66,.27,.69,.899],
    [.791,.295,.591,.807],[.862,.349,.498,.734],[.892,.39,.457,.607]);
  const rows=stations.map(([d,l,h,w])=>{
    const z=center+d*end, x=Math.max(.223,w-.5);
    return [[0,.76,.63],[.28,.935,.93],[.53,1,1],[.706,.974,1],
      [.853,.895,1],[.952,.733,1],[1,.45,.98],[.983,.19,.86],
      [.937,.012,.62],[.768,0,.35],[0,0,.25]].map(([a,b,v])=>
      [s*(x+(w-x)*a),l+(h-l)*b,z,v]);
  });
  const lift=struck(b,rows,trim,lacquer,true,[
    [0,2,4,6,8,9,10],
    [0,1,2,3,4,6,8,10,12,14,16,18,19,20,21,23]
  ]);
  b.face(lift[0],trim,lacquer);
  b.face(lift.at(-1),trim,lacquer);
  b.line(tubing(arch),.0082,STEEL,.774,6);
  if(coupe&&!front) {
    // Streamlined removable rear spats, rolled back at the wheel opening.
    const skirt=arch.map(([x,y,z],i)=>{
      const crown=Math.sin(i*Math.PI/14);
      const wide=s*(.938+.047*crown);
      return [[x,y,z,.72],[x+.012*s,y-.025*crown,z,.94],
        [wide,.376+.076*crown,z],[wide-.009*s,.368,z,.83],
        [wide-.019*s,.355,z,.56]];
    });
    struck(b,skirt,trim,lacquer,false,[[0,1,2,4],[0,2,4,6,8,10,12,14]]);
    b.line(tubing(skirt.map(row=>row[3])),.009,STEEL,.81,6);
    b.line(skirt.slice(3,-3).map(row=>row[2]),.006,STEEL,.8,4);
  }
}

function runningBoard(car,s) {
  const {body:b,paint,trim,at,art}=car;
  b.box(.81*s,.256,0,.282,.075,2.24,trim,lacquer);
  b.box(.82*s,.3,0,.252,.024,2.003,rubber);
  for(const x of [.857,.891,.919,.945]) b.box(x*s,.313,0,.008,.008,1.74,0x544f48,.32);
  b.box(.953*s,.257,0,.009,.028,2.153,STEEL,.83);
  const post=car.coupe?-.74:car.van?-.483:-.394;
  car.post=post;
  const twoDoor=car.coupe||car.van;
  for(const z of twoDoor?[post,.527]:[-1.245,post,.527]){
    const [,w,h]=at(z);
    b.line([[s*w*.936,.355,z],[s*w*.981,.507,z],[s*(w+.003),.734,z],
      [s*w*.994,h-.116,z],[s*w*.951,h-.046,z]],.005,0x241f1b,0,4);
  }
  for(const z of twoDoor?[post+.15]:[post+.145,post-.131]){
    const x=at(z)[1];
    b.rod([s*(x-.012),.881,z],[s*(x+.042),.881,z],.021,STEEL,.78,8);
    const d=z>post?-1:1;
    b.line([[s*(x+.042),.881,z],[s*(x+.047),.885,z+d*.028],
      [s*(x+.032),.885,z+d*.125]],.012,STEEL,.82,6);
    b.rod([x*s,.815,z],[s*(x+.013),.815,z],.012,IRON,.38,6,.012,true);
  }
  const belt=[-1.64,-1.42,-1.23,-.91,-.53,.22,.528,.744,.925,1.135,1.486,1.816,2.014];
  b.line(belt.map(z=>{
    const [,w,h]=at(z);
    return [s*.992*w,h-.114,z];
  }),.013,STEEL,.76,5);
  if(car.taxi) {
    b.print(art.checks,s*.795,.787,.037,0,.084,-s*.85);
    b.print(art.cab,s*.799,.584,.049,0,.258,-s*.566);
  }
}

function wheel(b,s,y,z,paint,whitewall,crest) {
  tyres(b,s,y,z,paint,whitewall,STEEL);
  for(let i=0;i<6;i++) {
    const a=Math.cos(i*Math.PI/3),d=Math.sin(i*Math.PI/3);
    b.rod([.889*s,y+.17*a,z+.17*d],[.903*s,y+.17*a,z+.17*d],.012,IRON,.15,5,.011,true);
  }
  // Deep blue enamel disc in a stepped bezel; letters rotate with the car.
  b.turn('x',.95*s,y,z,[[-.002*s,.047],[.007*s,.048],[.012*s,.044],
    [.014*s,.039],[.015*s,.034]],BRASS,.71,32);
  b.turn('x',.95*s,y,z,[[.012*s,.038],[.016*s,.034],[.016*s,.0001]],0x12263a,.195,32);
  b.print(crest,.9667*s,y,z,0,.027,-.0545*s,.177);
  for(const d of SIDES)for(let j=-1;j<=1;j++){
    const u=y+.011*j,end=j?.077:.112;
    const wing=[];
    for(let n=0;n<=4;n++){
      const a=.038+(end-.038)*n*.25;
      wing.push([s*(.9603-.0216*(a/.112)**2),u,z+d*a])
    }
    b.line(wing,j?.00217:.00394,j?STEEL:BRASS,.72,5)
  }
}

// Half-round greenhouse. Keep separate flat lights on either side of
// the V-shaped windscreen; the drip rail follows the same profile.
function panes([y,w,r,f],van=false) {
  const k=Math.min(1,(f-r)*.458);
  return [[0,y,f],[.66*w,y,f-.062*k],[.898*w,y,f-.117*k],
    [.965*w,y,f-.194*k],[w,y,f-.317*k],[w,y,(r+f)/2],
    [w,y,r+(van ? .214:.38)*k],[.978*w,y,r+(van ? .115:.237)*k],
    [.907*w,y,r+.105*k],[.712*w,y,r+.054*k],[.404*w,y,r+.015*k],[0,y,r]];
}

function greenhouse(car) {
  const {body:b,glass,paint,roof,van,coupe,post,art}=car;
  const rear=van?-2.219:coupe?-1.281:-1.642;
  const front=.858;
  const base=[1.011,.726,rear,front];
  const top=[van?1.764:coupe?1.444:1.514,van ? .69:.628,van?-2.177:coupe?-.871:-1.173,van ? .419:.45];
  const sill=panes(base,van), eave=panes(top,van);
  const edge=panes([.922,.75,rear-(van ? .018:.092),front+.104],van);
  b.surface([around(edge),around(sill)],paint,lacquer);
  glass.surface([around(sill),around(eave)],0x3b6471,.43);
  b.line(around(sill),.022,IRON,.08,5,true);
  b.line(around(sill).map(([x,y,z])=>[x*1.017,y-.012,z*1.009]),.013,STEEL,.79,5,true);
  b.line(around(eave),.022,rubber,.03,5,true);
  b.line(around(eave).map(([x,y,z])=>[x*1.033,y+.006,z*1.011]),.014,STEEL,.76,5,true);
  const [y,w,r,f]=top;
  const caps=[top,[y+.026,w+.011,r-.025,f+.017],[y+.073,w-.007,r+.01,f-.025],
    [y+.118,w-.083,r+.082,f-.106],[y+.141,w-.192,r+.182,f-.189],
    [y+.154,w-.312,r+.258,f-.254]].map(q=>around(panes(q,van)));
  const crown=struck(b,caps,roof,lacquer,true,[
    [0,2,3,4,6,8,9,11,13,14,16,18,19,20],[0,1,2,3,5]
  ]);
  b.face(crown.at(-1),roof,lacquer);
  b.rod(sill[0],eave[0],.021,STEEL,.72);
  b.rod(sill[11],eave[11],.016,paint,lacquer);
  for(const s of SIDES) {
    const lower=mirror(sill,s), upper=mirror(eave,s);
    for(const [i,j] of [[2,4],[6,9]]){
      const bevel=row=>row.slice(i,j+1).map(([x,y,z])=>[x*1.009,y,z*1.004]);
      b.surface([bevel(lower),bevel(upper)],paint,lacquer,false);
      for(const k of [i,j]) b.rod(lower[k],upper[k],.024,STEEL,.68,7);
    }
    if(!coupe){
      const a=[s*base[1],base[0],post], q=[s*w,y,post-.017];
      b.rod(a,q,.044,paint,lacquer,8);
      b.rod([a[0]+.041*s,a[1],a[2]],[q[0]+.041*s,y,q[2]],.008,STEEL,.78,5);
    }
    b.rod([s*base[1],base[0],.242],[s*w,y,-.039],.012,STEEL,.8,6);
    b.rod([s*(base[1]-.011),1.085,.244],[s*(base[1]-.011),1.085,.171],.009,STEEL,.82);
    const onScreen=(x,h)=>{
      const t=(h-base[0])/(top[0]-base[0]);
      const ridge=front+(f-front)*t;
      const facet=sill[1][2]+(eave[1][2]-sill[1][2])*t;
      const edge=sill[1][0]+(eave[1][0]-sill[1][0])*t;
      return [s*x,h,ridge+(facet-ridge)*x/edge+.014];
    };
    b.rod(onScreen(.362,1.032),onScreen(.252,1.109),.007,STEEL,.8,5);
    b.rod(onScreen(.073,1.104),onScreen(.46,1.111),.009,rubber,0,5);
    if(van) panel(car,s,lower,upper);
  }
  b.rod([0,y+.009,f-.118],[0,y-.081,f-.157],.009,STEEL,.69);
  b.box(0,y-.082,f-.158,.186,.058,.025,0x2e2824);
  b.box(0,y-.082,f-.172,.172,.047,.004,STEEL,.884);
  b.box(-.31,y-.012,f-.224,.345,.025,.131,0xb09971,.067);
  b.rod([.744,1.022,.46],[.905,1.176,.343],.013,STEEL,.81);
  b.egg(.906,1.184,.341,.074,.054,.026,STEEL,.95,12,5);
  b.turn('z',.906,1.184,.341,[[-.025,.064],[-.026,.001]],0xadd2d5,.92,12,.713);
  if(car.taxi) {
    b.box(0,y+.17,-.278,.405,.044,.201,IRON);
    b.box(0,y+.255,-.278,.367,.154,.153,0xf3cc8c,-.24);
    for(const s of SIDES) b.print(art.taxi,0,y+.255,-.278+s*.078,s*.346,.145,0,-.45);
  }
}

function panel({body:b,paint,art,post},s,lower,upper) {
  const outside=row=>row.slice(6).map(([x,y,z])=>[x*1.012,y,z*1.008]);
  b.surface([outside(lower),outside(upper)],paint,lacquer,false);
  const back=-1.973;
  const mid=(back+post)/2;
  b.box(s*.702,1.379,mid,.097,.77,post-back,paint,lacquer);
  b.print(art.delivery,s*.754,1.383,mid,0,.502,-s*1.39);
  for(const y of [1.043,1.704]) b.box(s*.753,y,mid,.011,.013,post-back,BRASS,.64);
  b.box(s*.337,1.095,-2.24,.647,1.352,.048,paint,lacquer);
  b.box(s*.337,1.431,-2.267,.446,.289,.011,IRON,.12);
  b.box(s*.337,1.431,-2.275,.404,.244,.01,0x344442,.43);
  // Folding strap hinges, a tongue on one door and a pull on the other.
  b.box(s*.016,1.083,-2.266,.011,1.317,.008,0x15211b,.061);
  for(const y of [.639,1.611]){
    b.box(s*.588,y,-2.275,.189,.037,.023,STEEL,.641);
    b.rod([s*.669,y-.037,-2.286],[s*.669,y+.037,-2.286],.016,STEEL,.72,8,.016,true);
    for(const x of [.514,.607]) b.egg(s*x,y,-2.287,.006,.006,.003,0xb88b44,.57,6,3)
  }
  b.box(s*.077,.988,-2.278,.101,.023,.026,STEEL,.71);
  if(s>0){
    b.print(art.delivery,s*.335,.88,-2.269,-.513,.172,0,.116);
    b.line([[.087,.989,-2.289],[.063,.989,-2.318],[-.063,.989,-2.318],
      [-.084,.989,-2.287]],.009,STEEL,.72,8)
  }else{
    b.box(-.334,.873,-2.274,.481,.088,.016,0x302924,.48);
    b.print(art.stops,-.334,.873,-2.283,-.472,.079,0,.096);
    b.turn('z',-.075,.96,-2.287,[[.023,.022],[-.004,.021],[-.009,.016],[-.01,.001]],BRASS,.66);
    b.box(-.075,.959,-2.297,.003,.014,.002,0x302721)
  }
  b.box(s*.632,1.376,-2.139,.076,.768,.199,paint,lacquer);
}

function furniture({body:b,taxi,van,coupe,art,moving}) {
  const leather=taxi?0x4f3022:van?0x405045:0x664637;
  // The hot afternoon is still a few hours away: rolled-up glass, warm wool.
  for (const z of van||coupe?[-.292]:[-.292,-1.023]){
    b.box(0,.939,z,1.203,.447,.136,leather,.039);
    b.box(0,.647,z+.163,1.188,.152,.474,leather,.036);
    b.rod([-.551,.693,z+.389],[.551,.693,z+.389],.045,leather,.038,9,.045,true);
    b.rod([-.564,.716,z+.418],[.564,.716,z+.418],.0048,0xa5724c,.064,5);
    for(let i=-6;i<=6;i++)b.box(i*.087,.723,z+.218,.0039,.0033,.328,0x261c19);
    b.rod([-.61,1.152,z],[.61,1.152,z],.059,leather,.04,8,.059,true);
    b.rod([-.592,1.177,z+.052],[.592,1.177,z+.052],.005,0xac8458,.12,4);
    for(let i=-6;i<=6;i++) b.box(i*.088,.932,z+.068,.004,.395,.009,0x36261f);
  }
  b.box(0,1.026,.574,1.244,.124,.219,0x3a2b21,.08);
  b.box(0,1.096,.535,.307,.062,.123,0x674129,.153);
  b.box(0,1.099,.469,.216,.043,.018,BRASS,.57);
  b.print(art.tuning,0,1.099,.459,-.208,.038,0,-.127);
  if(!moving)for(let i=-2;i<=2;i++)b.box(i*.035,1.064,.45,.027,.012,.028,0xb09871,.134);
  b.box(.32,1.089,.517,.337,.077,.115,0x5d402c,.143);
  b.box(.32,1.09,.458,.314,.065,.011,STEEL,.813);
  b.print(art.dash,.32,1.09,.451,-.302,.055,0,-.09);
  // Parked cars idle against the stop. A small moving strip replaces
  // this index in the two vehicles that travel.
  if(!moving)b.box(.458,1.106,.449,.0033,.032,.003,0xa91d12);
  b.box(-.303,1.015,.461,.359,.108,.014,0x6b4730,.152);
  b.box(-.302,1.052,.448,.357,.007,.018,STEEL,.721);
  b.rod([-.302,1.015,.461],[-.302,1.015,.438],.014,STEEL,.72,9,.017,true);
  if(taxi){
    farebox(b);
    b.print(art.meter,-.108,1.206,.448,-.201,.041,0,-.237)
  }
  if(moving)receiver(b);
  else for(const x of [-.132,.132]) b.rod([x,1.098,.477],[x,1.098,.451],.018,0xe4cd9f,.148,7,.016,true);
  b.rod([.32,.964,.48],[.32,1.115,.262],.018,IRON);
  const ring=(t,k=1,lift=0)=>[.32+.149*k*Math.cos(t),1.115+.11*k*Math.sin(t)+.63*lift,.262+.089*k*Math.sin(t)-.776*lift];
  const hoop=(k,z,n)=>Array.from({length:n},(_,i)=>ring(i*2*Math.PI/n,k,z));
  const button=lift=>ring(0,0,lift);
  b.line(hoop(1,0,40),.0121,taxi?0xb28b5b:0xa97745,.202,8,true);
  b.line(hoop(.921,0,36),.0022,BRASS,.61,6,true);
  b.line(hoop(.662,.006,27),.0036,STEEL,.756,7,true);
  for(const t of [.033,Math.PI-.033,Math.PI*1.5]){
    for(const s of SIDES)b.rod(ring(t+s*.034),button(.001),.0039,STEEL,.821,6);
    b.rod(ring(t,.712),button(.002),.0076,0x362315,.36,7);
    const p=ring(t,.941);
    b.rod(p,ring(t,.892),.0117,BRASS,.62,7);
  }
  for(const [d,h,r,c] of [[-.034,.013,.035,0x3a332d],[.013,.017,.033,STEEL],[.017,.022,.028,0x604230],[.022,.023,.015,BRASS]])
    b.rod(button(d),button(h),r,c,.51,16,r,true);
  const floor=van?-1.938:coupe?-.956:-1.485;
  b.box(0,.527,(floor+.528)*.5,1.283,.046,.528-floor,0x28201a);
  b.box(0,.805,.514,1.274,.528,.082,0x392c23);
  b.box(0,.8,floor+.053,1.13,.472,.136,0x36251f);
  for(const s of SIDES){
    const span=.528-floor,cz=(floor+.528)*.5;
    b.box(.637*s,.779,cz,.061,.47,span,leather);
    b.box(.615*s,.978,cz,.024,.066,span,0x3b2820);
    b.box(.614*s,.999,cz,.028,.011,span,0x9c7349,.21);
    const doors=coupe||van?[.031]:[.068,-.708];
    for(const q of doors){
      b.box(.609*s,.814,q,.02,.228,.738,0x422e24);
      b.box(.592*s,.865,q-.073,.043,.036,.364,leather);
      b.rod([s*.598,.935,q+.148],[s*.574,.935,q+.148],.017,BRASS,.592,8,.017,true);
      b.rod([s*.577,.935,q+.148],[s*.577,.892,q+.202],.007,STEEL,.627,6);
      b.rod([s*.578,.892,q+.202],[s*.548,.892,q+.202],.009,0x6a3e20,.117,6,.013,true);
    }
  }
}

function front(car) {
  const {body:b,paint,van,trim,coupe,art}=car;
  const radiator=[
    [.362,.346,2.356],[.417,.452,2.379],[.617,.481,2.364],
    [.762,.413,2.35],[.835,.304,2.313]
  ];
  const point=([y,w,z],a,offset=0)=>[a*w,y,z-.12*Math.abs(a)**1.32+offset];
  const row=(station,offset=0)=>[-1,-.54,0,.54,1].map(a=>point(station,a,offset));
  b.surface(radiator.map(q=>row(q)),0x1c1b19,.018,false);
  for(const q of [radiator[0],radiator.at(-1)]) b.line(row(q,.008),.018,STEEL,.83,6);
  for(const s of SIDES) {
    b.line(radiator.map(q=>point(q,s,.008)),.017,STEEL,.83,6);
    // Deep return panel under the inner shoulder of each fender barrel.
    b.surface(radiator.map((q,i)=>{
      const [x,y,z]=point(q,s,-.009);
      const dip=i===4 ? .063:0;
      return [[x,y,z,.55],[x+.08*s,y-dip*.42,z-.041,.72],
        [x+.151*s,y-dip,z-.122,.88],[x+.173*s,y-dip,z-.258,.8]];
    }),trim,lacquer,false);
  }
  if(coupe||van) {
    for(let i=-8;i<=8;i++) b.line(radiator.map(q=>point(q,i/9,.007)),.008,STEEL,.85,4);
  } else {
    for(let i=1;i<11;i++){
      const y=.363+i*.043;
      const k=radiator.findIndex(q=>q[0]>=y);
      const a=radiator[k-1],d=radiator[k];
      const q=a.map((v,j)=>v+(d[j]-v)*(y-a[0])/(d[0]-a[0]));
      b.line(row(q,.012),.009,STEEL,.88,5);
    }
  }
  b.line(radiator.map(q=>point(q,0,.019)),.021,STEEL,.83,7);
  b.box(0,.698,2.393,.139,.077,.027,STEEL,.82);
  b.print(art.crest,0,.698,2.409,.124,.061);
  const spine=[.855,1.135,1.486,1.816,2.014,2.194,2.265];
  b.line(spine.map(z=>[0,car.at(z)[2]+.02,z]),.012,STEEL,.8,6);
  b.rod([0,.951,2.045],[0,1.019,2.111],.027,STEEL,.87,7,.014);
  for(const s of SIDES){
    b.face([[0,.984,2.069],[.073*s,1.032,1.922],[.042*s,1.051,2.047],[0,1.029,2.14]],STEEL,.9);
    lamp(b,art,trim,s);
    for(let i=0;i<5;i++){
      const slot=[];
      for(const d of [0,.098]){
        const t=.913+i*.062+d*.33;
        const [,w,h]=car.at(t);
        slot.push([s*w*(d ? .948:1),h-.146+d,t]);
      }
      b.rod(slot[0],slot[1],.008,0x312a23,.04,4);
    }
  }
}

function stern({body:b,van,at,paint,art}) {
  for(const s of SIDES){
    const x=.695*s,y=.536,z=-2.306;
    stopLamp(b,art,x,y,z);
    if(!van){
      const lid=[-1.68,-1.93,-2.138,-2.284,-2.34].map(z=>{
        const [,w,h]=at(z);
        return [s*w*.568,h+.003,z];
      });
      b.line(lid,.007,0x312721,.03,4);
      b.rod([s*.014,.778,-2.313],[s*.254,.777,-2.293],.013,STEEL,.83,6,.005);
    }
  }
  if(!van){
    b.egg(0,.779,-2.309,.079,.045,.034,STEEL,.82,10,4);
    b.egg(0,.779,-2.337,.044,.027,.013,paint,.15,9,4);
  }
  b.rod([.459,.167,-1.948],[.459,.148,-2.402],.037,0x717066,.54,8);
}

function bumper({body:b,art,plate},s) {
  const rails=[[-.949,2.12],[-.929,2.264],[-.842,2.381],[-.654,2.434],
    [-.355,2.449],[0,2.457],[.355,2.449],[.654,2.434],[.842,2.381],[.929,2.264],[.949,2.12]];
  struck(b,rails.map(([x,z])=>[[.273,-.033],[.266,.006],[.291,.034],
    [.361,.034],[.391,.013],[.397,-.029]].map(([y,d])=>[x,y,s*(z+d)])),STEEL,.87,true,[
      [0,1,2,3,5],[0,1,3,5,7,9,10]
    ],3,2);
  for(const q of SIDES){
    b.box(.383*q,.313,s*2.311,.058,.073,.299,IRON);
    b.rod([.417*q,.221,s*2.444],[.417*q,.484,s*2.444],
      .051,STEEL,.87,8,.038,true);
    b.box(.417*q,.338,s*2.488,.029,.18,.026,0x292923,.04);
  }
  b.box(0,.354,s*2.496,.331,.156,.021,STEEL,.72);
  b.print(art[plate],0,.354,s*2.508,.313*s,.135);
}

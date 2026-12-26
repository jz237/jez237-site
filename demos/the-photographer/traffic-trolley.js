import * as THREE from 'three';
import {hanger} from './tram-shapes.js';
import { Batch, SIDES, STEEL, IRON, BRASS } from './traffic-coachwork.js';

const red=0xb12a21, ox=0x751e19, buff=0xf4dfb5, gold=0xdfae61;
const gasket=0x29251d, glass=0x426371, carmine=0x961e15;
const lacquer=.121, rad=.324;
const station=4.32, door=4.88, bay=.96;
const corners=[[0,0],[.36,.006],[.663,.034],[.835,.078],[.956,.128],
  [1.058,.201],[1.133,.293],[1.182,.416],[1.205,.55],[1.21,.697]];

function quarter(s,d,y,w,z,ao=1) {
  return corners.map(([x,t])=>[s*x*w/1.21,y,d*(z-t),ao]);
}
function arch(d,...profile) {
  return [...quarter(-1,d,...profile).slice(1).reverse(),...quarter(1,d,...profile)];
}
function perimeter(...profile) {
  return [...arch(1,...profile),...arch(-1,...profile).reverse()];
}

export function buildTrolley(shop) {
  const c=shop.start('No. 17 • Market',2.76,12.72,true,rad);
  c.sitters=[];
  const b=c.body;
  b.box(0,.707,0,2.188,.208,10.88,0x2b211a);
  b.box(0,.822,0,2.32,.034,10.81,0x765236);
  b.box(0,.482,0,1.736,.309,4.155,0x39302a);
  for(const d of SIDES) {
    trucks(c,d);
    nose(c,d);
    windscreen(c,d);
    destination(c,d);
    controls(c,d);
    flank(c,d);
  }
  interior(c);
  roof(c);
  c.shadows.push([0,0,3.145,13.92,.49],[0,0,2.57,12.94,.52]);
  const group=c.finish();
  group.userData.sitters=c.sitters;
  group.userData.poles=SIDES.map(d=>pickup(c,d));
  group.userData.direction=-1;
  group.userData.dwell=0;
  setPickups(group);
  return group;
}

function nose({body:b,art},d) {
  const shell=[[.266,1.037,5.983,.34],[.313,1.125,6.05,.51],
    [.417,1.177,6.092,.73],[.751,1.211,6.133,.89],
    [1.246,1.212,6.137],[1.532,1.206,6.129]];
  b.surface(shell.map(row=>arch(d,...row)),red,lacquer,false);
  b.face(arch(d,.831,1.15,6.082),0x624733);
  b.surface([arch(d,.26,1.055,5.992,.55),arch(d,.32,1.143,6.064)],ox,.061,false);
  // Ivory wings dipped below the lamp, echoed by a thin gold filet.
  const wings=arch(d,0,1.218,6.15).map(([x,,z])=>
    [x,1.389-.563*Math.max(0,1-Math.abs(x)/1.218)**.97,z]);
  b.surface([wings,arch(d,1.535,1.212,6.143)],buff,lacquer,false);
  b.line(wings.map(([x,y,z])=>[x,y-.041,z]),.011,gold,.34,6);
  b.line(wings.map(([x,y,z])=>[x,y-.063,z]),.0045,buff,.26,4);
  b.surface([[.433,1.193,6.122],[.451,1.211,6.194],[.485,1.216,6.222],
    [.574,1.212,6.217],[.607,1.197,6.197],[.625,1.182,6.116]]
    .map(a=>arch(d,...a)),0x453d36,.38,false);
  b.line(arch(d,.523,1.222,6.226),.021,STEEL,.8,6);
  b.line(arch(d,.478,1.221,6.225),.006,BRASS,.63,5);
  for(let i=-8;i<=8;i++){
    const x=i*.083;
    b.rod([x,.172,6.269*d],[x,.449,(6.097-x*x*.105)*d],.014,IRON,.15,5);
  }
  b.rod([-.706,.171,d*6.269],[.706,.171,d*6.269],.029,0x595249,.45,8,.029,true);
  b.box(0,.347,d*6.163,.205,.107,.265,IRON,.14);
  b.turn('z',0,.365,d*6.294,[[0,.066],[.019*d,.053],[.021*d,.004]],0x645846,.54,12);
  const light=(x,y,z,r)=>{
    const ring=(path,color,g,n)=>b.turn('z',x,y,d*z,path.map(([a,t])=>[a*d*r,t*r]),color,g,n);
    ring([[-.42,.98],[.04,1.12],[.41,1.03],[.618,.9]],ox,lacquer,22);
    ring([[.37,1.067],[.575,1.08],[.754,.984],[.82,.829],[.733,.781]],STEEL,.92,24);
    b.print(art.lamp,x,y,d*(z+.803*r),d*r*1.707,r*1.707,0,d>0?-2:-3);
  };
  light(0,1.012,6.148,.196);
  for (const s of SIDES) {
    const x=.633*s;
    const seal=s*d<0;
    const w=seal ? .249:.405;
    b.print(seal?art.seal:art.no,x,.899,d*6.122,w*d,
      seal ? .254:.154,-s*w*.113,.074);
    const side=.934*s;
    b.turn('z',side,1.267,d*6.041,[[-.085*d,.072],[.02*d,.083],
      [.044*d,.076],[.055*d,.061]],STEEL,.79,14);
    b.egg(side,1.267,d*6.097,.061,.061,.036,0xe89e4b,-.32,12,6);
    for(let j=0;j<4;j++){
      const y=.668+j*.046;
      b.rod([s*.111,y,d*6.148],[s*(.373-.033*j),y,d*6.142],.009,STEEL,.75,6);
    }
    b.rod([s*.95,.696,d*6.049],[s*1.077,.712,d*5.957],.017,STEEL,.84);
  }
}

function windscreen({body:b,glass:g},d) {
  const lower=[1.581,1.206,6.139], upper=[2.539,1.185,6.07];
  b.surface([arch(d,1.498,1.218,6.151),arch(d,...lower)],buff,lacquer,false);
  b.line(arch(d,1.514,1.22,6.153),.021,STEEL,.83,6);
  g.surface([arch(d,...lower),arch(d,...upper)],glass,.431,false);
  b.surface([arch(d,...upper),arch(d,2.614,1.202,6.069)],buff,lacquer,false);
  for(const a of [lower,upper]) {
    b.line(arch(d,...a),.029,gasket,.035,6);
    b.line(arch(d,a[0],a[1]+.014,a[2]+.019),.014,STEEL,.79,5);
  }
  b.rod([0,lower[0],d*lower[2]],[0,upper[0],d*upper[2]],.037,buff,lacquer,8);
  b.rod([0,lower[0],d*6.176],[0,upper[0],d*6.108],.009,STEEL,.81,5);
  for(const s of SIDES){
    const lo=quarter(s,d,...lower),hi=quarter(s,d,...upper);
    for(const i of [3,7,9]){
      b.rod(lo[i],hi[i],i===3 ? .057:.044,buff,lacquer,8);
      const edge=([x,y,z])=>[x+.028*s,y,z+.032*d];
      b.rod(edge(lo[i]),edge(hi[i]),.013,STEEL,.79,6);
    }
    b.surface([lo.slice(7),hi.slice(7)].map(row=>row.map(([x,y,z])=>
      [x+s*.017,y,z])),buff,lacquer,false);
    // Wipers parked. Twin arms clear the driver's eyeline.
    b.egg(s*.304,2.519,d*6.104,.045,.032,.025,IRON,.32,10,4);
    b.rod([s*.304,2.519,d*6.121],[s*.11,2.004,d*6.177],.012,IRON,.34,6);
    b.rod([s*.3,2.479,d*6.131],[s*.139,2.05,d*6.179],.004,STEEL,.78,5);
    b.rod([s*.11,2.004,d*6.177],[s*.103,2.004,d*6.136],.015,STEEL,.78,6);
    b.rod([s*.091,2.339,d*6.1],[s*.118,1.682,d*6.154],.012,gasket,.045,5);
    b.rod([s*.094,2.246,d*6.124],[s*.114,1.771,d*6.161],.006,STEEL,.51,6);
    if(s===d){
      b.line([[s*1.143,2.343,d*5.751],[s*1.309,2.324,d*5.959],
        [s*1.31,2.267,d*5.987]],.015,0x72523b,.38,6);
      b.egg(s*1.31,2.168,d*5.992,.061,.122,.03,STEEL,.82,12,6);
      b.turn('z',s*1.31,2.168,d*5.992,[[0,.058],[-.024*d,.05],
        [-.032*d,.001]],0x9aaca7,.93,12,1.97);
    }
  }
}

function destination({body:b,art},d) {
  const canopy=(x,sag)=>[[x,2.515,d*(5.862-sag)],
    [x,2.535,d*(6.208-sag)],[x,2.558,d*(6.246-sag)],
    [x,2.898,d*(6.226-sag)],[x,2.961,d*(6.18-sag)],
    [x,3.008,d*(6.043-sag)],[x,3.043,d*(5.776-sag)]];
  const rows=[[-1.035,.386],[-.962,.139],[-.899,.036],[-.849,0],
    [.849,0],[.899,.036],[.962,.139],[1.035,.386]].map(q=>canopy(...q));
  b.surface(rows,buff,lacquer,false);
  b.face(rows[0],buff,lacquer);
  b.face(rows.at(-1),buff,lacquer);
  b.box(0,2.735,d*6.226,1.736,.337,.051,0x756e5f,.65);
  b.box(0,2.735,d*6.252,1.699,.309,.018,IRON,.08);
  b.print(art.route,0,2.737,d*6.263,1.669*d,.281,0,-.322);
  for(const n of [1,4]) b.line(rows.map(p=>p[n]),.013,STEEL,.86,6);
  b.line(rows.map(p=>p[3]),.027,red,lacquer,6);
}

function flank(c,s) {
  const {body:b,art}=c;
  const half=[[0,.361],[1.943,.361],[2.044,.397],[2.114,.546],[2.168,.684],
    [2.251,.748],[2.366,.769],[4.014,.769],[4.156,.744],[4.258,.676],[4.32,.513]];
  const path=[...half.slice(1).reverse().map(([z,y])=>[-z,y]),...half];
  const rows=path.map(([z,l])=>[[1.14*s,l+.009,z,.37],
    [1.191*s,l+.006,z,.65],[1.213*s,l+.043,z,.73],
    [1.217*s,.864,z,.88],[1.218*s,1.33,z],[1.217*s,1.419,z]]);
  b.surface(rows,red,lacquer,false);
  b.line(rows.map(row=>row[1]),.019,ox,.174,5);
  b.box(1.219*s,1.465,0,.018,.149,station*2,buff,lacquer);
  b.box(1.222*s,1.354,0,.015,.018,station*2,gold,.48);
  b.box(1.219*s,1.514,0,.043,.038,station*2,STEEL,.81);
  b.box(1.206*s,.598,0,.029,.051,3.98,ox,.14);
  b.box(1.224*s,.623,0,.021,.032,3.928,STEEL,.69);
  b.print(art.side,1.221*s,1.126,0,0,.293,-s*4.12,.06);
  for(const d of SIDES) {
    b.print(art.seal,1.222*s,1.109,2.498*d,0,.33,-s*.33,.09);
    b.print(art.no,1.222*s,1.102,3.612*d,0,.207,-s*.54,.071);
    for(let k=0;k<8;k++){
      b.box(s*1.218,.827,(.741+.119*k)*d,.026,.167,.046,0x64201b,.21);
      b.box(s*1.233,.851,(.735+.119*k)*d,.015,.132,.015,red,lacquer);
    }
    stepwell(c,s,d);
  }
  for(let i=-4;i<=4;i++) {
    const z=i*bay;
    // Not every motorman left the saloon windows in the same position.
    const opening=i===-2*s ? .185 : i===s || i===4*s ? .087 : 0;
    sash(c,s,z,1.54,2.333,bay,.082,opening);
    sash(c,s,z,2.333,2.59,bay,.047);
    b.box(s*1.169,1.931,z,.012,.024,bay,0x7d6352,.37);
    b.box(s*1.209,1.924,z,.028,.018,bay,STEEL,.69);
    b.box(s*1.203,1.901,z,.026,.034,.061,BRASS,.52);
    if(i<4) {
      const join=z+bay*.5;
      b.box(s*1.206,2.056,join,.049,1.066,.027,buff,lacquer);
      b.box(s*1.219,.923,join,.004,.185,.006,carmine);
      for(const y of [.873,1.303]) b.rod([1.218*s,y,join],
        [1.228*s,y,join],.009,0x97271a,.34,5,.008,true);
    }
  }
}

// A pressed surround, metal sash bead and dark rubber reveal around each pane.
function sash({body:b,glass:g},s,z,lo,hi,w,r,opening=0) {
  const loop=(x,pad,radius)=>{
    const a=w*.5-pad,b=(hi-lo)*.5-pad;
    const row=[];
    for(let i=0;i<4;i++){
      const u=i===0||i===3?1:-1,v=i<2?1:-1;
      for(let j=0;j<=3;j++){
        const t=(i+j/3)*Math.PI/2;
        row.push([x*s,(hi+lo)*.5+v*(b-radius)+Math.sin(t)*radius,
          z+u*(a-radius)+Math.cos(t)*radius]);
      }
    }
    return row;
  };
  const p=loop(1.209,.033,r),q=loop(1.196,.046,r*.88),k=loop(1.177,.065,r*.76);
  const corners=[[0,3,4,7,8,11,12,15],[0,1]];
  b.surface([loop(1.209,0,.0002),p],buff,lacquer,true,0,corners);
  b.surface([p,q],STEEL,.77,true,0,corners);
  b.surface([q,k],gasket,.035,true,0,corners);
  if(opening){
    const top=hi-.065-opening;
    // Keep just the two ends of the flat edge once the corner clears the slot.
    const pane=[k[0],...k.slice(7)];
    g.face(pane.map(([x,y,z])=>[x,Math.min(y,top),z]),glass,.39);
    b.box(1.181*s,top,z,.037,.024,w-.12,STEEL,.82);
    b.box(1.186*s,top-.023,z,.027,.018,w-.127,gasket,.08);
  } else g.face(k,glass,.39);
}

function stepwell({body:b,glass:g,art},s,d) {
  const z=d*door;
  // Door material is darker in the recess, polished only at the kick plates.
  for(let k=0;k<3;k++){
    const x=1.217-k*.088,y=.247+k*.186;
    b.box(s*(x-.114),y,z,.256,.06,1.067,IRON,.08);
    b.box(s*x,y+.012,z,.033,.037,1.054,k===0?STEEL:BRASS,.74);
    b.box(s*(x-.097),y+.105,z,.047,.161,1.048,0x352a23);
  }
  for(const q of SIDES){
    const jamb=z+q*.545;
    b.box(s*1.179,1.497,jamb,.081,2.197,.047,gasket);
    b.box(s*1.219,1.539,jamb,.039,2.147,.035,buff,lacquer);
    b.line([[1.216*s,.856,jamb],[1.263*s,.898,jamb],
      [1.263*s,1.728,jamb],[1.216*s,1.771,jamb]],.016,BRASS,.69,6);
  }
  for(let k=0;k<4;k++){
    const m=z+(k-1.5)*.256;
    const x=k%2===0?1.153:1.154;
    b.box(x*s,.949,m,.046,.658,.246,0x8e2d20,.076);
    b.box(1.182*s,1.023,m,.021,.416,.181,ox,.097);
    b.box(1.182*s,.716,m,.017,.166,.249,0x776452,.53);
    b.box(1.158*s,2.411,m,.052,.271,.252,0xd3ba91,.09);
    for(const q of SIDES){
      b.box(1.159*s,1.769,m+q*.111,.057,1.159,.035,0xcead78,.17);
      b.box(1.164*s,1.784,m+q*.09,.02,1.013,.015,gasket);
    }
    g.face([[1.159*s,1.27,m-.085],[1.159*s,1.27,m+.085],
      [1.159*s,2.291,m+.085],[1.159*s,2.291,m-.085]],glass,.38);
  }
  b.box(s*1.166,1.568,z,.061,1.942,.021,gasket);
  b.box(s*1.176,2.557,z,.108,.071,1.097,0xaa3421,lacquer);
  b.print(s*d<0?art.pay:art.exit,s*1.201,2.411,z,0,.137,-s*.506,-.14);
}

function trucks({body:b,axle,shadows},d) {
  const center=d*3.225;
  b.box(0,.506,center,1.51,.265,1.955,0x24201e);
  for(const q of SIDES){
    const z=center+q*.683;
    const wheelset=new Batch();
    wheelset.rod([-.806,0,0],[.806,0,0],.074,IRON,.14,10);
    for(const s of SIDES){
      railWheel(wheelset,s);
      shadows.push([s*.77,z,.44,.619,.86]);
      const x=s*.948;
      b.box(x,.329,z,.205,.228,.237,0x37312b,.085);
      b.turn('x',x,.329,z,[[.084*s,.115],[.123*s,.096],[.128*s,.008]],0x564938,.19,10);
      b.box(x,.547,z,.112,.127,.396,0x44382c,.071);
      b.rod([s*1.01,.345,z],[s*1.01,.569,z+q*.24],.036,0x625544,.11,6);
      b.box(s*.954,.189,z-q*.313,.089,.177,.064,IRON,.26);
    }
    axle(wheelset,z);
  }
  for(const s of SIDES){
    const x=s*.969;
    b.box(x,.561,center,.164,.152,1.717,0x302923,.104);
    b.box(x,.258,center,.187,.073,1.094,0x2b2724,.074);
    for(const q of SIDES){
      for(let j=0;j<5;j++) b.turn('y',x,.31+j*.039,center+q*.233,
        [[-.017,.083],[0,.096],[.018,.086]],0x574a38,.21,8);
      b.rod([x,.241,center],[x,.498,center+q*.416],.039,0x5d4d3d,.159,6);
    }
  }
}

function railWheel(b,s) {
  const turn=(profile,color,g,n)=>b.turn('x',.76*s,0,0,profile.map(([x,r])=>[x*s,r]),color,g,n);
  turn([[-.074,.264],[-.066,rad],[-.044,rad],[.063,rad],
    [.074,.298],[.073,.251]],0x726b5d,.443,22);
  turn([[.072,.294],[.078,.276],[.069,.253],[.029,.233],[-.045,.243]],0x3c352f,.134,22);
  turn([[0,.099],[.069,.117],[.107,.071],[.109,.008]],0x50473b,.153,12);
  for(let j=0;j<9;j++){
    const t=j*Math.PI*2/9,y=Math.sin(t),z=Math.cos(t);
    b.rod([s*.804,y*.09,z*.09],[s*.798,y*.249,z*.249],.036,0x4a4135,.127,5,.024);
  }
}

function interior(c) {
  const {body:b}=c;
  b.box(0,2.829,0,2.101,.046,10.709,0xb7a383);
  b.box(0,.844,0,.785,.026,10.179,0x594734);
  const seating=[[4,null,7,null,1,null,null,8],[null,3,null,null,2,null,6,null]];
  for(const s of SIDES){
    const x=s*.776;
    for(let i=0;i<8;i++) {
      const d=Math.sign(i-3.5),z=(i-3.5)*.947+.199*d;
      const seat=0x563c29, leather=0x355046;
      b.box(x,.961,z,.122,.248,.133,0x48372c);
      b.box(x,1.079,z,.695,.106,.417,leather,.041);
      b.box(x,1.376,z-d*.194,.702,.516,.071,seat,.083);
      b.box(x,1.396,z-d*.137,.676,.418,.063,leather,.056);
      b.rod([x-.365,1.647,z-d*.191],[x+.365,1.647,z-d*.191],
        .042,0x7d5839,.127,8,.042,true);
      b.line([[s*.459,1.61,z-d*.191],[s*.459,1.725,z-d*.191],
        [s*.635,1.725,z-d*.191],[s*.635,1.61,z-d*.191]],.017,BRASS,.62);
      const index=seating[s<0?0:1][i];
      if(index!==null){
        const cx=x+.044*s;
        c.sitters.push([cx,1.146,z,d,index]);
        if(index===7)violin(b,cx+.305,z-.142);
      }
      const t=hanger(s,i);
      if(i===0||i===3||i===7) b.rod([s*.392,.875,t],[s*.392,2.82,t],.021,BRASS,.643);
      b.rod([s*.438,2.668,t],[s*.438,2.432,t],.015,0x5d412d,.043,4);
      b.line([[s*.438,2.426,t],[s*.438,2.266,t-.079],
        [s*.438,2.266,t+.079]],.016,0xb7a887,.184,6,true);
    }
    b.rod([s*.439,2.676,-4.419],[s*.439,2.676,4.419],.026,BRASS,.696,7);
    b.rod([s*1.11,1.489,-4.322],[s*1.11,1.489,4.322],.037,0x784628,.172,8);
    for(let j=-2;j<=2;j++){
      const z=1.75*j;
      b.box(s*.769,2.776,z,.121,.06,.413,0x6f5234,.213);
    }
  }
}

// On her left, against the seat, a well-used black fiddle case.
function violin(b,x,z){
  const black=0x261f1c;
  const rows=[[0,.02],[.013,.112],[.05,.128],[.196,.126],[.243,.104],
    [.375,.095],[.466,.073],[.753,.067],[.782,.058],[.795,.042],[.799,.001]];
  b.turn('y',x,1.142,z,rows.map(([y,r])=>[y,.94*r]),black,.036,12,.623);
}

function controls({body:b,glass:g,sitters},d) {
  const x=.421*d,z=5.143*d;
  b.rod([x,.833,z],[x,1.178,z],.057,IRON,.12,7);
  b.box(x,1.181,z,.444,.102,.392,0x5f452f);
  b.box(x,1.521,z-d*.188,.432,.671,.063,0x563625);
  sitters.push([x,1.238,z,d,d>0?0:5]);
  b.box(x,1.216,5.683*d,.552,.727,.405,0x384338,.081);
  b.box(x,1.58,5.683*d,.581,.057,.431,0x77553a,.164);
  for(const q of SIDES){
    const u=x+.137*q;
    b.turn('y',u,1.612,5.644*d,[[0,.097],[.063,.093],[.069,.012]],BRASS,.184,18);
    // The moving handle is mounted with the hand in the close interior.
  }
  b.box(-.311*d,1.242,4.354*d,.247,.754,.211,0x4b4634,.239);
  b.box(-.311*d,1.629,4.354*d,.293,.076,.237,BRASS,.548);
  b.turn('y',-.311*d,1.665,4.354*d,[[0,.096],[.103,.097],[.133,.023]],0x775332,.153,15);
  for(const s of SIDES){
    const x=s*.757;
    b.box(x,1.218,d*4.194,.701,.747,.062,0x6d4933,.097);
    g.face([[x-.32,1.572,d*4.194],[x+.32,1.572,d*4.194],
      [x+.32,2.246,d*4.194],[x-.32,2.246,d*4.194]],0x6b8583,.24);
    b.line([[s*.407,.855,d*4.194],[s*.407,2.251,d*4.194],
      [s*1.115,2.251,d*4.194]],.022,BRASS,.624,7);
  }
}

function roof({body:b}) {
  const ringRows=[[2.554,1.184,6.062,.78],[2.616,1.229,6.089,.92],
    [2.673,1.236,6.087],[2.754,1.213,6.05],[2.881,1.164,6.011],
    [2.993,1.05,5.93],[3.087,.871,5.82],[3.155,.627,5.69],[3.193,.316,5.539]];
  const top=ringRows.map(p=>perimeter(...p));
  b.surface(top.slice(0,4),buff,.122);
  b.surface(top.slice(3),0xb6af96,.092);
  b.face(top.at(-1),0xb6af96,.093);
  b.line(perimeter(2.652,1.237,6.089),.021,red,.165,6,true);
  b.line(perimeter(2.739,1.219,6.058),.013,STEEL,.648,5,true);
  for(let j=-4;j<=4;j++) for(const s of SIDES){
    const seam=ringRows.slice(3).map(([y,x])=>[s*x,y+.002,j*1.097]);
    b.line(seam,.007,0xaca28c,.157,4);
  }
  b.box(0,3.171,0,.728,.083,7.985,0x625948,.073);
  b.box(0,3.224,0,.627,.104,7.827,0x878170,.097);
  b.box(0,3.284,0,.677,.041,7.84,0xada58d,.127);
  for(const d of SIDES) {
    for(const s of SIDES) {
      b.box(s*.317,3.237,d*2.019,.018,.05,3.393,0x4a463e);
      for(let j=0;j<17;j++){
        b.box(s*.328,3.239,d*(.425+.196*j),.037,.073,.037,0x998c74,.136);
      }
    }
    const x=.624*d,z=d*5.257,y=3.168;
    b.box(x,y-.029,z,.363,.098,.313,0x6b6052,.139);
    b.turn('y',x,y,z,[[.011,.133],[.029,.168],[.048,.153],[.069,.121],
      [.105,.099],[.177,.091],[.226,.068],[.238,.012]],BRASS,.781,20);
    b.rod([x,y+.228,z],[x,y+.293,z],.021,IRON,.244,7,.012,true);
    b.rod([x-.186*d,y,z],[x-.167*d,y+.155,z],.013,STEEL,.638);
    b.egg(x-.149*d,y+.136,z,.031,.03,.031,0x65594b,.32,8,4);
    for(const s of SIDES){
      b.turn('z',.986*s,2.702,5.965*d,
        [[-.107*d,.061],[.011*d,.073],[.028*d,.053]],STEEL,.744,10);
      b.egg(.986*s,2.702,5.997*d,.051,.051,.028,0xb5281c,d>0?-4:-5,9,4);
    }
    b.box(0,3.176,d*5.608,.168,.098,.23,0x6c624e,.23);
    b.turn('x',0,3.249,d*5.606,[[-.076,.021],[-.067,.078],
      [-.043,.069],[.043,.069],[.067,.077],[.076,.021]],0x554838,.231,14);
    b.box(0,3.364,-d*.927,.423,.116,.514,0x5c5447,.164);
    b.turn('x',0,3.416,-d*.927,[[-.19,.069],[-.173,.096],[.173,.096],
      [.19,.069]],0x7e6d58,.247,12);
  }
}

const poleHeight=3.416, poleLength=5.076, sheave=.063;
const up=Math.asin((5.45-poleHeight-sheave)/poleLength);
const vertical=new THREE.Vector3(0,1,0), vector=new THREE.Vector3();

function pickup(c,d) {
  const b=new Batch(), cable=new Batch();
  const p=u=>[d*.094*(1-u),0,d*poleLength*u];
  b.rod(p(0),p(1),.034,0x413e34,.272,9,.016);
  b.rod(p(.003),p(.265),.046,0x675643,.286,9,.034);
  for(const f of [.077,.208,.224,.242,.369,.911]) {
    b.rod(p(f),p(f+.011),.052,f===.077||f===.369?BRASS:IRON,.436,9,.049,true);
  }
  for(const s of SIDES) {
    b.rod(p(.952),[s*.041,0,d*poleLength],.014,0x76654b,.463,6);
    b.rod([d*.099+s*.043,0,.157*d],p(.331),.012,STEEL,.52,6);
  }
  b.turn('x',0,0,d*poleLength,[[-.039,.04],[-.028,sheave],
    [.028,sheave],[.039,.04]],BRASS,.672,16);
  for(let i=0;i<6;i++){
    const t=i*Math.PI/3;
    b.rod(p(1),[0,sheave*Math.cos(t),d*poleLength+sheave*Math.sin(t)],
      .006,STEEL,.52,4);
  }
  cable.rod([0,0,0],[0,1,0],.007,0x433c2e,.073,5);
  return {
    d,
    beam:c.mount(b,'Trolley pole',0,poleHeight,-d*.927),
    line:c.mount(cable,'Retriever rope',0,3.249,d*5.606),
  };
}

// Switch at the terminus: raise the new collector before lowering the old
// one. No part of the car teleports or reverses orientation on departure.
export function setPickups(group,restored=0) {
  const {poles,direction,dwell}=group.userData;
  const sinceStop=(direction===1?7:5)-dwell;
  const switchover=2*THREE.MathUtils.smoothstep(sinceStop,2.05,3.41)-1;
  group.userData.signal.value=direction*switchover*THREE.MathUtils.smoothstep(restored,.68,.86);
  for(const pole of poles) {
    const {d,beam,line}=pole;
    const phase=d===-direction? THREE.MathUtils.smoothstep(sinceStop,.49,1.998):
      1-THREE.MathUtils.smoothstep(sinceStop,2.155,3.85);
    if(pole.phase===phase) continue;
    pole.phase=phase;
    beam.rotation.x=-d*up*phase;
    vector.set(0,0,d*poleLength).applyQuaternion(beam.quaternion)
      .add(beam.position).sub(line.position);
    line.scale.y=vector.length();
    line.quaternion.setFromUnitVectors(vertical,vector.normalize());
  }
}

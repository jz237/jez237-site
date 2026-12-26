import * as THREE from 'three';
import {aperture} from './focal.js';

const pi = Math.PI, tau = 2*pi;
const red = 0xb53a26, iron = 0x3b423d, soot = 0x231f1c;
const brass = 0xad8145, tin = 0x858780, cream = 0xf3dba9;
export function sidewalk(g, place, cast, shade) {
  function plug(x,z) {
    place(x,z,.21,x>0 ? -1.17 : 1.31,() => hydrant(g,z<-59 || z===-11.55));
  }
  function basket(x,z) {
    place(x,z,.291,x>0 ? -.9 : .65,() => waste(g,z));
  }
  // Keep every foot and contact clear of the open emulsion faults, not
  // just their healed centerlines. The upturned pulp extends a further .36 m.
  plug(-6.96,10.41);
  basket(7.05,16.4);
  basket(-7.1,.82);
  cast('Curb • behind the exposure');

  plug(-6.94,-11.55);
  place(-7.17,-19.27,.387,.78,() => news(g,0));
  basket(7.06,-17.72);
  place(-7.03,-22.36,.247,.83,() => fireBox(g));
  cast('Curb • morning edition');

  plug(6.99,-32.48);
  basket(-7.07,-31.17);
  produce(g,place,shade,10.51,-39.71,0);
  cast('Curb • the fruit seller');

  plug(-6.93,-47.38);
  place(7.17,-52.33,.387,-.56,() => news(g,1));
  basket(-7,-62.96);
  for(let k=0;k<2;k++){
    const x=-10.49-.069*k,z=-57.13+.62*k;
    place(x,z,.309,0);
    shade(x,z,.284,.249)
  }
  cast('Curb • demolition notice');

  plug(6.96,-70.41);
  place(-7.14,-75.36,.156,.38,() => stop(g));
  basket(7.04,-83.39);
  plug(-7.05,-83.059);
  cast('Curb • City Hall stop');
}

function hydrant(g, ochre) {
  const cap = ochre ? 0xc38d3a : 0xb83a25;
  g.turn(red,[
    [0,.165,.33],[.041,.165,.81],[.052,.155,1.07],
    [.065,.125,.73],[.133,.124,.89],[.154,.155,1.09],
    [.18,.156,.9],[.19,.148,.61],[.201,.158,1.14],
    [.227,.154],[.236,.125,.74],[.284,.119],
    [.493,.119,.98],[.514,.135,.85],[.537,.142,1.17],
    [.554,.141,.62],[.573,.16,1.05],[.597,.158,.92]
  ],18,'worn');
  g.turn(cap,[
    [.592,.156,.61],[.608,.157,1.11],[.623,.144],
    [.66,.138],[.696,.116,1.09],[.732,.069],[.736,.049,.79],
    [.749,.049],[.755,.039,1.13]
  ],18,'worn');
  g.turn(0x705440,[[.747,.029],[.793,.029],[.799,.024,1.28]],5);
  for(let i=0;i<8;i++) {
    const t=(i+.5)*tau/8;
    g.at(.138*Math.sin(t),0,.138*Math.cos(t),t,() => {
      for(const h of [.229,.622]) {
        g.turn(i%3 ? 0x794537 : iron,[[h-.009,.014],[h+.015,.013]],6);
      }
    });
  }
  for (const side of [0,-1,1]) {
    const r = side ? .064 : .081;
    g.at(0,side ? .419 : .364,0,side*1.52,() => {
      g.turn(red,[
        [.073,r*1.19,.56],[.131,r*1.17],[.147,r],
        [.167,r,.68],[.17,r*1.13,1.21],[.19,r*1.1],
        [.193,r,.57,soot],[.202,r*1.06,.75,cap],[.218,r,1.17,cap],
        [.228,r*.53,1.18,cap]
      ],12,'worn');
      g.turn(0x86503a,[[.223,.025],[.255,.023]],5);
    },pi/2);
  }
  for(const s of [-1,1]) {
    let last;
    for(let i=0;i<=8;i++) {
      const u = i/8;
      const p = [s*(.044+.143*u),.332+.103*u-.655*u*(1-u),.205-.15*u*u];
      if (i) g.rod(0x4a3930,last,p,.005,4);
      if (i%2) g.orb(brass,...p,.008,.01,.008,5,3);
      last=p;
    }
  }
}

function waste(g,z) {
  const color = z<-38 ? 0x6f817a : 0x75817d;
  g.turn(color,[
    [0,.217,.32],[.041,.222,.8],[.058,.213,.96],
    [.101,.23,.61],[.675,.279],[.728,.284,.76]
  ],32,'tin',0,false);
  for (const [y,r] of [[.063,.228],[.322,.26],[.694,.287]]) {
    g.turn(iron,[[y-.019,r-.012,.54],[y-.013,r],[y+.014,r,1.14],
      [y+.016,r-.011,.84]],24,'iron',0,false);
  }
  g.turn(tin,[
    [.71,.28,.57],[.73,.299,1.13],[.749,.297,1.2],
    [.757,.275],[.739,.262,.64],[.517,.236,.19,soot]
  ],26,'iron',0,false);
  g.turn(soot,[[.499,.241],[.522,.242,.53]],16);
  g.box(iron,0,.5,.258,.267,.127,.032,'iron');
  g.face('bin',0,.5,.275,.26,.119);
  for(const s of [-1,1]) {
    g.at(.26*s,.573,0,s*pi/2,() => {
      for(const u of [-1,1]) g.rod(iron,[.069*u,0,-.022],[.069*u,.015,.061],.013);
      g.rod(iron,[-.07,.015,.061],[.07,.015,.061],.012);
    });
  }
  // Crumpled wrappers and the folded sports page.
  const lift = .628+.053*Math.sin(z);
  for(let i=0;i<6;i++) {
    const t = z+i*pi/3;
    g.orb(i%3 ? 0xab997f : 0x695642,.129*Math.sin(t),lift-.026+.03*Math.cos(t*3),
      .142*Math.cos(t),.095,.086,.082,5,4);
  }
  g.at(.011,lift+.041,-.016,z,() => {
    g.quad(0xe1ceb1,[-.112,-.112,.056],[.112,-.112,.056],
      [.112,.031,-.032],[-.112,.031,-.032], 'news1');
    g.quad(0xffefcd,[-.112,.031,-.032],[.112,.031,-.032],
      [.082,-.01,-.139],[-.106,.034,-.15], 'edge');
  }, .18, .29);
}

function fireBox(g) {
  g.turn(red,[
    [0,.18,.28],[.052,.181,.94],[.083,.142],[.118,.132,1.14],
    [.157,.109,.72],[.22,.098],[.256,.107,.98],[.277,.094],
    [.817,.069],[.857,.091,.9],[.88,.091,1.1],[.901,.078,.77],
    [.967,.14],[.995,.161,1.18],[1.044,.158]
  ],18,'worn');
  g.box(red,0,1.269,0,.416,.478,.292,'worn');
  for (const h of [1.047,1.485]) {
    g.box(0x93321f,0,h,0,.452,.041,.339,'worn');
  }
  for (const s of [-1,1]) {
    g.at(.123*s,1.565,0,0,() => {
      g.box(0xa53422,0,0,0,.319,.046,.366,'worn');
    },0,-s*.56);
    g.at(0,0,0,s===1?0:pi,() => {
      g.quad(red,[-.216,1.49,.159],[.216,1.49,.159],
        [.015,1.636,.159],[-.015,1.636,.159],'iron');
      g.disk(brass,0,1.544,.16,.041,.041);
      g.disk(soot,0,1.544,.162,.027,.027,5);
    });
    g.at(s*.208,1.308,0,s*pi/2,() => {
      g.box(soot,0,0,0,.227,.144,.024,'iron');
      g.face('fireNo',0,0,.013,.211,.126);
    });
  }
  g.turn(red,[[1.614,.053],[1.663,.049],[1.692,.031,.72]],12,'worn');
  g.orb(0xbe492b,0,1.713,0,.059,.064,.059,12,7);
  g.box(soot,0,1.265,.147,.379,.388,.029,'iron');
  g.box(red,-.008,1.263,.165,.35,.374,.035,'worn');
  g.face('fire',-.017,1.265,.184,.302,.351);
  for(const y of [1.162,1.365]) {
    g.rod(0x672e22,[-.175,y-.036,.178],[-.175,y+.036,.178],.019,8,.019,true);
    g.rod(brass,[.157,y,.164],[.157,y,.239],.014);
  }
  g.rod(brass,[.157,1.149,.235],[.157,1.378,.235],.019,10,.019,true);
}

function stop(g) {
  const navy=0x223e49;
  g.turn(navy,[
    [0,.149,.29],[.031,.151],[.049,.132],[.067,.119,.72],
    [.137,.102],[.188,.07,.84],[.389,.061],[.413,.077,1.08],
    [.445,.076],[.466,.051],[2.817,.043],[2.85,.065],
    [2.879,.062,1.24,brass],[2.90,.038]
  ],18,'iron');
  g.orb(navy,0,2.946,0,.063,.074,.063,12,6);
  for(const h of [1.325,1.686,2.242,2.604]) {
    g.turn(brass,[[h-.018,.064],[h+.015,.064],[h+.022,.057,1.18]],12);
  }
  for(const yaw of [0,pi]) g.at(0,0,0,yaw,() => {
    g.box(navy,0,2.42,.071,.952,.568,.038,'iron');
    g.face('stop',0,2.42,.092,.933,.548);
    g.box(navy,0,1.507,.074,.351,.39,.043,'worn');
    g.face('schedule',0,1.507,.098,.321,.359);
    for(const x of [-.387,.387]) {
      g.rod(tin,[x,2.596,.091],[x,2.596,.102],.016,6,.014,true);
    }
    for(const y of [1.34,1.675]) g.disk(brass,0,y,.099,.006,.006,8);
  });
}

// A sheltered honour rack, not a postwar coin-operated vending machine.
// Read the nearly vertical show copy, lift a folded copy from the shelf.
function news(g, ed) {
  const color=ed ? 0x8d3024 : 0x26434b;
  for(const s of [-1,1]) {
    for(const z of [-.168,.169]) {
      g.box(color,s*.263,.399,z,.047,.798,.046,'worn',.31);
      g.box(iron,s*.263,.025,z,.058,.046,.059,'iron');
    }
    g.box(color,s*.266,1.103,-.122,.041,1.135,.053,'worn');
    g.rod(brass,[s*.266,1.209,-.104],[s*.266,1.563,.155],.012);
    g.box(color,s*.281,.632,0,.025,.192,.39,'worn');
  }
  g.box(0x453629,0,.733,-.165,.529,.42,.024,'wood');
  g.box(color,0,.518,0,.593,.051,.428,'iron');
  g.box(color,0,.782,0,.605,.041,.442,'iron');
  const pages=ed ? .121 : .157;
  g.box(0xe2d6bb,0,.543+pages/2,.008,.453,pages,.364,'edge');
  g.at(0,.544+pages,.008,0,() => {
    g.face('news'+ed,0,0,0,.45,.361);
  },-pi/2);
  g.at(0,1.115,.015,0,() => {
    g.box(color,0,0,0,.529,.65,.058,'wood');
    g.box(0x644836,0,.001,.031,.457,.615,.01,'iron');
    g.face('news'+ed,0,0,.038,.426,.604);
    for (const y of [-.266,.237]) g.rod(tin,[-.246,y,.044],[.246,y,.044],.004,5);
  },-.258);
  g.at(0,1.683,0,0,() => {
    g.box(color,0,0,0,.663,.046,.495,'worn');
  },.117);
  for(const s of [-1,1]) g.at(0,1.578,.205*s,s===1?0:pi,() => {
    g.box(color,0,0,0,.625,.244,.032,'iron');
    g.face('banner'+ed,0,0,.017,.598,.226);
  });
  g.at(0,1.118,-.174,pi,() => {
    g.box(color,0,0,0,.506,.751,.036,'worn');
    g.face('news'+ed,0,0,.02,.415,.603);
  });
  g.box(color,0,.354,.12,.429,.276,.158,'worn');
  g.box(soot,0,.435,.2,.179,.022,.009);
  g.face('cash',0,.337,.201,.346,.125);
  for(const x of [-.19,.19]) {
    g.disk(brass,x,.347,.203,.014,.014,8);
    g.face(null,x,.347,.204,.018,.004,soot);
  }
}

function crate(g,kind,wear) {
  const pine = [0xcfa170,0xc9935d,0xd7ae78,0xb89069][wear%4];
  g.box(0x875733,0,.017,0,.482,.032,.616,'wood',.56);
  for (const s of [-1,1]) {
    for(const v of [-1,1]) g.box(pine,.211*s,.161,.263*v,.037,.263,.041,'wood',.53);
    g.at(0,0,.293*s,s===1 ? 0 : pi,() => {
      g.box(pine,0,.15,0,.47,.30,.031,'wood',.62);
      g.face('label'+kind,0,.151,.017,.383,.214);
      for(const x of [-.215,.215]) for(const y of [.046,.256]) {
        g.disk(0x58402e,x,y,.017,.006,.006,6);
      }
    });
    g.at(.241*s,0,0,s*pi/2,() => {
      for (let i=0;i<3;i++) {
        const h=.047+.104*i;
        g.box(pine,0,h,0,.617,.087,.022,'wood',.72);
        for (const x of [-.267,.266]) g.disk(iron,x,h,.012,.005,.006,5);
      }
      g.face('stamp',.032,.15,.012,.216,.074,pine);
    });
  }
}
function harvest(g,kind,seed,card) {
  // Build up irregular layers. A darker liner between fruit saves the
  // hidden lower rows and puts a little occlusion into the open corners.
  const redSet=[0xcd422c,0xbb2d1c,0xd95331,0xa9341e,0xda652e];
  const goldSet=[0xe88726,0xd96920,0xe69832,0xcd6720,0xef9728];
  g.box(0x68432b,0,.209,0,.437,.055,.541,'worn');
  function fruit(x,y,z,k) {
    const a = seed*41+k*17.1;
    const r = .052+.004*Math.sin(a);
    const h = r*(kind ? .97 : 1.015);
    g.orb((kind?redSet:goldSet)[k%5], x,y,z, r,h,r*.986,9,5);
    if ((k+seed)%3===0) {
      g.rod(0x634126,[x,y+h-.005,z],[x+.007,y+h+.011,z],.0028,4);
      if(k%2) g.at(x,y+h+.004,z,a,() => {
        g.quad(0x516227,[0,0,0],[.025,.004,.01],[.05,.007,-.002],[.028,.011,-.011]);
      });
    }
  }
  for(let i=0;i<20;i++) {
    fruit((i%4-1.5)*.106+.005*Math.cos(i), .284+.011*Math.sin(i+seed),
      (Math.floor(i/4)-2)*.104+.004*Math.cos(17*i),i);
  }
  for(const i of [1,2,3,4,6,7]) {
    fruit((i%3-1)*.105,.353+.005*Math.cos(seed+i),(Math.floor(i/3)-1.5)*.102,20+i);
  }
  if(card) g.at(.024,.491,-.174,.07,() => {
    g.box(0xb58146,0,-.098,-.009,.018,.253,.013,'wood');
    g.box(cream,0,0,0,.321,.125,.009,'wood');
    g.face('price'+kind,0,0,.0055,.315,.12);
    g.disk(0x664b38,0,.05,.006,.005,.005,6);
  },-.174,kind ? .084 : -.077);
}
function produce(g, place, shade, x, z, kind) {
  const sign = Math.sign(x);
  for (let k=0;k<2;k++) {
    const count = k ? 2 : 3;
    const seed = kind*3+k;
    const edge = x+k*.069*sign;
    place(edge,z+.62*k,.309,sign*(-pi/2+.116-.17*k),() => {
      for(let j=0;j<count;j++) {
        g.at(.01*Math.cos(7*j),.30*j,.016*Math.sin(4*j),.043*Math.sin(j+seed),() => {
          crate(g,(kind+k)%2,j+seed);
          if (j === count-1) harvest(g,(kind+k)%2,seed,!k);
        });
      }
    });
    shade(edge,z+.62*k,.284,.249);
  }
  const loose = sign*10.021;
  shade(loose,z+.195,.055);
  g.orb(kind ? 0xc9432c : 0xed8625,loose,.198,z+.195,.052,.049,.052,11,7);
  g.rod(0x58402a,[loose,.23,z+.195],[loose+.025,.249,z+.222],.003,4);
}

function pigeon(g) {
  for(const s of [-1,1]) {
    const x=.021*s;
    g.rod(0x9c5347,[x,.007,.01],[x,.083,-.008],.0042,6,.006);
    for(const d of [-1,0,1]) {
      g.rod(0xb96050,[x,.007,.01],[x+d*.014,.003,.042-.009*Math.abs(d)],.0031,5,.001);
    }
    g.rod(0xb96050,[x,.007,.01],[x+.006*s,.003,-.009],.003,5,.001);
  }
  g.at(0,.117,0,0,() => {
    const slate=0x737e86, bar=0x2d333c;
    for(let j=-2;j<=2;j++) {
      g.at(j*.009,.011,-.121,-j*.055,() => {
        g.orb(j%2 ? 0x464c58 : 0x515b6d,0,0,0,.012,.005,.065,7,4);
        g.orb(bar,0,0,-.047,.0122,.0048,.011,7,4);
      });
    }
    g.orb(slate,0,0,0,.059,.069,.115,13,8);
    g.orb(0x646a74,0,.003,.054,.052,.066,.06,10,7);
    for(const side of [-1,1]) {
      g.at(.048*side,.008,-.027,.145*side,() => {
        g.orb(0x434c5a,0,.004,-.038,.012,.038,.101,10,6);
        g.orb(0x95a0aa,0,0,.001,.018,.051,.099,12,7);
        for(let j=0;j<2;j++) {
          g.at(side*(.016-.003*j),0,-.027-.028*j,0,() => {
            g.orb(bar,0,0,0,.004,.041-.005*j,.009,7,5);
          },-.28);
        }
      });
    }
  },-.29);
}
function collar(g) {
  g.at(0,0,0,0,() => {
    g.turn(0x405b61,[
      [-.019,.037,.69,0x524e63],[.013,.049,.9,0x5e5266],
      [.038,.044,1.1,0x48646b],[.046,.038,1.15,0x437166],
      [.053,.036,1.06,0x5a666f],[.071,.032,.94,0x434958]
    ],11,'plain',0,false);
  },.42);
  g.orb(0x444c58,0,.086,.044,.034,.034,.041,12,8);
  g.rod(0x36302e,[0,.079,.073],[0,.072,.118],.011,7,.0025,true);
  g.orb(0xc5c6b6,0,.087,.079,.009,.007,.012,8,4);
  for (const s of [-1,1]) {
    g.at(s*.0315,.09,.058,s*pi/2,() => {
      g.disk(0xe5934a,0,0,.0005,.005,.005,12);
      g.disk(soot,0,0,.001,.003,.003,10);
      g.disk(0xffedc7,-.0007,.0012,.0013,.0009,.0009,6);
    });
  }
}

export function flock(street,g,paint,shade) {
  const birds=[
    [-7.23,-20.26,2.43],[-6.956,-20.77,-.78],
    [7.26,-48.65,-2.37],[6.94,-49.07,.46]
  ];
  function copies(name,build) {
    build(g);
    const mesh=new THREE.InstancedMesh(g.finish(),paint,birds.length);
    mesh.name=name;
    aperture(mesh,5.47,{center:new THREE.Vector3(0,.38,-34.5),radius:15.99});
    street.add(mesh);
    return mesh;
  }
  const bodies=copies('Rock doves',pigeon), heads=copies('Rock doves • heads',collar);
  const m=new THREE.Matrix4(), e=new THREE.Euler();
  const bases=[];
  for(const [i,[x,z,yaw]] of birds.entries()) {
    const base=new THREE.Matrix4().makeRotationY(yaw).setPosition(x,.15,z);
    bodies.setMatrixAt(i,base);
    bases.push(base.clone().multiply(new THREE.Matrix4().makeTranslation(0,.14,.051)));
    const tone = new THREE.Color([0xffffff,0xbfc2ca,0xe8e2d6,0xd6d8dd][i]);
    bodies.setColorAt(i,tone);
    heads.setColorAt(i,tone);
    shade(x,z,.087,.105);
    for(let j=0;j<6;j++) {
      g.orb(0xc8a16c,x+.16*Math.sin(yaw)+.062*Math.cos(j*7),.157,
        z+.16*Math.cos(yaw)+.059*Math.sin(j*5),.006,.005,.008,5,3);
    }
  }
  const crumbs=new THREE.Mesh(g.finish(),paint);
  crumbs.name='Crumbs on the curb';
  street.add(crumbs);
  return (age,eye) => {
    for(let i=0;i<birds.length;i++) {
      const [x,z,yaw]=birds[i], dx=eye.x-x, dz=eye.z-z;
      const attention = Math.min(1,age,Math.max(0,(3.7-Math.sqrt(dx*dx+dz*dz))*.51));
      const time=age*(2.65+.142*i)+1.39*i+.65;
      const dip=Math.max(0,Math.cos(time))**7*(1-attention);
      const turn=Math.sin(time*.64)*.33*(1-dip)+attention*.83*Math.sin(Math.atan2(dx,dz)-yaw);
      e.set(.09+1.759*dip+.047*Math.sin(time*1.4),turn,.066*Math.cos(time*.4),'YXZ');
      heads.setMatrixAt(i,m.makeRotationFromEuler(e).premultiply(bases[i]));
    }
    heads.instanceMatrix.needsUpdate=true;
  };
}

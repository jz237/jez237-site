import * as THREE from 'three';
import {onFilm} from './sidelight.js';
import {aperture} from './focal.js';

const pi = Math.PI, tau = 2*pi;
const iron = 0x35413e, black = 0x202925, edge = 0x54605a;
const brass = 0xb4803f, bronze = 0x91633d, copper = 0x75442e;
function radial(g, n, r, y, build, phase = 0) {
  for (let j=0;j<n;j++) {
    const theta = phase + tau*j/n;
    g.at(r*Math.sin(theta),y,r*Math.cos(theta),theta,build);
  }
}

function stanchion(g) {
  const paint = 0x414946;
  g.turn(paint,[
    [0,.222,.34],[.034,.226,.58],[.066,.222,.81,copper],
    [.077,.211,1.13,edge],[.08,.185,.74],[.122,.171,1.04],
    [.144,.175,.86],[.160,.191,1.02],[.188,.19,.91],
    [.205,.163,.6]
  ],20,'worn');
  radial(g,6,.193,.08,() => {
    g.turn(0x695144,[[0,.018],[.023,.017],[.027,.013,1.32]],6);
  });
  g.turn(paint,[
    [.19,.162,.49],[.245,.169],[.736,.157],[.807,.149,.68]
  ],40,'worn',10,false);
  g.box(black,0,.48,.146,.153,.246,.047,'iron');
  g.face('hatch',0,.48,.1703,.149,.241);
  g.turn(iron,[
    [.773,.149,.57],[.794,.173,1.14],[.829,.168],[.846,.151,.7],
    [.881,.158,1.15],[.906,.146],[.936,.134,.94,edge],
    [1.035,.094,.73],[1.106,.091],[1.128,.11,1.12],[1.149,.109],
    [1.158,.095,.65],[1.196,.101,1.18,edge],[1.216,.082,.84]
  ],20,'iron',0,false);
  g.turn(paint,[
    [1.193,.087,.51],[1.28,.087,1],[3.63,.072],
    [5.57,.057,1.07],[5.66,.061,.63]
  ],32,'iron',8,false);
  for (const [y,r] of [[1.39,.089],[3.68,.076],[5.76,.078]]) {
    g.turn(iron,[
      [y-.054,r,.71],[y-.045,r+.006,1.33],
      [y+.05,r+.006],[y+.058,r,.93,edge]
    ],14,'worn');
    radial(g,6,r+.004,y,() => {
      g.orb(0x68665a,0,0,0,.012,.012,.01,6,3);
    },.52);
  }
  g.box(bronze,0,1.53,.076,.126,.058,.026,'worn');
  g.face('asset',0,1.53,.09,.12,.053);
  g.turn(iron,[
    [5.625,.066],[5.658,.092,1.15],[5.685,.087,1.21,edge],
    [5.693,.072,.67],[5.852,.074],[5.875,.097,1.15],
    [5.894,.09,.64],[5.931,.109],[5.983,.155,.9],
    [5.994,.171,1.25,edge],[6.027,.17],[6.036,.144,.6],
    [6.064,.149,1.04],[6.078,.162,1.07,bronze],[6.126,.16],
    [6.142,.144,1.26]
  ],18,'iron');
  // Slender wrought straps closely follow the glass shoulder.
  radial(g,4,0,6.09,() => {
    const p=[[.043,.139],[.14,.181],[.275,.234],[.36,.249],[.438,.257],
      [.56,.245],[.62,.225],[.66,.202],[.734,.124]];
    for(let k=1;k<p.length;k++) {
      g.rod(iron,[0,...p[k-1]],[0,...p[k]],.009,7);
      const [h,r]=p[k];
      g.orb(k===3?bronze:iron,0,h,r,.0097,.011,.011,6,4);
    }
  },pi/4);
  g.turn(iron,[
    [6.815,.132,.73],[6.836,.132,1.11],[6.859,.088],
    [6.884,.053],[6.91,.041,.62],[6.928,.049,1.1,bronze],
    [6.96,.051],[7.029,.009,1.31]
  ],16,'iron');
}

const wire = 0x423c33;
function strain(g) {
  g.turn(0x654630,[
    [-.169,.029],[-.144,.044,1.08],[-.115,.026,.6],
    [-.092,.058,1.1],[-.069,.059],[-.055,.032,.69],
    [-.012,.036],[0,.06,1.13],[.024,.059],
    [.045,.029,.69],[.094,.037,1],[.108,.059],
    [.13,.055,1.18],[.146,.03],[.166,.03]
  ],10,'plain');
  g.rod(black,[0,-.246,0],[0,.225,0],.025,7);
}

export function trolleyWire(g,z,index,lay,from=z+16) {
  // A nearly level contact shoe below the sagging, tensioned span wires.
  const cross = x => [x,5.69+.294*(x/6.91)**2,z];
  for (const s of [-1,1]) {
    let a = cross(0);
    for(let i=1;i<=9;i++) {
      const b = cross(i*s*6.91/9);
      lay(wire,a,b,.012);
      a=b;
    }
    g.at(...cross(s*5.85),s*pi/2,() => strain(g),pi/2-.072);
    lay(black,[6.91*s,5.85,z],cross(s*6.27),.015);
    g.rod(iron,cross(s*6.56),cross(s*6.90),.026,8);
    lay(black,[0,5.61,z],cross(.42*s),.012);
  }
  g.at(0,5.45,z,0,() => {
    g.turn(0x365048,[
      [.058,.028],[.092,.03,.74],[.105,.066,1.1],
      [.128,.062],[.145,.035,.62],[.166,.052],
      [.193,.049],[.201,.026],[.258,.026,1.1,bronze]
    ],12,'plain');
    g.box(bronze,0,.046,0,.06,.06,.25,'iron');
    for(const s of [-1,1]) g.rod(copper,[0,.099,0],[0,.036,.19*s],.014);
  });
  const span = (z0,z1) => {
    lay(0x533c2f,[0,5.45,z0],[0,5.45,z1],.016);
    let a = [0,5.69,z0];
    for(let j=1;j<=12;j++) {
      const u=j/12, t=z0+(z1-z0)*u;
      const b = [0,5.69-.55*u*(1-u),t];
      lay(wire,a,b,.0095);
      if (j%3===0 && j<12) lay(wire,b,[0,5.46,t],.007);
      a=b;
    }
  };
  span(from,z);
  if (index===5) {
    // The last active shoe never comes this far. The copper has sprung
    // back off the page, one crow's-foot of live strands still hanging.
    const broken=(pts,w,color)=>{
      for(let i=1;i<pts.length;i++)lay(color,pts[i-1],pts[i],w);
    };
    broken([[0,5.69,z],[0,5.52,-79.2],[.08,5.01,-80.1],[.18,4.13,-80.5],
       [.24,3.73,-80.42],[.28,3.65,-80.24]],.011,wire);
    broken([[0,5.45,z],[.01,5.37,-78.47],[.05,5.09,-79.58],[.09,4.66,-80.58],
      [.18,4.34,-81.21],[.41,3.85,-82.26],[.47,3.46,-82.93],
      [.41,3.13,-83.5],[.54,3.03,-83.88]],.016,0x533c2f);
    for(let k=0;k<6;k++){
      const a=3.1+.173*Math.sin(k*3.52);
      broken([[.54,3.03,-83.88],[.65+.065*Math.sin(k),a,-84],
        [.59+k*.031,a-.161,-84.046-.036*k]],.004,copper)
    }
  }
}

// Two jeweller's regulators of the same casting, repainted at different dates.
export function regulator(g, faces, east) {
  const body = east ? 0x244640 : 0x502f29;
  const trim = east ? 0xc18f47 : 0xad7540;
  g.turn(body,[
    [0,.31,.4],[.048,.31,.61],[.077,.298,1.1],
    [.088,.279,.79],[.131,.269],[.146,.275,1.06,trim],
    [.168,.275,1.22,trim],[.202,.249],[.239,.23,.81],
    [.275,.238,.88],[.32,.217,.89]
  ],24,'worn');
  g.turn(body,[
    [.28,.217,.52],[.36,.228],[.956,.202,.95],[1.02,.199,.49]
  ],48,'iron',12,false);
  g.turn(body,[
    [.981,.195,.84],[1.017,.23],[1.055,.224,1.09],
    [1.067,.197,.7],[1.082,.21,1,trim],[1.11,.21,1.15,trim],
    [1.184,.154],[1.23,.121,.83],[1.255,.146,1.1],
    [1.293,.136,.74]
  ],24,'iron');
  g.turn(body,[
    [1.27,.126,.61],[1.365,.126],[2.117,.101,1.1],[2.172,.106,.68]
  ],40,'iron',10,false);
  for (const yaw of [0,pi]) {
    g.at(0,0,0,yaw,() => {
      g.box(body,0,.642,.191,.175,.338,.055,'iron');
      g.face('hatch',0,.642,.22,.164,.326,0xcfbb91);
      g.face(null,0,.703,.221,.121,.046,bronze);
      g.disk(trim,0,.684,.223,.03,.03,16);
      g.disk(ink,0,.688,.224,.007,.012,10);
    });
  }
  g.turn(body,[
    [2.129,.113],[2.162,.14,1.1,trim],[2.194,.139,.78,trim],
    [2.208,.125],[2.256,.159],[2.313,.165,.8],[2.48,.14],
    [2.505,.185,1.2,trim],[2.54,.181,.76],[2.615,.137]
  ],24,'iron');
  for (const s of [-1,1]) {
    const scroll = [[.095,2.08],[.253,2.212],[.368,2.36],[.44,2.533],
      [.451,2.623],[.42,2.671],[.37,2.667],[.36,2.624]];
    for (let i=1;i<scroll.length;i++) {
      const [x,y] = scroll[i-1], [u,v] = scroll[i];
      g.rod(body,[x*s,y,0],[u*s,v,0],.033,9);
      g.orb(i===7 ? trim : body,u*s,v,0,.033,.034,.035,8,4);
    }
    g.at(0,2.357,.172*s,s===1 ? 0 : pi,() => {
      g.box(trim,0,0,0,.68,.185,.047,'iron');
      g.face('standard',0,0,.0245,.655,.161);
      for(const u of [-1,1]) {
        g.disk(trim,.34*u,0,.02,.058,.074,15);
        g.disk(body,.34*u,0,.026,.021,.023,10);
      }
    });
  }
  const center = 3.105;
  g.at(0,center,0,0,() => {
    g.turn(body,[
      [-.153,.583],[-.127,.61],[-.097,.612,1.14],
      [-.09,.59,.61],[0,.595],[.09,.59,.61],[.097,.612,1.18],
      [.127,.61],[.153,.583]
    ],56,'iron',0,false);
  }, pi/2);
  for(const yaw of [0,pi]) g.at(0,center,0,yaw,() => {
    g.at(0,0,0,0,() => {
      g.turn(body,[
        [.115,.605],[.133,.62,1.33,trim],[.145,.618,1.03,trim],
        [.151,.6,.87],[.176,.59,1.08],[.182,.555,.98],
        [.178,.549,.67],[.191,.541,.96,trim],[.196,.529,1.34,trim],
        [.193,.513,.95,trim],[.16,.505,.61,bronze],[.144,.505,.42]
      ],56,'iron',0,false);
    }, pi/2);
    for (let i=0;i<12;i++) {
      const t = i*pi/6, x = .571*Math.cos(t), y = .571*Math.sin(t);
      g.orb(trim,x,y,.182,.012,.012,.009,7,3);
    }
    g.disk(0xffffff,0,0,.148,.509,.509,64,'dial');
    g.rod(brass,[0,0,.146],[0,0,.185],.026,14,.022,true);
    g.orb(ink,0,0,.185,.014,.014,.008,10,4);
    faces.push(g.frame.clone());
  });
  g.turn(body,[
    [3.686,.101],[3.727,.118,.77],[3.747,.117,1.17,trim],
    [3.762,.078],[3.797,.04,.65],[3.812,.06,1.13,trim]
  ],18,'iron');
  g.orb(trim,0,3.87,0,.076,.078,.076,18,9);
  g.turn(bronze,[[3.934,.044],[3.969,.032,1.19],[4.025,.005]],14);
}

const ink = 0x231f1b;

// Independently pivoted pierced spade hands. Four faces share each mesh.
function blade(g, hand) {
  const length = [.315,.447,.466][hand], z = .156+.009*hand;
  const c = hand===2 ? 0x982b1b : ink, w = [.027,.018,.007][hand];
  g.face(null,.006,(length-.064)/2-.006,.15,w+.004,length+.055,0xb8a681);
  g.face(null,0,(length-.064)/2,z,w,length+.062,c);
  if (hand === 2) {
    g.disk(c,0,-.07,z+.001,.024,.024,14);
    g.disk(brass,0,-.07,z+.002,.011,.011,12);
  } else {
    g.disk(c,0,-.063,z+.001,w,w*1.31,14);
    const y = length-2*w;
    g.disk(c,0,y-w,z+.001,w*1.54,w*1.28,16);
    g.disk(brass,0,y-w,z+.002,w*.72,w*.61,12);
    g.quad(c,[-w,y,z+.001],[w,y,z+.001],
      [.001,length,z+.001],[-.001,length,z+.001]);
    g.disk(c,0,0,z+.001,w*1.78,w*1.78,18);
  }
}
export function escapement(street, g, paint, faces) {
  const hands = ['Hour','Minute','Sweep'].map((name,i) => {
    blade(g,i);
    const mesh = new THREE.InstancedMesh(g.finish(),paint,faces.length);
    mesh.name = name+' hands';
    mesh.frustumCulled = false;
    street.add(mesh);
    return mesh;
  });
  const m = new THREE.Matrix4(), period = [43200,3600,60];
  let last = -1;
  return age => {
    if (age === last) return;
    last = age;
    // Plate exposed just after the last car for City Hall (nine).
    const seconds = 9*3600 + 4*60 + 23 + age;
    for(let i=0; i<3; i++) {
      const angle = -tau*seconds/period[i];
      for(let j=0;j<faces.length;j++) {
        m.makeRotationZ(angle).premultiply(faces[j]);
        hands[i].setMatrixAt(j,m);
      }
      hands[i].instanceMatrix.needsUpdate = true;
    }
  };
}

// Beyond ~30 m the individual flutes are subpixel, but keep the globe cage,
// base shoulders, lantern gallery and patinated cap in the silhouette.
function distant(g) {
  g.turn(iron,[
    [0,.222,.4],[.076,.223],[.124,.174,.72],[.187,.187,1.1],
    [.218,.164,.69],[.776,.152,.83],[.823,.171],[.94,.132],
    [1.064,.09,.79],[1.128,.11,1.08],[1.206,.088],[1.25,.081,.84],
    [3.68,.069,.88],[5.624,.054,.9],[5.665,.089],
    [5.829,.076],[5.988,.17],[6.026,.17,1.1],[6.043,.149,.7],
    [6.119,.156,1,bronze],[6.142,.14,1.18]
  ],12,'iron');
  radial(g,4,0,6.09,() => {
    g.rod(iron,[0,.04,.145],[0,.283,.23],.008,4);
    g.rod(iron,[0,.283,.23],[0,.435,.255],.008,4);
    g.rod(iron,[0,.435,.255],[0,.584,.239],.008,4);
    g.rod(iron,[0,.584,.239],[0,.736,.126],.008,4);
  },pi/4);
  g.turn(iron,[
    [6.815,.132,.68],[6.844,.123,1.12],[6.915,.047],
    [6.96,.051,1,bronze],[7.029,.009]
  ],10);
}
export function standards(street,g,paint,poles) {
  function group(name,build) {
    build(g);
    const mesh = new THREE.InstancedMesh(g.finish(),paint,2*poles.length);
    mesh.name=name;aperture(mesh,0);
    mesh.castShadow=mesh.receiveShadow=true;
    street.add(mesh);
    return mesh;
  }
  const near=group('Fluted standards',stanchion), far=group('Distant standards',distant);
  const all=[];
  for(const [i,z] of poles.entries()) for(const s of [-1,1]) {
    const x=s*6.91;
    const tint=[0xfff7ea,0xeaf5ff,0xf4e8df][(i+1+s)%3];
    all.push({ x,z, color:new THREE.Color(tint),
      matrix:new THREE.Matrix4().makeRotationY(-s*1.25).setPosition(x,.15,z) });
  }
  const front=onFilm(near,all,item=>item.close);
  const back=onFilm(far,all,item=>!item.close);
  return (eye,field=61,camera) => {
    const reach=Math.min(27.6,13.9/Math.tan(field*pi/360));
    for(const item of all) {
      const dx=eye.x-item.x,dz=eye.z-item.z;
      item.close=dx*dx+dz*dz<reach*reach*(item.close?1.23:1)
    }
    front(camera);back(camera)
  };
}

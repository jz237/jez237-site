import {Hardware} from './hardware.js'
import {stud} from './stud.js'
import {group,lathe,tint} from './forms.js'
const {PI,sin,cos}=Math,TAU=PI*2
const bronze='#c28841',burnished='#f7c478',verdigris='#355650',old='#603e26',steel='#3e3936'

function galleryLamp(b,x){
  const z=.501
  b.add('tile','copper',steel,x,2.687,.281,.286,.661,.121)
  b.add('tile','copper',bronze,x,2.683,.346,.253,.626,.021)
  b.add('tile','copper',old,x,2.687,.351,.226,.579,.026)
  b.add('pipe_14','copper',steel,x,2.49,.401,.071,.167,.071,PI/2)
  for(let j of [-1,1]){
    b.add('orb_13_9','copper',burnished,x+j*.091,2.416,.365,.033,.033,.024)
    b.add('orb_13_9','copper',burnished,x+j*.091,2.933,.365,.033,.033,.024)
  }
  // Opal chimney. Warmer by the collar and under the smoke hood,
  // cooler along the mantle, with a soft reflection on the outer wall.
  const glass=lathe([[.072,2.553],[.079,2.592],[.089,2.644],[.089,2.702],
    [.083,2.775],[.079,2.821],[.079,2.873]],28)
  const p=glass.attributes.position,c=[]
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),angle=Math.atan2(p.getX(i),p.getZ(i))
    const centre=Math.exp(-((y-2.716)**2)*78)
    const glint=Math.exp(-((angle-.76)**2)*71)+.51*Math.exp(-((angle+.57)**2)*151)
    c.push(1.35+2.7*centre,.37+1.56*centre+.88*glint,.061+.42*centre+.76*glint)
  }
  glass.setAttribute('color',new (p.constructor)(new Float32Array(c),3))
  b.add(glass,'lit','#ffffff',x,0,z)
  const base=lathe([[0,2.409],[.056,2.409],[.08,2.425],[.097,2.47],[.135,2.488],
    [.141,2.501],[.139,2.521],[.123,2.528],[.119,2.556],[.113,2.564],[0,2.564]],30)
  b.add(base,'copper',bronze,x,0,z)
  const top=lathe([[0,2.866],[.121,2.866],[.125,2.887],[.121,2.906],[.159,2.93],
    [.171,2.945],[.162,2.954],[.117,2.968],[.072,2.998],[.057,3.03],[0,3.03]],30)
  b.add(top,'copper',old,x,0,z)
  for(let [y,d] of [[2.493,.276],[2.55,.236],[2.874,.24],[2.944,.333],[3.028,.117]]){
    b.add('crown_36_0.026_6','copper',burnished,x,y,z,d,d,d,PI/2)
  }
  for(let i=0;i<6;i++){
    const a=(i+.5)*PI/3,dx=.106*sin(a),dz=.106*cos(a)
    b.add('pipe_9','copper',steel,x+dx,2.715,z+dz,.011,.331,.011)
    for(const y of [2.583,2.844])b.add('pipe_9','copper',bronze,x+dx,y,z+dz,.018,.054,.018)
  }
  for(let y of [2.607,2.793]){
    b.add('crown_32_0.013_5','copper',bronze,x,y,z,.218,.218,.218,PI/2)
  }
  b.add('orb_19_12','copper',bronze,x,3.068,z,.084,.117,.084)
  b.add('crown_28_0.064_6','copper',old,x,3.155,z,.093,.093,.111)
}

function headstock(b){
  for(let s of [-1,1]){
    // A fork under the beam holds the two ends of the axle.
    b.add('tile','copper',old,s*.37,4.681,0,.115,.495,.529)
    b.add('pipe_14','copper',steel,s*.395,4.542,0,.287,.159,.287,0,0,PI/2)
    b.add('crown_22_0.069_6','copper',burnished,s*.486,4.542,0,.213,.213,.213,0,PI/2)
    b.add('pipe_14','copper',bronze,s*.027,4.524,0,.264,.577,.264,PI/2)
    for(let u of [.586,1.536,2.056]){
      b.add('tile','copper',u===2.056?old:verdigris,u*s,5.,0,.221,.553,.471)
      b.add('pipe_8','copper',burnished,u*s,5.11,.246,.085,.074,.085,PI/2)
      b.add('pipe_8','copper',steel,u*s,4.91,.246,.074,.074,.074,PI/2)
    }
    b.beam('wood','#dec69f',[2.038*s,3.916,.079],[1.22*s,4.794,.079],.196,'cube')
    b.add('pipe_10','copper',bronze,2.067*s,4.,.193,.16,.108,.16,PI/2)
    galleryLamp(b,s*2.055)
  }
}
export function castBell(w,tower,bell){
  const b=new Hardware({m:{...w.m,copper:w.m.bellMetal},detail:w.detail})
  const screw=stud(w.detail.mobile)
  headstock(b)
  b.flush(tower)
  const dome=[[0,-.099],[.275,-.103],[.381,-.125],[.409,-.179],
    [.498,-.211],[.62,-.263],[.734,-.326],[.788,-.411],[.816,-.491],
    [.822,-.662],[.848,-.952],[.875,-1.166],[.912,-1.403],[.954,-1.631],
    [.998,-1.793],[1.08,-1.967],[1.143,-2.092],[1.231,-2.223],
    [1.34,-2.343],[1.388,-2.401],[1.391,-2.452],[1.369,-2.484],
    [1.216,-2.485],[1.173,-2.454],[1.118,-2.326],[.983,-2.107],
    [.89,-1.942],[.843,-1.778],[.733,-1.35],[.674,-.845],[.609,-.511],[.423,-.384],[0,-.37]]
  b.add(lathe(dome.reverse(),112),'casting','#d99a52',0,0,0)
  b.add('pipe_24','copper',old,0,-.026,0,.439,.282,.439)
  for(const s of [-1,1]){
    b.add('crown_18_0.12_6','copper',bronze,s*.27,-.112,0,.433,.349,.473,0,0,-s*.367)
  }
  const bead=(r,y,t,c)=>b.add('crown_56_'+t+'_6','copper',c,0,y,0,r*2,r*2,r*2,PI/2)
  for(const [y,r,size,c] of [[-.42,.79,.021,burnished],[-.50,.821,.013,old],[-.617,.828,.013,burnished],
    [-.731,.841,.021,verdigris],[-.772,.846,.011,burnished],[-1.06,.869,.012,burnished],
    [-1.117,.891,.025,old],[-1.63,.961,.019,old],[-1.71,.99,.014,burnished],
    [-2.006,1.102,.023,verdigris],[-2.08,1.144,.013,burnished],[-2.389,1.378,.011,burnished],
    [-2.445,1.369,.014,old]])bead(r,y,size,c)
  for(let j=0;j<24;j++){
    const a=TAU*j/24,X=sin(a),Z=cos(a)
    const dot=(r,y,size,c)=>b.add('orb_28_16','copper',c,r*X,y,r*Z,size,size,size*.57,0,a)
    dot(.864,-.936,.059,j%2?old:burnished)
    dot(1.053,-1.904,.054,burnished)
    if(j%2){
      b.add('tile','copper',old,X*.928,-1.371,Z*.928,.314,.323,.058,-.12,a,PI/4)
      const plate=(r,i,h,k,c,type='tile')=>b.add(type,k,c,X*r,-1.371,Z*r,i,i,h,0,a,PI/4)
      plate(.953,.284,.046,'copper',burnished)
      plate(.974,.258,.026,'copper',old)
      plate(.983,.245,.026,'enamel','#194245')
      plate(.994,.17,.024,'copper',burnished)
      plate(1.004,.151,.014,'copper',steel)
      plate(1.012,.136,.014,'lit',tint('#f99539',1.69))
      plate(1.018,.108,.009,'lit',tint('#ffe99f',2.06))
      // Slotted bronze centres and small raised points of the compass.
      for(let n=0;n<4;n++){
        const t=n*PI*.5
        const place=(g,r,d,w,h,l,c,t2=t)=>b.add(g,'copper',c,X*r+Z*d*sin(t),-1.371+d*cos(t),Z*r-X*d*sin(t),w,h,l,0,a,-t2)
        place('orb_22_13',.996,.142,.019,.019,.015,burnished)
        place('cube',.997,.142,.013,.0024,.015,steel,t+.71)
        place('tile',1.024,.051,.008,.036,.008,bronze)
      }
      b.add('crown_60_0.053_10','copper',old,1.028*X,-1.371,1.028*Z,.071,.071,.082,0,a)
      b.add('crown_50_0.031_10','copper',burnished,1.032*X,-1.371,1.032*Z,.056,.056,.086,0,a)
      b.add('pipe_40','copper','#352f28',1.028*X,-1.371,1.028*Z,.052,.004,.052,PI/2,0,-a)
      b.add(screw,'copper',bronze,1.031*X,-1.371,1.031*Z,.048,.048,.048,0,a,1.46*j)
    }else{
      b.add('orb_29_15','copper',burnished,.922*X,-1.366,.922*Z,.064,.343,.072,0,a)
      dot(.964,-1.371,.077,old)
      b.add('crown_54_0.067_10','copper',burnished,.979*X,-1.371,.979*Z,.058,.058,.049,0,a)
      dot(.983,-1.371,.042,verdigris)
    }
  }
  b.flush(bell)
  // The tongue lags the shell and taps the opposing wall on each stroke.
  const tongue=group(bell,0,-.36,0)
  b.add('pipe_12','copper',steel,0,-1.047,0,.116,2.22,.116)
  const striker=lathe([[.04,-2.49],[.127,-2.46],[.209,-2.391],[.257,-2.312],
    [.27,-2.26],[.278,-2.22],[.279,-2.183],[.275,-2.153],[.255,-2.096],
    [.207,-2.036],[.133,-1.973],[.106,-1.938],[.086,-1.885],[.04,-1.885]],43)
  b.add(striker,'copper','#ba7135',0,0,0)
  for(let [y,r] of [[-1.895,.097],[-2.14,.272],[-2.255,.277],[-2.492,.103]]){
    b.add('crown_44_0.021_7','copper',burnished,0,y,0,r*2,r*2,r*2,PI/2)
  }
  b.add('pipe_12','copper',steel,0,-2.561,0,.134,.285,.134)
  b.add('crown_18_0.094_6','copper',burnished,0,-2.769,0,.218,.224,.218)
  b.flush(tongue)
  w.dynamic.push(s=>{
    const hit=s.phase==='return'?s.t:100
    tongue.rotation.z=.469*sin(hit*4.28-1.01)*Math.exp(-hit*.219)+.031*cos(s.time*1.3)
  })
}

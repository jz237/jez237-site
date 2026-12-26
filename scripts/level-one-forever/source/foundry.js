import {Hardware} from './hardware.js'
import {group,lathe,tint} from './forms.js'
const {PI,sin,cos}=Math,TAU=PI*2
const bronze='#c28841',burnished='#f7c478',verdigris='#355650',old='#603e26',steel='#3e3936'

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
    // Lanterns on the uprights, and tiny corner ties on the timber.
    const x=s*2.055,z=.286
    b.add('tile','copper',steel,x,2.673,z,.293,.687,.199)
    b.add('pipe_12','lit',tint('#ffb44e',2.53),x,2.741,z+.143,.161,.351,.161)
    for(let y of [2.502,2.935])b.add('pipe_10','copper',bronze,x,y,z+.143,.282,.109,.282)
    for(let j of [-1,1])b.add('pipe_6','copper',old,x+j*.073,2.711,z+.209,.025,.424,.025)
    b.add('cone_10','copper',old,x,3.056,z+.143,.353,.149,.353)
  }
}
export function castBell(w,tower,bell){
  const b=new Hardware(w)
  headstock(b)
  b.flush(tower)
  const dome=[[0,-.099],[.275,-.103],[.381,-.125],[.409,-.179],
    [.498,-.211],[.62,-.263],[.734,-.326],[.788,-.411],[.816,-.491],
    [.822,-.662],[.848,-.952],[.875,-1.166],[.912,-1.403],[.954,-1.631],
    [.998,-1.793],[1.08,-1.967],[1.143,-2.092],[1.231,-2.223],
    [1.34,-2.343],[1.388,-2.401],[1.391,-2.452],[1.369,-2.484],
    [1.216,-2.485],[1.173,-2.454],[1.118,-2.326],[.983,-2.107],
    [.89,-1.942],[.843,-1.778],[.733,-1.35],[.674,-.845],[.609,-.511],[.423,-.384],[0,-.37]]
  b.add(lathe(dome.reverse(),68),'copper',bronze,0,0,0)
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
    const dot=(r,y,size,c)=>b.add('orb_9_5','copper',c,r*X,y,r*Z,size,size,size*.57,0,a)
    dot(.864,-.936,.059,j%2?old:burnished)
    dot(1.053,-1.904,.054,burnished)
    if(j%2){
      b.add('tile','copper',old,X*.928,-1.371,Z*.928,.314,.323,.058,-.12,a,PI/4)
      b.add('cube','copper',burnished,X*.953,-1.371,Z*.953,.269,.274,.039,0,a,PI/4)
      b.add('cube','enamel',verdigris,X*.977,-1.371,Z*.977,.22,.23,.023,0,a,PI/4)
      b.add('cube','lit',tint('#ffb553',1.95),X*1.007,-1.371,Z*1.007,.135,.135,.051,0,a,PI/4)
      dot(1.039,-1.37,.063,steel)
    }else{
      b.add('orb_10_7','copper',burnished,.922*X,-1.366,.922*Z,.064,.343,.072,0,a)
      dot(.966,-1.371,.063,old)
    }
  }
  b.flush(bell)
  // The tongue lags the shell and taps the opposing wall on each stroke.
  const tongue=group(bell,0,-.36,0)
  b.add('pipe_12','copper',steel,0,-1.047,0,.116,2.22,.116)
  b.add('orb_22_15','copper','#ba7135',0,-2.186,0,.551,.648,.551)
  b.add('pipe_12','copper',steel,0,-2.561,0,.134,.285,.134)
  b.add('crown_18_0.094_6','copper',burnished,0,-2.769,0,.218,.224,.218)
  b.flush(tongue)
  w.dynamic.push(s=>{
    const hit=s.phase==='return'?s.t:100
    tongue.rotation.z=.469*sin(hit*4.28-1.01)*Math.exp(-hit*.219)+.031*cos(s.time*1.3)
  })
}

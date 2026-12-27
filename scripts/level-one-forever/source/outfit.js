import * as T from 'three'
import {dataGeo,lathe,V,up} from './forms.js'
import {smooth} from './world.js'
import {Hardware} from './hardware.js'
import {Yarn,scarfNap,rose} from './threadwork.js'
import {patinated} from './patina.js'
const {PI,sin,cos,abs,exp}=Math,TAU=2*PI
const gold='#ffd37d',bronze='#985021',brown='#63311d',leather='#401e15',cream='#fce1a5',iron='#141e21'

// Sew a closed, tapered section around a joint. The profile is in metres.
// Folds diminish at the hems and stay attached as the skeleton turns.
function sewn(profile,amplitude=0,folds=3,seed=0,dense=false){
  const pos=[],index=[],color=[],uv=[]
  const sides=amplitude>.081||dense?94:44,rows=amplitude>.081?42:24
  for(let j=0;j<=rows;j++){
    let v=j/rows,q=v*(profile.length-1),i=Math.min(profile.length-2,Math.floor(q)),f=q-i
    const [y,mx,mz]=profile[i].map((e,n)=>e+(profile[i+1][n]-e)*f)
    for(let k=0;k<=sides;k++){
      let u=k/sides,a=u*TAU
      const wave=sin(v*TAU*folds+1.22*cos(3*a+seed+v*2.3)+.39*sin(7*a-3.2*v))
      const stress=sin(a*12.+sin(a*5+v*8+seed)+v*3.1)
      const fold=(wave*.71+.39*stress)*sin(v*PI)
      const amt=1+amplitude*fold+.39*amplitude*sin(a*15.+v*3.2)*sin(PI*v)**2*.28
      pos.push(cos(a)*mx*amt,y+amplitude*mx*.23*sin(a*4)*sin(v*PI),sin(a)*mz*amt)
      const light=(.924+.058*fold+.051*v)*(1-.22*(1-v)**8)
      color.push(light,light,light);uv.push(u,v)
      const n=j*(sides+1)+k
      if(j<rows&&k<sides)index.push(n,n+sides+1,n+1,n+1,n+sides+1,n+sides+2)
    }
  }
  const g=dataGeo(pos,null,uv,color,index)
  g.userData.grid=[sides,rows,3,3,true]
  return stitchNormals(g)
}
function stitchNormals(g){
  const [sides,rows]=g.userData.grid,n=g.attributes.normal
  const first=new T.Vector3(),last=new T.Vector3()
  for(let y=0;y<=rows;y++){
    const a=y*(sides+1),b=a+sides
    first.fromBufferAttribute(n,a).add(last.fromBufferAttribute(n,b)).normalize()
    n.setXYZ(a,first.x,first.y,first.z);n.setXYZ(b,first.x,first.y,first.z)
  }
  return g
}
// Curved toe box and heel. The toe lifts gently off the ground and the
// upper narrows as it meets the ankle.
function last(profile){
  const g=sewn(profile,0,3,0,true)
  const p=g.attributes.position
  for(let j=0;j<p.count;j++){
    let x=p.getX(j),y=p.getY(j),z=p.getZ(j)
    const pos=Math.max(0,x/.16)
    const lift=.017*pos**4
    z*=1.09-.32*(x/.16)**4+.045*Math.sin(x*27)
    const tuck=1.-Math.min(1,Math.max(0,(y+.198)*8.4))
    p.setXYZ(j,x+.045*tuck,y+lift,z)
  }
  g.computeVertexNormals()
  g.userData.grid[2]=5
  return stitchNormals(g)
}
function stitch(b,a,c,n,color=cream,width=.0029){
  const at=t=>a.map((x,j)=>x+(c[j]-x)*t)
  for(let i=0;i<n;i++)b.beam('solid',color,at((i+.09)/n),at((i+.67)/n),width,'pipe_5')
}
export function coatKit(w,body,bag){
  const b=new Hardware(w)
  const coat=sewn([[.392,.22,.28],[.406,.255,.319],[.43,.254,.317],[.498,.241,.309],[.539,.21,.28],[.628,.231,.297],[.741,.227,.286],[.787,.19,.24],[.811,.094,.19]],.055,4.45,.23)
  b.add(coat,'gabardine','#ffae16',0,0,0)
  b.add('pipe_42','copper','#d98c32',0,.407,0,.519,.017,.643)
  b.add('pipe_44','oilskin',leather,0,.548,0,.506,.091,.634)
  const stitching=new Yarn()
  for(let j=0;j<117;j++){
    for(let y of [.516,.582])stitching.sew(5,t=>{
      let a=(j+t*.744)*TAU/117,r=.0029*sin(PI*t)-.00058
      return [(.253+r)*cos(a),y+.0009*sin(a*41.),(.317+r)*sin(a)]
    },.00127,cream,.5)
  }
  stitching.attach(w,body)
  // Cast brass buckle and brass-tipped tongue.
  b.add('cap','oilskin',brown,.251,.55,0,.034,.093,.114)
  for(let u of [-1,1]){
    b.add('tile','copper',gold,.269,.55,u*.061,.021,.103,.014)
    b.add('pipe_25','copper','#ffe9a7',.271,.55,u*.062,.0168,.081,.0168)
    for(let v of [-1,1]){
      b.add('orb_18_13','copper','#f4c876',.27,.55+v*.046,u*.061,.022,.017,.017)
      b.add('pipe_12','copper','#c47942',.263,.55+v*.022,.091*u,.014,.005,.014,0,0,PI/2)
    }
    b.add('tile','copper',gold,.269,.55+.046*u,0,.021,.015,.121)
    b.add('pipe_9','copper',gold,.247,.55,.113*u,.016,.016,.016,0,0,PI/2)
  }
  b.add('cap','copper',bronze,.273,.55,.021,.019,.016,.093)
  b.add('orb_13_9','copper','#fce4a5',.281,.55,-.022,.014,.009,.014)
  for(let side of [-1,1]){
    b.add('tile','oilskin','#763722',.218,.55,side*.166,.041,.117,.033,0,-side*.463)
    stitch(b,[.238,.502,side*.168],[.238,.599,side*.168],9,cream,.0024)
  }
  // Zipper teeth, folded oilskin placket, buttons and double stitched straps.
  b.add('tile','gabardine','#be691f',.236,.693,0,.022,.192,.048)
  b.add('crown_17_0.077_6','copper',gold,.252,.724,.002,.027,.048,.025,0,PI/2,-.07)
  b.add('tile','copper',bronze,.25,.75,.003,.013,.027,.026)
  for(let i=0;i<15;i++){
    const y=.599+i*.012
    b.box('copper',i%2?bronze:gold,.248,y,i%2?.004:-.004,.006,.006,.016)
  }
  for(let side of [-1,1]){
    const offset=.176*side
    b.add('tile','oilskin',brown,.185,.673,offset,.053,.224,.062,0,.36*side,.101)
    b.add('tile','copper',gold,.218,.701,offset+.002*side,.019,.056,.077,0,.36*side,.1)
    b.add('tile','oilskin',leather,.225,.701,offset,.014,.028,.066,0,.36*side,.1)
    for(let j of [-1,1]){
      stitch(b,[.218+j*.008,.581,offset+j*.02*side],[.198+j*.008,.784,offset+j*.02*side],15)
      b.add('orb_9','copper',gold,.238,.627+j*.032,side*.104,.013,.016,.016)
    }
    // Leather bellows pocket, folded flap, piping and snap.
    b.add('cap','oilskin',leather,-.102,.523,side*.303,.19,.157,.109)
    b.add('tile','oilskin','#85452c',-.102,.559,.354*side,.178,.078,.028)
    b.add('pipe_14','copper',gold,-.102,.543,side*.374,.027,.014,.027,PI/2)
    stitch(b,[-.176,.529,.37*side],[-.029,.529,.37*side],14)
    b.add('tile','copper','#b87938',.185,.545,.211*side,.026,.108,.036,0,-.43*side)
  }
  // Keep the piping in the weave so there is no loose band crossing a fold.
  const collar=sewn([[.751,.27,.30],[.768,.339,.36],[.814,.339,.37],[.846,.346,.36],[.882,.32,.348],[.92,.258,.323]],.083,1.95,.62)
  b.add(collar,'gabardine','#ce2f19',0,0,0,1,1,1,.02,0,-.022)
  scarfNap(w,body,collar)
  b.add('orb_24_17','gabardine','#af2212',-.323,.828,.096,.213,.221,.254)
  b.flush(body)
  // A double-cylinder air supply. The pressure needle has its own glass cover.
  b.add('cap','oilskin',leather,-.043,.005,0,.271,.424,.424)
  for(let s of [-1,1]){
    b.add('pipe_24','copper','#c47c42',-.115,.013,s*.115,.176,.377,.176)
    b.add('orb_19','copper',gold,-.115,.201,s*.115,.175,.116,.175)
    for(let j of [-1,1]){
      b.add('pipe_23','solid',iron,-.115,j*.095,s*.115,.187,.041,.187)
      b.add('pipe_23','copper',gold,-.115,j*.095,s*.115,.188,.011,.188)
    }
    for(let i=0;i<3;i++)b.add('pipe_12','copper',gold,-.114,.239+.015*i,s*.115,.056-i*.009,.017,.056-i*.009)
    b.add('crown_22_0.11','enamel','#b7160d',-.114,.285,.11*s,.088,.088,.073,PI/2)
  }
  b.add('cap','oilskin',brown,-.192,.009,0,.163,.269,.271)
  b.add('pipe_40','copper',gold,-.29,.026,0,.212,.059,.212,0,0,PI/2)
  b.add('pipe_38','solid','#f8e4b7',-.322,.026,0,.17,.012,.17,0,0,PI/2)
  b.add('crown_48_0.034','copper',gold,-.331,.026,0,.181,.181,.177,0,PI/2)
  for(let i=0;i<31;i++){
    let a=i/30*PI*1.52-.81
    b.box('solid',i>25?'#ae201a':iron,-.33,.026+.069*sin(a),.069*cos(a),.004,i%5?.002:.005,i%5?.01:.02,-a)
  }
  b.add('tile','enamel','#a51f15',-.335,.038,.023,.006,.064,.006,.9)
  b.add('orb_8','copper',bronze,-.341,.027,0,.018,.021,.021)
  for(let j=0;j<4;j++)b.box('copper',gold,-.278,-.084-j*.011,0,.013,.004,.124)
  b.flush(bag)
}
// Rolled brass with a back washer, flared lip and a blackened throat.
// The ferrule follows both the curve of the instep and the lateral taper.
const rolledLip=[
  [.0079,-.0042],[.00849,-.00316],[.00868,-.0013],[.00857,-.00043],
  [.00831,.00014],[.00787,.00068],[.00768,.000752],[.00748,.00061],
  [.00728,.000794],[.00694,.00114],[.00642,.001345],[.00608,.00118],
  [.00576,.00076],[.00555,.00019],[.00553,-.0016],[.00556,-.0039]
]
// Keep the pressed profile round across a sensor-sized field of view.
// The walking mesh gets a reduced index with just the original section.
function rollLip(section,sides){
  const edge=new T.CatmullRomCurve3(section.map(([x,y])=>V(x,y,0)))
  const rows=sides*2,cols=3*(section.length-1)
  const lip=lathe(edge.getPoints(cols).map(v=>[v.x,v.y]),rows)
  const uv=lip.attributes.uv
  // Reserve a separate strip in the alloy material for the rolled face.
  for(let j=0;j<uv.count;j++)uv.setY(j,-2-uv.getY(j))
  // The mass of a moving boot projects to a few pixels. Share
  // positions with the original ring and keep its walking triangle count.
  const stride=cols+1,walk=[]
  for(let i=0;i<rows;i+=2)for(let j=0;j<cols;j+=3){
    const n=i*stride+j,b=n+2*stride
    walk.push(n,b,n+3,b+3,n+3,b)
  }
  lip.userData.walk=walk
  lip.userData.grid=[cols,rows,3,8,true]
  return lip
}
const ferrule=rollLip(rolledLip,88)
const washer=rollLip([[.0083,-.00295],[.00949,-.0025],[.00978,-.00185],[.00937,-.00128],[.0085,-.000916],[.0082,-.0019]],76)
// Inside the ferrule the blackened barrel folds back onto a recess
// in the leather. The two lengths of cord descend in front of the seat.
const barrel=lathe([[.00568,-.00132],[.00538,-.00153],[.00527,-.00169],
  [.00528,-.0019],[.0051,-.00204],[.00457,-.00231],[.00418,-.00244],
  [.0038,-.00271],[.0025,-.00297],[.00001,-.00316]],104)
const grain=[]
for(let i=0;i<barrel.attributes.uv.count;i++){
  const a=barrel.attributes.uv.getX(i)*TAU,r=barrel.attributes.uv.getY(i)
  const light=.31+.22*cos(a-.19)+.19*cos(a*2+2.)
  const c=(.73+.242*cos(43*a+1.2)+.16*cos(28*a))*(.03+.95*light*exp(-r*4.23))
  grain.push(c,c,c)
}
barrel.setAttribute('color',new T.Float32BufferAttribute(grain,3))
barrel.userData.grid=[9,104,3,4,true]
function eyelet(b,t,z,point){
  const n=V(cos(1.039*t),sin(1.039*t),z*9.82).normalize() // axis of the throat
  const q=new T.Quaternion().setFromUnitVectors(up,n)
  const center=V(...point(t,z,.0094))
  b.add(washer,'copper','#573019',...center.toArray(),1,1,1,q)
  b.add(ferrule,'copper','#e3a55d',...center.toArray(),1,1,1,q)
  b.add(barrel,'oilskin','#5f321b',...center.toArray(),1,1,1,q)
  const ring=new T.Quaternion().setFromUnitVectors(V(0,0,1),n)
  b.add('crown_80_0.008_5','copper','#593317',...center.clone().addScaledVector(n,.00059).toArray(),.01497,.01497,.01167,ring)
  // Four clusters of crimp marks left by the setting tool.
  for(let j=0;j<28;j++){
    const a=j*TAU/28+.036*cos(j*14.)
    const mark=V(.0079*cos(a),.00063,.0079*sin(a)).applyQuaternion(q).add(center)
    const r=q.clone().multiply(new T.Quaternion().setFromAxisAngle(up,-a+.27))
    b.add('tile','copper',j%7<3?'#9b5426':'#d7944a',...mark.toArray(),.000424,.000087,.000116,r)
  }
}
// Rolled eyelet rims and round waxed laces, threaded through the vamp.
// The whole assembly shares the ankle's transform through each step.
function lacing(w,knee,b,s){
  const lace=new Yarn(true)
  const col='#e0ac61',shade='#a06931'
  const point=(t,z,lift=0)=>{
    const curve=1.039*t
    const crown=lift-4.91*z*z
    return [.108+.003*t+.049*t*t+cos(curve)*crown,
            -.025-.106*t+.019*t*t+sin(curve)*crown,z]
  }
  const run=(a,bp,w=.0052,c=col)=>b.beam('solid',c,a,bp,w,'pipe_7')
  // Both pieces and the saddle stitches use this exact vamp. Carry the
  // distance to each awl mark in the second coordinate of the leather.
  const seam=t=>.057+.009*t/.858+.00029*sin(24.*t+.67)
  function surface(t,z){
    const f=t*12/.858
    const d=(f-Math.round(f))*.00744
    const u=abs(z)-seam(t)
    const crush=exp(-5.2e5*(d*d+1.22*u*u))
    const wrinkle=.002*cos(.45+22*t+.136*sin(abs(z)*199.-t*5.))
    const press=exp(-1.2e5*u*u)
    return .004+wrinkle-.00041*press-.00064*crush+.000117*sin(551*z+46*t)
  }
  function panel(edge0,edge1,colour,side){
    const n=side?40:20,m=side?72:32,p=[],c=[],idx=[],uv=[]
    for(let i=0;i<=m;i++)for(let j=0;j<=n;j++){
      const u=j/n,t=(i-1)/(m-2)
      const outer=i===m||i===0||!j||j===n
      const a=edge0+(edge1-edge0)*u
      const z=a*(.81+.22*t)
      const roll=Math.max(0,1-Math.min(i,j,m-i,n-j)/2.83)
      const z0=abs(z)
      const l=(side?surface(t,z):-.002+.0017*cos(.45+22*t+133*z))
        -(outer?.018:.00827*roll*roll)
        -(side?.00113*exp(-((z0-.04685)**2+(t-.654)**2*.01)*7020.):0)
      const pad=point(t,z,l)
      // Turn both pieces underneath the toe. Do not leave a square
      // corner floating past the welt when viewed from the side.
      const taper=Math.max(0,Math.min(1,(t-.744)*3.83))**2*side
      pad[2]*=1.-taper*.349
      pad[0]-=taper*(.006+.014*abs(pad[2])/.075)
      pad[1]+=taper*.008-.0026*Math.max(0,t-.8)
      // Round the buried end of the tongue before it meets the toe.
      const tuck=smooth((t-.893)*7.84)
      pad[0]+=(.096-pad[0])*tuck;pad[2]*=1.-tuck*.431
      pad[1]+=(-.159+.005*cos(a*42.)-pad[1])*tuck
      p.push(...pad)
      if(side)uv.push(t+4,z0-seam(t))
      else uv.push(t,u)
      const b=outer?.46:Math.min(1.,.77+u*1.08,1.89-u)
      c.push(b,b,b)
      const h=(n+1)*i+j
      if(j<n&&i<m)idx.push(h,h+1,h+n+1,h+1,h+n+2,h+n+1)
    }
    const g=dataGeo(p,null,uv,c,idx)
    g.userData.grid=[n,m,side?5:4,side?8:4,false]
    b.add(g,'oilskin',colour,0,0,0)
  }
  panel(-.067,.067,'#442111',false)
  for(const dir of [-1,1]){
    if(dir===1)panel(.027,.094,'#804225',true)
    else panel(-.094,-.027,'#804225',true)
    for(let i=0;i<12;i++){
      const skew=.00033*cos(21*i+dir)
      const stitch=f=>{
        const s=.5-.426*cos(PI*f),t=(i+s)*.858/12
        const z=dir*(seam(t)+.00089*(s-.5)+skew*sin(PI*f))
        const roll=Math.min(1,3.34*f,3.34*(1.-f))
        const lift=.00071+.00017*sin(PI*f)-.00263*(1.-roll)**2
        return point(t,z,surface(t,z)+lift)
      }
      // The ends turn down into the awl holes. Keep only a fine core
      // for the distant view, well inside the twisted yarn at the lens.
      run(stitch(.29),stitch(.71),.00082,'#9d6439')
      lace.sew(18,stitch,.00103*(1+.041*sin(i*3.7)),'#e4b36e',.63,12,true)
    }
    for(let j=0;j<4;j++){
      const t=j*.296+.062,z=dir*(.039+.012*t)
      const tilt=PI*.5-1.039*t
      const edge=point(t,z,.007)
      if(j===2&&dir===s)eyelet(b,t,z,point)
      else{
        b.add('pipe_32','copper',bronze,...edge,.017,.005,.017,0,0,-tilt)
        b.add('crown_40_0.106_8','copper',gold,...point(t,z,.01),.013,.013,.013,-PI/2,tilt)
        b.add('pipe_28','solid','#1e1011',...point(t,z,.01),.011,.001,.011,0,0,-tilt)
      }
      if(j===3)continue
      const out=t+.296,r=-dir*(.039+.012*out),over=(dir===1)===!!(j%2)
      const near=(j===2&&dir===s)||(j===1&&dir===-s)
      const at=f=>{
        if(near){
          const q=Math.min(f,1.-f)
          const k=Math.min(1,q/.121)
          const lift=k*(2.-k)
          const u=f<.5?f*lift:1.-q*lift
          const m=t+.296*u,angle=m*1.039
          const h=.0019+.01175*lift+(over?.0064:-.00068)*sin(PI*f)
          const pad=point(m,z+(r-z)*u,h)
          const lateral=(f<.5?-.00278:.00278)*(1.-k*k)
          pad[0]+=sin(angle)*lateral
          pad[1]-=cos(angle)*lateral
          // Both passes through a single opening curve into the ferrule.
          // Follow its normal on entry. Seat each end on its own side of
          // the hole so that the crossing happens past the rolled lip.
          const start=f<.5
          if(q<.147&&start===(j===2)){
            const origin=start?t:out,edgeZ=start?z:r,a=origin*1.039
            const trap=V(...point(origin,edgeZ,.0094))
            const normal=V(cos(a),sin(a),9.82*edgeZ).normalize()
            const side=V(sin(a),-cos(a),0)
            const tangent=V().crossVectors(normal,side).multiplyScalar(Math.sign(edgeZ))
            const u=Math.min(1,q/.088)
            const height=-.0054+.01135*(1.-(1.-u)**1.43)
            trap.addScaledVector(normal,height)
            trap.addScaledVector(side,(start?1:-1)*(.00253+.00138*smooth((q-.033)*13.2)))
            trap.addScaledVector(tangent,-.00136+.00677*u*u)
            return trap.lerp(V(...pad),smooth((q-.056)/.091)).toArray()
          }
          return pad
        }
        const dip=Math.max(0,1-Math.min(f,1-f)/.113)
        const u=f-(f<.5?f:f-1)*dip*.86
        return point(t+.296*u,z+(r-z)*u,.012+.0031*Math.sin(PI*f)+(over?.0054:-.0017)*Math.sin(PI*f)-.0108*dip*dip)
      }
      const links=near?32:11
      for(let k=0;k<links;k++)run(at(k/links),at((k+1)/links),near?.00186:.00368,k<2||k>links-3?near?'#462918':shade:'#a26d3a')
      lace.cord(79,at,.00229,near?7.81:8.94,near)
    }
  }
  const bow=point(.09,.002,.019)
  b.add('orb_17_11','hemp',shade,...bow,.011,.014,.015)
  // Two tight turns across the bow. Tuck both tails into the tongue.
  lace.cord(54,f=>{
    const a=-PI+f*TAU*1.91,r=.0073+.00058*sin(3*a)
    return [bow[0]+r*cos(a),bow[1]+.84*r*sin(a),bow[2]+.0111*(f-.5)+.00197*sin(a+.6)]
  },.0024,6.52)
  for(let dir of [-1,1]){
    const strut=point(.062,.04*dir,.0055)
    run(strut,bow)
    lace.cord(35,t=>strut.map((a,j)=>a+(bow[j]-a)*t+(j===0?.009*(1-(1-t)**7)*(1-t):0)),.00211,3.87)
    const loop=f=>{
      const bulge=sin(f*PI)
      return [bow[0]+.012*sin(f*TAU)+.013*bulge,bow[1]-.006*sin(f*TAU)+.012*bulge,bow[2]+dir*bulge*(.041+.004*dir*s)]
    }
    for(let k=0;k<13;k++)run(loop(k/13),loop((k+1)/13),.0036)
    lace.cord(76,loop,.00199,8.7)
    const knot=point(.318,.048*dir,.016),end=point(.367,.058*dir,.008)
    run(bow,knot,.0037);run(knot,end,.0052,bronze)
    lace.cord(53,t=>bow.map((a,j)=>a+(knot[j]-a)*t),.00204,5.7)
    // Folded sheet brass around each aglet. Leave a thin band and
    // a frayed brush of fibres visible at the open end.
    b.beam('copper',gold,knot,end,.00541,'pipe_32')
    const u=V(...end).sub(V(...knot)).normalize()
    const q=new T.Quaternion().setFromUnitVectors(V(0,0,1),u)
    for(const p of [.113,.193,.766,.897]){
      const at=knot.map((m,i)=>m+(end[i]-m)*p)
      b.add('crown_28_0.052_8','copper',p>.81?gold:bronze,...at,.00538,.00538,.0046,q)
    }
    b.add('orb_14_9','solid','#6c421f',...end,.00447,.0029,.00447)
    for(let k=0;k<21;k++){
      const angle=k*2.39,frac=(k+1)/22
      const base=V(.00134*cos(angle)*frac,.00147*sin(angle)*frac,.0).applyQuaternion(q).add(V(...end))
      const tuft=.00084+.00134*(.5+.5*sin(k*89.27))
      lace.sew(7,t=>V(.0007*cos(angle+.61*t)*t,.00064*sin(angle+.39*t)*t,tuft*t).applyQuaternion(q).add(base).toArray(),.000326*(1.-.49*frac),k%3?col:shade,.077,5)
    }
  }
  // The cap-toe seam follows the actual leather last at the third
  // quarter of the instep, including the upward curl around the toes.
  for(let i=0;i<31;i++){
    lace.sew(12,f=>{
      const a=2.07*(i+.5-.413*cos(PI*f))/31-1.035
      const lift=.00298*(1.-(1.-Math.min(1,3.*f,3.-3.*f))**2)-.00261
      const x=(.15535+lift)*cos(a),z=(.10154+lift)*sin(a)*(1.09-.32*(x/.16)**4+.045*sin(x*27))
      return [x+.02852,-.1544+.017*Math.max(0,x/.16)**4+.00039*sin(PI*f),z]
    },.00131,i%4?'#dcab6a':'#c6904b',.36,8,true)
  }
  lace.attach(w,knee,.727).castShadow=true
}
export function limbKit(w,arm,wrist,hip,knee,s){
  const b=new Hardware(w)
  // Gusseted sleeve. A machine-embroidered compass and brass press stud.
  b.add(sewn([[-.248,.072,.07],[-.222,.087,.086],[-.182,.09,.082],[-.138,.104,.094],[-.078,.096,.103],[0,.102,.097],[.032,.083,.079],[.055,.011,.023]],.127,2.76,.64),'gabardine','#fba818',0,0,0)
  b.add('pipe_18','gabardine','#773120',0,-.192,0,.19,.018,.179)
  b.add('pipe_48','gabardine','#1f3541',0,-.074,.111*s,.119,.03,.119,PI/2)
  b.add('crown_64_0.038','gabardine','#ffd483',0,-.074,.126*s,.104,.104,.1)
  for(let i=0;i<4;i++){
    const a=i*PI/2
    b.add('cone_5','gabardine',i%2?'#e69439':cream,-sin(a)*.019,-.074+cos(a)*.019,.1258*s,.021,i%2?.029:.046,.006,0,0,a)
  }
  rose(w,arm,s)
  b.flush(arm)
  b.add('pipe_26','oilskin',leather,0,-.042,0,.178,.045,.171)
  b.add('pipe_24','copper',gold,0,-.046,0,.181,.027,.18)
  b.add('crown_35_0.021','copper',bronze,0,-.035,0,.18,.18,.18,PI/2)
  b.add('orb_21_15','oilskin','#4b2013',-.007,-.114,.005*s,.182,.167,.162)
  b.add('orb_16_12','oilskin',brown,.063,-.099,-.029*s,.094,.128,.082,0,.22,.3)
  for(let j=0;j<4;j++){
    const z=(j-1.5)*.036
    b.add('orb_16_12','oilskin','#67331f',.03,-.152,z,.132,.111-abs(j-1.5)*.011,.048)
    b.add('orb_12_9','oilskin',leather,.051,-.172,z,.069,.05,.041,0,0,.28)
    for(let a of [-.75,-.34,.08,.49,.9]){
      b.add('orb_7','solid','#c48a5e',.03+.066*cos(a),-.152+.047*sin(a),z+.001,.0035,.009,.003,0,0,a)
    }
  }
  for(let j=0;j<8;j++){
    const a=j*.28-1.
    b.add('cube','solid','#ba8352',.069*sin(a),-.075,.069*cos(a)*s,.012,.003,.003,0,-a*s)
  }
  b.flush(wrist)
  b.add(sewn([[-.197,.079,.084],[-.15,.096,.098],[-.089,.103,.104],[-.015,.097,.091],[.03,.087,.086]],.083,2.8,1.6),'gabardine','#313f4b',0,0,0)
  b.flush(hip)
  // Stacked leather welt, articulated ankle, brass eyelets, crossed waxed laces.
  b.add(sewn([[-.156,.081,.074],[-.107,.091,.089],[-.089,.096,.092],[-.06,.089,.088],[-.026,.087,.085],[-.003,.076,.076]],.046,2.16,1.4),'oilskin',brown,0,0,0)
  b.add('pipe_26','oilskin',leather,0,-.049,0,.204,.053,.195)
  b.add('tile','copper',gold,-.037,-.047,.097*s,.054,.039,.014)
  b.add('tile','oilskin',brown,-.038,-.047,.106*s,.033,.022,.007)
  b.add(last([[-.198,.147,.091],[-.177,.159,.103],[-.146,.154,.101],[-.133,.139,.096],[-.125,.125,.094],[-.081,.088,.078]]),'oilskin','#753819',0,0,0)
  b.add(last([[-.2,.148,.091],[-.181,.163,.103],[-.173,.16,.103]]),'oilskin','#461c0e',0,0,0)
  lacing(w,knee,b,s)
  b.add(last([[-.21,.157,.103],[-.201,.164,.107],[-.193,.164,.108],[-.185,.157,.102]]),'oilskin','#9d5029',0,0,0)
  b.add(last([[-.238,.001,.001],[-.235,.157,.101],[-.228,.165,.107],[-.211,.165,.107],[-.204,.16,.104]]),'solid','#241e1d',0,0,0)
  const welt=new Yarn(true)
  // A waxed lockstitch loops out from underneath the sole leather.
  for(let j=0;j<71;j++){
    const around=t=>{
      const a=TAU*(j+t*.849)/71
      const r=.0029*sin(PI*t)-.0012,x=(.164+r)*cos(a)
      const z=(.108+r)*sin(a)*(1.09-.32*(x/.16)**4+.045*sin(x*27))
      return [x+.044,-.197+.017*Math.max(0,x/.16)**4+.0014*sin(PI*t),z]
    }
    welt.sew(6,around,.001286,j%8?'#d7a875':'#deb985',.46,5)
  }
  welt.attach(w,knee)
  for(let j=-2;j<5;j++)b.box('solid','#150f11',j*.039+.005,-.232+.009*Math.max(j/4,0)**5,0,.026,.015,.205-.115*((j-1)/3)**2)
  b.flush(knee)
}
export function pennant(tex){
  return patinated(new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,emissive:'#310200',roughness:.75}),tex,'ribbon')
}

import {Bake} from './forms.js'

// Small metalwork stays attached to the corresponding rigid part of the rig.
// Recessed gaskets, gauge marks and harness stitches become visible under zoom.
export function helmetKit(w,body,shell,bag){
  const b=new Bake(w.m)
  const gold='#ffe0a2',bronze='#b67a35',leather='#401c16',jet='#081d22',iron='#4b5556'
  const {PI,cos,sin}=Math
  for(let sign of [-1,1]){
    const z=.407*sign
    for(let j=0;j<7;j++){
      const u=j*.047
      b.add('orb_6_4','gold',gold,.091+u,.309,z-.025*sign,.019,.019,.018)
    }
    for(let j=0;j<18;j++){
      const t=j*PI/9
      b.box('gold',j%3?bronze:gold,-.055+.135*cos(t),.112+.135*sin(t),sign*.48,.016,.012,.021,0,0,t)
    }
    b.add('pipe_18','gold',gold,-.055,.112,sign*.524,.048,.014,.048,PI/2)
    b.box('solid',jet,-.055,.112,sign*.533,.031,.008,.012,0,0,.46)
    for(let j=0;j<4;j++){
      b.add('cube','gold','#ffc77a', .498,.019+j*.061,sign*.342,.015,.032,.018,0,.17*sign)
    }
    const lensZ=.265*sign
    for(let j=0;j<2;j++){
      const h=j?.302:-.067
      b.add('orb_9','gold',gold,.474,h,lensZ,.035,.026,.037)
    }
    const n=21
    for(let j=0;j<n;j++){
      const a=(j+.5)*PI*1.33/n-.65
      const x=.425*cos(a+.49),y=.119+.403*sin(a+.49)
      b.add('cube','gold',j%3?'#af6029':'#f5ae55',x,y,.082*sign,.023,.021,.04,0,0,a+.49)
    }
    // Hoses from the pressure tanks into either side of the helmet.
    const tube=u=>[-.296-.233*sin(PI*u)+u*.09,-.185-.168*u+.194*u**3,sign*(.186+u*.154)]
    for(let j=0;j<19;j++){
      b.beam(j%3===0?'gold':'solid',j%3===0?bronze:leather,tube(j/19),tube((j+1)/19),.048,'pipe_7')
    }
  }
  b.add('crown_28_0.049','gold',gold,.325,.457,0,.142,.142,.142,0,PI/2)
  for(let i=0;i<4;i++){
    const a=i*PI/2
    b.add('orb_9','gold',gold,.319,.457+.087*cos(a),.087*sin(a),.022,.022,.022)
  }
  for(let j=0;j<6;j++){
    b.box('solid',jet,-.418,.132-j*.032,0,.024,.012,.144)
    b.box('gold',bronze,-.426,.14-j*.032,0,.012,.006,.15)
  }
  // A narrow reflected strip across the smoked glass.
  for(let j=0;j<13;j++){
    const t=j/12
    b.add('cap','glass','#688f90',.543+.006*sin(t*PI),.263+.007*sin(t*PI),-.224+.036*j,.009,.009,.036)
  }
  b.flush(shell)
  for(let side of [-1,1]){
    for(let j=0;j<7;j++)b.box('solid','#efd193',.212+j*.004,.607+j*.021,.21*side,.009,.008,.009)
    for(let j=0;j<16;j++){
      const a=j*PI/8
      b.box('solid','#e6b87e',.251*cos(a),.578,.316*sin(a),.014,.009,.016,0,-a)
    }
    b.add('cap','solid','#633623',-.166,.524,.257*side,.144,.14,.099)
    b.add('cap','solid','#82412a',-.166,.558,.292*side,.149,.068,.052)
    b.add('pipe_8','gold',gold,-.166,.548,.323*side,.027,.014,.026,PI/2)
    b.box('gold',gold,.28,.551,.032*side,.008,.076,.019)
  }
  for(let i=0;i<22;i++){
    const a=i/22*2*PI
    b.add('cube','cloth',i%2?'#ff874a':'#fbaf42',.321*cos(a),.85+.005*sin(a*3),.313*sin(a),.024,.008,.023,0,-a)
  }
  b.flush(body)
  b.add('cap','solid',leather,-.19,.024,0,.18,.293,.31)
  b.add('pipe_20','gold',gold,-.295,.04,0,.214,.056,.214,0,0,PI/2)
  b.add('pipe_20','solid','#edf0d0',-.324,.04,0,.164,.016,.164,0,0,PI/2)
  for(let i=0;i<14;i++){
    const a=i/14*PI*1.45-.68
    b.box('solid',i>11?'#c3150c':jet,-.334,.04+.062*sin(a),.062*cos(a),.007,.009,.017,-a)
  }
  b.box('solid','#b91b14',-.341,.063,.014,.011,.071,.011,.52)
  b.add('orb_8','gold',bronze,-.354,.043,0,.024,.025,.025)
  for(let s of [-1,1]){
    for(let i=0;i<3;i++)b.add('pipe_8','gold',gold,-.119,.21+.023*i,s*.11,.068-i*.009,.022,.068-i*.009)
    b.add('crown_12_0.11','solid','#a5271a',-.119,.278,.11*s,.08,.08,.08,PI/2)
  }
  b.flush(bag)
}
export function bootKit(w,knee,wrist,side){
  const b=new Bake(w.m)
  for(let i=0;i<3;i++){
    let x=.064+i*.039,y=-.081-i*.012
    b.beam('solid','#bc9b69',[x,y,-.052],[x,y,.052],.009)
  }
  for(let j=-2;j<4;j++)b.box('solid','#150f11',j*.047+.022,-.235,0,.026,.026,.208)
  b.box('gold','#e99844',-.038,-.047,.097*side,.051,.046,.019)
  b.flush(knee)
  b.add('crown_16_0.065','gold','#eac476',0,-.033,0,.18,.18,.18,Math.PI/2)
  for(let j=-1;j<=1;j++)b.add('orb_8','solid','#562e1b',.061,-.143,.046*j,.087,.099,.046)
  b.flush(wrist)
}
export function surfaceDetail(mat,kind){
  mat.customProgramCacheKey=()=>kind
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 fineP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfineP=position;')
    shader.fragmentShader='varying vec3 fineP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 f=fineP;
      float grain=fract(52.982*fract(dot(floor(f.xy*167.+f.z*64.),vec2(.06711056,.00583715))));
      float fade=1.-smoothstep(.002,.021,length(fwidth(f)));
      float cloth=sin(f.x*347.+f.z*320.)*sin(f.y*371.+f.z*80.);
      float rings=sin(4.8*sin(f.x*21.+f.z*4.)+97.*f.y+f.x*11.);
      diffuseColor.rgb*=1.+fade*(${kind==='thread'?'cloth*.19+rings*.04':'grain*.067+.038*rings'})-.014;
    `)
  }
}

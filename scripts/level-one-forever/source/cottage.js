import {tint,C} from './forms.js'
import {seedRandom} from './world.js'
const {sin,cos,PI}=Math
// Each house is a separate miniature. Distances are local to the first ledge.
export function cottage(b,x,y,z,q,h,index){
  const r=seedRandom(4298+index*73)
  const paint=['#ba523c','#d5b174','#49817e','#b95735'][index],roof=['#443a42','#90432c','#4c3a39','#6b3a33'][index]
  const beam='#573c36',trim='#edcf99',front=z+q*.399,top=y+h
  const lamplight=tint('#ffb848',2.47+r())
  b.box('solid',paint,x,y+h*.49,z,q,h,q*.78)
  b.box('solid',paint,x,top-.017,z,q*.684,q*.684,q*.776,0,0,PI/4)
  b.box('paving','#f4e2c8',x,y+.039,z,q*1.04,.144,q*.89)
  const n=18
  for(let j=0;j<n;j++){
    const k=j/n,m=h*k
    b.box('solid',tint(paint,.79+r()*.48),x,y+m+.045,front,q*.97,h/n*.93,.044,.067,0,0)
  }
  for(let sign of [-1,1]){
    b.box('solid',trim,x+sign*.47*q,y+h*.5,front+.025,q*.056,h,q*.06)
    b.box('wood','#f7e0c2',x+sign*.264*q,top+.196*q,z,q*.763,q*.072,q*.97,0,0,-sign*.709)
    b.box('solid',trim,x+sign*.266*q,top+.208*q,z+.501*q,q*.78,.073*q,.052*q,0,0,-sign*.709)
    b.box('solid',beam,x+sign*.539*q,top-.06*q,z,q*.069,.065,q*.993)
    for(let j=0;j<7;j++)for(let k=0;k<9;k++){
      const u=.039+j*.083,v=((k+.5)/9-.5)*1.025
      const tile=tint(roof,.69+r()*.65)
      b.box('solid',tile,x+sign*q*u,top+q*(.476-u*.853),z+q*v,q*.137,.042*q,q*.114,0,0,-sign*.763)
    }
    b.box('metal','#a2c8aa',x+sign*.541*q,top-.078*q,z,q*.087,.05,q*1.028)
    b.add('pipe_6','metal','#8ab7b6',x+sign*q*.528,y+h*.45,z+.325*q,.033,h*.931,.033)
  }
  b.add('pipe_9','solid',roof,x,top+.475*q,z,q*.108,q*1.052,q*.108,PI/2)
  b.box('solid',trim,x,y+h*.5,front+.023,q,.045,.059)
  b.box('solid',trim,x,top-.009,front+.023,q,.067,.059)
  const cx=x+.263*q,cz=z-.167*q
  b.box('paving','#e2b99a',cx,top+q*.415,cz,.167*q,.507*q,.172*q)
  for(let j=0;j<2;j++)b.box('solid',j?'#592a27':'#87372a',cx,top+q*(.64+.044*j),cz,.209*q,.047*q,.214*q)
  for(let a=0;a<2;a++)for(let i=0;i<3;i++){
    let xx=x+(i-1)*.286*q,yy=y+h*(.284+.455*a),w=.146*q
    if(!a&&i===1){
      const dy=y+h*.201
      b.box('solid',trim,x,dy,front+.05,q*.22,h*.405,.06)
      b.box('solid','#282834',x,dy,front+.09,q*.17,h*.354,.028)
      b.box('lit',lamplight,x,dy+h*.075,front+.111,q*.104,h*.09,.02)
      b.add('orb_7','gold','#ffc860',x+q*.048,dy-h*.05,front+.119,.022,.022,.021)
      for(let j=0;j<3;j++)b.box('paving','#ffe4c6',x,y+.01+.026*j,front+.21-j*.048,.355*q-.025*j,.044,.142)
      continue
    }
    b.box('solid',beam,xx,yy,front+.041,w*1.31,h*.25,.081)
    b.box('lit',tint(lamplight,i===2&&index===2?.34:r()*.21+.82),xx,yy,front+.083,w,h*.196,.01)
    b.box('solid',beam,xx,yy,front+.092,.012,h*.218,.011)
    b.box('solid',beam,xx,yy,front+.092,w,.015,.011)
    b.box('solid',trim,xx,yy-.132*h,front+.069,w*1.47,h*.036,.127)
    if(i!==1&&a&&index!==2){
      b.box('solid',roof,xx,yy-.184*h,front+.117,w*1.29,h*.076,.071)
      for(let u=0;u<11;u++){
        const px=xx+(r()-.5)*w*1.18
        b.add('rock_0','solid','#527641',px,yy-.123*h,front+.135,.054,.061,.05)
        b.add('rock_0','solid',r()<.55?'#ffbb52':'#dd4532',px,yy-.08*h+r()*.02,front+.146,.033,.031,.032)
      }
    }
  }
  b.add('pipe_12','lit',lamplight,x,top+q*.177,front+.018,.111*q,.083,.111*q,PI/2)
  b.add('crown_16_0.087','solid',trim,x,top+q*.177,front+.061,.132*q,.132*q,.134*q)
  return [cx,top+.686*q,cz]
}

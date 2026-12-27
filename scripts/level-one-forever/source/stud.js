import {dataGeo} from './forms.js'
import {patch} from './projection.js'

// A low, domed screw split by a straight mill. Build both sides of
// the slit, its chamfer, the radiused crown and the outer edge. The
// dark bed sits below the lips and is revealed by an oblique view.
export function stud(compact=false){
  const cols=compact?22:40,rows=10
  const p=[],uv=[],faces=[],travel=[],tints=[]
  const gap=.05,bore=Math.sqrt(.25-gap*gap)
  for(const side of [1,-1]){
    const first=p.length/3
    for(let j=0;j<=rows;j++){
      for(let i=0;i<=cols;i++){
        const x=bore*Math.sin(Math.PI*(i/cols-.5))
        const span=Math.sqrt(.25-x*x)-gap
        const edge=Math.min(.019,span*.166)
        const f=j<2?0:j===2?.008:j===3?.024:j===4?.22:j===5?.44:
          j===6?.65:j===7?.83:j===8?.961:1
        const y=gap+(j===2?edge*.3:j===3?edge:j===8?span-edge:span*f)
        const h=.257-.652*(x*x+y*y)
        const z=j===0?-.066:j===1?h-.046:j===2?h-.012:j===9?h-.024:j===10?-.066:h
        p.push(side*x,side*y,z)
        uv.push(x+.5,y+.5)
        const shade=j===0?.072:j===1?.313:j===2?1.09:j===9?.73:j===10?.21:1
        tints.push(shade,shade,shade)
      }
    }
    for(const i of patch(cols,rows,cols,rows))faces.push(first+i)
    for(const i of patch(cols,rows,9,5))travel.push(first+i)
  }
  const g=dataGeo(p,null,uv,tints,faces)
  g.userData.walk=travel
  return g
}

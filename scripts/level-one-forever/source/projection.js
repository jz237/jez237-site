// Form an index on an existing rectangular patch. Keep both ends, seams,
// handedness and the original attributes. Use evenly spaced subdivisions,
// including on odd-sized grids where a fixed stride leaves a tiny end cell.
const cuts=new Map()
export function patch(cols,rows,nx,ny,reverse=false){
  nx=Math.min(nx,cols);ny=Math.min(ny,rows)
  const key=[cols,rows,nx,ny,+reverse].join('/')
  const prior=cuts.get(key)
  if(prior)return prior
  const index=[]
  for(let i=0;i<ny;i++){
    const a=Math.round(rows*i/ny)*(cols+1),b=Math.round(rows*(i+1)/ny)*(cols+1)
    for(let j=0;j<nx;j++){
      const x=Math.round(cols*j/nx),y=Math.round(cols*(j+1)/nx)
      if(reverse)index.push(a+x,b+x,b+y,a+x,b+y,a+y)
      else index.push(a+x,a+y,b+y,a+x,b+y,b+x)
    }
  }
  cuts.set(key,index)
  return index
}
const omit=[]
// Only the window-box builder opts in. In the wide view one anther is
// roughly 0.2 pixels. Keep the central ovary, folded petals, stems and
// individual leaves in all modes, including the light moving surface.
export function atWindow(g,kind,key,diameter){
  if(key==='floret')return g.userData.walk
  if(key!=='cloth')return
  if(diameter<.006)return omit
  if(typeof kind==='string'&&kind.startsWith('orb_')){
    const {widthSegments:x,heightSegments:y}=g.parameters
    return patch(x,y,5,4,true)
  }
}

// The walking portrait can show a rivet but can't resolve a whole ring of
// eighty faces around it. The middle index preserves the hole, slot, rim
// and colours on the same rig. The close camera always uses the full mesh.
export function hardwareIndex(g,kind,key,d){
  const grid=g.userData.grid
  if(grid){
    const [x,y,dx,dy,flip]=grid
    if(x<24||y<7)return
    return patch(x,y,Math.ceil(x/Math.min(2,dx)),Math.ceil(y/Math.min(2,dy)),flip)
  }
  if(typeof kind!=='string')return
  if(kind.startsWith('crown_')&&d<.38){
    const {tubularSegments:x,radialSegments:y}=g.parameters
    return patch(x,y,d<.027?10:d<.086?14:26,d<.1?4:6)
  }
  if(kind.startsWith('orb_')&&d<.33){
    const {widthSegments:x,heightSegments:y}=g.parameters
    if(x<9)return
    const n=d<.033?6:d<.084?9:d<.17?14:18
    return patch(x,y,n,Math.ceil(n*.66),true)
  }
}

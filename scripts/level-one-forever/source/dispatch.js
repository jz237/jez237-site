// A frame can need two cameras and multiple exposure samples. Publish its
// transforms once, after animation, before any camera traverses the scene.
function visit(node,parent,force){
  if(!node.visible){node.matrixWorldNeedsUpdate=true;return}
  if(node.matrixAutoUpdate)node.updateMatrix()
  if(force||node.matrixWorldNeedsUpdate){
    if(node.matrixWorldAutoUpdate)node.matrixWorld.multiplyMatrices(parent,node.matrix)
    node.matrixWorldNeedsUpdate=false
    force=true
  }
  const children=node.children
  for(let i=0;i<children.length;i++)visit(children[i],node.matrixWorld,force)
}
export function placeScene(scene){
  // Stage roots are identity transforms. This does not apply to the post-
  // processing or environment scenes, whose cameras work independently.
  scene.matrixWorldAutoUpdate=false
  const children=scene.children
  for(let i=0;i<children.length;i++)visit(children[i],scene.matrixWorld,false)
}

// Reuse positions and colours already resident on the card. Tiny bevels
// project to well under a pixel in the rippled water, so a second index
// joins the outermost points of each rounded stone or metal casting.
const corners=new WeakMap()
export function outline(fine,box){
  if(corners.has(fine))return corners.get(fine)
  const p=fine.attributes.position,b=box.attributes.position
  const index=[]
  for(let n of box.index.array){
    const x=b.getX(n),y=b.getY(n),z=b.getZ(n)
    let closest=-Infinity,k=0
    for(let j=0;j<p.count;j++){
      const f=p.getX(j)*x+p.getY(j)*y+p.getZ(j)*z
      if(f>closest){closest=f;k=j}
    }
    index.push(k)
  }
  corners.set(fine,index)
  return index
}
export function simplerIndex(target,spans){
  const original=target.index.array,cut=[]
  let i=0
  for(const [from,end,start,subset] of spans){
    while(i<from)cut.push(original[i++])
    for(let k=0;k<subset.length;k++)cut.push(start+subset[k])
    i=end
  }
  while(i<original.length)cut.push(original[i++])
  if(cut.length>original.length*.94)return
  const other=new target.constructor()
  for(const k in target.attributes)other.setAttribute(k,target.attributes[k])
  other.setIndex(cut)
  return other
}

import {hardwareIndex,atWindow} from './projection.js'
import {Bake,group} from './forms.js'
import * as T from 'three'

// A small-screen version of the rigid accessories is baked alongside the full
// geometry. Keep the material and skeletal parent, downsample the profile and
// suppress sub-pixel fasteners. This also lightens the reflection and shadow.
function sparse(g){
  const grid=g.userData.grid
  if(!grid)return g
  if(g.userData.lighter)return g.userData.lighter
  const [cols,rows,stepX,stepY,flip]=grid,index=[]
  for(let i=0;i<rows;i+=stepY)for(let j=0;j<cols;j+=stepX){
    const n=i*(cols+1)+j,dx=Math.min(stepX,cols-j),dy=(cols+1)*Math.min(rows-i,stepY)
    if(flip)index.push(n,n+dy,n+dx,n+dx,n+dy,n+dx+dy)
    else index.push(n,n+dx,n+dy,n+dx,n+dy+dx,n+dy)
  }
  const coarse=new T.BufferGeometry()
  for(let [k,v] of Object.entries(g.attributes))coarse.setAttribute(k,v)
  coarse.setIndex(index)
  g.userData.lighter=coarse
  return coarse
}
function reduce(g){
  if(typeof g!=='string')return sparse(g)
  const [key,n,a]=g.split('_')
  switch(key){
    case 'orb':return n>32?'orb_22_15':'orb_9_6'
    case 'pipe':return n>20?'pipe_14':'pipe_6'
    case 'crown':return 'crown_20_'+a+'_4'
    case 'cap':return 'tile'
    case 'tile':return 'cube'
  }
  return g
}
export class Hardware extends Bake{
  constructor(world){
    super(world.m)
    this.small=new Bake(world.m)
    this.detail=world.detail
    this.runner=hardwareIndex
  }
  add(...args){
    super.add(...args)
    const [g,key,,,,,x=1,y=1,z=1]=args
    if(this.runner===atWindow&&(key==='cloth'||key==='floret'))return
    if(Math.max(x,y,z)<.051)return
    args[0]=reduce(g)
    this.small.add(...args)
  }
  flush(parent){
    const start=parent.children.length
    super.flush(parent)
    const other=group()
    this.small.flush(other)
    const keys=new Map(other.children.map(item=>[item.material,item.geometry]))
    for(let item of parent.children.slice(start)){
      const analog=keys.get(item.material)
      if(analog)this.detail.add(item,analog)
      else if(item.geometry.travel&&(item.name==='floret'||item.name==='cloth'))this.detail.add(item,item.geometry.travel)
      else this.detail.hide.push(item)
    }
  }
}

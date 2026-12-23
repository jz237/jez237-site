// Annotate real projected directions without hiding another light.
// A tightly merged image gets a single label. Give resolved neighbours
// their own labels and short, nonintersecting leaders where possible.
export function identify(points,width,height,top,bottom,font,selected){
  const clusters=[]
  for(const p of points){
    const x=p.x*width,y=p.y*height
    const group=clusters.find(g=>Math.hypot(g.x-x,g.y-y)<font*.76)
    if(group){
      group.ids.push(p.id)
      group.x+=(x-group.x)/group.ids.length
      group.y+=(y-group.y)/group.ids.length
      group.radius=Math.max(group.radius,Math.hypot(group.x-x,group.y-y))
    }else clusters.push({x,y,ids:[p.id],radius:0})
  }
  const occupied=points.map(p=>({x:p.x*width,y:p.y*height,w:font*.72,h:font*.72}))
  const labels=[]
  for(const {x,y,ids,radius} of clusters){
    const short=ids.length>2&&ids.at(-1)-ids[0]+1===ids.length
    const label=short?ids[0]+'–'+ids.at(-1):ids.join('·')
    const w=(label.length*.32+.45)*font,h=font*.85
    let best=Infinity,place
    const prefer=x<width/2?-1:1
    for(const d of [1.69,2.61,3.76,5.1,6.4]){
      for(const k of [0,2,-2,-1,1,-3,3,4]){
        const a=k*Math.PI/4,dx=prefer*Math.cos(a),dy=Math.sin(a)
        const tip=font*d+radius
        const X=x+(tip+w*.64)*dx,Y=y+tip*dy
        const candidate={x:X,y:Y,w:w+2,h:h+1}
        const cost=d+.17*Math.abs(k)
        if(cost>=best||X-w<5||X+w>width-5||Y-h<top+3||Y+h>bottom-3)continue
        if(occupied.some(o=>Math.abs(o.x-X)<o.w+w&&Math.abs(o.y-Y)<o.h+h))continue
        // Reject a leader that would pass through a different source.
        const vx=X-x,vy=Y-y
        if(points.some(p=>{
          if(ids.includes(p.id))return false
          const dx=p.x*width-x,dy=p.y*height-y
          const s=Math.max(0,Math.min(1,(dx*vx+dy*vy)/(vx*vx+vy*vy)))
          return Math.hypot(dx-s*vx,dy-s*vy)<font*.74
        }))continue
        best=cost
        place=candidate
      }
    }
    if(!place)continue
    occupied.push(place)
    const dx=place.x-x,dy=place.y-y
    const length=Math.hypot(dx,dy),theta=Math.atan2(dy,dx)
    labels.push({label,x,y,left:place.x,top:place.y,theta,length,active:ids.includes(selected)})
  }
  return labels
}
export function tags(labels){
  return labels.map(l=>'<i style="left:'+l.x+'px;top:'+l.y+'px;width:'+l.length+'px;transform:rotate('+l.theta+'rad)"></i>'+
    '<b class="tag'+(l.active?' selected':'')+'" style="left:'+l.left+'px;top:'+l.top+'px"><span>'+l.label+'</span></b>').join('')
}

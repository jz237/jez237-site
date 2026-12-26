import {readFileSync} from 'node:fs'
const [track='16-before',mode='desktop-modern-macro']=process.argv.slice(2)
const {origin,frames,system,active=[]}=JSON.parse(readFileSync('qa/rounds/'+track+'/'+mode+'/observe.json'))
const norm=a=>{let b=a.slice().sort((a,b)=>a-b);return [b.length,...[.5,.95,.99,1].map(f=>b.length?+b[Math.floor(f*(b.length-1))].toFixed(2):null),a.filter(a=>a>50).length].join(' ')}
let work=[],j=0,h=0,names=new Set()
for(let i=1;i<frames.length;i++){
 const [a,b,d,phase,x,era,q,g,t,p,c,f,back,passes]=frames[i]
 while(j<system.length-1&&system[j][0]<origin+a)j++
 while(h<active.length-1&&active[h][0]<origin+a)h++
 const [l,m]=frames[i-1]
 const key=passes.map(w=>w[0])
 let info={cores:active[h]?.[1],load:system[j][1],sub:a-l,display:b-m,delay:b-a,cpu:d,back,draws:c,tri:f,mem:g,late:g-frames[i-1][7],programs:p,textures:t}
 for(let [name,dn] of passes){info[name]=dn;names.add(name)}
 if(phase!=='start')work.push({x,phase,era,q,sec:a/1000,...info})
}
console.log('count | p50 p95 p99 max | >50')
for(let n of ['load','cores','sub','display','delay','cpu','back','draws','tri','mem','late','programs','textures',...names]){
 console.log(n,norm(work.filter(a=>a[n]!=null).map(a=>a[n])))
}
console.log('first',work[0]?.mem,work[0]?.programs,work[0]?.textures)
for(let item of ['sub','display','cpu'])for(let flag of [true,false]){
 const k=work.filter(x=>(x.load>80)===flag)
 console.log(item,flag?'busy':'other',norm(k.map(z=>z[item])))
}
for(let a of work.filter((a,i)=>!i||a.q!==work[i-1].q))console.log('quality',a.sec,a.phase,a.x,a.q)
for(let a of work.slice().sort((a,b)=>b.display-a.display).slice(0,10))console.log('late',a.phase,a.x,a.load,a.cores,+a.display.toFixed(1),a.late,a.back,a.update,a.renderReflection,a.renderMain,a.expose,a.renderFilm)

// Save a blind draw before starting the browser. Keep it on retries.
import {randomInt} from 'node:crypto'
import {resolve} from 'node:path'
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {evidence,dist} from './browser.mjs'
import {take} from './stills.mjs'
const build=readFileSync(resolve(dist,'index.html'),'utf8').match(/data-build="(\w+)"/)[1]
const name=process.argv[2]||build
const folder=resolve(evidence,name)
mkdirSync(folder,{recursive:true})
const file=resolve(folder,'first-five.json')
if(!existsSync(file)){
  const seed=process.argv[3]?Number(process.argv[3]):randomInt(1,2**32)
  let state=seed>>>0
  function draw(){
    state^=state<<13;state^=state>>>17;state^=state<<5
    return (state>>>0)/2**32
  }
  const choices={}
  for(let i=1;i<=5;i++){
    const t=720*draw(),yaw=360*draw()-180,pitch=Math.asin(2*draw()-1)*180/Math.PI
    choices['draw-'+i]={mode:'film',t,view:[yaw,pitch,66,0]}
  }
  writeFileSync(file,JSON.stringify({build,seed,sampler:'xorshift32, time uniform over 720 s, uniform solid angle, 66° vertical',choices},null,2),{flag:'wx'})
}
const {seed,choices}=JSON.parse(readFileSync(file))
console.log('First five',seed,choices)
const shots={}
for(const r of [10,3,1.6,1,.5])for(const view of ['in','around','out'])shots['r'+r+'-'+view]={r,view}
Object.assign(shots,{companion:{r:1.6,view:'lamp'},macro:{r:1.6,view:[-85.03,-5.6,13.25,0]},
  hinge:{r:1.6,view:'hinge'},bent:{mode:'film',t:28},far:{mode:'film',t:116},after:{mode:'film',t:128,w:1152,h:648},
  skim:{mode:'film',t:169},granules:{mode:'film',t:184},seven:{mode:'film',t:415},
  one:{mode:'film',t:420},outbound:{mode:'film',t:472},inside:{mode:'film',t:586},
  aroundHero:{r:1.6,view:[-64,5,73,-5],w:1680,h:1050},
  galaxyHero:{mode:'film',t:116,w:1680,h:1050},
  shadowHero:{r:1.6,view:[-12,3,107,-9],w:1680,h:1050},
  propHero:{r:1.19,view:[-71,4,58,-4],w:1680,h:1050},
  clockHero:{mode:'film',t:28,w:1680,h:1050},
  tide:{mode:'tide',t:103},...choices})
await take(name+'/views',shots,{w:1920,h:1080,quality:'hd'})

// Build the review sheets from the stored frames, never from the live DOM.
// Earlier releases are explicit inputs. The disk comparison uses
// the same camera pose, projection time, field of view and image size.
import {readFileSync,writeFileSync,copyFileSync,mkdirSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {createHash} from 'node:crypto'
import {chromium} from 'playwright-core'
import {evidence,project} from './browser.mjs'
import {sheet} from './sheet.mjs'
import sharp from 'sharp'
const folder=resolve(evidence,process.argv[2])
const frames=resolve(folder,'views')
const meta=JSON.parse(readFileSync(resolve(frames,'bookmarks.json')))
const build=meta.build
const {seed}=JSON.parse(readFileSync(resolve(folder,'first-five.json')))
const before=resolve(folder,'previous-disk.png')
const old='41b3d2d0820f'
if(!existsSync(before)){
  const src=resolve(evidence,process.argv[3]||old+'/views/skim.png')
  copyFileSync(src,before)
}
const draw=meta.results.find(x=>x.id==='draw-2')
const stamp=t=>[Math.floor(t/60),Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':')
const refs=[
 ['r1.6-in','IN','07:00','At the crossing the shadow covers 15% of the sky.'],
 ['r1.6-around','AROUND','07:00','The disk turns into a ribbon beside the lantern.'],
 ['r1.6-out','OUT','07:00','Light from straight behind arrives at 0.476× its emitted frequency.'],
 ['macro','LANTERN 8','MACRO','The stamp, brass collar and reflection in the lower glass.'],
 ['../previous-disk','DISK  /  BEFORE','02:49','Fine filaments wrap around the disk in the first release.'],
 ['skim','DISK  /  AFTER','02:49','Raised ridges cast shadows beneath two twisting arches.'],
 ['draw-2','BLIND VIEW  02 / 05',stamp(draw.t),'The sparsest view looks across the stellar pole at r = '+draw.r.toFixed(2)+'.'],
 ['clocks','TWO CLOCKS','00:40','The station still sees light sent well outside the horizon.']
]
const second='5d0edbb3b7e8'
const previous=resolve(folder,'previous-underside.png')
if(process.argv[4])copyFileSync(resolve(evidence,process.argv[4]),previous)
if(existsSync(previous)){
  refs.push(['../previous-underside','UNDERSIDE  /  BEFORE','10:10.58','The third random view in the second edition showed isolated stripes.'],
    ['underside','UNDERSIDE  /  AFTER','10:10.58','At the same angle the lower surface resolves into folds.'])
}
const images=resolve(folder,'images/images.json')
if(existsSync(images)){
  if(JSON.parse(readFileSync(images)).build!==build)throw Error('Mismatched optics build')
  refs.push(['../images/fifth-four','FOUR CROSSINGS','CENTRE CROP','Diagnostic with only the first four crossings.'],
    ['../images/fifth','FIVE CROSSINGS','CENTRE CROP','A thin line separates from the bright edge at the centre.'])
}
const file=id=>resolve(frames,id+'.png')
const hash=f=>createHash('sha256').update(readFileSync(f)).digest('hex')
const crops={
  rim:['r1.6-around',1192,300],ring:['far',398,231],filament:['skim',806,332],brass:['macro',683,415]
}
const dir=resolve(folder,'crops')
mkdirSync(dir,{recursive:true})
for(const [id,[src,left,top]] of Object.entries(crops)){
  await sharp(file(src)).extract({left,top,width:576,height:360}).png().toFile(resolve(dir,id+'.png'))
}
await sheet(dir,Object.keys(crops).map(k=>[k+'.png',k+'   /   100%']),576,2,'index.jpg',360)
await sheet(folder,[10,3,1.6,1,.5].flatMap(r=>['in','around','out'].map(v=>['views/r'+r+'-'+v+'.png','r = '+r+'     '+v.toUpperCase()])),640,3,'Sightlines.jpg')
await sheet(folder,[1,2,3,4,5].map(n=>{
  const b=meta.results.find(d=>d.id==='draw-'+n)
  return ['views/'+b.id+'.png','0'+n+'   '+b.t.toFixed(3)+' s  /  '+b.view[0].toFixed(2)+'°  '+b.view[1].toFixed(2)+'°']
}),640,2,'Blind views.jpg')
const font=(name,file)=>'@font-face{font-family:'+name+';src:url(data:font/woff2;base64,'+readFileSync(resolve(project,'assets',file+'.woff2')).toString('base64')+') format("woff2")}'
const cards=[]
for(const [id,label,time,caption] of refs){
  const image=sharp(file(id))
  const img=await (id.startsWith('../images/fifth')?
    image.extract({left:864,top:486,width:192,height:108}).resize(1152,648,{kernel:'nearest'}):
    image.resize(1152,648,{fit:'contain'})).png().toBuffer()
  cards.push('<figure><img width="1152" height="648" src="data:image/png;base64,'+img.toString('base64')+'"><figcaption><strong>'+label+'</strong><time>'+time+'</time></figcaption><p>'+caption+'</p></figure>')
}
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><style>
${font('Garamond','garamond')}${font('Mono','plex')}${font('Text','manrope')}
* {box-sizing:border-box;margin:0}
body {width:2500px;padding:75px 82px 52px;background:#090a0d;color:#f7f0e6;font:28px Text}
header,footer,figcaption {display:flex;align-items:baseline;justify-content:space-between}
header {border-bottom:1px solid #494542;margin-bottom:48px;padding-bottom:31px;align-items:center}
h1 {font:124px/.95 Garamond;letter-spacing:9px}
aside {text-align:right;line-height:1.85}
aside,footer,time {font:24px/1.68 Mono;letter-spacing:1px;color:#bcafa0}
header b {font:26px Mono;letter-spacing:3px;color:#e2c899}
main{display:grid;grid-template-columns:1152px 1152px;gap:49px 32px}
img{display:block;background:#030405;outline:1px solid #22222a}
figcaption {padding:21px 0 7px;line-height:1}
strong {font:600 31px Text;letter-spacing:3.3px}
time{color:#d8b980}
p{color:#cfccca;font-size:27px;line-height:1.46}
footer{border-top:1px solid #494542;margin-top:46px;padding-top:30px}
</style><header><h1>EVENT HORIZON</h1>
<aside><b>LIGHT AT THE HORIZON</b><br>74.4 MILLION SOLAR MASSES &nbsp; / &nbsp; SPIN 0.8</aside></header>
<main>${cards.join('')}</main>
<footer><span>JEZ237 &nbsp; / &nbsp; WEBGL 2 &nbsp; / &nbsp; BUILD ${build}</span><span>BEFORE &nbsp; ${old}${existsSync(previous)?' &nbsp; / &nbsp; '+second:''} &nbsp; · &nbsp; SEED &nbsp; ${seed}</span></footer></html>`
const browser=await chromium.launch({channel:process.env.BROWSER||'chrome',headless:true,args:['--disable-gpu']})
try{
  const page=await browser.newPage({viewport:{width:2500,height:1200}})
  await page.setContent(html)
  await page.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images,i=>i.decode()))})
  const content=await page.evaluate(()=>({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,lines:Array.from(document.querySelectorAll('p'),e=>Math.round(e.getBoundingClientRect().height/39.42))}))
  if(content.width!==2500||content.lines.some(n=>n>1))throw Error(JSON.stringify(content))
  const shot=await page.screenshot({fullPage:true})
  await sharp(shot).jpeg({quality:97,chromaSubsampling:'4:4:4'}).toFile(resolve(folder,'Event Horizon - Contact sheet.jpg'))
  await sharp(shot).resize(1040).jpeg({quality:92,chromaSubsampling:'4:4:4'}).toFile(resolve(folder,'sheet-preview.jpg'))
  const manifest={build,seed,content,crops,frames:refs.map(([id,label,time])=>({id,label,time,build:id==='../previous-disk'?old:id==='../previous-underside'?second:build,sha256:hash(file(id))}))}
  writeFileSync(resolve(folder,'contact.json'),JSON.stringify(manifest,null,2))
  console.log(content)
}finally{await browser.close()}

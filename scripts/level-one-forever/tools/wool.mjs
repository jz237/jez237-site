// Generate a tileable tangent-space height and reflectance study. Each pass
// beds longer staples under shorter wool, then raises a few loose ends.
// The release build consumes the baked WebP. Only regeneration needs FFmpeg.
import {execFileSync} from 'node:child_process'
import {seedRandom} from '../source/world.js'
import {existsSync,mkdirSync,writeFileSync} from 'node:fs'
import {dirname} from 'node:path'
const w=1280,h=1024,raw=new Float32Array(w*h).fill(.173)
const random=seedRandom(831),tau=2*Math.PI
const {sin,cos,sqrt,max,min,floor}=Math
for(let pass=0;pass<4;pass++){
  const count=[490,435,321,175][pass]
  for(let i=0;i<count;i++){
    const x0=floor(random()*w),y=random()*h
    const len=floor(59+w*(.25+.97*random())*(1-pass*.226))
    const thickness=(1.45+random()*4.6)*(1-pass*.142)
    const bend=(.5+random()**2)*(pass===3?47:8)
    const a=random()*tau,b=random()*tau,c=random()*tau
    const tint=[.13,.19,.32,.47][pass]+random()*.29
    const drift=(random()-.5)*(pass===3?.48:.116)
    const speed=.008+random()*.036
    for(let j=0;j<len;j++){
      const x=(x0+j)%w,t=j/len,e=tau*x/w
      const winding=y+.58*sin(e*27+c)+2.14*sin(e*7+b)+bend*(.47*sin(e*3+a)+.43*cos(j*speed*.32+c))+.94*sin(j*speed+a)+j*drift
      const r=max(.11,thickness*min(1,19*t,13*(1-t))*(1+.067*cos(j*speed+b)))
      const high=tint+.062*sin((j*.13)+a)+.069*sin(t*34+b)+.033*sin(j*.71+c)
      for(let k=floor(winding-r-1);k<=winding+r+1;k++){
        const at=((k+h*2)%h)*w+x
        const edge=(winding-k)/r
        let f=raw[at]
        const shade=high+.166*sqrt(max(0,1-edge*edge))+.103*edge+.03*(random()-.5)
        const coverage=min(1,max(0,r-.0-Math.abs(k-winding)+.43))
        f*=1-.243*max(0,1-Math.abs(edge)*.51)
        raw[at]=f+(shade-f)*coverage
      }
    }
  }
}
const bytes=Uint8Array.from(raw,v=>Math.round(255*min(1,max(0,v))))
const webp=execFileSync('ffmpeg',['-v','error','-f','rawvideo','-pix_fmt','gray','-s',w+'x'+h,'-i','pipe:0',
  '-frames:v','1','-c:v','libwebp','-quality','91','-compression_level','6','-f','webp','pipe:1'],{input:bytes,maxBuffer:4194304})
const file=process.argv[2]||(existsSync('assets/graphics')?'assets/graphics/spindle.webp':'qa/spindle.webp')
mkdirSync(dirname(file),{recursive:true})
writeFileSync(file,webp)
console.log(w,h,webp.length)

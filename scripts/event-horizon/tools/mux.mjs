// Make the 60-second judge's copy from one continuous browser capture.
// Preserve irregular screen presentation times. No synthetic image interpolation.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {evidence} from './browser.mjs'
const dir=resolve(evidence,process.argv[2]||'clip')
const json=file=>JSON.parse(readFileSync(resolve(dir,file+'.json')))
const {t0,start,stop,config,build}=json('run'),frames=json('frames')
assert(config.record&&config.clip&&config.audio&&start<390&&stop>450)
const from=t0/1000+390-start,to=from+60
const i=frames.findLastIndex(f=>f.time<=from)
const j=frames.findIndex(f=>f.time>=to)
assert(i>=0&&j>i)
const rows=frames.slice(i,j+1),dt=[]
const lines=['ffconcat version 1.0']
for(const [k,f] of rows.entries()){
  assert(/^frames\/[0-9]+\.jpg$/.test(f.file))
  const duration=k===rows.length-1?.05:rows[k+1].time-Math.max(f.time,from)
  if(k!==rows.length-1)dt.push(duration)
  lines.push("file '"+f.file+"'","option framerate 1000","duration "+duration.toFixed(6))
}
writeFileSync(resolve(dir,'clip.ffconcat'),lines.join('\n')+'\n')
const name='Event Horizon - The Crossing.mp4'
const options={cwd:dir,encoding:'utf8'}
execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i','clip.ffconcat',
  '-ss',String(390-start),'-i','mix.webm','-map','0:v:0','-map','1:a:0','-vf','fps=60,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
  '-t','60','-c:v','libx264','-threads','12','-crf','15','-preset','fast','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
  '-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart','-metadata','title=Event Horizon · The crossing',
  '-metadata','comment=Live screen and audio, build '+build+', film 06:30–07:30. Real time.',name],options)
const probed=JSON.parse(execFileSync('ffprobe',['-loglevel','error','-of','json','-show_streams','-show_format',name],options))
const video=probed.streams.find(s=>s.codec_type==='video'),audio=probed.streams.find(s=>s.codec_type==='audio')
const timing={build,start:390,stop:450,first:rows[0].file,last:rows.at(-1).file,compositorFrames:dt.length,
  fps:dt.length/60,maxInterval:Math.max(...dt),over50ms:dt.filter(x=>x>.0501).length,
  videoSeconds:+video.duration,audioSeconds:+audio.duration,frameCount:+video.nb_frames,resolution:[video.width,video.height],bytes:+probed.format.size}
writeFileSync(resolve(dir,'recording.json'),JSON.stringify({timing,probed},null,2))
console.log(timing)
assert.equal(timing.frameCount,3600)
assert(Math.abs(timing.audioSeconds-60)<.01)
assert.equal(timing.videoSeconds,60)

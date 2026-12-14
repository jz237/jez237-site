// Render a portable chaptered listening copy from qa/audio.mjs's stereo mix.
import {execFileSync as exec} from 'node:child_process';
import {readFileSync as read,writeFileSync as write,statSync as stat} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const opt=JSON.parse(process.argv[2]||'{}');
const root=resolve(opt.dir||'qa/audio'),source=root+'/mix.wav';
const out=resolve(opt.out||root+'/The-Impossible-Aquarium.mp3');
const cover=resolve(opt.cover||'qa/Captures/09-the-gallery.jpg');
globalThis.location={search:opt.short?'?cut=short':''};
const chapters=(await import('../src/programme.js')).chapters.map(([cue,title])=>({cue,title}));
const summary=f=>JSON.parse(exec('ffprobe',['-v','error','-show_format','-show_chapters','-show_streams','-print_format','json',f],{encoding:'utf8'}));
function measure(file){
 const result=exec('ffmpeg',['-v','error','-nostats','-hide_banner','-i',file,'-vn','-af','ebur128=metadata=1:peak=true:framelog=verbose,ametadata=print:file=-','-f','null','-'],{encoding:'utf8',maxBuffer:64000000});
 function metric(key){
   const found=result.matchAll(new RegExp('lavfi.r128.'+key+'=(-?[.0-9]+)','g'));
   return +Array.from(found).at(-1)[1];
 }
 let peak=Math.max(metric('true_peak'),1e-12);
 return {lufs:+metric('I').toFixed(2),lra:+metric('LRA').toFixed(2),peak:+(20*Math.log10(peak)).toFixed(2)};
}
let base=summary(source);
assert(base.streams[0].sample_rate==='48000'&&base.streams[0].channels===2);
const total=Number(base.format.duration);
const content=chapters.filter(a=>a.cue<total).map((cap,i)=>[
 '[CHAPTER]','TIMEBASE=1/1000','START='+cap.cue*1000,'END='+Math.min(total,chapters[i+1]?.cue??total)*1000,'title='+cap.title
].join('\n')).join('\n');
const metadata=root+'/chapters.ffmeta';
write(metadata,[';FFMETADATA1','title=The Impossible Aquarium','album=The Impossible Aquarium','genre=Ambient','comment=Original Web Audio film mix • jez237.com/demos/impossible-aquarium/',content].join('\n')+'\n');
const original=measure(source);
let gain=Math.min(8.5,Math.floor(10*(-1.85-original.peak))/10,Math.round((-19-original.lufs)*10)/10);
const endFade=Math.min(total*.3,5.5);
let check;
for(let i=0;i<3;i++){
 console.log('Original',original,'Gain',gain);
 exec('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',source,'-i',cover,'-f','ffmetadata','-i',metadata,
  '-map','0:a:0','-map','1:v:0','-map_chapters','2','-map_metadata','2','-disposition:v:0','attached_pic',
  '-af','volume='+gain+'dB,afade=t=out:st='+(total-endFade)+':d='+endFade+':curve=qsin',
  '-codec:a','libmp3lame','-q:a','0','-c:v','copy','-id3v2_version','3','-metadata:s:v','title=Gallery',
  '-metadata:s:v','comment=Cover (front)',out]);
 check=measure(out);
 if(check.peak<=-1.45)break;
 gain=Math.floor((gain-check.peak-1.87)*10)/10;
}
let data=summary(out);
const result={...check,source:original,gain,seconds:Number(data.format.duration),bytes:stat(out).size,channels:data.streams[0].channels,
 rate:data.streams[0].sample_rate,cover:data.streams[1].disposition.attached_pic,
 chapters:data.chapters.map(c=>[Number(c.start_time),c.tags.title])};
console.log(result);
assert(check.peak< -1.3&&check.lufs>-40&&result.cover&&result.channels===2&&result.rate==='48000');
assert(Math.abs(result.seconds-total)<.08);
assert.deepEqual(result.chapters,chapters.filter(a=>a.cue<total).map(a=>[a.cue,a.title]));
write(opt.report||root+'/mp3.json',JSON.stringify(result,null,2));

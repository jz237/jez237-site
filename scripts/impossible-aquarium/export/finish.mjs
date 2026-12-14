// Join the independently checked segments and encode the stereo mix only once.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {execFileSync as exec} from 'node:child_process';
import assert from 'node:assert/strict';
const o=JSON.parse(process.argv[2]||'{}');
const dir=resolve(o.dir||'qa/video'),audioDir=resolve(o.sound||'qa/audio');
const samples=JSON.parse(readFileSync(dir+'/stats.json'));
const end=samples.settings.short?600:1800;
const duration=samples.settings.duration||end,limit=duration/10,trial=duration<end;
assert(Number.isInteger(limit)&&samples.frames===duration*60,'The frame export is incomplete.');
const target=dir+(trial?'/preview':'/film')+'.mp4';
const audio=audioDir+'/mix.wav';
const track=JSON.parse(readFileSync(audioDir+'/mp3.json'));
assert(track.chapters.length===(end===600?8:18),'Choose the stereo mix for this cut.');
const outMeta=dir+'/film.ffmeta';
const tempList=dir+'/chapters.ffconcat';
const txt=(tool,argv)=>exec(tool,argv,{encoding:'utf8',maxBuffer:64000000});
const probe=f=>JSON.parse(txt('ffprobe',['-v','error','-print_format','json','-show_streams','-show_format','-show_chapters',f]));
const num=i=>String(i).padStart(3,'0');
const start=samples.start;
assert(samples.version&&samples.F===60&&start>=0&&start+duration<=end&&!samples.errors.length);
if(samples.duplicates)console.warn(samples.duplicates,'pairs of source frames were identical. Review the output for freezes.');
const segments=[];
for(let j=0;j<limit;j++){
 const path='part-'+num(j)+'.mp4';
 const stats=probe(dir+'/'+path);
 const [stream]=stats.streams;
 assert(stream.width===1920&&stream.height===1080&&stream.codec_name==='h264'&&stream.r_frame_rate==='60/1');
 assert(+stream.nb_frames===600&&+stream.duration===10,'Wrong duration for '+path);
 segments.push("file '"+path+"'\nduration 10.000000");
}
writeFileSync(tempList,'ffconcat version 1.0\n'+segments.join('\n')+'\n');
const chapters=track.chapters.filter((c,i)=>c[0]<start+duration&&(track.chapters[i+1]?.[0]??end)>start)
 .map(([t,title])=>[Math.max(0,t-start),title]);
const tags=chapters.map(([s,t],i)=>'[CHAPTER]\nTIMEBASE=1/1000\nSTART='+(s*1000)+'\nEND='+((chapters[i+1]?.[0]??duration)*1000)+'\ntitle='+t);
writeFileSync(outMeta,[';FFMETADATA1','title=The Impossible Aquarium','genre=Ambient','comment=From the interactive film at https://jez237.com/demos/impossible-aquarium/',...tags].join('\n')+'\n');
const fade=Math.min(duration*.125,5.5);
console.log('Writing',target,chapters.length,'chapters');
exec('ffmpeg',['-v','error','-xerror','-nostdin','-y','-f','concat','-safe','1','-i',tempList,'-ss',String(start),'-i',audio,'-f','ffmetadata','-i',outMeta,
 '-map','0:v:0','-map','1:a:0','-map_chapters','2','-map_metadata','2','-c:v','copy',
 '-af','atrim=duration='+duration+',asetpts=PTS-STARTPTS,volume='+track.gain+'dB,'+(start?'afade=t=in:st=0:d=0.39,':'')+'afade=t=out:st='+(duration-fade)+':d='+fade+':curve=qsin','-c:a','aac','-b:a','256k',
 '-metadata:s:a:0','title=Original stereo mix','-metadata:s:a:0','language=und','-metadata:s:v:0','title=The Impossible Aquarium',
 '-movflags','+faststart','-video_track_timescale','15360',target]);
const stats=probe(target),v=stats.streams.find(s=>s.codec_type==='video'),a=stats.streams.find(s=>s.codec_type==='audio');
const r={chapters:stats.chapters.map(c=>[+c.start_time,c.tags.title]),seconds:+stats.format.duration,videoDuration:+v.duration,audioDuration:+a.duration,bytes:+stats.format.size,
   fps:v.r_frame_rate,frames:+v.nb_frames,videoStart:+v.start_time,audioStart:+a.start_time,width:v.width,height:v.height,color:v.color_space,pix:v.pix_fmt,rate:Math.round(stats.format.bit_rate/1e3),
   codec:v.codec_name,level:v.level,audio:a.codec_name,channels:a.channels,frequency:+a.sample_rate,videoTimeBase:v.time_base};
console.log(r);
assert.deepEqual(r.chapters,chapters);
assert(r.codec==='h264'&&r.width===1920&&r.height===1080&&r.fps==='60/1'&&r.frames===duration*60&&r.pix==='yuv420p'&&r.color==='bt709');
assert(r.audio==='aac'&&r.channels===2&&r.frequency===48000);
assert(r.videoStart===0&&r.audioStart===0&&r.seconds===duration&&r.videoDuration===duration&&r.audioDuration===duration);
const pkt=JSON.parse(txt('ffprobe',['-v','error','-select_streams','v:0','-show_entries','packet=pts,duration,flags','-of','json',target])).packets;
pkt.sort((a,b)=>a.pts-b.pts);
const timescale=+v.time_base.split('/')[1];
const pts=timescale/60;
assert.equal(pkt.length,r.frames);
let keys=0;
for(let j=0;j<pkt.length;j++){
 assert.equal(pkt[j].pts,j*pts,'timestamp for frame '+j);assert.equal(pkt[j].duration,pts);
 if(pkt[j].flags.includes('K'))keys++;
}
r.keyframes=keys;r.frameTiming='continuous';
console.log('Continuous timestamps and durations for all',pkt.length,'frames.',keys,'keyframes');
const sound=txt('ffmpeg',['-v','error','-nostats','-i',target,'-vn','-af','ebur128=metadata=1:peak=true:framelog=verbose,ametadata=print:file=-','-f','null','-']);
function metric(key){return +Array.from(sound.matchAll(new RegExp('lavfi.r128.'+key+'=(-?[.0-9]+)','g'))).at(-1)[1]}
r.lufs=+metric('I').toFixed(2);r.truePeak=+(20*Math.log10(metric('true_peak'))).toFixed(2);
console.log('LUFS',r.lufs,'Peak',r.truePeak,'dBTP');
assert(r.truePeak< -1.0&&r.lufs> -37&&r.lufs<-13);
writeFileSync(dir+(trial?'/preview':'/film')+'.json',JSON.stringify(r,null,2));

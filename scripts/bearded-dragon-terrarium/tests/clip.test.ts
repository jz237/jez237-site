import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {mp4,type Film,type Piece} from '../lib/Mp4';
import {layOut,type Heard,type Mark} from '../lib/SoundTrack';
import {LAST,Store,filmSize,fit} from '../lib/Reel';
import {Clip,Leisure} from '../lib/Clip';
import {AdaptiveQuality} from '../lib/AdaptiveQuality';
import {mulberry32} from '../lib/Textures';

/** The boxes of a file by their path, read by the rules of the format and not by the writer's. */
function boxes(file:Uint8Array){
  const view=new DataView(file.buffer,file.byteOffset,file.byteLength),out:{path:string;at:number;end:number}[]=[],inner=new Set(['moov','trak','edts','mdia','minf','stbl','dinf']);
  const walk=(at:number,end:number,above:string)=>{while(at<end){
    const size=view.getUint32(at),type=String.fromCharCode(...file.subarray(at+4,at+8));assert.ok(size>=8&&at+size<=end,`${above}${type} runs over its place`);
    out.push({path:above+type,at:at+8,end:at+size});if(inner.has(type))walk(at+8,at+size,above+type+'/');at+=size;}assert.equal(at,end);};
  walk(0,file.length,'');
  const all=(p:string)=>out.filter(b=>b.path===p),u32=(at:number)=>view.getUint32(at);
  /** The samples of a track as a player finds them: where, how long, when. */
  const samples=(n:number)=>{
    const of=(name:string)=>out.filter(b=>b.path==='moov/trak/mdia/minf/stbl/'+name&&b.at>all('moov/trak')[n].at&&b.end<=all('moov/trak')[n].end)[0]?.at;
    const sizes=of('stsz'),offsets=of('stco'),chunks=of('stsc'),times=of('stts'),shifts=of('ctts'),count=u32(sizes+8),result:{data:Uint8Array;decoded:number;shown:number;lasts:number}[]=[];
    const spans:number[]=[],late:number[]=[];for(let i=0;i<u32(times+4);i++)for(let k=0;k<u32(times+8+i*8);k++)spans.push(u32(times+12+i*8));
    if(shifts)for(let i=0;i<u32(shifts+4);i++)for(let k=0;k<u32(shifts+8+i*8);k++)late.push(u32(shifts+12+i*8));
    let t=0;for(let c=1;c<=u32(offsets+4);c++){
      let per=0;for(let i=0;i<u32(chunks+4);i++)if(u32(chunks+8+i*12)<=c)per=u32(chunks+12+i*12);
      let at=u32(offsets+4+c*4);for(let k=0;k<per;k++){const i=result.length,size=u32(sizes+12+i*4);result.push({data:file.subarray(at,at+size),decoded:t,shown:t+(late[i]??0),lasts:spans[i]});at+=size;t+=spans[i];}}
    assert.equal(result.length,count);assert.equal(spans.length,count);return result;};
  return {out,all,u32,samples};
}
const piece=(i:number,at:number,key:boolean,size=20+i*7%60):Piece=>({data:new Uint8Array(size).fill(i%251),key,at});
const plain=(pieces:Piece[],end:number):Film=>({width:1280,height:800,avcC:new Uint8Array([1,100,0,40,255,225,0,1,103,1,0,1,104]),pieces,end});

test('a film of uneven pictures: each is where the tables say, at its own time, and the front comes first',()=>{
  const r=mulberry32(5);let t=7_654_321;const pieces=Array.from({length:310},(_,i)=>piece(i,t+=Math.round(1e6/60*(1+Math.floor(r()*4))),i%30===0)),end=t+33_333;
  const packets=Array.from({length:400},(_,i)=>new Uint8Array(100+i%90).fill(255-i%200));
  const file=mp4({...plain(pieces,end),sound:{rate:48000,channels:2,config:new Uint8Array([0x11,0x90]),packets}}),{out,all,u32,samples}=boxes(file);
  assert.deepEqual(out.filter(b=>!b.path.includes('/')).map(b=>b.path),['ftyp','moov','mdat']);
  const shown=samples(0),heard=samples(1);
  shown.forEach((s,i)=>{assert.deepEqual(s.data,pieces[i].data);assert.ok(Math.abs(s.shown/90000-(pieces[i].at-pieces[0].at)/1e6)<1e-5,`picture ${i}`);});
  assert.ok(Math.abs((shown[309].decoded+shown[309].lasts)/90000-(end-pieces[0].at)/1e6)<1e-5);
  heard.forEach((s,i)=>{assert.deepEqual(s.data,packets[i]);assert.equal(s.lasts,1024);});
  const keys=all('moov/trak/mdia/minf/stbl/stss')[0].at;assert.deepEqual(Array.from({length:u32(keys+4)},(_,i)=>u32(keys+8+i*4)-1),pieces.flatMap((p,i)=>p.key?[i]:[]));
  assert.equal(all('moov/trak/mdia/minf/stbl/ctts').length,0);
  // What is heard with a picture lies near it in the file.
  const place=(d:Uint8Array)=>d.byteOffset;heard.forEach((s,i)=>{const at=i*1024/48000*90000,k=shown.findIndex(x=>x.shown+x.lasts>at);if(k>=0)assert.ok(Math.abs(place(s.data)-place(shown[k].data))<16000);});
});

test('what cannot be a film is refused',()=>{
  assert.throws(()=>mp4(plain([],1)));assert.throws(()=>mp4(plain([piece(0,0,false)],1)));assert.throws(()=>mp4(plain([piece(0,5,true),piece(1,5,false)],100)));
});

// A second opinion, where there is one.
const run=(...args:string[])=>spawnSync('ffmpeg',['-v','error','-y',...args],{maxBuffer:1e9});
const none=run('-version').status!==0&&'no ffmpeg here';
test('ffmpeg finds every picture and every sample again, also when they are not decoded in the order they are shown',{skip:none},()=>{
  const dir=mkdtempSync(path.join(os.tmpdir(),'clip-')),f=(n:string)=>path.join(dir,n);
  try{for(const between of [0,2]){
    // Made elsewhere: moving pictures, and a tone that begins after half a second.
    let made=run('-f','lavfi','-i','testsrc2=s=320x208:r=30:d=4','-c:v','libx264','-bf',String(between),'-g','30','-pix_fmt','yuv420p','-bsf:v','h264_mp4toannexb','-f','h264',f('a.h264'));assert.equal(made.status,0,String(made.stderr));
    made=run('-f','lavfi','-i','sine=880:r=48000:d=4,volume=0:enable=lt(t\\,.5)','-ac','2','-c:a','aac','-f','adts',f('a.aac'));assert.equal(made.status,0,String(made.stderr));
    const raw=readFileSync(f('a.h264')),nals:Buffer[]=[];let from=-1;for(let i=0;i+3<raw.length;i++)if(!raw[i]&&!raw[i+1]&&raw[i+2]===1){if(from>=0)nals.push(raw.subarray(from,raw[i-1]?i:i-1));from=i+3;i+=2;}nals.push(raw.subarray(from));
    const kind=(n:Buffer)=>n[0]&31,sps=nals.find(n=>kind(n)===7)!,pps=nals.find(n=>kind(n)===8)!,two=(n:number)=>[n>>8,n&255];
    const avcC=new Uint8Array([1,sps[1],sps[2],sps[3],255,225,...two(sps.length),...sps,1,...two(pps.length),...pps]);
    // One slice to a picture? x264 makes several of them with many threads: those whose first number is 0 begin a new one.
    const pictures:Buffer[][]=[];for(const n of nals)if(kind(n)===5||kind(n)===1){if(n[1]&128)pictures.push([]);pictures[pictures.length-1].push(n);}
    assert.equal(pictures.length,120);
    // The times are our own, uneven ones.
    const r=mulberry32(9),times=Array.from({length:120},(_,i)=>Math.round(1e6/30*i+(r()-.5)*9000)+2e6);
    // With pictures between: I P b b P b b.
    const poc=slots(pictures.map(p=>p[0]),sps);
    const pieces=pictures.map((p,i):Piece=>({key:kind(p[0])===5,at:times[poc[i]],data:Buffer.concat(p.flatMap(n=>[Buffer.from([0,0,...two(n.length)]),n]))}));
    if(between)assert.ok(pieces.some((p,i)=>i&&p.at<pieces[i-1].at),'nothing is out of order');
    const adts=readFileSync(f('a.aac')),packets:Uint8Array[]=[];for(let at=0;at<adts.length;){const size=(adts[at+3]&3)<<11|adts[at+4]<<3|adts[at+5]>>5;packets.push(adts.subarray(at+7,at+size));at+=size;}
    writeFileSync(f('b.mp4'),mp4({width:320,height:208,avcC,pieces,end:Math.max(...times)+33333,sound:{rate:48000,channels:2,config:new Uint8Array([0x11,0x90]),packets}}));
    const sums=(file:string)=>{const p=run('-i',file,'-map','0:v','-fps_mode','passthrough','-f','framemd5','-');assert.equal(p.status,0);assert.equal(String(p.stderr),'');return p.stdout.toString().split('\n').filter(l=>l&&l[0]!=='#').map(l=>l.split(',').map(s=>s.trim()));};
    const before=sums(f('a.h264')),after=sums(f('b.mp4'));assert.equal(after.length,120);
    assert.deepEqual(after.map(l=>l[5]),before.map(l=>l[5]));
    const seen=spawnSync('ffprobe',['-v','error','-select_streams','v','-show_entries','frame=pts_time','-of','csv=p=0',f('b.mp4')]).stdout.toString().trim().split(/\s+/).map(parseFloat);
    const first=Math.min(...times);seen.forEach((t,i)=>assert.ok(Math.abs(t-(times[i]-first)/1e6)<2e-5,`picture ${i} at ${t}`));
    // The same sound to the sample as in the packets by themselves.
    const [bare,filmed]=['a.aac','b.mp4'].map(n=>{const b=run('-i',f(n),'-map','0:a','-ac','1','-f','f32le','-').stdout;return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+(b.length&~3)));});
    assert.ok(filmed.length>3.9*48000&&filmed.some(v=>Math.abs(v)>.05));const n=Math.min(bare.length,filmed.length);assert.deepEqual(filmed.subarray(0,n),bare.subarray(0,n));
  }}finally{rmSync(dir,{recursive:true,force:true});}
});
/** Which picture, counted as they are shown, each coded one is: read from its slice's own count. */
function slots(slices:Buffer[],sps:Buffer){
  const bits=(b:Buffer)=>{const d:number[]=[];for(let i=1,z=0;i<b.length&&d.length<60;i++){if(z>=2&&b[i]===3){z=0;continue;}z=b[i]?0:z+1;d.push(b[i]);}let at=0;const u=(n:number)=>{let v=0;while(n--)v=v*2+(d[at>>3]>>7-(at++&7)&1);return v;};return {u,ue(){let z=0;while(!u(1))z++;return 2**z-1+u(z);}};};
  const s=bits(sps);s.u(24);s.ue();assert.ok(sps[1]===100);s.ue();s.ue();s.ue();s.u(1);assert.equal(s.u(1),0);const frame=s.ue()+4;if(s.ue()===2)return slices.map((_,i)=>i);const low=s.ue()+4;
  const out:number[]=[];let base=0,high=0,last=0;
  for(const n of slices){const b=bits(n);b.ue();b.ue();b.ue();b.u(frame);if((n[0]&31)===5){b.ue();base=out.length;high=last=0;}const v=b.u(low),m=2**low;if(v<last&&last-v>=m/2)high+=m;else if(v>last&&v-last>m/2)high-=m;const full=high+v;if(n[0]&96)last=v;else if(v>last&&v-last>m/2)high+=m;out.push(base+full/2);}
  return out;
}

test('a knock stands beside its picture, though the audio clock is read in jumps, and across a pause of the sound',()=>{
  const rate=48000,r=mulberry32(3);
  for(const jump of [.003,.01,.02,.043]){
    // The audio clock runs from 100 s of the pictures' on, stands still from 104 to 107, and moves only every `jump`.
    const true_=(t:number)=>t<104?t-100+5:t<107?9:t-107+9,marks:Mark[]=[],heard:Heard[]=[],knocks=[101.3,103.6,108.2,110.9];
    for(let t=100.4;t<112;t+=1/60+(r()<.02?.05:0)){if(t>=104&&t<107)continue;marks.push({t:t*1000,c:Math.floor(true_(t)/jump)*jump});}
    const all=new Int16Array(rate*20*2);for(const k of knocks)for(let i=0;i<100;i++)all[2*(Math.round(true_(k)*rate)+i)]=20000;
    for(let i=Math.floor(5.5*rate/2048)*2048;i<true_(112)*rate-2048;i+=2048)heard.push({from:i,data:all.slice(i*2,(i+2048)*2)});
    const [left,right]=layOut(heard,marks,rate,101e3,111.5e3)!;assert.equal(left.length,10.5*rate);assert.ok(right.every(v=>v===0));
    const found:number[]=[];for(let i=0;i<left.length;i++)if(left[i]>.3){found.push(101+i/rate);let n=0;while(left[i+n]>.3)n++;assert.equal(n,100,'cut or doubled');i+=n;}
    assert.equal(found.length,knocks.length);found.forEach((t,i)=>assert.ok(Math.abs(t-knocks[i])<=jump/2+.004,`${jump}: ${t} for ${knocks[i]}`));
  }
  assert.equal(layOut([],[],rate,0,1000),null);assert.equal(layOut([{from:0,data:new Int16Array(4096)}],[],rate,0,1000),null);
});

test('the store keeps ten to eleven seconds, begins with a key picture, and never grows beyond its bound',()=>{
  const s=new Store();s.add(piece(1,0,false));assert.equal(s.pieces.length,0);
  let most=0;for(let i=0;i<30*60;i++){s.add(piece(i,i*1e6/30,i%30===0,i%30?20000:90000));
    const {pieces}=s,length=(pieces[pieces.length-1].at-pieces[0].at)/1e6;assert.ok(pieces[0].key);assert.equal(s.size,pieces.reduce((n,p)=>n+p.data.length,0));most=Math.max(most,s.size);
    if(i>30*12)assert.ok(length>=LAST-1e-6&&length<=LAST+1.01,`${length} s`);}
  // An encoder that pays no heed to what it is asked for.
  const wild=new Store();for(let i=0;i<900;i++){wild.add(piece(i,i*1e6/30,i%30===0,200000));assert.ok(wild.size<=14e6+200000*31);assert.ok(!wild.pieces.length||wild.pieces[0].key);}
  s.clear();assert.equal(s.size,0);
});

test('the film has the shape of the window and a size every encoder takes',()=>{
  for(const [w,h,ratio] of [[1280,800,1.75],[1920,1080,1],[2560,1080,1],[390,844,1.75],[360,740,.8],[812,375,1.75],[200,200,1]]){
    const {width,height}=filmSize(w,h,ratio);assert.equal(width%16+height%16,0);assert.ok(Math.max(width,height)<=1280&&Math.min(width,height)>=160,`${width} x ${height}`);
    const [x,y,W,H]=fit(w*ratio,h*ratio,width,height);assert.ok(Math.abs(W/H-w/h)<1e-9,'drawn out of shape');assert.ok(x<=1e-9&&y<=1e-9&&W-width<width*.06&&H-height<height*.06,`${w} x ${h} loses too much: ${W} x ${H}`);
  }
  assert.deepEqual(filmSize(1280,800,1.75),{width:1280,height:800});
  // The phone has been turned: all of the picture, between bands.
  const [x,y,W,H]=fit(800,400,400,800);assert.deepEqual([x,y,W,H],[0,300,400,200]);
});

test('a picture the journal draws for itself is not filmed, and a halt while a clip is being made does not spoil it',()=>{
  const now=5000,g=globalThis as any,was=Object.getOwnPropertyDescriptor(g,'document');Object.defineProperty(g,'document',{value:{},configurable:true});const real=performance.now;performance.now=()=>now;
  try{
    const taken:number[]=[],seen={rests:0},one=(busy:boolean,last:number)=>({photo:{exposing:false},codec:{name:'x'},until:0,last:0,busy,along:false,leisure:{filming:false},rest(){seen.rests++;},reel:{on:true,last,take(t:number){taken.push(t);}}}) as any;
    Clip.prototype.drawn.call(one(false,0),true);assert.equal(taken.length,0);Clip.prototype.drawn.call(one(false,0));assert.equal(taken.length,1);
    const long=now-1700;Clip.prototype.drawn.call(one(true,long));assert.equal(seen.rests,0);Clip.prototype.drawn.call(one(false,long));assert.equal(seen.rests,1);
  }finally{performance.now=real;if(was)Object.defineProperty(g,'document',was);else delete g.document;}
});

test('filming along begins on an even display only, and stops before the picture itself gets plainer',()=>{
  const go=(l:Leisure,from:number,seconds:number,dt:(i:number)=>number,each?:(t:number)=>void)=>{let t=from;for(let i=0;t<from+seconds*1000;i++){const d=dt(i);t+=d;l.picture(d,t);each?.(t);}return t;};
  for(const hz of [60,75,120,144,240]){const l=new Leisure();go(l,0,3.5,()=>1000/hz);assert.ok(!l.ready);go(l,3500,2,()=>1000/hz);assert.ok(l.ready,`${hz} Hz`);}
  for(const [what,dt] of Object.entries({'30 Hz, as with a battery saver':()=>1000/30,'every fifth picture late':(i:number)=>i%5?16.7:33.4,'40 a second':()=>25})){const l=new Leisure();go(l,0,60,dt as (i:number)=>number);assert.ok(!l.ready,what);}
  // It gets slow while filming.
  const l=new Leisure(),q=new AdaptiveQuality();let t=go(l,0,12,()=>16.7,()=>q.record(.0167,4));l.begin(t);t=go(l,t,30,()=>16.7,()=>q.record(.0167,4));assert.ok(l.filming);
  t=go(l,t,1.9,()=>29,()=>q.record(.029,6));assert.ok(l.filming,'a moment is no reason');let stopped=0,plainer=0;const was=t;
  go(l,t,20,()=>29,now=>{if(q.record(.029,6)&&!plainer)plainer=now-was;if(!l.filming&&!stopped)stopped=now-was;});
  assert.ok(stopped>0&&stopped<3200&&(!plainer||stopped<plainer),`filming stopped after ${stopped}, plainer after ${plainer}`);
  // It waits longer every time, and in the end leaves it.
  const m=new Leisure();t=0;const waits:number[]=[];
  for(let n=0;n<4;n++){let from=t;while(!m.ready&&t<from+700e3)t=go(m,t,1,()=>16.7);waits.push(t-from);m.begin(t);while(m.filming)t=go(m,t,1,()=>35);}
  assert.ok(waits[1]>20e3&&waits[2]>60e3&&waits[3]>300e3,String(waits));assert.ok(m.over);go(m,t,900,()=>16.7);assert.ok(!m.ready);
  // An encoder that cannot keep up counts as well; one long halt (a photo) does not.
  const e=new Leisure();t=go(e,0,6,()=>16.7);e.begin(t);e.picture(900,t+=900);t=go(e,t,5,()=>16.7);assert.ok(e.filming);for(let i=0;i<70;i++)e.picture(16.7,t+=16.7,13);assert.ok(!e.filming);
});

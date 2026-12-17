// Run before Pages removes the separately hosted games. Read the same sources as the galleries.
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const read = path => readFileSync(resolve(root,path),'utf8').replaceAll('\r','');
const json = path => JSON.parse(read(path));
const origin = 'https://jez237.com/';
const entries = [], files = new Set();
const plain = text => text.replace(/<[^>]+>/g,'').replaceAll('&amp;','&').replaceAll('&#39;',"'").trim();
const skip = /(?:second-coat|project-?237|bauder-signs)/i;

function add(type,title,href,tags='',image='') {
  if (skip.test(href)) return;
  const url = new URL(href,origin);
  if (url.origin === origin.slice(0,-1)) {
    href = url.pathname.slice(1)+url.search;
    files.add(decodeURIComponent(url.pathname.slice(1)));
  }
  if (image) files.add(image.split('?')[0]);
  entries.push({type,title:plain(title),href,...(tags && {tags}),...(image && {image})});
}
for (const base of ['demos/','demos/aquarium-filtration/']) {
  for (const d of json(base+'catalog.json')) {
    add('Demos',d.title,'demos/'+d.url,d.category+' '+d.description,'demos/'+d.image);
  }
}
add('Demos','Fish Health Lab','experiments/fish-health-lab/','aquarium education');
add('Demos','Aquarium World','aquarium-world/','aquarium screensaver fish ponds filtration coral');
const arcade = read('games/index.html');
const unfinished = new Set([...arcade.split('const UNFINISHED = new Set([')[1].split(']);')[0]
  .replace(/\/\/.*$/gm,'').matchAll(/'([^']+)'/g)].map(m=>m[1]));
for (const line of arcade.split('const games = [')[1].split('\n    ];')[0].split('\n')) {
  const field = key => line.match(new RegExp('\\b'+key+`:\\s*(['"])((?:\\\\.|(?!\\1).)*)\\1`))?.[2].replaceAll("\\'","'");
  if (!field('title') || field('access')==='private') continue;
  const target = field('href') || field('path');
  if (!target) throw Error('Missing game URL for '+field('title'));
  const slug = field('title').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  add('Games',field('title'),new URL(target,origin+'games/').href,[field('cat'),field('tag'),unfinished.has(slug)?'unfinished':''].join(' ').trim());
}
for (const [,path,name] of read('plants/index.html').matchAll(/<a class="dir-item" href="([^"]+)"[^>]*>[\s\S]*?<div class="dir-label">([^<]+)/g))
  add('Plants',name,'plants/'+path,'garden');
for (const [,path,body,title] of read('multimedia/index.html').matchAll(/<a class="mm-reel" href="([^"]+)">([\s\S]*?)<h3>(.*?)<\/h3>/g)) {
  const poster=body.match(/url\(['"]?([^'")]+)/)?.[1];
  if (!poster) throw Error('Missing video thumbnail for '+path);
  add('Videos',title,'multimedia/'+path,body.includes('mm-warn')?'Content warning':'','multimedia/'+poster);
}
for (const track of json('ai-sounds/tracks.json'))
  add('Music',track.title,'ai-sounds/'+track.src,track.duration+' · Audio');
const gallery = 'experiments/image-gen-2-benchmark/';
const manifest = json(gallery+'manifest.json');
for (const month of manifest.months) {
  for (const {title,date} of json(gallery+month.file)) {
    entries.push({type:'Images',title,date});
  }
}
files.add(gallery);
const latest = manifest.months.flatMap(m=>m.dates).sort((a,b)=>b.date.localeCompare(a.date))[0];
const news = ['Games','Demos','Videos'].map(type=>entries.find(item=>item.type===type && !item.tags?.includes('unfinished')));
news.push({type:'Images',title:latest.count+' new image'+(latest.count===1?'':'s')+' · '+latest.date,href:gallery+'?date='+latest.date});
const counts = Object.fromEntries(['Games','Demos','Videos','Plants','Images','Music'].map(t=>[t,entries.filter(e=>e.type===t).length]));
if (Object.values(counts).includes(0) || counts.Images!==manifest.total) throw Error('Incomplete discovery catalog '+JSON.stringify(counts));
console.log('Discovery', counts);

const clips = readdirSync(resolve(root,'assets/motion')).filter(n=>n.endsWith('.mp4'));
for (const [,name] of read('assets/previews.js').split('const clips=new Set([')[1].split(']);')[0].matchAll(/'([a-z0-9-]+)'/g)) {
  if(!clips.includes(name+'.mp4')) throw Error('Missing preview for '+name);
}
for (const [,path] of read('index.html').matchAll(/url\(['"]?(assets\/[^'")?]+)/g)) files.add(path);
for (const clip of clips) files.add('assets/motion/'+clip);
for (const [,preview] of arcade.matchAll(/preview:\s*['"]([^'"]+)/g)) files.add('games/previews/'+preview+'.webp');
for (const path of ['index.html','aquarium-world/index.html','search/index.html','games/index.html','demos/index.html']) {
  for (const [,href] of read(path).matchAll(/(?:href|src|action)="([^"$]+)"/g)) {
    const u = new URL(href, origin+path);
    if (u.origin===origin.slice(0,-1) && !href.startsWith('#')) files.add(decodeURIComponent(u.pathname.slice(1)));
  }
}
// Sparse editor checkouts can omit entire games. Check tracked paths without downloading them.
const tracked = new Set(execFileSync('git',['ls-files','-z'],{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024}).split('\0'));
// This route is served exclusively by the Games Worker, verified by verifyGames().
files.delete('games/2026-07-14/pinball-dreams-ii/');
const missing = [...files].filter(name=>{
  const path=name.endsWith('/')||!name ? name+'index.html':name;
  return ![path,path+'.html',path+'/index.html'].some(p=>tracked.has(p)||existsSync(resolve(root,p)));
});
if (missing.length) throw Error('Missing links or media\n'+missing.join('\n'));
console.log('Checked',files.size,'local links and media paths');
for (const [name,value] of Object.entries({'site-index':entries,latest:news.map(({type,title,href})=>({type,title,href}))})) {
  writeFileSync(resolve(root,'assets/'+name+'.json'),JSON.stringify(value)+'\n');
}

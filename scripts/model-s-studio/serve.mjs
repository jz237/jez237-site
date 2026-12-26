// A local preview of this demo and its shared public fonts and logo.
import {createServer} from 'node:http';
import {createReadStream,statSync} from 'node:fs';
import {extname} from 'node:path';
const base=new URL('../../',import.meta.url),prefix='/demos/model-s-studio/';
const types={
 '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.glb':'model/gltf-binary','.mp3':'audio/mpeg',
 '.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.txt':'text/plain'
};
const port=Number(process.env.PORT||8768);
createServer((req,res)=>{
 function end(code){res.writeHead(code);res.end()}
 if(!['HEAD','GET'].includes(req.method))return end(405);
 const path=req.url.split('?')[0];
 if(path==='/'||path===prefix.slice(0,-1)){
  res.setHeader('Location',prefix);
  return end(302);
 }
 if(!/^\/[a-zA-Z0-9._/-]+$/.test(path)||path.includes('..')||!(
  path.startsWith(prefix)||path.startsWith('/assets/fonts/')||path==='/assets/brand.svg'
 ))return end(404);
 const name=path===prefix?path+'index.html':extname(path)?path:path+'.html';
 const file=new URL(name.slice(1),base);
 const stat=statSync(file,{throwIfNoEntry:false});
 if(!stat?.isFile())return end(404);
 res.setHeader('Content-Type',types[extname(name)]||'application/octet-stream');
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Accept-Ranges','bytes');
 const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
 const start=range?Number(range[1]):0,last=stat.size-1;
 const finish=range?.[2]?Math.min(last,Number(range[2])):last;
 if(start>finish){
  res.setHeader('Content-Range','bytes */'+stat.size);
  return end(416);
 }
 if(range)res.setHeader('Content-Range','bytes '+start+'-'+finish+'/'+stat.size);
 res.setHeader('Content-Length',finish-start+1);
 res.writeHead(range?206:200);
 if(req.method==='HEAD')return res.end();
 createReadStream(file,{start,end:finish}).on('error',()=>res.destroy()).pipe(res);
}).listen(port,'127.0.0.1',()=>console.log('Preview at http://127.0.0.1:'+port+prefix));

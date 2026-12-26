import {createServer} from 'node:http'
import path from 'node:path'
import fs from 'node:fs'
const types={'.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.html':'text/html; charset=utf-8','.css':'text/css','.mp3':'audio/mpeg','.wav':'audio/wav'}
export function serve(root='build',port=4732,game){
const base=path.resolve(root)
return createServer((req,res)=>{
  try {
    let name=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    const sitePath='/demos/level-one-forever/'
    const overlay=game&&name.startsWith(sitePath)
    const root=overlay?path.resolve(game):base
    const file=path.resolve(root,'.'+(overlay?name.slice(sitePath.length-1):name)+(name.endsWith('/')?'index.html':''))
    if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
    const len=fs.statSync(file).size,part=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
    const [start,end]=part?[+part[1],part[2]?Math.min(len-1,+part[2]):len-1]:[0,len-1]
    if(start>end||start>=len){res.writeHead(416);res.end();return}
    res.writeHead(part?206:200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','Content-Length':end-start+1,'Accept-Ranges':'bytes',...(part?{'Content-Range':'bytes '+start+'-'+end+'/'+len}:{})})
    fs.createReadStream(file,{start,end}).pipe(res)
  }catch{res.writeHead(400);res.end()}
}).listen(port,'127.0.0.1',()=>console.log('Serving '+base))
}
if(process.argv[1]?.endsWith('server.mjs'))serve(process.argv[2],Number(process.argv[3]||4732))

import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const types={'.html':'text/html; charset=UTF-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.ttf':'font/ttf','.woff2':'font/woff2','.svg':'image/svg+xml','.json':'application/json'}
const port=Number(process.env.PORT || 43707)
createServer(async(req,res)=>{
 try {
 const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname.slice(1))||'index.html'
 if(!/^(?:(?:app|assets|audio|node_modules\/three\/(?:build|examples\/jsm)|tools)\/|index\.html$|(?:Lacuna|Proofs)\.html$)/.test(path)||path.includes('..')||!types[extname(path)])throw Error()
 const body=await readFile(path)
 res.writeHead(200,{'content-type':types[extname(path)],'Cache-Control':'no-cache','Permissions-Policy':'microphone=(), camera=(), geolocation=()'})
 res.end(body)
 }catch{res.writeHead(404);res.end()}
}).listen(port,'127.0.0.1',()=>console.log('LACUNA  http://127.0.0.1:'+port+'/'))

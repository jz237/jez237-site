import {createServer} from 'node:http'
import {readFile,stat} from 'node:fs/promises'
import {resolve,join,extname,sep} from 'node:path'
import {dist} from './browser.mjs'
const port=Number(process.env.PORT)||8781
const types={'.css':'text/css','.js':'application/javascript','.html':'text/html','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg','.ogg':'audio/ogg','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4'}
export function serve(p=port,root=dist){
  const srv=createServer(async(req,res)=>{
    try{
      let rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/demos\/event-horizon\/?/,'/').replace(/^\/+/, '')
      if(!rel)rel='index.html'
      const file=resolve(root,rel)
      if(!file.startsWith(root+sep))throw Error('Bad path')
      const data=await readFile(file)
      const mime=types[extname(file)]||'application/octet-stream'
      res.writeHead(200,{'Content-Type':mime,'Cache-Control':'no-store','Content-Length':data.length})
      res.end(data)
    }catch(e){res.writeHead(404);res.end('Missing file')}
  })
  return srv.listen(p,'127.0.0.1',()=>console.log('Event Horizon on http://127.0.0.1:'+srv.address().port+'/'))
}
if(import.meta.main)serve()

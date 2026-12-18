import './pack-actors.mjs'
import {build} from 'esbuild'
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
let data={}
for(let file of readdirSync('assets').filter(n=>/\.(webp|png)$/.test(n)))data[file.split('.')[0]]='data:image/'+file.split('.')[1]+';base64,'+readFileSync('assets/'+file).toString('base64')
writeFileSync('materials.js','window.materials='+JSON.stringify(data))
await build({absWorkingDir:process.cwd(),entryPoints:['src/main.js'], bundle:true, minify:true, outfile:'film.js',target:'es2020', legalComments:'inline'})

import {mkdir,readFile} from 'node:fs/promises'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'

for(const dir of ['production','review'])await mkdir(dir,{recursive:true})
const test=(name,host=false)=>{
 console.log('\n• '+name)
 const path='tools/'+name+'.mjs'
 const {status,error}=spawnSync(host?'bash':process.execPath,host?['tools/test.sh',path]:[path],{stdio:'inherit'})
 if(error)throw error
 if(status!==0)throw Error(name+' failed')
}
const mode=process.argv[2]||'math'
if(mode==='math'){
 for(const name of ['mind','controls','continuity','traces','bounds','landmarks','tracking','path','sightlines','tide','pressure','foldcheck'])test(name)
 const fold=JSON.parse(await readFile('review/fold.json','utf8'))
 assert.equal(fold.length,123)
 assert(fold.every(v=>!v?.involved))
}else if(mode==='browser'){
 test('build')
 test('compat');test('finalcheck')
 for(const name of ['second','devices','gesture','experiments','attention','listening','growth','instruments','cases','portable','visit'])test(name,true)
}else if(mode==='runtime'){
 test('build');test('runtime')
 process.env.REAL='1';test('cases',true)
}else throw Error('Expected math, browser or runtime')

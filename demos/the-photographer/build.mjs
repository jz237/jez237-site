// Run in this folder with Node 20+ and esbuild 0.28.2 on PATH.
// No network, CSS rewriting, external font, dynamic loader or source map.
// Vendor ESM and lab.js keep their original URLs. The street is fetched
// only after mounting the print. The other modules are the editable source.
import {execFileSync as run} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync,readdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const cwd=fileURLToPath(new URL('./',import.meta.url));
const version=run('esbuild',['--version'],{encoding:'utf8'}).trim();
assert.equal(version,'0.28.2');
const dir=mkdtempSync(join(tmpdir(),'photo-roll-'));
const files=['chunk.roll.js','game.roll.js','roll.js'];
try{
 run('esbuild',['app.js','--bundle','--splitting','--format=esm','--external:three',
  '--target=es2020','--charset=utf8','--entry-names=roll','--chunk-names=[name].roll',
  '--minify-syntax','--outdir='+dir],{cwd,stdio:'inherit'});
 assert.deepEqual(readdirSync(dir).sort(),files);
 for(const file of files){
  const output=readFileSync(join(dir,file));
  if(process.argv.includes('--check')){
   assert.ok(readFileSync(join(cwd,file)).equals(output),'Stale asset: '+file)
  }else writeFileSync(join(cwd,file),output)
 }
}finally{rmSync(dir,{recursive:true,force:true})}

import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,existsSync,rmSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {retainBundles} from './retain_demo_bundles.mjs';

function setup(t,demo,groups) {
  const root=mkdtempSync(join(tmpdir(),'demo-rotation-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const dest=join(root,'demos',demo), dir=join(dest,'load');
  mkdirSync(dir,{recursive:true});
  mkdirSync(join(root,'scripts'));
  const file=join(root,'scripts',demo+'-bundles.json');
  const history={};
  for(const [key,files] of Object.entries(groups)) {
    for(const name of files) writeFileSync(join(dir,name),name);
    history[key]=files.slice(0,2).map(name=>({name,sha256:createHash('sha256').update(name).digest('hex')}));
  }
  writeFileSync(file,JSON.stringify(history,null,2)+'\n');
  return {
    run(...refs){
      writeFileSync(join(dest,'index.html'),refs.map(name=>'<script src="./load/'+name+'"></script>').join(''));
      retainBundles(demo,dest,root);
    },
    present:name=>existsSync(join(dir,name)),
    edit:name=>writeFileSync(join(dir,name),'local edit'),
    list:key=>JSON.parse(readFileSync(file,'utf8'))[key].map(x=>x.name)
  };
}

test('reef: repeat, advance, repeat, rollback; unknown assets survive',t=>{
  const names=['1','2','3','4'].map(n=>'reef-'+n.repeat(16)+'.js');
  const [a,b,c,other]=names;
  const s=setup(t,'impossible-aquarium',{reef:names});
  s.run(a,a); assert.deepEqual(s.list('reef'),[a,b]);
  s.run(c); s.run(c); assert.deepEqual(s.list('reef'),[c,a]);
  assert.ok(!s.present(b) && s.present(other));
  s.run(a); assert.deepEqual(s.list('reef'),[a,c]);
  assert.ok(s.present(a) && s.present(c));
});
const app=['app-AAAAAAAA.js','app-BBBBBBBB.js','app-CCCCCCCC.js'];
const style=['1','2','3'].map(n=>'style-'+n.repeat(12)+'.css');
test('Philadelphia rotates script and style independently',t=>{
  const s=setup(t,'philadelphia-relief',{app,style});
  s.run(app[2],style[0]); assert.ok(!s.present(app[1]) && s.present(style[1]));
  s.run(app[2],style[2]); assert.ok(!s.present(style[1]) && s.present(app[0]));
});
test('ambiguous HTML or edited rollback fails before retiring either asset',t=>{
  const s=setup(t,'philadelphia-relief',{app,style});
  assert.throws(()=>s.run(app[2],style[0],style[1]),/Ambiguous/);
  s.edit(style[1]);
  assert.throws(()=>s.run(app[2],style[2]),/Changed historical/);
  assert.ok(s.present(app[1]) && s.present(style[1]));
  assert.deepEqual(s.list('app'),app.slice(0,2));
});

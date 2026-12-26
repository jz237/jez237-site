// Called only after a successful site build. Never sweep the load directory:
// other demos, lazy chunks, workers, models and hand-made files are not ours.
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,renameSync,unlinkSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';

const families = {
  'impossible-aquarium': {reef: /^reef-[0-9a-f]{16}\.js$/},
  'philadelphia-relief': {app: /^app-[A-Z0-9]{8}\.js$/, style: /^style-[0-9a-f]{12}\.css$/},
};

export function retainBundles(demo, dest, root=resolve(import.meta.dirname,'..')) {
  if (!Object.hasOwn(families,demo)) throw Error('Unknown demo');
  // A build into a scratch directory must not touch the site's history.
  if (resolve(dest) !== join(root,'demos',demo)) return;
  const ledger = join(root,'scripts',demo+'-bundles.json');
  const history = JSON.parse(readFileSync(ledger,'utf8'));
  const dir = join(dest,'load');
  if (!lstatSync(dir).isDirectory() || !lstatSync(dest).isDirectory()) throw Error('Expected real demo directories');
  const html = readFileSync(join(dest,'index.html'),'utf8');
  const refs = [...new Set([...html.matchAll(/["'](?:\.\/)?load\/([\w.-]+)["']/g)].map(m=>m[1]))];
  function digest(name) {
    const file = join(dir,name);
    if (!lstatSync(file).isFile()) throw Error('Not a regular bundle: '+name);
    const text = readFileSync(file,'utf8').replaceAll('\r\n','\n');
    return createHash('sha256').update(text).digest('hex');
  }
  const retire = [];
  for (const [key,pattern] of Object.entries(families[demo])) {
    const current = refs.filter(name=>pattern.test(name));
    const old = history[key];
    if (current.length !== 1 || !Array.isArray(old) || old.length !== 2 ||
        old[0].name === old[1].name || old.some(x=>!pattern.test(x.name))) {
      throw Error('Ambiguous bundle history: '+key);
    }
    for (const item of old) {
      if (digest(item.name)!==item.sha256) throw Error('Changed historical bundle: '+item.name);
    }
    const name = current[0];
    if (name===old[0].name) continue; // no-op rebuild: preserve the rollback
    const previous = old[0];
    history[key] = [{name,sha256:digest(name)},previous];
    if (name!==old[1].name) retire.push(old[1].name);
  }
  const next = JSON.stringify(history,null,2)+'\n';
  if (next===readFileSync(ledger,'utf8')) return;
  // Record ownership before cleanup. Interruption can leave an extra file,
  // never a ledger which points at a bundle we already removed.
  const tmp = ledger+'.'+process.pid+'.tmp';
  writeFileSync(tmp,next,{flag:'wx'});
  renameSync(tmp,ledger);
  for (const name of retire) unlinkSync(join(dir,name));
}

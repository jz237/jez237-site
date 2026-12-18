// Only the game shells and service workers need Pages' HTML and cache policy.
// Never strip production assets unless the matching Git tree is already live.
import { execFileSync } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { lstatSync, readdirSync, rmSync, realpathSync } from "node:fs";
import { join, resolve, relative, isAbsolute } from "node:path";
import { pathToFileURL } from "node:url";

export function gameAsset(path) {
  return path.startsWith('games/') && path.split('/').length > 2 &&
    !path.endsWith('.html') && !path.endsWith('/sw.js');
}
export async function verifyGames(attempts = 36) {
  const tree=execFileSync('git',['rev-parse','HEAD:games'],{encoding:'utf8'}).trim();
  for(let i=0;i<attempts;i++) {
    try {
      const r=await fetch('https://jez237.com/games/hosting-version.json?check='+Date.now(),
        {redirect:'error', signal:AbortSignal.timeout(8000)});
      if(r.ok && (await r.json()).tree===tree) {
        console.log('Verified shared games tree '+tree);
        return;
      }
    } catch {}
    if(i+1<attempts) await sleep(5000);
  }
  throw Error('Shared games Worker is not serving '+tree+' yet. Preserve the prior Pages release.');
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  if (process.argv[2]==='--verify') await verifyGames(1);
  else {
    if(process.argv[2]!=='--stage' || !process.argv[3]) throw Error('Expected --stage <temporary Pages site>');
    const stage=realpathSync(process.argv[3]);
    const rel=relative(realpathSync('.'),stage);
    if(!rel || (!rel.startsWith('../')&&!isAbsolute(rel)) || !stage.endsWith('/site') ||
        !stage.includes('/jez237-pages.') || lstatSync(join(stage,'games')).isSymbolicLink())
      throw Error('Not a disposable Pages staging directory');
    await verifyGames();
    function trim(dir) {
      for(const e of readdirSync(join(stage,dir),{withFileTypes:true})) {
        const path=join(dir,e.name);
        if(e.isDirectory()) trim(path);
        else if(gameAsset(path)) rmSync(join(stage,path));
      }
    }
    trim('games');
  }
}

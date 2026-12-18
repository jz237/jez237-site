"""Build Workers Static Assets from a Git tree, not a developer checkout."""
import hashlib,json,subprocess,sys
from pathlib import Path
def git(*args):
    return subprocess.check_output(['git',*args])
def publish(p):
    parts=p.split('/')
    return (len(parts)>2 and parts[0]=='games' and not p.startswith(('games/2026-07-17/stunt-car-racer/','games/2026-07-14/pinball-dreams-ii/'))
        and not any(s.startswith('.') or s in ('tests','node_modules','tmp') for s in parts)
        and parts[-1] not in ('sw.js','package.json','package-lock.json','pnpm-lock.yaml','wrangler.toml','yarn.lock','_headers','_redirects','_worker.js')
        and not p.endswith(('.html','.pem','.key','.p12','.pfx','.py','.sh')))
def stage(ref,out,pinroot,pilot):
    ref=git('rev-parse','--verify',ref+'^{commit}').decode().strip()
    public=out/'public'
    public.mkdir(parents=True,exist_ok=False)
    items={}
    def put(p,b):
        assert len(b)<=25*1024**2 and '..' not in p.split('/') and not p.startswith('/') and p not in items
        dest=public/p
        dest.parent.mkdir(exist_ok=True,parents=True)
        dest.write_bytes(b)
        items[p]=hashlib.sha256(b).hexdigest()
    with subprocess.Popen(['git','cat-file','--batch'],stdin=subprocess.PIPE,stdout=subprocess.PIPE) as proc:
        for row in git('ls-tree','-rz',ref,'games').decode().strip('\0').split('\0'):
            meta,p=row.split('\t',1)
            if not publish(p) or (pilot and not p.startswith('games/2026-11-03/descent-ii-astra/campaign/art/')): continue
            mode,kind,oid=meta.split()
            assert mode in ('100644','100755') and kind=='blob'
            proc.stdin.write((oid+'\n').encode());proc.stdin.flush()
            size=int(proc.stdout.readline().split()[2])
            data=proc.stdout.read(size)
            assert len(data)==size and proc.stdout.read(1)==b'\n'
            put(p,data)
        proc.stdin.close()
    assert proc.returncode==0 and (len(items)==816 if pilot else len(items)>10000)
    base='workers/pinball-dreams-ii-jez237/'
    def source(p):return git('show',ref+':'+p)
    prefix='/games/2026-07-14/pinball-dreams-ii/'
    for entry in json.loads(source(base+'asset-manifest.json'))['assets']:
        assert entry['path'].startswith(prefix)
        key=entry['path'][1:]
        put(key,(pinroot/entry['path'][len(prefix):]).read_bytes())
        assert items[key]==entry['sha256']
    cfg=json.loads(source(base+'recovery-config.json'))
    cfg.update(name='jez237-games',workers_dev=False,preview_urls=False)
    cfg.pop('routes')
    cfg['vars']={'GAMES_TREE':'pilot' if pilot else git('rev-parse',ref+':games').decode().strip()}
    cfg['assets'].update(directory='./public',run_worker_first=['/games/2026-07-14/pinball-dreams-ii/*'],html_handling='none')
    (out/'wrangler.json').write_text(json.dumps(cfg,indent=2))
    (out/'pinball.js').write_bytes(source(base+'index.js'))
    (out/'index.js').write_bytes(source('workers/jez237-games/index.js'))
    (out/'manifest.json').write_text(json.dumps(items,sort_keys=True))
    (public/'_headers').write_text('''/games/*
  X-Games-Release: '''+ref[:12]+'''
  X-Content-Type-Options: nosniff
  Cache-Control: public, max-age=0, must-revalidate
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: SAMEORIGIN
'''+source('_headers').decode().split('/games/*\n',1)[1].split('\n\n',1)[0].splitlines()[-1]+'''
/games/2026-08-01/commando/src/*
  ! Cache-Control
  Cache-Control: no-cache, must-revalidate
''')
    print(ref,len(items),'assets')
if __name__=='__main__':
    stage(sys.argv[1],Path(sys.argv[2]),Path(sys.argv[3]),'--pilot' in sys.argv)

#!/usr/bin/env python3
"""fal3d.py <engine> <name> <front> [left] [back] : image views to a 3D model through FAL; saves every returned file and the receipt. Engines: meshy tripo hunyuan. The key is read from FAL_KEY."""
import sys, os, json, time, base64, urllib.request
eng, name, *v = sys.argv[1:]; H = {'Authorization': 'Key ' + os.environ['FAL_KEY'], 'Content-Type': 'application/json'}
opt = {}
while v and '=' in v[-1]: k, x = v.pop().split('=', 1); opt[k] = json.loads(x)
def uri(p): return 'data:image/%s;base64,' % ('png' if p.endswith('png') else 'jpeg') + base64.b64encode(open(p, 'rb').read()).decode()
U = [uri(p) for p in v]
if eng == 'meshy': ep = 'meshy/v7.5/multi-image-to-3d'; body = dict(image_urls=U, enable_pbr=True, texture_resolution='4k', image_enhancement=False, pose_mode='', should_remesh=True, target_polycount=60000, topology='triangle', symmetry_mode='off', enable_rigging=True, include_fingers=True, skeleton_template='mixamo', save_pre_remeshed_model=True, target_formats=['glb'])
elif eng == 'tripo': ep = 'tripo3d/h3.5/multiview-to-3d'; body = dict(image_urls=U, texture_quality='detailed', geometry_quality='detailed', pbr=True)
else:
    ep = 'hunyuan-3d/v3.6/image-to-3d'; body = dict(image_url=U[0], enable_pbr=True, texture_resolution='4k', face_count=500000, view_images=[dict(view=a, image_url=u) for a, u in zip(('left', 'back', 'right'), U[1:])])
body.update(opt)
def call(url, data=None):
    try: return json.load(urllib.request.urlopen(urllib.request.Request(url, data=json.dumps(data).encode() if data is not None else None, headers=H), timeout=120))
    except urllib.error.HTTPError as e: print(name, eng, 'HTTP', e.code, e.read()[:900].decode()); sys.exit(1)
t0 = time.time(); q = call('https://queue.fal.run/' + ep, body); s = {}
while s.get('status') != 'COMPLETED': time.sleep(5); s = call(q['status_url'])
r = call(q['response_url']); root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'masters', 'people', 'raw', f'{name}_{eng}'); os.makedirs(root, exist_ok=True)
def walk(o, p=''):
    if isinstance(o, dict):
        if isinstance(o.get('url'), str): f = os.path.join(root, p.strip('_') + '.' + o['url'].split('?')[0].rsplit('.', 1)[-1]); urllib.request.urlretrieve(o['url'], f); print(' ', os.path.basename(f), os.path.getsize(f)); return
        for k, x in o.items(): walk(x, p + '_' + k)
    elif isinstance(o, list):
        for i, x in enumerate(o): walk(x, f'{p}_{i}')
json.dump({'endpoint': ep, 'request_id': q['request_id'], 'seconds': round(time.time() - t0), 'options': {k: x for k, x in body.items() if 'image' not in k or k == 'image_enhancement'}, 'result': r}, open(os.path.join(root, 'receipt.json'), 'w'), indent=1); print(name, eng, round(time.time() - t0), 's'); walk(r)

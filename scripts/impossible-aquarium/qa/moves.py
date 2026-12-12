import json,sys,math
import numpy as np
from pathlib import Path
from itertools import groupby
base=Path('qa')/sys.argv[1]
cases=json.load((base/'shots.json').open())['rates']
for case in cases:
    at=case['at']
    rows=json.load((base/f'at-{at}.json').open())['rows']
    if not rows: continue
    a=np.array([row[:8] for row in rows])
    clean=np.array([not any(e<=row[0]<=e+.141 for e in [325,349.93,355.95,580]) for row in rows])
    q=a[clean]
    if not len(q):continue
    fish=np.array([row[8] for row in rows])
    index=0 if at<10 else 1 if at<145 else 3 if at<163 else 2 if at<225 else 1 if 464<at<509 else 0
    hero=fish[:,index,:]
    moving=hero[:,0]>.09
    degree=hero[moving,1]
    print(f'{at} {case["rate"]}x    {len(q)} frames  P99 {np.quantile(q[:,1],.99):.2f} peak {q[:,1].max():.1f}  turn {q[:,2].max():.1f}/s at {q[np.argmax(q[:,2]),0]:.1f}  camera {q[:,3].max():.2f}m/s  hits {case["hits"]}  prox {case["cutNear"]}  ',end='')
    if len(degree):
        print(f'{index} drift p50 {np.median(degree):.1f}° p99 {np.quantile(degree,.99):.0f}° at {a[np.argmax(hero[:,1]),0]:.2f} peak {hero[:,0].max():.2f}m/s')
    else:print()
    touch=[r[9] for r in rows if 183.5<=r[0]<=198.3]
    if touch:print('contact range body to flank',np.min(touch),np.max(touch))

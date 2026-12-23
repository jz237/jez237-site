# usage: sub.py FILE <<< json [[old,new],...]; every old must occur exactly once or nothing is written
import sys,json
p=sys.argv[1];s=open(p).read();bad=0
for a,b in json.load(sys.stdin):
    n=s.count(a)
    if n!=1: print('MISSING' if n==0 else f'{n}x',a[:70]);bad=1
    s=s.replace(a,b)
if bad: sys.exit(1)
open(p,'w').write(s);print('ok',p)

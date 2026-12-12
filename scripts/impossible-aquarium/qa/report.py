import math,sys,json
notes=json.load(open("qa/"+sys.argv[1]+".json"))
def spans(name,fn,maxGap=1.1):
  chunks=[]
  for row in notes:
    if not fn(row):continue
    if not chunks or (chunks[-1][-1][0]+maxGap<row[0]):chunks.append([])
    chunks[-1].append(row)
  if len(chunks):print(name,len(chunks),' | '.join(str(g[0][0])+'..'+str(g[-1][0]) for g in chunks[:17]))
spans('Camera behind rock',lambda a:a[4]<.054)
spans('Camera brushes colony',lambda a:a[6]<.03)
spans('Camera too close to sand',lambda a:a[5]<.024)
spans('Fast turn',lambda a:a[9]>27)
spans('Dolly',lambda a:a[8]>2.4)
spans('Jumps',lambda a:a[9]>99 or a[8]>5)
for i,n in enumerate(('Silver','Copper','Tang','Goby','Yellow','Juvenile')):
 spans(n+' rock',lambda a:a[11][i][2]<-.002)
 spans(n+' breach',lambda a:a[11][i][3]<.007)
spans('School meets rock',lambda a:a[13]>2)
print('Sharpest turns',sorted([(a[9],a[0]) for a in notes],reverse=True)[:9])
print('Fastest moves',sorted([(a[8],a[0]) for a in notes],reverse=True)[:9])

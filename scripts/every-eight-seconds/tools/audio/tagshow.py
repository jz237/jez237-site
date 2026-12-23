import json,sys
for l in open(sys.argv[1]):
    d=json.loads(l); print('%-22s human %.3f %-22s vad %.2f %.2fs | %s'%(d['f'],d['human'],d['cls'][:22],d['vad'],d['vad_s'],d['top'][0]))

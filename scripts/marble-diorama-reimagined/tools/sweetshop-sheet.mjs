// Contact sheet: node tools/sweetshop-sheet.mjs out img1 img2 ... (paths in tmp without extension)
import { execFileSync } from 'node:child_process'; const [out, ...f] = process.argv.slice(2);
execFileSync('python', ['-c', `
import sys
from PIL import Image
f=sys.argv[2:]; W=Image.new('RGB',(1600,450*((len(f)+1)//2)))
for i,x in enumerate(f): W.paste(Image.open('tmp/'+x+'.png').resize((800,450)),((i%2)*800,(i//2)*450))
W.save('tmp/'+sys.argv[1]+'.png')`, out, ...f]);

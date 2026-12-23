import sys; from PIL import Image
d=sys.argv[1]; S=[Image.open(f'{d}/{n}.jpg').crop((820,120,1560,1080)) for n in ('t240','t256','t262','t2644','t2650','t2662')]; o=Image.new('RGB',(740*3,960*2))
for i,im in enumerate(S): o.paste(im,((i%3)*740,(i//3)*960))
o.save(f'{d}/girls.jpg',quality=93)

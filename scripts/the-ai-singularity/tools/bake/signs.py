"""Sign lettering as distance fields. r: legend, g: border/second colour, b: panel outline. 0.5 is the edge; SPREAD px either side."""
import sys,json,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import distance_transform_edt as edt
O,F=sys.argv[1:3];S=3;SPREAD=20
def font(p,px,w): f=ImageFont.truetype(p,px); 
def F_(name,px,w=None):
    f=ImageFont.truetype(f'{F}/{name}.ttf',int(px))
    if w: f.set_variation_by_axes([w])
    return f
def sdf(m):
    d=edt(m)-edt(~m);d=d.reshape(m.shape);h,w=m.shape;d=d[:h//S*S,:w//S*S].reshape(h//S,S,w//S,S).mean((1,3))/S;return np.clip(d/SPREAD*.5+.5,0,1)
def text(dr,cx,cy,s,f,track,k=1):
    """Optical spacing: every gap measured between the letter shapes, not their boxes."""
    x=0;pos=[]
    prev=None
    for ch in s:
        if ch==' ': x+=f.size*.30+track;prev=None;continue
        l,t,r,b=f.getbbox(ch)
        if prev: x+=f.getlength(prev+ch)-f.getlength(prev)-f.getlength(ch)+track
        pos.append((x,ch));x+=f.getlength(ch);prev=ch
    W=x;cap=f.getbbox('H');off=(cap[1]+cap[3])/2
    for q,ch in pos: dr.text((cx-W/2+q,cy-off),ch,font=f,fill=255)
    return W
def make(n,w,h,lines,border=None,shape='rect',r=.06,extra=None):
    A=[Image.new('L',(w*S,h*S),0) for _ in range(3)];D=[ImageDraw.Draw(a) for a in A];info=[]
    if shape=='rect':
        D[2].rounded_rectangle((0,0,w*S-1,h*S-1),int(r*h*S),fill=255)
        if border:
            a,b=border;D[1].rounded_rectangle((a*h*S,a*h*S,(w-a*h)*S,(h-a*h)*S),int((r-a*.6)*h*S),fill=255);D[1].rounded_rectangle((b*h*S,b*h*S,(w-b*h)*S,(h-b*h)*S),int(max(r-b*.7,.01)*h*S),fill=0)
    if shape=='diamond':
        def dia(d,m,fill):
            c=w*S/2;R=c-m*w*S;rr=.085*w*S;q=Image.new('L',(w*S,h*S),0);e=ImageDraw.Draw(q);k=R/2**.5;e.rounded_rectangle((c-k,c-k,c+k,c+k),rr-m*w*S*.5,fill=255);q=q.rotate(45,Image.BICUBIC,center=(c,c));d.paste(fill,mask=q)
        dia(A[2],.0,255);a,b=border;dia(A[1],a,255);dia(A[1],b,0)
    for s,cy,px,trk,fn,wt in lines:
        lim=.75 if shape=='diamond' else .86;W=text(ImageDraw.Draw(Image.new('L',(8,8))),0,0,s,F_(fn,px*h*S,wt),trk*px*h*S)/S/w
        if W>lim:px*=lim/W
        W=text(D[0],w*S/2,cy*h*S,s,F_(fn,px*h*S,wt),trk*px*h*S);info.append((s,round(W/S/w,3),round(px,3)));assert W/S/w<lim+.02,(n,s,W/S/w)
    if extra: extra(A,D,w,h)
    ch=[sdf(np.asarray(a)>127) for a in A];Image.fromarray((np.dstack(ch)*255).round().astype(np.uint8)).save(f'{O}/sign_{n}.webp',quality=92,method=5);print(n,w,h,info,flush=True)
def quote(n,w,h,L,px,fn,wt):
    """Good's sentence. r: all of it, g: the part that stays lit. '|' starts the lit part."""
    A=[Image.new('L',(w*S,h*S),0) for _ in range(3)];D=[ImageDraw.Draw(a) for a in A];D[2].rounded_rectangle((0,0,w*S-1,h*S-1),int(.035*h*S),fill=255);lit=False
    for i,(t,sz) in enumerate(L):
        f=F_(fn,sz*h*S,wt);y=(px[i])*h*S;cap=f.getbbox('H');off=(cap[1]+cap[3])/2;W=f.getlength(t.replace('|',''));assert W/S/w<.93,(t,W/S/w);x=w*S/2-W/2
        for k,part in enumerate(t.split('|')):
            if k:lit=True
            D[0].text((x,y-off),part,font=f,fill=255)
            if lit and i<len(L)-1:D[1].text((x,y-off),part,font=f,fill=255)
            x+=f.getlength(part)
    Image.fromarray((np.dstack([sdf(np.asarray(a)>127) for a in A])*255).round().astype(np.uint8)).save(f'{O}/sign_{n}.webp',quality=94,method=5);print(n,'ok')
def neon(n,w,h,lines):
    from skimage.morphology import skeletonize
    a=Image.new('L',(w*S,h*S),0);d=ImageDraw.Draw(a)
    for s,cy,px,trk,fn,wt in lines:
        W=text(ImageDraw.Draw(Image.new('L',(8,8))),0,0,s,F_(fn,px*h*S,wt),trk*px*h*S)/S/w;px*=min(1,.88/W)
        W=text(d,w*S/2,cy*h*S,s,F_(fn,px*h*S,wt),trk*px*h*S);assert W/S/w<.94,(s,W/S/w)
    k=skeletonize(np.asarray(a)>127);e=edt(~k);e=e[:h*S//S*S,:w*S//S*S].reshape(h,S,w,S).mean((1,3))/S
    near=np.clip(1-e/12,0,1);far=np.clip(1-e/90,0,1);Image.fromarray((np.dstack([near,far,np.ones_like(near)])*255).round().astype(np.uint8)).save(f'{O}/sign_{n}.webp',quality=94,method=5);print(n,'neon ok')
def arrows(A,D,w,h):
    import math
    for a,x in((-42,.27),(0,.5),(42,.73)):
        c=(x*w*S,.255*h*S);L=.34*h*S;t=.052*h*S;r=math.radians(a);R=lambda px,py:(c[0]+px*math.cos(r)-py*math.sin(r),c[1]+px*math.sin(r)+py*math.cos(r))
        D[0].polygon([R(-t/2,L/2),R(t/2,L/2),R(t/2,-L*.16),R(t*1.75,-L*.10),R(0,-L/2),R(-t*1.75,-L*.10),R(-t/2,-L*.16)],fill=255)
if __name__=='__main__':
    H='Overpass'
    make('loop',1024,1024,[('THE',.375,.185,.03,H,700),('LOOP',.585,.27,.03,H,700)],(.022,.040),'diamond')
    make('person',1536,640,[('AS SMART AS',.30,.275,.035,H,700),('A PERSON',.685,.375,.035,H,700)],(.022,.048))
    make('city',1792,640,[('AS SMART AS',.29,.30,.035,H,700),('A CITY',.675,.46,.04,H,700)],(.020,.044))
    make('every',2560,640,[('AS SMART AS EVERYONE',.31,.268,.04,H,700),('WHO EVER LIVED',.71,.268,.04,H,700)],None,r=.02)
    make('light',2560,512,[('THE AI SINGULARITY',.5,.40,.06,H,600)],None,r=.01)
    make('bylight',1536,560,[('BY ITS LIGHT',.5,.335,.05,H,800)],(.028,.056))
    make('blank',1024,640,[],(.026,.054))
    make('title',2048,768,[('THE AI',.30,.27,.05,H,700),('SINGULARITY',.67,.335,.04,H,700)],None,r=.03)
    make('stone',1024,1024,[('THE',.24,.15,.06,'Cinzel',700),('SLOW',.47,.235,.04,'Cinzel',700),('MILES',.725,.225,.04,'Cinzel',700)],None,r=.02)
    make('wood',1792,560,[('THE SLOW MILES',.5,.36,.03,'Abril',None)],(.045,.062),r=.05)
    make('orders',2048,680,[('MACHINES THAT',.29,.335,.03,'League',100),('FOLLOW ORDERS',.70,.40,.03,'League',100)],(.030,.050),r=.05)
    make('today',1408,560,[('TODAY',.5,.50,.06,H,700)],(.028,.056))
    make('nobody',1536,1100,[('NOBODY',.625,.185,.04,H,700),('KNOWS',.845,.185,.04,H,700)],(.018,.036),extra=arrows)
    make('theend',1536,640,[('THE END',.29,.27,.04,H,700),('OF THE ROAD',.69,.29,.03,H,700)],(.024,.050))
    quote('good',2048,1152,[('\u201c\u2026the first ultraintelligent machine',.088),('is the last invention that man need',.088),('ever make, provided that the machine',.088),('is |docile enough to tell us',.088),('how to keep it under control.\u201d',.088),('I. J. GOOD, 1965',.056)],[.13,.265,.40,.535,.67,.86],H,600)
    neon('neon',2048,704,[('MACHINES',.29,.36,.05,H,250),('THAT LEARN',.72,.36,.05,H,250)])
    # ---------- the small signs, read one after another as you drive (no narrator)
    def two(n,a,b=None,w=1280,h=460,pa=.30,pb=.30): make(n,w,h,[(a,.30,pa,.035,H,700),(b,.70,pb,.035,H,700)] if b else [(a,.5,.42,.035,H,700)],(.026,.056),r=.07)
    two('d1','MACHINES THAT','BUILD MACHINES');two('d2','EACH ONE','BETTER, FASTER');two('d4','UNTIL WE CANNOT','SEE AHEAD')
    two('y1','3,000,000','YEARS AGO',pa=.36,pb=.24);two('y2','5,000','YEARS AGO',pa=.40,pb=.24);two('y3','600','YEARS AGO',pa=.42,pb=.24);make('y4',900,460,[('1903',.5,.52,.04,H,700)],(.026,.056),r=.07);make('y5',900,460,[('1969',.5,.52,.04,H,700)],(.026,.056),r=.07)
    two('l1','NOBODY WROTE','ITS RULES');two('l2','THEN WE GAVE IT','OUR WORDS');two('t1','AI WRITES','SOFTWARE');two('t2','AI IS','SOFTWARE');two('o1','IF NOTHING','SLOWS IT DOWN');two('q1','HOW LIFE','BEGAN',h=540,pa=.32,pb=.36);two('q2','ARE WE','ALONE?',h=540,pa=.32,pb=.36);two('q3','WHY IS THERE','ANYTHING?',h=540,pa=.30,pb=.34);two('n1','IT HAS NOT','HAPPENED YET');two('s1','IT STARTED','WITH THIS',pa=.32,pb=.32);two('s2','TRILLIONS OF YEARS','FROM NOW',w=1536,h=460,pa=.27,pb=.27)
    two('k1','GREEN','IT HAPPENED',pa=.24,pb=.30);two('k2','WHITE','TODAY',pa=.24,pb=.34);two('k3','ORANGE','IT MIGHT',pa=.24,pb=.34)
    def dest(A,D,w,h):
        import math
        for y,t,a in((.545,'BETTER',-42),(.715,'WITHOUT US',0),(.885,'THE SAME',42)):
            f=F_(H,.135*h*S,700);cap=f.getbbox('H');off=(cap[1]+cap[3])/2;x=.27*w*S;D[0].text((x,y*h*S-off),t,font=f,fill=255);assert x+f.getlength(t)<.95*w*S,t
            c=(.15*w*S,y*h*S);L=.125*h*S;q=.026*h*S;r=math.radians(a);R=lambda px,py:(c[0]+px*math.cos(r)-py*math.sin(r),c[1]+px*math.sin(r)+py*math.cos(r));D[0].polygon([R(-q/2,L/2),R(q/2,L/2),R(q/2,-L*.12),R(q*1.8,-L*.06),R(0,-L/2),R(-q*1.8,-L*.06),R(-q/2,-L*.12)],fill=255)
        D[0].rectangle((.05*w*S,.435*h*S,.95*w*S,.442*h*S),fill=255)
    make('nobody',1536,1100,[('NOBODY',.165,.15,.04,H,700),('KNOWS',.335,.15,.04,H,700)],(.018,.036),extra=dest)

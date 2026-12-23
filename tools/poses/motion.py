"""In-between drawings made from the motion art: walk, smile, laugh, turn, bow.
Run from the project root: python3 tools/poses/motion.py <folder with the new art's public/paint>"""
import sys, os, json, numpy as np, cv2
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scipy.interpolate import RBFInterpolator
P='public/paint/'; N=(sys.argv[1] if len(sys.argv)>1 else 'motion-art/public/paint').rstrip('/')+'/'
inv=json.load(open('src/images.json'))
def pre(im):
    a=np.asarray(im.convert('RGBA')).astype(np.float32)/255; a=a.copy(); a[...,:3]*=a[...,3:]; return a
def old(k):
    im=Image.open(P+k+'.webp').convert('RGBA'); z=inv[k]
    if len(z)>2:
        c=Image.new('RGBA',(z[0],z[1])); c.paste(im,(z[2],z[3])); im=c
    return pre(im)
new=lambda k:pre(Image.open(N+k+'.webp'))
sheet=Image.open(P+'Motion.webp').convert('RGBA')
def cell(i): i-=1; return pre(sheet.crop((i%3*418,i//3*418,i%3*418+418,i//3*418+418)))
def over(b,t): return t+b*(1-t[...,3:])
def poly(a,p,soft=.8):
    m=np.zeros(a.shape[:2],np.uint8); cv2.fillPoly(m,[np.array(p,np.int32)],255,cv2.LINE_AA)
    return a*cv2.GaussianBlur(m,(0,0),soft)[...,None].astype(np.float32)/255
def edge(w,h): return [(x,y) for x in (-40,w/2,w+40) for y in (-40,h+40)]+[(-40,h/2),(w+40,h/2)]
def bend(a,src,dst,smooth=2):
    h,w=a.shape[:2]; e=edge(w,h); s=8
    gx,gy=np.meshgrid(np.arange(0,w+s,s),np.arange(0,h+s,s)); q=np.c_[gx.ravel(),gy.ravel()].astype(float)
    g=RBFInterpolator(np.array(list(dst)+e,float),np.array(list(src)+e,float),kernel='linear',smoothing=smooth)(q).reshape(*gx.shape,2).astype(np.float32)
    g=cv2.GaussianBlur(g,(0,0),1.2,borderType=cv2.BORDER_REPLICATE); y,x=np.mgrid[0:h,0:w].astype(np.float32)
    g=cv2.remap(g,x/s,y/s,cv2.INTER_LINEAR); return np.clip(cv2.remap(a,g[...,0],g[...,1],cv2.INTER_CUBIC,borderValue=0),0,1)
def move(a,sx,sy,dx,dy,W=None,H=None):
    h,w=a.shape[:2]; return np.clip(cv2.warpAffine(a,np.array([[sx,0,dx],[0,sy,dy]],np.float32),(W or w,H or h),flags=cv2.INTER_CUBIC if sx>=1 else cv2.INTER_AREA),0,1)
def morph(a,b,pa,pb,n):
    """n drawings between a and b: a bends towards b, then b bends out of a. Never two drawings at once."""
    pa,pb=np.array(pa,float),np.array(pb,float); out=[]
    for i in range(1,n+1):
        t=i/(n+1); p=pa*(1-t)+pb*t; out.append(bend(a,pa,p) if t<.5 else bend(b,pb,p))
    return out
def match(a,b,box=None,amount=1.):
    """Give drawing a the colour balance of drawing b (mean and spread in Lab over solid pixels)."""
    def lab(x):
        al=x[...,3:]; rgb=np.where(al>.02,x[...,:3]/np.maximum(al,.02),0).clip(0,1).astype(np.float32); return cv2.cvtColor(rgb,cv2.COLOR_RGB2LAB),al[...,0]
    la,aa=lab(a); lb,ab=lab(b); sl=(slice(None),slice(None)) if box is None else (slice(box[1],box[3]),slice(box[0],box[2]))
    ma,mb=aa[sl]>.95,ab[sl]>.95; o=la.copy()
    for c in range(3):
        x,y=la[sl][...,c][ma],lb[sl][...,c][mb]; o[...,c]=la[...,c]+amount*((la[...,c]-x.mean())*np.clip(y.std()/x.std(),.85,1.18)+y.mean()-la[...,c])
    rgb=np.clip(cv2.cvtColor(o.astype(np.float32),cv2.COLOR_LAB2RGB),0,1); return np.concatenate([rgb*a[...,3:],a[...,3:]],2)
def img(a):
    c=a.copy(); m=np.maximum(c[...,3:],1e-4); c[...,:3]=np.clip(c[...,:3]/m,0,1); return Image.fromarray((np.clip(c,0,1)*255+.5).astype(np.uint8),'RGBA')
def save(key,a,q=90):
    im=img(a); al=np.asarray(im)[...,3]>6; ys=np.where(al.any(1))[0]; xs=np.where(al.any(0))[0]
    b=(max(0,xs[0]-2),max(0,ys[0]-2),min(im.width,xs[-1]+3),min(im.height,ys[-1]+3)); os.makedirs(os.path.dirname(P+key),exist_ok=True)
    im.crop(b).save(P+key+'.webp',quality=q,method=4,alpha_quality=100); inv[key]=[im.width,im.height,int(b[0]),int(b[1]),int(b[2]-b[0]),int(b[3]-b[1])]
def strip(frames,H=300,bg=(150,185,200)):
    ims=[img(f) for f in frames]; W=sum(int(i.width*H/i.height) for i in ims); o=Image.new('RGB',(W,H),bg); x=0
    for i in ims: q=i.resize((int(i.width*H/i.height),H),Image.LANCZOS); o.paste(q,(x,0),q); x+=q.width
    return o
def show(rows,out):
    W=max(r.width for r in rows); o=Image.new('RGB',(W,sum(r.height+3 for r in rows))); y=0
    for r in rows: o.paste(r,(0,y)); y+=r.height+3
    o.save(out,quality=90); print(out,o.size)

# ---------------------------------------------------------------- Vancouver walk: two full steps, arms opposite to legs
S={i:new(f'02/Stride/0{i}') for i in (1,2,3,4)}
# feet and knees: leg on her left, then on her right [toe, heel, ankle, knee]
F={1:[(281,651),(222,645),(242,600),(245,451)],2:[(216,649),(158,645),(180,593),(180,490)],3:[(221,650),(155,645),(177,593),(187,477)],4:[(174,635),(126,603),(145,568),(171,477)]}
G={1:[(168,606),(144,548),(180,529),(213,484)],2:[(242,632),(203,567),(216,557),(248,445)],3:[(291,584),(226,626),(245,561),(258,451)],4:[(345,603),(281,651),(281,577),(242,451)]}
# hands and elbows: her right, her left
U={1:[(113,380),(129,277),(329,320),(310,251)],2:[(119,387),(132,277),(329,338),(307,258)],3:[(226,335),(164,284),(332,371),(313,284)],4:[(100,384),(126,290),(348,310),(300,277)]}
body=[(205,95),(230,40),(180,170),(265,170),(235,240),(215,310),(265,310),(60,315),(150,60),(290,90)]
hem=[(150,478),(335,455)]
P1=lambda i:F[i]+G[i]+U[i]+body
hip=[(200,330),(285,325)]
def swap(up,low,dx):
    a=S[up]; b=S[low]
    legs=[(172,462),(286,462),(292,484),(330,560),(416,600),(416,680),(40,680),(60,560),(150,515),(174,500)]
    lm=poly(np.ones_like(a),[(x,y-1) for x,y in legs],1.2); rem=poly(np.ones_like(a),[(171,472),(287,468),(300,474),(416,560),(416,680),(30,680),(60,560),(150,506),(168,488)],1.6)
    return over(move(b*lm,1,1,dx,0),a*(1-rem))
b4=swap(3,4,6); b3=swap(4,3,-6)
K=[('4','4',S[4]),('1','1',S[1]),('2','2',S[2]),('3','3',S[3]),('4','3',b4),('1','1',S[1]),('2','2',S[2]),('3','4',b3)]
def pts(l,u):
    l,u=int(l),int(u); d=0 if l==u else (6 if l==4 else -6); return [(x+d,y) for x,y in F[l]+G[l]]+U[u]+body+hem+hip
walk=[]
for i,(l,u,a) in enumerate(K):
    L,V,b=K[(i+1)%8]; p,q=pts(l,u),pts(L,V)
    if l=='4': q=q[4:8]+q[:4]+q[8:]            # the rear leg lifts, the front leg takes the weight
    walk+= [a]+morph(a,b,p,q,2)
stand=old('02/Arushi/10')
sp=[(216,650),(150,645),(178,595),(180,480)]+[(262,650),(200,645),(225,595),(232,480)]+[(110,395),(126,290),(332,395),(312,285)]+body+hem+hip
settle=morph(S[4],stand,pts(4,4),sp,4)

# ---------------------------------------------------------------- Delhi: a shared smile
A4,J4=old('07/Arushi/04'),old('07/Jatin/04'); As,Js=match(new('07/Smile/Arushi'),A4),match(new('07/Smile/Jatin'),J4)
seat=[(560,240),(900,240),(570,430),(880,430),(620,750),(850,750),(735,330)]
sJ4=[(665,155),(690,183),(740,30),(753,133),(740,205)]+seat; sJs=[(632,138),(673,188),(690,30),(720,133),(738,200)]+seat
sA=[(330,60),(300,110),(345,215),(210,260),(430,240),(130,740),(550,700),(330,440)]
smA=morph(A4,As,[(388,158),(372,185)]+sA,[(393,147),(378,178)]+sA,3)+[As]; smJ=morph(J4,Js,sJ4,sJs,4)+[Js]
# ---------------------------------------------------------------- Haldi: laughter
A8,J8=old('08/Arushi/04'),old('08/Jatin/04'); a1,a2=[match(new(f'08/Joy/Arushi/0{i}'),A8,(100,300,700,1080)) for i in (1,2)]; j1,j2=[match(new(f'08/Joy/Jatin/0{i}'),J8,(520,240,940,1080)) for i in (1,2)]
ab=[(320,340),(480,360),(300,640),(560,700),(140,1020),(620,1000),(380,1050)]; jb=[(590,280),(870,280),(560,440),(890,440),(725,580),(600,790),(860,790),(640,1040),(830,1040)]
pA8=[(423,208),(412,280),(362,150),(330,230),(473,333),(420,417),(340,500),(440,540)]+ab
pa1=[(428,217),(408,267),(353,130),(320,230),(425,342),(387,392),(308,483),(440,540)]+ab
pa2=[(408,222),(388,267),(347,130),(312,230),(422,338),(367,388),(300,483),(432,540)]+ab
pJ8=[(710,125),(717,193),(722,30),(772,138),(738,222)]+jb; pj1=[(687,122),(703,188),(712,30),(767,125),(733,213)]+jb; pj2=[(682,105),(702,172),(710,27),(768,125),(735,205)]+jb
joyA=morph(A8,a1,pA8,pa1,4)+[a1]+morph(a1,a2,pa1,pa2,3)+[a2]; joyJ=morph(J8,j1,pJ8,pj1,3)+[j1]+morph(j1,j2,pj1,pj2,3)+[j2]
# ---------------------------------------------------------------- the dance: one full turn, hair and lehenga in flow
OX=40; wide=lambda a:cv2.copyMakeBorder(a,0,0,OX,OX,cv2.BORDER_CONSTANT,value=0)
c={i:cell(i) for i in range(1,10)}
him=over(poly(c[6],[(243,232),(418,232),(418,418),(243,418)],.6),poly(c[3],[(171,0),(418,0),(418,236),(250,236),(250,150),(238,110),(207,62),(190,49),(171,36)],.6))
cut={3:[(0,0),(207,0),(208,48),(197,54),(197,82),(225,160),(290,330),(290,372),(268,385),(262,418),(0,418)],4:[(0,0),(198,0),(203,46),(198,54),(215,110),(235,240),(288,320),(288,362),(262,390),(250,418),(0,418)],
5:[(0,0),(203,0),(207,40),(202,50),(216,110),(235,240),(286,335),(284,370),(255,390),(250,418),(0,418)],6:[(0,0),(206,0),(207,66),(196,72),(196,96),(216,125),(225,230),(270,335),(270,370),(250,392),(245,418),(0,418)]}
q={3:[(155,60),(133,85),(140,118),(145,175),(200,38),(185,75),(28,350),(283,350),(150,398)],4:[(145,65),(145,95),(150,125),(160,180),(190,30),(200,105),(8,348),(283,345),(145,400)],
5:[(165,57),(170,85),(165,120),(165,178),(195,25),(205,95),(28,345),(283,350),(155,402)],6:[(140,62),(158,90),(150,120),(145,180),(200,60),(196,130),(22,355),(265,350),(140,403)]}
Z,DX,DY=1.03,-28,-16; reg=lambda p:[(x*Z+DX+OX,y*Z+DY) for x,y in p]
her={}
for i in (3,4,5,6):
    # every drawing holds his hand at the same point, so his arm never jumps
    a=poly(match(new(f'09/Twirl/0{i}'),c[3],(0,100,250,418)),cut[i],.6); cx,cy=q[i][4]; tx,ty=(177-DX)/Z,(20-DY)/Z
    r=[p for k,p in enumerate(q[i]) if k not in (4,5)]+[(60,130),(120,240)]; e=q[i][5]; f=(e[0]+(tx-cx)*.5,e[1]+(ty-cy)*.5)
    a=bend(a,r+[(cx,cy),(cx+12,cy+10),(cx-8,cy+12),e],r+[(tx,ty),(tx+12,ty+10),(tx-8,ty+12),f],0); q[i][4]=(tx,ty); q[i][5]=f
    her[i]=np.clip(cv2.warpAffine(a,np.array([[Z,0,DX+OX],[0,Z,DY]],np.float32),(418+2*OX,418),flags=cv2.INTER_CUBIC),0,1)
him=wide(him); H3=wide(poly(c[3],[(0,0),(187,0),(187,38),(182,46),(184,70),(205,130),(236,200),(264,320),(262,345),(246,372),(246,418),(0,418)],.6))
o=lambda p:[(x+OX,y) for x,y in p]
q3=o([(145,48),(145,80),(145,108),(145,170),(175,20),(105,60),(20,350),(245,355),(130,392)]); q6=o([(130,50),(140,80),(135,108),(130,170),(212,115),(180,155),(28,345),(230,350),(125,395)])
turn=[over(him,x) for x in morph(H3,her[3],q3,reg(q[3]),6)]+[over(him,her[3])]
for a,b in ((3,4),(4,5),(5,6)): turn+=[over(him,x) for x in morph(her[a],her[b],reg(q[a]),reg(q[b]),6)]+[over(him,her[b])]
still=o([(293,18),(270,80),(320,110),(375,235),(320,398),(262,392)])
turn+=morph(turn[-1],wide(c[6]),reg(q[6])+o([(200,38),(240,68)])+still,q6+o([(235,130),(255,155)])+still,8)+[wide(c[6])]
# the last look: the smile of drawing 6 on the resting pose
hd=[(100,46),(166,46),(176,70),(174,104),(158,118),(130,113),(112,98)]
rest=wide(c[1]*(1-poly(np.ones_like(c[1]),hd,2.5)[...,:1])+poly(move(c[6],1,1,6,-1),hd,2.5))
low=o([(130,50),(140,80),(135,108),(130,170),(208,183),(170,190),(28,345),(225,360),(125,395),(225,185),(265,165)]); lift=q6+o([(235,130),(255,155)])
end=morph(wide(c[6]),rest,lift+still,low+still,5)+[rest]
# ---------------------------------------------------------------- the wedding: he bows, she bows in answer
half=lambda a,l:poly(a,[(0,0),(208,0),(208,418),(0,418)] if l else [(208,0),(418,0),(418,418),(208,418)],.3)
gA=[(129,44),(155,80),(107,87),(151,113),(110,176),(181,173),(144,182),(95,128),(173,117),(95,206),(195,317),(99,380),(121,400),(155,397)]
gB=[(160,54),(162,102),(119,79),(150,132),(97,180),(164,187),(123,185),(90,124),(160,132),(67,195),(178,321),(70,376),(108,402),(149,397)]; gB=[(x+8,y) for x,y in gB]
bA=match(new('10/Namaste/Arushi/02'),half(c[9],1)); bA=move(bA,1,1,8,0); bowA=morph(half(c[9],1),bA,gA,gB,6)+[bA]
hJ=[(255,21),(236,76),(262,91),(255,102),(333,87),(234,165),(310,163),(277,73),(251,221),(333,213),(303,269),(251,387),(318,391),(240,400),(295,398)]
hB=[(236,37),(228,95),(252,106),(243,117),(336,84),(249,173),(310,165),(280,76),(269,224),(347,210),(317,271),(262,387),(343,391),(254,398),(313,398)]; hB=[(x-15,y) for x,y in hB]
h8=[(263,17),(243,61),(259,76),(263,102),(326,87),(215,165),(304,165),(270,76),(237,213),(315,212),(294,269),(233,387),(307,395),(237,398),(289,400)]
bJ=move(match(new('10/Namaste/Jatin/02'),half(c[9],0)),1,1,-15,0); bowJ=morph(half(c[9],0),bJ,hJ,hB,5)+[bJ]; upJ=morph(half(c[9],0),half(c[8],0),hJ,h8,4)+[half(c[8],0)]
if __name__=='__main__':
    if '--view' in sys.argv:
        crop=lambda L,b:[x[b[1]:b[3],b[0]:b[2]] for x in L]
        show([strip([A4]+smA,330),strip([J4]+smJ,330)],'/tmp/x1.jpg'); show([strip(crop([A8]+joyA,(100,100,660,700)),260),strip(crop([J8]+joyJ,(540,0,920,600)),260)],'/tmp/x2.jpg')
        show([strip(turn[i:i+7],330) for i in (0,7,14,21)]+[strip(end,330)],'/tmp/x3.jpg'); show([strip([half(c[9],1)]+bowA,330),strip([half(c[9],0)]+bowJ,330),strip([half(c[9],0)]+upJ,330)],'/tmp/x4.jpg')
    else:
        import shutil,glob
        def seq(base,frames,first=1):
            for i,f in enumerate(frames): save(f'{base}/{i+first}',f)
        seq('02/Walk',walk,0); seq('02/Settle',settle); seq('07/SmileA',smA); seq('07/SmileJ',smJ); seq('08/JoyA',joyA); seq('08/JoyJ',joyJ); seq('M/turn',turn); seq('M/end',end)
        seq('N/A',[half(c[9],1)]+bowA,0); seq('N/J',[half(c[9],0)]+bowJ,0); seq('N/Up',upJ)
        for i in (1,2,3,4): save(f'07/Strut/{i}',new(f'07/Strut/0{i}'))
        for k in ('marigold','rose','petal-white'):
            for i in (1,2,3): save(f'fx/{k}/{i}',new(f'fx/Loose/{k}/0{i}'))
        # drawings these replace
        gone=[k for k in inv if k in ('fx/marigold','fx/rose','fx/petal-white','M/00') or k.startswith(('M/3-4','M/4-5','M/5-0','M/0-6','M/6-1')) or (k.startswith('02/Arushi/') and k.split('/')[2] not in ('10','11','12','10-11','11-12'))]
        for k in gone: inv.pop(k); os.remove(P+k+'.webp')
        for d,_,f in sorted(os.walk(P),reverse=True):
            if not os.listdir(d): os.rmdir(d)
        json.dump(dict(sorted(inv.items())),open('src/images.json','w'),indent=0); print(len(inv),sum(os.path.getsize(P+k+'.webp') for k in inv)/1e6,'MB')

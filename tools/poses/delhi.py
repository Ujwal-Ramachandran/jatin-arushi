"""Delhi: the couple sits still; their heads tilt slowly towards each other and they smile. Run from the project root:
python3 tools/poses/delhi.py <HD frames folder>"""
import sys,os,json,numpy as np,cv2
from PIL import Image
D=sys.argv[1]+'/03-Delhi/'; Z=.62
def load(i):
    a=cv2.imread(f'{D}{i:03d}.png',-1);al=a[...,3:].astype(np.float32)/255;p=np.dstack([a[...,:3]*al,al*255]);return cv2.resize(p,None,fx=Z,fy=Z,interpolation=cv2.INTER_AREA).astype(np.float32)
BG=np.array([206,204,178],np.float32); comp=lambda p:np.clip(p[...,:3]+BG*(1-p[...,3:]/255),0,255).astype(np.uint8)
K={i:load(i) for i in (4,5,6,7,8)};H,W=K[8].shape[:2];base=K[8]
def poly(p,soft):
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[(np.array(p)*Z).astype(np.int32)],255);return cv2.GaussianBlur(m,(0,0),soft).astype(np.float32)[...,None]/255
# line each drawing up with the same body, by the clothes alone
torso=np.zeros((H,W),np.uint8);torso[int(950*Z):int(1900*Z),int(600*Z):int(2100*Z)]=255;sift=cv2.SIFT_create(4000);g=lambda p:cv2.cvtColor(comp(p),cv2.COLOR_BGR2GRAY)
kb,db=sift.detectAndCompute(g(base),torso)
MM={}
for i in (4,5,6,7):
    k,d=sift.detectAndCompute(g(K[i]),torso);m=[a for a,b in cv2.BFMatcher().knnMatch(d,db,k=2) if a.distance<.75*b.distance]
    M,inl=cv2.estimateAffinePartial2D(np.float32([k[q.queryIdx].pt for q in m]),np.float32([kb[q.trainIdx].pt for q in m]),ransacReprojThreshold=3);print(i,len(m),int(inl.sum()),np.round(M,3).tolist())
    MM[i]=M;K[i]=np.clip(cv2.warpAffine(K[i],M,(W,H),flags=cv2.INTER_CUBIC),0,255)
# the neck and collar always come from the still body
def cr(p): return [((790+1.04*x-802.5)/.4203+1280,(20+1.04*y-1155)/.4203+2840) for x,y in p]
nk=np.maximum(poly(cr([(158,206),(186,203),(215,232),(212,270),(140,270),(140,238)]),2),poly(cr([(55,224),(92,224),(112,250),(112,275),(55,275)]),2))
HIS=[(1200,100),(1900,100),(1900,560),(1830,640),(1755,712),(1680,772),(1580,808),(1500,768),(1450,728),(1330,716),(1215,640),(1200,300)]
HER=[(600,250),(1100,250),(1215,520),(1215,700),(1130,735),(1060,760),(985,800),(940,830),(600,830),(560,600)]
mj,ma=poly(HIS,3),poly(HER,7)
def flow(a,b):
    A,B=[cv2.GaussianBlur(cv2.cvtColor(comp(x),cv2.COLOR_BGR2GRAY),(0,0),1.6) for x in (a,b)];d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);d.setPatchSize(16);d.setVariationalRefinementAlpha(60);d.setVariationalRefinementIterations(12);f=d.calc(A,B,None);return cv2.GaussianBlur(f,(0,0),9)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);warp=lambda a,f:np.clip(cv2.remap(a,(xx+f[...,0]).astype(np.float32),(yy+f[...,1]).astype(np.float32),cv2.INTER_CUBIC),0,255)
ss=lambda t:t*t*(3-2*t)
from scipy.interpolate import RBFInterpolator
# his eyes, brows, nose, mouth, chin and hair in each drawing
FACE={5:[(1480,465),(1613,460),(1420,432),(1520,420),(1565,420),(1667,428),(1555,537),(1502,587),(1612,587),(1548,703),(1307,437),(1523,162)],
6:[(1442,490),(1592,478),(1400,453),(1487,437),(1550,437),(1653,437),(1522,557),(1467,612),(1608,600),(1533,720),(1297,437),(1517,165)],
7:[(1380,497),(1505,467),(1343,453),(1407,437),(1458,437),(1577,433),(1430,562),(1400,612),(1538,587),(1488,720),(1263,378),(1505,162)],
8:[(1365,515),(1462,470),(1332,490),(1385,462),(1395,437),(1510,417),(1382,578),(1423,628),(1523,578),(1457,725),(1285,387),(1515,162)]}
MM[8]=np.float32([[1,0,0],[0,1,0]])
def dense(src,dst):
    e=[(0,0),(W,0),(0,H),(W,H),(W*.5,H*.33),(W*.7,H*.33),(W*.62,H*.29),(W*.8,H*.3),(W*.8,H*.1),(W*.4,H*.25)];st=8;gx,gy=np.meshgrid(np.arange(0,W+st,st),np.arange(0,H//2+st,st));q=np.c_[gx.ravel(),gy.ravel()].astype(float);D=np.array(list(dst)+e,float)
    f=RBFInterpolator(D,np.array(list(src)+e,float)-D,kernel='linear',smoothing=.5)(q).reshape(*gx.shape,2).astype(np.float32);f=cv2.GaussianBlur(f,(0,0),2);o=np.zeros((H,W,2),np.float32);h=H//2;o[:h]=cv2.remap(f,xx[:h]/st,yy[:h]/st,cv2.INTER_LINEAR);return o
def between(a,b,n,i=None,j=None):
    o=[]
    if i in FACE: pa,pb=[np.array([MM[q]@np.array([x*Z,y*Z,1]) for x,y in FACE[q]]) for q in (i,j)]
    else: F,G=flow(a,b),flow(b,a)
    for q in range(1,n+1):
        t=q/(n+1);k=ss(np.clip((t-.36)/.28,0,1))
        if i in FACE:
            p=pa*(1-t)+pb*t;A,B=warp(a,dense(pa,p)),warp(b,dense(pb,p))
            if 0<k<1: F=flow(A,B);G=flow(B,A);A,B=warp(A,k*G),warp(B,(1-k)*F)
        else: A,B=warp(a,-(1-t)*t*F+t*t*G),warp(b,(1-t)**2*F-t*(1-t)*G)
        C=A*(1-k)+B*k
        if 0<k<1:  # keep the outline solid, never see-through
            al=C[...,3:]/255;sh=np.clip((al-.5)*4+.5,0,1);C=np.dstack([C[...,:3]/np.maximum(al,.02)*sh,sh*255]).astype(np.float32)
        o.append(C)
    return o
CW,CH=1605,1252;s=(751*1.5)/(2680*Z);M=np.array([[s,0,CW/2-s*W/2],[0,s,1.5*770-s*2840*Z]],np.float32);inv=json.load(open('src/images.json'))
for k in [k for k in inv if k.startswith(('07/Arushi','07/Jatin','07/Smile'))]: os.remove('public/paint/'+k+'.webp');del inv[k]
def save(k,a):
    a=np.clip(cv2.warpAffine(a,M,(CW,CH),flags=cv2.INTER_AREA),0,255);al=np.maximum(a[...,3:],.5)/255;im=Image.fromarray((np.dstack([np.clip(a[...,:3]/al,0,255)[...,::-1],a[...,3]])+.5).astype(np.uint8),'RGBA')
    b=im.getchannel('A').point(lambda v:255*(v>6)).getbbox();os.makedirs(os.path.dirname('public/paint/'+k),exist_ok=True);im.crop(b).save('public/paint/'+k+'.webp',quality=90,method=4);inv[k]=[CW,CH,b[0],b[1],b[2]-b[0],b[3]-b[1]]
hole=cv2.GaussianBlur(cv2.erode((ma[...,0]>.5).astype(np.uint8),np.ones((3,3)),iterations=34),(0,0),3).astype(np.float32)[...,None]
full=lambda h:(base*(1-mj)+h*mj)*(1-hole)      # everything but her head
head=lambda h:h*ma
# one real drawing each, gently tilting into place, then the smile
def tilt(img,pts,pivot,deg,lift):
    r=np.deg2rad(deg);p=np.array(pts,float);c=np.array(pivot,float);d=p-c;q=c+np.c_[d[:,0]*np.cos(r)-d[:,1]*np.sin(r),d[:,0]*np.sin(r)+d[:,1]*np.cos(r)]+[0,lift]
    return warp(img,dense(p,q))
his=[MM[7]@np.array([x*Z,y*Z,1]) for x,y in FACE[7]+[(1660,540),(1700,300),(1620,650)]]
hers=[MM[7]@np.array([x*Z,y*Z,1]) for x,y in [(1000,500),(1100,480),(1140,610),(1060,630),(1130,690),(920,380),(700,520),(720,690),(920,740)]]
for name,smile,pts,piv,put,deg,n in (('Jatin','SmileJ',his,(1560*Z,790*Z),full,5,7),('Arushi','SmileA',hers,(1000*Z,840*Z),head,-2.4,7)):
    at=lambda u:tilt(K[7],pts,piv,deg*(1-u),-4*Z*(1-u)) if u<1 else K[7]
    for i in range(4): save(f'07/{name}/{i+1:02d}',put(at(i/3)))
    for i in range(3):
        for q in range(1,n+1): save(f'07/{name}/{i+1}-{i+2}/{q}',put(at((i+q/(n+1))/3)))
    L=between(K[7],K[8],16,*((7,8) if name=='Jatin' else ()))+[K[8]]
    for q,f in enumerate(L): save(f'07/{smile}/{q+1}',put(f))
json.dump(dict(sorted(inv.items())),open('src/images.json','w'),indent=0)

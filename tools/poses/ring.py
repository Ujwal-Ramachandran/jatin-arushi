"""Builds the ring close-up layers in public/paint/09/Detail from the two hand drawings."""
import sys, json, numpy as np, cv2, os
from PIL import Image, ImageDraw
P=(sys.argv[1] if len(sys.argv)>1 else 'public/paint/')+'09/Detail/'
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scipy.interpolate import RBFInterpolator
def pre(n):
    a=np.asarray(Image.open(P+n+'.webp').convert('RGBA')).astype(np.float32); a=a.copy(); a[...,:3]*=a[...,3:]/255; return a
def save(x,n):
    q=np.maximum(x[...,3:],1e-3); o=x.copy(); o[...,:3]=np.clip(x[...,:3]*255/q,0,255)
    Image.fromarray(np.clip(o+.5,0,255).astype(np.uint8),'RGBA').save(P+n+'.webp',quality=94,method=5)
def mask(shape,pts,soft=1.2):
    h,w=shape[:2]; m=Image.new('L',(w*4,h*4),0); ImageDraw.Draw(m).polygon([(x*4,y*4) for x,y in pts],fill=255)
    m=np.asarray(m.resize((w,h),Image.LANCZOS)).astype(np.float32)/255; return cv2.GaussianBlur(m,(0,0),soft)[...,None]
sizes={}
# ---- her hand: the ring finger, turned gently up from the knuckle, as its own layer
a=pre('Arushi-hand'); H,W=a.shape[:2]
lx=[690,720,760,800,820,850,880,905,925,945]; ly=[76,79,82,85.5,87.5,93,101,107.5,112,112]
tx=[690,720,760,790,810,840,870,905,945]; ty=[66,68,68.5,68.5,71,77,82,86.5,92]
m=mask(a.shape,[(690,40),(960,60),(960,113)]+list(zip(lx[::-1],ly[::-1])),.4)[...,0]
X=np.arange(W,dtype=np.float32); ramp=np.clip((X-700)/45,0,1)
save(a*(1-(m*ramp)[...,None]),'Arushi-front')
T=np.interp(X,tx,ty); B=np.interp(X,lx,ly); u=np.clip((X-690)/255,0,1); lift=30*u**1.05
k=np.ones(41)/41; pad=lambda v:np.convolve(np.pad(v,20,'edge'),k,'valid')
lift=pad(lift); thick=pad(np.maximum(B-T,np.interp(X,[690,740,800,860,905,945],[18,27,29,28,26,22]))); T2=T-lift
yy=np.arange(H,dtype=np.float32)[:,None]; mx=np.repeat(X[None],H,0).astype(np.float32); v=np.clip((yy-T2[None])/thick[None],0,1)
R=lambda s,my:np.clip(cv2.remap(s,mx,my.astype(np.float32),cv2.INTER_CUBIC,borderValue=0),0,255)
body=R(a,T[None]+2+(B-T-5)[None]*v); aa=np.maximum(body[...,3:],1)/255; body=np.concatenate([body[...,:3]/aa,np.full((H,W,1),255.)],2)
# round it: light from above, shade below
body[...,:3]*=(1.03-.30*np.clip((v-.55)/.45,0,1)**1.5)[...,None]*np.array([1,.985,.97]); body=np.clip(body,0,255)
al=np.clip(yy-T2[None]+.5,0,1)*np.clip((T2+thick)[None]-yy+.5,0,1)*np.clip((X-688)/6,0,1)[None]; body*=al[...,None]
tip=R(a*m[...,None],(yy-T2[None])/thick[None]*(B-T)[None]+T[None]); kk=np.clip((X-903)/16,0,1)[None,:,None]
f=body*(1-kk)+tip*kk; f[:,960:]=0; save(f,'Arushi-ring-finger')
axis=(T2+thick/2); print('axis',{x:round(float(axis[x]),1) for x in (700,740,762,800,850,900,945)},'thick',round(float(thick[762]),1),round(float(thick[900]),1))
# ---- his hand: five frames from holding to open; "tips" lies over the ring and her finger
j=pre('Jatin-hand'); h,w=j.shape[:2]
tipsm=np.maximum(mask(j.shape,[(0,100),(60,70),(110,30),(170,15),(330,0),(330,60),(250,104),(172,99),(120,122),(75,158),(40,170),(0,170)]),mask(j.shape,[(0,178),(60,180),(110,186),(160,207),(230,209),(260,215),(300,330),(0,330)]))
fixed=[(325,17),(290,26),(250,32),(500,200),(560,350),(700,150),(700,400),(880,130),(880,420),(420,320),(360,40),(400,150),(330,220),(260,140),(200,150),(180,200),(240,205),(0,0),(440,0),(886,0),(0,434),(440,434),(886,434),(300,300)]
src=[(20,140),(45,160),(70,95),(110,100),(150,50),(180,97),(20,215),(60,187),(60,250),(130,190),(120,262),(200,285)]
def bend(img,t):
    d=[(20-6*t,140-34*t),(45-4*t,160-33*t),(70-2*t,95-27*t),(110,100-22*t),(150,50-11*t),(180,97-8*t),(20-4*t,215+24*t),(60-3*t,187+22*t),(60-3*t,250+22*t),(130,190+12*t),(120,262+12*t),(200,285+3*t)]
    s=8; gx,gy=np.meshgrid(np.arange(0,w+s,s),np.arange(0,h+s,s)); q=np.c_[gx.ravel(),gy.ravel()].astype(float)
    g=RBFInterpolator(np.array(d+fixed,float),np.array(src+fixed,float),kernel='linear',smoothing=1)(q).reshape(*gx.shape,2).astype(np.float32); g=cv2.GaussianBlur(g,(0,0),1.3,borderType=cv2.BORDER_REPLICATE)
    y,x=np.mgrid[0:h,0:w].astype(np.float32); g=cv2.remap(g,x/s,y/s,cv2.INTER_LINEAR); return np.clip(cv2.remap(img,g[...,0],g[...,1],cv2.INTER_CUBIC,borderValue=0),0,255)
for i in range(6):
    t=i/5; save(bend(j,t) if i else j,f'Jatin-hold-{i}'); save(bend(j*tipsm,t) if i else j*tipsm,f'Jatin-tips-{i}')
    sizes[f'09/Detail/Jatin-hold-{i}']=[w,h]; sizes[f'09/Detail/Jatin-tips-{i}']=[w,h]
if os.path.exists('src/images.json'):
    inv=json.load(open('src/images.json')); inv.update(sizes); json.dump(dict(sorted(inv.items())),open('src/images.json','w'),indent=0)

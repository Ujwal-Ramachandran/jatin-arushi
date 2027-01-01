"""The ring close-up, in layers: her hand, his hand closing and opening, his fingertip in front, and the ring.
Run from the project root: python3 tools/poses/hands.py <HD frames folder> [--view DIR]"""
import sys,numpy as np,cv2
from puppet import Art,BG,comp
from scipy.interpolate import RBFInterpolator
SRC=sys.argv[1].rstrip('/')+'/'; VIEW=sys.argv[sys.argv.index('--view')+1] if '--view' in sys.argv else None; ART=Art()
save=lambda k,a,q:ART.save(k,a,q)
def load(d,i,h):
    a=cv2.imread(f'{SRC}{d}/{i:03d}.png',-1); al=a[...,3:].astype(np.float32)/255; p=np.dstack([a[...,:3]*al,al*255]); s=h/a.shape[0]
    return cv2.resize(p,None,fx=s,fy=s,interpolation=cv2.INTER_AREA).astype(np.float32)
def warp(a,f):
    h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32); o=np.clip(cv2.remap(a,x+f[...,0],y+f[...,1],cv2.INTER_CUBIC,borderValue=0),0,255); o[...,:3]=np.minimum(o[...,:3],o[...,3:]); return o
def dense(src,dst,w,h):
    e=[(x,y) for x in (-w*.15,w*.5,w*1.15) for y in (-h*.15,h*1.12)]+[(-w*.15,h*.5),(w*1.15,h*.5)]; st=10
    gx,gy=np.meshgrid(np.arange(0,w+st,st),np.arange(0,h+st,st)); q=np.c_[gx.ravel(),gy.ravel()].astype(float); D=np.array(dst+e,float)
    f=RBFInterpolator(D+np.random.default_rng(1).normal(0,.01,D.shape),np.array(src+e,float)-D,kernel='linear',smoothing=1.5)(q).reshape(*gx.shape,2).astype(np.float32)
    f=cv2.GaussianBlur(f,(0,0),1.1); y,x=np.mgrid[0:h,0:w].astype(np.float32); return cv2.remap(f,x/st,y/st,cv2.INTER_LINEAR)
def hands(k=.8,left=500):
    """Her hand, his hand closing and opening, his fingertip in front, and the ring: in his fingers and on hers."""
    raw=lambda i:load('05b-Engagement-Ring-Closeup',i,1280); her,worn,hold,opened=raw(1),raw(2),raw(3),raw(4); H,W=her.shape[:2]
    def area(p,soft=.7):
        m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.array(p,np.int32)],255,cv2.LINE_AA); return cv2.GaussianBlur(m,(0,0),soft).astype(np.float32)[...,None]/255
    # the ring she wears: whatever differs between her hand with it and without it
    d=np.abs(worn[...,:3]-her[...,:3]).max(2); m=np.zeros((H,W),np.uint8); m[478:622,1355:1450]=(d[478:622,1355:1450]>26)*255
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)); n,l,st,_=cv2.connectedComponentsWithStats(m); m=((l==1+np.argmax(st[1:,4]))*255).astype(np.uint8)
    on=worn*(cv2.GaussianBlur(m,(0,0),.8).astype(np.float32)[...,None]/255)
    # the ring between his fingers
    gem=[(964,436),(978,422),(1031,428),(1043,450),(1032,480),(1002,493),(973,472)]
    rim=[(974,458),(955,488),(946,525),(948,556),(959,581),(974,592),(990,593),(1009,585),(1026,561),(1035,525),(1037,495),(1031,472)]
    gap=[(983,484),(973,502),(969,526),(971,555),(979,571),(986,573),(1000,565),(1009,549),(1017,520),(1016,495),(1014,486),(1002,492)]
    ring=np.maximum(area(gem),area(rim)*(1-area(gap))); hoop=hold*ring
    # his hand without it: mend the finger and thumb behind the ring
    al=hold[...,3:]/255; flat=np.clip(hold[...,:3]/np.maximum(al,.02),0,255).astype(np.uint8); hole=(cv2.dilate(ring[...,0],np.ones((7,7)))>.05).astype(np.uint8)*255
    thumb=area([(968,600),(985,577),(1002,563),(1030,552),(1060,546),(1060,640),(968,640)],.5); skin=cv2.inpaint(flat,hole,5,cv2.INPAINT_TELEA)
    fingers=np.maximum(thumb,area([(930,380),(1060,380),(1040,418),(1020,426),(990,433),(960,437)],.5)); keep=al*(1-hole[...,None]/255.)+fingers*(hole[...,None]/255.)
    line=np.zeros((H,W),np.uint8); cv2.polylines(line,[np.array([(950,436),(970,435),(995,430),(1018,423),(1040,414)],np.int32)],False,255,11,cv2.LINE_AA); cv2.polylines(line,[np.array([(962,606),(972,592),(986,577),(1003,565),(1030,553),(1050,549)],np.int32)],False,255,11,cv2.LINE_AA)
    ln=(line.astype(np.float32)[...,None]/255)*(cv2.dilate(hole,np.ones((9,9)))[...,None]/255.); ink=np.array([24,48,98],np.float32)
    clean=np.dstack([skin.astype(np.float32)*keep,keep*255]); clean=clean*(1-ln)+np.dstack([np.ones((H,W,3),np.float32)*ink,np.full((H,W),255,np.float32)])*ln; clean=np.where(hole[...,None]>0,clean,hold)
    # opening his fingers
    fix=[(1260,160),(1600,185),(1500,560),(1700,860),(1960,560),(2100,900),(1400,450),(1250,330)]
    a=[(915,405),(1010,425),(1060,265),(1130,360),(965,640),(1020,560),(1180,700),(1200,570)]+fix; b=[(852,185),(985,262),(1060,140),(1130,265),(980,815),(1060,740),(1200,860),(1250,700)]+fix; L=[clean]
    for t in (.2,.4,.6,.8):
        mid=[(p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])) for p,q in zip(a,b)]; L.append(warp(clean if t<.3 else opened,dense(a if t<.3 else b,mid,W,H)))
    L.append(opened)
    # her blouse has short sleeves, so her bare arm carries on instead of the cuff
    wide=lambda q:cv2.copyMakeBorder(q,0,0,left,0,cv2.BORDER_CONSTANT,value=0)
    arm=wide(her); c0=left+352; col=her[:,347:357].mean(1); col=cv2.GaussianBlur(col[:,None],(1,7),0)[:,0]; patch=her[610:740,760:960,:3]; grain=patch-cv2.GaussianBlur(patch,(0,0),9); grain=np.concatenate([grain,grain[:,::-1]],1); grain=np.concatenate([grain,grain[::-1]],0)
    for x in range(c0):
        u=(c0-x); ys=780+(np.arange(H)-780)/(1+u*.00016); v=np.stack([np.interp(ys,np.arange(H),col[:,q]) for q in range(4)],1); body=(v[:,3]>250)&(v[:,2]>150); v[:,:3]+=grain[np.arange(H)%grain.shape[0],x%grain.shape[1]]*body[:,None]; blend=np.clip((c0-x)/6,0,1); arm[:,x]=arm[:,x]*(1-blend)+np.clip(v,0,255)*blend
    sm=lambda q:cv2.resize(q,None,fx=k,fy=k,interpolation=cv2.INTER_AREA)
    # only the pointing finger passes in front of her hand, not the curled ones
    X,Y=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32)); front=np.maximum(np.clip((1204-X)/4,0,1)*np.clip((498-Y)/6,0,1),np.clip((1283-X)/4,0,1)*np.clip((322-Y)/4,0,1))[...,None]
    out={'Her':arm,'Hoop':wide(hoop),'Worn':wide(on)}|{f'His-{i}':wide(q) for i,q in enumerate(L)}|{f'Tip-{i}':wide(q*front) for i,q in enumerate(L)}
    if VIEW: cv2.imwrite(f'{VIEW}/hands.jpg',np.vstack([np.hstack([cv2.resize(comp(out[q]),None,fx=.36,fy=.36,interpolation=cv2.INTER_AREA) for q in r]) for r in (('Her','Worn'),('His-0','Hoop'),('His-1','His-2'),('His-3','Tip-0'))]))
    else:
        for q,v in out.items(): save('09/Hand/'+q,sm(v.astype(np.float32)),92)
    print('hands',len(out))
hands()
if not VIEW: ART.done()

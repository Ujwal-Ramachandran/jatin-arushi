"""Moves one drawing of a person by its parts: legs, arms, head and cloth. Faces are only ever turned as a whole,
never stretched, and clothes keep the same brush strokes from frame to frame."""
import os,json,numpy as np,cv2
from PIL import Image
from scipy.interpolate import RBFInterpolator
BG=np.array([206,204,178],np.float32)
ease=lambda t,a=0.,b=1.:(lambda p:p*p*(3-2*p))(min(1,max(0,(t-a)/(b-a))))
class Stage:
    """A working sheet. Points are always given in pixels of the original drawings; S is the working scale."""
    def __init__(s,W,H,S): s.S=S; s.W,s.H=round(W*S),round(H*S); y,x=np.mgrid[0:s.H,0:s.W].astype(np.float32); s.x,s.y=x,y
    def load(s,p,M=None):
        a=cv2.imread(p,-1); al=a[...,3:].astype(np.float32)/255; q=np.dstack([a[...,:3]*al,al*255]).astype(np.float32); q=cv2.resize(q,None,fx=s.S,fy=s.S,interpolation=cv2.INTER_AREA)
        o=np.zeros((s.H,s.W,4),np.float32); h,w=min(s.H,q.shape[0]),min(s.W,q.shape[1]); o[:h,:w]=q[:h,:w]
        return o if M is None else s.affine(o,M)
    def affine(s,a,M):
        M=np.array(M,np.float64).copy(); M[:,2]*=s.S; return np.clip(cv2.warpAffine(a,M,(s.W,s.H),flags=cv2.INTER_CUBIC),0,255)
    def mask(s,p,soft=.8):
        m=np.zeros((s.H*2,s.W*2),np.uint8); cv2.fillPoly(m,[np.round(np.array(p,float)*s.S*2).astype(np.int32)],255,cv2.LINE_AA); m=cv2.resize(m,(s.W,s.H),interpolation=cv2.INTER_AREA)
        return (cv2.GaussianBlur(m,(0,0),soft) if soft else m).astype(np.float32)[...,None]/255
    def cut(s,a,p,soft=.8): return a*s.mask(p,soft)
    def warp(s,a,f): return np.clip(cv2.remap(a,s.x+f[...,0],s.y+f[...,1],cv2.INTER_CUBIC,borderValue=0),0,255)
    def bend(s,a,src,dst,hold=(),smooth=.2,step=8):
        """Moves the points src to dst; the points in hold stay where they are."""
        src=np.array(list(src)+list(hold),float)*s.S; dst=np.array(list(dst)+list(hold),float)*s.S; W,H=s.W,s.H
        gx,gy=np.meshgrid(np.arange(0,W+step,step),np.arange(0,H+step,step)); q=np.c_[gx.ravel(),gy.ravel()].astype(float)
        f=RBFInterpolator(dst+np.random.default_rng(1).normal(0,.01,dst.shape),src-dst,kernel='linear',smoothing=smooth)(q).reshape(*gx.shape,2).astype(np.float32)
        return s.warp(a,cv2.remap(f,s.x/step,s.y/step,cv2.INTER_LINEAR))
    def limb(s,a,bones,pose,soft):
        """bones: joints at rest; pose: joints now. Each part moves as a stiff piece and bends softly at the joint."""
        R=[np.array(p,float)*s.S for p in bones]; Q=[np.array(p,float)*s.S for p in pose]; X=np.zeros((s.H,s.W),np.float32); Y=X.copy(); T=X.copy()
        for i in range(len(R)-1):
            u,v=R[i+1]-R[i],Q[i+1]-Q[i]; an=np.arctan2(v[1],v[0])-np.arctan2(u[1],u[0]); c,d=np.cos(an),np.sin(an)
            dx,dy=s.x-Q[i][0],s.y-Q[i][1]; sx,sy=R[i][0]+c*dx+d*dy,R[i][1]-d*dx+c*dy; w=np.ones_like(X)
            if i>0: n=(Q[i]-Q[i-1])/np.linalg.norm(Q[i]-Q[i-1])+v/np.linalg.norm(v); n/=np.linalg.norm(n); w=w*np.clip((n[0]*(s.x-Q[i][0])+n[1]*(s.y-Q[i][1]))/(2*soft[i-1]*s.S)+.5,0,1)
            if i<len(R)-2: m=Q[i+2]-Q[i+1]; n=v/np.linalg.norm(v)+m/np.linalg.norm(m); n/=np.linalg.norm(n); w=w*np.clip(.5-(n[0]*(s.x-Q[i+1][0])+n[1]*(s.y-Q[i+1][1]))/(2*soft[i]*s.S),0,1)
            X+=w*sx; Y+=w*sy; T+=w
        T=np.maximum(T,1e-3); return np.clip(cv2.remap(a,(X/T).astype(np.float32),(Y/T).astype(np.float32),cv2.INTER_CUBIC,borderValue=0),0,255)
    def turn(s,a,pivot,deg,dx=0,dy=0):
        c,d=np.cos(np.deg2rad(deg)),np.sin(np.deg2rad(deg)); x,y=pivot; return s.affine(a,[[c,-d,x-c*x+d*y+dx],[d,c,y-d*x-c*y+dy]])
    def cloth(s,a,patch,poly,soft=.8,line=None,ink=(40,70,110),width=6):
        """Fills a shape with the same cloth, taken from a clean patch (x0,y0,x1,y1) of the drawing."""
        x0,y0,x1,y1=[round(v*s.S) for v in patch]; t=a[y0:y1,x0:x1,:3]; lo=cv2.GaussianBlur(t,(0,0),14); t=t-lo+lo.mean((0,1)); t=np.concatenate([t,t[:,::-1]],1); t=np.concatenate([t,t[::-1]],0)
        t=np.tile(t,(s.H//t.shape[0]+1,s.W//t.shape[1]+1,1))[:s.H,:s.W]; m=s.mask(poly,soft); o=np.dstack([t*m,m*255]).astype(np.float32)
        return o if line is None else s.ink(o,line,ink,width)
    def mend(s,a,hole,patch,grow=5,like=None):
        """Takes something off the cloth: the shading around it carries on underneath, with the cloth's own texture."""
        m=cv2.dilate((hole[...,0]>.02).astype(np.uint8),np.ones((3,3)),iterations=grow); k=4; al=np.maximum(a[...,3:],1)/255; rgb=np.clip(a[...,:3]/al,0,255); ok=((a[...,3]>250)&(m==0)).astype(np.float32); ok=cv2.erode(ok,np.ones((5,5)))
        if like is not None: ok=ok*(s.mask(like,0)[...,0]>.5)
        lo=cv2.resize(rgb*ok[...,None],None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA); w=cv2.resize(ok,None,fx=1/k,fy=1/k,interpolation=cv2.INTER_AREA); o=np.zeros_like(lo); g=np.zeros_like(w)
        for r in (4,8,16,32,64): b=cv2.GaussianBlur(lo,(0,0),r); v=cv2.GaussianBlur(w,(0,0),r); u=np.clip(v*40,0,1)*(1-g); o+=b/np.maximum(v,1e-5)[...,None]*u[...,None]; g+=u
        lo=cv2.resize(o/np.maximum(g,1e-3)[...,None],(s.W,s.H),interpolation=cv2.INTER_LINEAR); tx=s.cloth(a,patch,[(0,0),(9999,0),(9999,9999),(0,9999)],0)[...,:3]; tx=tx-cv2.GaussianBlur(tx,(0,0),14)
        f=cv2.GaussianBlur(m.astype(np.float32),(0,0),1.5)[...,None]; return np.dstack([(rgb*(1-f)+np.clip(lo+tx,0,255)*f)*al,a[...,3]]).astype(np.float32)
    def ink(s,a,line,ink,width):
        m=np.zeros((s.H*2,s.W*2),np.uint8); cv2.polylines(m,[np.round(np.array(line,float)*s.S*2).astype(np.int32)],False,255,max(1,round(width*s.S*2)),cv2.LINE_AA); m=cv2.resize(m,(s.W,s.H),interpolation=cv2.INTER_AREA).astype(np.float32)[...,None]/255
        return a*(1-m)+np.dstack([np.ones((s.H,s.W,3),np.float32)*np.array(ink,np.float32)*m,m*255])
def over(*L):
    o=L[0]
    for t in L[1:]: o=t+o*(1-t[...,3:]/255)
    return o
def shade(a,k): a=a.copy(); a[...,:3]*=k; return a
def comp(p): return np.clip(p[...,:3]+BG*(1-p[...,3:]/255),0,255).astype(np.uint8)
def knee(h,a,l1,l2,side):
    """Where the knee goes for a hip at h and an ankle at a. side: -1 or 1, the way it bends."""
    h,a=np.array(h,float),np.array(a,float); v=a-h; d=np.linalg.norm(v); d2=min(d,(l1+l2)*.9995); x=(l1*l1-l2*l2+d2*d2)/(2*d2); y=np.sqrt(max(0,l1*l1-x*x)); u=v/d; return h+u*x+np.array([-u[1],u[0]])*y*side
class Art:
    """Writes drawings to public/paint and keeps src/images.json in step."""
    def __init__(s): s.inv=json.load(open('src/images.json'))
    def clear(s,*pre):
        for k in [k for k in s.inv if k.startswith(pre)]: del s.inv[k]; os.remove(f'public/paint/{k}.webp')
    def save(s,k,a,q=82):
        al=np.maximum(a[...,3:],.5)/255; im=Image.fromarray((np.dstack([np.clip(a[...,:3]/al,0,255)[...,::-1],a[...,3]])+.5).clip(0,255).astype(np.uint8),'RGBA')
        b=im.getchannel('A').point(lambda v:255*(v>6)).getbbox(); os.makedirs(os.path.dirname(f'public/paint/{k}'),exist_ok=True); im.crop(b).save(f'public/paint/{k}.webp',quality=q,method=4); s.inv[k]=[im.width,im.height,b[0],b[1],b[2]-b[0],b[3]-b[1]]
    def done(s):
        json.dump(dict(sorted(s.inv.items())),open('src/images.json','w'),indent=0)
        for d,_,_ in sorted(os.walk('public/paint'),reverse=True):
            if not os.listdir(d): os.rmdir(d)
def sheet(F,out,cols,h):
    L=[cv2.resize(comp(f),None,fx=h/f.shape[0],fy=h/f.shape[0],interpolation=cv2.INTER_AREA) for f in F]; L+=[np.zeros_like(L[0])]*(-len(L)%cols); cv2.imwrite(out,np.vstack([np.hstack(L[i:i+cols]) for i in range(0,len(L),cols)]),[1,90])
def graft(s,base,other,shift,poly):
    """Puts a part of another drawing (an eye, a mouth, a cheek) into this one, matching the skin around it."""
    d=s.affine(other,[[1,0,shift[0]],[0,1,shift[1]]]); m=(s.mask(poly,0)[...,0]>.5).astype(np.uint8)*255; ys,xs=np.where(m); c=((int(xs.min())+int(xs.max()))//2,(int(ys.min())+int(ys.max()))//2)
    skin=np.array([105,165,240],np.float32); flat=lambda a:np.clip(a[...,:3]+skin*(1-a[...,3:]/255),0,255).astype(np.uint8); r=cv2.seamlessClone(flat(d),flat(base),m.copy(),c,cv2.NORMAL_CLONE).astype(np.float32); f=cv2.GaussianBlur(cv2.erode(m,np.ones((3,3))),(0,0),1.5).astype(np.float32)[...,None]/255
    al=base[...,3:]/255; f=f*(al>.98); return np.dstack([base[...,:3]*(1-f)+r*f,base[...,3]]).astype(np.float32)
def face(s,a,b,pa,pb,t,area):
    """From one look to another, inside the face only: eyes, brows and mouth are lined up first, then one fades into
    the other. Everything outside the face stays exactly as it is."""
    if t<=0: return a
    pa,pb,ar=np.array(pa,float),np.array(pb,float),np.array(area,float); c=ar.mean(0); ring=np.array([q+(q2-q)*u for q,q2 in zip(ar,np.roll(ar,-1,0)) for u in (0,.5)]); hold=list(ring)+list(c+(ring-c)*1.5); m=s.mask(area,2.5)
    if t>=1: return b
    p=pa*(1-t)+pb*t; k=ease(t,.34,.66); A=s.bend(a,pa,p,hold) if k<1 else 0; B=s.bend(b,pb,p,hold) if k>0 else 0; return a*(1-m)+(A*(1-k)+B*k)*m

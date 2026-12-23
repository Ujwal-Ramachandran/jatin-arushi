"""Bend one drawing towards the next (dense optical flow) so a pose change never shows two overlaid people."""
import cv2, numpy as np
from PIL import Image
def load(p, box=None):
    im=Image.open(p).convert('RGBA')
    if box: im=im.crop(box)
    a=np.asarray(im).astype(np.float32)/255; a=a.copy(); a[...,:3]*=a[...,3:]; return a
def gray(a,bg):
    rgb=a[...,:3]+bg*(1-a[...,3:]); return (cv2.cvtColor(rgb.astype(np.float32),cv2.COLOR_RGB2GRAY)*255).astype(np.uint8)
def flow(a,b):
    h,w=a.shape[:2]; s=min(1,520/max(h,w)); f=[]
    for bg in (np.array([1,1,1],np.float32),np.array([.1,.35,.2],np.float32)):
        A=cv2.resize(gray(a,bg),None,fx=s,fy=s,interpolation=cv2.INTER_AREA);B=cv2.resize(gray(b,bg),None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
        d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); d.setFinestScale(1); d.setVariationalRefinementAlpha(40); d.setVariationalRefinementIterations(20)
        f.append(d.calc(A,B,None))
    F=(f[0]+f[1])/2; F=cv2.GaussianBlur(F,(0,0),5)
    return cv2.resize(F,(w,h))/s
def warp(a,F,t):
    h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32)
    # invert the forward field by fixed point iteration
    u=np.zeros_like(F)
    for _ in range(12): u=cv2.remap(F,x-t*u[...,0],y-t*u[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    return cv2.remap(a,x-t*u[...,0],y-t*u[...,1],cv2.INTER_CUBIC,borderValue=0)
def tween(a,b,n):
    F,G=flow(a,b),flow(b,a); out=[]
    for i in range(1,n+1):
        t=i/(n+1); out.append(np.clip(warp(a,F,t) if t<.5 else warp(b,G,1-t),0,1))
    return out
def img(a):
    c=a.copy(); m=np.maximum(c[...,3:],1e-4); c[...,:3]=np.clip(c[...,:3]/m,0,1)
    return Image.fromarray((np.clip(c,0,1)*255+.5).astype(np.uint8),'RGBA')

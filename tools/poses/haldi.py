"""Haldi: both stand still; her arm, their heads and their smiles move. python3 tools/poses/haldi.py <HD frames folder> [--view OUT]"""
import sys; from puppet import *
SRC=sys.argv[1]+'/04-Haldi/'; VIEW=sys.argv[3] if '--view' in sys.argv else None
s=Stage(1200,1472,.85); B=s.load(SRC+'010.png'); two=s.load(SRC+'002.png'); eight=s.load(SRC+'008.png'); fifteen=s.load(SRC+'015.png')
ARM=[(430,530),(472,510),(484,518),(500,545),(530,505),(558,470),(556,445),(575,436),(583,385),(590,362),(618,330),(634,322),(652,332),(658,352),(650,390),(640,420),(622,452),(624,480),(604,500),(592,498),(570,545),(545,605),(520,618),(480,600),(440,576),(424,560)]
arm=s.cut(B,ARM,.6)
# what is behind her arm comes from the drawing where that arm is down
hole=cv2.dilate((s.mask([p for p in ARM],0)[...,0]>.02).astype(np.uint8),np.ones((3,3)),iterations=4).astype(np.float32); cuff=s.mask([(360,420),(470,420),(486,520),(470,512),(428,535),(424,572),(360,560)],0)[...,0]; hole=hole*(1-cuff)*(1-s.mask([(653,378),(646,420),(641,470),(645,540),(720,540),(720,378)],0)[...,0]); hole=cv2.GaussianBlur(hole,(0,0),1.)[...,None]
low=s.affine(two,[[1,0,-24],[0,1,2]])*(1-s.mask([(440,570),(528,570),(528,600),(700,600),(700,700),(440,700)],3))*(1-s.mask([(600,300),(760,300),(760,560),(646,560),(632,470),(626,420)],.7)); hair=s.affine(B,[[1,0,0],[0,1,-62]])
fill=over(s.cut(hair,[(440,560),(530,560),(530,625),(440,625)],3),low); body=B*(1-hole)+fill*hole
gap=(s.mask([(500,560),(565,560),(565,650),(500,650)],0)[...,0]>.5)&(body[...,3]<250); body[...,:3][gap]=0; fl=np.clip(body[...,:3]/np.maximum(body[...,3:]/255,.02),0,255).astype(np.uint8); fl=cv2.inpaint(fl,cv2.dilate(gap.astype(np.uint8),np.ones((5,5))),6,cv2.INPAINT_TELEA); gg=cv2.dilate(gap.astype(np.uint8),np.ones((5,5)))>0; body[gg]=np.dstack([fl,np.full(fl.shape[:2],255,np.uint8)])[gg]
wide=s.mask([(300,120),(530,165),(556,215),(573,260),(583,300),(590,350),(600,470),(300,600)],.6)
# his cheek before the turmeric
CHEEK=[(666,234),(690,216),(724,216),(738,246),(732,284),(706,300),(684,284),(668,260)]; clean=graft(s,body,eight,(-13,-8),CHEEK)
HIS=[(560,60),(840,60),(840,262),(815,262),(790,275),(772,300),(768,325),(720,352),(690,362),(650,352),(612,320),(570,240)]; HER=[(300,120),(540,120),(572,205),(590,265),(602,340),(570,368),(520,376),(494,368),(470,395),(440,420),(310,420)]
mj,ma=s.mask(HIS,3),s.mask(HER,5); hj=s.mask([(300,120),(545,120),(570,205),(588,265),(600,345),(566,352),(520,362),(496,354),(468,380),(430,400),(310,400)],2)
# the laugh: eyes closed, mouth open
JE=[(600,198),(640,190),(700,205),(716,228),(686,238),(676,262),(700,262),(700,285),(672,318),(640,312),(618,285),(606,240)]
AE=[(462,240),(500,232),(545,236),(560,262),(566,300),(566,340),(545,352),(505,345),(492,322),(470,315),(464,280)]
laughJ=graft(s,body,eight,(-13,-8),JE); laughA=graft(s,body,fifteen,(-5,13),AE)
PJ=[(665,232),(627,250),(660,210),(615,232),(635,282),(655,297),(692,271),(672,288),(690,206)]; QJ=[(664,234),(627,254),(667,208),(617,232),(637,279),(652,292),(692,270),(672,290),(697,212)]
PA=[(490,285),(535,262),(478,258),(520,245),(513,328),(556,302),(540,332),(530,300)]; QA=[(487,283),(540,265),(480,261),(522,252),(511,325),(560,300),(545,336),(532,298)]
def tip(a,pts,piv,deg,dx,dy,hold):
    c,d=np.cos(np.deg2rad(deg)),np.sin(np.deg2rad(deg)); return s.bend(a,pts,[(piv[0]+c*(x-piv[0])-d*(y-piv[1])+dx,piv[1]+d*(x-piv[0])+c*(y-piv[1])+dy) for x,y in pts],hold)
Jp=[(620,120),(700,100),(770,130),(790,200),(600,200),(640,260),(690,240),(750,215),(700,330),(660,330),(740,290)]; Jh=[(700,365),(760,345),(790,290),(830,290),(820,400),(640,420),(900,300),(760,420)]
Ap=[(400,220),(460,190),(520,215),(560,270),(575,330),(520,290),(480,340),(540,350),(420,300),(450,350),(380,300)]; Ah=[(500,440),(540,440),(380,440),(440,460),(350,420),(330,480),(480,520),(590,440)]
def his(deg=0.,laugh=0.,gold=1.,dy=0.):
    f=face(s,body,laughJ,PJ,QJ,laugh,JE) if laugh else body
    if gold<1: k=s.mask([(x+(x-700)*.3,y+(y-254)*.3) for x,y in CHEEK],3); f=f*(1-k*(1-gold))+clean*k*(1-gold)
    return merge(f,deg,dy)
def merge(f,deg,dy):
    a=tip(f,Jp,(765,325),deg,0,dy,Jh); return (body*(1-mj2)+a*mj2)*(1-hj)
mj2=s.mask([(572,40),(860,40),(860,262),(818,264),(790,278),(770,304),(762,330),(725,356),(700,372),(640,372),(604,330),(592,265),(574,215)],2)
def her(deg=0.,laugh=0.,reach=0.,dy=0.):
    f=face(s,body,laughA,PA,QA,laugh,AE) if laugh else body; f=f*wide; h=tip(f,Ap,(505,400),deg,0,dy,Ah)*ma
    R=np.array([(425,535),(524,594),(586,468),(645,335)],float); z=1+.12*max(reach,0); sh=R[0]; a=s.affine(arm,[[z,0,sh[0]*(1-z)],[0,z,sh[1]*(1-z)]]); Z=sh+(R-sh)*z
    r=.3*reach; v=Z[1]-sh; el=sh+[v[0]*np.cos(r)+v[1]*np.sin(r),-v[0]*np.sin(r)+v[1]*np.cos(r)]
    aim=(R[3]*(1-reach)+np.array([684,272])*reach) if reach>=0 else R[3]+np.array([-52,118])*-reach; l1,l2=np.linalg.norm(Z[2]-Z[1]),np.linalg.norm(Z[3]-Z[2]); wr=knee(el,aim,l1,l2,-1); u=aim-wr; ha=wr+u/np.linalg.norm(u)*l2
    return over(h,s.limb(a,Z,[sh,el,wr,ha],[26,22]))
def place(a,q=.9):
    z=.7915*q/s.S; return np.clip(cv2.warpAffine(a,np.array([[z,0,523*q-z*593*s.S],[0,z,1056*q-z*1374*s.S]],np.float32),(round(1120*q),round(1080*q)),flags=cv2.INTER_AREA),0,255)
M=14
def drawings():
    """Names as the film plays them: 1-2 she reaches, 2-3 she touches, 2-4 she lets go; he leans, blinks and laughs."""
    u=lambda q:q/(M+1)
    for n,(a,b) in {1:(-.55,0),2:(0,1),3:(1,1)}.items():
        for q in range(0,M+1):
            if n<3 or q==0: yield (f'08/Arushi/{n:02d}' if q==0 else f'08/Arushi/{n}-{n+1}/{q}'),her(reach=a+(b-a)*ease(u(q)) if n<3 else 1)
    yield '08/Arushi/04',her()
    lean={1:(3,0),2:(0,-1.5),3:(-1.5,0)}; gold={1:(0,0),2:(0,1),3:(1,1)}
    for n in (1,2,3):
        for q in range(0,M+1):
            (a,b),(c,d)=lean[n],gold[n]; t=ease(u(q)); yield (f'08/Jatin/{n:02d}' if q==0 else f'08/Jatin/{n}-{n+1}/{q}'),his(a+(b-a)*t,0,c+(d-c)*ease(t,.45,.95))
    yield '08/Jatin/04',his()
    # the laugh: the first drawings are the smile turning into it, the rest a happy sway while it lasts
    for q in range(1,31): t=q/30; yield f'08/JoyJ/{q}',his(3*ease(t),ease(t,.42,.95),1,-2*ease(t))
    for q in range(1,31): t=q/30; yield f'08/JoyA/{q}',her(-3*ease(t),ease(t,.42,.95),0,-1.5*ease(t))
if __name__=='__main__':
    if VIEW:
        F=[over(his(3,0,0),her()),over(his(0,0,0),her(0,0,.5)),over(his(-3,0,1),her(0,0,1)),over(his(),her(0,0,.3)),over(his(0,.42),her(0,.42)),over(his(0,.5),her(0,.5)),over(his(0,.6),her(0,.6)),over(his(0,1),her(0,1)),over(his(4,1),her(-4,1)),over(his(0,0,0),her(0))]
        sheet([f[round(60*s.S):round(900*s.S),round(260*s.S):round(1060*s.S)] for f in F],VIEW+'.jpg',5,620)
    else:
        A=Art(); A.clear('08/Arushi','08/Jatin','08/Joy')
        for k,a in drawings(): A.save(k,place(a))
        A.done(); print(sum(k.startswith(('08/Arushi','08/Jatin','08/Joy')) for k in A.inv))

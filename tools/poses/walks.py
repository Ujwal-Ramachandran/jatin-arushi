"""Vancouver and Singapore: one drawing of each person, walking. python3 tools/poses/walks.py <HD frames folder> [--view OUT]"""
import sys; from puppet import *
SRC=sys.argv[1]+'/'; VIEW=sys.argv[3] if '--view' in sys.argv else None
def gait(f,L,lift,ank,heel,toe,hipx):
    """Foot of one leg. f runs 0 to 2: on the ground from 0 to 1, in the air from 1 to 2. Gives ankle and foot angle."""
    R=lambda d:np.array([[np.cos(np.deg2rad(d)),-np.sin(np.deg2rad(d))],[np.sin(np.deg2rad(d)),np.cos(np.deg2rad(d))]])
    def ground(f,d): piv=np.array(heel if d<0 else toe,float); return np.array([hipx+L*(.5-f),0])+piv+R(d)@(np.array(ank,float)-piv)
    a0=lambda f:-15*(1-ease(f,0,.2))+30*ease(f,.66,1.06)
    if f<=1: d=a0(f); return ground(f,d),d
    u=f-1; d0,d1=a0(1),-15; A,B=ground(1,d0),ground(0,d1); e=u*u*(3-2*u)*.55+u*.45
    d=d0+(d1-d0)*ease(u,.05,.95)+10*np.sin(np.pi*min(1,u/.5))*(u<.5); p=A+(B-A)*e; p[1]-=lift*np.sin(np.pi*u)**1.2; return p,d
class Walker:
    def legs(w,f,L,stand=0.,still=None):
        """Hip, knees, ankles and feet for both legs at step phase f (0 to 2)."""
        o=[]
        for n,ph in enumerate((f%2,(f+1)%2)):
            a,d=gait(ph,L,w.lift,w.ank,w.heel,w.toe,w.hip[0])
            if still is not None and still[n]: a,d=np.array(still[n][0])*stand+a*(1-stand),d*(1-stand)
            o.append((a,d))
        reach=w.l1+w.l2; hy=w.hip[1]+min(0,0)
        for a,d in o:
            dx=a[0]-w.hip[0]; hy=max(hy,a[1]-np.sqrt((reach*.997)**2-dx*dx))
        return o,hy-w.hip[1]
    def leg(w,sp,a,d,drop):
        h=(w.hip[0],w.hip[1]+drop); k=knee(h,a,w.l1,w.l2,w.side); r=np.deg2rad(d); v=np.array(w.toe)-np.array(w.ank); t=np.array(a)+[np.cos(r)*v[0]-np.sin(r)*v[1],np.sin(r)*v[0]+np.cos(r)*v[1]]
        return w.s.limb(sp,[w.rhip,w.rkn,w.rank,w.rtoe],[h,k,a,t],[60,16])
# ------------------------------------------------------------------ Arushi
class Arushi(Walker):
    def __init__(w):
        s=w.s=Stage(1360,1552,.75); D=SRC+'01-Vancouver-Arushi/'; a=w.a=s.load(D+'014.png'); one=s.load(D+'001.png')
        # the leg, whole, from the drawing where it is out in front
        leg=s.cut(one,[(905,668),(925,700),(960,830),(1000,930),(1030,1000),(1060,1100),(1100,1200),(1135,1262),(1160,1290),(1230,1330),(1290,1325),(1300,1360),(1240,1410),(1165,1415),(1165,1440),(1100,1456),(1070,1400),(1052,1310),(1030,1300),(990,1200),(945,1110),(930,1050),(905,1010),(868,940),(835,905),(850,830),(872,720),(880,668)],.6)
        top=s.cloth(one,(930,880,1000,960),[(800,640),(915,640),(935,720),(900,905),(838,910),(790,840)],2); w.sp=over(top,leg); w.far=shade(w.sp,.80)
        w.rhip,w.rkn,w.rank,w.rtoe=(878,735),(972,1005),(1090,1292),(1225,1345)
        # a foot flat on the ground: ankle, and where heel and toe touch, from the hip line
        w.hip=(905,702); w.side=-1; w.l1=np.hypot(94,270); w.l2=np.hypot(118,287); w.ank=(0,1290); w.heel=(-25,1447); w.toe=(118,1447); w.lift=40
        r=np.deg2rad(18); w.toe=(138,1440); w.ank=(0,1291)
        # near arm, lifted off the coat, and clean coat behind it
        arm=[(752,392),(790,366),(828,378),(842,430),(838,520),(824,600),(806,680),(806,752),(815,800),(814,868),(800,905),(770,895),(735,850),(730,790),(742,765),(723,755),(722,715),(730,690),(735,600),(745,480)]
        w.arm=s.cut(a,arm,.7)
        # far arm, and the far side of the coat without it
        farm=[(985,388),(1003,430),(1028,540),(1052,640),(1068,745),(1078,790),(1076,850),(1050,885),(1020,865),(1016,790),(1011,750),(1004,690),(992,600),(984,500),(978,430)]
        w.farm=s.cut(a,farm,1.5); flap=[(962,655),(1030,655),(1040,760),(1070,1010),(988,1050),(978,900)]
        off=s.mask([(1012,400),(1120,400),(1120,900),(1037,900),(1020,770),(1013,650),(1003,520)],.8); body=s.mend(a*(1-off),s.mask(farm,0),(985,900,1030,985),2,[(962,655),(1000,655),(1054,1010),(988,1046),(930,420),(985,400)])
        body=s.ink(body,[(1002,470),(1008,560),(1016,660),(1022,760),(1046,950)],(30,65,115),4)
        # the back of the coat carries on behind the near arm
        back=[(752,380),(744,500),(738,600),(733,690),(724,770),(715,800),(700,830),(636,990),(636,1060),(900,1060),(900,380)]
        out=np.clip(s.mask(arm,1.2)*(1-s.mask(back,.7)),0,1); body=s.mend(body,s.mask(arm,0)*s.mask(back,0),(822,735,884,1035),13,[(845,420),(900,560),(905,660),(880,1040),(640,1000),(700,830),(715,800),(830,760)])*(1-out); body=s.ink(body,[(750,395),(744,500),(738,600),(733,690),(724,772),(712,812)],(30,65,115),4)
        # the open coat: take her jeans out of it
        jeans=s.mask([(929,655),(962,655),(972,760),(980,900),(988,1046),(985,1100),(870,1100),(877,1055),(898,900),(908,780)],.7)
        under=s.mask([(0,1062),(868,1061),(878,1056),(980,1046),(1052,1012),(1100,1012),(1100,1552),(0,1552)],.7); low=s.mask([(640,985),(700,1032),(780,1055),(872,1062),(872,1552),(560,1552),(560,985)],.7)
        body=body*(1-jeans)*(1-under)*(1-low)
        w.flap=s.cut(body,flap+[(962,700)],.7); w.body=body*(1-s.mask([(966,668),(1100,668),(1100,1100),(966,1100)],.7))
        w.lining=s.cloth(one,(790,960,850,1060),[(912,650),(975,650),(990,1020),(880,1040)],1)
    def frame(w,f,L,arms=1.,stand=0.,nod=0.,wind=0.,gust=1.):
        s=w.s; still=[None,((w.hip[0]-50,1287),0)]; (n,fr),drop=w.legs(f,L,stand,still); drop*=(1-stand)
        near,far=w.leg(w.sp,*n,drop),w.leg(w.far,*fr,drop); sw=np.cos(np.pi*f)*arms       # +1 when the near foot is in front
        kx=lambda q:(q[0][0]-w.hip[0])/190
        flap=s.bend(w.flap,[(1052,1010),(988,1046),(1030,850)],[(1052+16*max(kx(n),kx(fr)),1010+drop),(988+14*max(kx(n),kx(fr)),1046+drop),(1030+7*max(kx(n),kx(fr)),850+drop)],[(962,655),(1000,655)])
        flap=s.affine(flap,[[1,0,0],[0,1,drop]]); back=min(kx(n),kx(fr)); W=lambda q,k=1.:gust*k*np.sin(wind-q)
        src=[(640,990),(760,1050),(872,1058),(700,830)]; dst=[(640+22*back,990),(760+16*back,1050),(872+10*back,1058),(700+9*back,830)]
        src+=[(430,620),(480,690),(460,750),(560,815),(590,620),(620,700),(690,560)]; dst+=[(430+W(2.2,5),620+W(2.2,15)),(480+W(2.,5),690+W(2.,15)),(460+W(2.5,6),750+W(2.5,18)),(560+W(2.3,6),815+W(2.3,16)),(590,620+W(1.2,9)),(620,700+W(1.2,10)),(690,560+W(.6,3))]
        # the head turns as one piece, and her hair follows in the breeze
        c,d=np.cos(np.deg2rad(nod)),np.sin(np.deg2rad(nod)); px,py=870,305
        for x,y in [(870,110),(930,170),(900,140),(945,265),(850,200),(880,240),(930,230),(860,270),(780,150),(820,130)]: src.append((x,y)); dst.append((px+c*(x-px)-d*(y-py),py+d*(x-px)+c*(y-py)))
        for x,y,q in [(620,340,1.6),(600,450,2.),(630,500,2.2),(700,250,.8),(680,420,1.2)]: src.append((x,y)); dst.append((x+W(q,7)+nod*.8,y+W(q+.5,5)))
        body=s.bend(w.body,src,dst,[(800,400),(960,400),(900,560),(880,330),(940,340),(800,330),(790,600),(760,420),(930,655),(905,800),(740,700),(960,600),(760,350)])
        body=s.affine(body,[[1,0,0],[0,1,drop]])
        ar=s.limb(w.arm,[(792,410),(778,590),(772,760),(775,890)],[(792,410+drop),w._e((792,410),(778,590),-13*sw+2,drop),*w._h((792,410),(778,590),(772,760),(775,890),-13*sw+2,-13*sw-6*max(0,-sw)-3,drop)],[45,25])
        fa=s.limb(w.farm,[(985,420),(1015,590),(1040,745),(1045,880)],[(985,420+drop),w._e((985,420),(1015,590),-9+8*sw*-1,drop),*w._h((985,420),(1015,590),(1040,745),(1045,880),-9-8*sw,-9-8*sw-7*max(0,sw),drop)],[45,25])
        return over(s.affine(w.lining,[[1,0,0],[0,1,drop]]),flap,far,near,body,fa,ar)
    @staticmethod
    def rot(p,c,d): r=np.deg2rad(d); v=np.array(p,float)-np.array(c,float); return np.array(c,float)+[np.cos(r)*v[0]-np.sin(r)*v[1],np.sin(r)*v[0]+np.cos(r)*v[1]]
    def _e(w,sh,el,d,drop): return w.rot(el,sh,d)+[0,drop]
    def _h(w,sh,el,wr,ha,d,d2,drop): e=Arushi.rot(el,sh,d); off=np.array(e)-np.array(el,float); return [Arushi.rot(p,el,d2)+off+[0,drop] for p in (wr,ha)]
# ------------------------------------------------------------------ Jatin. He walks to the left, so he is worked on mirrored.
class Jatin(Walker):
    def __init__(w):
        s=w.s=Stage(1360,1552,.75); D=SRC+'02-Singapore-Jatin/'; F=lambda a:a[:,::-1].copy(); a=w.a=F(s.load(D+'009.png')); three=F(s.load(D+'003.png')); m=w.m=lambda P:[(1360-x,y) for x,y in P]
        leg=s.cut(three,m([(570,770),(660,740),(700,740),(778,770),(770,830),(725,905),(690,960),(655,1005),(628,1045),(622,1120),(618,1250),(612,1348),(625,1352),(632,1455),(390,1455),(395,1390),(470,1370),(512,1335),(505,1290),(508,1200),(498,1080),(495,990),(520,890),(548,810)]),.6)
        top=s.cloth(three,(1360-640,860,1360-570,960),m([(610,740),(774,740),(764,808),(716,885),(655,965),(630,960),(600,860)]),2); w.sp=over(top,leg); w.far=shade(w.sp,.84)
        w.rhip,w.rkn,w.rank,w.rtoe=m([(688,790),(568,1035),(566,1350),(430,1415)]); w.hip=(1360-690,748); w.side=-1; w.l1=np.hypot(120,245); w.l2=np.hypot(2,315); w.ank=(0,1350); w.heel=(-52,1446); w.toe=(165,1441); w.lift=36
        near=m([(760,392),(790,372),(830,392),(856,450),(864,520),(888,590),(890,636),(874,650),(872,745),(888,765),(886,800),(880,830),(886,880),(872,935),(820,948),(795,920),(797,850),(806,790),(800,750),(806,700),(796,650),(782,630),(778,560),(762,470)])
        far=m([(590,385),(572,400),(556,425),(540,500),(528,570),(500,630),(512,655),(495,720),(470,780),(450,850),(466,905),(510,925),(530,870),(524,800),(545,750),(580,690),(592,640),(590,600),(584,520),(580,450)])
        w.arm=s.cut(a,near,.8); w.farm=s.cut(a,far,1.)
        torso=m([(560,395),(600,290),(760,290),(800,360),(812,400),(800,450),(788,500),(786,640),(792,700),(800,745),(812,815),(560,830),(560,760),(574,700),(584,600),(578,470)])
        body=a*(1-np.clip(cv2.dilate(s.mask(near,0),np.ones((3,3)),iterations=6)[...,None]*(1-s.mask(torso,.7)),0,1)); body=s.mend(body,s.mask(near,0)*s.mask(torso,0),(1360-755,560,1360-660,740),10,m([(600,380),(745,370),(758,470),(775,600),(790,760),(600,790)]))
        body=s.ink(body,m([(789,490),(786,560),(787,650)]),(95,50,45),4); w.neck=m([(700,300)])[0]
        keep=s.mask(m([(520,60),(780,60),(780,300),(805,350),(840,420),(815,812),(780,765),(752,752),(700,764),(650,790),(620,815),(605,815),(560,772),(570,700),(584,640),(592,560),(582,460),(575,405),(600,370),(540,330)]),.8)
        under=s.cloth(a,(1360-755,560,1360-660,740),m([(640,385),(590,385),(568,420),(566,520),(572,600),(584,660),(640,660)]),1.2); w.body=over(shade(under,.86),body*keep)
    def frame(w,f,L,arms=1.,stand=0.,nod=0.,wind=0.,gust=1.):
        s=w.s; m=lambda x,y:(1360-x,y); still=[None,((w.hip[0]-52,1346),0)]; (n,fr),drop=w.legs(f,L,stand,still); drop*=(1-stand); near,far=w.leg(w.sp,*n,drop),w.leg(w.far,*fr,drop); sw=np.cos(np.pi*f)*arms
        c,d=np.cos(np.deg2rad(nod)),np.sin(np.deg2rad(nod)); px,py=m(665,330); src,dst=[],[]
        for x,y in [(640,100),(560,150),(740,150),(550,220),(600,210),(745,230),(590,270),(620,310),(690,190),(700,250),(560,290)]:
            x,y=m(x,y); src.append((x,y)); dst.append((px+c*(x-px)-d*(y-py),py+d*(x-px)+c*(y-py)))
        hold=[m(*q) for q in [(640,420),(740,350),(620,370),(580,420),(800,440),(620,700),(760,700),(600,800),(780,780),(700,560)]]; body=s.affine(s.bend(w.body,src,dst,hold),[[1,0,0],[0,1,drop]])
        sh,el,wr,ha=m(805,410),m(835,600),m(848,760),m(845,920); a1,a2=-11*sw+4,-11*sw-7*max(0,-sw)+4; ar=s.limb(w.arm,[sh,el,wr,ha],[(sh[0],sh[1]+drop),Arushi.rot(el,sh,a1)+[0,drop],*Arushi._h(Arushi,sh,el,wr,ha,a1,a2,drop)],[45,20])
        sh,el,wr,ha=m(575,410),m(545,610),m(505,790),m(490,890); a1,a2=11*sw+2,11*sw-7*max(0,sw)+4; fa=s.limb(w.farm,[sh,el,wr,ha],[(sh[0],sh[1]+drop),Arushi.rot(el,sh,a1)+[0,drop],*Arushi._h(Arushi,sh,el,wr,ha,a1,a2,drop)],[45,20])
        return over(fa,far,near,body,ar)[:,::-1].copy()
def place(w,a,hip,k,flip=False):
    """Onto the site's sheet, 416 x 680 units at 1.35 pixels each, with the floor at 655."""
    z=k*1.35/w.s.S; x=(1360-w.hip[0] if flip else w.hip[0])*w.s.S; return np.clip(cv2.warpAffine(a,np.array([[z,0,hip*1.35-z*x],[0,z,655*1.35-z*1447*w.s.S]],np.float32),(562,918),flags=cv2.INTER_AREA),0,255)
STEP=24
def arushi():
    """(name, drawing) for the whole walk: two steps that repeat, the last half step, and looking up."""
    w=Arushi(); L=173/.4456; put=lambda *a,**k:place(w,w.frame(*a,**k),222,.4456); at=[0,52,102,130,173]; g=STEP//4
    for n in range(2):
        for q in range(STEP): i,r=divmod(q,g); f=n+(at[i]+(at[i+1]-at[i])*r/g)/173; yield f'02/Walk/{n*STEP+q}',put(f,L,nod=4,wind=np.pi*f)
    N=10
    for q in range(1,N): u=q/N; f=82*u/173; yield f'02/Settle/{q}',put(f,L,arms=1-ease(u),stand=ease(u,.15,1),nod=4,wind=np.pi*f,gust=1-ease(u,.3,1))
    look=lambda u:put(82/173,L,arms=0,stand=1,nod=4-7*u,gust=0); M=8
    for n in (10,11,12): yield f'02/Arushi/{n}',look((n-10)/2)
    for n in (10,11):
        for q in range(1,M+1): yield f'02/Arushi/{n}-{n+1}/{q}',look((n-10+q/(M+1))/2)
def jatin():
    w=Jatin(); L=208/.4647; at=[0,45,90,200,206,255,290,415,430,520]; M=8
    def put(d,nod=3): u=max(0,(d-416)/104); return place(w,w.frame(d/208,L,arms=1-ease(u),stand=ease(u,.1,1),nod=nod),208,.4647,True)
    for n in range(10):
        if n<9:
            m=max(0,round((at[n+1]-at[n])/8)-1)
            for q in range(1,m+1): yield f'02/Jatin/{n+1}-{n+2}/{q}',put(at[n]+(at[n+1]-at[n])*q/(m+1))
        yield f'02/Jatin/{n+1:02d}',put(at[n])
    for n in (10,11):
        for q in range(1,M+1): yield f'02/Jatin/{n}-{n+1}/{q}',put(520,3-9*(n-10+q/(M+1))/2)
        yield f'02/Jatin/{n+1}',put(520,3-9*(n-9)/2)
if __name__=='__main__':
    if VIEW:
        A=Arushi(); sheet([A.a]+[A.frame(f,388,wind=np.pi*f) for f in (0,.3,.6,.85,1,1.3,1.6,1.85)]+[A.frame(1,388,arms=0,stand=1,gust=0)],VIEW+'_a.jpg',5,1000)
        J=Jatin(); sheet([J.a[:,::-1]]+[J.frame(f,447) for f in (0,.3,.6,.85,1,1.3,1.6,1.85)]+[J.frame(1,447,arms=0,stand=1,nod=-6)],VIEW+'_j.jpg',5,1000)
    else:
        A=Art(); A.clear('02/Arushi','02/Walk','02/Settle','02/Jatin')
        for g in (arushi,jatin):
            for k,a in g(): A.save(k,a)
        A.done(); print(sum(k.startswith('02/') for k in A.inv))

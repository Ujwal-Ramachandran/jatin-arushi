"""Engagement, dance and wedding: each from one drawing, gently moved. Heads turn as solid pieces, feet stay down.
python3 tools/poses/sways.py <HD frames folder> [--view OUT]"""
import sys; from puppet import *
SRC=sys.argv[1]+'/'; VIEW=sys.argv[3] if '--view' in sys.argv else None; sin,cos,pi=np.sin,np.cos,np.pi
class Move:
    """Collects points and where they go. group: points that move together as one solid piece."""
    def __init__(m): m.a,m.b=[],[]
    def at(m,p,dx=0,dy=0): m.a.append(p); m.b.append((p[0]+dx,p[1]+dy))
    def group(m,pts,piv,deg,dx=0,dy=0):
        c,d=cos(np.deg2rad(deg)),sin(np.deg2rad(deg))
        for x,y in pts: m.a.append((x,y)); m.b.append((piv[0]+c*(x-piv[0])-d*(y-piv[1])+dx,piv[1]+d*(x-piv[0])+c*(y-piv[1])+dy))
    def draw(m,s,a): return s.bend(a,m.a,m.b,[],.05)
# ------------------------------------------------------------------ the dance
D=Stage(1464,1408,.71)
def dance(a,f):
    """f: 0 to 1, one slow sway to each side. It ends where it starts."""
    w=2*pi*f; b=sin(w); m=Move(); L=lambda q:sin(w-q)
    for x in range(200,860,80): m.at((x,1285),8*L(.9)+(x-480)*.012*cos(2*w))
    for p,k,q in [((215,1210),30,.9),((790,1210),24,.9),((330,1180),22,.8),((620,1190),20,.8),((480,1100),17,.6),((300,1000),24,.6),((620,1000),20,.6),((740,1010),30,1.1),((480,880),17,.35),((370,820),19,.35),((620,800),19,.5),((480,640),18,0),((560,620),18,0),((410,600),20,0)]: m.at(p,k*L(q),-3*abs(b))
    for p in [(440,440),(500,500),(560,440),(450,540),(540,540)]: m.at(p,22*b,-3*abs(b))
    m.group([(430,250),(490,215),(540,260),(555,320),(470,330),(530,370),(390,330),(500,290),(440,360),(520,410)],(500,420),3*b,23*b,-3*abs(b))
    for p,k,q in [((340,420),30,.9),((310,500),36,1.2),((340,560),38,1.3),((400,520),28,.7),((420,620),24,.6)]: m.at(p,k*L(q))
    for p,k,q in [((390,600),22,.2),((340,700),28,.5),((285,800),36,.7),((300,770),34,.7)]: m.at(p,k*L(q),4*L(q))
    cx,cy=30*b,-12*cos(w)+6   # the joined hands draw a small, slow arc
    for p in [(640,150),(690,140),(730,170),(660,200),(740,210),(630,200)]: m.at(p,cx,cy)
    for p,k in [((630,330),.85),((600,410),.8),((660,280),.95)]: m.at(p,24*b*k+4*b,cy*k*.7)
    for p,k in [((800,270),.75),((780,330),.7),((860,400),.45),((880,300),.4)]: m.at(p,cx*k+9*b*(1-k),cy*k)
    for p in [(1020,360),(920,420),(1130,420),(900,560),(1120,600),(1010,600)]: m.at(p,9*b,-2*abs(b))
    m.group([(900,170),(950,140),(1020,150),(1040,220),(930,250),(960,300),(1000,280),(910,290),(1040,180),(980,220)],(980,330),-2*b,10*b,-2*abs(b))
    for p,k in [((860,700),7),((1130,720),7),((1180,620),9),((1190,780),12),((1160,800),12),((1000,740),6),((900,900),3.5),((1100,900),3.5),((1005,900),3.5)]: m.at(p,k*b)
    for p in [(880,1180),(980,1180),(1060,1180),(1140,1180),(870,1270),(960,1275),(1060,1260),(1200,1265)]: m.at(p)
    return m.draw(D,a)
# ------------------------------------------------------------------ he shows her the ring
E=Stage(1280,1412,.709)
def ring(a,b):
    """b: -1 to 1, from one side of the sway to the other."""
    m=Move(); L=lambda q:b
    for x in range(180,840,80): m.at((x,1290),3*L(.9))
    for p,k,q in [((215,1210),9,.9),((800,1210),7,.9),((480,1080),5,.6),((300,1000),7,.6),((700,1020),9,1.),((480,860),5,.4),((520,640),5,0),((440,620),5,0),((600,640),5,0),((480,450),6,0),((560,430),6,0),((430,560),6,0),((540,420),6,0)]: m.at(p,k*L(q),-1.5*abs(b))
    m.group([(420,250),(480,200),(560,230),(575,290),(560,350),(500,330),(400,320),(500,270),(540,300),(490,370)],(510,390),2.2*b,6*b,-1.5*abs(b))
    for p,k,q in [((340,480),9,.9),((340,600),12,1.1),((370,690),12,1.2)]: m.at(p,k*L(q))
    for p in [(650,500),(700,470),(735,490)]: m.at(p,5*b,3*L(.5))
    for p in [(745,320),(720,370),(780,390),(770,440)]: m.at(p,5*L(.3),4*L(.3))
    for p in [(920,340),(840,420),(1080,420),(900,560),(1060,600),(830,580),(780,560),(740,570)]: m.at(p,4*b,-1.5*abs(b))
    m.group([(760,170),(830,110),(930,130),(950,210),(800,230),(850,310),(900,250),(780,200),(870,200),(890,300)],(905,320),-2.2*L(.5),4*b,-1.5*abs(b))
    for p in [(820,740),(1080,740),(930,780)]: m.at(p,2.5*b)
    for p in [(860,1000),(960,1000),(1040,1000),(850,1200),(930,1200),(980,1200),(1040,1200),(820,1290),(910,1290),(990,1290),(1080,1290)]: m.at(p)
    return m.draw(E,a)
# ------------------------------------------------------------------ the wedding: walking up with folded hands, and the bow
V=Stage(1088,1408,.72)
def step(m,w,feet,hem,knees,amp=1.):
    """Small steps towards us: one foot lifts and comes forward while the other carries the weight."""
    for j,(fx,fy) in enumerate(feet):
        u=sin(w+pi*j); up=max(0,u)**1.3*amp; fwd=cos(w+pi*j)*amp
        for dx,dy in [(-32,-28),(32,-28),(-34,18),(34,18),(0,0)]: m.at((fx+dx,fy+dy),dx*(.05*-fwd),-20*up-5*fwd+dy*(-.04*fwd))
        for x,y in hem[j]: m.at((x,y),0,-9*up-2.5*fwd)
        x,y=knees[j]; m.at((x,y),(-1 if j==0 else 1)*5*up,-4*up)
def her(a,w=0.,bow=0.,amp=1.):
    m=Move(); sw=-7*sin(w)*amp; bob=-5*abs(cos(w))*amp if amp else 0; c=bow
    step(m,w,[(302,1268),(386,1268)],[[(240,1225),(300,1240)],[(385,1240),(450,1205)]],[(270,960),(400,960)],amp)
    for p,k in [((180,1180),1.4),((470,1080),1.5),((480,1000),1.3),((220,800),.8),((440,800),.8),((330,800),.8),((240,690),.9),((440,680),.9)]: m.at(p,sw*k*(1 if p[1]<900 else -.6),bob*.5)
    for p in [(350,620),(260,620),(460,620)]: m.at(p,sw+6*c,bob+3*c)
    for p in [(390,410),(370,460),(410,460),(390,500),(280,600),(300,560),(465,600),(450,560),(250,430),(460,430),(240,520),(470,520),(330,440)]: m.at(p,sw+14*c*(620-p[1])/200,bob+10*c)
    m.group([(300,210),(360,210),(400,270),(405,320),(330,290),(300,250),(270,330),(380,350),(340,340),(250,280),(310,350),(400,300)],(340,380),9*c-1.2*sin(w)*amp,sw+16*c,bob+14*c)
    for p,k in [((230,350),1.),((215,440),1.2),((205,540),1.5),((230,620),1.4)]: m.at(p,sw*k+10*c,bob+8*c)
    return m.draw(V,a)
def him(a,w=0.,bow=0.,amp=1.):
    m=Move(); w=w+pi; sw=-7*sin(w)*amp; bob=-5*abs(cos(w))*amp if amp else 0; c=bow
    step(m,w,[(675,1268),(812,1268)],[[(640,1225),(710,1230)],[(770,1235),(845,1225)]],[(680,960),(800,960)],amp)
    for p,k in [((630,800),.8),((850,800),.8),((740,800),.8),((620,715),.9),((860,715),.9),((880,760),1.2)]: m.at(p,sw*k,bob*.5)
    for p in [(720,660),(640,640),(840,640)]: m.at(p,sw-6*c,bob+3*c)
    for p in [(700,360),(690,420),(720,420),(705,470),(610,570),(600,520),(860,570),(890,520),(640,360),(880,380),(590,480),(915,480),(760,420),(800,540)]: m.at(p,sw-16*c*(660-p[1])/220,bob+12*c)
    m.group([(620,150),(700,110),(770,150),(780,220),(650,230),(660,290),(720,290),(630,200),(750,260),(700,200),(690,300)],(730,330),-9*c-1.2*sin(w)*amp,sw-20*c,bob+17*c)
    return m.draw(V,a)
def size(s,a,H): k=H/s.H; return cv2.resize(a,(round(s.W*k),H),interpolation=cv2.INTER_AREA)
if __name__=='__main__':
    dn,rg=D.load(SRC+'06-Sangeet/007.png'),E.load(SRC+'05a-Engagement/002.png'); v=V.load(SRC+'07b-Guruvayur-Namaste/003.png')
    l,r=V.cut(v,[(0,0),(535,0),(535,1500),(0,1500)],0),V.cut(v,[(535,0),(1200,0),(1200,1500),(535,1500)],0)
    if VIEW:
        sheet([dance(dn,f) for f in (0,.25,.75)],VIEW+'1.jpg',3,760); sheet([ring(rg,1),ring(rg,-1)],VIEW+'3.jpg',2,760)
        sheet([over(him(r,w),her(l,w)) for w in (0,pi/2,pi,1.5*pi)]+[over(him(r,0,1,0),her(l,0,0,0)),over(him(r,0,0,0),her(l,0,1,0))],VIEW+'2.jpg',6,900)
    else:
        A=Art(); A.clear('09/Arushi','09/Jatin','M/','T/','N/','10/Arushi','10/Jatin','Motion')
        for i in range(120): A.save(f'M/Dance/{i}',size(D,dance(dn,i/120),1000))
        for i in range(41): A.save(f'09/Show/{i}',size(E,ring(rg,i/20-1),1000))
        for n,f,a in (('Arushi',her,l),('Jatin',him,r)):
            for i in range(32): A.save(f'10/{n}/Walk/{i}',size(V,f(a,2*pi*i/32,0,1),1000))
            for i in range(17): A.save(f'10/{n}/Bow/{i}',size(V,f(a,0,i/16,0),1000))
        A.done(); print(len(A.inv))

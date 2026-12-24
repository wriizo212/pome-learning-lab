# The six stations. Positions and sizes are the ones the page already uses (reactor.mjs, plant-route.mjs).
from parts import *
OPEN0=.45*PI;BACK=1.26*PI;FRONT=2*PI-BACK
def basin(k,n,cx,cz,w,d,h,inner,floor,sill=.3):
    # side and back walls stay, the front wall is lifted off in the section view
    x0,x1,z0,z1=cx-w/2,cx+w/2,cz-d/2,cz+d/2;u='u%d'%n;H=h/2+.045
    for sg,x in((-1,x0),(1,x1)): k.wall(u,'wall',(x,H,cz),(.1,h-.09,d-.1 if sg else d),inner,(0,-sg),iw=.9)
    k.wall(u,'wall',(cx,H,z0),(w+.1,h-.09,.1),inner,(2,1),iw=.9);k.wall('f%d'%n,'wall',(cx,H,z1),(w+.1,h-.09,.1),inner,(2,-1),iw=.6)
    k.box(u,C,floor,(cx,.24,cz),(w-.1,.3,d-.02),0,weight=.6,skip=((1,-1),(0,1),(0,-1),(2,-1)))
    for sg,x in((-1,x0),(1,x1)):
        k.box(u,C,'wall',(x,.07,cz+.0),(.16,.06,d+.1),.01,weight=.6)
        k.box('cut',D,'cut',(x,(h+.09)/2,z1-.047),(.101,h-.09,.014),.004,weight=.8)
    k.box(u,C,'wall',(cx,.07,z0),(w+.16,.06,.16),.01,weight=.6);k.box('cut',C,'wall',(cx,.225,z1+.0),(w-.1,.27,.1),.008,weight=1.);k.box('cut',D,'cut',(cx,.372,z1+.0),(w-.1,.03,.094),.004,weight=.7)
    # clear panel in the opening, held by a slim steel frame
    k.quad('glass','-','glass',(x0+.05,.39,z1-.03),(w-.1,0,0),(0,h-.41,0),(0,0,1));k.box('cut',D,'stainless',(cx,h-.02,z1-.03),(w-.1,.028,.03),.004,weight=.8);k.box('cut',D,'stainless',(cx,.404,z1-.03),(w-.1,.028,.03),.004,weight=.8)
def inlet(k):
    n='u0';basin(k,0,-4.55,.9,2.2,1.7,1.,'raw','raw')
    # bar screen in a channel frame, with the perforated tray that takes the rakings
    R=rx(-.32);c=np.array([-4.56,.66,1.07]);bars=[(-.8+i*.0762) for i in range(22)]
    k.box(n,D,'stainless',(0,0,0),(.013,.72,.05),.003,R,copies=many(n,[c+[x,0,0] for x in bars]))
    for y in(-.27,.02,.31): k.box(n,D,'stainless',c+R@np.array([0,y,-.035]),(1.7,.032,.016),.003,R)
    for x in(-.86,.86): k.box(n,D,'steel',c+R@np.array([x,.02,0]),(.03,.86,.09),.005,R)
    R=rx(-.17);c=np.array([-4.535,1.02,.68]);k.box(n,D,'galv',(0,0,0),(.034,.034,1.02),.004,R,copies=many(n,[c+[-.845+i*.0994,0,0] for i in range(18)]))
    for z in(-.5,-.17,.17,.5): k.box(n,D,'steel',c+R@np.array([0,-.036,z]),(1.98,.038,.04),.004,R)
    for x in(-.96,.96): k.box(n,D,'yellow',c+R@np.array([x,.004,0]),(.05,.075,1.06),.006,R)
    # oil baffle, gate and its spindle at the outlet end
    k.box(n,D,'teal',(-3.685,.858,.9),(.018,.245,1.6),.004)
    for z in(.3,.9,1.5): k.box(n,D,'galv',(-3.66,.99,z),(.045,.05,.05),.004);k.box(n,D,'galv',(-3.58,1.012,z),(.18,.012,.05),.003)
    for z in(.76,1.06): k.box(n,D,'steel',(-3.515,.78,z),(.035,.75,.035),.004)
    k.box(n,D,'steel',(-3.515,1.16,.91),(.06,.04,.37),.005);k.box(n,D,'stainless',(-3.52,.62,.91),(.016,.4,.27),.003);k.tube(n,D,'steel',[(-3.515,.8,.91),(-3.515,1.27,.91)],.011,8);k.wheel(n,(-3.515,1.25,.91),(0,1,0),.1)
    k.flange(n,'teal',(-3.4,.57,.91),(1,0,0),.085)
    # hot feed from the mill with its bracket
    k.elbowline(n,'hot',[(-6.2,1.28,1.45),(-5.45,1.28,1.45),(-5.45,1.02,1.45)],.07,.1,fl=[((-5.86,1.28,1.45),(1,0,0))]);k.lathe(n,D,'hot',[(.07,1.0),(.088,1.0),(.088,1.03),(.07,1.035)],seg=20,at=(-5.45,0,1.45));k.stand(n,-6.05,1.28,1.45,.07)
    k.lathe('mode1',D,'hot',[(.119,0),(.119,.014),(0,.018)],seg=22,M=place((-6.2,1.28,1.45),(-1,0,0)));k.hexbolt('mode1',D,'galv',.008,.012,ringbolts('mode1',(-6.214,1.28,1.45),(-1,0,0),.099,8))
    k.box(n,D,'scale',(-5.606,.7,1.803),(.075,.55,.008),0)
def rows(z,n=7): return [(.85+j*.31,0,z) for j in range(n)]
def aeration(k):
    n='u2';basin(k,2,1.8,.5,2.65,2.3,1.05,'mixed','mixed')
    dz=(-.28,.4,1.08);tz=(-.42,.46,1.35)
    # air main: down from the pipe bridge, along the wall, one valved header per row
    k.elbowline(n,'zinc',[(3.09,1.62,-.7),(3.09,1.62,-.7+.001)],.055,0) if False else None
    k.elbowline(n,'zinc',[(3.09,1.52,-.7),(3.09,1.2,-.7),(3.09,1.2,1.42)],.05,.08,caps=True)
    for a,b in zip(dz,tz):
        k.elbowline(n,'zinc',[(3.09,1.2,b),(.69,1.2,b)] if False else [(3.09,1.2,b),(2.86,1.2,b),(2.86,1.09,b),(.69,1.09,b),(.69,.8,b),(.69,.6,a),(.69,.47,a)],.034,.05,14,fl=[((2.0,1.09,b),(1,0,0))])
        k.valve(n,(2.98,1.2,b),(1,0,0),.034,'zinc','red',stem=.05,wr=.045)
        k.tube(n,D,'teal',[(.69,.47,a),(2.96,.47,a)],.042,14,caps=True)
        for x in(1.2,2.45): k.box(n,D,'stainless',(x,.41,a),(.05,.08,.07),.004)
        for x in(.45,3.14): pass
        k.box(n,D,'steel',(.6,1.06,b),(.07,.02,.09),.003)
        for sg in(.475,): k.box(n,D,'galv',(sg,1.063,b),(.12,.018,.1),.003)
    # membrane discs
    al=[p for z in dz for p in rows(z)]
    k.lathe(n,D,'steel',[(.03,.505),(.05,.522),(.076,.528),(.076,.546),(.068,.549)],seg=18,copies=many(n,al));k.lathe(n,D,'rubber',[(.07,.546),(.062,.556),(.02,.562),(0,.562)],seg=18,smooth=True,copies=many(n,al))
    # guard rails on the two long sides and the back
    k.rail(n,[(3.15,1.05,1.62),(3.15,1.05,-.62)]);k.rail(n,[(.45,1.05,1.62),(.45,1.05,.2)]);k.rail(n,[(.45,1.05,-.2),(.45,1.05,-.65),(2.9,1.05,-.65)])
    # the overflow from the reactor turns down into the water
    k.elbowline(n,'teal',[(.76,1.18,0),(.92,1.18,0),(.92,.9,0)],.105,.1,22);k.lathe(n,D,'teal',[(.105,.9),(.125,.88),(.125,.9),(.105,.92)],seg=22,at=(.92,0,0))
    # oxygen probe on its bracket
    k.box(n,D,'galv',(2.3,1.1,-.6),(.04,.1,.12),.004);k.tube(n,D,'stainless',[(2.3,1.42,-.54),(2.3,.7,-.42)],.012,8);k.box(n,D,'dark',(2.3,1.42,-.56),(.07,.1,.05),.008)
    k.flange(n,'teal',(3.22,.74,.5),(1,0,0),.085)
    # sludge draw-off to the drying bed
    k.elbowline(n,'dark',[(2.95,.5,-.62),(2.95,.5,-.98),(3.1,.5,-1.05),(3.1,.74,-1.12),(3.1,.74,-1.6),(3.1,.62,-1.6)],.055,.06,16);k.flange(n,'dark',(2.95,.5,-.76),(0,0,-1),.055,6)
def engine(k):
    n='u3';f='f3'
    # skid
    for z in(-2.56,-1.8): k.box(n,D,'dark',(-.4,.15,z),(1.9,.12,.07),.006)
    for x in(-1.3,-.75,-.1,.48): k.box(n,D,'dark',(x,.15,-2.18),(.07,.1,.7),.004)
    k.box(n,D,'galv',(-.4,.216,-2.18),(1.86,.012,.86),.002,weight=.7);k.lathe(n,D,'dark',[(.03,.13),(.045,.13),(.045,.17),(.03,.17)],seg=10,copies=[(n,mv(x,0,0)@place((0,0,z),(0,0,1))@mv(0,-.15,0)) for x in(-1.3,.5) for z in(-1.77,)] )
    # gas engine: crankcase, sump, four finned cylinders, heads
    k.box(n,D,'engine',(-.72,.42,-2.2),(1.,.26,.36),.02);k.box(n,D,'engine',(-.72,.27,-2.2),(.9,.09,.27),.015)
    for z in(-2.03,-2.37): 
        for x in(-1.1,-.9,-.7,-.5,-.3): k.box(n,D,'engine',(x,.42,z),(.02,.22,.04),.004)
        k.box(n,D,'cast',(-.72,.4,z+(.012 if z>-2.2 else -.012)),(.78,.13,.012),.004)
    cyl=many(n,[(-1+j*.2,0,-2.2) for j in range(4)])
    prof=[(.074,.54)]
    for i in range(7): y=.56+i*.026;prof+=[(.074,y),(.098,y),(.098,y+.009),(.074,y+.009)]
    k.lathe(n,D,'cast',prof+[(.074,.75)],seg=22,copies=cyl,weight=.8);k.box(n,D,'engine',(0,.783,0),(.17,.066,.25),.012,copies=cyl)
    k.hexbolt(n,D,'galv',.009,.013,[(n,mv(-1+j*.2+a,.816,-2.2+b)) for j in range(4) for a in(-.065,.065) for b in(-.105,.105)])
    # exhaust manifold, silencer and rain cap; inlet manifold and air cleaner
    for j in range(4): k.tube(n,D,'hot',[(-1+j*.2,.78,-2.32),(-1+j*.2,.78,-2.44)],.027,10)
    k.elbowline(n,'hot',[(-.36,.78,-2.44),(-1.05,.78,-2.44),(-1.05,1.84,-2.44)],.042,.07,caps=True);k.lathe(n,D,'steel',[(.042,1.16),(.085,1.2),(.085,1.56),(.042,1.6)],seg=24,at=(-1.05,0,-2.44));k.lathe(n,D,'steel',[(.085,1.875),(.02,1.93),(0,1.932)],seg=18,at=(-1.05,0,-2.44));k.lathe(n,D,'steel',[(0,1.87),(.085,1.875)],seg=18,at=(-1.05,0,-2.44),weight=.4)
    for a in(0,2.1,4.2): k.box(n,D,'steel',(-1.05+.05*math.cos(a),1.86,-2.44+.05*math.sin(a)),(.008,.05,.008),0)
    k.tube(n,D,'zinc',[(-1.1,.72,-2.02),(-.3,.72,-2.02)],.034,12,caps=True)
    for j in range(4): k.tube(n,D,'zinc',[(-1+j*.2,.76,-2.1),(-1+j*.2,.72,-2.02)],.022,8)
    k.elbowline(n,'zinc',[(-1.1,.72,-2.02),(-1.3,.72,-2.02),(-1.3,.72,-1.95),(-1.4,.72,-1.95)],.034,.04);k.lathe(n,D,'dark',[(0,0),(.095,0),(.095,.02),(.082,.03),(.082,.15),(.095,.16),(.095,.18),(0,.18)],seg=24,M=place((-1.38,.72,-1.95),(-1,0,0)))
    # gas train: from the pipe at the roof to the inlet manifold
    k.elbowline(n,'gas',[(-.46,.96,-2.0),(-.46,.96,-2.12),(-.46,.78,-2.12),(-.46,.75,-2.03)],.04,.05,14,caps=True);k.lathe(n,D,'steel',[(0,-.03),(.07,-.03),(.075,0),(.07,.03),(0,.03)],seg=20,M=place((-.46,.87,-2.12),(0,1,0)))
    # fuel tee of the integrated route comes in at the back
    k.elbowline('integ','gas',[(-.9,.95,-2.85),(-.9,.72,-2.85),(-.9,.72,-2.5),(-.62,.72,-2.5)],.04,.05,12)
    # flywheel housing and the open half of the generator
    k.lathe(n,D,'engine',[(0,0),(.25,0),(.27,.02),(.27,.05),(.1,.06),(0,.06)],seg=32,M=place((-.23,.5,-2.19),(1,0,0)),weight=.7)
    M=place((-.165,.5,-2.19),(1,0,0));ang=math.atan2;ax=lambda a0,sw,node,r0,r1,wt=1.:None
    # shell of the generator: back three fifths stay, the front lifts off
    U=M[:3,:3].T@np.array([0,0,1.]);A=math.atan2(U[0],U[2])
    for node,a0,sw in((n,A+.31*PI,1.38*PI),(f,A-.31*PI,.62*PI)):
        k.lathe(node,D,'blue',[(.292,0),(.292,.53)],a0,sw,40,M=M);k.lathe(node,D,'cast',[(.275,.53),(.275,0)],a0,sw,40,M=M,weight=.5);k.lathe(node,D,'blue',[(.292,.02),(.302,.02),(.302,.05),(.292,.05)],a0,sw,40,M=M,weight=.7)
        k.lathe(node,D,'copper',[(.262,.08),(.272,.1),(.272,.43),(.262,.45),(.25,.43),(.25,.1),(.262,.08)],a0,sw,40,M=M,smooth=True,weight=.6)
        fin=[i for i in range(15) if (i*2*PI/15-(a0+.06))%(2*PI)<sw-.12];k.box(node,D,'blue',(0,.29,.298),(.01,.44,.016),0,copies=[(node,M@np.block([[ry(i*2*PI/15),np.zeros((3,1))],[np.zeros((1,3)),1]])) for i in fin])
    for a in(A+.31*PI,A-.31*PI):
        R=M[:3,:3]@ry(a);k.box('cut',D,'cut',M[:3,3]+R@np.array([0,.265,.273]),(.012,.53,.056),.003,R)
    k.lathe(n,D,'blue',[(.292,.53),(.292,.545),(.18,.57),(.18,.6),(0,.605)],seg=36,M=M,weight=.8)
    k.lathe(n,D,'cast',[(0,.525),(.285,.525)],seg=30,M=M,weight=.5)
    for x in(-.08,.28): k.box(n,D,'dark',(x,.235,-2.19),(.08,.04,.5),.004)
    k.box(n,D,'white',(.36,.68,-2.44),(.16,.17,.12),.01);k.box(n,D,'dark',(.36,.69,-2.376),(.1,.08,.008),.002)
    # rotor: shaft, core with slots, copper heads, fan
    k.lathe('rotor',D,'steel',[(0,-.02),(.035,-.02),(.035,.52),(0,.52)],seg=16,M=M);k.lathe('rotor',D,'cast',[(.04,.1),(.2,.1),(.2,.42),(.04,.42)],seg=36,M=M);k.lathe('rotor',D,'copper',[(.12,.06),(.18,.08),(.185,.1)],seg=30,M=M,smooth=True);k.lathe('rotor',D,'copper',[(.185,.42),(.18,.44),(.12,.46)],seg=30,M=M,smooth=True)
    sp=[('rotor',M@np.block([[ry(i*2*PI/8),np.zeros((3,1))],[np.zeros((1,3)),1]])) for i in range(8)];k.box('rotor',D,'copper',(0,.26,.202),(.045,.33,.014),.003,copies=sp);k.box('rotor',D,'galv',(0,.485,.11),(.05,.02,.12),0,ry(.5),copies=sp)
    # canopy: frame and back sheet stay; roof, louvred doors and rail lift off
    for x in(-1.31,.51):
        for z in(-2.63,-1.74): k.box(n if z<-2 else f,C,'clad',(x,.63,z),(.05,.84,.05),.005)
    k.sheet(n,'clad',(-1.31,.22,-2.625),(1,0,0),(0,1,0),(0,0,-1),1.82,.82,.13,.018,both=True);k.box(n,C,'clad',(-.4,1.045,-2.63),(1.87,.03,.05),.004)
    k.box(f,C,'roofing',(-.4,1.075,-2.18),(1.94,.03,1.),.008,weight=.9);k.box(f,C,'clad',(-.4,1.04,-1.74),(1.87,.04,.05),.004);k.box(f,C,'clad',(-.4,.25,-1.74),(1.87,.05,.05),.004)
    for x in(-.86,.06): k.louvre(f,(x,.645,-1.735),.84,.7,11,mat='clad',at_=C,frame='clad')
    k.box(f,C,'clad',(-.4,.645,-1.74),(.07,.75,.04),.004)
    for x in(-.44,-.36): k.box(f,D,'steel',(x,.62,-1.712),(.012,.12,.02),.003)
    # cable to the grid pole
    k.elbowline(n,'rubber',[(.42,.62,-2.42),(.62,.62,-2.95),(.62,1.42,-2.98),(.62,1.42,-3.4)],.014,.04,8);k.lathe(n,D,'timber',[(.042,.09),(.034,1.58),(0,1.59)],seg=12,at=(.62,0,-3.05));k.box(n,D,'timber',(.62,1.47,-3.05),(.42,.045,.05),.004)
    for x in(-.16,0,.16): k.lathe(n,D,'white',[(.012,1.49),(.022,1.5),(.014,1.52),(.024,1.535),(.012,1.56),(0,1.562)],seg=10,at=(.62+x,0,-3.05))
def bed(k):
    n='u4';cx,cz,w,d=3.2,-1.95,2.,1.03;x0,x1,z0,z1=cx-w/2,cx+w/2,cz-d/2,cz+d/2;h=.58
    for sg,x in((-1,x0),(1,x1)): k.wall(n,'wall',(x,.335,cz),(.1,h-.09,d-.1),'wall',(0,-sg),iw=.6)
    k.wall(n,'wall',(cx,.335,z0),(w+.1,h-.09,.1),'wall',(2,1),iw=.6);k.wall('f4','wall',(cx,.335,z1),(w+.1,h-.09,.1),'wall',(2,-1),iw=.4)
    # the filter in section: gravel, sand, cracked cake
    for a,b,m in((.092,.27,'gravel'),(.27,.375,'sand'),(.375,.455,'cake')): k.quad(n,C,m,(x0+.05,a,z1-.03),(w-.1,0,0),(0,b-a,0),(0,0,1),1.1)
    nx,nz=26,13;X=np.linspace(x0+.05,x1-.05,nx+1);Z=np.linspace(z0+.05,z1-.03,nz+1);hh=lambda x,z:.458+.006*math.sin(x*7+z*3)+.005*math.cos(z*9-x*4)
    k.grid(n,C,'cake',[[(x,hh(x,z),z) for x in X] for z in Z],[[(0,1,0)]*len(X)]*len(Z),X-X[0],Z-Z[0],1.15)
    for x in(x0,x1): k.box('cut',D,'cut',(x,.335,z1-.047),(.101,h-.09,.014),.004,weight=.8)
    k.tube(n,D,'teal',[(2.06,.17,-1.64),(4.36,.17,-1.64)],.045,14,caps=True);k.flange(n,'teal',(4.3,.17,-1.64),(1,0,0),.045,6);k.box(n,D,'stainless',(3.1,.47,-1.62),(.26,.012,.26),.003);k.box(n,D,'galv',(3.1,.585,-1.12),(.17,.012,.1),.003)
def clarifier(k):
    n='u5';c=(4.75,0,.7);A0,B,F=OPEN0,BACK,FRONT
    for node,a0,sw in((n,A0,B),('f5',A0+B,F)):
        s=round(sw/(2*PI)*96);k.lathe(node,C,'wall',[(.765,.09),(.765,.16),(.745,.175),(.745,1.045),(.737,1.055)],a0,sw,s,at=c,maxlen=3.2);k.lathe(node,C,'wall',[(.737,1.055),(.683,1.055),(.675,1.045)],a0,sw,s,at=c,weight=.8);k.lathe(node,C,'clear',[(.675,1.045),(.675,.3)],a0,sw,s,at=c,weight=.8 if node==n else .5)
        k.lathe(node,D,'galv',[(.7,1.055),(.775,1.055),(.775,1.075),(.7,1.075),(.7,1.055)],a0,sw,s,at=c,weight=.6)
    for a,sg in((A0,-1),(A0+B,1)):
        U=np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]]);q=np.array([c[0]+.71*math.sin(a),.575,c[2]+.71*math.cos(a)]);k.box('cut',D,'cut',q+U[:,0]*sg*.004,(.014,.95,.078),.004,U)
    k.lathe('glass','-','glass',[(.735,.35),(.735,1.05)],A0+B+.02,F-.04,40,at=c);k.lathe('cut',D,'stainless',[(.742,.345),(.742,.37),(.726,.37),(.726,.345)],A0+B+.02,F-.04,40,at=c,weight=.8)
    k.lathe('cut',C,'wall',[(.765,.09),(.765,.16),(.745,.175),(.745,.32)],A0+B,F,40,at=c);k.lathe('cut',D,'cut',[(.745,.32),(.745,.346),(.675,.346),(.675,.3)],A0+B,F,40,at=c,weight=.8)
    k.lathe(n,C,'clear',[(.68,.34),(.2,.29),(0,.285)],seg=48,at=c,weight=.7)
    k.lathe(n,D,'stainless',[(.606,.955),(.606,1.03),(.6,1.03)],A0,B,64,at=c,weight=.8);k.lathe(n,D,'stainless',[(.675,.955),(.6,.955)],A0,B,64,at=c,weight=.5);k.lathe(n,D,'stainless',[(.6,1.03),(.6,.955)],A0,B,64,at=c,weight=.4)
    # draw-off column with a slotted basket
    o=(4.74,0,.7);k.lathe(n,D,'teal',[(.075,.3),(.075,.44),(0,.44)],seg=20,at=o);k.lathe(n,D,'stainless',[(.1,.43),(.118,.43),(.118,.445),(.1,.45)],seg=24,at=o);k.lathe(n,D,'stainless',[(.1,.83),(.118,.84),(.118,.86),(.02,.9),(0,.9)],seg=24,at=o)
    k.box(n,D,'stainless',(0,.64,.107),(.01,.4,.018),0,copies=[(n,mv(*o)@np.block([[ry(i*2*PI/18),np.zeros((3,1))],[np.zeros((1,3)),1]])) for i in range(18)]);k.lathe(n,D,'stainless',[(.112,.014),(.112,.0),(.122,.0),(.122,.014),(.112,.014)],seg=24,copies=many(n,[(4.74,y,.7) for y in(.54,.64,.74)]))
    # inlet from the basin and outlet
    k.elbowline(n,'teal',[(3.14,.74,.5),(3.96,.74,.5),(3.96,1.18,.5),(4.42,1.18,.5),(4.42,1.0,.5)],.085,.12,20,fl=[((3.55,.74,.5),(1,0,0)),((4.2,1.18,.5),(1,0,0))]);k.stand(n,3.62,.74,.5,.085);k.valve(n,(3.96,.97,.5),(0,1,0),.085,'teal','red',up=(0,0,1),stem=.07,wr=.07) if False else None
    k.lathe(n,D,'teal',[(.14,0),(.14,.014),(.07,.02)],seg=22,M=place((5.485,.34,.7),(1,0,0)))

# Platform, buildings, storage and the recovery units of the integrated plant.
from parts import *
G=-.29
def platform(k):
    n='yard'
    # edge of the slab in cast bays, with a chamfered nosing
    for sg in(-1,1):
        for i in range(4): k.box(n,C,'slab',(-4.65+i*3.1,-.12,sg*3.2),(3.09,.42,.1),.014,weight=.8,skip=((2,-sg),(1,-1)))
        for i in range(2): k.box(n,C,'slab',(sg*6.15,-.12,-1.625+i*3.25),(.1,.42,3.24),.014,weight=.8,skip=((0,-sg),(1,-1)))
    # steps
    for x,z,ax in((-6.38,.7,0),(6.38,-.4,0),(-2.2,3.42,2),(2.6,3.42,2)):
        for i in range(3):
            o=(i+.5)*.12-.18;h=.38-i*.12;c=(x+(math.copysign(o,x) if ax==0 else 0),G+h/2,z+(o if ax==2 else 0));sz=(.12,h,.9) if ax==0 else(.9,h,.12)
            k.box(n,C,'stair',c,sz,.008,weight=.8,skip=((1,-1),));e=(math.copysign(.045,x),0) if ax==0 else(0,.045);k.box(n,D,'yellow',(c[0]+e[0],G+h+.002,c[2]+e[1]),(.02,.006,.86) if ax==0 else(.86,.006,.02),0,weight=.7)
    gr=[(-2.2,.1,2.45),(3.5,.1,2.45),(-5.7,.1,-.5)]
    for dx,dz,w,d in((0,.1,.46,.016),(0,-.1,.46,.016),(.222,0,.016,.2),(-.222,0,.016,.2)): k.box(n,D,'galv',(dx,.003,dz),(w,.016,d),.002,copies=many(n,gr))
    k.box(n,D,'galv',(0,.003,0),(.006,.012,.19),0,copies=[(n,mv(a-.2+i*.0267,b,c)) for a,b,c in gr for i in range(16)]);k.box(n,D,'galv',(0,.004,0),(.43,.009,.005),0,copies=[(n,mv(a,b,c+j)) for a,b,c in gr for j in(-.045,.045)])
    # fence posts with base plates and domed caps
    po=[(x,G,4.45) for x in np.arange(-10.5,10.6,1.5) if x<6.3 or x>8.8]+[(s*10.5,G,z) for z in np.arange(-4.6,4.5,1.5) for s in(-1,1)]
    k.lathe(n,D,'galv',[(.028,0),(.028,.985),(.018,1.0),(0,1.004)],seg=9,copies=many(n,po));k.box(n,D,'galv',(0,.008,0),(.11,.014,.11),0,copies=many(n,po))
    for y in(.2,.5,.68):
        for a,b in(((-10.5,4.45),(6.3,4.45)),((8.8,4.45),(10.5,4.45)),((-10.5,-4.6),(-10.5,4.45)),((10.5,-4.6),(10.5,4.45))):
            L=math.hypot(b[0]-a[0],b[1]-a[1]);m=max(1,round(L/3))
            k.tube(n,D,'galv',[(a[0],y,a[1]),(a[0]+(b[0]-a[0])/m,y,a[1]+(b[1]-a[1])/m)],.0145,6,copies=[(n,mv((b[0]-a[0])*i/m,0,(b[1]-a[1])*i/m)) for i in range(m)],weight=.7)
    # street lights
    la=many(n,[(x,0,0) for x in range(-18,19,6)]);k.lathe(n,D,'dark',[(.1,G),(.1,G+.02),(.062,G+.03),(.056,G+.34),(.04,G+.36),(.027,2.2),(0,2.21)],seg=12,at=(0,0,7.95),copies=la);k.elbowline(n,'dark',[(0,2.12,7.95),(0,2.28,7.95),(0,2.28,7.42)],.02,.1,8) if False else k.tube(n,D,'dark',[(0,2.12,7.95),(0,2.28,7.95),(0,2.27,7.36)],.02,8,bend=.1,copies=la);k.box(n,D,'dark',(0,2.262,7.46),(.17,.034,.27),.012,copies=la)
    # extinguishers on their back plates
    ex=many(n,[(-2.85,.09,-2.95),(5.95,.09,2.9)]);k.lathe(n,D,'red',[(0,0),(.062,0),(.068,.014),(.068,.36),(.05,.41),(.024,.43),(.024,.455),(0,.455)],seg=18,copies=ex);k.box(n,D,'dark',(0,.475,.02),(.022,.03,.1),.004,copies=ex);k.tube(n,D,'rubber',[(.02,.46,0),(.09,.44,0),(.092,.2,.02),(.085,.12,.03)],.009,6,bend=.03,copies=ex);k.box(n,D,'white',(0,.2,.0675),(.07,.13,.004),0,copies=ex)
    # safety shower
    o=(6.,.09,-2.9);k.box(n,D,'galv',(6,.098,-2.9),(.2,.016,.2),.003);k.elbowline(n,'green',[(6,.09,-2.95),(6,1.95,-2.95),(6,1.95,-2.8),(6,1.84,-2.8)],.024,.07,10);k.lathe(n,D,'green',[(.02,1.85),(.1,1.8),(.104,1.785),(0,1.782)],seg=22,at=(6,0,-2.8));k.tube(n,D,'steel',[(6.02,1.9,-2.8),(6.14,1.9,-2.8),(6.14,1.35,-2.8),(6.18,1.3,-2.8),(6.1,1.3,-2.8),(6.14,1.35,-2.8)],.005,5)
    k.tube(n,D,'green',[(6,.86,-2.95),(6,.86,-2.78)],.018,8);k.lathe(n,D,'stainless',[(.02,.8),(.1,.85),(.125,.89),(.12,.892),(.09,.858),(0,.84)],seg=24,at=(6,0,-2.76),smooth=True)
    for s in(-1,1): k.tube(n,D,'steel',[(6+s*.05,.86,-2.76),(6+s*.05,.93,-2.76),(6+s*.02,.945,-2.76)],.007,6)
def cabin(k):   # control room: a converted container
    n='yard';x,z=-8.55,-.4;w,h,d=2.6,1.15,1.15;y=G+.12
    k.box(n,C,'pad',(x,G+.05,z),(2.8,.14,1.36),.012,skip=((1,-1),))
    for sx in(-1,1):
        for sz in(-1,1): k.box(n,C,'clad',(x+sx*(w/2-.03),y+h/2,z+sz*(d/2-.03)),(.075,h,.075),.008);[k.box(n,D,'dark',(x+sx*(w/2-.03),y+q,z+sz*(d/2-.03)),(.09,.07,.09),.006) for q in(.035,h-.035)]
    for q in(.03,h-.03):
        for sz in(-1,1): k.box(n,C,'clad',(x,y+q,z+sz*(d/2-.02)),(w-.1,.06,.055),.006,weight=.8)
        for sx in(-1,1): k.box(n,C,'clad',(x+sx*(w/2-.02),y+q,z),(.055,.06,d-.1),.006,weight=.8)
    k.sheet(n,'clad',(x-w/2+.06,y+.05,z+d/2-.028),(1,0,0),(0,1,0),(0,0,1),w-.12,h-.1,.105,.02);k.sheet(n,'clad',(x-w/2+.06,y+.05,z-d/2+.028),(1,0,0),(0,1,0),(0,0,-1),w-.12,h-.1,.105,.02,w=.7)
    for s in(-1,1): k.sheet(n,'clad',(x+s*(w/2-.028),y+.05,z-d/2+.06),(0,0,1),(0,1,0),(s,0,0),d-.12,h-.1,.105,.02)
    k.box(n,C,'roofing',(x,y+h+.035,z+.03),(2.82,.05,1.36),.01,weight=.9);k.box(n,D,'zinc',(x,y+h+.005,z+.7),(2.82,.05,.045),.006);k.tube(n,D,'zinc',[(x+1.36,y+h,z+.7),(x+1.36,y+h-.1,z+.63),(x+1.36,G+.05,z+.63)],.018,8,bend=.03)
    f=z+d/2+.004
    for dx in(-.75,.15):
        c=np.array([x+dx,G+.83,f]);k.box(n,C,'window',c,(.6,.4,.012),0,skip=((2,-1),),weight=1.1)
        for a,b,p,q in((0,.215,.68,.036),(0,-.215,.68,.036),(-.322,0,.036,.46),(.322,0,.036,.46),(0,0,.02,.41)): k.box(n,D,'white',c+[a,b,.012],(p,q,.034),.004,weight=.8)
        k.box(n,D,'zinc',c+[0,-.245,.035],(.72,.014,.075),.003,weight=.8);k.box(n,C,'roofing',c+[0,.275,.075],(.74,.014,.17),.003,rx(.3),weight=.8)
    c=np.array([x+.85,G+.565,f]);k.box(n,D,'dark',c,(.47,.92,.03),.005,weight=.8);k.box(n,C,'clad',c+[0,0,.014],(.4,.86,.02),.004);k.box(n,C,'window',c+[0,.2,.026],(.2,.26,.006),0)
    k.box(n,D,'stainless',c+[0,-.33,.026],(.36,.12,.005),0);k.tube(n,D,'stainless',[c+[-.15,-.03,.02],c+[-.15,-.03,.05],c+[-.07,-.03,.05]],.009,7,bend=.012)
    for q in(-.3,0,.3): k.lathe(n,D,'steel',[(.009,-.03),(.009,.03)],seg=8,at=tuple(c+[.205,q,.026]))
    k.box(n,D,'galv',(x+.85,G+.06,z+.92),(.62,.12,.46),.008);k.box(n,D,'galv',(x+.85,G+.03,z+1.24),(.62,.06,.24),.006);k.rail(n,[(x+1.13,G+.12,z+.72),(x+1.13,G+.12,z+1.12)],h=(.46,.24),toe=False)
    # split air conditioner with its fan behind a grille
    a=np.array([x+1.42,G+.71,z-.2]);k.box(n,D,'white',a,(.17,.4,.54),.012,skip=((0,1),));R=place(a+np.array([.086,0,0]),(1,0,0));k.lathe(n,D,'white',[(.192,-.004),(.192,.012),(.17,.012),(.165,-.03)],seg=4 if False else 30,M=R,weight=.6);k.box(n,D,'dark',a+np.array([.052,0,0]),(.01,.395,.535),0,weight=.5)
    A=np.linspace(0,2*PI,33);sq=[(lambda c_,s_:(lambda q:(q*c_,q*s_))(min(.2/max(1e-6,abs(c_)),.27/max(1e-6,abs(s_)))))(math.cos(t),math.sin(t)) for t in A];k.grid(n,D,'white',[[a+[.0852,.17*math.cos(t),.17*math.sin(t)] for t in A],[a+[.0852,q[0],q[1]] for q in sq]],[[(1,0,0)]*33]*2,A*.2,[0,.08],.8)
    for r in(.05,.09,.13,.168): k.lathe(n,D,'steel',[(r+.005,.008),(r+.005,.012),(r,.008)],seg=24,M=R,weight=.7)
    for q in range(4): k.box(n,D,'steel',a+np.array([.098,0,0]),(.004,.335,.006),0,rx(q*PI/4))
    for q in(-.2,.2): k.box(n,D,'galv',a+np.array([-.02,-.215,q]),(.2,.02,.025),.002)
    k.tube(n,D,'white',[a+[-.02,.1,-.27],a+[-.02,.1,-.33],(a[0]-.09,a[1]+.1,a[2]-.33)],.016,7,bend=.03)
    q=(-1.1+x,0,-.4+z);k.lathe(n,D,'galv',[(.045,y+h+.06),(.045,y+h+.07),(.014,y+h+.075),(.012,G+1.99),(0,G+1.995)],seg=9,at=(q[0],0,q[2]))
    for i in range(3): k.lathe('acfan',D,'dark',[(0,0),(.03,0),(.03,.03),(0,.034)],seg=10,M=place((-7.04,.42,-.6),(1,0,0))) if i==0 else None
    for i in range(3): k.box('acfan',D,'dark',(0,0,0),(.008,.12,.075),.002,copies=[('acfan',mv(-7.03,.42,-.6)@np.block([[rx(i*2*PI/3)@np.eye(3),np.zeros((3,1))],[np.zeros((1,3)),1]])@mv(0,.085,0)@np.block([[ry(.5),np.zeros((3,1))],[np.zeros((1,3)),1]]))])
def blowers(k):
    n='yard';x,z=7.55,-1.75;y=G+.12
    k.box(n,C,'pad',(x,G+.05,z),(2.3,.14,1.6),.012,skip=((1,-1),))
    for s in(-1,1):
        k.sheet(n,'clad',(x+s*1.03,y,z-.68),(0,0,1),(0,1,0),(s,0,0),1.36,1.15,.105,.018,both=True)
        for q in(-.69,.69): k.box(n,C,'clad',(x+s*1.03,y+.575,z+q),(.06,1.15,.06),.006)
    for q in(-.69,.69): k.box(n,C,'clad',(x,y+1.12,z+q),(2.1,.07,.05),.006)
    k.sheet(n,'roofing',(x-1.17,y+1.16,z-.8),(1,0,0),(0,.035,1.6),(0,1,-.02),2.34,1.,.13,.02,both=True)
    for dx in(-.45,.45):
        c=x+dx
        for s in(-.24,.24): k.box(n,D,'dark',(c+s,y+.045,z+.1),(.05,.09,.74),.005)
        k.box(n,D,'dark',(c,y+.095,z+.1),(.6,.014,.76),.003,weight=.8)
        k.motor(n,(c,y+.25,z+.47),(0,0,-1),.12,.36,'blue');k.box(n,D,'blue',(c,y+.12,z+.3),(.2,.05,.3),.004)
        k.lathe(n,D,'steel',[(0,0),(.03,0),(.03,.1),(0,.1)],seg=12,M=place((c,y+.25,z+.12),(0,0,-1)));k.lathe(n,D,'yellow',[(0,0),(.07,0),(.07,.08),(0,.08)],seg=18,M=place((c,y+.25,z+.11),(0,0,-1)))
        # volute with a bell mouth; its wheel turns on the page
        M=place((c,G+.6,z-.29),(0,0,-1));k.box(n,D,'blue',(c,y+.16,z-.2),(.2,.28,.16),.01)
        k.lathe(n,D,'blue',[(.06,-.09),(.19,-.09),(.215,-.06),(.215,.05),(.2,.07),(.16,.075)],seg=32,M=M);k.lathe(n,D,'dark',[(.155,.07),(.155,-.05),(0,-.055)],seg=28,M=M,weight=.5)
        k.lathe(n,D,'galv',[(.158,.07),(.182,.09),(.176,.096),(.15,.075)],seg=30,M=M,smooth=True)
        k.box(n,D,'blue',(c,y+.36,z-.17),(.13,.14,.1),.01);k.tube(n,D,'zinc',[(c,y+.38,z-.13),(c,y+.58,z-.1)],.05,16);k.flange(n,'zinc',(c,y+.48,z-.115),(0,1,.1),.05,6)
        for i in range(9): k.box('impeller',D,'steel',(0,0,0),(.012,.1,.045),.002,copies=[('impeller',mv(7.1,.31,-2.12)@np.block([[rz(-i*2*PI/9),np.zeros((3,1))],[np.zeros((1,3)),1]])@mv(0,.085,0)@np.block([[ry(.6),np.zeros((3,1))],[np.zeros((1,3)),1]]))]) if dx<0 else None
        if dx<0: k.lathe('impeller',D,'cast',[(.05,-.02),(.05,.02),(.02,.045),(0,.047)],seg=16,M=place((7.1,.31,-2.12),(0,0,-1)))
    k.elbowline(n,'zinc',[(x+.52,G+.7,z-.1),(6.95,G+.7,z-.1),(6.95,1.62,z-.1),(3.62,1.62,-1.85),(3.62,1.62,-.7),(3.09,1.62,-.7),(3.09,1.5,-.7)],.055,.1,18,fl=[((6.95,.95,-1.85),(0,1,0)),((5.6,1.62,-1.85),(1,0,0)),((4.1,1.62,-1.85),(1,0,0))])
    for a,b,al in((5.4,-1.85,'x'),(3.62,-1.25,'z')): k.stand(n,a,1.62,b,.055,along=al)
    k.box(n,D,'white',(x+.93,y+.7,z-.1),(.1,.32,.26),.008);k.tube(n,D,'galv',[(x+.96,y+.86,z-.1),(x+.96,y+1.12,z-.1)],.011,6);k.box(n,D,'red',(x+.875,y+.75,z-.05),(.012,.03,.03),.003)
def storage(k):
    n='yard';c=(8.45,0,1.75);R=.845
    k.lathe(n,C,'pad',[(.98,G-.01),(.98,G+.05),(.96,G+.065),(.8,G+.065)],seg=56,at=c,maxlen=3)
    k.lathe(n,C,'tank',[(R,G+.06),(R,1.8)],seg=84,at=c,maxlen=2.7);
    # bolted plate seams: three rings and staggered uprights
    for y in(.21,.74,1.27): k.lathe(n,D,'tank',[(R,y-.03),(R+.008,y-.03),(R+.008,y+.03),(R,y+.03)],seg=72,at=c,weight=.6,maxlen=2.8)
    up=[];bo=[]
    for r,(a,b) in enumerate(((G+.06,.21),(.21,.74),(.74,1.27),(1.27,1.8))):
        for i in range(6):
            t=i*PI/3+r*PI/6+.2;M=mv(*c)@np.block([[ry(t),np.zeros((3,1))],[np.zeros((1,3)),1]]);up.append((n,M@mv(0,(a+b)/2,0)));bo+=[(n,M@mv(s*.016,a+.06+(b-a-.12)*j/4,R+.009)@place((0,0,0),(0,0,1))) for j in range(5) for s in(-1,1)]
    k.box(n,D,'tank',(0,0,R+.004),(.06,.5,.008),0,copies=up);k.lathe(n,D,'galv',[(.0085,0),(.0085,.006),(0,.007)],seg=6,copies=bo)
    k.lathe(n,D,'galv',[(R,1.78),(.885,1.78),(.885,1.815),(R,1.815)],seg=64,at=c,weight=.7);k.lathe(n,C,'roofing',[(.9,1.81),(.9,1.83),(.12,1.985),(0,1.99)],seg=48,at=c,weight=.8,maxlen=2.8)
    k.box(n,D,'roofing',(0,1.915,.5),(.024,.02,.76),.003,rx(.197),copies=[(n,mv(*c)@np.block([[ry(i*PI/5),np.zeros((3,1))],[np.zeros((1,3)),1]])) for i in range(10)]);k.lathe(n,D,'galv',[(.09,1.97),(.09,2.05),(.13,2.06),(.12,2.09),(0,2.1)],seg=22,at=c)
    k.ladder(n,7.56,1.75,G,1.98,.3)
    for y in(.3,1.0,1.7):
        for o in(-.15,.15): k.box(n,D,'galv',(7.59,y,1.75+o),(.07,.02,.02),0)
    for y in(.72,1.1,1.48,1.86): k.tube(n,D,'yellow',[(7.56,y,1.57)]+[(7.56-.21*math.sin(t),y,1.75-.2*math.cos(t)) for t in np.linspace(.1,PI-.1,9)]+[(7.56,y,1.93)],.008,6)
    for t in(.3*PI,.5*PI,.7*PI): k.box(n,D,'yellow',(7.555-.21*math.sin(t),1.29,1.75-.2*math.cos(t)),(.008,1.16,.016),0,weight=.7)
    # level board and nozzles
    k.box(n,D,'dark',(8.45,.7,2.615),(.09,1.94,.02),.004);k.box(n,D,'scale',(8.53,.7,2.612),(.055,1.9,.008),0)
    for y in(-.2,1.62): k.tube(n,D,'steel',[(8.45,y,2.58),(8.45,y,2.65)],.02,8,caps=True)
    k.elbowline(n,'teal',[(5.38,.34,.7),(7.25,.34,.7),(7.25,.34,1.75),(7.64,.34,1.75)],.062,.1,18,fl=[((5.62,.34,.7),(1,0,0)),((6.35,.34,.7),(1,0,0)),((7.25,.34,1.3),(0,0,1)),((7.5,.34,1.75),(1,0,0))])
    k.stand(n,6.05,.34,.7,.062);k.stand(n,7.0,.34,.7,.062,G);k.box(n,C,'pad',(6.12,.06,.7),(.2,.05,.36),.006)
    k.elbowline(n,'zinc',[(8.45,1.7,.92),(8.45,1.7,.82),(8.45,-.2,.82)],.04,.07,12)
    # chemical totes
    T=many(n,[(6.75,G,3.1),(7.55,G,3.1)]);k.box(n,C,'hdpe',(0,.42,0),(.55,.55,.55),.035,copies=T,weight=1.1);k.lathe(n,D,'blue',[(.085,.69),(.085,.735),(.07,.74),(0,.742)],seg=18,copies=T)
    for x in(-.24,0,.24): k.box(n,D,'timber',(x,.055,0),(.11,.09,.6),.004,copies=T)
    k.box(n,D,'timber',(0,.012,0),(.6,.02,.6),0,copies=T,weight=.6);k.box(n,D,'timber',(0,.11,0),(.62,.022,.62),.003,copies=T)
    for y in(.18,.34,.5,.66): k.tube(n,D,'galv',[(-.295,y,-.295),(.295,y,-.295),(.295,y,.295),(-.295,y,.295),(-.295,y,-.28)],.007,5,bend=.04,arc=2,copies=T)
    vs=[(a,s*.295) for a in np.linspace(-.24,.24,5) for s in(-1,1)];k.tube(n,D,'galv',[(0,.12,0),(0,.7,0)],.006,5,copies=[(n,M@mv(a,0,b)) for _,M in T for a,b in vs]+[(n,M@mv(b,0,a)) for _,M in T for a,b in vs])
    k.box(n,D,'white',(0,.42,.303),(.22,.15,.004),0,copies=T);k.lathe(n,D,'red',[(.025,0),(.04,.01),(.04,.05),(0,.055)],seg=12,copies=[(n,M@place((0,.17,.29),(0,0,1))) for _,M in T])
def booth_tower(k):
    n='yard';x,z=9.95,4.85;y=G
    k.box(n,C,'pad',(x,y+.03,z),(.84,.1,.74),.01,skip=((1,-1),))
    k.box(n,C,'white',(x,y+.27,z),(.7,.4,.6),.01,weight=.9)
    for a in(-.33,.33):
        for b in(-.28,.28): k.box(n,D,'white',(x+a,y+.7,z+b),(.04,.5,.04),.004)
    k.box(n,C,'window',(x,y+.68,z),(.655,.42,.555),0,weight=.8,skip=((1,1),(1,-1)));k.box(n,D,'zinc',(x-.36,y+.475,z),(.05,.02,.62),.003);k.box(n,C,'white',(x,y+.915,z),(.7,.06,.6),.006,weight=.7)
    k.box(n,C,'roofing',(x-.03,y+.965,z),(.9,.05,.8),.01);k.box(n,D,'zinc',(x-.03,y+.995,z),(.8,.02,.7),.004,weight=.6)
    # lookout tower
    x0,x1,z0,z1,top,s0,s1,q0,q1=12.6,14.4,.2,2.,2.9,12.65,13.35,2.,5.
    for a in(x0+.08,x1-.08):
        for b in(z0+.08,z1-.08): k.box(n,C,'timber',(a,(top+G)/2,b),(.14,top-G,.14),.008,weight=.7);k.box(n,C,'pad',(a,G+.04,b),(.3,.1,.3),.01,weight=.7)
    for yy in(1.23,top-.12):
        for b in(z0+.08,z1-.08): k.box(n,C,'timber',((x0+x1)/2,yy,b),(1.8,.1,.06),.005,weight=.7)
        for a in(x0+.08,x1-.08): k.box(n,C,'timber',(a,yy,(z0+z1)/2),(.06,.1,1.8),.005,weight=.7)
    L=math.hypot(1.6,1.3);t=math.atan2(1.3,1.6)
    for y0 in(.52,2.03):
        for s in(-1,1): k.box(n,C,'timber',((x0+x1)/2,y0,z0+.08+s*.02),(L,.06,.03),.004,rz(s*t),weight=.6);k.box(n,C,'timber',(x1-.08+s*.02,y0,(z0+z1)/2),(.03,.06,L),.004,rx(s*t),weight=.6)
    k.box(n,C,'timber',(0,top-.035,(z0+z1)/2),(.17,.05,1.92),.005,copies=many(n,[(x0-.0+.09+i*.2,0,0) for i in range(9)]),weight=.9)
    for pts in([(x0+.7+.05,top,z1),(x1,top,z1),(x1,top,z0),(x0,top,z0),(x0,top,z1)],): k.rail(n,pts,h=(.5,.25),r=.016,step=.9)
    m=16;T=[((s0+s1)/2,top-(top-G)*(i+.5)/m,q0+(q1-q0)*(i+.5)/m) for i in range(m)];k.box(n,C,'timber',(0,-.02,0),(s1-s0,.04,.19),.004,copies=many(n,T),weight=.9)
    L=math.hypot(q1-q0,top-G);t=math.atan2(top-G,q1-q0);mid=np.array([0,(top+G)/2,(q0+q1)/2])
    for a in(s0,s1):
        k.box(n,C,'timber',mid+[a,-.05,0],(.05,.16,L),.005,rx(t),weight=.7);k.tube(n,D,'yellow',[(a,top+.52,q0),(a,G+.52,q1)],.016,7,weight=.8);k.tube(n,D,'yellow',[(a,top+.27,q0),(a,G+.27,q1)],.012,7,weight=.6);k.tube(n,D,'yellow',[(0,0,0),(0,.52,0)],.014,7,copies=many(n,[(a,top-(top-G)*f,q0+(q1-q0)*f) for f in(0,.25,.5,.75,1)]))
    k.box(n,C,'roofing',(13.5,top+.55,z0-.03),(.84,.24,.02),.004)
def mill(k):   # far away behind the palms
    n='mill';x,z=22,-24;w,d,h=10,6,5.;q=.085
    k.box(n,C,'brick',(x,G+.35,z),(w+.06,.7,d+.06),.02,weight=q,skip=((1,-1),))
    k.sheet(n,'mill',(x-w/2,G+.7,z+d/2),(1,0,0),(0,1,0),(0,0,1),w,h-.7,.3,.06,w=q);k.sheet(n,'mill',(x-w/2,G+.7,z-d/2),(1,0,0),(0,1,0),(0,0,-1),w,h-.7,.5,.06,w=q*.5)
    for s in(-1,1): k.sheet(n,'mill',(x+s*w/2,G+.7,z-d/2),(0,0,1),(0,1,0),(s,0,0),d,h-.7,.3,.06,w=q)
    r=1.15;L=math.hypot(d/2+.25,r)
    for s in(-1,1): k.sheet(n,'roofing',(x-w/2-.25,G+h+r+.02,z),(1,0,0),(0,-r/L,s*(d/2+.25)/L),(0,(d/2+.25)/L,s*r/L),w+.5,L,.4,.05,w=q,both=True)
    for s in(-1,1): k.add(n,C,'mill',[(x+s*w/2,G+h,z-d/2),(x+s*w/2,G+h,z+d/2),(x+s*w/2,G+h+r*.93,z)],[(s,0,0)]*3,[(0,0),(d,0),(d/2,r)],[(0,1,2)],(d,r),q)
    k.box(n,C,'roofing',(x,G+h+r+.2,z),(w*.8,.5,.9),.04,weight=q)
    for a in(-3.4,-1.1,1.2,3.5): k.box(n,C,'window',(x+a,G+3.4,z+d/2+.07),(1.7,.7,.04),0,weight=q);k.box(n,C,'white',(x+a,G+3.4,z+d/2+.05),(1.84,.84,.05),0,weight=q*.8)
    for a in(-2.6,2.4): k.box(n,C,'roofing',(x+a,G+1.2,z+d/2+.07),(1.9,2.4,.05),.01,weight=q);k.box(n,C,'yellow',(x+a,G+2.46,z+d/2+.1),(2.1,.1,.1),.01,weight=q)
    k.sheet(n,'mill',(14.5,G,-19.5),(1,0,0),(0,1,0),(0,0,1),3,3.2,.3,.06,w=q);k.sheet(n,'mill',(14.5,G,-22.5),(0,0,1),(0,1,0),(-1,0,0),3,3.2,.3,.06,w=q);k.sheet(n,'mill',(17.5,G,-22.5),(0,0,1),(0,1,0),(1,0,0),3,3.2,.3,.06,w=q);k.box(n,C,'roofing',(16,G+3.27,-21),(3.4,.16,3.4),.02,weight=q)
    c=(26,G,-22);k.lathe(n,C,'brick',[(.72,0),(.72,.5),(.6,.56),(.46,10.6)],seg=20,at=c,weight=q*1.3);k.lathe(n,C,'red',[(.475,9.3),(.468,9.9)],seg=20,at=c,weight=q);k.lathe(n,C,'dark',[(.46,10.6),(.55,10.65),(.55,11.),(.4,11.02),(.38,10.4)],seg=20,at=c,weight=q)
    for y in(3.4,6.6): k.lathe(n,C,'dark',[(.59,y),(.8,y),(.8,y+.08),(.59,y+.08)],seg=18,at=c,weight=q)
    for i in range(3): k.lathe(n,C,'zinc',[(1,0),(1,3.5),(.1,4.1),(0,4.11)],seg=26,at=(18+i*2,G,-28.5),weight=q)

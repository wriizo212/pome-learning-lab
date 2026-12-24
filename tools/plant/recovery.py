# Units that appear only in the integrated plant, and the pipes that tie them together.
from parts import *
G=-.29;N='integ'
def T4(R): return np.block([[R,np.zeros((3,1))],[np.zeros((1,3)),1]])
def heat(k):
    n=N;x,y,z=-7.05,G,1.95
    k.box(n,C,'pad',(x,G+.02,z),(.95,.08,.62),.01,skip=((1,-1),))
    for a in(-.33,.33): k.box(n,D,'blue',(x+a,y+.42,z),(.04,.7,.52),.008);k.box(n,D,'dark',(x+a,y+.07,z),(.05,.06,.5),.005)
    k.box(n,D,'stainless',(0,y+.41,z),(.008,.6,.39),0,copies=many(n,[(x-.29+i*.0166,0,0) for i in range(36)]),weight=.8)
    for a in(-.17,.17):
        for b in(.13,.41,.69): k.tube(n,D,'steel',[(x-.41,y+b,z+a*1.33),(x+.41,y+b,z+a*1.33)],.011,7);k.hexbolt(n,D,'galv',.02,.03,[(n,place((x-.35,y+b,z+a*1.33),(-1,0,0))),(n,place((x+.35,y+b,z+a*1.33),(1,0,0)))])
    k.tube(n,D,'steel',[(x-.4,y+.77,z),(x+.4,y+.77,z)],.018,8,caps=True)
    k.elbowline(n,'hot',[(-6.2,2.05,1.45),(-7.05,2.05,1.45),(-7.05,2.05,1.95),(-7.05,.42,1.95)],.05,.1,16,fl=[((-6.55,2.05,1.45),(1,0,0)),((-7.05,1.35,1.95),(0,1,0)),((-7.05,.62,1.95),(0,1,0))])
    k.elbowline(n,'teal',[(-7.36,.2,1.95),(-7.62,.2,1.95),(-8.05,.2,2.36)],.045,.07,14,fl=[((-7.45,.2,1.95),(1,0,0))])
    k.elbowline(n,'hot',[(-6.72,-.15,1.95),(-6.25,-.15,1.95),(-6.25,1.28,1.95),(-6.25,1.28,1.45),(-6.2,1.28,1.45)],.045,.07,14,fl=[((-6.62,-.15,1.95),(1,0,0)),((-6.25,.55,1.95),(0,1,0))]);k.box(n,D,'galv',(-6.21,.62,1.95),(.08,.03,.12),.003)
    # cooling tower: moulded shell, air inlet louvres, fan ring and guard
    c=(-8.05,G,2.75);k.lathe(n,C,'pad',[(.52,0),(.52,.05),(.4,.055)],seg=36,at=c);k.lathe(n,D,'dark',[(.4,.05),(.44,.06),(.44,.14),(.4,.15),(.4,.05)],seg=36,at=c);k.lathe(n,C,'frp',[(.375,.34),(.425,.36),(.425,.4),(.395,.42),(.36,.9),(.335,.95),(.335,1.04),(.36,1.05),(.36,1.09),(.33,1.1),(.315,1.0)],seg=44,at=c)
    k.lathe(n,D,'dark',[(.3,.15),(.3,.36)],seg=30,at=c,weight=.6);k.lathe(n,D,'dark',[(.29,.36),(.4,.36)],seg=30,at=c,weight=.5);k.lathe(n,D,'dark',[(.315,1.0),(.315,.6),(0,.6)],seg=30,at=c,weight=.5);k.box(n,D,'frp',(0,.245,.39),(.1,.2,.012),0,T4(ry(0))[:3,:3]@rx(.45),copies=[(n,mv(*c)@T4(ry(i*2*PI/20))) for i in range(20)]);k.box(n,D,'galv',(0,.245,.4),(.03,.2,.03),.003,copies=[(n,mv(*c)@T4(ry(i*PI/3+.16))) for i in range(6)])
    for r in(.1,.17,.24,.31): k.lathe(n,D,'steel',[(r+.006,1.115),(r+.006,1.12),(r,1.115)],seg=30,at=c,weight=.6)
    for i in range(4): k.box(n,D,'steel',(c[0],G+1.112,c[2]),(.66,.008,.01),0,ry(i*PI/4))
    k.motor(n,(-8.05,G+.86,2.75),(0,1,0),.055,.16,'blue');k.box(n,D,'galv',(-8.05,G+.86,2.75),(.66,.02,.05),.003)
    k.lathe('coolfan',D,'dark',[(0,.76),(.05,.76),(.05,.8),(.02,.825),(0,.827)],seg=14,at=(-8.05,0,2.75));k.box('coolfan',D,'dark',(0,0,0),(.09,.008,.22),.002,copies=[('coolfan',mv(-8.05,.79,2.75)@T4(ry(i*PI/2))@mv(0,0,.165)@T4(rz(.38))) for i in range(4)])
def oil(k):
    n=N;c=(-5.,.09,-1.25)
    for a in(.6,2.7,4.8): k.box(n,D,'dark',(c[0]+.24*math.sin(a),.13,c[2]+.24*math.cos(a)),(.05,.1,.05),.004)
    k.lathe(n,D,'orange',[(0,.03),(.2,.05),(.29,.1),(.3,.13),(.3,.7)],seg=40,at=c);k.lathe(n,D,'orange',[(.3,.7),(.325,.7),(.325,.715),(.325,.735),(.3,.74),(.16,.8),(0,.81)],seg=40,at=c);k.hexbolt(n,D,'galv',.007,.01,ringbolts(n,(-5,.825,-1.25),(0,1,0),.313,18))
    for y in(.22,.6): k.lathe(n,D,'orange',[(.3,y),(.31,y+.005),(.31,y+.025),(.3,y+.03)],seg=40,at=c,weight=.6)
    k.lathe(n,D,'steel',[(.09,.79),(.09,.83),(.11,.83),(.11,.86),(0,.865)],seg=20,at=(-4.88,.09,-1.3));k.box(n,D,'scale',(-5,.45,-.946),(.055,.52,.008),0);k.tube(n,D,'steel',[(-4.94,.2,-.95),(-4.94,.7,-.95)],.009,7)
    k.elbowline(n,'orange',[(-5.,.72,.3),(-5.,1.2,.3),(-5.,1.2,-1.25),(-5.,.88,-1.25)],.03,.06,12) if False else k.elbowline(n,'orange',[(-5,.86,.0),(-5,.86,-.92),(-5,.8,-1.02)],.03,.04,12,fl=[((-5,.86,-.3),(0,0,-1))])
    k.valve(n,(-4.72,.24,-1.1),(.9,0,.45),.022,'orange','red',stem=.02,wr=.035)
def gasline(k):
    n=N;c=(-4.3,G,-3.88)
    k.lathe(n,C,'pad',[(.72,0),(.72,.06),(.7,.075),(.55,.08)],seg=48,at=c);k.lathe(n,D,'steel',[(.585,.075),(.63,.075),(.63,.1),(.585,.1)],seg=44,at=c);k.hexbolt(n,D,'galv',.011,.015,ringbolts(n,(-4.3,G+.1,-3.88),(0,1,0),.608,24))
    # twin membrane dome in twelve gores, with a slight bulge between the seams
    a=np.linspace(0,2*PI,73);b=np.linspace(0,PI/2,13);R=.585;P_=[];Q=[]
    for t in b:
        row=[];nn=[]
        for s in a: r=R*(1+.018*abs(math.sin(s*6)))*math.cos(t);row.append((c[0]+r*math.sin(s),G+.1+R*.98*math.sin(t),c[2]+r*math.cos(s)));nn.append((math.cos(t)*math.sin(s)+.16*math.cos(s)*math.sin(s*12)*math.cos(t)*-.5,math.sin(t),math.cos(t)*math.cos(s)-.16*math.sin(s)*math.sin(s*12)*math.cos(t)*-.5))
        P_.append(row);Q.append(nn)
    for j in range(2): k.grid('dome',D,'cloth',np.array(P_)[:,j*36:j*36+37],np.array(Q)[:,j*36:j*36+37],a[:37]*R,b*R,.7)
    k.lathe('dome',D,'cast',[(.09,.655),(.09,.68),(.03,.69),(.03,.72),(0,.722)],seg=18,at=c)
    # scrubber column
    s=(-2.45,G,-3.9);k.lathe(n,C,'pad',[(.36,0),(.36,.05),(0,.055)],seg=30,at=s)
    for t in(.5,2.07,3.64,5.21): k.box(n,D,'frp',(s[0]+.18*math.sin(t),G+.15,s[2]+.18*math.cos(t)),(.04,.22,.04),.004)
    k.lathe(n,D,'frp',[(0,.17),(.1,.18),(.18,.22),(.22,.3),(.22,1.5),(.18,1.6),(.1,1.67),(0,1.69)],seg=36,at=s,smooth=True)
    for y in(.31,.69,1.07,1.45): k.lathe(n,D,'dark',[(.22,y),(.255,y),(.255,y+.016),(.255,y+.036),(.22,y+.036)],seg=36,at=s,weight=.8);k.hexbolt(n,D,'galv',.007,.01,ringbolts(n,(s[0],G+y+.036,s[2]),(0,1,0),.24,16))
    for y in(.28,.97):
        M=place((s[0],y,s[2]+.2),(0,0,1));k.lathe(n,D,'frp',[(.085,0),(.085,.11),(.115,.11),(.115,.125),(.115,.145),(0,.15)],seg=24,M=M);k.hexbolt(n,D,'galv',.007,.01,ringbolts(n,(s[0],y,s[2]+.345),(0,0,1),.1,8))
    k.ladder(n,-2.18,-3.9,G,1.35,.2)
    k.elbowline(n,'gas',[(-3.7,-.0,-3.9),(-2.66,-.0,-3.9)],.05,seg=14,fl=[((-3.45,0,-3.9),(1,0,0)),((-2.82,0,-3.9),(1,0,0))]);k.stand(n,-3.15,0,-3.9,.05,G)
    k.elbowline(n,'gas',[(-2.45,1.38,-3.9),(-2.45,2.1,-3.9),(-.9,2.1,-3.9),(-.9,2.1,-2.85),(-.9,.95,-2.85)],.05,.1,16,fl=[((-2.45,1.62,-3.9),(0,1,0)),((-1.7,2.1,-3.9),(1,0,0)),((-.9,1.35,-2.85),(0,-1,0))])
    # reactor to holder, over the back
    k.elbowline(n,'gas',[(-1.4,4.16,-1.44),(-1.4,4.16,-1.55),(-4.3,4.16,-1.55),(-4.3,4.16,-3.6),(-4.3,.1,-3.6)],.05,.12,16,fl=[((-2.6,4.16,-1.55),(1,0,0)),((-4.3,4.16,-2.4),(0,0,-1)),((-4.3,2.9,-3.6),(0,1,0)),((-4.3,1.4,-3.6),(0,1,0))])
    k.elbowline(n,'gas',[(-.9,2.1,-3.5),(3.2,2.1,-3.5),(3.2,2.1,-3.75),(3.2,.16,-3.75)],.035,.07,12,fl=[((.6,2.1,-3.5),(1,0,0)),((3.2,1.1,-3.75),(0,1,0))])
    for x in(-.1,1.9): k.box(n,D,'galv',(x,.9,-3.5),(.045,2.36,.045),.004);k.box(n,D,'galv',(x,G+.01,-3.5),(.16,.016,.16),.003)
    k.box(n,D,'galv',(-4.5,1.9,-3.6),(.045,4.36,.045),.004)
    for y in(1.0,2.4,3.8): k.box(n,D,'galv',(-4.41,y,-3.6),(.2,.03,.03),.003)
    k.wheel(n,(-.3,3.3,-1.55),(1,0,0),.1);k.tube(n,D,'steel',[(-.46,3.3,-1.55),(-.29,3.3,-1.55)],.013,7);k.lathe(n,D,'steel',[(.079,-.07),(.105,-.06),(.105,.06),(.079,.07)],seg=20,at=(-.46,3.3,-1.55))
    # gas compressor and cylinder rack
    k.box(n,D,'dark',(3.2,G+.04,-3.95),(.82,.08,.56),.006);k.box(n,D,'green',(3.28,G+.2,-3.95),(.4,.24,.32),.014);k.motor(n,(3.06,G+.2,-3.95),(-1,0,0),.09,.14,'blue') if False else None
    for a in(3.16,3.4): k.lathe(n,D,'cast',[(.05,.3)]+[(r,.32+i*.02+j) for i in range(5) for r,j in((.05,0),(.072,0),(.072,.007),(.05,.007))]+[(.05,.43),(.055,.43),(.055,.46),(0,.465)],seg=18,at=(a,G,-3.95))
    k.tube(n,D,'copper',[(3.16,G+.45,-3.95),(3.16,G+.52,-3.95),(3.4,G+.52,-3.95),(3.4,G+.45,-3.95)],.012,7,bend=.03);k.tube(n,D,'copper',[(3.45,G+.4,-3.95),(3.62,G+.4,-3.95),(3.62,-.02,-3.95),(3.72,-.02,-3.95)],.011,7,bend=.03);k.box(n,D,'white',(3.5,G+.36,-3.75),(.12,.12,.05),.006)
    k.lathe('flywheel',D,'cast',[(.12,-.025),(.145,-.025),(.145,.025),(.12,.025),(.12,-.025)],seg=30,M=place((2.96,-.09,-3.95),(1,0,0)));k.lathe('flywheel',D,'cast',[(0,-.035),(.032,-.035),(.032,.035),(0,.035)],seg=14,M=place((2.96,-.09,-3.95),(1,0,0)));k.box('flywheel',D,'cast',(0,0,0),(.018,.24,.028),.003,copies=[('flywheel',mv(2.96,-.09,-3.95)@T4(rx(i*PI/3))) for i in range(3)])
    k.box(n,D,'dark',(4.3,G+.03,-3.95),(1.3,.06,.74),.006)
    cy=[(3.75,-.18+r*.19,-4.15+c*.2) for r in range(2) for c in range(3)];k.lathe(n,D,'white',[(0,0),(.05,.008),(.082,.04),(.088,.08),(.088,.98),(.07,1.04),(.03,1.07),(.03,1.1),(0,1.1)],seg=22,copies=[(n,place(p,(1,0,0))) for p in cy]);k.lathe(n,D,'copper',[(.018,0),(.018,.05),(0,.055)],seg=9,copies=[(n,place((3.75,p[1],p[2]),(-1,0,0))) for p in cy])
    for x in(3.98,4.59):
        for z in(-4.27,-4.05,-3.85,-3.63): k.box(n,D,'galv',(x,G+.25,z),(.03,.42,.018),.002)
        for y in(-.185,.1,.2): k.box(n,D,'galv',(x,y-.085,-3.95),(.03,.018,.66),.002)
def water(k):
    n=N;k.box(n,C,'pad',(6.85,G+.02,.15),(1.14,.07,.74),.01,skip=((1,-1),))
    for x in(6.4,7.3):
        for z in(-.11,.41): k.box(n,D,'dark',(x,.02,z),(.04,.6,.04),.004)
        for y in(-.09,.1,.31): k.box(n,D,'dark',(x,y,.15),(.035,.03,.52),.003)
    for z in(-.11,.41): k.box(n,D,'dark',(6.85,.31,z),(.9,.03,.035),.003)
    k.lathe(n,D,'membrane',[(.045,-.285),(.066,-.28),(.066,-.25),(.066,.25),(.066,.28),(.045,.285)],seg=22,copies=[(n,place((x,y,.15),(0,0,1))) for x in(6.55,6.85,7.15) for y in(0.,.2)])
    e=[(n,place((x,y,.15+s*.27),(0,0,s))) for x in(6.55,6.85,7.15) for y in(0.,.2) for s in(-1,1)];k.lathe(n,D,'stainless',[(.066,-.015),(.077,-.015),(.077,.022),(.03,.03),(0,.03)],seg=20,copies=e);k.lathe(n,D,'steel',[(.013,.03),(.013,.055),(0,.056)],seg=8,copies=e)
    for x in(6.55,6.85,7.15): k.tube(n,D,'stainless',[(x,0,.485),(x,.34,.485)],.015,8)
    k.elbowline(n,'teal',[(6.45,.34,.485),(7.25,.34,.485),(7.25,.34,.66)],.026,.05,12);k.tube(n,D,'teal',[(6.6,.34,.66),(6.6,.34,.48)],.033,12)
    k.motor(n,(7.42,G+.07,-.27),(0,1,0),.07,.26,'green');k.lathe(n,D,'cast',[(.085,.03),(.085,.08),(.06,.09)],seg=18,at=(7.42,G,-.27));k.box(n,D,'white',(6.42,.42,.0),(.05,.18,.16),.006)
    k.elbowline(n,'teal',[(7.1,.28,.44),(7.5,.28,.44),(7.5,.28,1.05),(7.72,.28,1.27)],.036,.06,12,fl=[((7.5,.28,.75),(0,0,1))])
    k.elbowline(n,'zinc',[(6.4,.3,-.16),(6.4,2.35,-.16),(2.6,2.35,-.16),(2.6,1.0,-.16)],.032,.08,12,fl=[((6.4,1.3,-.16),(0,1,0)),((4.9,2.35,-.16),(1,0,0)),((3.1,2.35,-.16),(1,0,0))])
    k.box(n,D,'galv',(4.5,1.2,-.16),(.045,2.24,.045),.004);k.box(n,D,'galv',(4.5,.1,-.16),(.16,.016,.16),.003);k.box(n,D,'galv',(4.5,2.312,-.16),(.1,.014,.1),.002)
    k.wheel(n,(6.95,.53,.7),(0,1,0),.1);k.tube(n,D,'steel',[(6.95,.34,.7),(6.95,.535,.7)],.013,7);k.lathe(n,D,'steel',[(.064,-.07),(.09,-.06),(.09,.06),(.064,.07)],seg=20,M=place((6.95,.34,.7),(1,0,0)))
def solids(k):
    n=N;x,z=5.55,-3.7
    k.box(n,D,'dark',(x,G+.05,z),(.94,.1,.4),.006)
    for a in(-.38,.38): k.box(n,D,'green',(x+a,G+.24,z),(.05,.34,.36),.006);k.lathe(n,D,'green',[(.16,-.022),(.16,.022),(.125,.022),(.125,-.022),(.16,-.022)],seg=28,M=place((x+a,.18,z),(1,0,0)))
    # basket: the back half stays round the auger, which turns on the page
    M=place((x,.18,z),(1,0,0));U=M[:3,:3].T@np.array([0,.35,1.]);A=math.atan2(U[0],U[2]);k.lathe(n,D,'stainless',[(.14,-.36),(.14,.36)],A+.36*PI,1.28*PI,28,M=M);k.lathe(n,D,'stainless',[(.134,.36),(.134,-.36)],A+.36*PI,1.28*PI,28,M=M,weight=.6)
    for a in np.linspace(-.3,.3,7): k.lathe(n,D,'stainless',[(.14,a-.006),(.148,a-.006),(.148,a+.006),(.14,a+.006)],A+.36*PI,1.28*PI,28,M=M,weight=.5)
    k.motor(n,(5.12,.18,z),(-1,0,0),.08,.2,'blue');h=[(-.17,.16),(.17,.16)]
    for sx,sz,L in((0,1,.34),(0,-1,.34),(1,0,.3),(-1,0,.3)):   # flared hopper
        p=lambda f,q:(x-.2+(sx*(.08+.1*f) if sx else q*(.08+.1*f)),.3+.2*f,z+(sz*(.07+.09*f) if sz else q*(.07+.09*f)))
        for s in(1,-1): k.grid(n,D,'green',[[p(f,-1),p(f,1)] for f in(0,1)],[[(s*sx*.9,-s*.4,s*sz*.9)]*2]*2,[0,L],[0,.23],.8)
    k.box(n,D,'green',(6.085,.0,z),(.42,.012,.28),.003,rz(-.46));[k.box(n,D,'green',(6.085,.02,z+s*.14),(.42,.06,.01),.002,rz(-.46)) for s in(-1,1)];k.box(n,D,'galv',(x,G+.13,z),(.72,.02,.3),.003)
    # composting windrows: rough heaps with fruit bunch fibre
    rng=np.random.default_rng(4)
    for zz in(-3.45,-4.05):
        nx,na=34,14;ph=rng.uniform(0,6,6);S=np.linspace(-1.12,1.12,nx+1);t=np.linspace(0,PI,na+1);P_=np.zeros((na+1,nx+1,3))
        for i,a in enumerate(t):
            for j,s in enumerate(S):
                e=max(0,1-max(0,abs(s)-.85)/.27)**.5;r=(.33+.022*math.sin(s*9+ph[0]+a*2)+.018*math.sin(s*17+a*5+ph[1])+.012*math.sin(s*31-a*9+ph[2]))*e;P_[i,j]=(7.7+s,G-.02+r*math.sin(a)*1.04,zz-r*math.cos(a)*1.02)
        du=np.gradient(P_,axis=1);dv=np.gradient(P_,axis=0);nn=np.cross(dv,du);nn*=np.sign((nn*(P_-np.array([7.7,G-.4,zz]))).sum(-1,keepdims=True)+1e-9);nn+=[0,1e-6,0]
        k.grid(n,C,'compost',P_,nn,S-S[0],t*.33,1.1)
    bits=[]
    for i in range(54):
        zz=(-3.45,-4.05)[i%2];a=rng.uniform(.5,PI-.5);s=rng.uniform(-.85,.85);M=mv(7.7+s,G-.01+.335*math.sin(a),zz-.33*math.cos(a))@T4(ry(rng.uniform(0,6))@rz(rng.uniform(-.7,.7)));bits.append((n,M@np.diag([*(rng.uniform(.6,1.25),)*3,1])))
    k.lathe(n,C,'compost',[(0,-.05),(.022,-.03),(.03,0),(.02,.04),(0,.055)],seg=6,copies=bits,smooth=True,weight=2)
    # compost turner; its pivot is on the ground under the frame
    m='turner';o=np.array([6.8,G,-3.45])
    for s in(-1,1): k.box(m,D,'yellow',o+[0,.31,s*.44],(.36,.3,.07),.012);k.box(m,D,'dark',o+[0,.16,s*.44],(.42,.1,.06),.01)
    k.box(m,D,'yellow',o+[0,.5,0],(.34,.14,.95),.014);k.box(m,D,'dark',o+[-.08,.6,-.2],(.16,.07,.3),.008);k.lathe(m,D,'dark',[(.014,0),(.014,.13),(0,.131)],seg=8,at=tuple(o+[-.1,.62,-.28]))
    k.box(m,C,'window',o+[.02,.68,.24],(.22,.18,.22),0,weight=.8);k.box(m,D,'yellow',o+[.02,.785,.24],(.27,.022,.27),.004)
    for a in(-.12,.12):
        for b in(-.12,.12): k.box(m,D,'yellow',o+[.02+a,.68,.24+b],(.018,.2,.018),0)
    for s in(-1,1): k.lathe(m,D,'rubber',[(0,-.035),(.08,-.035),(.092,-.02),(.092,.02),(.08,.035),(0,.035)],seg=18,copies=[(m,place(tuple(o+[a,.09,s*.44]),(0,0,1))) for a in(-.14,.14)])
    k.lathe('drum',D,'steel',[(0,-.38),(.05,-.38),(.05,.38),(0,.38)],seg=14,M=place(tuple(o+[0,.2,0]),(0,0,1)));k.box('drum',D,'steel',(0,0,0),(.012,.08,.03),.002,copies=[('drum',mv(*(o+[0,.2,-.34+i*.045]))@T4(rz(i*1.9))@mv(0,.085,0)) for i in range(16)])

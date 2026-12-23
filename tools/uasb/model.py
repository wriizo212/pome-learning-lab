# The UASB reactor. Sizes follow the plant's own tables (plant-route.mjs), so water, molecules and tours still line up.
from geo import *
OPEN0=.45*PI;BACK=1.26*PI;FRONT=2*PI-BACK   # the shell that stays, and the part lifted off in section view
R0,R1=1.25,1.222;Y0,Y1=.435,3.70
def at(a,r,y): return np.array([r*math.sin(a),y,r*math.cos(a)])
def basis(a): # columns: along the wall, up, outwards
    return np.array([[math.cos(a),0,math.sin(a)],[0,1,0],[-math.sin(a),0,math.cos(a)]])
def build():
    k=Kit();A,B='A','B'
    # ---- shell: outer skin, wet inner lining, cut edges in red primer
    for node,a0,sw,wi in(('shell',OPEN0,BACK,.62),('front',OPEN0+BACK,FRONT,.4)):
        n=round(sw/(2*PI)*160)
        k.lathe(node,A,'paint',[(R0,Y0),(R0,Y1)],a0,sw,n)
        k.lathe(node,A,'lining',[(R1,Y1),(R1,Y0)],a0,sw,n,weight=wi)
        k.lathe(node,A,'paint',[(R0,Y1),(R1,Y1)],a0,sw,n,weight=.4)
    for a,sg in((OPEN0,-1),(OPEN0+BACK,1)):
        M=basis(a);k.box('glassrail',B,'cut',at(a+sg*.004,(R0+R1)/2+.004,(Y0+Y1)/2),(.02,Y1-Y0,.05),.006,M)
        for y in(1.5,2.6): k.box('glassrail',B,'cut',at(a+sg*.004,1.291,y),(.014,.068,.084),.004,M)
        k.box('glassrail',B,'cut',at(a+sg*.004,1.283,3.667),(.014,.094,.062),.004,M)
    # ---- foundation, grout, base plate with anchor chairs
    k.lathe('shell',A,'concrete',[(1.52,.07),(1.52,.348),(1.498,.37),(1.16,.384)],seg=96,weight=.8,maxlen=2.6)
    k.lathe('shell',B,'grout',[(1.375,.38),(1.36,.408),(1.2,.408)],seg=96,weight=.6)
    k.lathe('shell',B,'paint',[(1.345,.408),(1.345,.432),(1.18,.432)],seg=96,weight=.7)
    ch=[('shell',a) for a in np.arange(20)/20*2*PI+.08]
    rot=lambda a:(lambda M:M)(np.block([[basis(a),np.zeros((3,1))],[np.zeros((1,3)),1]]))
    cp=[(n,rot(a)) for n,a in ch if not(2.45*PI-.02<a+2*PI and a<OPEN0-.0) or True]
    for sx in(-.034,.034): k.box('shell',B,'paint',(sx,.485,1.292),(.012,.106,.086),.003,copies=cp)
    k.box('shell',B,'paint',(0,.545,1.297),(.1,.016,.098),.004,copies=cp)
    k.tube('shell',B,'galv',[(0,.43,1.305),(0,.60,1.305)],.0105,8,copies=cp)
    k.hexbolt('shell',B,'galv',.0195,.026,[(n,rot(a)@place((0,.553,1.305),(0,1,0))) for n,a in ch])
    # ---- stiffening rings, welded top and bottom, with bolted splice plates
    for y in(1.5,2.6):
        for node,a0,sw in(('shell',OPEN0,BACK),('front',OPEN0+BACK,FRONT)):
            n=round(sw/(2*PI)*120)
            k.lathe(node,B,'paint',[(R0+.001,y-.03),(R0+.012,y-.017),(1.318,y-.014),(1.318,y-.032),(1.33,y-.032),(1.33,y+.032),(1.318,y+.032),(1.318,y+.014),(R0+.012,y+.017),(R0+.001,y+.03)],a0,sw,n,maxlen=4.2,weight=.8)
        for a in(.62*PI,.98*PI,1.34*PI,1.95*PI,2.25*PI):
            node='shell' if a<1.71*PI else 'front';M=basis(a);k.box(node,B,'paint',at(a,1.337,y),(.17,.054,.012),.003,M)
            k.hexbolt(node,B,'galv',.0085,.013,[(node,place(at(a+s*.02,1.343,y),at(a,1,0))) for s in(-2.4,-.9,.9,2.4)])
    # curb angle under the roof
    for node,a0,sw in(('shell',OPEN0,BACK),('front',OPEN0+BACK,FRONT)):
        k.lathe(node,B,'paint',[(R0+.001,3.62),(R0+.013,3.62),(R0+.013,3.694),(1.312,3.694),(1.312,3.712),(1.2,3.712)],a0,sw,round(sw/(2*PI)*120),maxlen=4.2,weight=.8)
    # ---- roof: plates, lapped seams, rafters
    roof=lambda r:4.03+(r-.3)*(3.728-4.03)/(1.315-.3)
    k.lathe('shell',A,'roof',[(1.315,3.712),(1.315,3.732),(.3,4.034)],seg=96,weight=.8,maxlen=2.4)
    k.lathe('shell',A,'lining',[(.3,4.012),(1.295,3.712)],seg=96,weight=.42,maxlen=2)
    slope=math.atan2(3.732-4.034,1.315-.3);L=math.hypot(1.0,.302)
    S=np.array([[1,0,0],[0,math.cos(slope),math.sin(slope)],[0,-math.sin(slope),math.cos(slope)]])
    seam=[('shell',rot(a)) for a in np.arange(12)/12*2*PI+.13]
    k.box('shell',B,'roof',(0,roof(.81)+.007,.81),(.045,.012,L-.02),.004,S,copies=seam,weight=.8)
    k.box('shell',B,'lining',(0,roof(.78)-.05,.78),(.028,.055,.93),0,S,copies=[('shell',rot(a)) for a in np.arange(12)/12*2*PI],weight=.5)
    # gas dome with bolted cover
    k.lathe('shell',B,'roof',[(.335,4.02),(.302,4.05),(.302,4.262)],seg=48)
    k.lathe('shell',B,'steel',[(.302,4.262),(.372,4.262),(.372,4.284),(.366,4.288),(.366,4.292),(.372,4.296),(.372,4.318),(.366,4.324),(.2,4.33),(0,4.334)],seg=48)
    k.hexbolt('shell',B,'galv',.014,.02,ringbolts('shell',(0,4.322,0),(0,1,0),.342,16))
    for s in(-1,1): k.tube('shell',B,'steel',[(s*.06,4.33,.1),(s*.06,4.375,.1),(s*.06,4.375,-.02),(s*.06,4.33,-.02)],.008,8,bend=.02,arc=3)
    # pressure and vacuum relief valve
    c=at(1.36*PI,.72,0);yb=roof(.72)
    k.lathe('shell',B,'steel',[(.05,yb-.03),(.05,yb+.1),(.085,yb+.1),(.085,yb+.122),(.085,yb+.144),(.06,yb+.146),(.095,yb+.19),(.135,yb+.2),(.135,yb+.25),(.12,yb+.27),(.03,yb+.3),(0,yb+.302)],seg=28,at=(c[0],0,c[2]))
    k.hexbolt('shell',B,'galv',.008,.012,ringbolts('shell',(c[0],yb+.144,c[2]),(0,1,0),.071,8))
    # roof hatch
    a=.23*PI;c=at(a,.8,roof(.8));H=basis(a)@S
    k.box('shell',B,'roof',c+H@np.array([0,.035,0]),(.34,.07,.34),.01,H,weight=.9);k.box('shell',B,'yellow',c+H@np.array([0,.082,0]),(.38,.022,.38),.008,H)
    k.tube('shell',B,'galv',[tuple(c+H@np.array(q)) for q in((-.07,.09,.13),(-.07,.125,.13),(.07,.125,.13),(.07,.09,.13))],.008,8,bend=.02,arc=3)
    # ---- guard rail: gaps for the ladder and the gas pipe
    LA=math.atan2(-1.3,.24)+2*PI
    for a0,a1 in((PI+.17,LA-.17),(LA+.17-2*PI,PI-.17)):
        n=max(4,round((a1-a0)*20));arc=lambda y,r=1.215:[tuple(at(a,r,y)) for a in np.linspace(a0,a1,n)]
        for y,r in((4.165,.0135),(3.965,.0105)): k.tube('shell',B,'yellow',arc(y),r,8,maxlen=4,weight=.9)
        k.lathe('shell',B,'yellow',[(1.222,3.765),(1.222,3.815),(1.216,3.815),(1.216,3.765)],a0,a1-a0,n,maxlen=4,weight=.7)
        m=max(2,round((a1-a0)*1.215/.37));post=[('shell',rot(a)) for a in np.linspace(a0,a1,m+1)]
        k.tube('shell',B,'yellow',[(0,3.74,1.215),(0,4.165,1.215)],.0125,8,copies=post);k.box('shell',B,'yellow',(0,3.757,1.215),(.06,.01,.055),0,copies=post)
    # ---- ladder with safety cage
    X=-1.375
    for z in(.07,.41):
        k.tube('shell',B,'galv',[(X,.385,z),(X,4.3,z)],.016,8,maxlen=4,flat=(.0085,.02))
    k.tube('shell',B,'galv',[(X,0,.07),(X,0,.41)],.0105,8,copies=[('shell',place((0,y,0),(0,1,0))@np.diag([1,1,1,1.])) for y in ()] or [('shell',np.array([[1,0,0,0],[0,1,0,.52+i*.165],[0,0,1,0],[0,0,0,1.]])) for i in range(21)])
    for y in(.62,1.32,2.02,2.86,3.5):
        for z in(.07,.41):
            xs=-math.sqrt(R0**2-z*z)+.004;k.box('shell',B,'galv',((X+xs)/2,y,z),(xs-X,.03,.01),0);k.box('shell',B,'galv',(xs-.004,y,z),(.01,.07,.06),0)
    cx=X-.02;hoop=lambda y:[(cx+.02,y,.05)]+[(cx-.2*math.sin(t),y,.24-.2*math.cos(t)) for t in np.linspace(.0,PI,13)]+[(cx+.02,y,.43)]
    lift=lambda y:np.array([[1,0,0,0],[0,1,0,y],[0,0,1,0],[0,0,0,1.]])
    k.tube('shell',B,'yellow',hoop(0),.01,6,flat=(.0045,.018),copies=[('shell',lift(y)) for y in np.linspace(1.42,4.24,8)])
    for t in(.16*PI,.5*PI,.84*PI,.33*PI,.67*PI): k.box('shell',B,'yellow',(cx-.196*math.sin(t),2.83,.24-.196*math.cos(t)),(.006,2.86,.02),0,basis(0) if False else np.array([[math.sin(t),0,-math.cos(t)],[0,1,0],[math.cos(t),0,math.sin(t)]]),weight=.7)
    # ---- manway low on the back left
    a=1.27*PI;M=at(a,1,0);c=at(a,0,.93)
    T=place(at(a,R0-.01,.93),M)
    k.lathe('shell',B,'paint',[(.33,.0),(.33,.022),(.235,.022)],seg=40,M=T);k.lathe('shell',B,'paint',[(.215,.02),(.215,.12),(.285,.12),(.285,.145),(.279,.148),(.279,.153),(.285,.156),(.285,.182),(.276,.19),(0,.195)],seg=44,M=T)
    k.hexbolt('shell',B,'galv',.013,.02,ringbolts('shell',at(a,R0+.178,.93),M,.252,16))
    k.tube('shell',B,'steel',[tuple(T[:3,:3]@np.array(q)+T[:3,3]) for q in((-.07,.19,0),(-.07,.235,0),(.07,.235,0),(.07,.19,0))],.01,8,bend=.02,arc=3)
    # ---- sampling taps up the front left, one per height
    a=1.655*PI;M=at(a,1,0);U=basis(a)
    for y in(.78,1.2,1.85,2.3):
        p=at(a,R0,y);k.tube('shell',B,'steel',[tuple(p),tuple(p+M*.17),tuple(p+M*.17-np.array([0,.09,0]))],.016,10,bend=.03,arc=4)
        k.lathe('shell',B,'steel',[(.045,0),(.045,.012),(.018,.014)],seg=16,M=place(p,M));k.lathe('shell',B,'steel',[(.017,0),(.027,.004),(.027,.05),(.017,.054)],seg=12,M=place(p+M*.07,M))
        k.box('shell',B,'red',p+M*.095+np.array([0,.036,0])+U[:,0]*.03,(.085,.007,.018),.002,U)
    # ---- inside: gas hoods, risers, header, beams
    for x in(-.55,0,.55):
        k.lathe('shell',B,'stainless',[(.062,3.09),(.062,3.35)],seg=20,at=(x,0,.05))
        k.lathe('shell',B,'stainless',[(.333,2.585),(.333,2.602),(.325,2.612),(.1,3.055),(.064,3.1)],seg=44,at=(x,0,.05),scale=(1,1,1.9),smooth=False,weight=.95)
        k.lathe('shell',B,'stainless',[(.05,3.09),(.093,3.05),(.318,2.614),(.327,2.602),(.327,2.585)],seg=44,at=(x,0,.05),scale=(1,1,1.9),weight=.5)
        k.lathe('shell',B,'stainless',[(.327,2.585),(.345,2.581),(.351,2.589),(.345,2.599),(.333,2.602)],seg=44,at=(x,0,.05),scale=(1,1,1.9),smooth=True,weight=.7)
        k.lathe('shell',B,'steel',[(.062,3.2),(.1,3.2),(.1,3.216),(.1,3.236),(.062,3.236)],seg=20,at=(x,0,.05));k.hexbolt('shell',B,'galv',.0075,.011,ringbolts('shell',(x,3.236,.05),(0,1,0),.083,8))
    k.tube('shell',B,'stainless',[(-.55,3.33,.05),(-.55,3.52,.05),(.55,3.52,.05),(.55,3.33,.05)],.055,18,bend=.1);k.tube('shell',B,'stainless',[(0,3.33,.05),(0,3.72,.05),(0,3.88,0),(0,4.05,0)],.062,18,bend=.1)
    for z in(-.24,.32):
        e=math.sqrt(R1**2-z*z) ;xr=e if z<.15 else min(e,1.17);k.box('shell',B,'galv',((xr-e)/2,3.135,z),(xr+e,.07,.032),.004,weight=.8)
    # deflector ring, overflow channel and V-notch weir
    a0,sw=OPEN0,BACK
    k.lathe('shell',B,'stainless',[(R1,2.30),(1.0,2.475),(.992,2.468),(1.205,2.298)],a0,sw,80,maxlen=4.2,weight=.7)
    k.lathe('shell',B,'stainless',[(1.066,3.345),(1.066,3.25),(R1,3.25)],a0,sw,80,maxlen=4.2,weight=.7);k.lathe('shell',B,'stainless',[(R1,3.258),(1.074,3.258),(1.074,3.345)],a0,sw,80,maxlen=4.2,weight=.5)
    n=52;AA=np.linspace(a0,a0+sw,2*n+1);top=np.where(np.arange(2*n+1)%2,3.362,3.41)
    for r,sg in((1.062,-1),(1.068,1)):
        P=[[at(q,r,3.325) for q in AA],[at(q,r,y) for q,y in zip(AA,top)]];N=[[at(q,sg,0) for q in AA]]*2;U=(AA-a0)*r
        h=n;
        for i in(0,h): k.grid('shell',B,'stainless',np.array(P)[:,i:i+h+1],np.array(N)[:,i:i+h+1],U[i:i+h+1]-U[i],[0,.085],.8)
    # feed distributor just above the bed
    k.tube('shell',B,'teal',[(-.55,1.01,.48),(.55,1.01,.48)],.044,14,caps=True);k.tube('shell',B,'teal',[(0,.6,.48),(0,1.01,.48)],.053,14)
    for x in(-.55,0,.55):
        k.tube('shell',B,'teal',[(x,1.01,-.72),(x,1.01,.78)],.034,12,caps=True)
        k.tube('shell',B,'steel',[(x,1.01,0),(x,1.075,0)],.0165,8,caps=True,copies=[('shell',np.array([[1,0,0,0],[0,1,0,0],[0,0,1,z],[0,0,0,1.]])) for z in(-.62,-.31,0,.31,.62)])
    # sludge bed: cut face and floor of the bed (loose grains are added on the page)
    k.lathe('shell',A,'sludge',[(1.19,.43),(1.19,.872),(1.17,.9),(0,.905)],seg=72,weight=.7,maxlen=2.4)
    # level gauge on the left jamb
    a=1.735*PI;p=at(a,1.33,0)
    k.tube('shell',B,'steel',[(p[0],.98,p[2]),(p[0],3.42,p[2])],.013,8);
    for y in(1.02,3.38): k.tube('shell',B,'steel',[tuple(at(1.705*PI,1.24,y)),(p[0],y,p[2])],.017,8);k.lathe('shell',B,'steel',[(0,y-.035),(.026,y-.035),(.026,y+.035),(0,y+.035)],seg=12,at=(p[0],0,p[2]))
    U=basis(a);k.box('shell',B,'scale',np.array([p[0],2.2,p[2]])-U[:,2]*.02+U[:,0]*.045,(.05,2.2,.006),0,U)
    # rails that hold the viewing glass
    for y in(.94,3.33): k.lathe('glassrail',B,'stainless',[(1.262,y-.022),(1.262,y+.022),(1.222,y+.022),(1.222,y-.022),(1.262,y-.022)],OPEN0+BACK+.015,FRONT-.03,56,maxlen=4,weight=.8)
    # ---- pipework
    def flange(node,mat,c,axis,r,bolts=8,gap=True):
        ax=np.array(axis,float);M=place(np.array(c,float)-ax*.024,ax);t=.021
        k.lathe(node,B,mat,[(r,-.022),(r*1.12,-.006),(r*1.12,0),(r*1.72,0),(r*1.72,t),(r*1.6,t),(r*1.6,t+.006),(r*1.72,t+.006),(r*1.72,2*t+.006),(r*1.12,2*t+.006),(r*1.12,2*t+.012),(r,2*t+.028)],seg=28,M=M)
        b=np.array(c,float)-ax*.024
        k.hexbolt(node,B,'galv',max(.008,r*.11),max(.012,r*.15),ringbolts(node,b+ax*(2*t+.006),ax,r*1.42,bolts)+ringbolts(node,b,-ax,r*1.42,bolts))
    # feed line with gate valve
    k.tube('feed',B,'teal',[(-2.05,.57,.91),(0,.57,.91),(0,.57,.48)],.085,24,bend=.13)
    flange('feed','teal',(-1.72,.57,.91),(1,0,0),.085);flange('feed','teal',(-1.24,.57,.91),(1,0,0),.085)
    flange('feed','teal',(-.76,.57,.91),(1,0,0),.085)
    k.lathe('feed',B,'teal',[(.085,-.17),(.13,-.12),(.15,-.05),(.15,.05),(.13,.12),(.085,.17)],seg=28,smooth=True,M=place((-1,.57,.91),(1,0,0)))
    k.lathe('feed',B,'teal',[(.105,.05),(.105,.17),(.135,.17),(.135,.19),(.135,.21),(.08,.215),(.055,.25),(.055,.3)],seg=24,M=place((-1,.57,.91),(0,0,1)));k.hexbolt('feed',B,'galv',.01,.014,ringbolts('feed',(-1,.57,1.12),(0,0,1),.116,8))
    for x in(-1.86,): k.box('feed',B,'galv',(x,.29,.91),(.05,.4,.05),.005);k.box('feed',B,'galv',(x,.1,.91),(.17,.014,.17),.003);k.box('feed',B,'galv',(x,.488,.91),(.06,.014,.2),.003)
    k.tube('feed',B,'galv',[(-1.86,.48,.815)]+[(-1.86,.57+.093*math.sin(t),.91-.093*math.cos(t)) for t in np.linspace(0,PI,9)]+[(-1.86,.48,1.005)],.007,6)
    # overflow to aeration
    k.tube('shell',B,'teal',[(1.2,3.35,0),(1.6,3.35,0),(1.6,1.18,0),(2.18,1.18,0)],.105,28,bend=.17,arc=9,maxlen=4.2)
    k.lathe('shell',B,'paint',[(.2,0),(.2,.014),(.107,.02)],seg=28,M=place((R0-.006,3.35,0),(1,0,0)))
    for c,ax in(((1.395,3.35,0),(1,0,0)),((1.6,3.03,0),(0,-1,0)),((1.6,2.05,0),(0,-1,0)),((1.6,1.5,0),(0,-1,0)),((1.92,1.18,0),(1,0,0))): flange('shell','teal',c,ax,.105)
    for y in(2.72,1.72):
        k.box('shell',B,'galv',(1.37,y,0),(.26,.045,.035),.004);k.lathe('shell',B,'galv',[(.107,y-.025),(.12,y-.025),(.12,y+.025),(.107,y+.025)],seg=28,at=(1.6,0,0))
    # gas line: side of the dome, round the back, down to the engine
    k.tube('gas',B,'yellow',[(0,4.16,-.28),(0,4.16,-1.55),(.94,4.16,-1.55),(.94,.96,-1.55),(.94,.96,-2.18)],.077,24,bend=.15,arc=8,maxlen=4.2)
    for c,ax in(((0,4.16,-.4),(0,0,-1)),((0,4.16,-1.24),(0,0,-1)),((.94,3.72,-1.55),(0,-1,0)),((.94,2.86,-1.55),(0,-1,0)),((.94,2.34,-1.55),(0,-1,0)),((.94,1.3,-1.55),(0,-1,0)),((.94,.96,-1.86),(0,0,-1))): flange('gas','yellow',c,ax,.077)
    k.lathe('gas',B,'steel',[(.078,2.42),(.15,2.5),(.15,2.7),(.078,2.78)],seg=32,at=(.94,0,-1.55))   # flame arrester
    k.tube('gas',B,'yellow',[(.94,.98,-1.55),(.94,.62,-1.55)],.05,14,caps=True);k.lathe('gas',B,'steel',[(.03,.52),(.03,.62)],seg=12,at=(.94,0,-1.55));k.box('gas',B,'red',(.99,.55,-1.55),(.09,.008,.02),.002)
    q=np.array([.94,0,-1.55]);d=q/np.linalg.norm(q);a=math.atan2(d[0],d[2])
    for y in(3.3,1.85): k.box('gas',B,'galv',d*1.5+np.array([0,y,0]),(.035,.045,.48),.004,basis(a));k.lathe('gas',B,'galv',[(.079,y-.022),(.09,y-.022),(.09,y+.022),(.079,y+.022)],seg=24,at=(.94,0,-1.55))
    k.box('gas',B,'galv',(0,3.98,-1.05),(.05,.2,.04),.004)
    # curved viewing glass (no textures of its own)
    k.lathe('glass','-','glass',[(1.25,.95),(1.25,3.32)],OPEN0+BACK+.02,FRONT-.04,64)
    return k
if __name__=='__main__':
    k=build();n={}
    for p in k.p:
        for nd,_ in p['copies']: n[nd]=n.get(nd,0)+len(p['T'])
    print(n,sum(n.values()),'tris',len(k.p),'pieces')

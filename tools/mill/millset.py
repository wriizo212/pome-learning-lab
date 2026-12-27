# The palm oil mill, opened up: eight stations in a row, each machine cut where the work happens. Static parts are grouped by station (hall, s1..s8); moving parts are measured from their own pivot.
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from parts import *
import pondset as pond
import finishes as F_
from finishes import painted,metalm,plain
V=np.array
def rot(axis,a): return {'x':rx,'y':ry,'z':rz}[axis](a)
class M_(P):
    def rod(s,n,at_,mat,a,b,r,seg=16,caps=True,w=1.): s.tube(n,at_,mat,[a,b],r,seg,caps=caps,weight=w)
    def disc(s,n,at_,mat,c,axis,r,L,seg=28,edge=.012,w=1.):   # a closed turned block, from c along the axis
        s.lathe(n,at_,mat,[(0,0),(r-edge,0),(r,edge),(r,L-edge),(r-edge,L),(0,L)],seg=seg,M=place(c,axis),weight=w)
    # A tank or drum with a window cut into it: outside, inside and the painted cut edge.
    def vessel(s,n,mat,inner,c,axis,ro,ri,L,win,mid,half,at_=D,seg=72,w=1.,iw=.7,cut='cut'):
        B=place(c,axis);a,b=win;A=lambda q0,q1,sw,a0,rr,m,out,ww: s.lathe(n,at_,m,[(rr,q0),(rr,q1)] if out>0 else [(rr,q0),(rr,q1)],a0=a0,sweep=sw,seg=max(6,int(seg*sw/(2*PI))),M=B,out=out,weight=ww,maxlen=5.)
        for q0,q1,open_ in((0,a,0),(a,b,1),(b,L,0)):
            if q1-q0<1e-4: continue
            a0,sw=(mid+half,2*PI-2*half) if open_ else (mid+PI,2*PI);A(q0,q1,sw,a0,ro,mat,1,w);A(q0,q1,sw,a0,ri,inner,-1,iw)
        R=B[:3,:3];f=lambda r,t,y:R@V([r*math.sin(t),y,r*math.cos(t)])+B[:3,3]
        for sg in(-1,1):
            t=mid+sg*half;nn=R@V([-sg*math.cos(t),0,sg*math.sin(t)]);s.grid(n,at_,cut,[[f(ri,t,a),f(ro,t,a)],[f(ri,t,b),f(ro,t,b)]],[[nn]*2]*2,[0,ro-ri],[0,b-a],1.4)
        for y,sg in((a,1),(b,-1)):
            if y in(0,L): continue
            T_=np.linspace(mid-half,mid+half,18);s.grid(n,at_,cut,[[f(r,t,y) for t in T_] for r in(ri,ro)],[[R@V([0,sg,0])]*18]*2,(T_-T_[0])*ro,[0,ro-ri],1.4)
    def ibeam(s,n,mat,a,b,h=.16,wd=.10,t=.014,at_=C,w=.7,side=None,copies=None):   # rolled section from a to b; side: the way the flanges look
        a,b=V(a,float),V(b,float);y=(b-a);L=np.linalg.norm(y);y/=L;z=V(side,float) if side is not None else (V([0,0,1.]) if abs(y[2])<.9 else V([0,1.,0]));x=np.cross(y,z);x/=np.linalg.norm(x);z=np.cross(x,y);R=np.stack([x,y,z],1);c=(a+b)/2
        s.box(n,at_,mat,c,(t*.8,L,h-2*t),0,R,w,copies)
        for sg in(-1,1): s.box(n,at_,mat,c+z*sg*(h/2-t/2),(wd,L,t),.003,R,w,copies)
    def grate(s,n,x0,x1,z0,z1,y,mat='galv',step=.055,copies=None):   # open floor grating with its frame
        k=max(2,round((x1-x0)/step));s.box(n,D,mat,(x0,y-.012,(z0+z1)/2),(.006,.024,z1-z0),0,weight=.45,copies=[(n,mv((x1-x0)*i/k,0,0)) for i in range(k+1)])
        for z in np.linspace(z0,z1,max(2,round((z1-z0)/.2)+1)): s.box(n,D,mat,((x0+x1)/2,y-.006,z),(x1-x0,.010,.010),0,weight=.45)
        for z in(z0,z1): s.box(n,D,'yellow',((x0+x1)/2,y-.035,z),(x1-x0,.07,.012),.002,weight=.6)
    def legs(s,n,mat,pts,y0,y1,b=.07,at_=D):
        cp=many(n,[(x-pts[0][0],0,z-pts[0][1]) for x,z in pts]);x,z=pts[0];s.box(n,at_,mat,(x,(y0+y1)/2,z),(b,y1-y0,b),.006,copies=cp);s.box(n,at_,mat,(x,y0+.008,z),(b*2.1,.016,b*2.1),.003,copies=cp)
    def gauge(s,n,c,axis,r=.055): s.lathe(n,D,'dark',[(r*.2,-.03),(r*.2,0),(r,0),(r*1.05,.02),(r*.96,.026)],seg=22,M=place(c,axis));s.lathe(n,D,'dial',[(r*.96,.022),(0,.022)],seg=22,M=place(c,axis))
    def plate(s,n,mat,c,size,at_=D,b=.004,R=None,w=1.): s.box(n,at_,mat,c,size,b,R,w)
    def chute(s,n,mat,a,b,wa,wb,h,axis='z',t=.014,at_=D,back=True):   # open sloping channel from a to b; its width lies along axis
        a,b=V(a,float),V(b,float);d=b-a;L=np.linalg.norm(d);d/=L;wv=V([0,0,1.]) if axis=='z' else V([1.,0,0]);nn=np.cross(wv,d);nn*=np.sign(nn[1]) or 1
        s.quad(n,at_,mat,a-wv*wa/2,wv*wa,b-a,nn);s.quad(n,at_,mat,a-wv*wa/2-nn*t,wv*wa,b-a,-nn,.6)
        for sg in(-1,1):
            p,q=a+wv*sg*wa/2,b+wv*sg*wb/2;s.quad(n,at_,mat,p,q-p,nn*h,-wv*sg);s.quad(n,at_,mat,p+wv*sg*t,q-p,nn*h,wv*sg,.8);s.tube(n,at_,mat,[p+nn*h+wv*sg*t/2,q+nn*h+wv*sg*t/2],t*1.2,6,weight=.7)
BAY=4.4;X0,X1=-17.6,17.6;ZB=-4.4;HY=5.4
def hall(k):
    n='hall';xs=[X0+BAY*i for i in range(9)];cp=lambda m:[(n,mv(BAY*i,0,0)) for i in range(m)]
    # back wall, one bay repeated: block plinth, ribbed sheet, open louvre band for the hot air
    k.box(n,C,'block',(X0+BAY/2,.5,ZB),(BAY,1.0,.16),0,weight=.9,skip=((1,-1),(2,-1)),copies=cp(8));k.box(n,C,'slab',(X0+BAY/2,1.02,ZB),(BAY,.05,.2),.008,weight=.6,copies=cp(8))
    k.sheet(n,'cladp',(X0,1.04,ZB),(1,0,0),(0,1,0),(0,0,1),BAY,2.75,.16,.03,w=.62,copies=cp(8))
    for y in(1.9,3.0): k.box(n,C,'trim',(X0+BAY/2,y,ZB+.05),(BAY,.06,.05),0,weight=.45,copies=cp(8))
    k.box(n,C,'trim',(X0+BAY/2,3.82,ZB),(BAY,.06,.12),0,weight=.45,copies=cp(8));k.box(n,C,'trim',(X0+BAY/2,4.72,ZB),(BAY,.06,.12),0,weight=.45,copies=cp(8))
    R=rx(-.75);k.box(n,C,'cladp',(X0+BAY/2,3.95,ZB+.01),(BAY,.012,.20),0,R,.5,copies=[(n,mv(BAY*i,.145*j,0)) for i in range(8) for j in range(6)])
    k.sheet(n,'cladp',(X0,4.74,ZB),(1,0,0),(0,1,0),(0,0,1),BAY,.72,.16,.03,w=.5,copies=cp(8))
    # frames: a column at the back, a lattice girder over the machines that ends in a painted cut, and a stub where the front column stood
    c9=[(n,mv(BAY*i,0,0)) for i in range(9)]
    k.ibeam(n,'frame',(X0,.0,ZB+.17),(X0,HY+.05,ZB+.17),.24,.16,.018,copies=c9);k.box(n,C,'frame',(X0,.012,ZB+.17),(.30,.024,.34),.004,weight=.6,copies=c9)
    e=.55;top=lambda z:HY+.25+(z-ZB)*.225
    k.ibeam(n,'frame',(X0,HY,ZB+.1),(X0,HY,e),.13,.11,.013,copies=c9,side=(0,1,0));k.ibeam(n,'frame',(X0,top(ZB),ZB+.05),(X0,top(e),e),.13,.11,.013,copies=c9,side=(0,1,0))
    zs=np.linspace(ZB+.35,e-.25,7)
    for i,(a,b) in enumerate(zip(zs,zs[1:])):
        p,q=((X0,HY,a),(X0,top(b),b)) if i%2==0 else ((X0,top(a),a),(X0,HY,b));k.tube(n,C,'frame',[p,q],.022,6,copies=c9,weight=.6)
    for y in(HY,top(e)): k.box(n,C,'cut',(X0,y,e+.004),(.115,.135,.01),.002,weight=1.2,copies=c9)
    k.box(n,C,'slab',(X0,.02,4.55),(.42,.05,.42),.01,weight=.8,copies=c9);k.ibeam(n,'frame',(X0,.04,4.55),(X0,.34,4.55),.2,.15,.016,copies=c9);k.box(n,C,'cut',(X0,.343,4.55),(.155,.008,.205),.002,copies=c9)
    # purlins and the part of the roof that is left standing
    for z in np.linspace(ZB+.2,-.2,6): k.box(n,C,'zinc',(X0+BAY/2,top(z)+.1,z),(BAY,.08,.035),.004,weight=.4,copies=cp(8))
    s_=math.hypot(1,.225);k.sheet(n,'roofing',(X0,top(ZB-.3)+.15,ZB-.3),(1,0,0),(0,.225/s_,1/s_),(0,1/s_,-.225/s_),BAY,2.7,.2,.034,w=.5,both=True,copies=cp(8))
    k.box(n,C,'cut',(X0+BAY/2,top(ZB-.3+2.7/s_)+.165,ZB-.3+2.7/s_),(BAY,.045,.012),.002,weight=.8,copies=cp(8))
    # runway beam of the hoist, hung under the girders between stations 2 and 3
    k.ibeam(n,'yellow',(-20.7,HY-.17,0),(-9.6,HY-.17,0),.20,.12,.016,w=.55,side=(0,1,0))
    for s in(-1,1): k.ibeam(n,'yellow',(-19.0,0,s*1.45),(-19.0,HY-.02,s*1.45),.20,.14,.016,w=.6);k.box(n,C,'yellow',(-19.0,.015,s*1.45),(.34,.03,.36),.004);k.tube(n,C,'yellow',[(-19.0,4.3,s*1.45),(-19.0,HY-.05,s*.7)],.035,8)
    k.ibeam(n,'yellow',(-19.0,HY+.03,-1.55),(-19.0,HY+.03,1.55),.18,.14,.016,w=.6,side=(0,1,0))
    for x in(-20.65,-9.65): k.box(n,C,'red',(x,HY-.17,0),(.05,.26,.16),.006)
    # pipe bridge with the insulated steam main, over the back aisle
    for z,r,m in((-3.55,.15,'insul'),(-3.17,.085,'insul'),(-2.95,.05,'galv')): k.tube(n,D,m,[(-14.4,4.75,z),(12.6,4.75,z)],r,20,maxlen=5.,weight=.55)
    for x in np.arange(-13.6,12.6,1.31): k.lathe(n,D,'galv',[(.151,-.02),(.158,-.02),(.158,.02),(.151,.02)],seg=20,M=place((x,4.75,-3.55),(1,0,0)),weight=.6)
    k.box(n,C,'frame',(X0,4.55,-3.4),(.08,.06,1.4),.004,weight=.6,copies=c9[1:8])
    # cable tray, lamps, extinguishers and the sign frames on the columns
    k.box(n,D,'galv',(X0+BAY/2,3.45,ZB+.33),(BAY,.02,.26),.002,weight=.35,copies=cp(8));k.box(n,D,'galv',(X0+BAY/2,3.49,ZB+.46),(BAY,.08,.01),0,weight=.35,copies=cp(8))
    for j in range(5): k.tube(n,D,'rubber',[(X0,3.475,ZB+.24+j*.045),(X0+BAY,3.475,ZB+.24+j*.045)],.014,6,weight=.4,copies=cp(8))
    b8=[(n,mv(BAY*i,0,0)) for i in range(8)]
    k.lathe(n,D,'galv',[(.06,.16),(.075,.10),(.21,.0),(.225,-.02),(.205,-.02)],seg=26,at=(X0+BAY/2,4.98,-1.0),copies=b8);k.lathe(n,D,'dark',[(.045,.30),(.06,.28),(.06,.16),(0,.16)],seg=16,at=(X0+BAY/2,4.98,-1.0),copies=b8);k.tube(n,D,'galv',[(X0+BAY/2,5.26,-1.0),(X0+BAY/2,HY+.75,-1.0)],.009,6,copies=b8)
    e3=[(n,mv(BAY*i,0,0)) for i in(0,2,4,6)];ex=X0+.0;ez=ZB+.36
    k.lathe(n,D,'red',[(0,0),(.055,0),(.058,.01),(.058,.26),(.04,.31),(.018,.325),(.018,.35),(0,.35)],seg=18,at=(ex,.72,ez),copies=e3);k.box(n,D,'dark',(ex,1.09,ez),(.03,.03,.09),.005,copies=e3);k.tube(n,D,'rubber',[(ex+.01,1.07,ez+.03),(ex+.08,1.0,ez+.05),(ex+.07,.80,ez+.05)],.009,6,bend=.05,copies=e3);k.box(n,D,'red',(ex,1.38,ez-.04),(.20,.20,.01),.002,copies=e3)
def reception(k):
    n='s1';k.box(n,C,'wall',(-24.8,.73,0),(4.4,1.46,3.2),.02,weight=.8,skip=((1,-1),(1,1)));k.box(n,C,'slab',(-24.8,1.48,0),(4.4,.05,3.24),.01,weight=.7)
    # road up to the tipping place
    k.quad(n,C,'slab',(-32.2,0.01,1.6),(5.2,1.49,0),(0,0,-3.2),(-.27,.96,0),.45,nu=6)
    for s in(-1,1): z=s*1.6;k.add(n,C,'wall',[(-32.2,0,z),(-27,0,z),(-27,1.5,z)],[(0,0,s)]*3,[(0,0),(5.2,0),(5.2,1.5)],[(0,1,2)],(5.2,1.5),.6);k.tube(n,C,'yellow',[(-32.2,.12,z),(-27,1.62,z),(-23.0,1.62,z)],.05,8,bend=.2,weight=.6)
    for s in(-1,1): k.rail(n,[(-27,1.5,s*1.52),(-22.75,1.5,s*1.52)],toe=False,step=1.06)
    k.box(n,C,'timber',(-22.72,1.60,0),(.16,.2,2.5),.02,weight=.9)
    # loading hopper: sloping plate between walls, bars over it, and the frame of its door
    a,b=(-22.6,1.44,0),(-20.62,1.10,0);k.chute(n,'chutem',a,b,2.5,1.36,.52)
    for i in range(9): z=-1.1+i*.275;k.tube(n,D,'steel',[(-22.56,1.475,z),(-20.7,1.145,z*.56)],.014,6,weight=.7)
    for s in(-1,1): k.box(n,D,'orange',(-20.62,1.32,s*.74),(.10,1.35,.10),.008);k.ibeam(n,'frame',(-21.9,0,s*1.1),(-21.9,1.42,s*1.1),.14,.1,.012);k.ibeam(n,'frame',(-20.72,0,s*.74),(-20.72,.7,s*.74),.12,.1,.012)
    k.box(n,D,'orange',(-20.62,2.02,0),(.14,.12,1.62),.01)
    for s in(-1,1): k.rod(n,D,'yellow',(-20.62,2.08,s*.45),(-20.62,2.52,s*.45),.05);k.rod(n,D,'chrome',(-20.62,1.75,s*.45),(-20.62,2.05,s*.45),.024)
    k.box(n,D,'grey',(-20.4,1.2,1.35),(.34,.5,.2),.012);k.box(n,D,'galv',(-20.4,.48,1.35),(.06,.96,.06),.004);[k.lathe(n,D,m,[(0,.02),(.022,.018),(.026,0)],seg=12,M=place((-20.49+i*.09,1.3,1.45),(0,0,1))) for i,m in enumerate(('red','green','yellow'))]
    # rails that carry the cages into the steriliser, on their sleepers
    for z in(-.3,.3): k.box(n,D,'steel',(-17.4,.118,z),(7.2,.03,.035),.004,weight=.6);k.box(n,D,'cast',(-17.4,.055,z),(7.2,.10,.014),0,weight=.4);k.box(n,D,'cast',(-17.4,.008,z),(7.2,.014,.09),0,weight=.4)
    k.box(n,C,'timber',(-20.9,.012,0),(.16,.05,1.0),.008,copies=many(n,[(i*.42,0,0) for i in range(9)]),weight=.7)
    for s in(-1,1): k.box(n,D,'red',(-20.98,.27,s*.3),(.08,.26,.12),.01);k.lathe(n,D,'rubber',[(0,.07),(.05,.06),(.055,0)],seg=14,M=place((-20.94,.33,s*.3),(1,0,0)))
def cage(k,n='cage'):   # stands on the rails: wheels at y .14
    L,W,y0,y1=1.24,.84,.29,1.00
    k.box(n,D,'cagem',(0,.25,0),(L,.07,.56),.008)
    for s in(-1,1):
        for x in(-.4,.4): k.lathe(n,D,'cast',[(0,-.03),(.085,-.03),(.085,.012),(.11,.012),(.11,.03),(0,.03)],seg=22,M=place((x,.225,s*.3),(0,0,-s)));k.box(n,D,'cagem',(x,.25,s*.24),(.12,.07,.03),.004)
    # perforated plates as bars, so the fruit inside can be seen
    for s in(-1,1):
        for i in range(6): k.box(n,D,'cagem',(0,y0+.05+i*.118,s*W/2),(L,.062,.012),.002)
        for i in range(5): k.box(n,D,'cagem',(0,y0+.05+i*.148,s*L/2),(.012,.075,W),.002)
        for x in(-L/2,-.21,.21,L/2): k.box(n,D,'cagem',(x,(y0+y1)/2,s*(W/2+.012)),(.05,y1-y0,.025),.004)
        k.box(n,D,'cagem',(0,y1,s*W/2),(L+.05,.05,.05),.008);k.box(n,D,'cagem',(s*L/2,y1,0),(.05,.05,W),.008)
        k.lathe(n,D,'steel',[(0,-.05),(.045,-.05),(.045,.05),(.065,.05),(.065,.065),(0,.065)],seg=16,M=place((0,.80,s*(W/2+.06)),(0,0,s)))
    k.box(n,D,'cagem',(0,y0,0),(L,.012,W),.002)
CY=.80
def steriliser(k):
    n='s2';x0,L=-16.9,5.4;mid=PI+math.radians(58);k.vessel(n,'insul','innerv',(x0,CY,0),(1,0,0),.86,.765,L,(1.05,4.2),mid,math.radians(42),w=.8)
    # bands of the insulation, the far end and the neck of the door
    for i in range(6): x=x0+.1+i*1.03;k.lathe(n,D,'galv',[(.861,-.018),(.869,-.018),(.869,.018),(.861,.018)],a0=mid+math.radians(43),sweep=2*PI-math.radians(86),seg=54,M=place((x,CY,0),(1,0,0)),weight=.7)
    k.lathe(n,D,'steel',[(.77,.10),(.77,.13),(.97,.13),(.99,.11),(.99,.03),(.97,.01),(.86,.01)],seg=60,M=place((x0+L,CY,0),(1,0,0)),out=-1);k.lathe(n,D,'innerv',[(.765,0),(.765,.13)],seg=48,M=place((x0+L,CY,0),(1,0,0)),out=-1,weight=.6);k.hexbolt(n,D,'galv',.022,.03,ringbolts(n,V((x0+L+.01,CY,0)),(-1,0,0),.925,28))
    k.lathe(n,D,'steel',[(.77,-.10),(.77,-.13),(.97,-.13),(.99,-.11),(.99,-.03),(.97,-.01),(.86,-.01)],seg=60,M=place((x0,CY,0),(1,0,0)));k.lathe(n,D,'innerv',[(.765,-.13),(.765,0)],seg=48,M=place((x0,CY,0),(1,0,0)),out=-1,weight=.6)
    k.hexbolt(n,D,'galv',.022,.03,ringbolts(n,V((x0-.01,CY,0)),(1,0,0),.925,28))
    for x in(-15.4,-13.0): [k.box(n,C,'wall',(x,.085,s*.64),(.34,.17,.30),.012,weight=.9) for s in(-1,1)];[k.box(n,D,'frame',(x,.24,s*.62),(.22,.36,.05),.006) for s in(-1,1)]
    for z in(-.3,.3): k.box(n,D,'steel',(-14.15,.112,z),(5.4,.05,.035),.004,weight=.6)
    for z in(-.3,.3): k.box(n,D,'steel',(-10.9,.118,z),(1.3,.03,.035),.004,weight=.6);k.box(n,D,'cast',(-10.9,.055,z),(1.3,.10,.014),0,weight=.4)
    # steam in, safety valve, exhaust with its silencer, gauge and the drain for the condensate
    x=-14.5;k.elbowline(n,'insul',[(x,1.62,-.1),(x,2.95,-.1),(x,2.95,-3.2),(x,4.62,-3.55)],.10,fl=(((x,1.72,-.1),(0,-1,0)),));k.valve(n,(x,2.25,-.1),(0,1,0),.10,'red','red',(0,0,1),.12,.13)
    x=-13.4;k.elbowline(n,'galv',[(x,1.62,-.15),(x,2.1,-.15)],.05,fl=(((x,1.72,-.15),(0,-1,0)),));k.lathe(n,D,'brass',[(.05,0),(.075,.03),(.075,.12),(.045,.16),(.045,.30),(.03,.33),(0,.33)],seg=18,at=(x,2.1,-.15));k.tube(n,D,'brass',[(x,2.2,-.15),(x+.16,2.2,-.15),(x+.16,2.34,-.15)],.025,8,bend=.05,caps=True)
    x=-12.4;k.elbowline(n,'pipegrey',[(x,1.6,-.2),(x,2.5,-.2),(x,2.5,-2.2),(x,4.3,-2.2)],.085,fl=(((x,1.72,-.2),(0,-1,0)),((x,2.5,-1.2),(0,0,1))));k.disc(n,D,'pipegrey',(x,4.0,-2.2),(0,1,0),.20,.95);k.elbowline(n,'pipegrey',[(x,4.95,-2.2),(x,7.3,-2.2)],.10);k.lathe(n,D,'pipegrey',[(.02,.12),(.19,.0),(.18,-.01)],seg=20,at=(x,7.42,-2.2))
    k.tube(n,D,'galv',[(-15.75,1.6,.12),(-15.75,1.95,.12)],.014,8);k.gauge(n,(-15.75,2.0,.14),(0,.2,1),.10)
    k.elbowline(n,'cond',[(-13.9,.02,.2),(-13.9,-.0,.5),(-13.9,.10,1.0),(-13.9,.10,1.60),(-13.9,-.11,1.60)],.05);k.valve(n,(-13.9,.10,1.12),(0,0,1),.05,'orange','yellow',(0,1,0),.07,.075)
    # walkway on top at the back, with its ladder
    k.grate(n,-16.6,-11.6,-1.62,-1.0,1.72);k.rail(n,[(-16.6,1.72,-1.62),(-11.6,1.72,-1.62)]);k.legs(n,'yellow',[(x,z) for x in(-16.5,-14.1,-11.7) for z in(-1.58,-1.04)],0,1.66,.06);k.ladder(n,-11.45,-1.3,0,2.1,.34,'x','yellow')
def door(k):   # hinge line at the origin; the disc reaches towards +z
    n='door';M=place((-.02,0,.97),(-1,0,0));k.lathe(n,D,'teal',[(.97,0),(.985,.02),(.985,.07),(.95,.09),(.80,.10)]+[(.78*math.cos(a),.10+.20*math.sin(a)) for a in np.linspace(.25,PI/2,8)],seg=56,M=M);k.lathe(n,D,'innerv',[(.97,0),(0,0)],seg=48,M=M,out=-1,weight=.7)
    for i in range(12): t=i*PI/6+.2;k.box(n,D,'steel',M[:3,:3]@V([.93*math.sin(t),.05,.93*math.cos(t)])+M[:3,3],(.13,.11,.07),.01,M[:3,:3]@ry(t))
    k.wheel(n,(-.40,0,.97),(-1,0,0),.24,'red');k.rod(n,D,'steel',(-.28,0,.97),(-.42,0,.97),.03);k.box(n,D,'cast',(-.05,.36,.10),(.09,.14,.34),.012);k.box(n,D,'cast',(-.05,-.36,.10),(.09,.14,.34),.012);k.rod(n,D,'steel',(-.03,-.52,0),(-.03,.52,0),.035)
def crane(k):   # trolley that runs under the beam: hook at the origin, 1 unit under the wheels
    n='trol';y=.0
    for s in(-1,1):
        k.box(n,D,'yellow',(0,y,s*.10),(.62,.22,.025),.006)
        for x in(-.2,.2): k.lathe(n,D,'cast',[(0,0),(.07,0),(.07,.03),(0,.03)],seg=18,M=place((x,.06,s*.085),(0,0,-s)))
    k.box(n,D,'yellow',(0,-.17,0),(.58,.16,.30),.02);k.motor(n,(.29,-.17,0),(1,0,0),.11,.30,'blue');k.disc(n,D,'cast',(-.24,-.17,-.0),(-1,0,0),.12,.12)
    n='hook'   # spreader with two chains' ends and hooks; the origin is the height of the cage's lifting pins
    k.box(n,D,'yellow',(0,.62,0),(.16,.12,1.12),.012);k.lathe(n,D,'red',[(0,0),(.10,0),(.11,.03),(.11,.13),(.08,.17),(0,.17)],seg=20,at=(0,.68,0))
    for s in(-1,1): k.box(n,D,'steel',(0,.30,s*.52),(.07,.58,.03),.008);k.tube(n,D,'steel',[(0,.05,s*.52),(.075,.0,s*.52),(.05,-.075,s*.52),(-.04,-.085,s*.52),(-.085,-.03,s*.52)],.020,8,bend=.05,caps=True)
TX,TY=-7.55,2.75
def thresher(k):
    n='s3';legs=[(-9.05,-1.0),(-9.05,1.0),(-6.05,-1.0),(-6.05,1.0)]
    for x,z in legs: k.ibeam(n,'frame',(x,0,z),(x,3.3,z),.16,.13,.014,at_=C,w=.8);k.box(n,C,'frame',(x,.012,z),(.26,.024,.28),.004)
    for z in(-1.,1.): k.ibeam(n,'frame',(-9.1,1.62,z),(-6.0,1.62,z),.15,.1,.013,side=(0,1,0),w=.7)
    for x in(-9.05,-6.05): k.ibeam(n,'frame',(x,1.62,-1.),(x,1.62,1.),.15,.1,.013,side=(0,1,0),w=.7);k.ibeam(n,'frame',(x,3.3,-1.05),(x,3.3,1.05),.15,.1,.013,side=(0,1,0),w=.7)
    for x in(-9.05,-6.05): k.tube(n,C,'frame',[(x,.15,-1),(x,1.5,1)],.022,6);
    # cradle rollers and the drive
    for x in(-8.62,-6.48):
        for s in(-1,1): t=s*.62;p=(x,TY-(.90+.09)*math.cos(t),(.90+.09)*math.sin(t));k.lathe(n,D,'cast',[(0,-.05),(.09,-.05),(.09,.05),(0,.05)],seg=18,M=place(p,(1,0,0)));k.box(n,D,'orange',(x,(1.70+p[1])/2,p[2]),(.10,p[1]-1.66,.10),.008)
    k.motor(n,(-6.35,1.93,-1.25),(-1,0,0),.14,.42,'blue');k.box(n,D,'orange',(-6.05,1.86,-1.25),(.34,.36,.28),.03);k.box(n,D,'frame',(-6.4,1.68,-1.25),(1.2,.05,.4),.006)
    # sheets behind the drum, and the hopper that catches the loose fruit
    k.lathe(n,D,'greenm',[(1.10,0),(1.10,2.7)],a0=-.15,sweep=PI*.80,seg=30,M=place((-8.9,TY,0),(1,0,0)),out=1,weight=.7);k.lathe(n,D,'greenm',[(1.085,0),(1.085,2.7)],a0=-.15,sweep=PI*.80,seg=30,M=place((-8.9,TY,0),(1,0,0)),out=-1,weight=.8)
    for s,h in((-1,.80),(1,.30)):
        a,b=V([-8.9,1.12+h*1.16,s*(.26+h*.98)]),V([-8.9,1.12,s*.26]);nn=V([0,.98,-s*1.16]);nn/=np.linalg.norm(nn);k.quad(n,D,'greenm',a,(2.7,0,0),b-a,nn,.9);k.quad(n,D,'greenm',a-nn*.012,(2.7,0,0),b-a,-nn,.8)
    # trough of the fruit conveyor, open at the top, running on to the lift
    k.lathe(n,D,'greenm',[(.27,0),(.27,4.25)],a0=-PI/2,sweep=PI,seg=22,M=place((-8.95,1.08,0),(1,0,0)),out=1,weight=.8);k.lathe(n,D,'innerv',[(.262,0),(.262,4.25)],a0=-PI/2,sweep=PI,seg=22,M=place((-8.95,1.08,0),(1,0,0)),out=-1,weight=.9)
    for s in(-1,1): k.box(n,D,'greenm',(-6.82,1.10,s*.285),(4.25,.05,.04),.005,weight=.8)
    k.disc(n,D,'greenm',(-8.99,1.08,0),(1,0,0),.29,.04);k.motor(n,(-9.0,1.08,0),(-1,0,0),.12,.34,'blue');k.legs(n,'grey',[(x,z) for x in(-8.4,-5.6) for z in(-.24,.24)],0,.98,.055)
    # feed hopper on the left, high enough for the hoist
    k.chute(n,'chutem',(-10.12,3.24,0),(-8.85,2.42,0),1.30,1.0,.40);k.legs(n,'orange',[(-9.98,s*.66) for s in(-1,1)],0,3.2,.08)
    # empty bunches leave on the right: chute, short belt towards the front, and a skip
    k.chute(n,'chutem',(-6.32,2.12,.10),(-5.72,1.86,.10),1.2,.9,.26)
    p,q=V([-5.45,1.72,.0]),V([-5.45,1.42,2.45]);d=(q-p)/np.linalg.norm(q-p)
    for s in(-1,1): k.box(n,D,'orange',(p+q)/2+[s*.40,.0,0],(.05,.16,np.linalg.norm(q-p)),.006,rx(math.atan2(.30,2.45)))
    for e in(p,q): k.lathe(n,D,'cast',[(0,-.36),(.085,-.36),(.085,.36),(0,.36)],seg=18,M=place(e,(1,0,0)))
    k.legs(n,'orange',[(-5.45+s*.40,z) for s in(-1,1) for z in(.75,2.2)],0,1.45,.055)
    k.skip(n,-5.45,3.05)
def skip_(k,n,x,z,mat='blue',L=1.5,w=.95,h=.72):
    for s in(-1,1):
        k.box(n,D,mat,(x,.12+h/2,z+s*w/2),(L,h,.022),.004);k.box(n,D,mat,(x+s*L/2,.12+h/2,z),(.022,h,w),.004);k.box(n,D,mat,(x,.12+h,z+s*w/2),(L+.05,.05,.05),.008);k.box(n,D,mat,(x+s*L/2,.12+h,z),(.05,.05,w+.05),.008)
        for q in np.linspace(-L/2+.12,L/2-.12,5): k.box(n,D,mat,(x+q,.12+h/2,z+s*(w/2+.022)),(.05,h,.03),.004)
        k.box(n,D,'dark',(x,.06,z+s*w*.3),(L*.94,.12,.08),.006)
    k.box(n,D,mat,(x,.13,z),(L,.02,w),.002,weight=.6)
M_.skip=skip_
def drum(k):   # turning cage of the thresher, axis along x through the origin
    n='drum';L,r=2.35,.86;c=[(n,np.block([[rx(i*2*PI/34),np.zeros((3,1))],[np.zeros((1,3)),1]])) for i in range(34)]
    k.box(n,D,'slat',(0,r-.015,0),(L,.045,.030),.005,copies=c)
    for x in(-1.07,-.36,.36,1.07): k.lathe(n,D,'steel' if abs(x)>1 else 'slat',[(r,-.035),(r+.045,-.035),(r+.045,.035),(r,.035),(r,-.035)],seg=60,M=place((x,0,0),(1,0,0)),weight=.8)
    c=[(n,np.block([[rx(i*2*PI/6),np.zeros((3,1))],[np.zeros((1,3)),1]])) for i in range(6)];k.box(n,D,'slat',(0,r-.10,0),(L*.96,.16,.022),.004,copies=c)
    k.lathe(n,D,'cast',[(r+.04,-.02),(r+.10,-.02),(r+.10,.02),(r+.04,.02)],seg=60,M=place((-.72,0,0),(1,0,0)),weight=.7)
DX=-2.7
def press(k):
    n='s4'
    # lift that raises the loose fruit; its front is open so the buckets can be seen
    x=-4.55;y0,y1=.35,4.55;k.box(n,D,'greenm',(x,(y0+y1)/2,-.27),(.62,y1-y0,.02),.004,weight=.8);[k.box(n,D,'greenm',(x+s*.31,(y0+y1)/2,0),(.02,y1-y0,.54),.004,weight=.8) for s in(-1,1)];k.box(n,D,'greenm',(x,.30,0),(.72,.12,.62),.01);k.box(n,D,'greenm',(x,y1+.10,0),(.74,.42,.64),.04)
    for y in np.arange(y0+.2,y1,.86): k.box(n,D,'greenm',(x,y,.27),(.66,.05,.02),.004)
    for y in(.62,4.62): k.lathe(n,D,'cast',[(0,-.20),(.13,-.20),(.13,.20),(0,.20)],seg=20,M=place((x,y,0),(0,0,1)))
    k.motor(n,(x,4.62,-.33),(0,0,-1),.12,.34,'blue');k.chute(n,'chutem',(x+.30,4.42,0),(DX-.12,4.10,0),.42,.42,.2)
    # digester on its platform
    r=.66;k.vessel(n,'insul','innerv',(DX,2.12,0),(0,1,0),r,r-.075,1.86,(.16,1.72),PI/2,math.radians(50),w=.95)
    k.lathe(n,D,'steel',[(0,0),(r+.06,0),(r+.06,.04),(0,.04)],seg=48,at=(DX,2.08,0));k.lathe(n,D,'steel',[(r-.08,0),(r+.05,0),(r+.05,.04),(.30,.04)],a0=0,seg=48,at=(DX,3.98,0));k.hexbolt(n,D,'galv',.016,.022,ringbolts(n,V((DX,4.02,0)),(0,1,0),r+.015,20))
    k.lathe(n,D,'orange',[(.20,0),(.20,.12),(.14,.16),(.14,.30),(0,.30)],seg=22,at=(DX+.0,4.12,0));k.box(n,D,'orange',(DX,4.08,0),(.16,.10,1.3),.01);k.motor(n,(DX,4.42,0),(0,1,0),.13,.36,'blue')
    k.gauge(n,(DX+.67,3.2,.22),(.95,0,.3),.075);k.elbowline(n,'insul',[(DX,3.6,-.6),(DX,3.6,-1.4),(DX,4.62,-3.1)],.05,fl=(((DX,3.6,-.74),(0,0,1)),))
    k.grate(n,DX-1.05,DX-.70,-1.05,1.05,2.06);k.grate(n,DX+.70,DX+1.35,-1.05,1.05,2.06);k.grate(n,DX-.70,DX+.70,-1.05,-.70,2.06);k.rail(n,[(DX-1.05,2.06,-1.05),(DX+1.35,2.06,-1.05),(DX+1.35,2.06,1.05)]);k.legs(n,'yellow',[(DX+x,z) for x in(-1.02,1.32) for z in(-1.02,1.02)],0,2.0,.08);k.ladder(n,DX+1.42,.55,0,2.5,.34,'x','yellow')
    for z in(-1.02,1.02): k.box(n,D,'yellow',(DX+.15,1.97,z),(2.4,.11,.05),.006)
    # twin-screw press: gearbox, barrel cut open at the top and front, choke cone, oil tray
    y=1.12;k.box(n,C,'wall',(DX+.25,.26,0),(2.9,.52,.95),.02,weight=.9);k.box(n,D,'cast',(DX+.25,.55,0),(2.8,.07,.82),.01)
    k.box(n,D,'teal',(DX-.86,y,0),(.52,.66,.72),.05);k.motor(n,(DX-1.12,y,0),(-1,0,0),.0+.19,.02+.40,'blue');k.box(n,D,'teal',(DX-.28,y+.02,0),(.62,.62,.74),.02,skip=((1,1),));k.lathe(n,D,'teal',[(.36,0),(.30,.38),(.33,.40)],seg=28,at=(DX-.02,1.72,0),weight=.8)
    def barrel(z): k.vessel(n,'teal','sieve',(DX+.03,y,z),(1,0,0),.235,.20,1.32,(.06,1.26),PI+math.radians(38),math.radians(62),seg=44,w=1.2,iw=1.2)
    barrel(.17);barrel(-.17)
    for x in(DX+.05,DX+1.37): k.box(n,D,'teal',(x,y-.03,0),(.07,.62,.92),.02)
    k.box(n,D,'teal',(DX+1.95,y,0),(.10,.62,.86),.02);[k.rod(n,D,'chrome',(DX+1.37,y+s*.25,t*.38),(DX+1.95,y+s*.25,t*.38),.028) for s in(-1,1) for t in(-1,1)];k.disc(n,D,'yellow',(DX+2.0,y,0),(1,0,0),.17,.36)
    for z in(-.17,.17): k.lathe(n,D,'steel',[(.06,.50),(.06,.10),(.195,.0),(.06,-.10)],seg=26,M=place((DX+1.52,y,z),(1,0,0)))
    k.chute(n,'innerv',(DX+.05,.80,.0),(DX+.05,.70,.62),1.25,1.25,.07,'x');k.box(n,D,'innerv',(DX+.70,.66,.68),(1.4,.02,.16),.003);k.box(n,D,'innerv',(DX+.70,.70,.755),(1.4,.10,.014),.003);k.elbowline(n,'oilp',[(DX+1.35,.66,.68),(DX+1.75,.60,.68),(DX+1.75,.30,.68),(DX+2.45,.30,.68),(DX+2.45,.30,.20)],.055)
    # press cake goes down to its belt behind
    k.chute(n,'chutem',(DX+1.66,.95,-.10),(DX+1.66,.72,-1.25),.42,.42,.12,'x')
    k.belt(n,(DX+1.2,.55,-1.42),(7.05,1.62,-1.42),.44,'orange')
def belt_(k,n,p,q,w,mat):   # frame, end drums and legs of a belt that runs along x; the belt itself moves and is drawn by the page
    p,q=V(p,float),V(q,float);d=q-p;L=np.linalg.norm(d);R=rz(math.atan2(d[1],d[0]))
    for s in(-1,1): k.box(n,D,mat,(p+q)/2+[0,-.01,s*(w/2+.03)],(L,.14,.035),.005,R,weight=.7);k.box(n,D,mat,(p+q)/2+R@V([0,.10,0])+[0,0,s*(w/2+.045)],(L,.10,.012),.002,R@rx(0),weight=.6)
    for e in(p,q): k.lathe(n,D,'cast',[(0,-w/2),(.075,-w/2),(.075,w/2),(0,w/2)],seg=16,M=place(e,(0,0,1)))
    m=max(2,round(L/1.9))
    for i in range(m+1):
        c=p+d*(i+.06)/(m+.12)
        for s in(-1,1):
            if c[1]>.25: k.box(n,D,mat,(c[0],c[1]/2,c[2]+s*(w/2+.03)),(.05,c[1],.05),.004)
    k.motor(n,q+[0,-.02,-w/2-.05],(0,0,-1),.10,.28,'blue')
M_.belt=belt_
CX=2.35
def clarify(k):
    n='s5'
    # crude oil tank with the shaking sieve over it
    x=.10;k.lathe(n,D,'insul',[(0,.14),(.46,.14),(.47,.15),(.47,1.10),(.49,1.10),(.49,1.13),(.44,1.13)],seg=44,at=(x,0,0));k.lathe(n,D,'innerv',[(.44,.2),(.44,1.13)],seg=40,at=(x,0,0),out=-1,weight=.6);k.legs(n,'grey',[(x+a,b) for a in(-.3,.3) for b in(-.3,.3)],0,.16,.07);k.legs(n,'grey',[(x+a,b) for a in(-.40,.40) for b in(-.42,.42)],0,1.50,.05);k.elbowline(n,'oilp',[(DX+2.45,.30,.20),(DX+2.45,.30,-.56),(DX+2.45,2.05,-.56),(x,2.05,-.56),(x,2.05,-.12),(x,1.92,-.12)],.045)
    # settling tank: cut open to show the three layers
    r=1.16;k.vessel(n,'insul','innerv',(CX,.98,0),(0,1,0),r,r-.07,2.62,(.0,2.50),PI/2,math.radians(56),w=.72,iw=.55)
    k.lathe(n,D,'insul',[(.13,.42),(r,.98)],seg=60,at=(CX,0,0),weight=.7);k.lathe(n,D,'innerv',[(.12,.50),(r-.07,1.0)],seg=60,at=(CX,0,0),out=-1,weight=.6);k.lathe(n,D,'galv',[(r+.001,3.46),(r+.05,3.46),(r+.05,3.62),(r-.07,3.62)],seg=60,at=(CX,0,0),weight=.8)
    k.legs(n,'frame',[(CX+a,b) for a in(-.86,.86) for b in(-.72,.72)],0,1.10,.11);k.legs(n,'yellow',[(CX+a,b) for a in(-1.62,1.62) for b in(-1.25,)],0,3.1,.08)
    k.grate(n,CX-1.62,CX+1.62,-1.72,-1.20,3.12);k.rail(n,[(CX-1.62,3.12,-1.72),(CX+1.62,3.12,-1.72)]);k.ladder(n,CX-1.72,-1.45,0,3.5,.34,'x','yellow')
    k.rod(n,D,'steel',(CX,2.6,0),(CX,4.05,0),.03);k.box(n,D,'frame',(CX,3.70,0),(2.4,.10,.12),.01);k.box(n,D,'orange',(CX,3.92,0),(.26,.24,.26),.03);k.motor(n,(CX,4.05,0),(0,1,0),.11,.30,'blue')
    k.elbowline(n,'oilp',[(x+.35,.28,-.30),(1.02,.28,-.30),(1.02,2.75,-.30),(CX-1.12,2.75,-.30)],.055,fl=(((CX-1.17,2.75,-.30),(-1,0,0)),))
    k.elbowline(n,'insul',[(CX+.3,1.5,-1.12),(CX+.3,1.5,-2.0),(CX+.3,4.70,-3.17)],.05)
    # finished oil goes over to its own tank; sludge leaves at the tip of the cone
    ox=4.72;k.lathe(n,D,'goldp',[(0,.12),(.62,.12),(.63,.13),(.63,2.5),(.64,2.52)]+[(.62*math.cos(a),2.52+.17*math.sin(a)) for a in np.linspace(0,PI/2,8)],seg=54,at=(ox,0,-.62),weight=.8);k.lathe(n,C,'slab',[(.74,0),(.74,.12),(0,.12)],seg=40,at=(ox,0,-.62));[k.lathe(n,D,'goldp',[(.63,y),(.65,y),(.65,y+.03),(.63,y+.03)],seg=54,at=(ox,0,-.62),weight=.7) for y in(.9,1.75)]
    k.elbowline(n,'goldp',[(CX+1.10,3.02,-.35),(CX+1.65,3.02,-.35),(ox-.2,3.02,-.62),(ox-.2,2.62,-.62)],.055,fl=(((CX+1.17,3.02,-.35),(1,0,0)),));k.tube(n,D,'galv',[(ox+.30,.42,-.04),(ox+.30,.42,.02),(ox+.30,2.2,.02),(ox+.30,2.2,-.04)],.016,8,bend=.04);k.rail(n,[(ox-.55,2.58,-.62),(ox+.55,2.58,-.62)],toe=False,step=.55);k.ladder(n,ox+.72,-.62,0,2.9,.3,'x','yellow')
    k.elbowline(n,'sludp',[(CX,.44,0),(CX,.24,0),(CX,.24,.72),(3.72,.24,.72),(3.72,.62,.72),(3.86,.62,.86)],.065,fl=(((CX,.36,0),(0,1,0)),));k.valve(n,(CX+.75,.24,.72),(1,0,0),.065,'orange','yellow',(0,1,0),.08,.09)
    # spinning separator that takes the last oil out of the sludge
    c=(4.0,.66,.92);k.box(n,C,'slab',(4.65,.09,.92),(1.75,.18,.72),.012);k.box(n,D,'grey',(4.65,.27,.92),(1.6,.18,.5),.012);k.lathe(n,D,'teal',[(.0,0),(.16,0),(.17,.02),(.27,.12),(.27,.86),(.24,.90),(.16,.92),(.16,1.02),(0,1.02)],seg=36,M=place(c,(1,0,0)));k.lathe(n,D,'steel',[(.272,.40),(.285,.40),(.285,.46),(.272,.46)],seg=36,M=place(c,(1,0,0)));k.motor(n,(5.10,.60,.92),(1,0,0),.15,.36,'blue');k.elbowline(n,'sludp',[(4.45,.45,.92),(4.45,.40,1.32),(4.45,.20,1.32),(4.45,.20,1.75),(4.45,-.11,1.75)],.055);k.elbowline(n,'goldp',[(4.25,.92,.92),(4.25,1.20,.92),(4.25,1.20,.30),(4.25,1.6,-.25)],.03)
def nuts(k):
    n='s6'
    # air column: fibre flies up, nuts drop
    x,z=7.35,-1.42;k.box(n,D,'clad',(x,2.75,z),(.52,3.3,.52),.02,weight=.8,skip=((2,1),));k.box(n,D,'dark',(x,2.75,z+.05),(.48,3.2,.01),0,weight=.5)
    for s in(-1,1): k.box(n,D,'cut',(x+s*.25,2.75,z+.262),(.022,3.3,.012),.002)
    k.box(n,D,'clad',(x,4.45,z),(.60,.14,.60),.02);k.elbowline(n,'clad',[(x,4.5,z),(x,4.95,z),(11.9,4.95,z)],.20,bend=.35,weight=.7);k.legs(n,'frame',[(x+a,z+b) for a in(-.26,.26) for b in(-.26,.26)],0,1.12,.06)
    k.lathe(n,D,'clad',[(.0,.95),(.40,.95),(.42,.93),(.42,.45),(.14,-.25),(.14,-.42)],seg=36,at=(12.0,4.5,z),weight=.8);k.chute(n,'chutem',(x+.22,1.25,z+.1),(8.02,1.02+.2,-.62),.36,.36,.14)
    # nuts are lifted to a hopper with a window, over the cracker
    hx,hz=8.55,-.15;k.elbowline(n,'pipegrey',[(8.02,1.02,-.85),(8.02,3.35,-.85),(hx,3.35,-.85),(hx,3.35,-.45),(hx,3.05,-.30)],.085,weight=.9)
    f=.52
    for s in(-1,1):
        k.quad(n,D,'grey',(hx+s*f,2.25,hz-f*.8),(0,0,2*f*.8),(0,.75,0),(s,0,0));k.quad(n,D,'innerv',(hx+s*(f-.012),2.25,hz-f*.8),(0,0,2*f*.8),(0,.75,0),(-s,0,0),.8)
        k.add(n,D,'grey',[(hx+s*f,2.25,hz-f*.8),(hx+s*f,2.25,hz+f*.8),(hx+s*.16,1.72,hz+.16),(hx+s*.16,1.72,hz-.16)],[(s*.83,-.55,0)]*4,[(0,0),(.83,0),(.6,.64),(.25,.64)],[(0,1,2),(0,2,3)],(.84,.65));k.box(n,D,'grey',(hx+s*f,3.0,hz),(.05,.05,2*f*.8+.05),.008)
    for z_,s in((hz-f*.8,-1),(hz+f*.8,1)):
        if s<0: k.quad(n,D,'grey',(hx-f,2.25,z_),(2*f,0,0),(0,.75,0),(0,0,s));k.quad(n,D,'innerv',(hx-f,2.25,z_+.012),(2*f,0,0),(0,.75,0),(0,0,1),.8)
        k.add(n,D,'grey',[(hx-f,2.25,z_),(hx+f,2.25,z_),(hx+.16,1.72,hz+s*.16),(hx-.16,1.72,hz+s*.16)],[(0,-.45,s*.89)]*4,[(0,0),(1.04,0),(.68,.6),(.36,.6)],[(0,1,2),(0,2,3)],(1.05,.61));k.box(n,D,'grey',(hx,3.0,z_),(2*f+.05,.05,.05),.008);k.box(n,D,'cut' if s>0 else 'grey',(hx,2.25,z_),(2*f,.03,.02),.003)
    k.legs(n,'grey',[(hx+a*f,hz+b*f*.8) for a in(-1,1) for b in(-1,1)],0,3.0,.065)
    k.box(n,C,'wall',(hx,.24,hz),(1.15,.48,.9),.014);k.vessel(n,'orange','cast',(hx-.36,1.22,hz),(1,0,0),.42,.375,.72,(.05,.67),PI+math.radians(55),math.radians(48),seg=48,w=1.1);[k.lathe(n,D,'orange',[(0,0),(.46,0),(.46,.035),(0,.035)],seg=40,M=place((hx+x_,1.22,hz),(1,0,0))) for x_ in(-.395,)];k.box(n,D,'orange',(hx,.62,hz),(.80,.36,.62),.015);k.motor(n,(hx+.62,1.22,hz),(1,0,0),.17,.42,'blue');k.box(n,D,'grey',(hx+.85,.78,hz),(.5,.56,.3),.01);k.box(n,D,'orange',(hx,1.64,hz),(.42,.14,.42),.01)
    # water box, pump and the two cones that part shell from kernel
    bx=10.05;k.box(n,D,'blue',(bx,.42,-.75),(1.2,.84,.7),.012,skip=((1,1),));k.box(n,D,'innerv',(bx,.30,-.75),(1.14,.02,.64),0);k.elbowline(n,'washp',[(hx,.62,hz-.32),(hx,.62,-.90),(9.45,.62,-.90)],.07);k.motor(n,(bx+.55,.95,-.75),(0,1,0),.10,.28,'blue')
    for i,x_ in enumerate((9.75,10.45)):
        if i==0: k.lathe(n,D,'steel',[(0,.98),(.24,.98),(.25,.97),(.25,.62),(.24,.60)],seg=36,at=(x_,2.05,-.55));k.lathe(n,'-','glass',[(.24,2.65),(.07,1.75)],seg=36,at=(x_,0,-.55));k.lathe(n,D,'steel',[(.075,1.76),(.085,1.76),(.085,1.68),(.06,1.62),(.06,1.40)],seg=24,at=(x_,0,-.55))
        else: k.lathe(n,D,'teal',[(0,3.03),(.24,3.03),(.25,3.02),(.25,2.66),(.08,1.75),(.08,1.62),(.06,1.62),(.06,1.40)],seg=36,at=(x_,0,-.55))
        k.elbowline(n,'washp',[(x_,.84,-.98),(x_,2.86,-.98),(x_-.12,2.86,-.72)],.05);k.elbowline(n,'pipegrey',[(x_,3.03,-.55),(x_,3.35,-.55),(x_+.35,3.35,-.55),(x_+.35,2.4,-.2)],.045)
    k.box(n,D,'grey',(10.1,2.45,-.55),(1.5,.06,.10),.006);k.legs(n,'grey',[(9.35,-.55),(10.85,-.55)],0,2.45,.06)
    # two open bins: kernel and shell
    for x_,m in((9.45,'greenm'),(10.75,'grey')):
        for s in(-1,1): k.box(n,D,m,(x_,.48,.68+s*.46),(1.06,.72,.022),.004);k.box(n,D,m,(x_+s*.53,.48,.68),(.022,.72,.92),.004);k.box(n,D,m,(x_,.84,.68+s*.46),(1.12,.045,.05),.007);k.box(n,D,m,(x_+s*.53,.84,.68),(.05,.045,.92),.007)
        k.box(n,D,m,(x_,.13,.68),(1.06,.02,.92),.002,weight=.6);k.legs(n,'dark',[(x_+a*.45,.68+b*.38) for a in(-1,1) for b in(-1,1)],0,.14,.07)
    k.chute(n,'chutem',(9.75,1.42,-.50),(9.55,.98,.32),.30,.34,.10,'x');k.chute(n,'chutem',(10.45,1.42,-.50),(10.65,.98,.32),.30,.34,.10,'x');k.elbowline(n,'washp',[(bx+.1,.12,-.40),(bx+.1,.10,.0),(bx+.1,.10,1.9),(bx+.1,-.11,1.9)],.045)
BX=13.55
def boiler(k):
    n='s7';x0,x1,z0,z1,y1=12.45,14.75,-2.95,-.55,4.1;w=x1-x0
    k.box(n,C,'slab',((x0+x1)/2,.06,(z0+z1)/2),(w+.3,.12,z1-z0+.3),.014,weight=.6)
    # casing with stiffeners; the front has two furnace mouths, the upper left corner is cut to show the water tubes
    k.box(n,D,'casing',(x0,2.11,(z0+z1)/2),(.06,3.98,z1-z0),.006,weight=.7);k.box(n,D,'casing',(x1,2.11,(z0+z1)/2),(.06,3.98,z1-z0),.006,weight=.7);k.box(n,D,'casing',((x0+x1)/2,y1,(z0+z1)/2),(w+.06,.06,z1-z0+.06),.006,weight=.7)
    def panel(xa,xb,ya,yb): k.box(n,D,'casing',((xa+xb)/2,(ya+yb)/2,z1),(xb-xa,yb-ya,.08),.004,weight=.95)
    F=((12.72,13.42),(13.78,14.48));fy=(.62,1.42)
    panel(x0,x1,.12,fy[0]);panel(x0,F[0][0],*fy);panel(F[0][1],F[1][0],*fy);panel(F[1][1],x1,*fy);panel(x0,x1,fy[1],2.02);cw=(12.72,14.48,2.02,3.72);panel(x0,cw[0],2.02,3.72);panel(cw[1],x1,2.02,3.72);panel(x0,x1,3.72,y1)
    for a,b in F:
        for p,s_ in(((a+.02,1.02,z1-.17),(.05,.8,.36)),((b-.02,1.02,z1-.17),(.05,.8,.36)),(((a+b)/2,1.40,z1-.17),(.7,.05,.36)),(((a+b)/2,.64,z1-.17),(.7,.05,.36))): k.box(n,D,'fbrick',p,s_,.004)
        for p,s_ in(((a-.03,1.02,z1+.05),(.06,.92,.05)),((b+.03,1.02,z1+.05),(.06,.92,.05)),(((a+b)/2,1.45,z1+.05),(.76,.06,.05)),(((a+b)/2,.59,z1+.05),(.76,.06,.05))): k.box(n,D,'cast',p,s_,.01)
        R=ry(-1.9);h=V([a-.05,1.02,z1+.08]);k.box(n,D,'cast',h+R@V([.36,0,0]),(.72,.80,.06),.014,R);k.box(n,D,'fbrick',h+R@V([.36,0,-.04]),(.62,.70,.03),.004,R);k.tube(n,D,'steel',[h+R@V([.62,.1,.05]),h+R@V([.62,.1,.12]),h+R@V([.62,-.1,.12]),h+R@V([.62,-.1,.05])],.014,8,bend=.03)
    for s_ in((cw[0],2.87,.025,1.7),(cw[1],2.87,.025,1.7),((cw[0]+cw[1])/2,cw[2],1.76,.025),((cw[0]+cw[1])/2,cw[3],1.76,.025)): k.box(n,D,'cut',(s_[0],s_[1],z1+.045),(s_[2],s_[3],.012),.002)
    k.box(n,D,'fbrick',((x0+x1)/2,2.1,z0+.9),(w-.1,3.8,.05),0,weight=.7)
    m=15;k.tube(n,D,'tubem',[(12.80,1.85,z1-.28),(12.80,3.80,z1-.28)],.036,12,copies=many(n,[(i*1.60/(m-1),0,0) for i in range(m)]));k.tube(n,D,'tubem',[(12.86,1.85,z1-.55),(12.86,3.80,z1-.55)],.036,10,copies=many(n,[(i*1.5/(m-1),0,0) for i in range(m)]))
    for y in np.arange(.35,4.0,.72): [k.box(n,D,'frame',(x,y,(z0+z1)/2),(.07,.08,z1-z0+.14),.006,weight=.6) for x in(x0-.05,x1+.05)]
    k.rod(n,D,'insul',(12.3,4.62,-1.3),(14.9,4.62,-1.3),.36,44,w=.8);[k.lathe(n,D,'insul',[(.36*math.cos(a),.17*math.sin(a)) for a in np.linspace(0,PI/2,8)],seg=36,smooth=True,M=place((x,4.62,-1.3),(s,0,0))) for x,s in((12.3,-1),(14.9,1))];k.legs(n,'frame',[(x,-1.3) for x in(12.7,14.5)],4.1,4.35,.16);k.gauge(n,(13.6,4.60,-.93),(0,0,1),.13);k.lathe(n,D,'brass',[(.05,0),(.075,.03),(.075,.12),(.045,.16),(.045,.30),(0,.31)],seg=18,at=(13.1,4.97,-1.3))
    k.elbowline(n,'insul',[(12.9,4.95,-1.3),(12.9,5.15,-1.3),(12.9,5.15,-3.0),(12.5,4.75,-3.55)],.13,bend=.2)
    # fuel comes from the cyclone, smoke leaves through the fan and the stack
    k.chute(n,'chutem',(12.0,4.05,-1.42),(12.52,3.72,-1.42),.32,.7,.12);k.box(n,D,'casing',(15.2,1.1,-2.3),(.9,1.6,.9),.03);k.lathe(n,D,'dark',[(.42,0),(.42,.04),(.12,.04)],seg=36,M=place((15.2,1.1,-1.85),(0,0,1)));k.motor(n,(15.2,1.1,-1.72),(0,0,1),.17,.42,'blue')
    k.lathe(n,D,'stack',[(.52,0),(.46,.4),(.38,4.),(.36,8.6),(.40,8.6),(.40,8.72),(.33,8.72)],seg=40,at=(16.35,.1,-2.6),weight=.6);k.elbowline(n,'casing',[(15.6,1.5,-2.45),(16.1,1.5,-2.55)],.30);[k.lathe(n,D,'galv',[(.40,y),(.44,y),(.44,y+.05),(.40,y+.05)],seg=30,at=(16.35,.1,-2.6)) for y in(3.6,6.4)];k.ladder(n,16.80,-2.6,.6,8.4,.28,'x','galv',.22)
    # turbine and generator on a common base
    zt=1.0;k.box(n,C,'wall',(15.75,.20,zt),(3.4,.40,1.1),.02,weight=.8);k.box(n,D,'grey',(15.75,.45,zt),(3.2,.10,.86),.012);ty=1.02
    k.vessel(n,'greenm','cast',(14.42,ty,zt),(1,0,0),.46,.39,.86,(.06,.80),PI+math.radians(35),math.radians(68),seg=56);[k.lathe(n,D,'greenm',[(.10,0),(.50,0),(.50,.05),(.10,.05)],seg=44,M=place((x,ty,zt),(1,0,0))) for x in(14.38,15.27)];[k.box(n,D,'greenm',(x,.68,zt),(.12,.40,.6),.01) for x in(14.5,15.2)];k.elbowline(n,'insul',[(14.55,1.40,zt-.2),(14.55,2.5,zt-.2),(14.55,2.5,-.1),(14.2,4.5,-1.0)],.085,fl=(((14.55,1.50,zt-.2),(0,-1,0)),));k.elbowline(n,'insul',[(15.1,1.0,zt-.42),(15.1,1.0,-.15),(15.1,4.75,-.15),(15.1,4.75,-3.17),(12.6,4.75,-3.17)],.085,bend=.2,weight=.7)
    k.box(n,D,'grey',(15.70,ty-.1,zt),(.42,.72,.62),.03);k.lathe(n,D,'blue',[(.10,0),(.40,.0),(.44,.04),(.44,1.05),(.40,1.10),(.12,1.10)],seg=48,M=place((16.10,ty,zt),(1,0,0)));k.box(n,D,'blue',(16.62,ty+.45,zt),(.50,.20,.42),.02);[k.box(n,D,'blue',(16.62,.62,zt+s*.36),(.9,.24,.12),.01) for s in(-1,1)];c=[(n,mv(.0,0,0)@np.eye(4))];[k.lathe(n,D,'blue',[(.441,x),(.452,x),(.452,x+.022),(.441,x+.022)],seg=44,M=place((16.10,ty,zt),(1,0,0)),weight=.6) for x in np.linspace(.15,.92,9)];k.lathe(n,D,'dark',[(.38,0),(.0,.0)],seg=30,M=place((17.205,ty,zt),(1,0,0)))
    for i in range(3): x=16.55+i*.62;k.box(n,D,'grey',(x,.92,-1.1),(.60,1.74,.48),.012);k.box(n,D,'screen',(x-.10,1.42,-.853),(.26,.18,.012),.003);[k.lathe(n,D,m,[(0,.016),(.02,.014),(.024,0)],seg=10,M=place((x+.12+j*.06,1.46,-.86),(0,0,1))) for j,m in enumerate(('red','green'))];k.box(n,D,'dark',(x+.24,.95,-.85),(.02,.22,.02),.004);k.louvre(n,(x,.42,-.858),.40,.30,6,(0,0,1),'grey',D,'grey')
def blades(k):
    n='turb';k.rod(n,D,'steel',(-.50,0,0),(1.32,0,0),.055,16)
    for i,(x,r) in enumerate(((-.27,.27),(-.08,.31),(.13,.35))):
        k.lathe(n,D,'steel',[(.05,-.035),(r*.62,-.03),(r*.62,.03),(.05,.035)],seg=36,M=place((x,0,0),(1,0,0)));c=[(n,np.block([[rx(j*2*PI/30),np.zeros((3,1))],[np.zeros((1,3)),1]])) for j in range(30)];k.box(n,D,'chrome',(x,r*.80,0),(.055,r*.40,.012),.002,ry(.6),copies=c);k.lathe(n,D,'steel',[(r*.99,-.03),(r*1.02,-.03),(r*1.02,.03),(r*.99,.03)],seg=40,M=place((x,0,0),(1,0,0)),weight=.8)
    n='crack';k.rod(n,D,'steel',(-.34,0,0),(.44,0,0),.04,14);c=[(n,np.block([[rx(j*2*PI/12),np.zeros((3,1))],[np.zeros((1,3)),1]])) for j in range(12)];k.rod(n,D,'steel',(0,0,0),(.0001,0,0),.01,4);k.box(n,D,'chrome',(0,.29,0),(.60,.05,.045),.012,copies=c);[k.lathe(n,D,'cast',[(.04,-.02),(.30,-.02),(.30,.02),(.04,.02)],seg=30,M=place((x,0,0),(1,0,0))) for x in(-.30,.30)]
def movers(k):
    # digester arms, one screw of the press, long screw of the fruit trough, skimmer of the settling tank, shaking sieve, hopper door
    n='arms';k.rod(n,D,'steel',(0,.0,0),(0,2.1,0),.05,16)
    for i in range(5): y=.22+i*.36;a=i*1.15;R=ry(a);k.box(n,D,'cast',(0,y,0),(1.02,.05,.085),.012,R@rx(.35));k.lathe(n,D,'cast',[(.05,-.05),(.09,-.05),(.09,.05),(.05,.05)],seg=16,at=(0,y,0))
    def screw(n,L,r,ri,turns,x0,mat,t=.014,taper=0.,hand=1):
        m=int(turns*26);A=np.linspace(0,turns*2*PI,m+1);X=x0+L*(A/A[-1])**1.0;k.rod(n,D,mat,(x0-.06,0,0),(x0+L+.06,0,0),ri,16)
        for sg in(-1,1):
            P_=[[(x+sg*t,q*math.cos(a),hand*q*math.sin(a)) for x,a in zip(X,A)] for q in(ri,r)];N_=[[(sg,-.25*sg*math.sin(a),.25*sg*hand*math.cos(a)) for a in A]]*2;k.grid(n,D,mat,P_,N_,A*(r*.8),[0,r-ri],.9)
        k.grid(n,D,mat,[[(x+s_*t,r*math.cos(a),hand*r*math.sin(a)) for x,a in zip(X,A)] for s_ in(-1,1)],[[(0,math.cos(a),hand*math.sin(a)) for a in A]]*2,A*r,[0,2*t],.9)
    screw('screw',1.36,.185,.085,6,0,'steel',.020);screw('auger',4.0,.235,.05,11,0,'steel',.008)
    n='skim';k.lathe(n,D,'steel',[(.05,-.75),(.05,-.05),(.34,.10),(.36,.10),(.36,.115),(.33,.115)],seg=32);k.lathe(n,D,'innerv',[(.045,-.05),(.33,.112)],seg=32,out=-1);[k.rod(n,D,'steel',(s*.30,.1,0),(s*.30,1.0,0),.012,8) for s in(-1,1)];k.tube(n,D,'steel',[(0,-.72,0),(0,-.72,-.4),(.72,-.72,-.6)],.05,12,bend=.1)
    n='sieve';k.lathe(n,D,'steel',[(.47,0),(.50,.0),(.50,.18),(.48,.20),(.46,.18),(.46,.06),(0,.06)],seg=40);k.lathe(n,D,'mesh',[(.46,.075),(0,.075)],seg=36);k.motor(n,(.52,.08,0),(1,0,0),.08,.20,'blue')
    n='gate';k.box(n,D,'orange',(0,.31,0),(.03,.62,1.34),.006);[k.box(n,D,'orange',(.025,.31,z),(.035,.60,.05),.005) for z in(-.5,-.17,.17,.5)];k.box(n,D,'dark',(0,-.0,0),(.05,.05,1.36),.006)
def pit(k):
    n='s8';x0,x1,z0,z1,h,t=20.3,24.1,-1.5,1.5,1.36,.16
    k.box(n,C,'slab',((x0+x1)/2,.03,(z0+z1)/2),(x1-x0+.5,.06,z1-z0+.5),.014,weight=.5)
    k.box(n,C,'wetwall',((x0+x1)/2,h/2,z0),(x1-x0+t,h,t),.012,weight=.8,skip=((1,-1),))
    for x in(x0,x1): k.box(n,C,'wetwall',(x,h/2,0),(t,h,z1-z0-t),.012,weight=.8,skip=((1,-1),));k.box(n,C,'cut',(x,h/2,z1-t/2+.004),(t,h,.012),.002)
    k.box(n,C,'wetwall',((x0+x1)/2,.12,z1),(x1-x0+t,.24,t),.012,weight=.8);k.quad(n,'-','glass',(x0+.08,.24,z1),(x1-x0-.16,0,0),(0,h-.24,0),(0,0,1));k.box(n,D,'steel',((x0+x1)/2,h,z1),(x1-x0,.04,.05),.006);[k.box(n,D,'steel',(x,.80,z1+.01),(.035,1.12,.04),.005) for x in np.linspace(x0+.95,x1-.95,3)];k.box(n,C,'slab',((x0+x1)/2,.07,0),(x1-x0-t,.02,z1-z0-t),0,weight=.6)
    k.grate(n,x0-.1,x1+.1,z0-.75,z0-.10,h);k.rail(n,[(x0-.1,h,z0-.75),(x1+.1,h,z0-.75)]);k.legs(n,'yellow',[(x,z0-.68) for x in(x0,(x0+x1)/2,x1)],0,h-.05,.07);k.rail(n,[(x0-.1,h,z0+.02),(x1+.1,h,z0+.02)],toe=False);k.ladder(n,x0-.25,z0-.42,0,h+.4,.32,'x','yellow')
    # pump, header and the three ways out, each with its valve and sign frame
    px=24.85;k.box(n,C,'slab',(px,.1,0),(.95,.2,.8),.012);k.lathe(n,D,'teal',[(0,0),(.21,0),(.22,.02),(.22,.17),(.10,.20),(.10,.26),(0,.26)],seg=32,M=place((px-.28,.44,0),(1,0,0)));k.motor(n,(px-.02,.44,0),(1,0,0),.13,.40,'blue');k.elbowline(n,'sludp',[(x1+.02,.44,0),(px-.28,.44,0)],.09,fl=(((x1+.10,.44,0),(-1,0,0)),))
    hx=25.95;k.elbowline(n,'sludp',[(px-.18,.62,0),(px-.18,1.0,0),(hx,1.0,0)],.08);k.elbowline(n,'sludp',[(hx,1.0,-1.9),(hx,1.0,1.9)],.09,caps=True)
    for i,(z,m) in enumerate(((-1.7,'wayA'),(0,'wayB'),(1.7,'wayC'))):
        k.elbowline(n,m,[(hx,1.0,z),(hx+1.25,1.0,z),(hx+1.25,.35,z),(hx+6.,.35,z)],.085,fl=(((hx+.20,1.0,z),(-1,0,0)),));k.valve(n,(hx+.66,1.0,z),(1,0,0),.085,m,'red',(0,1,0),.10,.13);k.stand(n,hx+3.0,.35,z,.085,0);k.stand(n,hx+.98,1.0,z,.085,0)
    # the three drains of the mill, side by side in the floor channel, up into the tank
    n='drain'
    for z,xa,r,m,zz in((1.60,-13.9,.05,'cond',-.75),(1.75,4.45,.065,'sludp',.0),(1.90,10.15,.045,'washp',.75)): k.elbowline(n,m,[(xa,-.11,z),(19.75,-.11,z),(19.75,1.62,zz),(20.62,1.62,zz),(20.62,1.42,zz)],r,bend=.14,maxlen=5.,weight=.55)
def build():
    k=M_();hall(k);reception(k);cage(k);steriliser(k);door(k);crane(k);thresher(k);drum(k);press(k);clarify(k);nuts(k);boiler(k);blades(k);movers(k);pit(k)
    # the lorry of the ponds, half as large again, with its body empty
    j=P();pond.truck(j);S_=np.diag([1.5,1.5,1.5,1.])
    for p in j.p:
        if p['mat']=='soil': continue
        k.p.append(dict(p,copies=[(nd,S_@M) for nd,M in p['copies']],w=p['w']*1.1))
    for p in k.p:
        nd=p['copies'][0][0];p['w']*=.62 if p['mat'] in('dark','frame','galv') else .8 if p['mat'] in('grey','cast') else 1.
        p['w']*={('s7','casing'):.72,('s7','fbrick'):.6,('hall','insul'):.7,('s8','sludp'):.7,('drain','sludp'):.9,('drain','cond'):.9,('drain','washp'):.9,('hall','cladp'):1.1,('s1','slab'):.7,('s8','slab'):.7,('s2','insul'):1.1}.get((nd,p['mat']),1.)
        if p['atlas']==D and nd in E_: p['atlas']='E'
    return k
E_=('drain','s5','s6','s7','s8','turb','crack','skim','sieve')
SHOW=dict(drain=(0,.3,-9),cage=(-19.7,0,8),door=(-17.0,1.2,9),trol=(-14,1,8),hook=(-12.5,.4,8),drum=(-9,1.2,8),arms=(-6.5,.1,8),screw=(-5.5,.5,8),auger=(-3.5,.5,8),skim=(1.2,1.,8),sieve=(2.8,.3,8),gate=(4,.2,8),turb=(5.5,.6,8),crack=(8,.6,8),tip=(11,0,8),bed=(14,.2,8))
AO=.5;GROUND=[0]
def finishes():
    m=pond.finishes();Y=lambda n,c,s=(.3,.05),**q:painted(n,c,soil=s,**q)
    m.update(insul=metalm('insul','#c3c9ca',.34,brush=True),innerv=metalm('innerv','#6e665a',.5),frame=Y('frame','#3f6f73',(.35,.05),gloss=.42,wear=1.2),cagem=Y('cagem','#7a4b30',None,gloss=.55,wear=2.2),slat=metalm('slat','#8b8378',.42),chutem=metalm('chutem','#8f8a80',.38),greenm=Y('greenm','#3c7d5a',(.35,.05),gloss=.4,wear=1.2),block=pond.F_.wall('block','#a9a294',False,(.30,.05),.6),
     fbrick=pond.brickw(),casing=Y('casing','#6d7f86',(.5,.1),gloss=.46,wear=1.5),tubem=metalm('tubem','#7d4a34',.5),brass=metalm('brass','#c49a45',.28),dial=plain('dial','#f2efe2',.3),sieve=metalm('sieve','#5d5347',.45),mesh=metalm('mesh','#9aa09c',.4),
     cond=Y('cond','#d08a2c',None,gloss=.36),sludp=Y('sludp','#6a4226',None,gloss=.4),washp=Y('washp','#3f86b4',None,gloss=.34),oilp=Y('oilp','#b5702a',None,gloss=.36),goldp=Y('goldp','#d9a531',(.3,.1),gloss=.32,wear=.8),wayA=Y('wayA','#8a6a3c',None,gloss=.4),wayB=Y('wayB','#2f8a78',None,gloss=.36),wayC=Y('wayC','#3f7fb0',None,gloss=.36))
    return m
if __name__=='__main__':
    import collections;k=build();n=collections.Counter()
    for p in k.p:
        for nd,_ in p['copies']: n[nd+'-'+p['atlas']]+=len(p['T'])
    print(dict(n),sum(n.values()),'tris',len(k.p),'pieces')
    A=collections.defaultdict(collections.Counter)
    for p in k.p: A[p['atlas']][(p['copies'][0][0],p['mat'])]+=p['size'][0]*p['size'][1]*p['w']**2
    for a in A: print(a,round(sum(A[a].values()),1),[(k_,round(v,1)) for k_,v in A[a].most_common(16)])

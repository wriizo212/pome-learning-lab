# Everything built around the ponds. 'site' stands where it is; the other nodes move and are measured from their own pivot (SHOW moves them apart only for the pictures).
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from parts import *
import finishes as F_
from finishes import G,hexc,dark,flat,painted,metalm,plain
from sdf import smooth,ell,cap,chain,organic
S='site';CREST=.7
def gable(k,x0,x1,z0,z1,y,r,over=.16,w=.4,pitch=.17):   # roof with its ridge along z
    xm=(x0+x1)/2;hw=(x1-x0)/2+over;L=math.hypot(hw,r)
    for s in(-1,1): k.sheet(S,'roofing',(xm,y+r+.03,z0-over),(0,0,1),(s*hw/L,-r/L,0),(s*r/L,hw/L,0),z1-z0+2*over,L,pitch,.03,w=w,both=True)
    for z,n in((z0,-1),(z1,1)): k.add(S,C,'cladp',[(x0,y,z),(x1,y,z),(xm,y+r*.97,z)],[(0,0,n)]*3,[(0,0),(x1-x0,0),((x1-x0)/2,r)],[(0,1,2)],(x1-x0,r),w)
    k.sheet(S,'roofing',(xm-.13,y+r+.045,z0-over),(0,0,1),(.995,-.1,0),(.1,.995,0),z1-z0+2*over,.13,9,.0,w=w);k.tube(S,C,'roofing',[(xm,y+r+.05,z0-over),(xm,y+r+.05,z1+over)],.045,8,caps=True,weight=w)
def mill(k):
    x0,x1,z0,z1,H=-14.3,-10.9,-2.4,1.2,2.7;w=.5
    k.box(S,C,'plinth',((x0+x1)/2,.17,(z0+z1)/2),(x1-x0+.05,.34,z1-z0+.05),.012,weight=.55,skip=((1,-1),))
    k.sheet(S,'cladp',(x0,.34,z1),(1,0,0),(0,1,0),(0,0,1),x1-x0,H-.34,.13,.028,w=w);k.sheet(S,'cladp',(x0,.34,z0),(1,0,0),(0,1,0),(0,0,-1),x1-x0,H-.34,.2,.028,w=w*.6)
    k.sheet(S,'cladp',(x1,.34,z0),(0,0,1),(0,1,0),(1,0,0),z1-z0,H-.34,.13,.028,w=w);k.sheet(S,'cladp',(x0,.34,z0),(0,0,1),(0,1,0),(-1,0,0),z1-z0,H-.34,.13,.028,w=w*.8)
    gable(k,x0,x1,z0,z1,H,.52)
    for x in(x0,x1):
        for z in(z0,z1): k.box(S,C,'trim',(x,.34+(H-.34)/2,z),(.10,H-.34,.10),.01,weight=.6)
    for s,x in((-1,x0-.19),(1,x1+.19)):   # gutters and downpipes
        k.tube(S,C,'zinc',[(x,H-.02,z0-.14),(x,H-.02,z1+.14)],.045,8,caps=True,weight=.5);k.tube(S,C,'zinc',[(x,H-.05,z1+.05),(x-s*.09,H-.25,z1+.05),(x-s*.09,.1,z1+.05),(x+s*.03,.05,z1+.05)],.026,8,bend=.05,weight=.6)
    # window band with frames, the roller door under its canopy, louvres on the pond side
    n=6;ww=.50
    for i in range(n):
        x=-14.0+i*.555;k.box(S,C,'window',(x,1.88,z1+.035),(ww,.62,.02),0,weight=.8)
        for dx,dy,bw,bh in((0,.32,ww+.05,.035),(0,-.32,ww+.05,.035),(0,0,.018,.62),(0,.06,ww,.016),(-ww/2,0,.03,.65),(ww/2,0,.03,.65)): k.box(S,D,'white',(x+dx,1.88+dy,z1+.055),(bw,bh,.035),.003,weight=.6)
    k.box(S,D,'galv',(-12.61,1.53,z1+.07),(3.5,.02,.09),.003,weight=.6)
    X,W,h=-12.55,1.60,1.30
    k.box(S,C,'dark',(X,h/2,z1+.005),(W+.02,h,.03),0,weight=.3)
    for i in range(15): k.tube(S,C,'shutter',[(X-W/2,.045+i*h/15,z1+.035),(X+W/2,.045+i*h/15,z1+.035)],h/30*1.05,8,weight=.7)
    for s in(-1,1): k.box(S,C,'trim',(X+s*(W/2+.045),h/2+.03,z1+.05),(.09,h+.06,.08),.008,weight=.8)
    k.box(S,C,'trim',(X,h+.11,z1+.09),(W+.18,.2,.16),.01,weight=.8);k.sheet(S,'canopy',(X-1.05,h+.30,z1+.03),(1,0,0),(0,-.17,.985),(0,.985,.17),2.1,.62,.12,.018,w=.7,both=True)
    for s in(-1,1): k.tube(S,D,'trim',[(X+s*.95,h+.02,z1+.03),(X+s*.95,h+.20,z1+.58)],.014,6)
    k.box(S,C,'plinth',(X,.02,z1+.32),(W+.5,.05,.62),.01,weight=.7)
    for s in(-1,1):
        x=X+s*.93;k.lathe(S,C,'yellow',[(.046,0),(.046,.6),(.036,.635),(0,.645)],seg=16,smooth=False,at=(x,0,1.52),weight=1.2)
        for y in(.16,.34,.5): k.lathe(S,C,'dark',[(.0468,y),(.0468,y+.07)],seg=16,at=(x,0,1.52))
        k.lathe(S,D,'galv',[(.085,0),(.085,.012),(.05,.012)],seg=16,at=(x,0,1.52))
    for z in(-1.62,-.62,.38): k.louvre(S,(x1+.05,1.92,z),.78,.58,8,(1,0,0),'cladp',C,'trim')
    k.box(S,C,'trim',(x1+.03,.95,.72),(.05,1.2,.52),.006,weight=.7);k.box(S,C,'door',(x1+.055,.93,.72),(.03,1.12,.44),.006,weight=1.);k.tube(S,D,'steel',[(x1+.075,.95,.56),(x1+.105,.95,.56),(x1+.105,.95,.62)],.008,6,bend=.01)
    k.box(S,C,'plinth',(x1+.18,.17,.72),(.34,.34,.6),.012);k.box(S,C,'plinth',(x1+.45,.085,.72),(.22,.17,.6),.012)
    k.box(S,D,'white',(x1+.07,1.62,.72),(.1,.05,.07),.01);  # lamp
    # wing at the back with a lean-to roof
    a0,a1,b0,b1,h=-13.9,-11.3,-4.7,-2.4,2.;k.box(S,C,'plinth',(-12.6,.15,-3.55),(2.63,.3,2.33),.012,weight=.5,skip=((1,-1),))
    k.sheet(S,'cladp',(a1,.3,b0),(0,0,1),(0,1,0),(1,0,0),b1-b0,h-.3,.13,.028,w=w*.9);k.sheet(S,'cladp',(a0,.3,b0),(0,0,1),(0,1,0),(-1,0,0),b1-b0,h-.3,.13,.028,w=w*.7);k.sheet(S,'cladp',(a0,.3,b0),(1,0,0),(0,1,0),(0,0,-1),a1-a0,h-.3,.13,.028,w=w*.7)
    k.sheet(S,'roofing',(a0-.16,h+.34,b1),(1,0,0),(0,-.11,-.994),(0,.994,-.11),a1-a0+.32,b1-b0+.18,.17,.03,w=.4,both=True)
    for x,s in((a1,1),(a0,-1)): k.add(S,C,'cladp',[(x,h,b0),(x,h,b1),(x,h+.3,b1),(x,h+.04,b0)],[(s,0,0)]*4,[(0,0),(2.3,0),(2.3,.3),(0,.04)],[(0,1,2),(0,2,3)],(2.3,.3),w)
    k.louvre(S,(a1+.05,1.4,-3.5),.9,.5,7,(1,0,0),'cladp',C,'trim')
    # stack with ladder, flanges, red and white tip
    c=(-11.4,0,-2.1);k.lathe(S,C,'stack',[(.30,2.4),(.262,3.52)],seg=28,at=c,weight=.9)
    for i in range(4): k.lathe(S,C,'red' if i%2==0 else 'white',[(.262-.006*i,3.52+i*.31),(.256-.006*i,3.83+i*.31)],seg=28,at=c,weight=.9)
    k.lathe(S,C,'dark',[(.24,4.74),(.27,4.76),(.27,4.82),(.21,4.82),(.20,4.4)],seg=28,at=c,weight=.7)
    for y in(3.1,3.5,4.14): k.lathe(S,D,'galv',[(.26,y-.02),(.315,y-.02),(.315,y+.02),(.26,y+.02)],seg=28,at=c,weight=.6);k.hexbolt(S,D,'galv',.012,.016,ringbolts(S,(c[0],y+.02,c[2]),(0,1,0),.297,12))
    k.lathe(S,C,'zinc',[(.46,2.98),(.36,3.1),(.30,3.2)],seg=28,at=c,weight=.6);k.ladder(S,-11.09,-2.1,2.9,4.7,.2)
    # sterilisers: three pressure vessels with their doors outside the wall
    for i in range(3):
        z=.6-i*.75;M=place((-14.0,.62,z),(-1,0,0));k.lathe(S,C,'vessel',[(.285,0),(.285,.62)],seg=30,M=M,weight=.9);k.lathe(S,C,'vessel',[(.345,.62),(.345,.70)],seg=30,M=M);k.lathe(S,D,'galv',[(.345,.62),(.285,.62)],seg=30,M=M);k.lathe(S,C,'door',[(.345,.71),(.345,.76),(.30,.79),(.2,.835),(.08,.86),(0,.862)],seg=30,smooth=False,M=M,weight=1.1)
        k.box(S,D,'dark',(0,0,0),(.045,.075,.10),.006,copies=[(S,place((-14.0-.71,.62+.345*math.cos(a),z+.345*math.sin(a)),(0,math.cos(a),math.sin(a)))) for a in np.arange(14)*2*PI/14]);k.wheel(S,(-14.90,.62,z),(-1,0,0),.085)
        for x in(-14.42,): k.box(S,C,'plinth',(x,.16,z),(.18,.34,.5),.012)
        k.tube(S,D,'galv',[(-14.45,.9,z),(-14.45,1.35,z),(-14.32,1.35,z)],.028,10,bend=.05);k.flange(S,'galv',(-14.45,.96,z),(0,1,0),.028,6)
    k.tube(S,D,'hot',[(-14.45,1.35,.75),(-14.45,1.35,-1.25)],.04,12,caps=True)
    for i in range(3): k.lathe(S,D,'white',[(0,0),(.045,0),(.045,.02),(0,.02)],seg=16,M=place((-14.58,1.12,.6-i*.75),(-1,0,0)))
def trap(k):
    x,z=-8.9,-.2;k.box(S,C,'slab',(x,.06,z),(2.44,.12,1.84),.015,weight=.8,skip=((1,-1),))
    for s in(-1,1): k.wall(S,'wall',(x,.36,z+s*.75),(2.2,.49,.10),'wetwall',(2,-s));k.wall(S,'wall',(x+s*1.05,.36,z),(.10,.49,1.41),'wetwall',(0,-s))
    for dx in(-.4,.35): k.box(S,C,'wetwall',(x+dx,.44,z),(.06,.38,1.4),.008)
    k.box(S,D,'stainless',(x+.35,.625,z),(.10,.03,1.42),.004);k.tube(S,D,'stainless',[(x-.4,.60,z-.72),(x-.4,.60,z+.6)],.034,12,caps=True)   # skimmer pipe
    k.wheel(S,(x-.4,.70,z-.62),(0,1,0),.06);k.tube(S,D,'stainless',[(x-.4,.60,z-.62),(x-.4,.71,z-.62)],.008,6)
    # walkway: bearer bars and cross rods, not a printed grid
    zc=.72;k.box(S,D,'yellow',(x,.615,zc-.205),(2.3,.05,.012),.002);k.box(S,D,'yellow',(x,.615,zc+.205),(2.3,.05,.012),.002)
    k.box(S,D,'galv',(0,0,0),(.007,.032,.40),0,weight=.5,copies=many(S,[(x-1.13+i*.0365,.624,zc) for i in range(63)]));k.box(S,D,'galv',(0,0,0),(2.28,.006,.006),0,weight=.4,copies=many(S,[(x,.638,zc-.16+i*.08) for i in range(5)]))
    for a in(-1.0,0,1.0): k.box(S,D,'galv',(x+a,.3,zc+.17),(.045,.60,.045),.004);k.box(S,D,'galv',(x+a,.006,zc+.17),(.12,.012,.12),.002)
    k.rail(S,[(x-1.12,.64,zc+.2),(x+1.12,.64,zc+.2)],(.52,.27),.0135);k.ladder(S,x-1.2,zc,0,.64,.32)
    # hot feed in, cooled liquor out
    p='rustpipe';k.elbowline(S,p,[(-10.95,1.0,-.2),(-10.1,1.0,-.2),(-10.1,.67,-.2),(-9.72,.62,-.2)],.085,.13,fl=[((-10.5,1.,-.2),(1,0,0)),((-10.1,.84,-.2),(0,1,0))]);k.lathe(S,D,'steel',[(.085,0),(.105,0),(.105,.04),(.085,.04)],seg=18,M=place((-10.88,1.,-.2),(1,0,0)))
    k.elbowline(S,p,[(-7.9,.37,-.2),(-7.2,.37,-.2),(-7.2,.6,.05),(-7.2,.82,.8),(-6.5,.82,.8)],.085,.16,fl=[((-7.5,.37,-.2),(1,0,0)),((-6.57,.82,.8),(1,0,0))]);k.stand(S,-6.85,.82,.8,.085,.0,'x');k.stand(S,-10.32,1.,-.2,.085,.0,'x')
    k.valve(S,(-7.62,.37,-.2),(1,0,0),.07);k.tube(S,D,'galv',[(-8.3,0,1.15),(-8.3,.72,1.15)],.028,10,caps=True);k.box(S,D,'galv',(-8.3,.006,1.15),(.13,.012,.13),.002)
def pumps(k):
    x,z=-9.6,-3.;k.box(S,C,'slab',(x+.12,.03,z),(2.2,.08,1.7),.012,weight=.7,skip=((1,-1),));w=.95
    k.box(S,C,'brickw',(x,.62,z),(1.6,1.14,1.4),.004,weight=w,skip=((1,1),(1,-1)));k.box(S,C,'slab',(x,1.235,z),(1.86,.09,1.66),.012,weight=.8);k.box(S,C,'brickw',(x,1.33,z),(1.62,.1,1.42),.004,weight=.6)
    k.louvre(S,(x-.03,.78,z+.725),.86,.52,8,(0,0,1),'dark');k.box(S,C,'lintel',(x-.03,1.08,z+.705),(1.0,.07,.03),.004)
    X=x+.8;k.box(S,C,'trim',(X+.005,.48,z),(.04,.84,.56),.006);k.box(S,C,'door',(X+.025,.47,z),(.03,.78,.48),.005);k.louvre(S,(X+.05,.68,z),.28,.18,5,(1,0,0),'dark')
    k.box(S,D,'white',(x-.62,.98,z+.73),(.07,.1,.05),.01);k.tube(S,D,'galv',[(x-.62,.93,z+.725),(x-.62,.07,z+.725)],.011,6)
    # two pump sets on a plinth in front of the door
    k.box(S,C,'plinth',(-8.76,.075,z),(.36,.09,.78),.012)
    for dz in(-.2,.2):
        c=(-8.74,.24,z+dz);k.motor(S,(-8.74,.25,z+dz-.14),(0,0,1),.095,.24,'blue');k.lathe(S,D,'teal',[(.05,-.02),(.11,0),(.125,.035),(.125,.07),(.10,.09),(.05,.10)],seg=20,M=place((-8.74,.25,z+dz-.24),(0,0,1)));k.tube(S,D,'teal',[(-8.68,.25,z+dz-.20),(-8.68,.47,z+dz-.20)],.032,12);k.flange(S,'teal',(-8.68,.45,z+dz-.20),(0,1,0),.032,6);k.box(S,D,'dark',(-8.74,.135,z+dz-.05),(.2,.035,.32),.004)
    k.tube(S,D,'teal',[(-8.68,.49,z-.5),(-8.68,.49,z+.32)],.036,14,caps=True)
    # transformer: finned tank, bushings, oil drum
    c=(-8.4,0,-3.66);k.box(S,C,'plinth',(-8.4,.04,-3.66),(.8,.08,.66),.01);k.box(S,C,'grey',(-8.4,.38,-3.66),(.44,.58,.28),.012);k.box(S,C,'grey',(-8.4,.69,-3.66),(.52,.035,.36),.006)
    for s in(-1,1): k.box(S,C,'grey',(0,0,0),(.012,.46,.085),.002,copies=many(S,[(-8.59+i*.042,.37,-3.66+s*.185) for i in range(10)]))
    for i in range(3):
        k.lathe(S,D,'porcelain',[(.02,0),(.02,.02),(.034,.03),(.02,.045),(.02,.055),(.032,.065),(.018,.08),(.018,.09),(.028,.1),(.015,.115),(.015,.15)],seg=14,at=(-8.55+i*.15,.705,-3.62));k.lathe(S,D,'copper',[(.008,0),(.008,.035),(0,.035)],seg=8,at=(-8.55+i*.15,.855,-3.62))
    k.lathe(S,C,'grey',[(0,0),(.062,.006),(.062,.33),(0,.336)],seg=18,M=place((-8.57,.84,-3.76),(1,0,0)));k.box(S,D,'dark',(-8.4,.77,-3.76),(.03,.12,.05),.003);k.add(S,D,'yellow',[(-8.155,.36,-3.75),(-8.155,.36,-3.57),(-8.155,.52,-3.66)],[(1,0,0)]*3,[(0,0),(.18,0),(.09,.16)],[(0,2,1)],(.18,.16),1.5)
def transfers(k):
    for a,b in((-1.55,-.95),(3.65,4.55)):
        for x in(a,b):
            for s in(-1,1): k.box(S,C,'wall',(x,.37,.8+s*.215),(.5,.76,.07),.012,weight=.9);k.box(S,C,'wall',(x+s*.215,.37,.8),(.07,.76,.36),.004,weight=.9)
            k.box(S,D,'galv',(0,0,0),(.007,.026,.40),0,weight=.5,copies=many(S,[(x-.2+i*.0365,.758,.8) for i in range(12)]));k.box(S,D,'galv',(0,0,0),(.43,.028,.012),0,weight=.6,copies=many(S,[(x,.758,.8-.205),(x,.758,.8+.205),(x,.768,.8)]))
        k.tube(S,D,'pipegrey',[(a+.24,.62,.8),(b-.24,.62,.8)],.08,16);k.flange(S,'pipegrey',((a+b)/2,.62,.8),(1,0,0),.08)
    for x in(-6.2,-.61,4.89):
        k.tube(S,D,'pipegrey',[(x-.40,.84,.8),(x-.02,.84,.8),(x+.055,.765,.8)],.087,18,bend=.05);k.lathe(S,D,'steel',[(.087,-.012),(.094,-.012),(.094,0),(.080,0),(.076,-.1)],seg=18,M=place((x+.055,.765,.8),(.7,-.7,0)));k.valve(S,(x-.20,.84,.8),(1,0,0),.062,stem=.05,wr=.055)
def outfall(k):
    z=1.6
    for s in(-1,1): k.box(S,C,'wall',(8.65,.37,z+s*.265),(.6,.76,.07),.012);k.box(S,C,'wall',(8.65+s*.265,.37 if s<0 else .29,z),(.07,.76 if s<0 else .60,.46),.004)
    k.box(S,D,'galv',(0,0,0),(.007,.026,.46),0,weight=.5,copies=many(S,[(8.42+i*.0365,.758,z) for i in range(13)]))
    for i in range(4): x=9.0+i*.22;h=CREST-.08-i*.17;k.box(S,C,'wetwall',(x,h/2,z),(.232,h,.42),.008);[k.box(S,C,'wall',(x,(h+.11)/2,z+s*.235),(.232,h+.11,.055),.008) for s in(-1,1)]
    k.box(S,C,'plinth',(9.98,.02,z),(.5,.07,.62),.015)
    # V-notch plate, stiffened, with a level scale
    p=[(-.225,-.13),(.225,-.13),(.225,.055),(.075,.055),(0,-.055),(-.075,.055),(-.225,.055)];T=[(0,1,4),(1,2,3),(1,3,4),(0,4,5),(0,5,6)]
    for s in(-1,1): k.add(S,D,'stainless',[(9.105+s*.004,.66+b,z+a) for a,b in p],[(s,0,0)]*7,[(a+.225,b+.13) for a,b in p],T,(.45,.19),1.5)
    k.box(S,D,'stainless',(9.105,.53,z),(.03,.014,.46),.002);k.box(S,D,'scale_',(9.13,.72,z-.19),(.006,.14,.03),0,weight=1.4)
    # sampler cabinet
    x,z=8.7,2.55;k.box(S,C,'plinth',(x,.03,z),(.62,.08,.52),.01);k.box(S,C,'white',(x,.50,z),(.5,.86,.4),.014,weight=1.2);k.box(S,C,'grey',(x,.955,z),(.6,.045,.5),.01,R=rz(.05));k.box(S,C,'white',(x+.02,.50,z-.205),(.40,.76,.014),.005,weight=1.2);k.tube(S,D,'steel',[(x+.17,.46,z-.215),(x+.17,.46,z-.245),(x+.17,.56,z-.245),(x+.17,.56,z-.215)],.006,6,bend=.01)
    k.box(S,D,'dark',(x+.255,.68,z),(.012,.16,.22),.004);k.box(S,D,'screen',(x+.263,.69,z),(.004,.09,.15),0);k.tube(S,D,'rubber',[(x+.2,.35,z-.2),(x+.26,.25,z-.35),(x+.3,.45,z-.62),(x+.35,.60,z-.85)],.012,8,bend=.12);k.louvre(S,(x-.02,.22,z-.215),.2,.1,4,(0,0,-1),'grey')
    k.lathe(S,C,'yellow',[(.022,0),(.022,.98),(.014,1.0),(0,1.0)],seg=12,at=(8.95,0,2.3));k.lathe(S,D,'white',[(.03,0),(.045,.03),(.045,.05),(0,.075)],seg=16,at=(8.95,1.,2.3))
def furniture(k):
    # fence: posts with caps and feet, three rails, mesh panels of wire
    P=[(x,0,4.35) for x in np.arange(-7.6,9.21,.9)];k.lathe(S,D,'galv',[(.026,0),(.026,.94),(.030,.94),(.030,.965),(0,.975)],seg=9,copies=many(S,P),weight=.8);k.lathe(S,D,'galv',[(.06,0),(.06,.008),(.026,.03)],seg=9,copies=many(S,P),weight=.6)
    for a,b in((-7.6,-.55),(.75,9.2)):
        for y,r in((.90,.012),(.52,.007),(.12,.007)): k.tube(S,D,'galv',[(a,y,4.35),(b,y,4.35)],r,6,weight=.5,caps=True)
        k.tube(S,D,'galv',[(0,.12,0),(0,.90,0)],.0032,3,weight=.4,copies=many(S,[(x,0,4.35) for x in np.arange(a+.08,b,.1)]))
    for x,z in((-3,4.45),(.1,4.45),(-6.6,4.45)): k.lathe(S,D,'galv',[(.024,0),(.024,1.12),(0,1.125)],seg=10,at=(x,0,z-.036));k.box(S,D,'galv',(x,.95,z),(.61,.39,.016),.004);[k.box(S,D,'galv',(x,.95+s*.12,z-.014),(.5,.025,.02),.002) for s in(-1,1)];k.lathe(S,C,'plinth',[(.07,0),(.07,.03),(.03,.045)],seg=12,at=(x,0,z-.036))
    for x,z in((-5.42,2.66),(2.53,2.66),(5.34,2.66)):
        k.box(S,D,'galv',(x,CREST+.32,z),(.035,.66,.035),.004);k.box(S,D,'red',(x,CREST+.47,z+.022),(.30,.34,.012),.004);k.box(S,D,'red',(x,CREST+.66,z+.03),(.36,.02,.10),.004,R=rx(.25))
        for i in range(8): k.lathe(S,D,'buoyred' if i%2 else 'buoywhite',[(.118+.033*math.cos(t),.8*.033*math.sin(t)) for t in np.linspace(0,2*PI,13)],a0=i*PI/4,sweep=PI/4,seg=4,smooth=True,M=place((x,CREST+.46,z+.055),(0,0,1)))
        q=[(x+.158*math.cos(t)*(1+.05*math.cos(4*t)),CREST+.46+.158*math.sin(t)*(1+.05*math.cos(4*t)),z+.058) for t in np.linspace(0,2*PI,41)];k.tube(S,D,'rope',q,.005,5);k.box(S,D,'galv',(x,CREST+.46-.115,z+.045),(.05,.012,.07),.002)
    for cx,w in((-4.2,5.2),(1.4,4.6),(6.4,3.8)):   # level boards
        x,z=cx-w*.28,1.88;k.box(S,D,'board',(x,.64,z),(.09,.84,.018),.003,weight=1.5);k.box(S,D,'galv',(x,.60,z-.03),(.04,.94,.04),.003);k.box(S,D,'yellow',(x,1.075,z),(.105,.03,.03),.004)
        for i in range(16): k.box(S,D,'yellow' if i>=10 else 'ink',(x-(.0 if i%2==0 else .018),.27+i*.049,z+.0105),(.082 if i%2==0 else .044,.017,.003),0)
def beds(k):
    for x in(-2.6,.4):
        z=-5.6
        for s in(-1,1): k.wall(S,'wall',(x,.15,z+s*.75),(2.6,.32,.10),'wetwall',(2,-s));k.wall(S,'wall',(x+s*1.25,.15,z),(.10,.32,1.4),'wetwall',(0,-s))
        R=np.random.default_rng(int(x*10)+50);nx,nz=74,30;X=np.linspace(-1.2,1.2,nx);Z=np.linspace(-.7,.7,nz);ph=R.random(9)*6.28
        def hgt(a,b): r=.5+.5*math.cos(2*PI*a/.244+.35*math.sin(b*4+ph[0]));e=min(1,(1.2-abs(a))/.1,(.7-abs(b))/.12);return .235+max(0,e)*(.03+.062*r**.7+.012*math.sin(a*17+ph[1])*math.sin(b*23+ph[2])+.010*math.sin(a*41+b*31+ph[3]))
        P=np.array([[(x+a,hgt(a,b),z+b) for a in X] for b in Z]);e=.004;Nn=np.array([[(-(hgt(a+e,b)-hgt(a-e,b))/(2*e),1,-(hgt(a,b+e)-hgt(a,b-e))/(2*e)) for a in X] for b in Z]);k.grid(S,C,'cake',P,Nn,X+1.2,Z+.7,1.15)
        k.box(S,D,'steel',(x+1.31,.16,z+.45),(.03,.2,.2),.004);k.wheel(S,(x+1.33,.33,z+.45),(1,0,0),.05)
    # hose from the raft, through the bank, to the first bed
    for path in([(-2.95,.66,-1.36),(-2.9,.6,-1.62),(-3.08,.575,-1.86),(-3,.57,-2.10)],[(-3,.25,-3.2),(-3,.06,-3.55),(-2.86,.045,-4.1),(-2.95,.09,-4.55),(-2.95,.40,-4.78),(-2.95,.38,-4.95)]):
        q=[np.array(p) for p in path];pts=[]
        for i in range(len(q)-1):
            a,b,c,d=q[max(0,i-1)],q[i],q[i+1],q[min(len(q)-1,i+2)]
            for t in np.linspace(0,1,9)[:-1]: pts.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
        pts.append(q[-1]);k.tube(S,D,'rubber',pts,.038,12,caps=True,maxlen=2.2)
    for x,z in((-2.93,-1.62),(-3.07,-1.86)): k.lathe(S,D,'yellow',[(.055+.022*math.cos(t),.022*math.sin(t)) for t in np.linspace(0,2*PI,11)],seg=18,smooth=True,at=(x,.585,z))
    for a,b in(((-3,.55,-2.05),(-3,.5,-2.3)),((-3,.3,-3.0),(-3,.24,-3.22))): k.tube(S,D,'steel',[a,b],.055,14,caps=True)
def digger(k):
    n='ex'
    # tracks: a belt of shoes round two sprockets
    for z in(-.32,.32):
        L,r=.52,.115;per=4*L+2*PI*r;loop=[]
        def at(s):
            s%=per
            if s<2*L: return (-L+s,.13+r,0.)
            s-=2*L
            if s<PI*r: a=s/r;return (L+r*math.sin(a),.13+r*math.cos(a),a)
            s-=PI*r
            if s<2*L: return (L-s,.13-r,PI)
            s-=2*L;a=PI+s/r;return (-L+r*math.sin(a),.13+r*math.cos(a),a)
        m=38;cp=[]
        for i in range(m): x,y,a=at(i*per/m);M=np.eye(4);M[:3,:3]=rz(-a);M[:3,3]=(x,y,z);cp.append((n,M))
        k.box(n,D,'track',(0,0,0),(per/m*.93,.022,.25),0,copies=cp);k.box(n,D,'track',(.0,.016,0),(.012,.022,.25),0,copies=cp)
        for x,q in((-L,.088),(L,.088)): k.lathe(n,D,'dark',[(.03,-.09),(q,-.08),(q,.08),(.03,.09),(0,.09)],seg=18,M=place((x,.13,z),(0,0,1)));
        for x in(-.3,-.1,.1,.3): k.lathe(n,D,'dark',[(0,-.085),(.045,-.085),(.045,.085),(0,.085)],seg=12,M=place((x,.075,z),(0,0,1)))
        s=1 if z>0 else -1;k.box(n,D,'cat',(0,.13,z),(.86,.11,.17),.01);k.box(n,D,'dark',(0,.13,z+s*.09),(.6,.05,.02),.004)
        for x in(-L,L): k.lathe(n,D,'cat',[(0,0),(.06,0),(.06,.02),(.03,.03),(0,.03)],seg=14,M=place((x,.13,z+s*.09),(0,0,s)))
    k.box(n,D,'dark',(0,.17,0),(.6,.13,.44),.015);k.lathe(n,D,'dark',[(.24,0),(.24,.07),(0,.07)],seg=24,at=(0,.23,0))
    n='upper';k.box(n,D,'cat',(-.08,.045,0),(1.02,.09,.80),.012);k.box(n,D,'cat',(-.36,.25,0),(.50,.33,.78),.03)
    k.lathe(n,D,'cat',[(0,.0),(.52,.0),(.52,.30),(.48,.34),(0,.34)],a0=-PI/2-.80,sweep=1.6,seg=16,at=(-.16,.09,0));   # rounded counterweight
    k.box(n,D,'cat',(-.34,.435,0),(.44,.05,.70),.02);k.lathe(n,D,'dark',[(.036,0),(.036,.13),(.030,.13)],seg=14,at=(-.40,.45,-.24));k.tube(n,D,'steel',[(-.40,.57,-.24),(-.40,.70,-.24),(-.45,.74,-.24)],.024,12,bend=.03)
    for s in(-1,1): k.louvre(n,(-.36,.27,s*.395),.30,.18,6,(0,0,s),'dark',D,'dark')
    k.box(n,D,'cat',(.24,.17,-.30),(.34,.17,.18),.02);k.tube(n,D,'dark',[(.08,.27,-.37),(.08,.40,-.37),(.40,.40,-.37),(.40,.27,-.37)],.009,6,bend=.03);k.tube(n,D,'dark',[(-.56,.48,-.33),(-.56,.62,-.33),(-.14,.62,-.33),(-.14,.48,-.33)],.009,6,bend=.03)
    # cab: posts, roof, seat and driver; the panes are clear
    cx,cz,w,d,y0,y1=.20,.23,.44,.36,.09,.80
    k.box(n,D,'cat',(cx,y0+.09,cz),(w,.18,d),.012);k.box(n,D,'cat',(cx,y1,cz),(w+.04,.045,d+.03),.018)
    for sx in(-1,1):
        for sz in(-1,1): k.box(n,D,'cat',(cx+sx*(w/2-.014),(y0+.18+y1)/2,cz+sz*(d/2-.014)),(.028,y1-y0-.18,.028),.005)
    k.box(n,D,'cat',(cx,.44,cz+d/2-.012),(w,.024,.02),.003);
    for o,u,v,nn in(((cx+w/2-.006,.28,cz-d/2+.02),(0,0,d-.04),(0,.5,0),(1,0,0)),((cx-w/2+.02,.28,cz+d/2-.006),(w-.04,0,0),(0,.5,0),(0,0,1)),((cx-w/2+.02,.28,cz-d/2+.006),(w-.04,0,0),(0,.5,0),(0,0,-1)),((cx-w/2+.006,.36,cz-d/2+.02),(0,0,d-.04),(0,.42,0),(-1,0,0))): k.quad(n,'-','glass',o,u,v,nn)
    k.box(n,D,'dark',(cx-.07,.33,cz),(.15,.06,.17),.015);k.box(n,D,'dark',(cx-.135,.45,cz),(.04,.24,.16),.015);k.box(n,D,'dark',(cx+.13,.36,cz),(.05,.18,.14),.01);k.tube(n,D,'dark',[(cx+.40-w/2-.02,.30,cz+.20),(cx+w/2+.05,.70,cz+.20)],.007,5)
    driver=smooth([cap((cx-.075,.38,cz),(cx-.085,.53,cz),.055,.062)]+[cap((cx-.08,.55,cz+s*.065),(cx-.02,.465,cz+s*.085),.027,.022) for s in(1,-1)]+[cap((cx-.02,.465,cz+s*.085),(cx+.09,.47,cz+s*.06),.021,.017) for s in(1,-1)],.02);organic(k,n,D,'vest',driver,.009,420,.30);organic(k,n,D,'navy',smooth([cap((cx-.07,.375,cz+s*.035),(cx+.045,.37,cz+s*.04),.034,.028) for s in(1,-1)]+[cap((cx+.045,.37,cz+s*.04),(cx+.05,.25,cz+s*.04),.027,.022) for s in(1,-1)],.012),.009,220,.2)
    organic(k,n,D,'skin',smooth([ell((cx-.078,.645,cz),(.040,.052,.037)),cap((cx-.085,.57,cz),(cx-.08,.62,cz),.022,.022)],.012),.007,200,.14);k.lathe(n,D,'yellow',[(.055,0),(.053,.012),(.047,.034),(.028,.050),(0,.056)],seg=16,smooth=True,at=(cx-.080,.665,cz));k.box(n,D,'yellow',(cx-.03,.668,cz),(.045,.006,.06),.002)
    # boom, stick and cylinders, each about its own pin
    n='arm';B=[(-.03,.0,.075),(.30,.17,.115),(.72,.235,.11),(1.38,.0,.055)]
    def beam(n,pts,w):
        for s in(-1,1):
            up=[(x,y+h) for x,y,h in pts];dn=[(x,y-h) for x,y,h in pts];V=[(a,b,s*w/2) for a,b in up+dn];m=len(pts);T=[t for i in range(m-1) for t in((i,i+1,m+i+1),(i,m+i+1,m+i))];T=[(a,c,b) for a,b,c in T] if s>0 else T;uv=np.array([(a,b) for a,b in up+dn]);uv=uv-uv.min(0);k.add(n,D,'cat',V,[(0,0,s)]*len(V),uv,T,tuple(uv.max(0)),1.)
        for sg in(1,-1):
            q=[np.array((x,y+sg*h,0)) for x,y,h in pts];L=0
            for a,b in zip(q,q[1:]):
                t=(b-a)/np.linalg.norm(b-a);nn=np.array([-t[1],t[0],0])*sg;k.quad(n,D,'cat',a+[0,0,-w/2],b-a,(0,0,w),nn)
        for x,y,h in(pts[0],pts[-1]): k.lathe(n,D,'cat',[(0,-w/2-.012),(h+.012,-w/2-.012),(h+.012,w/2+.012),(0,w/2+.012)],seg=18,M=place((x,y,0),(0,0,1)));k.lathe(n,D,'steel',[(0,-w/2-.03),(.022,-w/2-.03),(.022,w/2+.03),(0,w/2+.03)],seg=12,M=place((x,y,0),(0,0,1)))
    beam(n,B,.13)
    def ram(n,a,b,r,f=.55,z=0):
        a,b=np.array([*a,z],float),np.array([*b,z],float);t=(b-a)/np.linalg.norm(b-a);m=a+(b-a)*f;k.tube(n,D,'dark',[a,m],r,14,caps=True);k.tube(n,D,'chrome',[m,b],r*.52,12);k.lathe(n,D,'dark',[(r*1.15,-.02),(r*1.15,.01),(r*.5,.01)],seg=14,M=place(m,t))
        for c in(a,b): k.lathe(n,D,'steel',[(0,-r*1.3),(r*.9,-r*1.3),(r*.9,r*1.3),(0,r*1.3)],seg=12,M=place(c,(0,0,1)))
    ram(n,(.40,.32),(1.34,.115),.038,.6);k.box(n,D,'cat',(.40,.305,0),(.07,.06,.09),.008);k.tube(n,D,'rubber',[(.05,.12,.05),(.32,.31,.05),(.72,.36,.05),(1.25,.14,.05)],.011,6,bend=.1)
    for s in(-1,1): ram(n,(-.10,-.20),(.50,.13),.03,.6,s*.095)
    n='fore';beam(n,[(.0,.0,.06),(.0,.0,.06)][:1]+[],.1) if False else None
    for s in(-1,1): V=[(-.085,.13,s*.05),(.06,.10,s*.05),(.075,-.05,s*.05),(.04,-.70,s*.05),(-.035,-.70,s*.05),(-.075,-.05,s*.05)];T=[(0,2,1),(0,5,2),(5,3,2),(5,4,3)];T=[(a,c,b) for a,b,c in T] if s<0 else T;k.add(n,D,'cat',V,[(0,0,s)]*6,[(v[0]+.09,v[1]+.70) for v in V],T,(.17,.84))
    E=[(-.085,.13),(.06,.10),(.075,-.05),(.04,-.70),(-.035,-.70),(-.075,-.05),(-.085,.13)]
    for a,b in zip(E,E[1:]): t=np.array([b[0]-a[0],b[1]-a[1]]);nn=np.array([-t[1],t[0],0])/np.hypot(*t);k.quad(n,D,'cat',(*a,-.05),(*t,0),(0,0,.1),nn)
    ram(n,(-.10,.10),(-.075,-.55),.03,.6);k.lathe(n,D,'steel',[(0,-.075),(.028,-.075),(.028,.075),(0,.075)],seg=12,M=place((.0,-.70,0),(0,0,1)));k.box(n,D,'dark',(-.02,-.62,0),(.13,.03,.07),.006,R=rz(.5))
    n='bucket'   # curved shell, two cheeks, five teeth; opens towards +x and up
    t=np.linspace(-.35,2.75,12);q=[(-.02-.155*math.sin(a)*1.05,.03-.145*math.cos(a)*-1. if False else .02+.13*math.cos(a+PI*.0)) for a in t];q=[(.02-.17*math.sin(a),.0+.125*math.cos(a)) for a in t]
    for sg in(1,-1): P=[[(x,y,z) for x,y in q] for z in(-.165,.165)];Nn=[[(sg*(x-.02),sg*y*1.2,0) for x,y in q]]*2;k.grid(n,D,'bucketm',P,Nn,np.linspace(0,.46,12),[0,.33],.9)
    for s in(-1,1): V=[(.02,0,s*.165)]+[(x,y,s*.165) for x,y in q];k.add(n,D,'bucketm',np.array(V+V)+np.array([[0,0,s*.004]]*13+[[0,0,-s*.004]]*13),[(0,0,s)]*13+[(0,0,-s)]*13,[(v[0]+.16,v[1]+.13) for v in V]*2,[(0,i,i+1) for i in range(1,12)]+[(13,13+i,14+i) for i in range(1,12)],(.24,.27))
    ex_,ey=q[-1];
    for i in range(5): k.box(n,D,'steel',(ex_+.045,ey-.006,-.135+i*.0675),(.085,.022,.030),.006,R=rz(-.25))
    k.box(n,D,'bucketm',(.03,.125,0),(.11,.06,.13),.01)
def truck(k):
    n='tip'
    k.box(n,D,'dark',(.02,.26,.17),(1.75,.09,.05),.006);k.box(n,D,'dark',(.02,.26,-.17),(1.75,.09,.05),.006)
    for x in(-.6,.5):
        k.tube(n,D,'dark',[(x,.17,-.34),(x,.17,.34)],.03,8)
        for s in(-1,1):
            M=place((x,.17,s*.31),(0,0,s));k.lathe(n,D,'tyre',[(.095,-.055),(.150,-.058),(.168,-.045),(.170,0),(.168,.045),(.150,.058),(.095,.055)],seg=30,smooth=True,M=M);k.box(n,D,'tyre',(0,0,0),(.016,.012,.10),0,copies=[(n,M@place((.168*math.cos(a),0,.168*math.sin(a)),(math.cos(a),0,math.sin(a)))@np.block([[rx(PI/2)@np.eye(3),np.zeros((3,1))],[np.zeros((1,3)),1]])) for a in np.arange(26)*2*PI/26]);k.lathe(n,D,'white',[(.097,.05),(.085,.02),(.05,.018),(.045,.05),(0,.055)],seg=24,M=M);k.hexbolt(n,D,'steel',.007,.01,ringbolts(n,M[:3,3]+M[:3,1]*.02,M[:3,1],.066,8))
    for x in(-.6,): 
        for s in(-1,1): k.lathe(n,D,'dark',[(.19,-.07),(.20,-.07),(.20,.07),(.19,.07)],a0=-1.1,sweep=2.2,seg=12,M=place((x,.18,s*.31),(0,0,1))@np.block([[ry(PI if s else 0),np.zeros((3,1))],[np.zeros((1,3)),1]]),weight=.7)
    # cab, from its side outline
    o=[(.46,.30),(1.02,.30),(1.03,.52),(.965,.84),(.90,.88),(.50,.88),(.46,.84)];w=.70
    for s in(-1,1): V=[(a,b,s*w/2) for a,b in o];T=[(0,i,i+1) for i in range(1,6)];T=[(a,c,b) for a,b,c in T] if s<0 else T;k.add(n,D,'cabblue',V,[(0,0,s)]*7,[(a-.46,b-.30) for a,b in o],T,(.57,.58),1.2)
    c=np.array((.74,.58))
    for a,b in zip(o,o[1:]+o[:1]): t=np.array(b)-a;nn=np.array([t[1],-t[0],0])/np.hypot(*t);k.quad(n,D,'cabblue',(*a,-w/2),(*t,0),(0,0,w),nn,1.1)
    k.quad(n,D,'glassd',(1.028,.545,-.30),(-.056,.265,0),(0,0,.60),(.98,.2,0),1.2);k.box(n,D,'dark',(1.03,.54,0),(.02,.014,.62),.003)
    for s in(-1,1):
        k.quad(n,D,'glassd',(.56,.56,s*(w/2+.004)),(.36,0,0),(0,.25,0),(0,0,s),1.2);k.box(n,D,'dark',(.545,.60,s*(w/2+.003)),(.008,.54,.006),0);k.box(n,D,'steel',(.62,.49,s*(w/2+.012)),(.07,.016,.014),.004);k.tube(n,D,'dark',[(.98,.80,s*.35),(1.02,.78,s*.43),(1.02,.62,s*.43)],.007,5);k.box(n,D,'dark',(1.02,.70,s*.435),(.022,.15,.07),.008);k.lathe(n,D,'lamp',[(0,.012),(.035,.010),(.045,0)],seg=16,M=place((1.035,.40,s*.25),(1,0,0)));k.lathe(n,D,'chrome',[(.045,0),(.052,.006),(.052,-.01)],seg=16,M=place((1.035,.40,s*.25),(1,0,0)));k.box(n,D,'orange',(1.035,.40,s*.32),(.012,.05,.035),.004)
        k.box(n,D,'dark',(.62,.27,s*.335),(.26,.05,.05),.008);k.box(n,D,'galv' if s>0 else 'dark',(.10,.22,s*.30),(.36,.15,.13),.025)
    k.box(n,D,'dark',(1.045,.28,0),(.05,.09,.70),.015);k.box(n,D,'dark',(1.033,.42,0),(.015,.09,.38),.004);k.box(n,D,'white',(1.074,.27,0),(.004,.045,.19),.001)
    for i in range(4): k.box(n,D,'chrome',(1.042,.388+i*.021,0),(.008,.007,.36),.001)
    k.box(n,D,'dark',(-.88,.26,0),(.03,.07,.62),.006);[k.box(n,D,'red',(-.90,.27,s*.25),(.012,.045,.08),.003) for s in(-1,1)];k.lathe(n,D,'dark',[(.05,0),(.05,.02)],seg=12,at=(-.6,.34,0));k.tube(n,D,'chrome',[(.30,.30,0),(.22,.40,0)],.03,12)
    n='bed';L,w,h=1.24,.76,.40   # tipping body with ribs, open top
    k.box(n,D,'bedm',(0,.02,0),(L,.035,w),.006);
    for s in(-1,1): k.box(n,D,'bedm',(0,h/2+.02,s*(w/2-.012)),(L,h,.022),.004);k.box(n,D,'bedm',(0,h+.02,s*w/2),(L+.02,.035,.045),.006);k.box(n,D,'bedm',(0,0,0),(.045,h,.030),.005,copies=many(n,[(x,h/2+.02,s*(w/2+.012)) for x in np.linspace(-.56,.56,6)]))
    k.box(n,D,'bedm',(L/2-.012,h/2+.06,0),(.022,h+.08,w),.004);k.box(n,D,'bedm',(-L/2+.012,h/2+.02,0),(.022,h-.02,w-.05),.004);k.box(n,D,'bedm',(L/2+.09,h+.10,0),(.20,.02,w),.004)
    for s in(-1,1): k.lathe(n,D,'steel',[(0,-.02),(.02,-.02),(.02,.02),(0,.02)],seg=10,M=place((-L/2+.012,h+.03,s*.3),(0,0,1)))
    nx,nz=26,16;X=np.linspace(-.58,.58,nx);Z=np.linspace(-.35,.35,nz);hh=lambda a,b:.40+.15*math.exp(-((a*1.9)**2+(b*2.7)**2))+.018*math.sin(a*23+b*9)*math.sin(b*27)+.012*math.sin(a*47)*math.cos(b*39);e=.004;k.grid(n,D,'soil',[[(a,hh(a,b),b) for a in X] for b in Z],[[(-(hh(a+e,b)-hh(a-e,b))/(2*e),1,-(hh(a,b+e)-hh(a,b-e))/(2*e)) for a in X] for b in Z],X+.58,Z+.35,.9)
def floats(k):
    n='aer'
    for s in(-1,1):
        k.tube(n,D,'float',[(s*.42,.005,-.44),(s*.42,.005,.44)],.082,18,caps=False);[k.lathe(n,D,'float',[(.082*math.cos(a),.082*math.sin(a)) for a in np.linspace(0,PI/2,6)],seg=18,smooth=True,M=place((s*.42,.005,e*.44),(0,0,e))) for e in(-1,1)]
        for z in(-.25,.25): k.lathe(n,D,'galv',[(.0835,-.02),(.088,-.02),(.088,.02),(.0835,.02)],seg=18,M=place((s*.42,.005,z),(0,0,1)))
        k.box(n,D,'galv',(0,.095,s*.25),(1.02,.03,.05),.004);k.box(n,D,'galv',(s*.42,.05,s*.25),(.09,.09,.06),.004);k.box(n,D,'galv',(s*.42,.05,-s*.25),(.09,.09,.06),.004)
        k.box(n,D,'dark',(s*.42,.105,0),(.09,.075,.10),.012);k.box(n,D,'galv',(s*.27,.125,0),(.03,.02,.52),.003)
        # splash hood over each paddle wheel
        k.lathe(n,D,'teal',[(.262,-.13),(.262,.13)],a0=-1.05,sweep=2.1,seg=16,M=place((s*.255,.09,0),(1,0,0))@np.block([[ry(PI/2),np.zeros((3,1))],[np.zeros((1,3)),1]]));k.lathe(n,D,'teal',[(.258,-.13),(.258,.13)],a0=-1.05,sweep=2.1,seg=16,out=-1,M=place((s*.255,.09,0),(1,0,0))@np.block([[ry(PI/2),np.zeros((3,1))],[np.zeros((1,3)),1]]))
    k.box(n,D,'yellow',(0,.13,0),(.17,.13,.30),.02);k.motor(n,(0,.27,-.17),(0,0,1),.082,.32,'blue');k.box(n,D,'dark',(0,.20,0),(.12,.03,.26),.005);k.tube(n,D,'rubber',[(.05,.33,.05),(.16,.36,.16),(.36,.15,.3),(.42,.06,.46)],.011,7,bend=.1);k.lathe(n,D,'galv',[(.014,0),(.014,.03),(.03,.045),(.014,.06),(0,.06)],seg=10,at=(-.42,.09,.40))
    n='wheel'
    k.tube(n,D,'steel',[(-.40,0,0),(.40,0,0)],.024,12,caps=True)
    for s in(-1,1):
        for x in(.165,.345): k.lathe(n,D,'steel',[(.024,-.012),(.06,-.012),(.06,.012),(.024,.012)],seg=16,M=place((s*x,0,0),(1,0,0)))
        for j in range(8):
            a=j*PI/4;R=rx(a)
            for x in(.165,.345): k.box(n,D,'galv',R@np.array([0,.12,0])+[s*x,0,0],(.012,.17,.030),.002,R)
            k.box(n,D,'white',R@np.array([0,.198,.012])+[s*.255,0,0],(.228,.075,.012),.003,R@rx(.35));k.box(n,D,'dark',R@np.array([0,.232,.024])+[s*.255,0,0],(.228,.012,.018),.002,R@rx(.35))
    n='raft'
    for s in(-1,1): M=lambda e:place((e*.25,.02,s*.2),(e,0,0));k.tube(n,D,'float',[(-.25,.02,s*.2),(.25,.02,s*.2)],.075,18);[k.lathe(n,D,'float',[(.075*math.cos(a),.075*math.sin(a)) for a in np.linspace(0,PI/2,6)],seg=18,smooth=True,M=M(e)) for e in(-1,1)];[k.lathe(n,D,'yellow',[(.0765,-.02),(.081,-.02),(.081,.02),(.0765,.02)],seg=18,M=place((u,.02,s*.2),(1,0,0))) for u in(-.18,.18)]
    for u in(-.18,.18): k.box(n,D,'galv',(u,.11,0),(.05,.028,.5),.004)
    k.box(n,D,'galv',(0,.13,0),(.36,.012,.28),.003);k.motor(n,(0,.14,0),(0,1,0),.085,.22,'blue');k.tube(n,D,'steel',[(0,.12,0),(0,-.4,0)],.035,12);k.tube(n,D,'steel',[(0,.06,0),(0,.06,-.12)],.036,12,caps=True);k.flange(n,'steel',(0,.06,-.08),(0,0,-1),.036,6)
    k.rail(n,[(-.22,.12,.24),(.22,.12,.24)],(.22,),.008,False,step=.22);n='fan';k.lathe(n,D,'dark',[(0,-.005),(.03,-.005),(.03,.01),(0,.014)],seg=12)
    for i in range(6): R=ry(i*PI/3);k.box(n,D,'white',R@np.array([.048,0,0]),(.07,.004,.03),.001,R@rx(.4))
def build():
    k=P();mill(k);trap(k);pumps(k);transfers(k);outfall(k);furniture(k);beds(k);digger(k);truck(k);floats(k)
    for p in k.p: p['w']*=.6 if p['mat'] in('dark','track') and p['node']==S else 1.
    return k
SHOW=dict(ex=(-5.2,0,-9),upper=(-3.2,.3,-9),arm=(-1.,.6,-9),fore=(1.6,.9,-9),bucket=(2.6,.3,-9),tip=(4.6,0,-9),bed=(7.,.2,-9),aer=(9.,.3,-9),wheel=(10.4,.4,-9),raft=(11.6,.5,-9),fan=(12.6,.3,-9))
AO=.35
def brickw():
    g=G('brickw');side,up=flat(g);along=g.fmix(side,g.x,g.y);c=g.n.new('ShaderNodeCombineXYZ');g.put(c.inputs[0],along);g.put(c.inputs[1],g.z);b=g.n.new('ShaderNodeTexBrick');g.l.new(c.outputs[0],b.inputs['Vector']);b.inputs['Scale'].default_value=1.;b.inputs['Brick Width'].default_value=.105;b.inputs['Row Height'].default_value=.037;b.inputs['Mortar Size'].default_value=.0032;b.inputs['Mortar Smooth'].default_value=.3;b.inputs['Color1'].default_value=(*hexc('#8a4630'),1);b.inputs['Color2'].default_value=(*hexc('#b56a48'),1);b.inputs['Mortar'].default_value=(*hexc('#a79a88'),1)
    m=b.outputs['Fac'] if 'Fac' in b.outputs else b.outputs[1];n=g.noise(6,7,.65,seed=101);f=g.noise(60,5,.7,seed=102);col=g.mix(g.mul(g.step(n,.45,.7),.35),b.outputs[0],hexc('#5d3226'));col=g.mix(g.mul(g.step(f,.55,.7),.25),col,hexc('#d6a184'));col=g.mix(g.mul(g.step(g.noise(7,5,.6,(1,1,.08),seed=103),.55,.72),.4),col,hexc('#3b2a22'));col=g.mix(g.mul(g.step(g.add(g.z,g.mul(n,.1)),.24,.1),.6),col,hexc('#4c4a35'));return g.done(col,.92,0.,g.add(g.mul(m,-1.2),g.mul(f,.35)),.004)
def soil():
    g=G('soil');n=g.noise(9,8,.72,seed=111);v=g.noise(28,8,.75,seed=112);col=g.mix(g.step(n,.3,.7),hexc('#2f1f14'),hexc('#5f4330'));col=g.mix(g.mul(g.step(v,.5,.7),.5),col,hexc('#7b5c43'));return g.done(col,.95,0.,g.add(g.mul(v,1.),g.mul(n,.8)),.03)
def finishes():
    m=F_.make();Y=lambda n,c,s=(.3,.05),**q:painted(n,c,soil=s,**q)
    m.update(cladp=Y('cladp','#8ba39a',(.75,.3),gloss=.5,wear=1.4),trim=Y('trim','#4d6a66',(.4,.1),gloss=.4),plinth=F_.wall('plinth','#aaa498',False,(.22,.06),.6),wall=F_.wall('wall','#b0aa9c',False,(.18,.04),.7),slab=F_.wall('slab','#b3ada0',False,(.02,-.04),.4),wetwall=F_.basin('wetwall',.50,(.07,.042,.02),(.035,.022,.012),'#98917f'),
     roofing=Y('roofing','#53696d',None,gloss=.45,wear=1.6),shutter=Y('shutter','#93a5a8',(.35,.1),gloss=.42),canopy=Y('canopy','#a8452f',None,gloss=.45),door=Y('door','#37605c',(.5,.15),gloss=.36),stack=Y('stack','#a7a79d',None,gloss=.5,wear=1.4),vessel=metalm('vessel','#9aa4a3',.42),brickw=brickw(),lintel=F_.wall('lintel','#b7b1a4',False,(-1,-2),.2),grey=Y('grey','#7f918d',(.3,.05),gloss=.38),
     porcelain=plain('porcelain','#d9cfb8',.18),rustpipe=Y('rustpipe','#8c5b3c',(.4,.05),gloss=.5,wear=1.7),pipegrey=Y('pipegrey','#76888a',(.5,.1),gloss=.4),rope=plain('rope','#d9c9a0',.9),buoyred=plain('buoyred','#e2531f',.45),buoywhite=plain('buoywhite','#efece0',.45),board=plain('board','#eef0e6',.4),ink=plain('ink','#1c2526',.5),scale_=m['scale'],screen=plain('screen','#5fc7b0',.2),
     cat=Y('cat','#e0a524',(.5,.05),gloss=.34),track=metalm('track','#4a4641',.6),bucketm=metalm('bucketm','#6a6358',.5),chrome=metalm('chrome','#d5dadb',.16),vest=plain('vest','#e46f1f',.8),navy=plain('navy','#24324a',.85),skin=plain('skin','#8f5f42',.6),tyre=plain('tyre','#1d1f20',.85,0.,.4),cabblue=Y('cabblue','#2d6ea6',(.42,.2),gloss=.26),lamp=plain('lamp','#f2f0dc',.12),bedm=Y('bedm','#c39a45',(.5,.0),gloss=.45,wear=1.8),soil=soil(),float=Y('float','#20586a',(.2,-.1),gloss=.36,rusty=.2),glassd=plain('glassd','#29424a',.06),glass=plain('glass','#cfe9e2',.05));return m

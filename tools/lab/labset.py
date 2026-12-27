# The front of the water quality laboratory and its roof. Origin: middle of the door sill, x right, y up, the plant side is -z.
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from parts import *
import pondset as pond
from finishes import painted,metalm,plain
L_='L';N='lab';V=np.array
FLIP=np.diag([-1.,1.,1.,1.])
both=[(N,np.eye(4)),(N,FLIP)]
class M_(P):
    def b(s,mat,c,size,bev=.006,w=1.,R=None,copies=None,skip=()): s.box(N,L_,mat,c,size,bev,R,w,copies,skip)
    def t(s,mat,path,r,seg=12,bend=0,w=1.,caps=True,copies=None): s.tube(N,L_,mat,path,r,seg,bend=bend,arc=5,weight=w,caps=caps,copies=copies)
    def d(s,mat,c,axis,prof,seg=28,w=1.,smooth=False,copies=None):
        M=place(c,axis)
        s.lathe(N,L_,mat,prof,seg=seg,M=M,weight=w,smooth=smooth,copies=copies)
    def disc(s,mat,c,axis,r,L,seg=24,e=.006,w=1.,copies=None): s.d(mat,c,axis,[(0,0),(r-e,0),(r,e),(r,L-e),(r-e,L),(0,L)],seg,w,copies=copies)
def bolts(k,mat,pts,axis,r=.009,h=.007): k.hexbolt(N,L_,mat,r,h,[(N,place(V(p,float),axis)) for p in pts])
def front(k):
    F=[0,0,-1];z=-.062
    # corrugated steel on both sides of the door, over a concrete plinth, with flashings where water runs
    k.sheet(N,'clad',[3.66,.17,z],[-1,0,0],[0,1,0],F,2.62,2.24,pitch=.135,depth=.034,w=1.25,copies=both,at_=L_,maxlen=2.7)
    for sg in(1,-1): k.sheet(N,'clad',[sg*3.665,.17,z if sg>0 else 5.96],[0,0,sg],[0,1,0],[sg,0,0],6.02,2.24,pitch=.135,depth=.034,w=.55,at_=L_,maxlen=3.1)
    k.b('plinth',(2.37,.075,-.075),(2.74,.19,.09),.012,.9,copies=both);k.b('plinth',(3.70,.075,2.95),(.075,.19,6.1),.012,.4,copies=both)
    k.b('trim',(2.37,.178,-.106),(2.70,.014,.05),.003,.8,copies=both);k.b('trim',(3.695,1.25,-.085),(.085,2.42,.085),.008,.8,copies=both)
    k.b('trim',(1.025,1.065,-.098),(.11,1.77,.075),.006,1.,copies=both)
    # portal: folded frame, operator housing with its cover screws, sensor, sill plate with drainage slots
    k.b('dark',(0,1.992,-.125),(2.24,.085,.19),.012,1.);bolts(k,'steel',[(x,1.992,-.22) for x in(-1.0,-.34,.34,1.0)],[0,0,-1],.008,.006)
    k.disc('glassd',(0,1.992,-.215),[0,0,-1],.024,.016);k.b('steel',(0,.006,-.02),(1.96,.016,.24),.004,1.)
    for i in range(23): k.b('ink',(-.88+i*.08,.0145,-.075),(.045,.002,.012),0,.6)
    # the glass above the door is behind the sign; the wall over it
    k.b('trim',(0,2.415,-.09),(7.44,.05,.075),.006,.6)
def canopy(k):
    # two brackets each side, a front beam, purlins, profiled sheet and hangers to the wall
    y=2.46
    for x in(.0,): pass
    k.b('frame',(0,y,-1.02),(5.62,.105,.055),.006,.9);k.b('frame',(0,y+.045,-1.02),(5.62,.014,.085),.003,.6);k.b('frame',(0,y-.045,-1.02),(5.62,.014,.085),.003,.6)
    X=[-2.78,-1.62,1.62,2.78];cp=many(N,[(x,0,0) for x in X])
    k.b('frame',(0,y,-.55),(.05,.1,.96),.005,.9,copies=cp);k.b('frame',(0,y-.02,-.105),(.12,.24,.016),.004,1.,copies=cp);bolts(k,'galv',[(x+a,y-.02+b,-.113) for x in X for a in(-.04,.04) for b in(-.085,.085)],[0,0,-1])
    k.t('steel',[(0,y+.03,-.98),(0,y+.19,-.275)],.011,8,copies=cp,w=.8);k.b('steel',(0,y+.185,-.272),(.09,.08,.012),.003,.9,copies=cp)
    for z in(-.36,-.72): k.b('galv',(0,y+.062,z),(5.62,.03,.045),.003,.5)
    k.sheet(N,'roofing',[2.84,y+.082,-.10],[-1,0,0],[0,-.03,-1.],[0,1,-.03],5.68,1.03,pitch=.14,depth=.026,w=.62,both=True,at_=L_,maxlen=3.0)
    # gutter on the front beam and the two pipes that bring the rain down
    q=[(-.058,.045),(-.058,-.02),(-.03,-.052),(.03,-.052),(.058,-.02),(.058,.045)];prof=[(a,b) for a,b in q]
    Ps=[];Ns=[];u=[0]
    for i,(a,b) in enumerate(prof):
        j=max(0,i-1);h=min(len(prof)-1,i+1);t=V([prof[h][0]-prof[j][0],prof[h][1]-prof[j][1]]);n=V([-t[1],t[0]]);n=-n/np.linalg.norm(n);Ps.append((a,b));Ns.append(n)
        if i: u.append(u[-1]+math.hypot(a-prof[i-1][0],b-prof[i-1][1]))
    zc=-1.10;yc=y+.03
    for sg in(1,-1):
        k.grid(N,L_,'zinc',[[[x,yc+b,zc+a] for x in(-2.86,2.86)] for a,b in Ps],[[[0,sg*n[1],sg*n[0]]]*2 for n in Ns],[0,5.72],u,.6 if sg>0 else .35)
    k.b('zinc',(2.86,yc-.005,zc),(.006,.1,.12),0,.6,copies=both);k.b('galv',(0,yc+.044,zc),(.018,.005,.13),0,.6,copies=many(N,[(-2.5+i*.625,0,0) for i in range(9)]))
    k.t('zinc',[(2.74,yc-.04,zc),(2.74,yc-.16,zc),(3.44,yc-.42,-.19),(3.44,.20,-.19),(3.44,.09,-.30)],.036,14,.09,.8,copies=both)
    for yy in(.55,1.25,1.9): k.b('galv',(3.44,yy,-.16),(.105,.026,.1),.003,.8,copies=both)
    k.b('plinth',(3.44,.012,-.40),(.30,.05,.36),.012,.8,copies=both)
def roof(k):
    k.sheet(N,'roofing',[3.86,2.70,-.24],[-1,0,0],[0,-.012,1.],[0,1,.012],7.72,6.42,pitch=.19,depth=.035,w=.30,at_=L_,maxlen=2.4)
    k.b('trim',(0,2.63,-.25),(7.76,.17,.03),.005,.5);k.b('trim',(0,2.56,6.19),(7.76,.17,.03),.005,.25);k.b('trim',(3.87,2.61,2.97),(.03,.17,6.44),.005,.25,copies=both)
    # two turning vents that pull the warm air out, a duct and the outdoor units of the air conditioning
    for x,z in((-2.2,1.7),(1.9,3.9)):
        k.d('galv',(x,2.70,z),[0,1,0],[(.24,0),(.20,.03),(.15,.05),(.15,.17)],20,.5)
        for i in range(16):
            a=i*2*PI/16;pt=[(x+math.sin(a+t*.7)*(.13+.09*math.sin(PI*(.12+.76*t))),2.87+.24*t,z+math.cos(a+t*.7)*(.13+.09*math.sin(PI*(.12+.76*t)))) for t in np.linspace(0,1,6)]
            k.tube(N,L_,'galv',pt,.02,4,flat=(.026,.004),weight=.35)
        k.disc('galv',(x,3.10,z),[0,1,0],.10,.02,16,w=.5)
    for x in(-1.0,.35):
        k.b('white',(x,3.02,4.6),(.92,.62,.36),.02,.55);k.b('galv',(x,2.71,4.6),(.96,.05,.42),.006,.3)
        k.disc('dark',(x-.14,3.02,4.418),[0,0,-1],.24,.006,28,w=.6)
        for r in(.06,.12,.18,.235): k.t('grey',[(x-.14+r*math.cos(t),3.02+r*math.sin(t),4.405) for t in np.linspace(0,2*PI,25)],.005,4,w=.4,caps=False)
        k.t('rubber',[(x+.40,2.85,4.75),(x+.62,2.80,4.75),(x+.62,2.70,5.2)],.022,8,.05,.4)
def readers(k):
    # card reader with a rain hood, cable pipe up the wall; a bulkhead lamp above each
    k.b('dark',(1.42,1.13,-.135),(.13,.23,.06),.012,1.3,copies=both);k.b('screen',(1.42,1.165,-.167),(.085,.10,.004),.002,1.3,copies=both);k.b('steel',(1.42,1.262,-.155),(.16,.012,.12),.003,1.,R=rx(.18),copies=both)
    for i in range(6): k.b('grey',(1.395+(i%2)*.05,1.085-(i//2)*.022,-.167),(.032,.013,.005),.002,1.,copies=both)
    k.t('galv',[(1.42,1.245,-.115),(1.42,1.98,-.115),(1.25,2.06,-.115)],.011,8,.05,.8,copies=both)
    k.b('dark',(1.42,1.80,-.13),(.25,.12,.05),.012,1.,copies=both);k.b('lamp',(1.42,1.80,-.165),(.20,.075,.03),.014,1.,copies=both)
    for y in(1.78,1.82): k.t('dark',[(1.31,y,-.15),(1.31,y,-.19),(1.53,y,-.19),(1.53,y,-.15)],.004,5,.02,.7,copies=both)
def bollards(k):
    for sg in(1,-1):
        x,z=sg*1.36,-.72;k.d('yellow',(x,.0,z),[0,1,0],[(.057,.0),(.057,.60),(.050,.635),(.028,.655),(0,.66)],24,1.1);k.disc('galv',(x,.004,z),[0,1,0],.115,.012,24,.003,1.);bolts(k,'steel',[(x+.088*math.cos(a),.016,z+.088*math.sin(a)) for a in(.8,2.37,3.94,5.51)],[0,1,0],.01,.008)
        for y in(.36,.49): k.d('rubber',(x,y,z),[0,1,0],[(.0585,0),(.0585,.055)],24,.9)
def mat_and_path(k):
    # concrete path in three pours, a foot grating in its frame, and a brush for the boots
    for i,(a,b) in enumerate(((-1.83,-.98),(-.975,-.36),(-.355,-.10))): k.b('slab',(0,-.030,(a+b)/2),(2.46,.066,b-a-.008),.007,.85)
    k.b('galv',(0,.012,-.60),(1.36,.022,.030),.002,.8,copies=many(N,[(0,0,-.20),(0,0,.20)]));k.b('galv',(.67,.012,-.60),(.03,.022,.40),.002,.8,copies=both)
    k.b('ink',(0,.004,-.60),(1.32,.004,.40),0,.3);k.b('galv',(0,.013,-.60),(1.32,.017,.006),0,.5,copies=many(N,[(0,0,-.175+i*.0318) for i in range(12)]));k.b('galv',(0,.012,-.60),(.006,.013,.38),0,.5,copies=many(N,[(-.6+i*.1,0,0) for i in range(13)]))
def reception(k):
    # under the sign, sample side: a steel bench with two cool boxes and a crate of bottles
    x0=2.62;y=.62;z=-.40
    k.b('steel',(x0,y,z),(1.24,.03,.44),.006,1.1);k.b('steel',(x0,y-.03,z-.21),(1.24,.05,.012),.003,.8);k.b('steel',(x0,.16,z),(1.16,.02,.36),.004,.7)
    for a in(-.57,.57):
        for c in(-.18,.18): k.b('steel',(x0+a,.31,z+c),(.032,.60,.032),.004,.9);k.disc('rubber',(x0+a,.0,z+c),[0,1,0],.026,.014,12)
    for x,m in((x0-.36,'cabblue'),(x0+.09,'cabblue')):
        k.b(m,(x,y+.13,z),(.38,.23,.28),.022,1.2);k.b('white',(x,y+.268,z),(.40,.055,.30),.018,1.2);k.t('steel',[(x-.13,y+.20,z-.15),(x-.13,y+.24,z-.185),(x+.13,y+.24,z-.185),(x+.13,y+.20,z-.15)],.007,8,.02,.9);k.b('board',(x,y+.10,z-.143),(.17,.10,.004),.001,1.4);k.b('ink',(x-.02,y+.12,z-.1455),(.10,.012,.002),0,1.2);k.b('ink',(x-.035,y+.095,z-.1455),(.07,.008,.002),0,1.2);k.b('red',(x,y+.066,z-.1455),(.15,.012,.002),0,1.2)
    k.b('grey',(x0+.46,y+.035,z),(.25,.04,.30),.006,.9)
    for i in range(6):
        c=(x0+.39+(i%2)*.13,y+.055,z-.09+(i//2)*.09);k.d('amberg',c,[0,1,0],[(0,0),(.034,.0),(.036,.006),(.036,.095),(.030,.115),(.016,.128),(.016,.150)],16,1.1);k.d('board',V(c)+[0,.146,0],[0,1,0],[(.0195,0),(.0195,.026),(0,.027)],14,1.);k.d('board',V(c)+[0,.030,0],[0,1,0],[(.0366,0),(.0366,.045)],16,1.)
    # crates below
    for x in(x0-.30,x0+.28): k.b('cat',(x,.27,z),(.44,.19,.30),.012,.8);k.b('ink',(x,.31,z-.151),(.13,.035,.003),0,.8)
def washside(k):
    # the other side: extinguisher, boot tap with hose and basin, outdoor unit on brackets
    x=-1.82;k.d('red',(x,.42,-.21),[0,1,0],[(0,0),(.060,.0),(.068,.012),(.068,.36),(.054,.41),(.026,.435),(.022,.47)],24,1.3);k.b('steel',(x,.905,-.21),(.035,.03,.10),.004,1.);k.t('dark',[(x,.93,-.17),(x,.96,-.27)],.008,6);k.t('rubber',[(x+.02,.90,-.22),(x+.10,.86,-.24),(x+.105,.62,-.235),(x+.09,.52,-.235)],.010,8,.05);k.b('dark',(x,.62,-.12),(.09,.04,.06),.004,.8);k.d('board',(x,.56,-.21),[0,1,0],[(.0688,0),(.0688,.13)],24,1.3)
    k.b('red',(x,1.25,-.103),(.17,.24,.006),.002,1.2);k.b('board',(x,1.285,-.107),(.045,.09,.003),.001,1.2);k.b('board',(x,1.19,-.107),(.11,.014,.003),0,1.2);k.b('board',(x,1.165,-.107),(.08,.010,.003),0,1.2)
    x=-2.36;k.b('slab',(x,.10,-.36),(.52,.20,.46),.014,.9);k.b('ink',(x,.201,-.36),(.40,.004,.34),0,.6);k.b('galv',(x,.204,-.36),(.40,.012,.007),0,.6,copies=many(N,[(0,0,-.15+i*.03) for i in range(11)]))
    k.t('galv',[(x,.12,-.12),(x,.78,-.12),(x,.78,-.23)],.013,10,.03);k.d('brass',(x,.78,-.22),[0,0,-1],[(.018,0),(.022,.02),(.018,.06),(.012,.075)],14);k.t('brass',[(x,.775,-.285),(x,.735,-.30)],.011,10);k.wheel_(x,.835,-.255)
    Q=[];
    for i in range(61): a=i/60*2*PI*3.2;Q.append((x+.26+.115*math.cos(a),.60+.115*math.sin(a),-.15-.0011*i))
    k.t('green',Q,.011,7,w=.7);k.t('green',[(x,.735,-.30),(x+.06,.63,-.31),(x+.17,.52,-.24),(x+.26,.485,-.17)],.011,7,.06,.8);k.b('galv',(x+.26,.70,-.15),(.16,.02,.09),.004,.8)
    x=-3.0;k.b('white',(x,1.62,-.31),(.76,.54,.28),.02,1.);k.disc('dark',(x-.12,1.62,-.4505),[0,0,-1],.21,.004,32)
    for r in(.035,.075,.115,.155,.195): k.t('grey',[(x-.12+r*math.cos(t),1.62+r*math.sin(t),-.462) for t in np.linspace(0,2*PI,29)],.0035,4,w=.5,caps=False)
    for i in range(4): a=i*PI/4;k.t('grey',[(x-.12+.2*math.cos(a),1.62+.2*math.sin(a),-.459),(x-.12-.2*math.cos(a),1.62-.2*math.sin(a),-.459)],.004,4,w=.5)
    for i in range(9): k.b('grey',(x+.25,1.45+i*.042,-.452),(.16,.007,.006),0,.6)
    for a in(-.28,.28): k.b('galv',(x+a,1.335,-.27),(.035,.03,.36),.003,.7);k.b('galv',(x+a,1.22,-.105),(.035,.26,.014),.003,.7);k.t('galv',[(x+a,1.12,-.115),(x+a,1.32,-.40)],.009,6,w=.6)
    k.t('white',[(x+.38,1.46,-.27),(x+.47,1.46,-.27),(x+.47,1.46,-.14),(x+.47,2.38,-.14)],.024,10,.05,.7);k.t('hdpe',[(x-.10,1.35,-.25),(x-.10,1.25,-.14),(x-.10,.16,-.14)],.011,8,.04,.6)
def wheel_(k,x,y,z):
    k.t('red',[(x+.034*math.cos(t),y,z+.034*math.sin(t)) for t in np.linspace(0,2*PI,17)],.006,6,caps=False);k.t('red',[(x-.034,y,z),(x+.034,y,z)],.005,5);k.t('brass',[(x,y-.05,z),(x,y,z)],.007,7)
M_.wheel_=wheel_
def build():
    k=M_();front(k);canopy(k);roof(k);readers(k);bollards(k);mat_and_path(k);reception(k);washside(k);return k
SHOW=None;AO=.45;GROUND=[-.012];FILL=(.05,.17,.17,1)
def finishes():
    m=pond.finishes();Y=lambda n,c,s=(.3,.05),**q:painted(n,c,soil=s,**q)
    m.update(clad=Y('clad','#2f8480',(.50,.16),gloss=.42,wear=1.35),trim=Y('trim','#d5dcd5',(.30,.10),gloss=.36,wear=.8,rusty=.5),dark=Y('dark','#1f3238',None,gloss=.38,wear=.6),frame=Y('frame','#24474c',None,gloss=.40,wear=1.1),roofing=Y('roofing','#7f9296',None,gloss=.45,wear=1.7),brass=metalm('brass','#c49a45',.28),amberg=plain('amberg','#7a4212',.12))
    return m
VIEW=dict(front=((0.3,1.7,-5.6),(0,1.2,0),30),left=((-1.4,1.5,-3.0),(-2.5,.9,0),30),right=((1.4,1.5,-3.0),(2.6,.9,0),30),top=((3.5,7,-8.5),(0,1.6,1.5),32),close=((.6,1.5,-2.0),(1.5,1.0,-.1),32))
if __name__=='__main__':
    import collections;k=build();n=collections.Counter()
    for p in k.p:
        for nd,_ in p['copies']: n[p['mat']]+=len(p['T'])
    print(sum(n.values()),'tris',len(k.p),n.most_common(12))

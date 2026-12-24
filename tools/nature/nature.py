# Palm trunk, fruit bunches, stones, cattle, birds, fish and the owl box. Each part stands at its own origin; SHOW moves them apart only while the pictures are made.
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from parts import *
from sdf import *
from finishes import *
N='N';H=2.7
def radius(y): return .172+.045*math.exp(-y*4.2)+.014*(1-y/H)
def lean(y): return .035*math.sin(y*.9)
def trunk(k):
    ys=np.r_[np.linspace(0,.5,8),np.linspace(.62,H,16)];A=np.linspace(0,2*PI,19)
    P=[[[math.sin(a)*(r:=radius(y)*(1+.035*math.sin(a*3+y*4)))+lean(y),y,math.cos(a)*r] for a in A] for y in ys];Nn=[[[math.sin(a),0,math.cos(a)] for a in A] for y in ys]
    k.grid('trunk',N,'bark',P,Nn,A*.19,ys,1.3)
    k.lathe('trunk',N,'bark',[(.176,0),(.12,.11),(.05,.15),(0,.16)],seg=14,smooth=True,at=(lean(H),H,0),weight=.7)
    # old frond bases climb the trunk in a spiral: broad at the foot, cut flat at the end
    R=np.random.default_rng(4);kinds=6;n=76;cop=[[] for _ in range(kinds)]
    for i in range(n):
        f=i/n;y=.42+f**.92*(H-.40);a=i*2.39996+R.normal()*.05;sc=(.80+.32*R.random())*(.86+.24*f);out=-.30-.30*f+R.normal()*.06;r=radius(min(H,y))*.90
        if i<9 and R.random()<.45: continue
        M=np.eye(4);M[:3,:3]=ry(a)@rx(-out*1.)*sc;M[:3,3]=(math.sin(a)*r+lean(y),y,math.cos(a)*r);cop[i%kinds].append(('trunk',M))
    for j in range(kinds):
        w0,w1,h,d=.078+.012*R.random(),.043+.012*R.random(),.17+.07*R.random(),.046+.012*R.random();cut=.018+.018*R.random();sk=R.normal()*.010
        # outline of five points round the outside, at the foot, in the middle and at the cut
        ring=lambda w,z0,z1,y,s=0:[(-w,y,z0),(-w*.72+s,y,z1*.80),(s,y,z1),(w*.72+s,y,z1*.80),(w,y,z0)]
        rows=[ring(w0*.72,-.03,.012,-.02),ring(w0,-.03,d*.72,.035),ring((w0+w1)/2,-.02,d,h*.55,sk*.5),ring(w1,-.004,d*.96,h,sk)];rows[3]=[(x,y+cut*(z/d-.5),z) for x,y,z in rows[3]]
        P=np.array(rows,float);Nn=np.zeros_like(P)
        for r_ in range(4):
            for q in range(5): Nn[r_,q]=(P[r_,q][0]/w0*1.1,.18,.35+P[r_,q][2]/d)
        k.grid('trunk',N,'boot',P,Nn,[0,.045,.09,.135,.18],[0,.055,.13,h+.02],1.35,cop[j])
        c=P[3];m=c.mean(0);k.add('trunk',N,'bootcut',[m]+list(c),[[0,.9,.3]]*6,[[.05,.05]]+[[.05+p[0],.02+p[2]+.01] for p in c],[[0,1,2],[0,2,3],[0,3,4],[0,4,5],[0,5,1]],(.12,.09),1.3,cop[j])
def bunch(k,node,mat):
    R=np.random.default_rng(2 if mat=='ripe' else 3);d=R.normal(size=(150,3));d/=np.linalg.norm(d,axis=1)[:,None];ca=np.cos(np.linspace(0,1,9))
    base=ell((0,0,0),(.108,.135,.098))
    def f(p):
        v=base(p);q=p/np.array([.108,.135,.098]);l=np.maximum(1e-6,np.linalg.norm(q,axis=-1));u=q/l[...,None];c=np.max(u@d.T,axis=-1);return v-.013*np.sqrt(np.clip((c-.965)/.035,0,1))
    f.box=(np.array([-.13,-.16,-.12]),np.array([.13,.16,.12]));organic(k,node,N,mat,f,.0042,520 if mat=='ripe' else 460,.42)
def stones(k):
    R=np.random.default_rng(9)
    for i,(sx,sy,sz) in enumerate(((1,.62,.8),(.85,.72,1),(1.1,.5,.72))):
        base=ell((0,0,0),(sx,sy,sz));pl=[(v/np.linalg.norm(v),o) for v,o in ((R.normal(size=3),.55+.22*R.random()) for _ in range(9))]
        def f(p,base=base,pl=pl):
            v=base(p)
            for n,o in pl:
                e=p@n-o*(abs(n)@np.array([sx,sy,sz]))*.86;h=np.clip(.5+.5*(v-e)/.13,0,1);v=np.where(True,e*(1-h)+v*h+.13*h*(1-h),v)
            return v+.02*np.sin(p[...,0]*5+i)*np.sin(p[...,2]*6)
        f.box=base.box;organic(k,'rock'+'ABC'[i],N,'rock',f,.05,170,.42)
def cow(k):
    b=[ell((0,.61,.03),(.178,.205,.44)),ell((0,.585,-.25),(.158,.225,.19)),ell((0,.655,.31),(.168,.175,.19)),ell((0,.52,.06),(.172,.165,.30)),ell((0,.815,-.24),(.052,.07,.115)),ell((0,.795,.22),(.055,.035,.22)),ell((0,.47,-.24),(.07,.09,.14))]
    for s in(1,-1): b+=[ell((s*.105,.765,.27),(.034,.030,.06)),ell((s*.115,.62,-.29),(.062,.17,.10)),ell((s*.115,.56,.35),(.062,.165,.125))]
    b+=chain([(0,.70,-.33),(0,.745,-.50),(0,.765,-.62)],[.120,.092,.078]);body=smooth([smooth(b,.055),ell((0,.555,-.44),(.013,.10,.15)),ell((0,.485,-.36),(.013,.06,.10))],.028)
    hd=[cap((0,.775,-.635),(0,.685,-.80),.074,.054),ell((0,.80,-.655),(.066,.05,.07)),ell((0,.652,-.835),(.057,.045,.045)),ell((0,.70,-.735),(.05,.06,.09))]
    for s in(1,-1): hd+=[ell((s*.052,.783,-.695),(.022,.018,.026)),ell((s*.024,.668,-.868),(.018,.015,.012))]
    legs=[]
    for s in(1,-1):
        legs+=[smooth(chain([(s*.108,.52,-.29),(s*.108,.285,-.295),(s*.108,.05,-.297)],[.064,.034,.0255])+[ell((s*.108,.275,-.298),(.036,.045,.038)),ell((s*.108,.075,-.292),(.031,.026,.032))],.022),
               smooth(chain([(s*.115,.50,.37),(s*.113,.315,.425),(s*.113,.05,.380)],[.082,.040,.0265])+[ell((s*.113,.30,.432),(.031,.05,.036)),ell((s*.113,.075,.383),(.031,.026,.032))],.022)]
    ears=[]
    for s in(1,-1):
        c,q=math.cos(.45),math.sin(.45);ears.append(ell((s*.115,.782,-.618),(.062,.030,.013),np.array([[c,s*q,0],[-s*q,c,0],[0,0,1]]).T))
    tail=smooth(chain([(0,.775,.44),(0,.70,.505),(0,.50,.52),(0,.34,.515)],[.026,.019,.013,.010]),.02)
    full=smooth([body,smooth(hd,.034)]+legs+ears+[tail],.032);organic(k,'cow',N,'coat',full,.0115,3100,1.5,1.3)
    organic(k,'cow',N,'coat2',smooth([ell((0,.29,.515),(.024,.075,.022)),ell((0,.235,.515),(.013,.045,.012))],.02),.009,90,.16,.7)
    for s in(1,-1):
        organic(k,'cow',N,'horn',smooth(chain([(s*.045,.835,-.632),(s*.092,.875,-.632),(s*.108,.925,-.645)],[.0165,.0125,.005]),.01),.0055,80,.10)
        organic(k,'cow',N,'eye',ell((s*.0665,.768,-.706),(.0115,.0135,.0135)),.005,40,.05)
        for z,x in((-.297,.108),(.378,.113)): k.lathe('cow',N,'hoof',[(.0415,0),(.0405,.012),(.031,.052),(.024,.060)],seg=10,at=(s*x,0,z-.006),scale=(.92,1,1.12),weight=.8)
def birds(k):
    body=smooth([ell((0,.205,.01),(.044,.050,.088),rx(.42)),ell((0,.170,.092),(.020,.012,.055),rx(.25)),ell((0,.236,-.055),(.024,.026,.030))]+[cap((s*.02,.165,.012),(s*.02,.128,.014),.014,.006) for s in(1,-1)],.022);organic(k,'egret',N,'plume',body,.0052,520,.34,1.2)
    for s in(1,-1):
        k.tube('egret',N,'shank',[(s*.02,.14,.013),(s*.02,.078,.020),(s*.02,.006,.008)],.0036,5,weight=.7)
        for a in(-.6,0,.6,3.14): k.tube('egret',N,'shank',[(s*.02,.006,.008),(s*.02+math.sin(a)*.032,.003,.008-math.cos(a)*.036)],.0024,3,weight=.5)
    neck=smooth(chain([(0,-.012,.012),(0,.028,-.022),(0,.060,-.008),(0,.092,-.012)],[.020,.0125,.0105,.011])+[ell((0,.104,-.024),(.0155,.0155,.024))],.012);organic(k,'egretneck',N,'plume',neck,.0040,260,.17,1.2)
    k.lathe('egretneck',N,'beak',[(.0075,0),(.0052,.025),(0,.058)],seg=7,smooth=True,M=place((0,.100,-.044),(0,-.10,-1)),weight=.8)
    for s in(1,-1): organic(k,'egretneck',N,'eye',ell((s*.0128,.108,-.031),(.0032,.0036,.0036)),.0016,20,.014)
    fly=smooth([ell((0,0,0),(.030,.028,.10)),ell((0,.012,-.085),(.018,.02,.035)),ell((0,-.002,.115),(.022,.008,.045))],.03);organic(k,'birdbody',N,'plume',fly,.0065,200,.24)
    k.lathe('birdbody',N,'beak',[(.007,0),(.004,.02),(0,.05)],seg=5,smooth=True,M=place((0,.012,-.112),(0,-.05,-1)),weight=.7);k.tube('birdbody',N,'shank',[(0,-.012,.09),(0,-.010,.20)],.004,4,weight=.6)
    # one wing, hinged at x=0
    xs=np.linspace(0,.36,8);ch=lambda t:.115*(1-t**2.6)**.5*(1-.15*t)+.004;P=[];Nn=[]
    for sg in(0,): 
        rows=[[(x,.028*math.sin(x/.36*2.4)-.004*0,-.045+.05*(x/.36)**2+ch(x/.36)*v) for x in xs] for v in(0,.35,.7,1)];P=np.array(rows);k.grid('wing',N,'wingtop',P,np.tile([0,1,0.],(4,8,1)),xs,[0,.04,.08,.115],1.1);k.grid('wing',N,'wingtop',P-[0,.002,0],np.tile([0,-1,0.],(4,8,1)),xs,[0,.04,.08,.115],.8)
    fish=smooth([ell((0,0,0),(.045,.075,.20)),ell((0,0,-.13),(.035,.05,.09))],.03);organic(k,'fish',N,'scales',fish,.012,260,.42)
    for pts,nm in(([(0,.0,.17),(0,.085,.27),(0,.045,.245),(0,0,.235),(0,-.045,.245),(0,-.085,.27)],'t'),([(0,.06,-.06),(0,.125,-.01),(0,.115,.06),(0,.05,.11)],'d')):
        for sg in(1,-1): V=np.array(pts,float)+[sg*.0015,0,0];k.add('fish',N,'scales',V,[[sg,0,0]]*len(V),(V[:,[2,1]]-V[:,[2,1]].min(0)),[[0,i,i+1] for i in range(1,len(V)-1)],tuple(np.ptp(V[:,[2,1]],axis=0)+1e-3),.9)
def owlbox(k):
    n='owlbox';k.box(n,N,'timber',(0,1.18,0),(.075,2.36,.075),.008,weight=.8);w=.34;h=.30;d=.36;y=2.5;t=.022
    for s in(1,-1): k.box(n,N,'timber',(s*(w/2-t/2),y,0),(t,h,d),.004)
    k.box(n,N,'timber',(0,y,d/2-t/2),(w-2*t,h,t),.004);k.box(n,N,'timber',(0,y-h/2+t/2,0),(w-2*t,t,d-t),.004)
    for a in range(24):   # front with a round door
        q=[a*PI/12,(a+1)*PI/12];r=.072;sq=lambda g:(np.array([math.sin(g),math.cos(g)])/max(abs(math.sin(g)),abs(math.cos(g))))*[w/2-t,h/2];I=[np.array([math.sin(g),math.cos(g)])*r for g in q];O=[sq(g) for g in q];V=[I[0],I[1],O[1],O[0]]
        k.add(n,N,'timber',[(v[0],y+v[1],-d/2+.002) for v in V],[[0,0,-1]]*4,[(v[0]+w/2,v[1]+h/2) for v in V],[[0,1,2],[0,2,3]],(w,h),.25 if a else 1.);k.add(n,N,'timber',[(I[0][0],y+I[0][1],-d/2),(I[1][0],y+I[1][1],-d/2),(I[1][0],y+I[1][1],-d/2+t),(I[0][0],y+I[0][1],-d/2+t)],[[-I[0][0],-I[0][1],0]]*4,[(0,0),(.02,0),(.02,t),(0,t)],[[0,1,2],[0,2,3]],(.02,t),.6)
    k.box(n,N,'inside',(0,y,d/2-t-.004),(w-2*t,h-2*t,.004),weight=.2);k.box(n,N,'timber',(0,y-h/2-.012,-d/2-.05),(w,.02,.12),.004)
    for s in(1,-1): k.sheet(n,'zinc',(s*.0,y+h/2+.105,-d/2-.055),(0,0,1),(s*.235,-.105,0),(s*.4,.9,0),d+.11,1.,.055,.010,w=.5,both=True,at_=N)
    for z in(-d/2+.003,d/2-.003):k.add(n,N,'timber',[(-w/2,y+h/2,z),(w/2,y+h/2,z),(0,y+h/2+.09,z)],[[0,0,1 if z>0 else -1]]*3,[(0,0),(w,0),(w/2,.09)],[[0,1,2]],(w,.09))
    k.box(n,N,'galv',(0,1.05,0),(.082,.10,.082),.002);k.box(n,N,'galv',(0,y-h/2-.05,0),(.10,.06,.10),.004)
    hd=smooth([ell((0,0,0),(.056,.054,.046)),ell((0,-.055,.012),(.052,.05,.045))],.03);organic(k,'owl',N,'owlf',hd,.0058,320,.24,1.2)
    for s in(1,-1): organic(k,'owl',N,'eye',ell((s*.019,.004,-.0445),(.008,.009,.005)),.0032,30,.03)
    k.lathe('owl',N,'horn',[(.005,0),(0,.017)],seg=6,smooth=True,M=place((0,-.010,-.048),(0,-.8,-.5)),weight=.8)
def build():
    k=P();trunk(k);bunch(k,'ripe','ripe');bunch(k,'unripe','unripe');stones(k);cow(k);birds(k);owlbox(k)
    k.tube('stalk',N,'stalk',[(-.72,0,0),(-.2,.012,.01),(.3,.004,-.012),(.75,.0,.0)],.02,7,caps=True,weight=.9)
    return k
SHOW=dict(trunk=(0,0,0),ripe=(1.2,.2,0),unripe=(1.6,.2,0),rockA=(3.2,.3,0),rockB=(6,.3,0),rockC=(9,.3,0),cow=(12,0,0),egret=(14,0,0),egretneck=(14.6,.4,0),birdbody=(15.2,.6,0),wing=(15.8,.6,0),fish=(16.8,.6,0),owlbox=(18.2,0,0),owl=(19.4,.6,0),stalk=(21,.03,0))
def finishes():
    import mats
    m={}
    def bark():
        g=G('bark');n=g.noise(5,8,.65,(1,1,.35),seed=1);f=g.noise(46,4,.6,(1,1,.10),seed=2,dist=.6);col=g.mix(g.step(n,.3,.7),hexc('#4a3f33'),hexc('#7d6d58'));col=g.mix(g.mul(g.step(f,.52,.68),.7),col,hexc('#2c241c'));col=g.mix(g.mul(g.step(g.noise(3.2,7,.7,seed=3),.52,.66),.55),col,hexc('#5b6b3c'));col=g.mix(g.mul(g.step(g.noise(8,6,.7,seed=4),.62,.7),.5),col,hexc('#a7a793'))
        col=g.mix(g.mul(g.crease(.09),.8),col,(.012,.010,.007));col=g.mix(g.mul(g.step(g.add(g.z,g.mul(n,.25)),.42,.10),.6),col,hexc('#5a3c26'));return g.done(col,.95,0.,g.add(g.mul(f,1.),g.mul(n,.6)),.012)
    def boot(cut=False):
        g=G('bootcut' if cut else 'boot');n=g.noise(9,7,.65,(1,1,.3),seed=11);f=g.noise(70,3,.6,(1,1,.07),seed=12,dist=.4);a,b=('#6b5a44','#a08c6c') if cut else('#574836','#8f7c62');col=g.mix(g.step(n,.3,.7),hexc(a),hexc(b));col=g.mix(g.mul(g.step(f,.5,.66),.6),col,hexc('#2e251b'));col=g.mix(g.mul(g.step(g.noise(4,7,.7,seed=13),.55,.68),.45),col,hexc('#66763f'));col=g.mix(g.mul(g.crease(.07),.85),col,(.012,.010,.007));e=g.edge(.007);col=g.mix(g.mul(e,.35),col,hexc('#bfae8e'));return g.done(col,.93,0.,g.mul(f,1.),.006)
    def fruit(name,c1,c2,tip):
        g=G(name);d=g.voro(42,'F1',rnd=.55);n=g.noise(9,5,.6,seed=21);col=g.mix(g.step(n,.3,.7),hexc(c1),hexc(c2));col=g.mix(g.step(d,.16,.02),col,hexc(tip));col=g.mix(g.step(d,.38,.62),col,(.010,.006,.004));col=g.mix(g.mul(g.crease(.03),.85),col,(.010,.006,.004));return g.done(col,g.add(.30,g.mul(n,.2)),0.,g.mul(d,-1.6),.012)
    def rock():
        g=G('rock');n=g.noise(1.1,9,.66,seed=31);v=g.noise(2.6,8,.7,seed=32);col=g.mix(g.step(n,.3,.7),hexc('#77736a'),hexc('#a9a294'));col=g.mix(g.mul(g.step(v,.5,.7),.6),col,hexc('#58534a'));col=g.mix(g.mul(g.step(g.noise(1.4,8,.7,seed=33),.55,.66),.45),col,hexc('#6d7352'));col=g.mix(g.mul(g.step(g.noise(3,9,.75,seed=34),.62,.7),.5),col,hexc('#c9c5b8'));e=g.edge(.05);col=g.mix(g.mul(e,.3),col,hexc('#c6c0b0'));col=g.mix(g.mul(g.step(g.z,-.05,-.45),.7),col,hexc('#4a3a28'));return g.done(col,.93,0.,g.add(g.mul(v,1.),g.mul(g.noise(9,8,.7,seed=35),.35)),.07)
    def coat(dark_=False):
        g=G('coat2' if dark_ else 'coat')
        if dark_: f=g.noise(60,3,.6,(1,1,.06),seed=46);return g.done(g.mix(f,(.02,.015,.012),(.09,.06,.045)),.8,0.,f,.004)
        n=g.noise(3,6,.6,seed=41);h=g.noise(130,3,.6,(1,.22,.55),seed=42,dist=.4);col=g.mix(g.step(n,.3,.7),(.50,.48,.45),(.70,.68,.64));col=g.mix(g.mul(h,.30),col,(.30,.28,.26));low=g.step(g.z,.36,.10);col=g.mix(g.mul(low,.62),col,(.13,.11,.10));belly=g.mul(g.step(g.z,.48,.38),g.step(g.z,.30,.36));col=g.mix(g.mul(belly,.35),col,(.80,.76,.70))
        muz=g.step(g.y,.80,.855) if False else g.step(g.y,.785,.835);col=g.mix(g.mul(muz,.88),col,(.045,.035,.032));ring=g.mul(g.step(g.y,.745,.775),g.step(g.y,.805,.78));col=g.mix(g.mul(ring,.6),col,(.78,.74,.68));col=g.mix(g.mul(g.crease(.06),.65),col,(.10,.08,.07));dirt=g.mul(g.step(g.z,.26,.05),g.step(g.noise(14,6,.7,seed=43),.45,.62));col=g.mix(g.mul(dirt,.7),col,hexc('#5b3d28'));ro=g.fmix(muz,.82,.32);return g.done(col,ro,0.,g.add(g.mul(h,1.),g.mul(n,.5)),.0028)
    def plume(name='plume',c1='#e9e7de',c2='#fbfaf5',top=False):
        g=G(name);f=g.noise(80,3,.55,(1,.16,.6) if not top else(1.,.12,1.),seed=51,dist=.5);col=g.mix(g.step(f,.35,.65),hexc(c1),hexc(c2))
        if top: q=g.op('PINGPONG',g.mul(g.x,1.),.014);col=g.mix(g.mul(g.step(q,.003,.0),.5),col,hexc('#9d9a90'))
        col=g.mix(g.mul(g.crease(.02),.5),col,hexc('#8d8a80'));return g.done(col,.78,0.,f,.0012)
    def scales():
        g=G('scales');d=g.voro(46,'F1',(1,1,1),rnd=.35);col=g.mix(g.step(g.z,.64,.55),hexc('#4c5b52'),hexc('#c7ccc0'));col=g.mix(g.mul(g.step(d,.3,.7),.5),col,hexc('#39433e'));return g.done(col,.28,.15,g.mul(d,-.7),.006)
    def owlf():
        g=G('owlf');r=g.op('SQRT',g.add(g.op('POWER',g.add(g.x,-19.4),2.),g.op('POWER',g.add(g.z,-.6),2.)));face=g.mul(g.step(r,.048,.040),g.op('GREATER_THAN',g.y,.018));s=g.noise(70,4,.7,seed=61);col=g.mix(g.step(s,.42,.62),hexc('#c89a5c'),hexc('#8a7258'));col=g.mix(face,col,hexc('#f3ece0'));col=g.mix(g.mul(face,g.step(r,.036,.043)),col,hexc('#9a6d3e'));return g.done(col,.82,0.,s,.0012)
    P_=lambda n,c,**kw:mats.painted(n,c,soil=False,**kw)
    m=dict(bark=bark(),boot=boot(),bootcut=boot(True),ripe=fruit('ripe','#c2401a','#e2712a','#2a100a'),unripe=fruit('unripe','#1f1416','#4a2024','#8a3a1c'),rock=rock(),coat=coat(),coat2=coat(True),plume=plume(),wingtop=plume('wingtop','#d9d6cb','#f7f5ee',True),scales=scales(),owlf=owlf(),
     horn=plain('horn','#c9b78f',.4),eye=plain('eye','#0b0908',.08),hoof=plain('hoof','#2b2320',.55),beak=plain('beak','#e0a32c',.4),shank=plain('shank','#2c2a22',.6),timber=timber(),inside=plain('inside','#0c0906',.95),zinc=metalm('zinc','#a9b3b5',.42,spangle=True),galv=metalm('galv','#b4babb',.36,spangle=True),
     stalk=stalk());return m
def stalk():
    g=G('stalk');n=g.noise(6,6,.6,(.3,1,1),seed=71);f=g.noise(60,3,.6,(.06,1,1),seed=72);col=g.mix(g.step(n,.3,.7),hexc('#6a5433'),hexc('#a08a5a'));col=g.mix(g.mul(g.step(f,.5,.7),.5),col,hexc('#3b2d1c'));return g.done(col,.92,0.,f,.004)

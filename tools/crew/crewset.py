# The crew: clothes that were laid over a body and left to fall, plus head, helmet, boots and gear.
# Every part stands in the rest pose of the rig (metres from the pelvis joint; the head and its gear from the head joint).
# hi: the fine shape the pictures are taken from. lo: the light shape the page draws.
from scene import *
from body import *
import finishes_crew as F
CHEST=.36
def load_cloth(n): d=np.load(os.path.join(HERE,'bake','cloth-'+n+'.npz'));return d['P'].astype(float),d['Q']
class Part:
    def __init__(s,name,mat,V,F_,rest=None,tris=1000,far=250,w=1.,cage=.006,keep=False): s.name,s.mat,s.V,s.F,s.rest,s.tris,s.far,s.w,s.cage,s.keep=name,mat,np.asarray(V,float),[tuple(map(int,q)) for q in F_],(np.asarray(V if rest is None else rest,float)),tris,far,w,cage,keep
def grid(P,closed=False):   # rows x columns of points -> verts, quads
    P=np.asarray(P,float);r,c=P.shape[:2];i=np.arange(r*c).reshape(r,c);j=np.roll(i,-1,1) if closed else i[:,1:];i_=i if closed else i[:,:-1];return P.reshape(-1,3),np.stack([i_[:-1],j[:-1],j[1:],i_[1:]],-1).reshape(-1,4)
def joinv(L):
    V=[];Q=[];n=0
    for v,q in L: V.append(v);Q+=[tuple(int(a)+n for a in x) for x in q];n+=len(v)
    return np.concatenate(V),Q
def hem(V,Q,n=14):   # a cut edge runs smooth instead of in steps
    Q=np.asarray(Q);e=np.concatenate([Q[:,[i,(i+1)%Q.shape[1]]] for i in range(Q.shape[1])]);k=np.sort(e,1);u,c=np.unique(k,axis=0,return_counts=True);b=u[c==1];b=np.concatenate([b,b[:,::-1]]);m=np.bincount(b[:,0],minlength=len(V));on=m>0;V=V.copy()
    for _ in range(n):
        a=np.stack([np.bincount(b[:,0],V[b[:,1],i],len(V)) for i in range(3)],-1)/np.maximum(1,m)[:,None];V[on]+=(a[on]-V[on])*.5
    return even(V,Q,3,.5,np.where(on,0.,np.bincount(e[:,0],on[e[:,1]],len(V))>0))
def sdf(f,voxel): return raw(f,voxel)
def boxf(c,h,r=.002,R=None):   # rounded box
    c=np.array(c,float);h=np.array(h,float)-r
    def f(p):
        q=p-c
        if R is not None:q=q@R
        q=np.abs(q)-h;return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
    m=np.linalg.norm(h)+r;f.box=(c-m,c+m);return f
def cut(f,g,k=.002):   # f without g
    def h(p):
        a=f(p);b=-g(p);t=np.clip(.5+.5*(a-b)/k,0,1);return b*(1-t)+a*t+k*t*(1-t)
    h.box=f.box;return h
def both(f,g,k=.002):  # what f and g share
    def h(p):
        a=f(p);b=g(p);t=np.clip(.5+.5*(a-b)/k,0,1);return b*(1-t)+a*t+k*t*(1-t)
    h.box=f.box;return h
def tubev(path,r,seg=10,flat=None,closed=False):
    q=np.array(path,float);t=np.gradient(q,axis=0);t/=np.linalg.norm(t,axis=1)[:,None];x=np.cross([0,1,.02],t[0]);x/=np.linalg.norm(x);rows=[];a=np.arange(seg)*2*PI/seg;rx,ry=(r,r) if flat is None else flat
    for p,d in zip(q,t):
        x=x-d*(x@d);x/=np.linalg.norm(x);y=np.cross(d,x);rows.append([p+x*math.cos(k)*rx+y*math.sin(k)*ry for k in a])
    v,f=grid(rows,True);n=len(v);v=np.concatenate([v,q[:1],q[-1:]]);f=[tuple(x) for x in f]+[(n,(k+1)%seg,k) for k in range(seg)]+[(n+1,n-seg+k,n-seg+(k+1)%seg) for k in range(seg)];return v,f
g3=lambda x,c,w:np.exp(-(((x-c)/w)**2))
# ---- head: the same planes as the first face, so eyes, lids, lips and brows still fit, with much finer relief
ROWS=np.array([(-10,27,34,-29),(-4,43,51,-27),(3,51,62,-21),(12,58,67,-18),(23,67,72,-15),(32,72,75,-14),(39,74,77,-12),(46,76,79,-11),(54,79,81,-10),(60,81,82,-9),(64,82,84,-8),(69,83,85,-7),(74,84,86,-6),(82,85,87,-5),(91,86,89,-3),(100,86,89,-2),(109,86,89,-1),(119,87,91,0),(128,87,92,0),(143,85,91,1),(162,78,82,3),(185,42,48,0)],float)
def head(nu,nv):
    y=np.r_[np.linspace(-10,150,nv-6),np.linspace(156,185,6)];k=np.ones(5)/5
    def curve(c):
        d=np.interp(np.linspace(-10,185,400),ROWS[:,0],ROWS[:,c]);e=np.pad(d,12,mode='edge');s=np.convolve(e,np.hanning(23)/np.hanning(23).sum(),'same')[12:-12];return np.interp(y,np.linspace(-10,185,400),s)
    rx,rz,z0=curve(1),curve(2),curve(3)
    # more columns where the face looks out
    u=np.linspace(-1,1,nu);a=PI*(.55*u+.45*u**3);sn,cs=np.sin(a),np.cos(a);X=rx[:,None]*sn;Z=z0[:,None]-rz[:,None]*cs;Y=np.repeat(y[:,None],nu,1);A=np.abs(X);b=lambda cx,cy,wx,wy:np.exp(-((A-cx)/wx)**2-((Y-cy)/wy)**2);f=np.clip((cs-.05)/.25,0,1);f=f*f*(3-2*f)
    d=5.7*b(34,101,21,13)-4*b(34,120,31,9)-7*b(48,77,23,14)-3*b(21,43,25,12)-10*b(0,94,10,25)-15*b(0,68,12,11)-6*b(12,64,7,6)-3*b(0,14,22,11)-2*b(7,51,4,9)+2*b(23,41,5,7)
    # finer: wings and tip of the nose, groove below it, folds beside it, bags under the eyes, chin crease
    d+=1.6*b(17.5,63,2.2,7)+1.5*b(0,52,2.1,6)-.9*b(3.2,52,1.6,6)+1.5*np.exp(-((A-(20+(66-Y)*.42))/2.4)**2)*np.clip((70-Y)/8,0,1)*np.clip((Y-40)/8,0,1)+.8*np.exp(-((Y-(85.5+((A-34)/18)**2*5))/1.5)**2)*np.exp(-((A-33)/14)**2)+1.1*b(0,26,14,2.6)-1.0*b(0,58,5,3)+.7*b(5,73,2,4)
    d+=.35*np.exp(-((Y-137)/1.0)**2)*b(0,137,34,9)+.3*np.exp(-((Y-131)/.9)**2)*b(0,131,30,9)+.35*np.exp(-((A-66)/1.2)**2)*b(66,98,9,9)
    P=np.stack([X,Y,Z+d*f],-1)/1000;return P
def ear(s):
    c=np.array([.094*s,.0865,.003]);R=ry(s*.38)@rx(-.12)
    outer=ell((0,0,0),(.0062,.0275,.0165));lobe=ell((0,-.0215,-.004),(.0058,.0095,.0085));base=smooth([outer,lobe],.008);bowl=ell((s*.0075,.001,-.002),(.0068,.0175,.0095));inner=ell((s*.0075,.012,.0035),(.0045,.0105,.0055));rimcut=ell((s*.009,.003,.0),(.0072,.0232,.0128))
    ridge=smooth(chain([(s*.002,-.011,.005),(s*.0035,.003,.0070),(s*.003,.014,.0035)],[.0022,.0026,.0018]),.004);tr=ell((s*.003,-.003,-.0125),(.0032,.0045,.0032));f0=smooth([cut(cut(base,rimcut,.0035),bowl,.003),ridge,tr],.0025)
    def f(p): return f0((p-c)@R)
    f.box=(c-.034,c+.034);v,q=raw(f,.00095);return v,q
def hair():
    h=ell((0,.112,.020),(.0915,.066,.082))
    def f(p): return np.maximum(h(p),np.maximum(-(p[...,2]-(.012+np.clip((.10-p[...,1])*.55,-.05,.03))),.062-p[...,1]+.0*np.abs(p[...,0])))-.0015
    f.box=h.box;return raw(f,.0026)
def helmet():
    # shell: dome with a flat ridge, rain gutter and a short peak. The inside is hollow.
    def dome(g):
        def f(p):
            x,y,z=p[...,0],p[...,1],p[...,2]-.001;t=np.clip((y-.140)/.103,0,1.2);R=np.sqrt(np.clip(1-t**2.55,0,1));w=np.where(z>0,.107,.106);e=np.sqrt((x/(.1025+g))**2+(z/(w+g))**2+1e-9)
            q=np.sqrt(e**2+np.clip(t*(.103/(.103+g)),0,9)**2.3);return (q-1)*.088
        f.box=(np.array([-.125,.10,-.16]),np.array([.125,.26,.13]));return f
    A,I=dome(0),dome(-.0034);peakm=lambda p:0
    def brim(p):
        x,y,z=p[...,0],p[...,1],p[...,2]-.001;r=np.sqrt((x/1.0)**2+(z/1.04)**2);return np.sqrt(np.maximum(0,np.abs(r-.1055)-.0022)**2+np.maximum(0,np.abs(y-.1425)-.0018)**2)-.0012
    brim.box=A.box
    def peak(p):   # thin visor that falls a little towards its edge
        x,y,z=p[...,0],p[...,1],p[...,2];o=(np.sqrt((x/.0815)**2+((z+.062)/.0905)**2+1e-9)-1)*.08;mid=.1425-.10*np.clip(-z-.09,0,1)-4.2*x*x;return np.sqrt(np.maximum(0,np.maximum(o,z+.060))**2+np.maximum(0,np.abs(y-mid)-.0006)**2)-.0011
    peak.box=A.box;crown=smooth([cap((0,.2445,-.045),(0,.2445,.050),.011,.011)]+[cap((s*.034,.2335,-.045),(s*.034,.2325,.052),.0062,.0062) for s in(1,-1)],.004);out=smooth([A,brim],.005);out=smooth([out,crown],.010)
    out=cut(out,I,.001);out.box=A.box;band=lambda p:np.maximum(out(p),.1355-p[...,1])
    band.box=A.box;f=smooth([band,cut(peak,I,.001)],.004)
    for s in(1,-1):
        for i in range(4): f=cut(f,boxf((s*.0985,.186,-.013+i*.012),(.018,.0062,.0024),.0012),.0012)
        f=smooth([f,boxf((s*.1035,.1525,-.007),(.0055,.0085,.014),.002)],.003)
    f.box=A.box;V,Q=raw(f,.0017)
    return V,Q
def liner():
    a=np.linspace(0,2*PI,40)[:-1];rows=[[(math.sin(k)*rx,y,.0-math.cos(k)*rz) for k in a] for y,rx,rz in((.129,.0925,.0965),(.1290,.0955,.0995),(.146,.0985,.1025),(.150,.0935,.0975),(.137,.0905,.0945),(.129,.0925,.0965))];return grid(rows,True)
# ---- clothes
def collar():
    n=60;op=.30;rows=[];T=torso(.0150)
    def lay(x,z):   # height of the shoulder below this point
        ys=np.linspace(.37,.18,120);d=T(np.stack([np.full(120,x),ys,np.full(120,z)],-1));i=int(np.argmax(d<0)) if (d<0).any() else 119;return ys[i]
    for i in range(n+1):
        a=op+(2*PI-2*op)*i/n;fr=min(a,2*PI-a);s,v=math.sin(a),-math.cos(a);point=g3(fr,.62,.34);R=.0690+.0125*point;zf=lambda R:R*v*.90+.004;y1=lay(R*s,zf(R))+.0012;top=.364-.013*g3(fr,op,.5)-.004*g3(fr,1.5,.6);R2=.0625+.004*point;y2=max(lay(R2*s,zf(R2))+.003,(top+y1)/2-.001);p=lambda R,y:(R*s,y,zf(R))
        rows.append([p(.0495,.322),p(.0515,top-.004),p(.0540,top),p(.0572,top-.003),p(R2,y2+.0022),p(R-.001,y1+.0024),p(R,y1+.0010),p(R-.001,y1-.0004),p(R2-.0010,y2-.0008),p(.0555,top-.008)])
    P=np.array(rows);V,Q=grid(P);n0=len(V);caps=[tuple(range(10)),tuple(reversed(range(n0-10,n0)))];return V,[tuple(x) for x in Q]+caps
def boot_f():
    x=HIP
    up=smooth([ell((x,-.392,-.030),(.0365,.0235,.074)),ell((x+.001,-.398,-.078),(.0375,.0215,.038)),ell((x,-.385,.020),(.031,.034,.033))]+chain([(x,-.372,.004),(x,-.335,.002),(x,-.300,.003)],[.0345,.0340,.0345]),.020)
    f=lambda p:np.maximum(up(p),-.4115-p[...,1]);f.box=up.box
    collar=[cap((x+math.sin(a)*.0325,-.299,.003-math.cos(a)*.0325),(x+math.sin(a+.4)*.0325,-.299,.003-math.cos(a+.4)*.0325),.0050,.0050) for a in np.arange(0,2*PI,.4)];tongue=ell((x,-.312,-.034),(.017,.024,.006));f=smooth([f,smooth(collar,.004),tongue],.004);return f
def boot():   # right boot (+x); mirrored on the page
    x=HIP;f=boot_f()
    def outline(p,g):
        q=p[...,0]-x;z=p[...,2];w=np.interp(z,[-.118,-.105,-.075,-.035,.0,.03,.052],[.016,.030,.0395,.0355,.0325,.0345,.022]);return np.maximum(np.abs(q)-w-g,np.maximum(-.121-g-z,z-.0535-g))
    def solef(p):
        y=p[...,1];d=np.maximum(outline(p,.0015),np.maximum(y+.4075,-.426-y));tr=np.maximum(np.abs(((p[...,2]+.2)%.0135)-.00675)-.0026,y+.4215);arch=np.maximum(np.abs(p[...,2]+.012)-.012,y+.4195);return np.maximum(np.maximum(d,-tr),-arch)-.0008
    solef.box=(np.array([x-.045,-.43,-.126]),np.array([x+.045,-.40,.058]))
    lace=[]
    for i in range(6):
        y=-.383+i*.0135;z=np.interp(y,[-.385,-.365,-.34,-.31],[-.062,-.045,-.0375,-.0395]);lace.append(tubev([(x-.0165,y-.001,z+.0045),(x-.006,y+.002,z-.0010),(x+.006,y+.0025,z-.0012),(x+.0165,y+.004,z+.0040)],.0021,8))
    fold=ell((x,-.3985,-.080),(.0385,.0235,.040));return raw(f,.0017),raw(solef,.0013),joinv(lace)
def cuffs(V,Q,top=-.2930,low=-.3170):   # a turned-up hem on each leg in place of the raw cut
    keep=(V[np.asarray(Q)][:,:,1].max(1)>-.302);out=[(V,[tuple(x) for x in np.asarray(Q)[keep]])];n=40;a=np.arange(n)*2*PI/n
    for s in(1,-1):
        on=(V[:,0]*s>0)&(V[:,1]<top+.012)&(V[:,1]>top-.012);P=V[on];c=np.array([(P[:,0].min()+P[:,0].max())/2,(P[:,2].min()+P[:,2].max())/2]);d=P[:,[0,2]]-c;r=np.hypot(*d.T);t=np.arctan2(d[:,0],d[:,1])%(2*PI);R=np.array([np.percentile(r[np.abs((t-k+PI)%(2*PI)-PI)<.16],92) if (np.abs((t-k+PI)%(2*PI)-PI)<.16).any() else np.median(r) for k in a])
        for _ in range(4): R=(np.roll(R,1)+2*R+np.roll(R,-1))/4
        R=np.minimum(R,np.median(R)*1.10);w=.0006*np.sin(3*a+s)
        rows=[(top-.002,-.0022),(top,.0006),(top-.0025,.0024),(top-.009,.0030),(low+.005,.0029),(low+.0012,.0022),(low,.0004),(low+.002,-.0012),(low+.012,-.0022)]
        v,f=grid([[(c[0]+math.sin(k)*(q+g),y+(w[i] if 0<j<7 else 0),c[1]+math.cos(k)*(q+g)) for i,(k,q) in enumerate(zip(a,R))] for j,(y,g) in enumerate(rows)],True);out.append((v,[tuple(q)[::-1] for q in f]))
    return joinv(out)
def neck():
    a=np.linspace(0,2*PI,48)[:-1];rows=[]
    for y,rx,rz,z in((.292,.058,.050,.006),(.315,.0475,.043,.005),(.335,.0445,.0435,.003),(.355,.0445,.045,.002),(.378,.047,.047,.002),(.392,.044,.044,.002)):
        rows.append([(math.sin(k)*rx,y+.004*g3(k,PI,.5),z-math.cos(k)*rz-.0035*g3(min(k,2*PI-k),0,.22)*g3(y,.350,.016)) for k in a])
    V,Q=grid(rows,True);return V,Q
def build():
    L=[]
    V,Q=load_cloth('trousers');V=even(V,Q,1,.35);BT=boot_f();V=np.where((V[:,1]<-.27)[:,None],outside(V,lambda p:BT(np.stack([np.abs(p[:,0]),p[:,1],p[:,2]],-1)),.0030,6),V);V,Q=cuffs(V,Q);L.append(Part('trousers','navy',V,Q,tris=2300,far=560,w=1.))
    tro=legs(.0105)
    V,Q=load_cloth('sleeve');V=hem(even(V,Q,3,.45),Q);L.append(Part('sleeve','navy',V,Q,tris=1100,far=230,w=1.))
    V,Q=load_cloth('vest');V=hem(even(V,Q,2,.4),Q);V=np.where((V[:,1]<.075)[:,None],outside(V,tro,.0045),V);L.append(Part('vest','hivis',V,Q,tris=1500,far=420,w=1.15))
    t0=torso(.0065);sh=raw(t0,.0045,lambda P:(P[:,1]>.215)&~((P[:,1]>.330)&(np.hypot(P[:,0],P[:,2]-.004)<.0555)));sh=(hem(*sh),sh[1]);L.append(Part('shirt','navy',*sh,tris=600,far=110,w=.7))
    V,Q=collar();L.append(Part('collar','navy',V,Q,tris=640,far=120,w=.9,cage=.0014))
    V,Q=neck();Q=[tuple(f)[::-1] for f in Q];L.append(Part('neck','skin',V,Q,tris=300,far=90,w=.7,keep=True))
    a,b,c=boot();L+=[Part('boot','leather',*a,tris=620,far=150,w=.9),Part('sole','rubber',*b,tris=330,far=90,w=.6),Part('laces','lace',*c,tris=300,far=0,w=.5)]
    # belt, buckle and a pouch
    pass
    turn=lambda q:[tuple(f)[::-1] for f in q]
    P=head(260,230);V,Q=grid(P);Q=turn(Q);L.append(Part('head','skin',V,Q,tris=0,far=900,w=2.3,cage=.004));a,b=grid(head(49,66));L[-1].lo=(a,turn(b))
    e=[ear(1),ear(-1)];V,Q=joinv(e);L.append(Part('ears','skin',V,Q,tris=900,far=160,w=1.5,cage=.003))
    V,Q=hair();L.append(Part('hair','hair',V,Q,tris=420,far=130,w=1.))
    V,Q=helmet();L.append(Part('helmet','shell',V,Q,tris=1700,far=420,w=1.5,cage=.003));V,Q=liner();L.append(Part('liner','strap',V,Q,tris=230,far=70,w=.4,keep=True))
    # ---- gear
    chest=lambda x,y,g=.0145:front(x,y,g)
    z=chest(.074,.235);R=ry(-.30);rad=smooth([boxf((.078,.236,z-.010),(.0155,.0290,.0098),.0035,R)],.002);ant=raw(smooth(chain([(.069,.262,z-.006),(.0685,.292,z-.001),(.068,.318,z+.004)],[.0042,.0036,.0026]),.002),.0013);knob=raw(smooth([cap((.0865,.264,z-.007),(.0865,.271,z-.007),.0042,.0042)],.001),.0012);body=rad
    for i in range(5): body=cut(body,boxf((.078,.2255+i*.0048,z-.0205),(.0098,.0011,.0035),.0006,R),.0008)
    V,Q=joinv([raw(body,.0011),ant,knob]);L.append(Part('radio','radio',V,Q,tris=460,far=70,w=1.3))
    z=chest(-.062,.222);bd=raw(boxf((-.062,.2225,z-.0035),(.0215,.0155,.0011),.0008,ry(.22)),.0011);cl=raw(boxf((-.062,.2415,z-.0032),(.0055,.0048,.0016),.001,ry(.22)),.0009);V,Q=joinv([bd,cl]);L.append(Part('badge','badge',V,Q,tris=150,far=24,w=1.8,cage=.003))
    mf=[]
    for s in(1,-1):
        c=smooth([ell((s*.111,.094,.004),(.0185,.0345,.0275)),ell((s*.099,.094,.004),(.0115,.0365,.0295))],.006);groove=lambda p,s=s:np.abs(np.abs(p[...,0])-.1035)-.0011;groove.box=c.box;mf.append(raw(c,.0016));mf.append(tubev([(s*.121,.108,.004),(s*.1245,.132,.003),(s*.1185,.150,-.003)],.0030,8,flat=(.0042,.0022)))
    V,Q=joinv(mf);L.append(Part('muffs','shell2',V,Q,tris=760,far=160,w=1.))
    c=smooth([boxf((.108,.018,.032),(.020,.030,.028),.006,ry(.5)),boxf((.111,.036,.031),(.0225,.013,.0305),.005,ry(.5))],.003);L.append(Part('pouch','canvas',*raw(c,.0016),tris=240,far=40,w=.8))
    # hat of someone who does not work at the mill
    def hat(p):
        x,y,z=p[...,0],p[...,1],p[...,2]-.002;r=np.sqrt(x*x+(z*.96)**2);cr=.1005-.013*np.clip((y-.14)/.075,0,1);side=np.maximum(np.maximum(np.abs(r-cr)-.0018,y-.212+.004*np.cos(6*np.arctan2(x,z))*0),.132-y);top=np.maximum(np.abs(y-.2125-.006*np.clip(1-r/.09,0,1))-.0018,r-.0885);by=.137-.46*np.clip(r-.098,0,1)-.004*np.sin(3*np.arctan2(x,z)+.6);br=np.maximum(np.abs(y-by)-.0019,np.maximum(r-.1465,.098-r));a=np.minimum(np.minimum(side,top),br);return a-.0006
    hat.box=(np.array([-.155,.10,-.155]),np.array([.155,.225,.16]));V,Q=raw(hat,.0021);V=even(V,Q,2,.4);L.append(Part('hat','canvas2',V,Q,tris=900,far=240,w=1.1,cage=.005))
    # a flat piece of glove leather: the page lays the fitted gloves on it
    n=9;V,Q=grid([[(.4+.16*i/n,.16*j/n,0) for i in range(n+1)] for j in range(n+1)]);L.append(Part('swatch','glove',V,Q,tris=0,far=0,w=1.1,cage=.003,keep=True))
    V,Q=grid([[(.6+.012*i,.012*j,0) for i in range(2)] for j in range(2)]);L.append(Part('plain','plain',V,Q,tris=0,far=0,w=1.,cage=.003,keep=True))
    return L
def front(x,y,g):
    T=torso(g);lo,hi=-.16,0.
    for _ in range(26):
        m=(lo+hi)/2
        if T(np.array([[x,y,m]]))[0]>0: lo=m
        else: hi=m
    return lo
from parts import ry,rx,rz
finishes=F.make

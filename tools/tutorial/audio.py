# audio.py: music, sounds and voice of the film, all made here with numpy. No samples from anywhere.
import numpy as np,json,wave,math,sys
SR=48000;E=json.load(open('edit.json'));LEN=E['len'];N=int(SR*LEN);R=np.random.default_rng(7);T=lambda s:np.arange(int(SR*s))/SR
def fft_band(x,lo,hi,soft=.25):
    n=len(x);f=np.fft.rfftfreq(n,1/SR);X=np.fft.rfft(x);g=1/(1+(np.maximum(f,1)/hi)**4)**(.5+0*soft)*(1/(1+(lo/np.maximum(f,1))**4)**.5 if lo else 1);return np.fft.irfft(X*g,n).astype(np.float32)
noise=lambda s,lo,hi:(lambda y:y/(np.abs(y).max()+1e-9))(fft_band(R.standard_normal(int(SR*s)).astype(np.float32),lo,hi))
class Bus:
    def __init__(s):s.a=np.zeros((N+SR*8,2),np.float32)
    def add(s,x,t,g=1.,pan=0.):
        i=int(t*SR);x=np.asarray(x,np.float32)
        if i<0:x=x[-i:];i=0
        n=min(len(x),len(s.a)-i)
        if n<=0:return
        if x.ndim==1:s.a[i:i+n,0]+=x[:n]*g*math.cos((pan+1)*math.pi/4)*1.2;s.a[i:i+n,1]+=x[:n]*g*math.sin((pan+1)*math.pi/4)*1.2
        else:s.a[i:i+n]+=x[:n]*g
def env(n,a,r,p=1.):
    e=np.ones(n,np.float32);k=min(n,int(a*SR));e[:k]=np.linspace(0,1,k)**p;k=min(n,int(r*SR));e[-k:]*=np.linspace(1,0,k)**p;return e
hz=lambda m:440*2**((m-69)/12)
def pad(ms,s,a=1.2,r=1.6,bright=1.5,vib=.0025):
    t=T(s);o=np.zeros((len(t),2),np.float32)
    for m in ms:
        for d in(-.08,.0,.07,.12):
            f=hz(m+d);ph=2*np.pi*f*t+vib*f*.4*np.sin(2*np.pi*4.6*t+m)+R.uniform(0,6);y=sum(np.sin(h*ph)/h**bright for h in range(1,min(12,int(9000/f)+1)));p=.5+d*3.2;o[:,0]+=y*(1-p);o[:,1]+=y*p
    return o*env(len(t),a,r)[:,None]*.09
def pluck(m,s=1.8,br=2.2):
    f=hz(m);t=T(s);y=sum(np.sin(2*np.pi*f*h*math.sqrt(1+.0004*h*h)*t)*np.exp(-t*(2.0+h*br*.8))/h**1.05 for h in range(1,9) if f*h<14000);return (y*np.minimum(1,t/.003)).astype(np.float32)*.5
def bell(m,s=3.5):
    f=hz(m);t=T(s);return sum(a*np.sin(2*np.pi*f*q*t)*np.exp(-t*d) for q,a,d in((1,.6,1.1),(2.0,.28,1.8),(2.76,.22,2.6),(5.4,.10,4.5),(8.93,.05,7)))*np.minimum(1,t/.002)
def bass(m,s):t=T(s);f=hz(m);return (np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t))*env(len(t),.02,min(.4,s*.5))*.55
def boom(s=3.2,f0=78,f1=30):t=T(s);f=f1+(f0-f1)*np.exp(-t*7);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*1.7)+noise(s,30,220)*np.exp(-t*6)*.35
def kick():t=T(.45);f=44+95*np.exp(-t*38);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*8.5)
def bubble(f,s=.09,up=1.9):t=T(s);return np.sin(2*np.pi*np.cumsum(f*(1+(up-1)*(t/s)**1.6))/SR)*np.exp(-t*(3.4/s))*np.minimum(1,t/.004)
def whoosh(s,lo=300,hi=3800,peak=.6):
    n=int(SR*s);t=np.linspace(0,1,n);a=noise(s,lo,hi*.45);b=noise(s,lo*2.2,hi);e=np.where(t<peak,(t/peak)**2.4,((1-t)/(1-peak))**1.7);return (a*(1-e)+b*e)*e
def riser(s):t=T(s);u=t/s;return noise(s,500,7000)*u**3*.6+np.sin(2*np.pi*np.cumsum(120+620*u**2)/SR)*u**2.4*.22
def splash(s=1.3):t=T(s);return noise(s,900,9000)*np.exp(-t*5.2)*np.minimum(1,t/.006)*.7+noise(s,250,1500)*np.exp(-t*7)*.5
MU,FX,VO=Bus(),Bus(),Bus()
# ---------- voice
for k,t in E['vo'].items():
    w=wave.open('audio/%s.wav'%k);x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(np.float32)/32768;r=w.getframerate();n=len(x)*SR//r;X=np.fft.rfft(x);Y=np.zeros(n//2+1,complex);m=min(len(X),len(Y));Y[:m]=X[:m];y=np.fft.irfft(Y,n)*n/len(x)
    y=fft_band(y,72,14000);f=np.fft.rfftfreq(n,1/SR);y=np.fft.irfft(np.fft.rfft(y)*(1+.22*np.exp(-((np.log2(np.maximum(f,1)/180))/.7)**2)+.30*np.exp(-((np.log2(np.maximum(f,1)/4300))/.9)**2)),n)
    e=np.sqrt(np.convolve(y*y,np.ones(960)/960,'same'));g=np.minimum(1,(.13/np.maximum(e,1e-4))**.42);g=np.where(e<.006,.8,g);y=y*np.convolve(g,np.ones(480)/480,'same');y*=.135/np.sqrt(np.mean(y[np.abs(y)>.01]**2));VO.add(y,t)
v=np.abs(VO.a).max(1);k=int(SR*.02);v=np.convolve(v[::k],np.ones(18)/18,'same');duck=np.interp(np.arange(len(VO.a)),np.arange(len(v))*k,np.clip(v/.05,0,1)).astype(np.float32)
b=.6
def groove(t0,t1,prog,lv,drum=1,octv=0,arp=1.):
    t=t0;i=0
    while t<t1-.05:
        ch,bs=prog[i%len(prog)];s=min(4*b,t1-t);MU.add(pad(ch,s+1.0,.35,1.0,1.7),t,.52*lv);MU.add(bass(bs,s*.98),t,.40*lv)
        seq=[ch[1]+12,ch[2]+12,ch[3]+12,ch[2]+12,ch[1]+24,ch[3]+12,ch[2]+12,ch[3]+12]
        for q in range(8):
            if t+q*b/2<t1-.1:MU.add(pluck(seq[q]+octv),t+q*b/2,(.20 if q%2==0 else .13)*lv*arp,-.5 if q%2 else .5)
        for q in range(4):
            if t+q*b>=t1-.05:break
            if drum and q%2==0:MU.add(kick(),t+q*b,.42*drum*lv)
            if drum>.6:MU.add(noise(.09,5500,12000)*np.exp(-T(.09)*48),t+q*b+b/2,.11*lv,.3);MU.add(noise(.05,6500,13000)*np.exp(-T(.05)*80),t+q*b,.06*lv,-.3)
        t+=4*b;i+=1

up=[([53,57,60,65],41),([48,55,60,64],36),([50,57,62,65],38),([46,58,62,65],34)];dn=[([46,53,58,62],34),([53,57,60,64],41),([48,55,58,64],36),([50,57,60,65],38)]
import json
C=E['clips'];END=C[-1]['a'];A=E['arrive']
# ---------- music: one bright walk; it steps back while a page is explained and opens up on the river
MU.add(pad([41,53,57,60],7.5,1.2,1.6,1.4),0,.8)
for i,m in enumerate((72,77,81,84,81,77,79,84)):MU.add(bell(m),.7+i*.6,.10,(-1)**i*.4)
MU.add(boom(3),.05,.35);groove(1.8,7,up,.85,.7)
k=0
for c in C[1:-1]:
    a_,b_=c['a'],c['b']
    if c['k']=='ui':
        if c['ui'] in('5b','5c'):continue
        e=c['b'] if c['ui']!='5a' else next(x['b'] for x in C if x.get('ui')=='5c')
        t=a_;P=(up,dn)[k%2];k+=1;i=0
        while t<e-.1:
            ch,bs=P[i%4];s_=min(2.4,e-t);MU.add(pad(ch,s_+.9,.4,.9,1.9),t,.42);MU.add(bass(bs,s_*.9),t,.22)
            for q,j in enumerate((0,2,1,3)):
                if t+q*.6<e-.2:MU.add(pluck(ch[j]+(12 if k%3 else 24),1.6,1.8),t+q*.6+.3*(q%2)*(k%2),.15,(-1)**q*.45)
            t+=2.4;i+=1
    else:groove(a_,b_+.2,up if k%2 else dn,1.0,1.,0,1.25);MU.add(bell(77+[0,2,4,5,7,9,11][int(c['k'][1])],2.6),b_-.55,.12)
groove(END,END+3.6,up,1.05,1.,0,1.2);MU.add(pad([41,53,57,60,65,69,72],4.6,.05,2.4,1.2),END+2.0,1.0);MU.add(boom(3.),END+2.0,.42)
for i,m in enumerate((77,81,84,89,93)):MU.add(bell(m,3.),END+2.05+i*.1,.13,-.45+i*.22)
# ---------- sounds
def bed(t0,t1,x,g,a=.4,r=.5,pan=0):n=int((t1-t0)*SR);y=np.resize(x,n)*env(n,a,r);FX.add(y,t0,g,pan)
def birds(t0,t1,n,g):
    for _ in range(n):
        t=R.uniform(t0,t1);f=R.uniform(2300,4600);p=R.uniform(-.9,.9)
        for k in range(R.integers(2,5)):s=R.uniform(.05,.12);u=T(s);FX.add(np.sin(2*np.pi*np.cumsum(f*(1+.18*np.sin(u/s*np.pi*R.uniform(1,2))))/SR)*np.sin(np.pi*u/s)**2,t+k*R.uniform(.11,.17),g*R.uniform(.4,1),p)
def cicada(t0,t1,g):n=int((t1-t0)*SR);u=np.arange(n)/SR;FX.add(noise(t1-t0,4200,6800)*(.5+.5*np.sin(2*np.pi*27*u))*(.6+.4*np.sin(2*np.pi*.23*u))*env(n,1.2,1.),t0,g,.5)
def bubbles(t0,t1,n,g,lo=300,hi=1100,s=(.05,.14)):
    for _ in range(n):FX.add(bubble(R.uniform(lo,hi),R.uniform(*s)),R.uniform(t0,t1),g*R.uniform(.3,1),R.uniform(-.8,.8))
def water(t0,t1,g,lo=350,hi=3200,**k):
    n=int((t1-t0)*SR);u=np.arange(n)/SR;y=noise(t1-t0,lo,hi)*(.75+.25*np.interp(u,np.arange(0,t1-t0+1,.13),R.uniform(0,1,len(np.arange(0,t1-t0+1,.13)))));bed(t0,t1,y,g,**k)
def engine(t0,t1,f,g,lo=30,hi=520,**k):
    n=int((t1-t0)*SR);u=np.arange(n)/SR;w=f*(1+.05*np.sin(2*np.pi*.7*u));ph=np.cumsum(w)/SR;y=((ph%1)*2-1)+.6*((ph*1.5%1)*2-1);bed(t0,t1,fft_band((y*(.8+.2*np.sin(2*np.pi*ph*.5))).astype(np.float32),lo,hi),g,**k)
def thud(f=90,s=.22):t=T(s);return np.sin(2*np.pi*np.cumsum(f*(1+.8*np.exp(-t*40)))/SR)*np.exp(-t*20)+noise(s,200,1800)*np.exp(-t*45)*.4
def clank(f=640):t=T(.6);return sum(np.sin(2*np.pi*f*q*t)*np.exp(-t*d)*a for q,a,d in((1,.5,9),(1.52,.4,12),(2.83,.3,16),(4.1,.2,22)))
def tick(f=1900):t=T(.09);return np.sin(2*np.pi*f*t)*np.exp(-t*60)+.4*np.sin(2*np.pi*f*2.01*t)*np.exp(-t*90)

def key():s_=.05;return noise(s_,1800,6500)*np.exp(-T(s_)*110)*.8+thud(210,s_)*.35
def plop():return np.concatenate([bubble(300,.13,2.4),np.zeros(int(SR*.02)),bubble(520,.09,2.1)*.6])
bed(0,E['len'],noise(E['len'],260,2300),.030,1,1);cicada(0,E['len'],.010);birds(.3,E['len']-1,46,.035)
for c in C:
    a_,b_=c['a'],c['b']
    if c['k']=='open':
        water(0,7,.10,300,2600,a=.5,r=1.2);FX.add(whoosh(2.2,160,1700),.6,.20);FX.add(whoosh(.45,500,2600),7*.44,.24);FX.add(thud(120),7*.55,.42);FX.add(splash(.9),7*.55,.16);FX.add(plop(),7*.555,.34);FX.add(whoosh(1.4,220,2400),5.2,.24)
    elif c['k']=='end':
        water(a_,b_,.10,300,2600,a=.8,r=1.2);FX.add(whoosh(2.4,160,2200),a_+.1,.28)
        for q in range(1,5):FX.add(thud(130),a_+q,.20);FX.add(bubble(420,.10,2.),a_+q-.25,.14)
    elif c['k'][0]=='g':
        water(a_,b_,.13,300,2800,a=.4,r=.5);FX.add(whoosh(1.0,240,2400),a_+.05,.24)
        for h0,h1,p in((.16,.44,-.2),(.52,.80,.15)):FX.add(whoosh(.42,480,2700),a_+h0*3.333,.20,p);FX.add(thud(118),a_+h1*3.333,.42,p);FX.add(splash(.8),a_+h1*3.333,.14,p);FX.add(plop(),a_+h1*3.333+.02,.34,p)
        FX.add(whoosh(1.0,300,3000),b_-1.0,.20)
    else:
        L=json.load(open('ui/%s.json'%c['ui']))
        if c.get('first'):FX.add(bubble(260,.34,3.),a_+.08,.42);FX.add(whoosh(.8,500,4200),a_+.02,.18);FX.add(bell(89,1.8),a_+.42,.06)
        lz=1
        for j,q in enumerate(L):
            t=a_+j/30;p=(q[0]/1280-.5)*.9
            if q[3]=='click':FX.add(tick(1500),t,.24,p);FX.add(bubble(560,.10,2.3),t+.015,.34,p)
            elif q[3]=='key':FX.add(key(),t,.20*R.uniform(.7,1),p)
            elif q[3]=='wheel':FX.add(tick(900),t,.09,p)
            elif q[3]=='down':FX.add(tick(1100),t,.14,p);FX.add(noise(.7,700,2600)*np.sin(np.pi*T(.7)/.7)**2,t,.05,p)
            elif q[3]=='up':FX.add(tick(1700),t,.12,p)
            if j and abs(q[6]-lz)>.012 and (j<2 or abs(L[j-1][6]-L[j-2][6])<=.012):FX.add(whoosh(.7,260,1500),t,.085)
            lz=q[6]
        if c['ui']=='8':FX.add(riser(1.2),a_+.4,.10);bubbles(a_+.7,a_+2.6,34,.10,380,1300);[FX.add(bell(m,2.4),a_+1.0+i*.14,.08,-.3+i*.2) for i,m in enumerate((77,81,84,89))]
def verb(x,s,g,lo,hi):
    n=int(SR*s);u=np.arange(n)/SR;out=np.zeros_like(x);M=1<<int(np.ceil(np.log2(len(x)+n)))
    for c in(0,1):
        ir=fft_band(R.standard_normal(n).astype(np.float32),lo,hi)*np.exp(-u*6.9/s);ir/=np.sqrt((ir**2).sum());out[:,c]=np.fft.irfft(np.fft.rfft(x[:,c],M)*np.fft.rfft(ir,M),M)[:len(x)]
    return x+out*g

mu=verb(MU.a,3.0,.30,160,6500);fx=verb(FX.a,1.8,.18,200,8000);vo=verb(VO.a,1.0,.05,250,6500)
kt=[0];kv=[.7]
for c in C:
    lv=.95 if c['k']!='ui' else .60
    kt+=[c['a']+.35,c['b']-.35];kv+=[lv,lv]
lv=np.interp(np.arange(len(mu))/SR,kt,kv).astype(np.float32);bed_=mu*(.46*lv*(1-.62*duck))[:,None]+fx*(.95*(1-.35*duck))[:,None];lo=[]
for k,t in E['vo'].items():
    n=wave.open('audio/%s.wav'%k);n=int(n.getnframes()/n.getframerate()*SR);a_=int(t*SR);q=lambda x:20*np.log10(np.sqrt((x[a_:a_+n]**2).mean())+1e-9);lo.append((round(float(q(vo*1.5)-q(bed_)),1),k))
print('voice over music and sounds, dB: least',sorted(lo)[:4],'most',sorted(lo)[-1])
mix=(bed_+vo*1.5)[:N];mix-=mix.mean(0);mix*=env(N,.02,.9)[:,None];mix=np.tanh(mix*1.2)/np.tanh(1.2);pk=np.abs(mix).max();mix*=min(1.,.93/pk)
w=wave.open('audio/mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes());w.close();print('peak',round(float(pk),2),'seconds',N/SR)

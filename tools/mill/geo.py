# Geometry kit in plant coordinates (x right, y up, z to the viewer), tank axis at x=0,z=0.
# Every piece carries its own rectangular UV island measured in metres, so one packer can place them.
import numpy as np, math
PI=math.pi
class Kit:
    def __init__(s): s.p=[]
    def add(s,node,atlas,mat,P,N,UV,T,size,weight=1.0,copies=None):
        P=np.asarray(P,float);N=np.asarray(N,float);N/=np.maximum(1e-9,np.linalg.norm(N,axis=1))[:,None];T=np.asarray(T,int)
        a,b,c=P[T[:,0]],P[T[:,1]],P[T[:,2]];g=np.cross(b-a,c-a);keep=np.linalg.norm(g,axis=1)>1e-10
        T=T[keep];g=g[keep];flip=(g*(N[T].sum(1))).sum(1)<0;T[flip]=T[flip][:,[0,2,1]]
        s.p.append(dict(node=node,atlas=atlas,mat=mat,P=P,N=N,UV=np.asarray(UV,float),T=T,size=size,w=weight,copies=copies or [(node,np.eye(4))]))
    def grid(s,node,atlas,mat,P,N,us,vs,weight=1.0,copies=None):
        # P,N: [rows][cols][3]; us per column, vs per row (metres)
        P=np.asarray(P,float);N=np.asarray(N,float);r,c=P.shape[:2]
        U,V=np.meshgrid(us,vs);i=np.arange(r*c).reshape(r,c);a,b,d,e=i[:-1,:-1],i[:-1,1:],i[1:,:-1],i[1:,1:]
        T=np.concatenate([np.stack([a,b,e],-1).reshape(-1,3),np.stack([a,e,d],-1).reshape(-1,3)])
        s.add(node,atlas,mat,P.reshape(-1,3),N.reshape(-1,3),np.stack([U,V],-1).reshape(-1,2),T,(float(us[-1]),float(vs[-1])),weight,copies)
    # Turned shape. prof: [(r,y),...] with hard corners unless smooth. a0,sweep in the plant's angle (x=sin,z=cos).
    def lathe(s,node,atlas,mat,prof,a0=0,sweep=2*PI,seg=64,smooth=False,at=(0,0,0),scale=(1,1,1),weight=1.0,maxlen=99,copies=None,M=None,out=1):
        prof=[np.array(q,float) for q in prof];rm=max(q[0] for q in prof);n=max(1,math.ceil(rm*sweep*weight/maxlen))
        turn=sum((prof[i+1][1]-prof[i][1])*(prof[i+1][0]+prof[i][0])/2 for i in range(len(prof)-1))
        if out==1 and turn<-1e-5: out=-1;print("TURNED",node,atlas,mat,[tuple(round(float(v),2) for v in q) for q in prof][:4],round(turn,4))
        rows=[];d=[prof[i+1]-prof[i] for i in range(len(prof)-1)];nn=[np.array([q[1],-q[0]])*out/max(1e-9,np.hypot(*q)) for q in d]
        v=0
        if smooth:
            for i,q in enumerate(prof):
                m=nn[max(0,i-1)]+nn[min(len(nn)-1,i)];rows.append((q,m/np.hypot(*m),v));
                if i<len(d): v+=np.hypot(*d[i])
        else:
            for i in range(len(d)): rows.append((prof[i],nn[i],v));v+=np.hypot(*d[i]);rows.append((prof[i+1],nn[i],v))
        for k in range(n):
            A=a0+sweep*(k+np.arange(max(1,math.ceil(seg/n))+1)/max(1,math.ceil(seg/n)))/n
            sn,cs=np.sin(A),np.cos(A);P=[];N=[]
            for q,m,_ in rows:
                P.append(np.stack([q[0]*sn*scale[0]+at[0],np.full_like(A,q[1]*scale[1]+at[1]),q[0]*cs*scale[2]+at[2]],-1))
                N.append(np.stack([m[0]*sn/scale[0],np.full_like(A,m[1]/scale[1]),m[0]*cs/scale[2]],-1))
            P=np.array(P);N=np.array(N)
            if M is not None: P=P@M[:3,:3].T+M[:3,3];N=N@M[:3,:3].T
            s.grid(node,atlas,mat,P,N,(A-A[0])*rm*max(scale[0],scale[2])**.5,[r[2] for r in rows],weight,copies)
    def tube(s,node,atlas,mat,path,r,seg=16,bend=0,arc=6,weight=1.0,maxlen=99,caps=False,copies=None,flat=None):
        q=[np.array(p,float) for p in path];pts=[q[0]]
        for i in range(1,len(q)-1):
            a=q[i-1]-q[i];b=q[i+1]-q[i];la,lb=np.linalg.norm(a),np.linalg.norm(b);a/=la;b/=lb
            if bend<=0 or np.dot(a,b)<-.999: pts.append(q[i]);continue
            half=math.acos(np.clip(np.dot(a,b),-1,1))/2;t=min(bend/math.tan(half),la*.49,lb*.49);R=t*math.tan(half)
            mid=(a+b)/np.linalg.norm(a+b);cen=q[i]+mid*(R/math.sin(half));u=q[i]+a*t-cen;w=q[i]+b*t-cen;tot=PI-2*half
            for k in range(arc+1):
                f=k/arc;pts.append(cen+(u*math.sin((1-f)*tot)+w*math.sin(f*tot))/math.sin(tot))
        pts.append(q[-1]);pts=np.array(pts);L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pts,axis=0),axis=1))]
        tan=np.gradient(pts,L,axis=0) if len(pts)>2 else np.repeat((pts[1]-pts[0])[None],2,0)
        tan=tan/np.linalg.norm(tan,axis=1)[:,None]
        up=np.array([0,1,0.]) if abs(tan[0][1])<.9 else np.array([1,0,0.]);x=np.cross(up,tan[0]);x/=np.linalg.norm(x);F=[]
        for t in tan:
            x=x-t*np.dot(x,t);x/=np.linalg.norm(x);F.append((x.copy(),np.cross(t,x)))
        A=np.arange(seg+1)/seg*2*PI;rx,ry=(r,r) if flat is None else flat
        P=np.array([[p+a*math.cos(k)*rx+b*math.sin(k)*ry for k in A] for p,(a,b) in zip(pts,F)])
        N=np.array([[a*math.cos(k)/rx+b*math.sin(k)/ry for k in A] for (a,b) in F])
        # long runs are cut into islands
        n=max(1,math.ceil(L[-1]*weight/maxlen));lim=[L[-1]*k/n for k in range(n+1)];st=0
        for k in range(n):
            en=len(pts)-1 if k==n-1 else max(st+1,int(np.searchsorted(L,lim[k+1])));
            if en<=st: continue
            s.grid(node,atlas,mat,np.swapaxes(P[st:en+1],0,1),np.swapaxes(N[st:en+1],0,1),L[st:en+1]-L[st],A*max(rx,ry),weight,copies);st=en
            if st>=len(pts)-1: break
        if caps:
            for p,t,(a,b),g in((pts[0],-tan[0],F[0],0),(pts[-1],tan[-1],F[-1],1)):
                ring=[p+a*math.cos(k)*rx+b*math.sin(k)*ry for k in A[:-1]];V=[p]+ring;m=len(ring)
                s.add(node,atlas,mat,V,[t]*(m+1),[[r,r]]+[[r+r*math.cos(k),r+r*math.sin(k)] for k in A[:-1]],[[0,1+i,1+(i+1)%m] for i in range(m)],(2*r,2*r),weight,copies)
    def box(s,node,atlas,mat,c,size,bevel=0,R=None,weight=1.0,copies=None,skip=()):
        h=np.array(size,float)/2;c=np.array(c,float);R=np.eye(3) if R is None else np.asarray(R,float)
        for ax in range(3):
            for sg in(-1,1):
                if (ax,sg) in skip: continue
                u,v=(ax+1)%3,(ax+2)%3
                if bevel>0:
                    b=min(bevel,h.min()*.45);cu=[-h[u]+b*.3,-h[u]+b,h[u]-b,h[u]-b*.3];cv=[-h[v]+b*.3,-h[v]+b,h[v]-b,h[v]-b*.3]
                else: cu=[-h[u],h[u]];cv=[-h[v],h[v]]
                P=np.zeros((len(cv),len(cu),3));N=np.zeros_like(P)
                for i,q in enumerate(cv):
                    for j,p in enumerate(cu):
                        eu=0 if bevel<=0 else(-1 if j==0 else 1 if j==3 else 0);ev=0 if bevel<=0 else(-1 if i==0 else 1 if i==3 else 0)
                        P[i,j,u]=p;P[i,j,v]=q;P[i,j,ax]=sg*(h[ax]-(b*.3 if eu or ev else 0));N[i,j,ax]=sg;N[i,j,u]=eu;N[i,j,v]=ev
                s.grid(node,atlas,mat,P@R.T+c,N@R.T,np.array(cu)-cu[0],np.array(cv)-cv[0],weight,copies)
    def hexbolt(s,node,atlas,mat,r,h,copies):
        # washer + chamfered hex head pointing along +y at the origin; placed by the copies
        s.lathe(node,atlas,mat,[(r*1.55,0),(r*1.55,h*.22),(0,h*.22)],seg=10,copies=copies)
        for i in range(6):
            a,b=i*PI/3,(i+1)*PI/3;m=(a+b)/2;f=lambda k,q,y:[q*math.sin(k),y,q*math.cos(k)]
            s.grid(node,atlas,mat,[[f(a,r,h*.22),f(b,r,h*.22)],[f(a,r,h*.86),f(b,r,h*.86)]],[[[math.sin(m),0,math.cos(m)]]*2]*2,[0,r],[0,h*.64],1,copies)
        s.lathe(node,atlas,mat,[(r,h*.86),(r*.8,h),(0,h)],seg=6,copies=copies)
def place(pos,axis,spin=0,scale=1):
    y=np.array(axis,float);y/=np.linalg.norm(y);t=np.array([0,1,0.]) if abs(y[1])<.9 else np.array([1,0,0.]);x=np.cross(t,y);x/=np.linalg.norm(x);z=np.cross(x,y)
    c,sn=math.cos(spin),math.sin(spin);M=np.eye(4);M[:3,0]=(x*c+z*sn)*scale;M[:3,1]=y*scale;M[:3,2]=(z*c-x*sn)*scale;M[:3,3]=pos;return M
def ringbolts(node,c,axis,R,n,phase=0,scale=1):
    B=place(c,axis);return [(node,place(B[:3,3]+B[:3,0]*R*math.cos(phase+i*2*PI/n)+B[:3,2]*R*math.sin(phase+i*2*PI/n),axis,i*.7,scale)) for i in range(n)]
def pack(rects,size,pad):
    # rects: [(w,h)] in metres (already weighted). Largest density whose shelves fit.
    order=sorted(range(len(rects)),key=lambda i:-min(rects[i]))
    def trial(d):
        out=[None]*len(rects);shelves=[];y=0
        for i in order:
            w,h=rects[i];rot=h>w
            if rot:w,h=h,w
            w=w*d+2*pad;h=h*d+2*pad
            if w>size: return None
            best=None
            for s in shelves:
                if s[2]+w<=size and h<=s[1] and(best is None or s[1]<best[1]):best=s
            if best is None:
                if y+h>size: return None
                best=[y,h,0];shelves.append(best);y+=h
            out[i]=(best[2]+pad,best[0]+pad,rot);best[2]+=w
        return out
    lo,hi=5,3000
    for _ in range(40):
        m=(lo+hi)/2
        if trial(m): lo=m
        else: hi=m
    return lo,trial(lo)

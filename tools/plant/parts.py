# Building blocks shared by the units: walls, corrugated sheet, flanges, supports, rails, ladders.
from geo import *
C,D='C','D'
def mv(x=0,y=0,z=0): M=np.eye(4);M[:3,3]=(x,y,z);return M
def many(node,pts): return [(node,mv(*p)) for p in pts]
def rx(a): c,s=math.cos(a),math.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a): c,s=math.cos(a),math.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(a): c,s=math.cos(a),math.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
class P(Kit):
    def quad(s,node,at_,mat,o,u,v,n,w=1.,copies=None,nu=1,nv=1):
        o,u,v=[np.array(q,float) for q in(o,u,v)];lu,lv=np.linalg.norm(u),np.linalg.norm(v)
        s.grid(node,at_,mat,[[o+u*i/nu+v*j/nv for i in range(nu+1)] for j in range(nv+1)],[[n]*(nu+1)]*(nv+1),np.arange(nu+1)*lu/nu,np.arange(nv+1)*lv/nv,w,copies)
    # a wall panel with rounded arrises whose inner face may be another finish
    def wall(s,node,mat,c,size,inner=None,face=None,cap=.028,w=1.,iw=.8,at_=C):
        s.box(node,at_,mat,c,size,.012,weight=w,skip=((1,-1),)+((face,) if face else ()))
        if face:
            ax,sg=face;h=np.array(size)/2;c=np.array(c,float);u,v=(ax+1)%3,(ax+2)%3;o=c.copy();o[ax]+=sg*h[ax];U=np.zeros(3);V=np.zeros(3);U[u]=2*h[u];V[v]=2*h[v];o[u]-=h[u];o[v]-=h[v];n=np.zeros(3);n[ax]=sg;s.quad(node,at_,inner,o,U,V,n,iw)
    # trapezoid sheet: o origin, u along (length L), v along the ribs (length H), n outwards
    def sheet(s,node,mat,o,u,v,n,L,H,pitch=.1,depth=.02,w=1.,both=False,copies=None,at_=C,maxlen=3.2):
        o,u,v,n=[np.array(q,float) for q in(o,u,v,n)];k=max(1,round(L/pitch));p=L/k;prof=[]
        for i in range(k): prof+=[(i*p,0),(i*p+p*.34,0),(i*p+p*.5,depth),(i*p+p*.84,depth)]
        prof.append((L,0));parts=max(1,math.ceil(L*w/maxlen));per=math.ceil(k/parts)*4
        for st in range(0,len(prof)-1,per):
            seg=prof[st:st+per+1];Q=[];N=[];U=[];t=0
            for a,b in zip(seg,seg[1:]):
                l=math.hypot(b[0]-a[0],b[1]-a[1]);m=(u*-(b[1]-a[1])+n*(b[0]-a[0]))/l
                for q,tt in((a,t),(b,t+l)): Q.append(o+u*q[0]+n*q[1]);N.append(m);U.append(tt)
                t+=l
            for sg in((1,-1) if both else (1,)):
                s.grid(node,at_,mat,[[q-n*(.004 if sg<0 else 0) for q in Q],[q+v*H-n*(.004 if sg<0 else 0) for q in Q]],[[m*sg for m in N]]*2,U,[0,H],w*(1 if sg>0 else .5),copies)
    def flange(s,node,mat,c,axis,r,bolts=8,at_=D):
        ax=np.array(axis,float);M=place(np.array(c,float)-ax*.018,ax);t=max(.01,r*.17)
        s.lathe(node,at_,mat,[(r,-.016),(r*1.14,-.004),(r*1.14,0),(r*1.7,0),(r*1.7,t),(r*1.58,t),(r*1.58,t+.004),(r*1.7,t+.004),(r*1.7,2*t+.004),(r*1.14,2*t+.004),(r,2*t+.02)],seg=20,M=M,weight=.8)
        b=np.array(c,float)-ax*.018
        if bolts: s.hexbolt(node,at_,'galv',max(.006,r*.115),max(.009,r*.16),ringbolts(node,b+ax*(2*t+.004),ax,r*1.41,bolts)+ringbolts(node,b,-ax,r*1.41,bolts))
    # vertical support under a horizontal pipe; axis 'x' or 'z' is the way the pipe runs
    def stand(s,node,x,y,z,r,floor=.09,along='x',mat='galv'):
        s.box(node,D,mat,(x,(floor+y-r)/2,z),(.032,y-r-floor,.032),.003);s.box(node,D,mat,(x,floor+.005,z),(.11,.01,.11),.002);s.box(node,D,mat,(x,y-r-.006,z),(.04,.012,r*2.4) if along=='x' else (r*2.4,.012,.04),.002)
        q=[(0,-r-.01,-r-.004)]+[(0,(r+.004)*math.sin(t),-(r+.004)*math.cos(t)) for t in np.linspace(0,PI,7)]+[(0,-r-.01,r+.004)]
        s.tube(node,D,'galv',[(x+a,y+b,z+c) if along=='x' else (x+c,y+b,z) for a,b,c in q],.0055,5)
    def elbowline(s,node,mat,path,r,bend=None,seg=18,fl=(),caps=False,maxlen=4.2,weight=1.):
        s.tube(node,D,mat,path,r,seg,bend=r*1.7 if bend is None else bend,arc=5,maxlen=maxlen,caps=caps,weight=weight)
        for c,ax in fl: s.flange(node,mat,c,ax,r)
    def rail(s,node,pts,h=(.44,.22),r=.0125,toe=True,mat='yellow',step=.62):
        for a,b in zip(pts,pts[1:]):
            a,b=np.array(a,float),np.array(b,float);L=np.linalg.norm(b-a);n=max(1,round(L/step));u=(b-a)/L
            for y in h: s.tube(node,D,mat,[a+[0,y,0],b+[0,y,0]],r if y==h[0] else r*.8,7,weight=.8,caps=y==h[0])
            s.tube(node,D,mat,[(0,0,0),(0,h[0],0)],r,7,copies=many(node,[a+(b-a)*i/n for i in range(n+1)]));s.box(node,D,mat,(0,.005,0),(.06,.01,.06),0,copies=many(node,[a+(b-a)*i/n for i in range(n+1)]))
            if toe: s.box(node,D,mat,(a+b)/2+[0,.045,0],(L if abs(u[0])>.5 else .006,.05,L if abs(u[2])>.5 else .006),0,weight=.7)
    def ladder(s,node,x,z,y0,y1,w=.3,facing='x',mat='galv',gap=.17):
        f=(lambda o,y:(x,y,z+o)) if facing=='x' else (lambda o,y:(x+o,y,z))
        for o in(-w/2,w/2): s.tube(node,D,mat,[f(o,y0),f(o,y1)],.013,6,maxlen=3.6)
        n=int((y1-y0-.1)/gap);s.tube(node,D,mat,[f(-w/2,0),f(w/2,0)],.009,6,copies=many(node,[(0,y0+.12+i*gap,0) for i in range(n+1)]))
    def louvre(s,node,c,w,h,n,facing=(0,0,1),mat='dark',at_=D,frame='galv'):
        f=np.array(facing,float);u=np.cross([0,1,0],f);R=np.stack([u,[0,1,0],f],1);c=np.array(c,float);a=R@rx(.6)
        for dx,dy,bw,bh in((0,h/2,w+.03,.022),(0,-h/2,w+.03,.022),(-w/2,0,.022,h),(w/2,0,.022,h)): s.box(node,at_,frame,c+R@np.array([dx,dy,.006]),(bw,bh,.03),.003,R,weight=.8)
        s.box(node,at_,mat,(0,0,0),(w,.006,h/n*1.15),0,a,copies=[(node,mv(*(c+np.array([0,(i+.5)/n*h-h/2,0])))) for i in range(n)]);s.quad(node,at_,'dark',c-u*w/2-np.array([0,h/2,0])-f*.008,u*w,(0,h,0),f,.3)
    def valve(s,node,c,axis,r,mat='teal',wheel='red',up=(0,1,0),stem=.1,wr=.07):
        c=np.array(c,float);ax=np.array(axis,float);up=np.array(up,float);s.lathe(node,D,mat,[(r,-r*1.5),(r*1.45,-r*.6),(r*1.45,r*.6),(r,r*1.5)],seg=18,smooth=True,M=place(c,ax));s.lathe(node,D,mat,[(r*.9,r*.6),(r*.9,r*1.6),(r*1.25,r*1.6),(r*1.25,r*1.95),(r*.4,r*2.),(r*.25,r*2+stem),(0,r*2+stem)],seg=14,M=place(c,up))
        for sg in(-1,1): s.flange(node,mat,c+ax*sg*r*1.9,ax*sg,r,6)
        s.wheel(node,c+up*(r*2+stem*.9),up,wr,wheel)
    def wheel(s,node,c,axis,R,mat='red'):
        M=place(c,axis);q=[tuple(M[:3,:3]@np.array([R*math.cos(t),0,R*math.sin(t)])+M[:3,3]) for t in np.linspace(0,2*PI,21)]
        s.tube(node,D,mat,q,R*.11,6);s.lathe(node,D,mat,[(R*.22,-.01),(R*.22,.014),(0,.016)],seg=10,M=M)
        for i in range(2):
            v=M[:3,:3]@np.array([math.cos(i*PI/2),0,math.sin(i*PI/2)])*R;s.tube(node,D,mat,[M[:3,3]-v,M[:3,3]+v],R*.07,5)
    def motor(s,node,c,axis,r,L,mat='blue',at_=D):
        M=place(c,axis);s.lathe(node,at_,mat,[(0,0),(r*.7,0),(r*.92,L*.05),(r*.92,L*.72),(r,L*.72),(r,L*.95),(r*.8,L),(0,L)],seg=22,M=M);f=[(node,M@np.block([[ry(i*2*PI/18),np.zeros((3,1))],[np.zeros((1,3)),1]])) for i in range(18)]
        s.box(node,at_,mat,(0,L*.39,r*.97),(.006,L*.6,r*.14),0,copies=f);s.box(node,at_,mat,np.array(c)+np.array(axis)*L*.45+np.array([0,r*1.1,0]),(r*.7,r*.45,r*.7),.004)

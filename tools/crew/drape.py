# drape.py -- [names]: simulates the clothes once and keeps the result in bake/cloth-*.npz
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scene import *
from body import *
s=start();want=sys.argv[sys.argv.index('--')+1:]
def keep(n,P,Q): np.savez_compressed(os.path.join(HERE,'bake','cloth-'+n+'.npz'),P=P.astype(np.float32),Q=Q.astype(np.int32));print('OK',n,flush=True)
if 'trousers' in want:
    B=raw(legs(0),.009);V,Q=raw(legs(.0075),.0047,lambda P:(P[:,1]<.060)&(P[:,1]>-.366));y=V[:,1]
    pin=np.where(y>.046,1.,np.where(y<-.350,1.,0.));mv=np.where(y<-.350,1.,0.)[:,None]*np.array([[0,.013,0]]);keep('trousers',drape('trousers',V,Q,[B],pin,move=mv,grow=.045,bend=1.0),Q)
if 'sleeve' in want:   # long shirt sleeve, buttoned at the wrist
    B=raw(arm(0),.008);V,Q=raw(arm(.0065),.0037,lambda P:(P[:,1]>.038)&(P[:,0]>.104));y=V[:,1]
    pin=np.where(y<.050,1.,np.where(V[:,0]<.116,1.,0.));mv=np.where(y<.050,1.,0.)[:,None]*np.array([[0,.011,0]]);keep('sleeve',drape('sleeve',V,Q,[B],pin,move=mv,grow=.035,bend=1.1),Q)
if 'vest' in want:   # hi-vis vest, sleeveless, open at the neck, loose at the hem
    T=torso(.004);A=arm(.0085);AL=lambda p:A(p*np.array([-1,1,1]));AL.box=(A.box[0]*[1,1,1],A.box[1]);AL.box=(np.array([-A.box[1][0],A.box[0][1],A.box[0][2]]),np.array([-A.box[0][0],A.box[1][1],A.box[1][2]]))
    B=raw(T,.008);C=raw(A,.008);D=raw(AL,.008)
    keepv=lambda P:(P[:,1]>.004)&(np.abs(P[:,0])<.137+.010*np.clip((P[:,1]-.27)/.05,0,1))&~((P[:,2]<.004)&(np.abs(P[:,0])<(P[:,1]-.232)*.50))&~((P[:,1]>.300)&(np.hypot(P[:,0],(P[:,2]-.004)*1.05)<.0655))
    V,Q=raw(torso(.0125),.0045,keepv);y=V[:,1];pin=np.where(y>.300,.9,0.)
    keep('vest',drape('vest',V,Q,[B],pin,grow=.022,bend=2.5,mass=.35,frames=34),Q)

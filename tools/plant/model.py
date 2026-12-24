import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from units import *
from yard import *
from recovery import *
def build():
    k=P();inlet(k);aeration(k);engine(k);bed(k);clarifier(k);platform(k);cabin(k);blowers(k);storage(k);booth_tower(k);mill(k);heat(k);oil(k);gasline(k);water(k);solids(k)
    # sharper pictures where the pupils look closest, softer ones on roofs, slabs and dark frames
    for p in k.p:
        n=p['node'];p['w']*={'yard':.74,'integ':.85,'mill':1.}.get(n,1.25 if n[0] in 'u' and n[1:].isdigit() else 1.)*(.6 if p['mat']=='dark' else .8 if p['mat'] in('roofing','pad') else 1.)
    return k
if __name__=='__main__':
    import collections;k=build();n=collections.Counter();ar=collections.Counter()
    for p in k.p:
        ar[p['atlas']]+=p['size'][0]*p['size'][1]*p['w']**2
        for nd,_ in p['copies']: n[nd+'-'+p['atlas']]+=len(p['T'])
    print(dict(n),sum(n.values()),'tris',len(k.p),'pieces',{a:round(v,1) for a,v in ar.items()})

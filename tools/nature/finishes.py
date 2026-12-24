# Finishes of the rest of the plant. Built on the ones made for the reactor.
from mats import *
import mats as base
def flat(g):  # position along a wall, whichever way it faces
    x=g.n.new('ShaderNodeSeparateXYZ');g.l.new(g.nor,x.inputs[0]);ax=g.op('ABSOLUTE',x.outputs[0]);return g.op('GREATER_THAN',ax,.5),g.op('ABSOLUTE',x.outputs[2])
def wall(name,tone='#aaa59a',ties=True,low=(.2,.1),moss=.6):
    g=G(name);b=hexc(tone);n=g.noise(2.2,8,.62,seed=41);col=g.mix(g.step(n,.3,.7),dark(b,.72),b);col=g.mix(g.mul(g.step(g.noise(40,6,.7,seed=42),.5,.75),.3),col,dark(b,.55))
    pits=g.mul(g.step(g.voro(46),.17,.07),g.step(g.noise(5,3,.5,seed=43),.5,.6));run=g.step(g.noise(9,5,.6,(1,1,.07),seed=44),.52,.72);side,up=flat(g);h=g.add(g.mul(g.noise(30,8,.7,seed=45),.6),g.mul(pits,-1.))
    col=g.mix(g.mul(g.mul(run,g.inv(up)),.5),col,(.1,.085,.06));col=g.mix(g.mul(pits,.7),col,dark(b,.24))
    along=g.fmix(side,g.x,g.y)
    if ties:
        a=g.op('PINGPONG',g.add(along,20.07),.275);z=g.op('PINGPONG',g.add(g.z,-.02),.24);d=g.op('SQRT',g.add(g.mul(a,a),g.mul(z,z)));hole=g.mul(g.step(d,.0125,.009),g.inv(up));cone=g.mul(g.step(d,.022,.014),g.inv(up))
        seam=g.mul(g.step(g.op('PINGPONG',g.add(along,20.345),.55),.005,0),g.inv(up));col=g.mix(g.mul(hole,.85),col,(.02,.018,.015));col=g.mix(g.mul(cone,.3),col,dark(b,.5));col=g.mix(g.mul(seam,.45),col,dark(b,.4));h=g.add(h,g.add(g.mul(cone,-1.6),g.mul(seam,.7)))
        drip=g.mul(g.mul(g.step(a,.018,.004),g.step(g.op('FRACT',g.mul(g.add(g.z,.22),2.083)),.35,.95)),g.inv(up));col=g.mix(g.mul(drip,.35),col,(.12,.07,.035))
    col=g.mix(g.mul(g.step(g.add(g.z,g.mul(n,.14)),low[0]+.07,low[1]),moss),col,(.085,.09,.05));e=g.edge(.012);col=g.mix(g.mul(e,.4),col,tuple(min(1,v*1.35) for v in b))
    col=g.mix(g.mul(g.mul(up,g.step(g.noise(4,7,.7,seed=46),.48,.66)),.45),col,dark(b,.42));return g.done(col,.9,0.,h,.005)
def basin(name,line,film,ring,tone='#98978a'):   # inside of a tank: dry above, coated below the water
    g=G(name);b=hexc(tone);n=g.noise(3,7,.62,seed=61);col=g.mix(g.step(n,.3,.7),dark(b,.72),b);e=g.add(g.z,g.mul(g.noise(6,6,.6,seed=62),.05));wet=g.step(e,line+.035,line+.005)
    f=g.noise(5,8,.7,(1,1,.4),seed=63);c=g.mix(g.step(f,.35,.68),film,tuple(v*1.9+.01 for v in film));col=g.mix(g.mul(wet,.88),col,c);bandm=g.mul(g.step(e,line-.01,line+.012),g.step(e,line+.06,line+.03));col=g.mix(g.mul(bandm,.75),col,ring)
    drip=g.mul(g.step(g.noise(10,6,.65,(1,1,.06),seed=64),.52,.68),g.inv(wet));col=g.mix(g.mul(drip,.6),col,ring);h=g.add(g.mul(g.noise(26,7,.7,seed=65),.7),g.mul(bandm,.6));return g.done(col,g.fmix(wet,.85,.48),0.,h,.005)
def grit(name,c1,c2,size,depth,rough=.95):
    g=G(name);d=g.voro(size,'DISTANCE_TO_EDGE');q=g.n.new('ShaderNodeSeparateColor');g.l.new(g.voro(size,out='Color'),q.inputs[0]);col=g.mix(q.outputs[0],hexc(c1),hexc(c2));col=g.mix(g.step(d,.12,0),col,(.02,.016,.012));return g.done(col,rough,0.,g.add(g.step(d,0,.3),g.mul(g.noise(80,4,.7,seed=66),.3)),depth)
def cake():
    g=G('cake');d=g.voro(5.2,'DISTANCE_TO_EDGE',rnd=.9);w=g.noise(14,6,.7,seed=71);gap=g.step(g.add(d,g.mul(g.add(w,-.5),.07)),.05,.022);fine=g.step(g.add(g.voro(15,'DISTANCE_TO_EDGE'),g.mul(g.add(w,-.5),.1)),.03,.005)
    n=g.noise(9,7,.65,seed=72);col=g.mix(g.step(n,.3,.7),hexc('#4a3223'),hexc('#7d5d41'));lift=g.step(d,.02,.16);col=g.mix(g.mul(lift,.35),col,hexc('#94734f'));col=g.mix(g.mul(fine,.5),col,hexc('#2b1c13'));col=g.mix(gap,col,(.012,.008,.005))
    return g.done(col,.95,0.,g.add(g.add(g.mul(gap,-2.2),g.mul(lift,-.5)),g.add(g.mul(fine,-.5),g.mul(g.noise(50,6,.7,seed=73),.35))),.012)
def compost():
    g=G('compost');n=g.noise(5,8,.7,seed=81);f=g.noise(60,3,.6,(1,.16,.5),seed=82,dist=2.5);f2=g.noise(70,3,.6,(.16,1,.5),seed=83,dist=2.5);s=g.mx(g.step(f,.6,.68),g.step(f2,.62,.7));col=g.mix(g.step(n,.3,.7),hexc('#2f2015'),hexc('#5b4128'));col=g.mix(g.mul(s,.75),col,hexc('#a07a48'));return g.done(col,.97,0.,g.add(g.mul(s,.8),g.mul(g.noise(35,7,.75,seed=84),1.1)),.014)
def timber():
    g=G('timber');side,up=flat(g);n=g.noise(2.5,5,.6,seed=91);r=g.noise(34,5,.6,(1,.05,1),seed=92,dist=.6);v=g.noise(34,5,.6,(1,1,.05),seed=93,dist=.6);k=g.mix(g.step(up,.3,.7),(0,0,0),(1,1,1));q=g.fmix(k,v,r)
    col=g.mix(g.step(q,.3,.7),hexc('#5a4230'),hexc('#957150'));col=g.mix(g.mul(g.step(n,.45,.7),.4),col,hexc('#8d867a'));col=g.mix(g.mul(g.crease(),.6),col,(.03,.022,.015));return g.done(col,.86,0.,g.mul(q,1.),.004)
def window():
    g=G('window');s=g.op('FRACT',g.mul(g.z,26));col=g.mix(g.step(g.add(g.z,g.mul(g.noise(3,2,.5,seed=95),.12)),.35,.78),hexc('#27454b'),hexc('#8db7bf'));col=g.mix(g.mul(g.step(s,.12,.3),.25),col,hexc('#c9d6d2'));return g.done(col,.07,.25)
def plain(name,c,rough,metal=0.,bump=.1):
    g=G(name);b=hexc(c);n=g.noise(4,6,.6,seed=97);col=g.mix(g.step(n,.3,.7),dark(b,.86),b);d=g.crease();col=g.mix(g.mul(d,.55),col,dark(b,.3));col=g.mix(g.mul(g.step(g.noise(9,5,.6,(1,1,.1),seed=98),.55,.75),.22),col,dark(b,.5));return g.done(col,g.add(rough,g.mul(n,.12)),metal,g.mul(g.noise(60,4,.6,seed=99),bump),.002)
def make():
    P=lambda n,c,s=(.3,.05),**k:painted(n,c,soil=s,**k);yard=(-.02,-.28)
    m=dict(wall=wall('wall'),slab=wall('slab','#b3ada0',False,(-.16,-.3),.45),stair=wall('stair','#b9b3a6',False,(-.2,-.3),.3),pad=wall('pad','#a39f95',False,(-.24,-.3),.4),
     raw=basin('raw',.915,(.085,.05,.024),(.04,.024,.012)),mixed=basin('mixed',.965,(.075,.075,.035),(.035,.04,.016)),clear=basin('clear',1.05,(.12,.16,.12),(.05,.075,.035),'#a7a89c'),
     gravel=grit('gravel','#8f897d','#5f5a51',17,.012),sand=grit('sand','#b79a6b','#8f764e',90,.002),cake=cake(),compost=compost(),timber=timber(),window=window(),
     teal=P('teal','#3a8f8b',gloss=.3),blue=P('blue','#2f6690',yard,gloss=.32),green=P('green','#2f7d55',gloss=.34),engine=P('engine','#4c8a80',gloss=.34),yellow=P('yellow','#e0a020',None,gloss=.34),red=P('red','#b3261c',None,gloss=.28),orange=P('orange','#cf6f26',gloss=.33),hot=P('hot','#b9592c',None,gloss=.4),gas=P('gas','#d9a02c',None,gloss=.32),
     white=P('white','#e6e8e1',yard,gloss=.3,wear=.6,rusty=.07),clad=P('clad','#7d939d',(.0,-.26),gloss=.42),mill=P('mill','#a3ab9f',(.6,-.3),gloss=.5,wear=1.6),roofing=P('roofing','#2c4149',None,gloss=.42),zinc=metalm('zinc','#a9b3b5',.42,spangle=True),tank=P('tank','#93aba7',yard,gloss=.4,wear=1.2),frp=P('frp','#8fa39a',yard,gloss=.5,wear=.3),
     dark=P('dark','#26343a',None,gloss=.45,wear=.4),cut=P('cut','#b0492f',None,gloss=.5),galv=metalm('galv','#b4babb',.36,spangle=True),steel=metalm('steel','#a9b0b2',.3),stainless=metalm('stainless','#c6cbca',.24,brush=True),copper=metalm('copper','#b8713e',.3),cast=metalm('cast','#5c6365',.5),
     rubber=plain('rubber','#1c2122',.72),hdpe=plain('hdpe','#dfe3cf',.42),membrane=plain('membrane','#2c69a3',.34),cloth=plain('cloth','#33594a',.5),brick=plain('brick','#8a8b83',.85),scale=scale())
    return m

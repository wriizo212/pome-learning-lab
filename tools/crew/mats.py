# Procedural finishes. Each returns colour, roughness, metal and height sockets, used both for the preview and for baking.
import bpy, math
class G:
    def __init__(s,name):
        s.m=bpy.data.materials.new(name);s.m.use_nodes=True;s.t=s.m.node_tree;s.t.nodes.clear();s.n=s.t.nodes;s.l=s.t.links
        g=s.n.new('ShaderNodeNewGeometry');s.pos=g.outputs['Position'];s.nor=g.outputs['Normal'];x=s.n.new('ShaderNodeSeparateXYZ');s.l.new(s.pos,x.inputs[0]);s.x,s.y,s.z=x.outputs
    def put(s,sock,v):
        if isinstance(v,bpy.types.NodeSocket): s.l.new(v,sock)
        elif isinstance(v,(tuple,list)) and len(v)==3 and sock.type=='RGBA': sock.default_value=(*v,1)
        else: sock.default_value=v
    def op(s,o,a,b=0.,c=0.,clamp=False):
        n=s.n.new('ShaderNodeMath');n.operation=o;n.use_clamp=clamp
        for i,v in enumerate((a,b,c)): s.put(n.inputs[i],v)
        return n.outputs[0]
    def add(s,a,b): return s.op('ADD',a,b)
    def mul(s,a,b): return s.op('MULTIPLY',a,b)
    def inv(s,a): return s.op('SUBTRACT',1.,a)
    def mx(s,a,b): return s.op('MAXIMUM',a,b)
    def step(s,v,lo,hi):  # smooth ramp 0..1, also downwards when lo>hi
        n=s.n.new('ShaderNodeMapRange');n.interpolation_type='SMOOTHSTEP';s.put(n.inputs[0],v)
        if lo<hi: n.inputs[1].default_value,n.inputs[2].default_value=lo,hi;return n.outputs[0]
        n.inputs[1].default_value,n.inputs[2].default_value=hi,lo;n.inputs[3].default_value,n.inputs[4].default_value=1,0;return n.outputs[0]
    def noise(s,scale=5,detail=6,rough=.55,stretch=(1,1,1),seed=0,dist=0):
        c=s.n.new('ShaderNodeVectorMath');c.operation='MULTIPLY_ADD';s.l.new(s.pos,c.inputs[0]);c.inputs[1].default_value=stretch;c.inputs[2].default_value=(seed*3.7,seed*1.9,seed*2.3)
        n=s.n.new('ShaderNodeTexNoise');s.l.new(c.outputs[0],n.inputs['Vector']);n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=detail;n.inputs['Roughness'].default_value=rough;n.inputs['Distortion'].default_value=dist;return n.outputs[0]
    def voro(s,scale,feature='F1',stretch=(1,1,1),out='Distance',rnd=1):
        c=s.n.new('ShaderNodeVectorMath');c.operation='MULTIPLY';s.l.new(s.pos,c.inputs[0]);c.inputs[1].default_value=stretch
        n=s.n.new('ShaderNodeTexVoronoi');n.feature=feature;s.l.new(c.outputs[0],n.inputs['Vector']);n.inputs['Scale'].default_value=scale;n.inputs['Randomness'].default_value=rnd;return n.outputs[out]
    def mix(s,f,a,b):
        n=s.n.new('ShaderNodeMix');n.data_type='RGBA';s.put(n.inputs['Factor'],f);s.put([i for i in n.inputs if i.name=='A' and i.type=='RGBA'][0],a);s.put([i for i in n.inputs if i.name=='B' and i.type=='RGBA'][0],b);return [o for o in n.outputs if o.type=='RGBA'][0]
    def fmix(s,f,a,b):
        n=s.n.new('ShaderNodeMix');s.put(n.inputs[0],f);s.put(n.inputs[2],a);s.put(n.inputs[3],b);return n.outputs[0]
    def edge(s,r=.008):
        b=s.n.new('ShaderNodeBevel');b.samples=6;b.inputs[0].default_value=r;d=s.n.new('ShaderNodeVectorMath');d.operation='DOT_PRODUCT';s.l.new(b.outputs[0],d.inputs[0]);s.l.new(s.nor,d.inputs[1]);return s.step(d.outputs['Value'],.985,.80)
    def crease(s,d=.05):
        a=s.n.new('ShaderNodeAmbientOcclusion');a.samples=8;a.inputs['Distance'].default_value=d;return s.step(a.outputs['AO'],.8,.25)
    def done(s,col,rough,metal,height=0.,depth=.004):
        s.col,s.rough,s.metal=col,rough,metal;p=s.n.new('ShaderNodeBsdfPrincipled');s.put(p.inputs['Base Color'],col);s.put(p.inputs['Roughness'],rough);s.put(p.inputs['Metallic'],metal)
        if isinstance(height,bpy.types.NodeSocket):
            b=s.n.new('ShaderNodeBump');b.inputs['Distance'].default_value=depth;b.inputs['Strength'].default_value=1;s.l.new(height,b.inputs['Height']);s.l.new(b.outputs[0],p.inputs['Normal'])
        s.p=p;s.e=s.n.new('ShaderNodeEmission');s.o=s.n.new('ShaderNodeOutputMaterial');s.l.new(p.outputs[0],s.o.inputs[0]);return s
    def show(s,what):
        if what=='shade': s.l.new(s.p.outputs[0],s.o.inputs[0]);return
        v=getattr(s,what);
        for l in list(s.e.inputs[0].links): s.l.remove(l)
        if isinstance(v,bpy.types.NodeSocket): s.l.new(v,s.e.inputs[0])
        else: s.e.inputs[0].default_value=(*v,1) if isinstance(v,(tuple,list)) else (v,v,v,1)
        s.l.new(s.e.outputs[0],s.o.inputs[0])
def hexc(h):
    f=lambda c:c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2],16)/255) for i in(1,3,5))
def dark(c,k): return tuple(v*k for v in c)
RUST1,RUST2=hexc('#6e3a1c'),hexc('#a5622f')
def painted(name,base,weld=False,wear=1.,gloss=.36,height=True,soil=True,rusty=1.):
    g=G(name);b=hexc(base);big=g.noise(1.3,4,.5,seed=1);fine=g.noise(38,5,.6,seed=2);run=g.noise(7,5,.6,(1,1,.07),seed=3)
    col=g.mix(g.step(big,.35,.7),dark(b,.86),tuple(min(1,v*1.12+.012) for v in b))          # sun-faded patches
    col=g.mix(g.mul(g.step(run,.5,.72),.5),col,dark(b,.55))                                  # rain runs
    chalk=g.noise(12,6,.65,(1,1,.35),seed=4);col=g.mix(g.mul(g.step(chalk,.55,.8),.22),col,tuple(.55*v+.3 for v in b))
    dirt=g.crease();col=g.mix(g.mul(dirt,.6),col,(.075,.06,.042))
    if soil: hi,lo=(.95,.45) if soil is True else soil;low=g.mul(g.step(g.add(g.z,g.mul(fine,.25*(hi-lo)/.5)),hi,lo),.55);col=g.mix(low,col,(.23,.17,.105))
    n=g.noise(16,8,.68,seed=6);e=g.mul(g.edge(),g.step(n,.44,.6));spot=g.step(g.noise(9,9,.72,seed=7),.735-.02*wear,.765)
    rust=g.mx(e,spot) if rusty==1. else g.mul(g.mx(e,spot),rusty);h=g.mul(fine,.12)
    if weld:
        ang=g.op('ARCTAN2',g.x,g.mul(g.y,-1.));beads=None
        for yy in(1.5,2.6):
            d=g.op('ABSOLUTE',g.op('SUBTRACT',g.z,yy));w=g.step(d,.02,.0);beads=w if beads is None else g.mx(beads,w)
        for lo,hi,off in((0,1.5,.3),(1.5,2.6,1.25),(2.6,3.75,.72)):
            q=g.op('PINGPONG',g.add(ang,off+7.),math.pi/3);w=g.step(g.mul(q,1.25),.017,0);inside=g.mul(g.op('GREATER_THAN',g.z,lo),g.op('LESS_THAN',g.z,hi));beads=g.mx(beads,g.mul(w,inside))
        ripple=g.noise(90,2,.5,seed=9);h=g.add(h,g.mul(beads,g.add(.8,g.mul(ripple,.5))))
        near=g.mul(g.step(beads,.02,.6),g.step(g.noise(6,8,.7,seed=8),.5,.62));rust=g.mx(rust,g.mul(near,.85))
        # stains that run down from the welds
        col=g.mix(g.mul(g.mul(g.step(g.noise(11,4,.6,(1,1,.05),seed=11),.56,.7),g.step(g.op('PINGPONG',g.add(g.z,-.4),1.1),.2,1.05)),.42),col,(.17,.085,.04))
        h=g.add(h,g.mul(g.noise(1.6,2,.5,seed=12),1.6))  # plates are never perfectly flat
    h=g.add(h,g.mul(rust,g.add(-.25,g.mul(g.noise(60,4,.7,seed=13),.5))))
    rc=g.mix(g.noise(30,5,.6,seed=14),RUST1,RUST2);col=g.mix(rust,col,rc)
    ro=g.add(gloss,g.mul(big,.16));ro=g.fmix(g.mul(dirt,.7),ro,.8);ro=g.fmix(rust,ro,.92)
    return g.done(col,ro,g.mul(rust,.0),h,.0035)
def metalm(name,base,rough,spangle=False,brush=False,wet=False):
    g=G(name);b=hexc(base);n=g.noise(9,6,.6,seed=21);col=g.mix(g.step(n,.3,.75),dark(b,.78),b);ro=g.add(rough,g.mul(n,.16));h=g.mul(g.noise(50,4,.6,seed=22),.12)
    if spangle:
        c=g.voro(34,out='Color');s=g.n.new('ShaderNodeSeparateColor');g.l.new(c,s.inputs[0]);col=g.mix(g.mul(s.outputs[0],.55),col,dark(b,.6));ro=g.add(ro,g.mul(s.outputs[1],.16))
        col=g.mix(g.mul(g.step(g.noise(14,8,.7,seed=24),.6,.7),.55),col,(.5,.5,.47))
    if brush: q=g.noise(60,3,.6,(1,1,.03),seed=23);ro=g.add(ro,g.mul(q,.12));h=g.add(h,g.mul(q,.2))
    d=g.crease(.035);r=g.mul(d,g.step(g.noise(18,8,.7,seed=25),.42,.62));col=g.mix(g.mul(d,.7),col,(.07,.055,.04));col=g.mix(g.mul(r,.8 if not brush else .35),col,RUST1);ro=g.fmix(g.mul(d,.7),ro,.85);me=g.fmix(g.mx(g.mul(d,.7),g.mul(r,.9)),1.,.1)
    if wet:   # brown film left by the water below the overflow level
        f=g.mul(g.step(g.add(g.z,g.mul(g.noise(8,5,.6,seed=26),.12)),3.45,3.36),g.add(.1,g.mul(g.step(g.noise(7,8,.7,(1,1,.4),seed=27),.5,.72),.42)));col=g.mix(f,col,(.12,.072,.032));me=g.fmix(f,me,.15);ro=g.fmix(f,ro,.42)
    return g.done(col,ro,me,h,.0025)
def lining():
    g=G('lining');n=g.noise(3,6,.6,seed=31);col=g.mix(g.step(n,.3,.7),hexc('#6f8780'),hexc('#8fa39a'));edge=g.add(g.z,g.mul(g.noise(5,6,.6,seed=32),.09))
    wet=g.step(edge,3.44,3.38);drip=g.noise(9,6,.65,(1,1,.05),seed=33)
    col=g.mix(g.mul(g.mul(g.inv(wet),g.step(drip,.52,.66)),.7),col,(.13,.075,.035));film=g.add(.52,g.mul(g.step(g.noise(6,9,.72,(1,1,.5),seed=34),.4,.7),.38));col=g.mix(g.mul(wet,film),col,(.105,.07,.036))
    line=g.mul(g.step(edge,3.37,3.40),g.step(edge,3.47,3.42));col=g.mix(g.mul(line,.75),col,(.055,.036,.02))
    col=g.mix(g.mul(g.step(edge,1.45,.9),.6),col,(.045,.03,.018))
    h=g.add(g.mul(g.noise(26,7,.7,seed=35),.6),g.mul(line,.6));return g.done(col,g.fmix(wet,.62,.5),0.,h,.005)
def concrete(name='concrete',base='#a7a196'):
    g=G(name);b=hexc(base);n=g.noise(2.2,8,.62,seed=41);col=g.mix(g.step(n,.3,.7),dark(b,.68),b);col=g.mix(g.mul(g.step(g.noise(40,6,.7,seed=42),.5,.75),.35),col,dark(b,.5))
    pits=g.step(g.voro(46),.17,.07);pits=g.mul(pits,g.step(g.noise(5,3,.5,seed=43),.5,.6));run=g.step(g.noise(8,5,.6,(1,1,.08),seed=44),.52,.7);col=g.mix(g.mul(run,.45),col,(.1,.085,.06));col=g.mix(g.mul(pits,.7),col,dark(b,.22))
    col=g.mix(g.mul(g.step(g.add(g.z,g.mul(n,.14)),.24,.1),.6),col,(.085,.09,.05))
    board=g.step(g.op('PINGPONG',g.add(g.z,.02),.062),.006,.0);h=g.add(g.add(g.mul(g.noise(30,8,.7,seed=45),.7),g.mul(pits,-1.1)),g.mul(board,.45));return g.done(col,.9,0.,h,.005)
def sludge():
    g=G('sludge');v=g.voro(26,'SMOOTH_F1');d=g.voro(26,'DISTANCE_TO_EDGE');n=g.noise(7,6,.6,seed=51);col=g.mix(g.step(n,.35,.68),hexc('#2a1c12'),hexc('#5a3d26'));col=g.mix(g.step(d,.1,.0),col,(.008,.006,.004))
    c=g.n.new('ShaderNodeSeparateColor');g.l.new(g.voro(26,out='Color'),c.inputs[0]);col=g.mix(g.mul(c.outputs[0],.4),col,hexc('#5d4029'));h=g.add(g.step(d,0,.3),g.mul(g.noise(60,5,.7,seed=52),.25));return g.done(col,g.fmix(n,.55,.8),0.,h,.009)
def scale():
    g=G('scale');k=g.op('PINGPONG',g.add(g.z,.0),.05);t=g.step(k,.007,.004);j=g.step(g.op('PINGPONG',g.z,.25),.012,.008);col=g.mix(t,(.8,.8,.76),(.02,.02,.02));return g.done(g.mix(j,col,(.5,.03,.02)),.45,0.)
def make():
    return dict(paint=painted('paint','#5d9184',True),roof=painted('roof','#68998d',False,1.4,.42,soil=False),teal=painted('teal','#3a8f8b',gloss=.3),yellow=painted('yellow','#e0a020',gloss=.34,soil=False),red=painted('red','#b3261c',gloss=.3,soil=False),cut=painted('cut','#b0492f',gloss=.5,soil=False),
        galv=metalm('galv','#b4babb',.36,spangle=True),steel=metalm('steel','#a9b0b2',.3),stainless=metalm('stainless','#c6cbca',.24,brush=True,wet=True),lining=lining(),concrete=concrete(),grout=concrete('grout','#8d897f'),sludge=sludge(),scale=scale())

# Finishes of the crew. Patterns follow the cloth as it was cut (the 'rest' place of each point), so seams and tape bend with the folds.
# Colour is near white where the page adds the worker's own colour; the metal channel says where it must not (1: keep the colour as painted).
from mats import *
class C(G):
    def __init__(s,name):
        super().__init__(name);a=s.n.new('ShaderNodeAttribute');a.attribute_name='rest';x=s.n.new('ShaderNodeSeparateXYZ');s.l.new(a.outputs['Vector'],x.inputs[0]);s.pos=a.outputs['Vector'];s.x,s.y,s.z=x.outputs
    def ab(s,v): return s.op('ABSOLUTE',v)
    def sub(s,a,b): return s.op('SUBTRACT',a,b)
    def line(s,v,c,w,soft=.0004): return s.step(s.ab(s.sub(v,c)),w+soft,w)      # 1 on a line v=c, half width w
    def near(s,v,a,b,soft=.0004): return s.mul(s.step(v,a-soft,a+soft),s.step(v,b+soft,b-soft))
    def dash(s,v,p,share=.62): return s.step(s.op('PINGPONG',v,p/2),p/2*(1-share)-.0001,p/2*(1-share)+.0002)
    def weave(s,n=520.,twill=True):
        d=s.add(s.x,s.z);a=s.op('SINE',s.mul(s.add(s.mul(d,1.),s.mul(s.y,1.)) if twill else s.y,n*2*math.pi/2));b=s.op('SINE',s.mul(d,n*2*math.pi/2));return s.op('MULTIPLY_ADD',a,.32,s.op('MULTIPLY_ADD',b,.18,.5))
    def cloth(s,base=.80,rough=.92,soil=1.,weave=520,twill=True,knees=None):
        w=s.weave(weave,twill);n=s.noise(9,6,.6,seed=3);f=s.noise(60,4,.6,seed=4);col=s.mix(s.step(n,.3,.7),(base*.80,)*3,(base*1.06,)*3);col=s.mix(s.mul(w,.30),col,(base*.62,)*3);s.cr=s.crease(.020);col=s.mix(s.mul(s.cr,.62),col,(base*.22,base*.21,base*.20))
        e=s.edge(.0035);col=s.mix(s.mul(e,.34),col,(min(1,base*1.32),)*3)
        dirt=s.mul(s.step(s.noise(7,8,.7,seed=5),.56,.74),.20*soil)
        if knees is not None: dirt=s.mx(dirt,s.mul(knees,s.add(.02,s.mul(n,.55))))
        s.keep=s.mul(dirt,.75);col=s.mix(dirt,col,(.24,.185,.13));s.h=s.add(s.mul(w,.10),s.mul(f,.22));return col,rough
def hexk(h,k=1.): return tuple(v*k for v in hexc(h))
def make():
    m={}
    # work trousers and shirt
    g=C('navy');ax=g.ab(g.x);knee=g.mx(g.mul(g.step(g.ab(g.sub(g.z,-.205)),.055,.01),g.step(g.y,-.01,.02)),g.mul(g.step(g.z,-.30,-.36),.9));knee=g.mul(knee,g.step(ax,.13,.12));col,ro=g.cloth(knees=knee)
    legx=g.sub(ax,.069);seam=g.mul(g.line(g.y,.0,.0006),g.step(g.z,-.02,-.03));side=g.mul(g.line(g.y,.002,.0007),g.step(ax,.098,.102));side=g.mul(side,g.step(g.z,.06,.05))
    fly=g.mul(g.mul(g.line(g.x,.0,.0006),g.near(g.z,-.03,.05)),g.step(g.y,.0,.004));fly2=g.mul(g.mul(g.line(g.x,.0085,.0006),g.near(g.z,-.02,.05)),g.step(g.y,.0,.004))
    st=g.mx(g.mul(g.line(g.y,.0055,.0007),g.step(ax,.098,.102)),fly2);st=g.mul(g.mul(st,g.dash(g.z,.0048)),g.step(g.z,.06,.05))
    # cargo pocket on the thigh: patch, flap, stitching
    pz=g.sub(g.z,-.118);py=g.sub(g.y,-.002);on=g.step(ax,.092,.096);inp=g.mul(g.mul(g.step(g.ab(pz),.0375,.0365),g.step(g.ab(py),.0305,.0295)),on);flap=g.mul(g.mul(g.near(pz,.014,.0405),g.step(g.ab(py),.0325,.0315)),on)
    pst=g.mul(g.mul(g.mx(g.line(g.ab(py),.0270,.0006),g.line(pz,-.0335,.0006)),inp),g.dash(g.add(pz,py),.0048));pst=g.mx(pst,g.mul(g.mul(g.mx(g.line(pz,.0175,.0006),g.line(g.ab(py),.0290,.0006)),flap),g.dash(g.add(pz,py),.0048)))
    # knee patch, and reflective tape below it
    kp=g.mul(g.mul(g.near(g.z,-.245,-.155),g.step(g.y,.012,.016)),g.step(ax,.135,.125));kst=g.mul(g.mul(g.mx(g.line(g.z,-.2415,.0006),g.line(g.z,-.1585,.0006)),kp),g.dash(g.x,.0048))
    tape=g.mul(g.near(g.z,-.288,-.270),g.step(ax,.13,.125));cuff=g.mul(g.near(g.z,.0465,.0475),g.step(ax,.13,.14))
    # sleeve: cuff with a button, seam under the arm
    slv=g.step(ax,.118,.122);slv=g.mul(slv,g.step(g.z,.030,.034));cf=g.mul(slv,g.line(g.z,.0630,.0007));cs=g.mul(g.mul(slv,g.line(g.z,.0600,.0006)),g.dash(g.add(g.x,g.y),.0048));ss=g.mul(slv,g.mul(g.line(g.y,-.004,.0006),g.step(ax,.160,.155)))
    lines=g.mx(g.mx(g.mx(seam,side),g.mx(fly,cf)),ss);pic=g.mx(g.mx(st,pst),g.mx(kst,cs));edgep=g.mx(g.sub(g.step(g.ab(pz),.0385,.0365),0.),0.)
    col=g.mix(g.mul(lines,.75),col,(.10,.10,.10));col=g.mix(g.mul(pic,.75),col,(1.,1.,1.));col=g.mix(g.mul(kp,.18),col,(.45,.45,.45))
    hx=g.op('PINGPONG',g.add(g.z,g.mul(g.x,.0)),.0012);refl=g.mix(g.step(g.voro(700),.2,.4),hexc('#c9cdc2'),hexc('#a4a99f'));col=g.mix(tape,col,g.mix(g.mul(g.step(g.noise(14,7,.7,seed=8),.5,.7),.4),refl,hexc('#8b8577')))
    h=g.add(g.h,g.add(g.mul(inp,.9),g.add(g.mul(flap,.8),g.add(g.mul(kp,.55),g.add(g.mul(tape,.6),g.mul(lines,-1.2))))));h=g.add(h,g.mul(pic,.35))
    m['navy']=g.done(col,g.fmix(tape,ro,.45),g.mx(tape,g.keep),h,.0011)
    # hi-vis vest: two bands round the body, one over each shoulder, a zip, pockets, bound edges
    g=C('hivis');ax=g.ab(g.x);col,ro=g.cloth(.93,.86,.75,430,False);w=.0100
    b1=g.line(g.z,.1300,w);b2=g.line(g.z,.1900,w);br=g.mul(g.line(ax,.0790,.0092),g.step(g.z,.1990,.2010));t=g.mx(g.mx(b1,b2),br)
    ed=g.mx(g.mul(g.mx(g.line(g.z,.1300,w+.0026),g.line(g.z,.1900,w+.0026)),1.),g.mul(g.line(ax,.0790,.0118),g.step(g.z,.1990,.2010)));tst=g.mul(g.mx(g.mx(g.line(g.ab(g.sub(g.z,.13)),w-.0012,.0005),g.line(g.ab(g.sub(g.z,.19)),w-.0012,.0005)),g.mul(g.line(g.ab(g.sub(ax,.079)),.0080,.0005),g.step(g.z,.199,.201))),g.dash(g.add(g.x,g.add(g.y,g.z)),.0046))
    glass=g.mix(g.step(g.voro(650),.15,.45),hexc('#dfe3da'),hexc('#b3b8b0'));glass=g.mix(g.mul(g.step(g.noise(16,7,.7,seed=8),.5,.7),.35),glass,hexc('#8f8878'));frontp=g.step(g.y,.0,.004)
    zipb=g.mul(g.line(g.x,.0,.0052),frontp);teeth=g.mul(g.mul(g.line(g.x,.0,.0017),frontp),g.dash(g.z,.0026,.6));zs=g.mul(g.mul(g.line(ax,.0082,.0005),frontp),g.dash(g.z,.0046))
    pz=g.sub(g.z,.078);px=g.sub(ax,.062);pk=g.mul(g.mul(g.step(g.ab(pz),.0305,.0295),g.step(g.ab(px),.0345,.0335)),frontp);fl=g.mul(g.mul(g.near(pz,.016,.0325),g.step(g.ab(px),.0360,.0350)),frontp);ps=g.mul(g.mul(g.mx(g.line(g.ab(px),.0312,.0005),g.line(pz,-.0272,.0005)),pk),g.dash(g.add(pz,g.x),.0046))
    hemz=g.mul(g.line(g.z,.0165,.0005),g.dash(g.add(g.x,g.y),.0046))
    col=g.mix(g.mul(g.mx(g.mx(tst,zs),g.mx(ps,hemz)),.55),col,(.55,.55,.55));col=g.mix(t,col,glass);col=g.mix(g.mul(tst,.5),col,(.45,.45,.43));col=g.mix(zipb,col,hexc('#24282b'));col=g.mix(teeth,col,hexc('#8d9396'))
    keep=g.mx(g.mx(t,zipb),g.keep);h=g.add(g.h,g.add(g.mul(ed,.5),g.add(g.mul(t,.45),g.add(g.mul(pk,.8),g.add(g.mul(fl,.7),g.add(g.mul(zipb,.4),g.mul(teeth,.8)))))))
    m['hivis']=g.done(col,g.fmix(t,ro,.38),keep,h,.0011)
    # skin: pores, small freckles, a redder nose and ears, a shadow of beard is left to the page
    g=C('skin');n=g.noise(26,6,.6,seed=11);f=g.noise(150,3,.6,seed=12);col=g.mix(g.step(n,.3,.7),(.86,.82,.80),(1.,.98,.965));fr=g.mul(g.step(g.voro(210,rnd=1.),.16,.08),g.step(g.noise(22,3,.5,seed=13),.52,.64));col=g.mix(g.mul(fr,.30),col,(.52,.38,.32));col=g.mix(g.mul(g.crease(.010),.40),col,(.52,.30,.26))
    p=g.voro(620,'SMOOTH_F1');col=g.mix(g.mul(g.step(p,.25,.05),.10),col,(.60,.48,.42));h=g.add(g.mul(g.step(p,.0,.45),.55),g.mul(f,.55));m['skin']=g.done(col,g.fmix(n,.50,.62),0.,h,.00045)
    g=C('hair');a=g.noise(170,4,.6,(1,1,.10),seed=21,dist=.35);b=g.noise(18,3,.5,(1,1,.3),seed=22);col=g.mix(g.step(a,.35,.65),(.42,.41,.40),(1.,.98,.95));col=g.mix(g.mul(g.step(b,.45,.7),.4),col,(.35,.34,.33));m['hair']=g.done(col,.62,0.,a,.0030)
    # helmet shell: smooth plastic with scuffs, dust in the corners and a maker's sticker
    def plastic(name,base=.93,rough=.30):
        g=C(name);n=g.noise(8,5,.6,seed=31);sc=g.step(g.noise(46,7,.7,(1,.25,1),seed=32),.63,.70);sc2=g.step(g.noise(30,8,.72,(.3,1,1),seed=33),.66,.70);col=g.mix(g.step(n,.3,.7),(base*.92,)*3,(base,)*3);s_=g.mx(sc,sc2);col=g.mix(g.mul(s_,.30),col,(base*.62,)*3);d=g.crease(.012);col=g.mix(g.mul(d,.6),col,(.24,.21,.17));dust=g.mul(g.step(g.noise(11,8,.7,seed=34),.5,.75),.20);col=g.mix(dust,col,(.52,.44,.34));return g,col,g.fmix(s_,g.add(rough,g.mul(n,.10)),.6),g.mul(g.mx(d,dust),.55),g.add(g.mul(n,.05),g.mul(s_,-.20))
    g,col,ro,k,h=plastic('shell');ax=g.ab(g.x);side=g.step(ax,.088,.092);rb=g.mul(g.near(g.z,.166,.1745),1.);rb=g.mul(rb,g.step(g.y,.055,.050));tapeh=g.mul(g.mul(g.near(g.z,.163,.175),g.step(g.y,-.030,-.036)),1.);stick=g.mul(g.mul(g.step(ax,.0135,.0130),g.near(g.z,.176,.198)),g.step(g.y,.03,.04));bar=g.mul(stick,g.near(g.z,.184,.190));glass=g.mix(g.step(g.voro(650),.15,.45),hexc('#dfe3da'),hexc('#b3b8b0'))
    col=g.mix(tapeh,col,glass);col=g.mix(stick,col,hexc('#1f6f5c'));col=g.mix(bar,col,hexc('#e7efe2'));m['shell']=g.done(col,ro,g.mx(g.mx(k,tapeh),stick),h,.0009)
    g,col,ro,k,h=plastic('shell2',.90,.38);seal=g.step(g.ab(g.x),.1040,.1034);col=g.mix(seal,col,hexc('#1b1f20'));m['shell2']=g.done(col,g.fmix(seal,ro,.75),g.mx(k,seal),h,.0009)
    def plain(name,c,rough,amp=.25,depth=.0008,scale=90,wear='#6b6a66',keep=1.):
        g=C(name);n=g.noise(12,6,.6,seed=41);f=g.noise(scale,5,.65,seed=42);col=g.mix(g.step(n,.3,.7),hexk(c,.75),hexk(c,1.15));col=g.mix(g.mul(g.edge(.0016),.45),col,hexc(wear));col=g.mix(g.mul(g.crease(.010),.6),col,hexk(c,.25));return g,col,g.add(rough,g.mul(n,.1)),f
    g,col,ro,f=plain('strap','#22282a',.8);m['strap']=g.done(col,ro,1.,g.mul(f,.5),.0006)
    g,col,ro,f=plain('radio','#1d2122',.52);scr=g.mul(g.mul(g.near(g.z,.249,.258),g.line(g.x,.078,.0085)),g.step(g.y,.10,.101));lab=g.mul(g.mul(g.near(g.z,.2125,.2185),g.line(g.x,.078,.007)),g.step(g.y,.10,.101));col=g.mix(scr,col,hexc('#7fa08a'));col=g.mix(lab,col,hexc('#c9a13a'));m['radio']=g.done(col,g.fmix(scr,ro,.25),1.,g.mul(f,.4),.0005)
    # photo pass: name lines, a face in a square, a coloured head line
    g=C('badge');x=g.sub(g.x,-.062);z=g.sub(g.z,.2225);col=g.mix(g.step(z,.0095,.0099),hexc('#eef0ea'),hexc('#1c6b58'));pic=g.mul(g.line(x,-.0125,.0062),g.near(z,-.0125,.0065));sky=g.mix(g.step(g.op('SQRT',g.add(g.mul(g.add(x,.0125),g.add(x,.0125)),g.mul(z,z))),.0036,.0032),hexc('#9fb8c4'),hexc('#8a5a40'));col=g.mix(pic,col,sky)
    for i,(z0,w) in enumerate(((.0045,.0085),(.0005,.0065),(-.0035,.0085),(-.0085,.0100))): col=g.mix(g.mul(g.line(x,.0065,w),g.line(z,z0,.0009 if i<3 else .0019)),col,hexc('#39474c'))
    col=g.mix(g.step(g.z,.2385,.239),col,hexc('#8f989a'));m['badge']=g.done(col,.30,1.)
    # boots
    g=C('leather');n=g.noise(16,7,.65,seed=51);v=g.voro(620);col=g.mix(g.step(n,.3,.7),hexc('#2e211a'),hexc('#57402f'));col=g.mix(g.mul(g.step(v,.3,.55),.4),col,hexc('#1d1511'));col=g.mix(g.mul(g.edge(.004),.5),col,hexc('#8b6d52'));mud=g.step(g.add(g.z,g.mul(g.noise(20,6,.65,seed=52),.05)),-.355,-.385);col=g.mix(g.mul(mud,.55),col,hexc('#7a5a3c'));col=g.mix(g.mul(g.crease(.012),.6),col,(.02,.014,.010))
    y=g.y;cap_=g.mul(g.line(y,.0855,.0007),g.step(g.z,-.3665,-.3675));s1=g.mul(g.mul(g.line(y,.0830,.0006),g.step(g.z,-.3665,-.3675)),g.dash(g.x,.0044));hl=g.mul(g.line(y,-.0185,.0007),g.step(g.z,-.352,-.356));top=g.mul(g.line(g.z,-.3065,.0008),1.);ln=g.mx(g.mx(cap_,hl),top);col=g.mix(g.mul(ln,.7),col,(.02,.014,.010));col=g.mix(g.mul(s1,.7),col,hexc('#b79c6d'));cr=g.mul(g.op('SINE',g.mul(g.add(g.z,g.mul(y,.5)),900.)),g.mul(g.step(y,.02,.04),g.step(y,.07,.055)))
    m['leather']=g.done(col,g.fmix(mud,.55,.9),1.,g.add(g.add(g.mul(v,.12),g.mul(n,.4)),g.add(g.mul(ln,-1.),g.mul(cr,.18))),.0011)
    g,col,ro,f=plain('rubber','#17191a',.86,wear='#5e5347');m['rubber']=g.done(g.mix(g.mul(g.step(g.noise(14,6,.65,seed=53),.45,.6),.5),col,hexc('#6e5338')),ro,1.,f,.0008)
    g=C('lace');a=g.op('SINE',g.mul(g.add(g.x,g.mul(g.z,.8)),3200.));m['lace']=g.done(g.mix(g.step(a,-.4,.4),hexc('#5b4a30'),hexc('#b8a06c')),.9,1.,a,.0004)
    g=C('canvas');col,ro=g.cloth(1.,.9,.8,300,False);h=g.h;d=g.mx(g.line(g.z,.0245,.0008),0.);m['canvas']=g.done(g.mix(1.,(0,0,0),g.mix(g.mul(g.noise(60,4,.6,seed=61),.6),hexc('#1f2624'),hexc('#3a4440'))),ro,1.,g.add(h,g.mul(d,-1.)),.0011)
    g=C('canvas2');col,ro=g.cloth(.86,.93,.9,300,False);r=g.op('SQRT',g.add(g.mul(g.x,g.x),g.mul(g.y,g.y)));rs=g.mul(g.step(r,.103,.105),g.step(g.op('PINGPONG',g.sub(r,.106),.0045),.0007,.0002));bd=g.near(g.z,.142,.158);bd=g.mul(bd,g.step(r,.1075,.106));col=g.mix(g.mul(rs,.5),col,(.4,.4,.4));col=g.mix(g.mul(bd,.55),col,(.25,.25,.25));m['canvas2']=g.done(col,ro,g.keep,g.add(g.h,g.mul(rs,-.8)),.0011)
    g=C('glove');n=g.noise(34,7,.65,seed=71);v=g.voro(330);col=g.mix(g.step(n,.3,.7),(.72,.70,.66),(1.,.98,.94));col=g.mix(g.mul(g.step(v,.3,.6),.35),col,(.55,.52,.46));stn=g.step(g.noise(18,7,.7,seed=72),.55,.72);col=g.mix(g.mul(stn,.45),col,(.32,.25,.18));m['glove']=g.done(col,.86,0.,g.add(g.mul(v,.5),g.mul(n,.6)),.0012)
    g=C('plain');m['plain']=g.done((1.,1.,1.),.62,0.)   # eyes, lips and brows take their colour from the page
    return m

# Eight small river animals as glossy vinyl toys. Original shapes, made here from simple bodies.
import bpy,math,sys
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:];size=int(args[0]);smp=int(args[1]);only=args[2:]
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(name,c,rough=.28,sub=.25,metal=0,alpha=1,trans=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];rgb=[((x/255+.055)/1.055)**2.4 if x>10 else x/255/12.92 for x in c]
    b.inputs['Base Color'].default_value=(*rgb,1);b.inputs['Roughness'].default_value=rough;b.inputs['Subsurface Weight'].default_value=sub;b.inputs['Subsurface Radius'].default_value=(.12,.08,.05);b.inputs['Subsurface Scale'].default_value=.4
    b.inputs['Coat Weight'].default_value=.55;b.inputs['Coat Roughness'].default_value=.12;b.inputs['Metallic'].default_value=metal;b.inputs['Alpha'].default_value=alpha;b.inputs['Transmission Weight'].default_value=trans;return m
def ell(loc,s,rot=(0,0,0),m=None,seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,location=loc,rotation=[math.radians(a) for a in rot]);o=bpy.context.object;o.scale=s if hasattr(s,'__len__') else (s,s,s);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    for p in o.data.polygons:p.use_smooth=True
    if m:o.data.materials.append(m)
    return o
def tube(pts,r,m,r2=None):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=1;c.bevel_resolution=8;c.use_fill_caps=True;s=c.splines.new('NURBS');s.points.add(len(pts)-1);s.use_endpoint_u=True;s.order_u=min(4,len(pts));s.resolution_u=16
    for i,p in enumerate(pts):s.points[i].co=(*p,1);s.points[i].radius=r+((r2 if r2 is not None else r)-r)*i/(len(pts)-1)
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);c.materials.append(m);return o
def blend(parts,m,vox=.022,it=14):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True)
    bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();o=bpy.context.object;r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=vox;r.use_smooth_shade=True;s=o.modifiers.new('s','SMOOTH');s.factor=.5;s.iterations=it
    o.data.materials.clear();o.data.materials.append(m);return o
def eye(loc,r=.115,look=(0,-1,.1)):
    v=Vector(look).normalized();W=mat('w',(250,250,245),.12,0);K=mat('k',(16,20,22),.05,0);ell(loc,r,m=W);p=Vector(loc)+v*r*.42;ell(p,r*.7,m=K);side=Vector((.35,-.75,.55)).normalized();ell(p+side*r*.62,r*.17,m=W)
def smile(c,w,m,drop=.07,y=0):
    x,yy,z=c;tube([(x-w,yy+y,z+drop),(x-w*.5,yy-.01,z),(x+w*.5,yy-.01,z),(x+w,yy+y,z+drop)],.018,m)
DARK=(38,34,32)
def fish():
    B=mat('b',(244,142,42));C=mat('c',(255,226,178));F=mat('f',(226,92,34));D=mat('d',DARK)
    blend([ell((0,0,.95),(.62,.72,.66)),ell((.05,.5,1.0),(.36,.5,.42))],B);ell((0,-.24,.74),(.5,.55,.44),m=C)
    for z,rx in ((1.35,-38),(.62,32)):ell((.1,1.18,z-.02),(.1,.42,.26),(rx,0,0),F)
    ell((0,.18,1.62),(.09,.42,.3),(-14,0,0),F)
    for s in(-1,1):ell((s*.66,.1,.78),(.09,.3,.2),(20,0,s*38),F);eye((s*.36,-.5,1.1),.17,(s*.25,-1,.05))
    tube([(-.13,-.72,.84),(0,-.79,.8),(.13,-.72,.84)],.03,D)
def frog():
    B=mat('b',(92,176,62));C=mat('c',(236,240,186));D=mat('d',DARK);S=mat('s',(58,132,48))
    blend([ell((0,.05,.62),(.6,.56,.5)),ell((0,-.12,1.12),(.64,.52,.42)),ell((-.36,-.18,1.47),.23),ell((.36,-.18,1.47),.23),ell((-.62,.12,.4),(.3,.46,.34),(0,0,18)),ell((.62,.12,.4),(.3,.46,.34),(0,0,-18))],B)
    ell((0,-.3,.6),(.42,.36,.42),m=C)
    for s in(-1,1):
        eye((s*.36,-.33,1.52),.17,(s*.12,-1,.05));tube([(s*.4,-.3,.72),(s*.5,-.55,.4),(s*.42,-.66,.13)],.13,B,.1)
        for k in(-1,0,1):ell((s*.42+k*.11,-.76,.09),.085,m=B);ell((s*.8+k*.13,-.36+abs(k)*.06,.09),.1,m=B)
        ell((s*.52,-.5,1.12),(.1,.05,.07),m=mat('p',(240,150,130)))
    for x,y,z in((-.2,.1,1.52),(.12,.25,1.5),(.25,.02,1.53)):ell((x,y,z-.02),(.09,.09,.04),m=S)
    smile((0,-.665,1.05),.3,D,.1,.1)
def turtle():
    B=mat('b',(122,176,112));H=mat('h',(66,104,74));R=mat('r',(196,160,84));C=mat('c',(240,222,160));D=mat('d',DARK)
    ell((0,.3,.72),(.78,.8,.66),m=H);bpy.ops.mesh.primitive_torus_add(location=(0,.3,.55),major_radius=.77,minor_radius=.12,major_segments=80);t=bpy.context.object;t.data.materials.append(R)
    for p in t.data.polygons:p.use_smooth=True
    ell((0,.24,.5),(.7,.72,.34),m=C)
    # plates on the shell
    for i in range(6):
        a=i*math.pi/3+.3;x,y,z=.45*math.cos(a),.45*math.sin(a),.52;n=Vector((x/.61,y/.64,z/.44)).normalized();o=ell((x*1.02,.3+y*1.04,.72+z*1.0),(.2,.2,.05),m=R);o.rotation_mode='QUATERNION';o.rotation_quaternion=n.to_track_quat('Z','Y')
    ell((0,.3,1.36),(.24,.24,.05),m=R)
    blend([ell((0,-.72,.92),(.36,.36,.35)),ell((0,-.4,.66),(.22,.4,.22),(-35,0,0))],B)
    for s in(-1,1):eye((s*.18,-.98,1.02),.125,(s*.15,-1,0));ell((s*.62,-.3,.22),(.22,.32,.2),(0,0,s*-25),B);ell((s*.6,.85,.2),(.2,.26,.18),(0,0,s*30),B)
    smile((0,-1.065,.8),.13,D,.05,.05)
def bird():
    B=mat('b',(26,112,186));O=mat('o',(240,132,46));W=mat('w2',(250,246,236));K=mat('bk',(50,42,44),.3);R=mat('r',(214,70,44))
    blend([ell((0,.08,.74),(.5,.54,.6)),ell((0,-.05,1.36),(.46,.46,.42)),ell((0,.42,1.5),(.2,.3,.16),(25,0,0))],B)
    ell((0,-.14,.66),(.42,.42,.5),m=O);ell((0,-.27,1.08),(.32,.26,.15),m=W)
    tube([(0,-.38,1.34),(0,-.8,1.3),(0,-1.32,1.24)],.14,K,.02)
    for s in(-1,1):eye((s*.27,-.36,1.48),.13,(s*.5,-1,.05));ell((s*.34,-.35,1.2),(.12,.1,.09),m=O);ell((s*.5,.2,.76),(.13,.44,.4),(-28,0,s*-8),mat('wg',(16,80,150)));tube([(s*.18,-.12,.2),(s*.18,-.16,.05)],.05,R);[ell((s*.18+k*.08,-.27,.05),(.045,.13,.04),(0,0,k*-20),R) for k in(-1,0,1)]
    ell((0,.7,.42),(.16,.36,.07),(-32,0,0),B)
def crab():
    B=mat('b',(222,74,48));C=mat('c',(250,196,150));D=mat('d',DARK)
    blend([ell((0,.05,.66),(.78,.52,.4)),ell((0,-.05,.78),(.6,.44,.36))],B);ell((0,-.16,.5),(.55,.42,.24),m=C)
    for s in(-1,1):
        tube([(s*.22,-.3,.98),(s*.24,-.34,1.18)],.06,B);eye((s*.25,-.38,1.3),.16,(s*.08,-1,.0))
        tube([(s*.62,-.2,.66),(s*.98,-.36,.78),(s*.98,-.5,1.02)],.12,B,.1)
        blend([ell((s*.98,-.5,1.2),(.25,.19,.24)),ell((s*1.1,-.52,1.46),(.1,.11,.23),(0,s*-14,0)),ell((s*.83,-.52,1.42),(.085,.1,.18),(0,s*18,0))],B,.018,6)
        for k in range(3):y=.0+k*.2;tube([(s*.6,y,.5),(s*.98,y+.02,.46-k*.02),(s*1.1,y+.02,.06)],.085,B,.04)
    smile((0,-.57,.68),.17,D,.07,.03);[ell((s*.42,-.46,.76),(.08,.05,.05),m=C) for s in(-1,1)]
def snail():
    B=mat('b',(238,196,140));S1=mat('s1',(128,84,160));S2=mat('s2',(226,188,236));D=mat('d',DARK)
    blend([ell((-.1,.1,.2),(.36,.95,.2)),ell((-.12,-.62,.5),(.3,.32,.52)),ell((-.12,-.7,.92),(.34,.32,.3))],B)
    pts=[]
    for i in range(46):
        a=i/45*math.pi*4.6;r=.52*(1-i/52);pts.append((.12+.16*(i/45),.34+r*math.cos(a+.5),.88+r*math.sin(a+.5)))
    ell((.08,.34,.86),(.3,.52,.52),m=S1);tube(pts,.25,S1,.09);p2=[(x+.2-.1*i/45,y,z) for i,(x,y,z) in enumerate(pts)];tube(p2,.075,S2,.035)
    for s in(-1,1):tube([(-.12+s*.14,-.72,1.1),(-.12+s*.2,-.78,1.38)],.055,B);eye((-.12+s*.21,-.82,1.48),.14,(s*.08,-1,0))
    smile((-.12,-1.035,.84),.15,D,.06,.05)
def otter():
    B=mat('b',(122,80,54),.42);C=mat('c',(232,208,174),.42);D=mat('d',DARK,.12)
    blend([ell((0,.1,.68),(.5,.48,.64)),ell((0,-.06,1.4),(.47,.44,.4)),ell((-.4,0,1.66),.13),ell((.4,0,1.66),.13),ell((-.3,-.15,.18),(.22,.36,.17)),ell((.3,-.15,.18),(.22,.36,.17))],B)
    tube([(.2,.5,.3),(.72,.62,.16),(1.05,.3,.14),(1.15,-.05,.2)],.2,B,.07)
    ell((0,-.16,.68),(.36,.34,.5),m=C);blend([ell((-.13,-.4,1.28),(.17,.14,.14)),ell((.13,-.4,1.28),(.17,.14,.14)),ell((0,-.36,1.2),(.18,.14,.12))],C,.018,8);ell((0,-.54,1.38),(.095,.07,.065),m=D)
    for s in(-1,1):
        eye((s*.24,-.4,1.52),.1,(s*.2,-1,.05));tube([(s*.42,-.1,1.0),(s*.5,-.4,.86),(s*.18,-.52,.84)],.12,B,.1)
        for k in(-1,0,1):tube([(s*.2,-.52,1.27+k*.03),(s*.52,-.55,1.27+k*.09)],.008,D,.004)
    H=mat('leaf',(120,180,60));ell((0,-.62,.86),(.2,.08,.15),(0,0,0),mat('shell',(240,226,210)))
def dragonfly():
    B=mat('b',(24,150,168));T=mat('t',(120,214,200));D=mat('d',DARK);G=mat('g',(170,226,250),.08,0,0,.5);V=mat('v',(60,120,150))
    ell((0,0,1.0),(.32,.36,.34),m=B);ell((0,-.42,1.12),(.34,.28,.28),m=T);eye((-.24,-.52,1.24),.19,(-.25,-1,.1));eye((.24,-.52,1.24),.19,(.25,-1,.1))
    for i in range(6):ell((.02*i*i*.4,.34+i*.2,.98-i*.115),(.155-.008*i,.15,.15-.008*i),m=B if i%2 else T)
    for s in(-1,1):
        for y,z,a,L in((-.05,1.3,24,.62),(.22,1.2,4,.56)):
            o=ell((s*(.2+L*math.cos(math.radians(a))),y+.06,z+L*math.sin(math.radians(a))),(L,.2,.025),(18,-s*a,s*(8 if a>10 else 14)),G);tube([(s*.18,y+.02,z),(s*(.2+L*1.86*math.cos(math.radians(a))),y+.02,z+L*1.86*math.sin(math.radians(a)))],.026,V,.012)
        for k in(0,1,2):tube([(s*.16,-.18+k*.14,.78),(s*.32,-.26+k*.16,.58),(s*.26,-.3+k*.18,.4)],.03,D,.018)
    smile((0,-.69,1.03),.11,D,.05,.04)
ALL=dict(fish=(fish,-52),frog=(frog,-16),turtle=(turtle,-34),bird=(bird,-40),crab=(crab,-10),snail=(snail,-40),otter=(otter,-16),dragonfly=(dragonfly,-30))
for name,(fn,turn) in ALL.items():
    if only and name not in only:continue
    clear();fn();sc=bpy.context.scene
    root=bpy.data.objects.new('root',None);sc.collection.objects.link(root)
    for o in list(sc.objects):
        if o is not root and o.parent is None:o.parent=root
    root.rotation_euler[2]=math.radians(turn);bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get();pts=[]
    for o in sc.objects:
        if o.type in('MESH','CURVE'):e=o.evaluated_get(dg);pts+=[e.matrix_world@Vector(c) for c in e.bound_box]
    cam=bpy.data.cameras.new('c');cam.type='PERSP';cam.lens=85;co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co
    lo=Vector([min(p[i] for p in pts) for i in range(3)]);hi=Vector([max(p[i] for p in pts) for i in range(3)]);mid=(lo+hi)/2;d=Vector((0,-1,.27)).normalized();co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();co.location=mid+d*9
    bpy.context.view_layer.update();flat=[c for p in pts for c in p];loc,_=co.camera_fit_coords(bpy.context.evaluated_depsgraph_get(),flat);co.location=loc-(-d)*.35
    def area(loc,power,s,c=(1,1,1)):
        l=bpy.data.lights.new('l','AREA');l.energy=power;l.size=s;l.color=c;o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(mid-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    area((-3,-4,5),420,2.6,(1,.96,.9));area((4,-2.5,2),130,3,(.8,.92,1));area((1.5,4,4.5),460,2,(.85,1,.95));area((0,-3,-2),50,4,(.7,.95,.9))
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.72,.7,1);w.node_tree.nodes['Background'].inputs[1].default_value=.45
    sc.render.engine='CYCLES';sc.cycles.samples=smp;sc.cycles.use_denoising=True;sc.cycles.device='GPU'
    try:
        P=bpy.context.preferences.addons['cycles'].preferences
    except KeyError:
        import addon_utils;addon_utils.enable('cycles');P=bpy.context.preferences.addons['cycles'].preferences
    P.compute_device_type='OPTIX';P.get_devices()
    for x in P.devices:x.use=x.type=='OPTIX'
    sc.render.film_transparent=True;sc.render.resolution_x=sc.render.resolution_y=size;sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast'
    sc.render.filepath=bpy.path.abspath('//')+name+'.png' if False else __file__.replace('toys.py','')+name+'.png';bpy.ops.render.render(write_still=True);print('DONE',name)

# The riverside in front of the plant, for the three entrance pictures: animals on rafts, the teacher's shelter, and the plant across the water.
import bmesh
T0=time.time();EDGE=-8.45;WATERZ=-.62
def drop(o):
    if o in palms: palms.remove(o)
    w.objs.remove(o);bpy.data.objects.remove(o)
GONE=set(range(313,340))|set(range(197,211))|{18}
for o in list(w.objs):
    k=o['src'];p=o.location
    if k in GONE and k!=268 and (k==18 or p.y<-3 or min((o.matrix_world@Vector(c)).y for c in o.bound_box)<-5): drop(o)
    elif k in(161,162,163,164,165,245,275) and p.y<-7.9: drop(o)
def cut(o):
    o.data=o.data.copy();o.data.transform(o.matrix_world);o.matrix_world=Matrix.Identity(4);b=bmesh.new();b.from_mesh(o.data);bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=(0,EDGE,0),plane_no=(0,-1,0),clear_outer=True);b.to_mesh(o.data);b.free()
for o in [o for o in w.objs if o['src']==268]+[o for o in bpy.context.scene.objects if o.name.startswith('floor')]: cut(o)
# two street lamps would stand in front of the animals and the shelter
for o in w.objs:
    if o['src'] in(155,152,95):
        o.data=o.data.copy();b=bmesh.new();b.from_mesh(o.data);M4=o.matrix_world;bad=[v for v in b.verts if (lambda p:p.y<-6.6 and p.z>-.27 and (abs(p.x+12.9)<.7 or abs(p.x+7.7)<.7))(M4@v.co)];print('OK lamp',o['src'],len(bad));bmesh.ops.delete(b,geom=bad,context='VERTS');b.to_mesh(o.data);b.free()
def give(o,n='set'):
    o.name=n+'_x';return o
def mesh(P,F,m,smooth=False,n='set'):
    me=bpy.data.meshes.new(n);me.from_pydata(P,[],F);me.polygons.foreach_set('use_smooth',[smooth]*len(F));me.materials.append(m);o=bpy.data.objects.new(n+'_x',me);col.objects.link(o);return o
def simple(name,c,rough=.6,noise=None,metal=0,grain=None):
    M=Mat(name);c0=c
    if noise:
        v=M.node('TexCoord').outputs['Object']
        if grain: q=M.node('Mapping');q.inputs['Scale'].default_value=grain;M.link(v,q.inputs[0]);v=q.outputs[0]
        h=M.noise(noise,6,.65,v);c0=M.mix(M.ramp(h,.3,.7),tuple(x*.55 for x in c),tuple(min(1,x*1.35) for x in c));M.link(M.bump(h,.35,.02),M.p.inputs['Normal'])
    M.put(M.p.inputs['Base Color'],c0);M.p.inputs['Roughness'].default_value=rough;M.p.inputs['Metallic'].default_value=metal;return M.m
WOOD=simple('wood',(.30,.17,.085),.62,5,grain=(1,9,9));WOOD2=simple('wood2',(.36,.22,.12),.6,5,grain=(9,1,9));POST=simple('post',(.17,.10,.06),.7,6,grain=(9,9,1));ROOF=simple('roof',(.05,.20,.15),.42,3);MUD=simple('mud',(.10,.075,.035),.75,2.2);ROCK=simple('rock',(.22,.21,.18),.8,3);BRASS=simple('brass',(.75,.48,.16),.25,metal=1);STEEL=simple('steel',(.05,.12,.11),.35);SEAT=simple('seat',(.72,.83,.18),.5);WHITE=simple('white',(.85,.86,.82),.4)
def box(c,s,m,rz=0,n='set',bev=.012):
    x,y,z=[a/2 for a in s];b=bmesh.new();bmesh.ops.create_cube(b,size=1);bmesh.ops.scale(b,vec=s,verts=b.verts)
    if bev: bmesh.ops.bevel(b,geom=b.edges[:],offset=min(bev,min(s)*.3),segments=2,affect='EDGES')
    me=bpy.data.meshes.new(n);b.to_mesh(me);b.free();me.materials.append(m);o=bpy.data.objects.new(n+'_x',me);o.location=c;o.rotation_euler=(0,0,rz) if not hasattr(rz,'__len__') else rz;col.objects.link(o);return o
def rod(a,b,r,m,r2=None,seg=20):
    a,b=Vector(a),Vector(b);q=bmesh.new();bmesh.ops.create_cone(q,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=(b-a).length);me=bpy.data.meshes.new('rod');q.to_mesh(me);q.free();me.polygons.foreach_set('use_smooth',[len(p.vertices)<5 for p in me.polygons]);me.materials.append(m);o=bpy.data.objects.new('set_rod',me);o.location=(a+b)/2;o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();col.objects.link(o);return o
# bank, water, stones, reeds
wob=lambda x:.18*math.sin(x*.9)+.12*math.sin(x*2.3+1)+.07*math.sin(x*5.1)
P=[];F=[];n=560
for i in range(n+1):
    x=-70+i*.25
    for k in range(9):
        t=k/8;P.append((x,EDGE+.05-t*(1.55+wob(x)),-.284-.95*t**1.35+.035*math.sin(x*7+k*2)*math.sin(t*3.14)))
for i in range(n):
    for k in range(8): q=i*9+k;F.append((q,q+1,q+10,q+9))
mesh(P,F,MUD,True)
wm=water((.012,.055,.045),1,1.5,.2);mesh([(-90,-70,WATERZ),(90,-70,WATERZ),(90,EDGE,WATERZ),(-90,EDGE,WATERZ)],[(0,1,2,3)],wm.m)
rr=random.Random(8);stones=[]
for k in range(6):
    b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=3,radius=1)
    for v in b.verts: v.co*=1+.22*math.sin(v.co.x*3+k)+.15*math.sin(v.co.y*4+k*2)+.1*math.sin(v.co.z*5)
    me=bpy.data.meshes.new('st');b.to_mesh(me);b.free();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(ROCK);stones.append(me)
for _ in range(620):
    x=rr.uniform(-24,14);o=bpy.data.objects.new('set_st',rr.choice(stones));u=rr.uniform(.04,.17)*(1.6 if rr.random()<.1 else 1);o.location=(x,EDGE-.75-wob(x)*.6+rr.gauss(0,.2),WATERZ+.02);o.scale=(u*1.3,u,u*.7);o.rotation_euler=(rr.uniform(-.3,.3),rr.uniform(-.3,.3),rr.uniform(0,6.3));col.objects.link(o)
reeds=[blade(40+k,26,.62+.16*k,.011) for k in range(3)]
def reed(x,y,u=1,z=WATERZ-.05): o=bpy.data.objects.new('set_reed',rr.choice(reeds));o.location=(x,y,z);o.scale=(u*1.5,u*1.5,u);o.rotation_euler=(0,0,rr.uniform(0,6.3));col.objects.link(o)
for cx,cy,m,sp in((-16.3,-9.5,16,.6),(-10.6,-9.5,12,.4),(-4.7,-9.5,10,.35),(3.6,-9.45,14,.6),(6.6,-9.5,14,.7),(-20,-9.4,16,.9),(-1.6,-9.4,5,.3)):
    for _ in range(m): reed(cx+rr.gauss(0,sp),cy+rr.gauss(0,.14),rr.uniform(.6,1.05))
# jetty and rafts
def planks(x0,x1,y0,y1,z,m=WOOD,step=.2):
    y=y0
    while y<y1: box(((x0+x1)/2+rr.uniform(-.015,.015),y+step/2,z+rr.uniform(-.004,.004)),(x1-x0,step-.018,.05),m,rr.uniform(-.006,.006));y+=step
JX=-13.1;planks(JX-1.55,JX+1.55,-11.2,-9.6,-.2);planks(JX-.55,JX+.55,-9.6,-8.0,-.2)
for x in(JX-1.5,JX,JX+1.5):
    for y in(-11.1,-9.7): rod((x,y,-1.6),(x,y,.02 if y<-11 else -.2),.065,POST)
def raft(x,y,rz,wd=1.7,ln=1.25):
    e=bpy.data.objects.new('set_raft',None);e.location=(x,y,0);e.rotation_euler=(0,0,rz);col.objects.link(e);r=.105;k=int(ln/(2*r));L=[]
    for i in range(k): L.append(rod((-wd/2+rr.uniform(-.05,.05),-ln/2+r+i*2*r,WATERZ+.05),(wd/2+rr.uniform(-.05,.05),-ln/2+r+i*2*r,WATERZ+.05),r*rr.uniform(.92,1.04),WOOD2))
    for q in(-wd*.33,wd*.33): L.append(rod((q,-ln/2,WATERZ+.17),(q,ln/2,WATERZ+.17),.045,POST))
    for o in L: o.parent=e
    return e
LIB=os.path.join(HERE,'out','toys.blend')
def bake():
    """The animals are heavy to build, so each one is kept as plain meshes."""
    ns={'bpy':bpy,'math':math,'Vector':Vector};src=open(os.path.join(HERE,'..','class','toys.py'),encoding='utf8').read();exec(src[src.index('def mat('):src.index('for name,(fn,turn) in ALL')],ns);keepm=set()
    for name,(fn,_t) in ns['ALL'].items():
        old=set(bpy.context.scene.objects);fn();new=[o for o in bpy.context.scene.objects if o not in old];bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get()
        for i,o in enumerate(new): me=bpy.data.meshes.new_from_object(o.evaluated_get(dg));me.transform(o.matrix_world);me.name='toy_%s_%d'%(name,i);keepm.add(me)
        for o in new: bpy.data.objects.remove(o)
    bpy.data.libraries.write(LIB,keepm)
if not os.path.exists(LIB): bake()
else:
    with bpy.data.libraries.load(LIB) as (src,dst): dst.meshes=[m for m in src.meshes if m.startswith('toy_')]
kinds={}
for m in bpy.data.meshes:
    if m.name.startswith('toy_'): kinds.setdefault(m.name.split('_')[1],[]).append(m)
def toy(name,at,turn=0,u=.42):
    L=kinds[name];low=min(v.co.z for m in L for v in m.vertices);e=bpy.data.objects.new('set_toy',None);e.location=(at[0],at[1],at[2]-low*u);e.scale=(u,u,u);e.rotation_euler=(0,0,math.radians(turn));col.objects.link(e)
    for m in L: o=bpy.data.objects.new('set_'+name,m);col.objects.link(o);o.parent=e
RZ=WATERZ+.15
raft(-13.75,-12.75,.06);toy('frog',(-14.15,-12.75,RZ),14);toy('fish',(-13.35,-12.7,RZ),-24,.4)
raft(-11.95,-12.35,-.1);toy('otter',(-12.3,-12.3,RZ),8,.44);toy('crab',(-11.55,-12.45,RZ),-14,.4)
toy('turtle',(-14.1,-10.6,-.17),18,.44);toy('bird',(-13.1,-10.45,-.17),0,.44);toy('snail',(-12.1,-10.6,-.17),-22,.42);toy('dragonfly',(-12.7,-11.9,1.05),-10,.36)
print('OK toys',round(time.time()-T0,1),flush=True)
# the teacher's shelter
GX=-7.4;planks(GX-1.9,GX+1.9,-10.9,-8.2,-.16)
for sx in(-1.75,1.75):
    for y in(-10.7,-8.4): rod((GX+sx,y,-1.7),(GX+sx,y,2.02),.07,POST);
    rod((GX+sx,-10.9,2.0),(GX+sx,-8.2,2.0),.055,POST)
for y in(-10.7,-8.4): rod((GX-2.05,y,2.05),(GX+2.05,y,2.05),.055,POST)
for s0 in(-1,1): # gable roof, ridge runs away from the viewer
    ang=.42;L=2.35
    for k in range(16):
        y=-11.15+k*.2;box((GX+s0*L/2*math.cos(ang),y+.1,2.06+L/2*math.sin(ang)+.02*(k%2)),(L,.205,.05),ROOF,(0,s0*ang,0),bev=.02)
rod((GX,-11.2,3.05),(GX,-7.95,3.05),.07,ROOF)
for s0 in(-1,1): rod((GX+s0*2.0,-10.7,2.06),(GX,-10.7,2.98),.045,POST)
rod((GX,-10.7,2.05),(GX,-10.7,2.98),.04,POST)
im=bpy.data.images.load(os.path.join(HERE,'out','board.png'));M=Mat('board');t=M.node('TexImage');t.image=im;M.link(t.outputs[0],M.p.inputs['Base Color']);M.p.inputs['Roughness'].default_value=.35;M.link(t.outputs[0],M.p.inputs['Emission Color']);M.p.inputs['Emission Strength'].default_value=.55
bw,bh,bz,by=2.5,1.5625,1.02,-8.62;o=mesh([(GX-bw/2,by,bz-bh/2),(GX+bw/2,by,bz-bh/2),(GX+bw/2,by,bz+bh/2),(GX-bw/2,by,bz+bh/2)],[(0,1,2,3)],M.m);uv=o.data.uv_layers.new(name='UVMap')
for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
box((GX,by+.05,bz),(bw+.16,.08,bh+.16),STEEL)
for sx in(-.95,.95): rod((GX+sx,by+.05,-.16),(GX+sx,by+.05,bz),.04,STEEL)
for x,y in((-1.15,-9.75),(0,-9.6),(1.15,-9.75)):
    rod((GX+x,y,.1),(GX+x,y,.17),.24,SEAT);rod((GX+x,y,-.14),(GX+x,y,.1),.035,STEEL);rod((GX+x,y,-.14),(GX+x,y,-.11),.17,STEEL)
toy('frog',(GX-1.15,-9.75,.17),168,.36);toy('otter',(GX+1.15,-9.75,.17),190,.38)
l=bpy.data.lights.new('sh','AREA');l.energy=55;l.size=2.2;l.color=(1,.88,.7);o=bpy.data.objects.new('set_light',l);o.location=(GX,-10.1,1.98);col.objects.link(o)
# a lookout with a telescope across the water from the plant
LX=2.62;LY=-13.3;planks(LX-1.1,LX+1.1,LY-.9,LY+.9,-.22)
for x in(LX-1.0,LX+1.0):
    for y in(LY-.8,LY+.8): rod((x,y,-1.6),(x,y,.5 if y>LY else -.2),.055,POST)
rod((LX-1.0,LY+.8,.46),(LX+1.0,LY+.8,.46),.04,POST);rod((LX-1.0,LY+.8,.14),(LX+1.0,LY+.8,.14),.03,POST)
C0=Vector((LX,LY+.05,.62))
for a in(90,210,330): rod(C0,(LX+.36*math.cos(math.radians(a)),LY+.05+.36*math.sin(math.radians(a)),-.19),.024,POST)
D=Vector((-.36,.9,.17)).normalized();rod(C0-D*.42+Vector((0,0,.07)),C0+D*.12+Vector((0,0,.07)),.06,BRASS);rod(C0+D*.08+Vector((0,0,.07)),C0+D*.55+Vector((0,0,.07)),.082,STEEL);rod(C0+D*.53+Vector((0,0,.07)),C0+D*.6+Vector((0,0,.07)),.095,BRASS);rod(C0-D*.5+Vector((0,0,.07)),C0-D*.42+Vector((0,0,.07)),.045,STEEL)
print('OK set',round(time.time()-T0,1),flush=True)

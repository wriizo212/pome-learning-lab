# The teacher's shelter, one screen, five rafts for the five parts of a lesson, seven learners and the kingfisher who teaches them.
GX=-7.4;SW=2.6;SY=-8.62;SZ=1.04;RZ=WATERZ+.155;PI=math.pi
def emis(name,img=None,c=(1,1,1),e=1.):
    M=Mat(name)
    if img: t=M.node('TexImage');t.image=bpy.data.images.load(img);M.link(t.outputs[0],M.p.inputs['Emission Color']);M.p.inputs['Base Color'].default_value=(.01,.02,.02,1)
    else: M.p.inputs['Emission Color'].default_value=(*c,1);M.p.inputs['Base Color'].default_value=(*[x*.25 for x in c],1)
    M.p.inputs['Emission Strength'].default_value=e;M.p.inputs['Roughness'].default_value=.22;return M
# clear what the entrance pictures had here
gone=set()
for o in bpy.data.objects:
    if o.name.startswith('set_toy'): gone|={o.name}|{c.name for c in o.children}
    elif o.name.startswith('set') and o.type=='MESH' and (o.data.materials and o.data.materials[0].name.startswith('board') or abs(o.location.x-GX)<.01 and abs(o.location.y+8.57)<.01 and o.dimensions.x>2.4): gone.add(o.name)
print('OK gone',len(gone),flush=True)
for n_ in gone: bpy.data.objects.remove(bpy.data.objects[n_])
DARKM=simple('frame',(.018,.03,.03),.32,metal=.6);h=SW*9/16;b=.06;box((GX,SY+.05,SZ),(SW+2*b,.08,h+2*b),DARKM,bev=.03)
o=mesh([(GX-SW/2,SY,SZ-h/2),(GX+SW/2,SY,SZ-h/2),(GX+SW/2,SY,SZ+h/2),(GX-SW/2,SY,SZ+h/2)],[(0,1,2,3)],emis('card',os.path.join(HERE,'out','cardt.png'),e=.95).m);uv=o.data.uv_layers.new(name='UVMap')
for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
# a perch beside the screen
PX,PY,PZ=GX+1.42,-9.75,.52;rod((PX,PY,-.16),(PX,PY,PZ-.02),.035,POST);rod((PX-.16,PY,PZ-.02),(PX+.16,PY,PZ-.02),.028,POST)
# five rafts, five signs, five rings
RX=[-10.2+1.6*k for k in range(5)];RY=-13.4;RAFT=[];SIGN=[];RING=[]
for k,x in enumerate(RX):
    e=raft(x,RY,0,1.36,1.24);RAFT.append(e);bpy.context.view_layer.update();bpy.data.batch_remove(list(e.children)[-2:])
    g=bpy.data.objects.new('set_sign',None);col.objects.link(g);g.location=(x,RY+.60,0);L=[box((0,.02,.06),(.98,.035,.27),WOOD,bev=.01)]
    M=Mat('sg%d'%k);t=M.node('TexImage');t.image=bpy.data.images.load(os.path.join(HERE,'out','sign%d.png'%k));M.link(t.outputs[0],M.p.inputs['Base Color']);M.link(t.outputs[0],M.p.inputs['Emission Color']);M.p.inputs['Emission Strength'].default_value=.35;M.p.inputs['Roughness'].default_value=.45
    q=mesh([(-.47,0,-.06),(.47,0,-.06),(.47,0,.18),(-.47,0,.18)],[(0,1,2,3)],M.m);uv=q.data.uv_layers.new(name='UVMap')
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
    L.append(q)
    for sx in(-.36,.36): L.append(rod((sx,.045,-1.3),(sx,.045,.22),.022,POST))
    for q in L: q.parent=g
    SIGN.append(g);M=emis('ring%d'%k,c=(.62,.95,.22),e=0.);P=[];F=[];N=160
    for i in range(N):
        a=i/N*2*PI;s_=lambda v:math.copysign(abs(v)**.45,v);ux,uy=s_(math.cos(a)),s_(math.sin(a))
        for j in range(8): c=j/8*2*PI;r=.016;P.append((x+ux*(.80+r*math.cos(c)),RY+uy*(.76+r*math.cos(c)),WATERZ+.014+r*math.sin(c)))
    for i in range(N):
        for j in range(8): F.append((i*8+j,((i+1)%N)*8+j,((i+1)%N)*8+(j+1)%8,i*8+(j+1)%8))
    RING.append((mesh(P,F,M.m,True),M.p.inputs["Emission Strength"]))
# actors
class Actor:
    def __init__(s_,kind,u):
        s_.kind=kind;s_.u=u;L=kinds[kind];s_.low=min(v.co.z for m in L for v in m.vertices);s_.e=bpy.data.objects.new('act',None);col.objects.link(s_.e);s_.wings=[]
        for m in L:
            o=bpy.data.objects.new('act_m',m);col.objects.link(o);cs=[v.co for v in m.vertices];cx=sum(c.x for c in cs)/len(cs);cy=sum(c.y for c in cs)/len(cs);cz=sum(c.z for c in cs)/len(cs);p=bpy.data.objects.new('act_p',None);col.objects.link(p);p.parent=s_.e;p.location=(0,0,-s_.low);o.parent=p
            if kind=='bird' and .4<abs(cx)<.62 and .1<cy<.35 and .6<cz<.95 and len(cs)>400: sd=math.copysign(1,cx);p.location=(sd*.42,.05,1.06-s_.low);o.location=(-sd*.42,-.05,-1.06);s_.wings.append((p,sd))
    def put(s_,at,turn=0,sq=1.,flap=0.,tilt=0.,roll=0.):
        u=s_.u;s_.e.location=at;s_.e.scale=(u*(2-sq)**.5,u*(2-sq)**.5,u*sq);s_.e.rotation_euler=(math.radians(tilt),math.radians(roll),math.radians(turn))
        for p,sd in s_.wings: p.rotation_euler=(0,-sd*flap,0)
NAMES=['frog','fish','turtle','crab','snail','otter','dragonfly'];U=dict(frog=.265,fish=.25,turtle=.265,crab=.25,snail=.265,otter=.275,dragonfly=.245)
LRN={n:Actor(n,U[n]) for n in NAMES};BIRD=Actor('bird',.31);print('OK wings',len(BIRD.wings),flush=True)
HOME=dict(frog=(-14.15,-12.75,RZ),fish=(-13.35,-12.7,RZ),otter=(-12.3,-12.3,RZ),crab=(-11.55,-12.45,RZ),turtle=(-14.1,-10.6,-.17),snail=(-12.1,-10.6,-.17),dragonfly=(-13.1,-10.5,-.17))
SLOT=dict(snail=(-.40,-.30),otter=(.02,-.34),frog=(.44,-.30),fish=(-.50,.17),turtle=(-.17,.20),crab=(.18,.16),dragonfly=(.51,.18));LOOK=dict(snail=-14,otter=4,frog=16,fish=-28,turtle=-10,crab=6,dragonfly=20)
def spot(n,st): return Vector(HOME[n]) if st<0 else Vector((RX[st]+SLOT[n][0],RY+SLOT[n][1],RZ))
PERCH=Vector((PX,PY,PZ+.01));TEND=Vector((RX[1]+.15,RY-.22,RZ))
rings=[]
for i in range(4):
    bpy.ops.mesh.primitive_torus_add(major_radius=1,minor_radius=.02,major_segments=128,minor_segments=8);o=bpy.context.object;o.name='set_rip';o.data.materials.append(wm.m);rings.append(o);o.hide_render=True
wn=[n for n in wm.m.node_tree.nodes if n.bl_idname=='ShaderNodeTexNoise']
for n in wn:n.noise_dimensions='4D'
sm=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))));mixv=lambda a,b,k:Vector(a)*(1-k)+Vector(b)*k
LENS=35.;DIST=SW/.80*LENS/36.;EP,EQ=Vector((GX,SY-DIST,SZ)),Vector((GX,SY,SZ))
cd=bpy.data.cameras.new('film');cd.lens=LENS;cd.clip_end=2000;cd.dof.use_dof=True;CAM=bpy.data.objects.new('film',cd);col.objects.link(CAM);s.camera=CAM
def aim(p,q,focus=None,f=2.2): CAM.location=p;CAM.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler();cd.dof.focus_distance=(Vector(focus or q)-Vector(p)).length;cd.dof.aperture_fstop=f
rip=[]
def ripple(at,age):
    if 0<age<1.3 and len(rip)<4: rip.append((at,age))
def ripples():
    for i,o in enumerate(rings):
        o.hide_render=i>=len(rip)
        if i<len(rip): at,a=rip[i];r=.75+a*.8;o.location=(at[0],at[1],WATERZ-.012+.006*(1-a/1.3));o.scale=(r,r,1.1*(1-a/1.3)+.05)
def go(n,a,b,t0,t1,t,hops=1,h=.55,rest=None):
    """One learner goes from a to b in seconds t0..t1, in one or more hops, and lands softly."""
    A=LRN[n];a,b=Vector(a),Vector(b);d=b-a;head=math.degrees(math.atan2(d.x,-d.y)) if d.length>.1 else LOOK[n];lk=LOOK[n] if rest is None else rest
    if t<=t0: k=sm(t0-.22,t0,t);A.put(a,lk+(head-lk)*k*.8,1-.2*k);return a
    if t>=t1: k=t-t1;A.put(b,lk+(head-lk)*(1-sm(0,.3,k))*.8,1-.2*math.sin(min(1,k/.24)*PI)+.012*math.sin(t*3+len(n)));return b
    u=(t-t0)/(t1-t0)*hops;i=int(min(u,hops-1e-6));v=u-i;p=a+d*((i+v)/hops);p.z+=h*4*v*(1-v);A.put(p,lk+(head-lk)*.8,1+.13*math.sin(v*PI)-.1*(1-math.sin(v*PI)));return p
def rest(n,st,t): LRN[n].put(spot(n,st),LOOK[n],1+.012*math.sin(t*3+len(n)))
def fly(a,b,t0,t1,t,h=.9,turn0=-20,turn1=-20):
    a,b=Vector(a),Vector(b);d=b-a;head=math.degrees(math.atan2(d.x,-d.y))
    if t<=t0: BIRD.put(a,turn0,1+.012*math.sin(t*3)-.12*sm(t0-.2,t0,t),.9*sm(t0-.15,t0,t));return a
    if t>=t1: BIRD.put(b,turn1,1-.10*math.sin(min(1,(t-t1)/.25)*PI)+.012*math.sin(t*3),.9*(1-sm(0,.25,t-t1)));return b
    u=(t-t0)/(t1-t0);e=.5*u+.5*sm(0,1,u);p=a+d*e;p.z+=h*4*u*(1-u);k=min(sm(0,.12,u),1-sm(.82,1,u));tr=lambda x,y,q:x+((y-x+180)%360-180)*q;BIRD.put(p,tr(turn0,head,k) if u<.5 else tr(turn1,head,k),1,1.15+.75*math.sin(t*2*PI*5.5),-26*k*(1-2*u)*.6-14*k);return p
def base(up=1,glow=1,t=0):
    """up and glow: how far the rafts have risen and the rings shine, one number for each or for all."""
    for k in range(5):
        a=up[k] if hasattr(up,'__len__') else up;g=glow[k] if hasattr(glow,'__len__') else glow;RAFT[k].location.z=-.55*(1-a)+.006*math.sin(t*1.6+k);SIGN[k].location.z=-.95*(1-a);RING[k][0].hide_render=g<.02;RING[k][1].default_value=2.4*g
def swing(u,p,q,focus=None,f=2.6,a=.40,b=.60):
    """From the screen, out over the river to look at something, and back to the same place."""
    k=sm(.02,a,u)-sm(b,.98,u);P=mixv(EP,p,k);P.z+=.22*math.sin(PI*k)*(k<1);aim(P,mixv(EQ,q,k**.8 if k>0 else 0),focus=mixv(EQ,focus or q,k),f=f)
LEN={'open':210,'end':180,**{'g%d'%k:100 for k in range(7)}}
S2=dict(snail=1,turtle=1,crab=1,frog=2,fish=2,otter=2,dragonfly=2);S3=dict(snail=1,turtle=3,crab=3,frog=4,fish=4,otter=4,dragonfly=4)
def frame(shot,n):
    u=n/(LEN[shot]-1);t=n/30;T0={'open':0,'end':40}.get(shot,6+4*int(shot[1]) if shot[0]=='g' else 0);W=T0+t;rip.clear()
    for i,x in enumerate(wn):x.inputs['W'].default_value=W*(.32 if i==0 else .55)
    if shot=='open':
        base(0,0,W);[rest(n_,-1,W) for n_ in NAMES];B0=Vector((-13.1,-11.0,-.17));b=fly(B0,PERCH,1.75,4.35,t,1.05,-10,-24);P0=Vector((-15.2,-25.5,5.2));Q0=Vector((-8.6,-8.5,.7));Pm=Vector((-11.4,-16.6,1.15));Qm=mixv(b,(-9.4,-9.5,.6),.45)
        x,y=sm(0,.52,u),sm(.52,.97,u);p=mixv(mixv(P0,Pm,x),EP,y);p.z+=.35*math.sin(PI*x);q=mixv(mixv(Q0,Qm,sm(.05,.42,u)),EQ,sm(.50,.90,u));aim(p,q,focus=mixv(mixv(Q0,b,sm(.05,.3,u)),EQ,sm(.6,.92,u)),f=6-3.2*sm(.2,.5,u))
    elif shot=='g0': # the class is made: five rafts come up, one after the other
        up=[(lambda v:v+.10*math.sin(v*PI)*(v<1))(sm(.95+.24*k,1.50+.24*k,t)) for k in range(5)];base(up,0,W);[rest(n_,-1,W) for n_ in NAMES];fly(PERCH,PERCH,9,9,t);[ripple((RX[k],RY),t-(1.05+.24*k)) for k in range(5)]
        swing(u,Vector((-7.9,-18.3,1.8)),Vector((-7.0,-12.5,-.32)),Vector((-7,RY,-.3)),4)
    elif shot=='g1': # the path lights up and the learners are called
        base(1,[sm(1.0+.2*k,1.25+.2*k,t) for k in range(5)],W)
        for i,n_ in enumerate(NAMES):
            v=((t-1.0-i*.12)*1.7)%1 if 1.0+i*.12<t<2.75 else 0;a=spot(n_,-1);a.z+=.17*4*v*(1-v);LRN[n_].put(a,LOOK[n_]+34,1+.10*math.sin(v*PI))
        fly(PERCH,PERCH,9,9,t);swing(u,Vector((-9.3,-17.3,1.45)),Vector((-10.3,-12.2,-.02)),Vector((-11,-13,-.2)),4)
    elif shot=='g2': # they come in on the first raft
        base(1,1,W);T1=dict(crab=1.35,otter=1.55,snail=1.72,fish=1.9,frog=2.05,dragonfly=2.2,turtle=2.35)
        for n_ in NAMES: go(n_,spot(n_,-1),spot(n_,0),T1[n_]-.62,T1[n_],t,h=.75);ripple((RX[0],RY),t-T1[n_]) if n_ in('crab','fish','turtle') else 0
        fly(PERCH,PERCH,9,9,t);swing(u,Vector((-9.2,-16.6,1.0)),Vector((-10.15,-12.6,-.12)),Vector((-10.2,RY,-.2)),3,.42,.70)
    elif shot=='g3': # some are quick, some need more time
        base(1,1,W)
        for i,n_ in enumerate(NAMES):
            st=S2[n_];t0=.72+.11*i;go(n_,spot(n_,0),spot(n_,st),t0,t0+.62*st,t,st);ripple((RX[1],RY),t-t0-.62) if n_ in('frog','crab') else 0;ripple((RX[2],RY),t-t0-1.24) if n_ in('fish','otter') else 0
        fly(PERCH,PERCH,9,9,t);swing(u,Vector((-8.2,-17.2,1.25)),Vector((-8.35,-12.4,-.08)),Vector((-8.4,RY,-.2)),3.4,.38,.68)
    elif shot=='g4': # most reach the last raft, the snail stays behind
        base(1,1,W)
        for i,n_ in enumerate(NAMES):
            a,b=S2[n_],S3[n_]
            if a==b: rest(n_,a,W);continue
            t0=.62+.10*i;go(n_,spot(n_,a),spot(n_,b),t0,t0+.60*(b-a),t,b-a);ripple((RX[b],RY),t-t0-.6*(b-a))
        fly(PERCH,PERCH,9,9,t);swing(u,Vector((-6.3,-17.9,1.4)),Vector((-6.1,-12.3,-.05)),Vector((-6.2,RY,-.2)),4,.38,.66)
    elif shot=='g5': # the teacher sees it and flies there
        base(1,1,W);[rest(n_,4 if n_!='snail' else 1,W) for n_ in NAMES];b=fly(PERCH,TEND,.65,2.05,t,.75,-24,-22);LRN['snail'].put(spot('snail',1),LOOK['snail']+50*sm(1.6,2.1,t),1+.03*math.sin(max(0,t-2.05)*9)*(t>2.05));ripple((RX[1],RY),t-2.05)
        swing(u,Vector((-7.6,-16.3,.62)),Vector((-8.75,-12.8,-.12)),Vector((-8.75,RY-.2,-.15)),2.6,.42,.70)
    elif shot=='g6': # a friend comes back and they go on together
        base(1,1,W);[rest(n_,4,W) for n_ in NAMES if n_ not in('snail','otter')];BIRD.put(TEND,-22+40*sm(1.7,2.2,t),1+.012*math.sin(W*3));FR=Vector((RX[1]+.46,RY-.05,RZ))
        if t<1.75: go('otter',spot('otter',2),FR,.70,1.25,t);LRN['snail'].put(spot('snail',1),36,1+.05*math.sin(max(0,t-1.3)*12)*(t>1.3));ripple((RX[1],RY),t-1.25)
        else: go('otter',FR,spot('otter',2),1.85,2.42,t);go('snail',spot('snail',1),spot('snail',2),1.98,2.62,t,h=.95);ripple((RX[2],RY),t-2.42)
        swing(u,Vector((-6.9,-16.7,.85)),Vector((-7.9,-12.7,-.1)),Vector((-8.0,RY-.1,-.2)),2.8,.40,.74)
    else: # everyone together at the last raft
        base(1,1,W);BB=Vector((RX[4]-.98,RY-.02,RZ));P1=Vector((-8.3,-20.0,2.35));Q1=Vector((-5.7,-10.5,.5));e=sm(0,1,u);p=mixv(EP,P1,e);p.y-=.9*math.sin(PI*e);q=mixv(EQ,Q1,sm(.05,1,u))
        for i,n_ in enumerate(NAMES): v=(t*1.55+i*.29)%1 if .9<t<5.6 else 0;a=spot(n_,4);a.z+=.26*4*v*(1-v);LRN[n_].put(a,LOOK[n_]-26,1+.12*math.sin(v*PI))
        a=Vector((RX[4],RY+.05,1.05));th=t*1.35-1.1;b=a+Vector((1.55*math.cos(th),.75*math.sin(th),.14*math.sin(t*2.6)));dx,dy=-1.55*math.sin(th),.75*math.cos(th);BIRD.put(b,math.degrees(math.atan2(dx,-dy)),1,1.1+.75*math.sin(t*2*PI*5.2),-10,0)
        aim(p,q,focus=mixv(EQ,(RX[4],RY,0),sm(0,.35,u)),f=2.6+4*u)
    ripples()

# The learner's path: eight stones and eight screens in the river, one otter, one camera that never cuts.
CX=[-18.6+2.6*k for k in range(8)];SY=-14.2;SZ=WATERZ+1.02;SW=1.6;TOP=WATERZ+.15
def emis(name,img=None,c=(1,1,1),e=1.):
    M=Mat(name)
    if img:
        t=M.node('TexImage');t.image=bpy.data.images.load(img);M.link(t.outputs[0],M.p.inputs['Emission Color']);M.p.inputs['Base Color'].default_value=(.01,.02,.02,1)
    else: M.p.inputs['Emission Color'].default_value=(*c,1);M.p.inputs['Base Color'].default_value=(*c,1)
    M.p.inputs['Emission Strength'].default_value=e;M.p.inputs['Roughness'].default_value=.22;return M.m
DARKM=simple('frame',(.018,.03,.03),.32,metal=.6);LIME=emis('lime',c=(.62,.95,.22),e=2.2);GRAN=simple('granite',(.34,.34,.31),.55,9)
def stone(x,y,r,k):
    b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=5,radius=1);t=(TOP-WATERZ)
    for v in b.verts:
        a=math.atan2(v.co.y,v.co.x);q=1+.05*math.sin(a*3+k)+.03*math.sin(a*5+k*2.3);z=v.co.z;zz=(1-abs(1-max(z,0))**3.2)*t if z>0 else z*.7;v.co=((v.co.x*q*r*1.05),(v.co.y*q*r),zz)
    me=bpy.data.meshes.new('stone');b.to_mesh(me);b.free();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(GRAN);o=bpy.data.objects.new('set_stone',me);o.location=(x,y,WATERZ);col.objects.link(o)
main=[(x-1.18,-14.95) for x in CX];mids=[(x+.12,-15.3) for x in CX]
for k,(x,y) in enumerate(main):
    stone(x,y,.46,k);bpy.ops.mesh.primitive_torus_add(location=(x,y,WATERZ+.012),major_radius=.545,minor_radius=.014,major_segments=96,minor_segments=10);o=bpy.context.object;o.name='set_ring';o.data.materials.append(LIME)
for k,(x,y) in enumerate(mids[:-1]): stone(x,y,.34,k+20)
stone(main[0][0]-1.35,-14.8,.40,31)
def panel(k,x):
    h=SW*9/16;b=.05;box((x,SY+.045,SZ),(SW+2*b,.07,h+2*b),DARKM,bev=.03)
    M=emis('card%d'%k,os.path.join(HERE,'out','card%d.png'%k),e=.95);o=mesh([(x-SW/2,SY,SZ-h/2),(x+SW/2,SY,SZ-h/2),(x+SW/2,SY,SZ+h/2),(x-SW/2,SY,SZ+h/2)],[(0,1,2,3)],M);uv=o.data.uv_layers.new(name='UVMap')
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))): uv.data[i].uv=c
    for s0 in(-.5,.5): rod((x+s0,SY+.06,-1.8),(x+s0,SY+.06,SZ-h/2),.03,STEEL)
for k,x in enumerate(CX): panel(k,x)
# the learner's own animal
hero=bpy.data.objects.new('hero',None);col.objects.link(hero);L=kinds['otter'];lowz=min(v.co.z for m in L for v in m.vertices);HU=.40
for m in L: o=bpy.data.objects.new('hero_m',m);col.objects.link(o);o.parent=hero;o.location=(0,0,-lowz)
rings=[]
for i in range(2):
    bpy.ops.mesh.primitive_torus_add(major_radius=1,minor_radius=.02,major_segments=128,minor_segments=8);o=bpy.context.object;o.name='set_rip';o.data.materials.append(wm.m);rings.append(o);o.hide_render=True
# moving water
wn=[n for n in wm.m.node_tree.nodes if n.bl_idname=='ShaderNodeTexNoise']
for n in wn:n.noise_dimensions='4D'
sm=lambda a,b,x:(lambda q:q*q*(3-2*q))(min(1,max(0,(x-a)/(b-a))));mixv=lambda a,b,k:Vector(a)*(1-k)+Vector(b)*k
LENS=35.;DIST=SW/.80*LENS/36.
endp=lambda k:(Vector((CX[k],SY-DIST,SZ)),Vector((CX[k],SY,SZ)))
def hop(a,b,u,h=.62):
    p=mixv((*a,TOP),(*b,TOP),u);p.z+=h*4*u*(1-u);return p
def path(k,u):
    """The otter between stone k and k+1: two hops. Returns place, squash and heading."""
    A,M_,Z=main[k],mids[k],main[k+1];h1,h2=(.16,.44),(.52,.80)
    if u<h1[0]: s0=sm(0.04,h1[0],u);return Vector((*A,TOP)),1-.20*s0,sm(0,.12,u)
    if u<h1[1]: q=(u-h1[0])/(h1[1]-h1[0]);return hop(A,M_,q),1+.13*math.sin(q*math.pi),1
    if u<h2[0]: q=(u-h1[1])/(h2[0]-h1[1]);return Vector((*M_,TOP)),1-.22*math.sin(q*math.pi),1
    if u<h2[1]: q=(u-h2[0])/(h2[1]-h2[0]);return hop(M_,Z,q),1+.13*math.sin(q*math.pi),1
    q=min(1,(u-h2[1])/.12);return Vector((*Z,TOP)),1-.20*math.sin(q*math.pi),1-sm(.86,1,u)
def pose(p,sq,head,t):
    hero.location=p;hero.scale=(HU*(2-sq)**.5,HU*(2-sq)**.5,HU*sq*(1+.012*math.sin(t*3.2)));hero.rotation_euler=(0,0,math.radians(8+62*head))
def ripple(at,age):
    for i,o in enumerate(rings):
        a=age-i*.16;o.hide_render=not(0<a<1.3)
        if 0<a<1.3: r=.5+a*.75;o.location=(at[0],at[1],WATERZ-.012+.006*(1-a/1.3));o.scale=(r,r,1.1*(1-a/1.3)+.05)
cd=bpy.data.cameras.new('film');cd.lens=LENS;cd.clip_end=2000;cd.dof.use_dof=True;CAM=bpy.data.objects.new('film',cd);col.objects.link(CAM);s.camera=CAM
def aim(p,q,roll=0,focus=None,f=2.2): CAM.location=p;CAM.rotation_euler=(Vector(q)-Vector(p)).to_track_quat('-Z','Y').to_euler();cd.dof.focus_distance=(Vector(focus or q)-Vector(p)).length;cd.dof.aperture_fstop=f
# shots: 'open' 210 frames, 'g0'..'g6' 100 frames, 'end' 165 frames
LEN={'open':210,'end':165,**{'g%d'%k:100 for k in range(7)}}
def frame(shot,n):
    u=n/(LEN[shot]-1);T0={'open':0,'end':40}.get(shot,6+4*int(shot[1]) if shot[0]=='g' else 0);t=T0+n/30
    for i,x in enumerate(wn):x.inputs['W'].default_value=t*(.32 if i==0 else .55)
    for o in rings:o.hide_render=True
    if shot=='open':
        P1,Q1=endp(0);A=(main[0][0]-1.35,-14.8);O=Vector((*A,TOP+.42));P0=Vector((-9.5,-25.5,5.6));Q0=Vector((-9.2,-8.5,.6));Pm=Vector((-20.1,-18.0,.42));Qm=Vector((-20.35,-14.6,.02))
        a,b_=sm(0,.50,u),sm(.52,.97,u);p=mixv(mixv(P0,Pm,a),P1,b_);p.z+=.5*math.sin(math.pi*a);q=mixv(mixv(Q0,Qm,sm(0,.46,u)),Q1,sm(.50,.92,u));j=(u-.44)/.11
        if u<.44:pose(Vector((*A,TOP)),1-.2*sm(.38,.44,u)+.05*math.sin(max(0,u-.24)*60)*(.24<u<.37),.35+.65*sm(.36,.42,u),t)
        elif u<.55:pose(hop(A,main[0],j),1+.13*math.sin(j*math.pi),1,t)
        else:pose(Vector((*main[0],TOP)),1-.2*math.sin(min(1,(u-.55)/.06)*math.pi),1-sm(.62,.74,u),t);ripple(main[0],(u-.55)*7)
        aim(p,q,focus=mixv(mixv(Q0,O,sm(0,.35,u)),Q1,sm(.55,.9,u)),f=6-3.6*sm(.2,.5,u))
    elif shot=='end':
        P0,Q0=endp(7);P1=Vector((-7.6,-24.2,4.6));Q1=Vector((-7.4,-8.5,.55));e=sm(0,1,u);p=mixv(P0,P1,e);p.y-=1.2*math.sin(math.pi*e);q=mixv(Q0,Q1,sm(.05,1,u))
        j=(u*5.5)%1;up=.34*4*j*(1-j) if .12<u<.9 else 0;pose(Vector((*main[7],TOP+up)),1+.12*math.sin(j*math.pi)*(up>0),0,t);aim(p,q,focus=mixv(Q0,(*main[7],.2),sm(0,.3,u)),f=2.4+4*u)
    else:
        k=int(shot[1]);P0,Q0=endp(k);P1,Q1=endp(k+1);e=sm(.06,.94,u);w=math.sin(math.pi*sm(0,1,u))**.85;o,sq,hd=path(k,u);pose(o,sq,hd,t);side=(1 if k%2 else -1)
        p=mixv(P0,P1,e)+Vector((side*.55*w,-2.55*w,.42*w));q=mixv(mixv(Q0,Q1,e),(o.x,o.y+.4,o.z*.35+.05),.62*w)
        for at,h in((mids[k],.44),(main[k+1],.80)):
            if u>=h:ripple(at,(u-h)*3.33)
        aim(p,q,focus=mixv(mixv(Q0,Q1,e),o,w),f=2.4)

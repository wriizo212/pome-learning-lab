# practice pictures: how an oil palm grows (four), and the river animals (one)
import sys;src=open('path.py',encoding='utf8').read().replace("for shot in A[1].split(','):","for shot in []:",1).replace('exec(open(os.path.join(HERE,"steps.py"),encoding="utf8").read())','CAM=None',1)
exec(src)
s.render.image_settings.quality=97;s.cycles.samples=90
SOIL=simple('soil',(.10,.055,.03),.95,14);FR=simple('fruit',(.62,.10,.02),.25,3);FT=simple('ftop',(.05,.012,.01),.3,3);LF=simple('leafy',(.09,.24,.03),.4,6)
tree,turf=ground();GX0,GY0=-17.6,-4.35;p,_,_,_=tree.ray_cast(Vector((GX0,GY0,2)),Vector((0,0,-1)));gz=p.z if p else -.28;print('OK ground',gz)
b=bmesh.new();bmesh.ops.create_icosphere(b,subdivisions=5,radius=1)
import random as rn
r9=rn.Random(3)
for v in b.verts:v.co*=1+.05*r9.random();v.co.z*=.26
me=bpy.data.meshes.new('mound');b.to_mesh(me);b.free();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.materials.append(SOIL);md=bpy.data.objects.new('mound',me);md.location=(GX0,GY0,gz-.02);md.scale=(.42,.36,.32);col.objects.link(md)
def lathe(prof,m,seg=48):
    P=[(r*math.cos(2*math.pi*k/seg),r*math.sin(2*math.pi*k/seg),z) for r,z in prof for k in range(seg)];F=[(i*seg+k,i*seg+(k+1)%seg,(i+1)*seg+(k+1)%seg,(i+1)*seg+k) for i in range(len(prof)-1) for k in range(seg)];return mesh(P,F,m,True)
G=[]
def leaf(a,L,w,up,z0):
    P=[];F=[]
    for i in range(15):
        t=i/14;r=L*(t*.8);z=z0+up*math.sin(t*2.0)*L;hw=w*math.sin(math.pi*min(1,t*.93+.07))**.8;c,s0=math.cos(a),math.sin(a)
        for q,dz in((-1,.35),(0,0),(1,.35)):P.append((GX0+c*r-s0*q*hw,GY0+s0*r+c*q*hw,z+dz*hw))
    for i in range(14):
        for k in(0,1):F.append((i*3+k,i*3+k+1,i*3+k+4,i*3+k+3))
    return mesh(P,F,LF,True)
def show(which):
    for o in G:
        try:bpy.data.objects.remove(o)
        except ReferenceError:pass
    G.clear();T=gz+.075
    if which==0:
        u=.13;pr=[(math.sin(math.pi*k/30)*u*.62*(1+.16*math.cos(math.pi*k/30)),-u*math.cos(math.pi*k/30)) for k in range(31)];o=lathe(pr,FR);o.location=(GX0,GY0-.02,T+.045);o.rotation_euler=(math.radians(76),.1,math.radians(35));G.append(o)
        o=lathe([(0,u*1.02),(u*.16,u*.99),(u*.30,u*.9),(u*.40,u*.76),(u*.415,u*.72)],FT);o.scale=(1.03,1.03,1.03);o.location=(GX0,GY0-.02,T+.045);o.rotation_euler=(math.radians(76),.1,math.radians(35));G.append(o)
    if which==1:
        for k,(a,L,up) in enumerate(((.3,.42,.8),(2.2,.40,.85),(4.2,.44,.75),(1.2,.34,1.15),(3.4,.32,1.2))):G.append(leaf(a,L,.045,up,T-.02))
    if which==2:
        o=bpy.data.objects.new('young',CR);u=.34;o.scale=(u,u,u);hh=min(v.co.y for v in CR.vertices);o.rotation_euler=(math.pi/2,0,0);low=np.array([v.co.y for v in CR.vertices]);o.location=(GX0,GY0,T-np.percentile(low,6)*u*.98);col.objects.link(o);G.append(o)
def shoot(n,cam,look,lens,w,h,f=2.):
    s.render.resolution_x,s.render.resolution_y=w,h;c=camera('p',cam,look,lens,look,f);s.camera=c;s.render.filepath=os.path.join(HERE,'out',n+'.jpg');bpy.ops.render.render(write_still=True);print('OK pic',n,round(time.time()-t0,1),flush=True)
B_=lambda x,y,z:(x,z,-y)
D=A[1].split(',')
if 'grow' in D:
    show(0);shoot('grow-a',B_(GX0+.05,GY0-1.15,gz+.42),B_(GX0,GY0,gz+.12),42,1120,840)
    show(1);shoot('grow-b',B_(GX0+.05,GY0-1.6,gz+.55),B_(GX0,GY0,gz+.24),42,1120,840)
    show(2);shoot('grow-c',B_(GX0+.1,GY0-3.6,gz+.95),B_(GX0,GY0,gz+.55),36,1120,840)
    show(9);md.hide_render=True;q=min(palms,key=lambda o:(o.location.x+14.6)**2+(o.location.y+4.8)**2);x,y=q.location.x,q.location.y;print('OK palm',x,y,q.location.z);shoot('grow-d',B_(x+.7,y-7.6,gz+1.2),B_(x,y,gz+1.95),40,1120,840,3)
if 'animals' in D: shoot('animals',(-12.85,1.05,17.6),(-12.95,.02,11.5),30,1600,900,8)

# The view all round: estate palms in rows, then forested hills in haze. Rendered once as a strip, 8192 wide.
import sys,os,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));t0=time.time()
from scene import *
import leaves
from leaves import Mesh,hx
s=start();R=np.random.default_rng(12);DRAFT='draft' in sys.argv
def hazy(m,shader,l0=640.):
    t=m.node_tree;n=t.nodes.new;c=n('ShaderNodeCameraData');e=n('ShaderNodeMath');e.operation='DIVIDE';e.inputs[1].default_value=-l0;f0=n('ShaderNodeMath');f0.operation='SUBTRACT';f0.use_clamp=False;f0.inputs[1].default_value=30;f1=n('ShaderNodeMath');f1.operation='MAXIMUM';f1.inputs[1].default_value=0;t.links.new(c.outputs['View Distance'],f0.inputs[0]);t.links.new(f0.outputs[0],f1.inputs[0]);t.links.new(f1.outputs[0],e.inputs[0]);x=n('ShaderNodeMath');x.operation='EXPONENT';t.links.new(e.outputs[0],x.inputs[0]);k=n('ShaderNodeMath');k.operation='SUBTRACT';k.inputs[0].default_value=1;t.links.new(x.outputs[0],k.inputs[1])
    em=n('ShaderNodeEmission');em.inputs[0].default_value=(.56,.70,.79,1);em.inputs[1].default_value=1.;mx=n('ShaderNodeMixShader');t.links.new(k.outputs[0],mx.inputs[0]);t.links.new(shader,mx.inputs[1]);t.links.new(em.outputs[0],mx.inputs[2]);o=n('ShaderNodeOutputMaterial');t.links.new(mx.outputs[0],o.inputs[0])
def leafmat():
    m=bpy.data.materials.new('leaf');m.use_nodes=True;t=m.node_tree;t.nodes.clear();n=t.nodes.new;i=n('ShaderNodeTexImage');i.image=bpy.data.images.load(os.path.join(HERE,'bake','leaf.png'));i.image.alpha_mode='CHANNEL_PACKED';d=n('ShaderNodeBsdfDiffuse');tr=n('ShaderNodeBsdfTranslucent')
    ob=n('ShaderNodeObjectInfo');hs=n('ShaderNodeHueSaturation');a=n('ShaderNodeMapRange');a.inputs[3].default_value=.75;a.inputs[4].default_value=1.2;t.links.new(ob.outputs['Random'],a.inputs[0]);t.links.new(a.outputs[0],hs.inputs['Value']);t.links.new(i.outputs[0],hs.inputs['Color'])
    for q in(d,tr): t.links.new(hs.outputs[0],q.inputs[0])
    mx=n('ShaderNodeMixShader');mx.inputs[0].default_value=.3;t.links.new(d.outputs[0],mx.inputs[1]);t.links.new(tr.outputs[0],mx.inputs[2]);h=hazy(m,mx.outputs[0]);o=[x for x in t.nodes if x.type=='OUTPUT_MATERIAL'][0];src=o.inputs[0].links[0].from_socket;tp=n('ShaderNodeBsdfTransparent');g=n('ShaderNodeMath');g.operation='GREATER_THAN';g.inputs[1].default_value=.4;t.links.new(i.outputs[1],g.inputs[0]);z=n('ShaderNodeMixShader');t.links.new(g.outputs[0],z.inputs[0]);t.links.new(tp.outputs[0],z.inputs[1]);t.links.new(src,z.inputs[2]);t.links.new(z.outputs[0],o.inputs[0]);return m
def vcol(name):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.clear();n=t.nodes.new;a=n('ShaderNodeVertexColor');a.layer_name='col';d=n('ShaderNodeBsdfDiffuse');ob=n('ShaderNodeObjectInfo');hs=n('ShaderNodeHueSaturation');r=n('ShaderNodeMapRange');r.inputs[3].default_value=.6;r.inputs[4].default_value=1.45;t.links.new(ob.outputs['Random'],r.inputs[0]);t.links.new(r.outputs[0],hs.inputs['Value']);h2=n('ShaderNodeMapRange');h2.inputs[3].default_value=.465;h2.inputs[4].default_value=.525;w=n('ShaderNodeMath');w.operation='FRACT';q=n('ShaderNodeMath');q.operation='MULTIPLY';q.inputs[1].default_value=7.31;t.links.new(ob.outputs['Random'],q.inputs[0]);t.links.new(q.outputs[0],w.inputs[0]);t.links.new(w.outputs[0],h2.inputs[0]);t.links.new(h2.outputs[0],hs.inputs['Hue']);t.links.new(a.outputs[0],hs.inputs['Color']);t.links.new(hs.outputs[0],d.inputs[0]);hazy(m,d.outputs[0]);return m
LM,VM=leafmat(),vcol('v')
def palm(seed):
    R=np.random.default_rng(seed);P,U,T=[],[],[];H=9.
    def strip(a,b,ua,ub):
        n=len(P);P.extend([*a,*b]);U.extend([*ua,*ub]);k=len(a)
        for j in range(k-1): T.extend([(n+j,n+j+1,n+k+j+1),(n+j,n+k+j+1,n+k+j)])
    q=np.linspace(0,2*PI,9);strip([(math.sin(a)*.62,math.cos(a)*.62,0) for a in q],[(math.sin(a)*.5,math.cos(a)*.5,H) for a in q],[((1406+312*j/8)/2048,1-2046/2048) for j in range(9)],[((1406+312*j/8)/2048,1-1538/2048) for j in range(9)])
    n=38
    for i in range(n):
        f=i/n;a=i*2.39996+R.normal()*.1;e=math.radians(82-88*f**.9+R.normal()*4);L=7.4*(.86+.2*R.random());bend=math.radians(48+34*f);p=np.array([math.cos(a)*.35,math.sin(a)*.35,H-.2]);d=np.array([math.cos(a),math.sin(a),0]);side=np.array([-math.sin(a),math.cos(a),0]);old=f>.80;W=(1.15 if not old else 1.05)*(L/7.4);tw=R.normal()*.35;S=9;u0,u1,um=((760,1400,1080) if old else(0,760,380));prev=None
        for j in range(S+1):
            g=e-bend*(j/S)**1.5;up=np.array([0,0,1.])*math.cos(g)-d*math.sin(g);sd=side*math.cos(tw)+up*math.sin(tw);vv=(2+2044*j/S)/2048
            ln=[(p+sd*W+up*.42*W*.6),p,(p-sd*W+up*.42*W*.6)];l2=[p+up*W*.75,p,p-up*W*.75];uv=[(u0/2048+.003,vv),(um/2048,vv),(u1/2048-.003,vv)]
            if prev: strip(prev[0],ln,prev[2],uv);strip(prev[1],l2,prev[2],uv)
            prev=(ln,l2,uv);p=p+(d*math.cos(g)+np.array([0,0,1.])*math.sin(g))*L/S
    me=bpy.data.meshes.new('palm');me.from_pydata([tuple(x) for x in P],[],T);l=me.uv_layers.new(name='UVMap');l.data.foreach_set('uv',np.array([U[v] for t in T for v in t],np.float32).reshape(-1));me.materials.append(LM);return me
def crown(seed):   # a broadleaf tree: lumps of foliage made of a few thousand leaf sprays
    R=np.random.default_rng(seed);C=[];k=9;ax=np.array([4.6,4.6,3.4]);c=[(R.normal(size=3)*[2.6,2.6,1.3]+[0,0,8.5+R.random()*2],1.7+1.5*R.random()) for _ in range(k)]+[(np.array([0,0,9.]),3.6)];P,T,Q=[],[],[];g1,g2,g3=hx('#33531f'),hx('#5c8434'),hx('#93ad52')
    N=2600 if not DRAFT else 1200
    for i in range(N):
        o,r=c[R.integers(len(c))];d=R.normal(size=3);d/=np.linalg.norm(d)
        if d[2]<-.55: continue
        x=o+d*r*(.86+.2*R.random());
        if any(np.linalg.norm(x-q)<w*.8 for q,w in c): continue
        n=d+R.normal(size=3)*.45;n/=np.linalg.norm(n);u=np.cross(n,R.normal(size=3));u/=np.linalg.norm(u);v=np.cross(n,u);z=.24+.26*R.random();co=(g1*(1-(h:=np.clip(.35+.45*d[2]+.25*R.normal(),0,1)))+g2*h)*(.8+.4*R.random())
        if R.random()<.12: co=co*.5+g3*.5
        m=len(P);P+=[x+u*z,x+v*z*.7+n*.08,x-u*z,x-v*z*.7+n*.08];T+=[(m,m+1,m+2),(m,m+2,m+3)];Q+=[co]*4
    m=len(P)
    for j in range(7): a=j*2*PI/7;P+=[np.array([math.cos(a)*.32,math.sin(a)*.32,0]),np.array([math.cos(a)*.2,math.sin(a)*.2,8.5])];Q+=[hx('#8d8474')]*2
    for j in range(7): b=m+j*2;e=m+(j+1)%7*2;T+=[(b,e,e+1),(b,e+1,b+1)]
    me=bpy.data.meshes.new('tree');me.from_pydata([tuple(x) for x in P],[],T);at=me.color_attributes.new('col','FLOAT_COLOR','POINT');at.data.foreach_set('color',np.concatenate([np.array(Q),np.ones((len(Q),1))],1).astype(np.float32).reshape(-1));me.materials.append(VM);return me
def hill(a,r):
    w=lambda *k:sum(b*math.sin(n*a+p) for n,b,p in k);ridge=46+w((2,17,.4),(3,13,2.),(5,8,1.1),(9,4.5,.2),(17,2,3));far=112+w((2,30,2.8),(4,22,.7),(7,13,2.2),(13,6,.9),(23,3,1.))
    sm=lambda x:max(0,min(1,x))**2*(3-2*max(0,min(1,x)));return ridge*sm((r-205)/95)*(1-.7*sm((r-300)/90))+far*sm((r-390)/190)
pal=[palm(i) for i in range(4)];tr=[crown(i+20) for i in range(6)];n=0;col=s.collection
def put(me,x,y,z,sc,rot,tilt=0.):
    o=bpy.data.objects.new('i',me);o.location=(x,y,z);o.scale=(sc[0],sc[0],sc[1]);o.rotation_euler=(tilt*R.normal(),tilt*R.normal(),rot);col.objects.link(o)
for i in range(-24,25):
    for j in range(-28,29):
        x=i*9+(j%2)*4.5+R.normal()*.5;y=j*7.8+R.normal()*.5;r=math.hypot(x,y)
        if 98<r<212: q=.86+.3*R.random();put(pal[R.integers(4)],x,y,hill(math.atan2(y,x),r),(q,q*(.9+.25*R.random())),R.random()*6.28,.03);n+=1
rings=[(208,350,11000),(400,600,9000)]
for r0,r1,m in rings:
    for _ in range(m//(3 if DRAFT else 1)):
        r=math.sqrt(R.random()*(r1*r1-r0*r0)+r0*r0);a=R.random()*2*PI;z=hill(a,r);q=(.8+.65*R.random()**2)*(1. if r<400 else 1.35);put(tr[R.integers(6)],math.cos(a)*r,math.sin(a)*r,z-1.5*q,(q,q*(.8+.35*R.random())),R.random()*6.28,.05);n+=1
rr=np.r_[0,60,np.linspace(200,640,34)];aa=np.linspace(0,2*PI,361);P=[(math.cos(a)*r,math.sin(a)*r,hill(a,r)) for r in rr for a in aa];T=[(i*361+j,i*361+j+1,(i+1)*361+j+1,(i+1)*361+j) for i in range(len(rr)-1) for j in range(360)];g=bpy.data.meshes.new('g');g.from_pydata(P,[],T);at=g.color_attributes.new('col','FLOAT_COLOR','POINT');c=hx('#3f5a28');at.data.foreach_set('color',np.tile(np.r_[c,1.],(len(P),1)).astype(np.float32).reshape(-1));g.materials.append(VM);col.objects.link(bpy.data.objects.new('g',g))
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.60,.76,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=1.15
from mathutils import Vector
l=bpy.data.lights.new('s','SUN');l.energy=5.4;l.color=(1,.93,.80);l.angle=.02;o=bpy.data.objects.new('s',l);o.rotation_euler=Vector((-6,-8,11)).to_track_quat('Z','Y').to_euler();col.objects.link(o)
c=bpy.data.cameras.new('c');c.type='PANO';c.panorama_type='EQUIRECTANGULAR';W,Hh=(8192,448) if not DRAFT else (4096,224);lat0=-2.6;lat1=lat0+Hh/W*360;c.latitude_min=math.radians(lat0);c.latitude_max=math.radians(lat1);c.longitude_min=-PI;c.longitude_max=PI;c.clip_end=2000;q=bpy.data.objects.new('c',c);q.location=(0,0,3.2);q.rotation_euler=(PI/2,0,0);col.objects.link(q);s.camera=q
s.render.resolution_x,s.render.resolution_y=W,Hh;s.render.film_transparent=True;s.cycles.samples=24 if DRAFT else 72;s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.cycles.transparent_max_bounces=24;s.view_settings.view_transform='Standard';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.filepath=os.path.join(HERE,'bake','pano.png');print('OK built',n,round(time.time()-t0),'s',flush=True);bpy.ops.render.render(write_still=True);print('OK pano lat',lat0,lat1,round(time.time()-t0),'s')

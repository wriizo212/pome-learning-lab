# cine.py -- <world> <shot,shot|all> [--w 960] [--spp 48] [--tag x]: film-like pictures of the exported worlds, drawn by Cycles
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from world import *
from shots import SHOTS
import random
A=sys.argv[sys.argv.index('--')+1:];W=A[0];opt=lambda k,d:type(d)(A[A.index('--'+k)+1]) if '--'+k in A else d
names=[];t0=time.time();s=start();rnd=random.Random(4)
MOL=set(range(115,126))|{129,130} if W=='plant' else {92,93,208,209,214}
GROUND={'plant':{268},'ponds':{16,9}}[W];WATER={'plant':{135,136,137,138},'ponds':{17,23,25,27,32}}[W]
count=[-1]
def skip(o,m):
    count[0]+=1;i=count[0];o['i']=i
    if i in MOL or o['path'].startswith('view') or 'shadows' in o['path']: return True
    if m['type']=='ShaderMaterial': return i not in WATER
    if m['type']=='MeshBasicMaterial': return bool(m['tr']) or not m.get('map')
    return m.get('opacity')==0 and bool(m['tr'])
def water(col,alpha,scale,strength):
    M=Mat('water');I=M.p.inputs;I['Base Color'].default_value=(*col,1);I['Roughness'].default_value=.03;I['IOR'].default_value=1.33;I['Alpha'].default_value=alpha
    pos=M.node('NewGeometry').outputs['Position'];a=M.noise(scale,3,.55,pos);b=M.noise(scale*4.3,3,.6,pos);h=M.math('ADD',a,M.math('MULTIPLY',b,.25));M.link(M.bump(h,strength,.05),I['Normal']);return M
cache={}
def redo(o,m,w):
    i=o['i']
    if i in WATER:
        if W=='plant': return cache.setdefault(i,water({135:(.10,.055,.02),136:(.06,.05,.025),137:(.10,.12,.05),138:(.05,.16,.14)}[i],.72,{137:9}.get(i,5),{137:.55}.get(i,.22)))
        if i==17: return cache.setdefault(i,water((.02,.06,.055),1,1.6,.25))
        M=w.material(o['mats'][0]);I=M.p.inputs
        if i not in cache: M.link(M.bump(M.noise(3.5,4,.6),.16,.05),I['Normal']);I['Roughness'].default_value=.06;[M.t.links.remove(l) for l in list(M.t.links) if l.to_socket==I['Alpha']];I['Alpha'].default_value=1;cache[i]=M
        return M
    if m.get('vc') and m.get('tr'): # safety glasses
        if 'gl' not in cache: M=Mat('glasses');M.p.inputs['Roughness'].default_value=.04;M.p.inputs['Alpha'].default_value=.05;M.p.inputs['Base Color'].default_value=(.3,.36,.36,1);cache['gl']=M
        return cache['gl']
w=World(W,skip,redo)
for k,m in w.mat.items(): # light goes a little way into skin and cloth
    if (w.j['mats'][k].get('key') or '').startswith('crew'): I=m.p.inputs;I['Subsurface Weight'].default_value=.12;I['Subsurface Radius'].default_value=(1.,.35,.2);I['Subsurface Scale'].default_value=.012
print('OK built',len(w.objs),round(time.time()-t0,1),flush=True)
# every palm uses the full crown, also the far ones
def crown():
    if W=='ponds': k=next(o for o in w.objs if o['src']==199);return k.data
    j=json.load(open(os.path.join(DUMP,'dump','ponds','scene.json')));keep=(w.dir,w.b,w.j);w.b=np.memmap(os.path.join(DUMP,'dump','ponds','scene.bin'),dtype=np.uint8,mode='r');leaf=next(k for k,m in enumerate(w.j['mats']) if (m.get('key') or '').startswith('leaf0.02'));me=w.shape('crown',j['geo'][j['objects'][199]['geo']],[w.material(leaf).m]);w.b=keep[1];return me
CR=crown();palms=[]
for o in w.objs:
    n=len(o.data.polygons)
    if n in(596,192) and o.data.materials[0].name in [m.m.name for k,m in w.mat.items() if (w.j['mats'][k].get('key') or '').startswith('leaf0.02')]:
        h=max(v.co.y for v in o.data.vertices)
        if h>2: o.data=CR;palms.append(o)
if W=='plant': # soft lamps hidden in the reactor and the tank, so the section can be read
    for p,e,z in((( -1.4,3.3,.2),16,.8),((-1.4,1.5,.9),7,.5),((1.8,1.0,.6),4,.8)):
        l=bpy.data.lights.new('lamp','AREA');l.energy=e;ee=e;l.size=z;l.color=(1,.9,.74);o=bpy.data.objects.new('lamp',l);o.location=B(p);o['e']=ee;bpy.context.scene.collection.objects.link(o)
print('OK palms',len(palms),flush=True)
have=[(o.location.x,o.location.y) for o in palms];col=bpy.context.scene.collection
R=max([math.hypot(*p) for p in have] or [20])
def more(cam,far=130):
    """Rows of palms behind what the page has, so the plantation goes on to the hills."""
    n=0;d=(cam.matrix_world.to_quaternion()@Vector((0,0,-1)));base=cam.location;sc=[o.scale.x for o in palms];z=min(o.location.z for o in palms)
    for i in range(-60,60):
        for k in range(-60,60):
            x=i*3.4+(k%2)*1.7+rnd.uniform(-.35,.35);y=k*3.0+rnd.uniform(-.35,.35);r=math.hypot(x,y)
            if r<24 or r>far: continue
            v=Vector((x,y,0))-base;v.z=0
            if v.length<14 or v.normalized().dot(Vector((d.x,d.y,0)).normalized())<.55: continue
            if W=='ponds' and 8.5<x<18.5: continue
            if min((x-a)**2+(y-b)**2 for a,b in have)<5: continue
            q=bpy.data.objects.new('row',CR);u=rnd.uniform(.9,1.2);q.scale=(u,u,u*rnd.uniform(.9,1.15));q.location=(x,y,z);q.rotation_euler=(math.pi/2+rnd.uniform(-.04,.04),0,0);q.rotation_euler.rotate_axis('Y',rnd.uniform(0,6.28));col.objects.link(q);n+=1
    print('OK rows',n,flush=True)
def hills():
    n=200;P=[];F=[]
    for a in range(n+1):
        for b in range(16):
            t=a/n*6.2832;r=150+b*14;h=26*math.sin(b/15*math.pi*.62)*(.55+.3*math.sin(t*3+1)+.22*math.sin(t*7.3)+.12*math.sin(t*17+b*.5));P.append((r*math.cos(t),r*math.sin(t),max(0,h)-.6+1.2*math.sin(t*61+b*2.1)*(b>0)))
    for a in range(n):
        for b in range(15): q=a*16+b;F.append((q,q+1,q+17,q+16))
    me=bpy.data.meshes.new('hills');me.from_pydata(P,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));M=Mat('hills');c=M.mix(M.noise(.35,8,.7),(.012,.03,.012),(.05,.09,.03));M.link(c,M.p.inputs['Base Color']);M.p.inputs['Roughness'].default_value=1;M.link(M.bump(M.noise(.45,8,.75),1.,2.5),M.p.inputs['Normal']);me.materials.append(M.m);col.objects.link(bpy.data.objects.new('hills',me))
    g=bpy.data.meshes.new('floor');g.from_pydata([(-420,-420,-.36),(420,-420,-.36),(420,420,-.36),(-420,420,-.36)],[],[(0,1,2,3)]);M=Mat('floor');M.link(M.mix(M.noise(.8,8,.7),(.03,.055,.012),(.10,.13,.035)),M.p.inputs['Base Color']);M.p.inputs['Roughness'].default_value=1;g.materials.append(M.m);o=bpy.data.objects.new('floor',g);col.objects.link(o)
def blade(seed,n,h,wd):
    r=random.Random(seed);P=[];F=[];K=[]
    for _ in range(n):
        a=r.uniform(0,6.28);d=r.uniform(0,.07);x,y=d*math.cos(a),d*math.sin(a);b=r.uniform(0,6.28);H=h*r.uniform(.45,1.);lean=H*r.uniform(.15,.75);e=wd*r.uniform(.7,1.2);q=len(P);g=r.uniform(0,1)
        for t in(0,.4,.75,1.): X=x+math.cos(b)*lean*t*t;Y=y+math.sin(b)*lean*t*t;z=H*(t-.18*t*t*(lean/H));u=e*(1-t**1.6);P+=[(X-math.sin(b)*u,Y+math.cos(b)*u,z),(X+math.sin(b)*u,Y-math.cos(b)*u,z)];K+=[(t,g,0,1)]*2
        for t in range(3): F.append((q+t*2,q+t*2+1,q+t*2+3,q+t*2+2))
    me=bpy.data.meshes.new('tuft');me.from_pydata(P,[],F);me.polygons.foreach_set('use_smooth',[True]*len(F));me.color_attributes.new('Col','FLOAT_COLOR','POINT').data.foreach_set('color',[v for k in K for v in k]);me.materials.append(grassm());return me
def grassm():
    if 'gr' in cache: return cache['gr'].m
    M=Mat('grass');sp=M.node('SeparateColor');M.link(M.node('VertexColor',layer_name='Col').outputs[0],sp.inputs[0]);big=M.ramp(M.noise(.5,3),.35,.65);c=M.mix(big,(.045,.10,.014),(.13,.17,.03));c=M.mix(M.math('MULTIPLY',M.math('GREATER_THAN',sp.outputs[1],.8),.8),c,(.30,.24,.09));c=M.mix(sp.outputs[0],M.mix(.5,c,(.01,.02,.004)),c)
    M.link(c,M.p.inputs['Base Color']);M.p.inputs['Roughness'].default_value=.5;tr=M.node('BsdfTranslucent');M.link(M.mix(1.,c,(1.6,1.9,.6),'MULTIPLY'),tr.inputs[0]);mx=M.node('MixShader');mx.inputs[0].default_value=.4;M.link(M.p.outputs[0],mx.inputs[1]);M.link(tr.outputs[0],mx.inputs[2]);M.link(mx.outputs[0],M.out.inputs[0]);cache['gr']=M;return M.m
def ground():
    """One search tree of everything near the ground, and which of its faces are turf."""
    if 'bvh' in cache: return cache['bvh']
    from mathutils.bvhtree import BVHTree
    P=[];F=[];turf=[];k=0
    for o in w.objs:
        if o.data is CR or o in palms: continue
        me=o.data;n=len(me.vertices);v=np.empty(n*3,np.float32);me.vertices.foreach_get('co',v);m=np.array(o.matrix_world);v=v.reshape(-1,3)@m[:3,:3].T+m[:3,3]
        if v[:,2].min()>.9: continue
        t=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',t);t=t.reshape(-1,3);t=t[v[t][:,:,2].min(1)<1.] if len(t) else t;P.append(v);F.append(t+k);turf+=[o['src'] in GROUND]*len(t);k+=n
    cache['bvh']=(BVHTree.FromPolygons(np.concatenate(P).tolist(),np.concatenate(F).tolist(),all_triangles=True),turf);return cache['bvh']
def lawn(cam,look,reach=16,most=42000):
    """Real blades where the page has turf, thickest near the camera."""
    tree,turf=ground();T=[blade(k,34,.10+.035*(k%3),.0032) for k in range(6)]+[blade(9,16,.24,.004)];d=cam.matrix_world.to_quaternion()@Vector((0,0,-1));yaw=math.atan2(d.y,d.x);n=0;down=Vector((0,0,-1))
    for _ in range(most*3):
        r=.5+reach*rnd.random()**.75;a=yaw+rnd.uniform(-.75,.75);p,nn,i,_d=tree.ray_cast(Vector((cam.location.x+r*math.cos(a),cam.location.y+r*math.sin(a),1.)),down)
        if p is None or not turf[i] or abs(nn.z)<.35: continue
        g=T[6] if rnd.random()<.04 else rnd.choice(T[:6]);q=bpy.data.objects.new('t',g);q.location=p;u=rnd.uniform(.6,1.15);q.scale=(u,u,u);q.rotation_euler=(rnd.uniform(-.1,.1),rnd.uniform(-.1,.1),rnd.uniform(0,6.28));col.objects.link(q);n+=1
        if n>=most: break
    print('OK lawn',n,round(time.time()-t0,1),flush=True)
def light(S):
    v=Vector(B(S['sun'])).normalized();el=math.asin(v.z);az=math.atan2(v.x,v.y);wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;t=wd.node_tree;n=t.nodes;sky=n.new('ShaderNodeTexSky');sky.sun_disc=False;sky.sun_elevation=max(.03,el);sky.sun_rotation=az;sky.air_density=S.get('air',1.2);sky.ozone_density=S.get('ozone',1.5)
    for k in('dust_density','aerosol_density'):
        if hasattr(sky,k): setattr(sky,k,S.get('dust',2.))
    # soft layered clouds, brighter towards the sun
    L=t.links.new;tc=n.new('ShaderNodeTexCoord');sep=n.new('ShaderNodeSeparateXYZ');L(tc.outputs['Generated'],sep.inputs[0])
    def m(op,a,b=0.):
        q=n.new('ShaderNodeMath');q.operation=op
        for i,x in enumerate((a,b)):
            if isinstance(x,bpy.types.NodeSocket): L(x,q.inputs[i])
            else: q.inputs[i].default_value=x
        return q.outputs[0]
    zz=m('ADD',m('MAXIMUM',sep.outputs[2],0.),.09);cb=n.new('ShaderNodeCombineXYZ');L(m('DIVIDE',sep.outputs[0],zz),cb.inputs[0]);L(m('DIVIDE',sep.outputs[1],m('MULTIPLY',zz,.55)),cb.inputs[1]);nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=.55;nz.inputs['Detail'].default_value=9;nz.inputs['Roughness'].default_value=.62;nz.inputs['Distortion'].default_value=.4;L(cb.outputs[0],nz.inputs['Vector'])
    f=n.new('ShaderNodeMapRange');f.interpolation_type='SMOOTHSTEP';L(nz.outputs[0],f.inputs[0]);f.inputs[1].default_value=.47;f.inputs[2].default_value=.72;f.inputs[4].default_value=S.get('cloud',.7);mx=n.new('ShaderNodeMix');mx.data_type='RGBA';c=[i for i in mx.inputs if i.type=='RGBA'];L(m('MULTIPLY',f.outputs[0],m('MINIMUM',m('MULTIPLY',m('MAXIMUM',sep.outputs[2],0.),9.),1.)),mx.inputs['Factor']);L(sky.outputs[0],c[0]);c[1].default_value=(*[x*S.get('cloudlight',3.) for x in S.get('cloudcol',(1.,.78,.6))],1)
    L([o for o in mx.outputs if o.type=='RGBA'][0],n['Background'].inputs[0]);n['Background'].inputs[1].default_value=S.get('sky',.3)
    l=bpy.data.lights.new('sun','SUN');l.energy=S.get('power',5.);l.color=S.get('warm',(1.,.74,.48));l.angle=math.radians(.9);o=bpy.data.objects.new('sun',l);o.rotation_euler=v.to_track_quat('Z','Y').to_euler();col.objects.link(o)
    for p in S.get('posts',()): # warm path lamps for the evening
        q=bpy.data.lights.new('sun','POINT');q.energy=9;q.color=(1,.68,.38);q.shadow_soft_size=.08;o=bpy.data.objects.new('sun',q);o.location=B(p);col.objects.link(o)
    if S.get('mist'):
        bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,6));q=bpy.context.object;q.scale=(300,300,14);q.location.z=6.2;M=bpy.data.materials.new('mist');M.use_nodes=True;t=M.node_tree;t.nodes.remove(t.nodes['Principled BSDF']);v=t.nodes.new('ShaderNodeVolumeScatter');v.inputs['Anisotropy'].default_value=.55;v.inputs['Color'].default_value=(.95,.97,1,1);g=t.nodes.new('ShaderNodeNewGeometry');sp=t.nodes.new('ShaderNodeSeparateXYZ');t.links.new(g.outputs['Position'],sp.inputs[0]);r=t.nodes.new('ShaderNodeMapRange');t.links.new(sp.outputs[2],r.inputs[0]);r.inputs[1].default_value=0;r.inputs[2].default_value=9;r.inputs[3].default_value=S['mist'];r.inputs[4].default_value=S['mist']*.12;t.links.new(r.outputs[0],v.inputs['Density']);t.links.new(v.outputs[0],t.nodes['Material Output'].inputs['Volume']);q.data.materials.append(M)
hills();exec(open(os.path.join(HERE,"set.py"),encoding="utf8").read());s.cycles.use_denoising=True;s.cycles.denoiser='OPTIX' if '--fast' in A else 'OPENIMAGEDENOISE';s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.render.image_settings.file_format='PNG';s.render.image_settings.color_depth='16';s.cycles.max_bounces=10;s.cycles.transparent_max_bounces=24;s.cycles.volume_bounces=1;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.015;s.cycles.sample_clamp_indirect=6
exec(open(os.path.join(HERE,"steps.py"),encoding="utf8").read())
S=dict(SHOTS['muridL']);S.update(mist=0,cloud=.6);S.pop('mist')
for o in [o for o in s.objects if o.name.startswith('lamp')]: o.data.energy=o['e']*1.6
c0=camera('mid',(-9,1.3,17),(-9,.8,6),24);bpy.context.view_layer.update();s.camera=c0
if '--nolawn' not in A: lawn(c0,None,20,26000)
more(c0);light(S);s.view_settings.exposure=S.get('ev',0.)+.05;s.camera=CAM
exec(open(os.path.join(HERE,'join.py'),encoding='utf8').read())
r=opt('w',1920);s.render.resolution_x,s.render.resolution_y=r,round(r*9/16);s.cycles.samples=opt('spp',32);s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.05;s.render.use_persistent_data=True;s.cycles.denoiser='OPTIX' if '--fast' in A else 'OPENIMAGEDENOISE';s.cycles.denoising_use_gpu=True;s.cycles.denoising_quality='BALANCED';s.cycles.max_bounces=5;s.cycles.transparent_max_bounces=10
s.render.image_settings.color_depth='8';s.render.image_settings.file_format='JPEG';s.render.image_settings.quality=95;st=opt('step',1);off=opt('off',0)
for shot in A[1].split(','):
    shot,_,fr=shot.partition(':');d=os.path.join(HERE,'out',opt('to','fr'),shot);os.makedirs(d,exist_ok=True)
    for n in ([int(x) for x in fr.split('+')] if fr else range(off,LEN[shot],st)):
        p=os.path.join(d,'%04d.jpg'%n)
        if os.path.exists(p) and not fr: continue
        frame(shot,n);s.render.filepath=p;bpy.ops.render.render(write_still=True);print('OK',shot,n,round(time.time()-t0,1),flush=True)

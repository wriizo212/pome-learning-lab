# Shared by all sets of this round: starts Cycles, lays the islands out, builds meshes.
import bpy,sys,os,math;import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
def start():
    import ctypes;ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(),0x4000)
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=bpy.context.preferences.addons['cycles'].preferences;c.compute_device_type='OPTIX';c.get_devices()
    for d in c.devices: d.use=d.type=='OPTIX'
    s.cycles.device='GPU';return s
from geo import *
def load(name):
    import importlib;m=importlib.import_module(name);k=m.build();return m,k
def toB(P): return np.stack([P[:,0],-P[:,2],P[:,1]],-1)
def mesh(name,P,N,UV,T,idx,M,used):
    me=bpy.data.meshes.new(name);me.vertices.add(len(P));me.vertices.foreach_set('co',toB(P).reshape(-1));me.loops.add(T.size);me.loops.foreach_set('vertex_index',T.reshape(-1).astype(np.int32));me.polygons.add(len(T));me.polygons.foreach_set('loop_start',np.arange(0,T.size,3,dtype=np.int32));me.update(calc_edges=True);me.polygons.foreach_set('use_smooth',[True]*len(T))
    if UV is not None: l=me.uv_layers.new(name='UVMap');l.data.foreach_set('uv',UV[T.reshape(-1)].reshape(-1))
    for m in used: me.materials.append(M[m].m)
    me.polygons.foreach_set('material_index',idx);me.normals_split_custom_set_from_vertices(toB(N).tolist());me.update();o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
def gather(pieces,first=False,show=None):
    P,N,U,T,m,off=[],[],[],[],[],0
    for p in pieces:
        for nd,M in (p['copies'][:1] if first else p['copies']):
            R=M[:3,:3];P.append(p['P']@R.T+M[:3,3]+(np.array(show.get(nd,(0,0,0)),float) if show else 0));n=p['N']@np.linalg.inv(R);N.append(n/np.maximum(1e-9,np.linalg.norm(n,axis=1))[:,None]);U.append(p['uv'] if 'uv' in p else p['UV']);t=p['T'][:,[0,2,1]] if np.linalg.det(R)<0 else p['T'];T.append(t+off);m+=[p['mat']]*len(t);off+=len(p['P'])
    return np.concatenate(P),np.concatenate(N),np.concatenate(U),np.concatenate(T),m
def layout(k,atlases,size=2048,pad=3):
    for a in atlases:
        ps=[p for p in k.p if p['atlas']==a];d,out=pack([(p['size'][0]*p['w'],p['size'][1]*p['w']) for p in ps],size,pad)
        for p,(x,y,rot) in zip(ps,out):
            u=p['UV']*p['w']*d
            if rot:u=np.stack([u[:,1],p['size'][0]*p['w']*d-u[:,0]],-1)
            p['uv']=(u+[x,y])/size
        print('atlas',a,round(d),'px/m',len(ps),'islands',sum(len(p['T'])*len(p['copies']) for p in ps),'tris',flush=True)
def objects(ps,M,first=False,show=None,name='o'):
    P,N,U,T,m=gather(ps,first,show);used=sorted(set(m));ix={v:i for i,v in enumerate(used)};return mesh(name,P,N,U,T,[ix[v] for v in m],M,used)
def view(V,names,tag,res=(800,560),samples=24,sky=.16):
    from mathutils import Vector
    s=bpy.context.scene;w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;n=w.node_tree.nodes;t=n.new('ShaderNodeTexSky');t.sun_elevation=.85;t.sun_rotation=math.radians(215);t.sun_intensity=.35;w.node_tree.links.new(t.outputs[0],n['Background'].inputs[0]);n['Background'].inputs[1].default_value=sky
    s.render.resolution_x,s.render.resolution_y=res;s.cycles.samples=samples;s.cycles.use_denoising=True;s.view_settings.view_transform='AgX';s.render.image_settings.file_format='JPEG';b=lambda p:Vector((p[0],-p[2],p[1]))
    for v in names:
        p,q,f=V[v];c=bpy.data.cameras.new(v);c.lens=f;o=bpy.data.objects.new(v,c);s.collection.objects.link(o);o.location=b(p);o.rotation_euler=(b(q)-b(p)).to_track_quat('-Z','Y').to_euler();s.camera=o;s.render.filepath=os.path.join(HERE,'out',tag+'-'+v+'.jpg');bpy.ops.render.render(write_still=True);print('OK',v,flush=True)

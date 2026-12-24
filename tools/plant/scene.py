import bpy,sys,os,math;import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
from geo import *;from model import build;import finishes as mats
def start():
    import ctypes;ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(),0x8000)
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=bpy.context.preferences.addons['cycles'].preferences;c.compute_device_type='OPTIX';c.get_devices()
    for d in c.devices: d.use=d.type=='OPTIX'
    s.cycles.device='GPU';s.cycles.texture_limit_render='OFF' if False else s.cycles.texture_limit_render;return s
def toB(P): return np.stack([P[:,0],-P[:,2],P[:,1]],-1)
def mesh(name,P,N,UV,T,idx,M,used):
    me=bpy.data.meshes.new(name);me.from_pydata(toB(P).tolist(),[],T.tolist());me.polygons.foreach_set('use_smooth',[True]*len(T))
    if UV is not None:
        l=me.uv_layers.new(name='UVMap');l.data.foreach_set('uv',UV[T.reshape(-1)].reshape(-1))
    for m in used: me.materials.append(M[m].m)
    me.polygons.foreach_set('material_index',idx);me.normals_split_custom_set_from_vertices(toB(N).tolist());me.update();o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
def gather(pieces,first=False):
    # one array set for these pieces; first=True keeps only the first copy (the one that is baked)
    P,N,U,T,m,off=[],[],[],[],[],0
    for p in pieces:
        for nd,M in (p['copies'][:1] if first else p['copies']):
            R=M[:3,:3];P.append(p['P']@R.T+M[:3,3]);n=p['N']@np.linalg.inv(R);N.append(n/np.maximum(1e-9,np.linalg.norm(n,axis=1))[:,None]);U.append(p['uv'] if 'uv' in p else p['UV']);t=p['T'][:,[0,2,1]] if np.linalg.det(R)<0 else p['T'];T.append(t+off);m+=[p['mat']]*len(t);off+=len(p['P'])
    return np.concatenate(P),np.concatenate(N),np.concatenate(U),np.concatenate(T),m
def layout(k,size=2048,pad=3):
    for a in 'CD':
        ps=[p for p in k.p if p['atlas']==a];d,out=pack([(p['size'][0]*p['w'],p['size'][1]*p['w']) for p in ps],size,pad)
        for p,(x,y,rot) in zip(ps,out):
            u=p['UV']*p['w']*d
            # a turned island keeps its handedness
            if rot:u=np.stack([u[:,1],p['size'][0]*p['w']*d-u[:,0]],-1)
            p['uv']=(u+[x,y])/size
        print('atlas',a,round(d),'px/m')
def isfront(p): return p['node'] in('f0','f2','f3','f4','f5')
def grounds():
    # platform and yard, so that everything standing on them gets its contact shade
    for sx,sy,c in((12.4,6.5,(0,0,.088)),(120,120,(0,0,-.292))):
        bpy.ops.mesh.primitive_plane_add(size=1,location=c);o=bpy.context.object;o.scale=(sx,sy,1);yield o

# Builds an exported world (dump/<name>) in Blender. Axes: the page has y up, Blender z up.
import bpy,sys,os,json,math,time;import numpy as np
from mathutils import Matrix,Vector
HERE=os.path.dirname(os.path.abspath(__file__));C=Matrix(((1,0,0,0),(0,0,-1,0),(0,1,0,0),(0,0,0,1)))
def B(p): return Vector((p[0],-p[2],p[1]))
def start():
    import ctypes;ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(),0x4000)
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=bpy.context.preferences.addons['cycles'].preferences;c.compute_device_type='OPTIX';c.get_devices()
    for d in c.devices: d.use=d.type=='OPTIX'
    s.cycles.device='GPU';return s
class Mat:
    """Small helper for node materials."""
    def __init__(s,name):
        s.m=bpy.data.materials.new(name);s.m.use_nodes=True;s.t=s.m.node_tree;s.n=s.t.nodes;s.p=s.n['Principled BSDF'];s.out=s.n['Material Output']
    def node(s,k,**kw):
        n=s.n.new('ShaderNode'+k)
        for a,v in kw.items(): setattr(n,a,v)
        return n
    def link(s,a,b): s.t.links.new(a,b);return b
    def put(s,sock,v):
        if isinstance(v,bpy.types.NodeSocket): s.link(v,sock)
        elif v is not None: sock.default_value=(*v,1) if isinstance(v,(tuple,list)) and len(v)==3 and sock.type=='RGBA' else v
    def math(s,op,a,b=0.,clamp=False):
        n=s.node('Math',operation=op,use_clamp=clamp);s.put(n.inputs[0],a);s.put(n.inputs[1],b);return n.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        n=s.node('Mix',data_type='RGBA',blend_type=mode);s.put(n.inputs['Factor'],f);c=[i for i in n.inputs if i.type=='RGBA'];s.put(c[0],a);s.put(c[1],b);return [o for o in n.outputs if o.type=='RGBA'][0]
    def noise(s,scale,detail=4,rough=.6,vec=None):
        n=s.node('TexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=detail;n.inputs['Roughness'].default_value=rough
        s.link(vec or s.node('NewGeometry').outputs['Position'],n.inputs['Vector']);return n.outputs[0]
    def ramp(s,v,a,b,lo=0.,hi=1.):
        n=s.node('MapRange',clamp=True);s.put(n.inputs[0],v)
        for i,x in zip((1,2,3,4),(a,b,lo,hi)): s.put(n.inputs[i],x)
        return n.outputs[0]
    def bump(s,h,strength,dist,normal=None):
        n=s.node('Bump');n.inputs['Strength'].default_value=strength;n.inputs['Distance'].default_value=dist;s.link(h,n.inputs['Height'])
        if normal is not None: s.link(normal,n.inputs['Normal'])
        return n.outputs[0]
class World:
    def __init__(s,name,skip=lambda o,m:False,redo=None):
        s.dir=os.path.join(HERE,'dump',name);s.j=json.load(open(os.path.join(s.dir,'scene.json')));s.b=np.memmap(os.path.join(s.dir,'scene.bin'),dtype=np.uint8,mode='r');s.tex={t['id']:t for t in s.j['tex']};s.img={};s.mat={};s.mesh={};s.skip=skip;s.redo=redo or (lambda o,m,w:None);s.objs=[]
        for i,o in enumerate(s.j['objects']): s.add(i,o)
    def arr(s,r,k):
        if r is None: return None
        return np.frombuffer(s.b[r[0]:r[0]+r[1]*4].tobytes(),dtype=np.uint32 if r[2]=='Uint32Array' else np.float32).reshape(-1,k)
    def image(s,id,srgb):
        k=(id,srgb)
        if k not in s.img:
            t=s.tex[id];f=os.path.join(s.dir,id+'.rgba')
            if not t.get('ok') or not os.path.exists(f): return None
            im=bpy.data.images.new(id+('s' if srgb else ''),t['w'],t['h'],alpha=True);im.colorspace_settings.name='sRGB' if srgb else 'Non-Color';im.alpha_mode='CHANNEL_PACKED';im.pixels.foreach_set(np.fromfile(f,dtype=np.uint8).astype(np.float32)/255);im.update();im.pack();s.img[k]=im
        return s.img[k]
    def tx(s,M,ref):
        im=s.image(ref['id'],ref['srgb'])
        if not im: return None
        n=M.node('TexImage');n.image=im;n.interpolation='Smart' if False else 'Linear';n.extension='REPEAT' if ref['repeat'] else 'EXTEND';uv=M.node('UVMap').outputs[0];m=ref.get('m')
        if m and m!=[1,0,0,0,1,0,0,0,1]:
            sep=M.node('SeparateXYZ');M.link(uv,sep.inputs[0]);x,y=sep.outputs[0],sep.outputs[1];f=lambda a,b,c:M.math('ADD',M.math('ADD',M.math('MULTIPLY',x,a),M.math('MULTIPLY',y,b)),c);cb=M.node('CombineXYZ');M.link(f(m[0],m[3],m[6]),cb.inputs[0]);M.link(f(m[1],m[4],m[7]),cb.inputs[1]);uv=cb.outputs[0]
        M.link(uv,n.inputs[0]);return n
    def material(s,k):
        if k in s.mat: return s.mat[k]
        a=s.j['mats'][k];M=Mat('m%d'%k);p=M.p;I=p.inputs;key=a.get('key') or '';packed='packed' in key;crew=key.startswith('crew');leaf=key.startswith('leaf')
        col=tuple(a.get('color') or (.5,.5,.5));t=s.tx(M,a['map']) if a.get('map') else None;metal=a.get('metal') or 0;rough=a.get('rough');rough=.8 if rough is None else rough;alpha=None
        tint=M.node('ObjectInfo').outputs['Color'];base=M.mix(1.,tint,col,'MULTIPLY')
        sl=None
        if a.get('nor'):
            n=s.tx(M,a['nor'])
            if n:
                sep=M.node('SeparateColor');M.link(n.outputs[0],sep.inputs[0]);x,y=sep.outputs[0],sep.outputs[1];X=M.math('SUBTRACT',M.math('MULTIPLY',x,2),1);Y=M.math('SUBTRACT',M.math('MULTIPLY',y,2),1)
                z=M.math('SQRT',M.math('MAXIMUM',M.math('SUBTRACT',1,M.math('ADD',M.math('MULTIPLY',X,X),M.math('MULTIPLY',Y,Y))),0.));cb=M.node('CombineColor');M.link(x,cb.inputs[0]);M.link(y,cb.inputs[1]);M.link(M.math('ADD',M.math('MULTIPLY',z,.5),.5),cb.inputs[2])
                nm=M.node('NormalMap',uv_map='UVMap');M.link(cb.outputs[0],nm.inputs['Color']);nm.inputs['Strength'].default_value=min(1.5,(a.get('ns') or [1])[0]);sl=nm.outputs[0]
                if packed: ao,mt=sep.outputs[2],n.outputs[1]
        if a.get('vc'):
            v=M.node('VertexColor',layer_name='Col').outputs[0];base=M.mix(1.,base,M.mix(mt,v,(1,1,1)) if crew and packed and sl else v,'MULTIPLY')
        if t:
            base=M.mix(1.,base,t.outputs[0],'MULTIPLY')
            if packed and sl:
                base=M.mix(M.math('MULTIPLY',M.math('SUBTRACT',1,ao),.45),base,(0,0,0));M.link(M.math('MULTIPLY',t.outputs[1],rough),I['Roughness'])
                if metal: M.link(M.math('MULTIPLY',mt,.8),I['Metallic'])
            elif a.get('cut') or a.get('tr'): alpha=t.outputs[1]
        if not(packed and sl): I['Roughness'].default_value=max(.05,rough);I['Metallic'].default_value=metal
        M.base=base;M.put(I['Base Color'],base)
        if sl: M.link(sl,I['Normal'])
        if a.get('em') and sum(a['em'])*(a.get('ei') or 1)>.01:
            e=tuple(a['em']);M.put(I['Emission Color'],e);I['Emission Strength'].default_value=a.get('ei') or 1
            if a.get('emap'):
                q=s.tx(M,a['emap'])
                if q: M.link(M.mix(1.,q.outputs[0],e,'MULTIPLY'),I['Emission Color'])
        if a['type']=='MeshBasicMaterial': I['Roughness'].default_value=.6
        if leaf:
            tr=M.node('BsdfTranslucent');M.link(M.mix(1.,base,(1.5,1.7,.6),'MULTIPLY'),tr.inputs[0]);mx=M.node('MixShader');mx.inputs[0].default_value=.38;M.link(p.outputs[0],mx.inputs[1]);M.link(tr.outputs[0],mx.inputs[2]);I['Roughness'].default_value=.5
            cutn=M.node('MixShader');M.link(M.math('GREATER_THAN',t.outputs[1],a.get('cut') or .4),cutn.inputs[0]);M.link(M.node('BsdfTransparent').outputs[0],cutn.inputs[1]);M.link(mx.outputs[0],cutn.inputs[2]);M.link(cutn.outputs[0],M.out.inputs[0])
        elif alpha is not None:
            I['Alpha'].default_value=1;M.link(M.math('GREATER_THAN',alpha,a['cut']) if a.get('cut') else M.math('MULTIPLY',alpha,a.get('opacity') or 1),I['Alpha'])
        elif a.get('tr'): I['Alpha'].default_value=a.get('opacity') if a.get('opacity') is not None else 1
        s.mat[k]=M;return M
    def shape(s,key,g,mats):
        if key in s.mesh: return s.mesh[key]
        P=s.arr(g['p'],3);N=s.arr(g['n'],3);U=s.arr(g['u'],2);K=s.arr(g['c'],3);T=s.arr(g['i'],1);T=(T.reshape(-1) if T is not None else np.arange(len(P)))
        if g.get('range'): T=T[g['range'][0]:g['range'][0]+g['range'][1]]
        T=T[:len(T)//3*3].reshape(-1,3).astype(np.int32)
        me=bpy.data.meshes.new('g');me.vertices.add(len(P));me.vertices.foreach_set('co',P.reshape(-1));me.loops.add(T.size);me.loops.foreach_set('vertex_index',T.reshape(-1));me.polygons.add(len(T));me.polygons.foreach_set('loop_start',np.arange(0,T.size,3,dtype=np.int32));me.polygons.foreach_set('use_smooth',np.ones(len(T),bool))
        if len(mats)>1 and g.get('groups'):
            ix=np.zeros(len(T),np.int32)
            for q in g['groups']: ix[q['start']//3:(q['start']+q['count'])//3]=q['materialIndex']
            me.polygons.foreach_set('material_index',ix)
        if U is not None: me.uv_layers.new(name='UVMap').data.foreach_set('uv',U[T.reshape(-1)].reshape(-1))
        if K is not None: me.color_attributes.new('Col','FLOAT_COLOR','POINT').data.foreach_set('color',np.concatenate([K,np.ones((len(K),1),np.float32)],1).reshape(-1))
        me.update()
        if N is not None and len(T): me.normals_split_custom_set_from_vertices(N.tolist())
        for m in mats: me.materials.append(m)
        s.mesh[key]=me;return me
    def add(s,i,o):
        ms=[s.j['mats'][k] for k in o['mats']]
        if s.skip(o,ms[0]): return
        new=s.redo(o,ms[0],s);mats=[new.m] if new else [s.material(k).m for k in o['mats']];g=o['skin'] if o['geo']<0 else s.j['geo'][o['geo']];me=s.shape((o['geo'] if o['geo']>=0 else 's%d'%i,tuple(m.name for m in mats)),g,mats)
        def put(mw,colr=None):
            q=bpy.data.objects.new((o['name'] or 'o')+'_%d'%i,me);q.matrix_world=C@mw;q['src']=i
            if colr is not None: q.color=(*colr,1)
            bpy.context.scene.collection.objects.link(q);s.objs.append(q);return q
        if o.get('inst'):
            A=s.arr(o['inst'],16);K=s.arr(o['ic'],3) if o.get('ic') else None
            for k in range(o['n']): put(Matrix(A[k].reshape(4,4).T.tolist()),K[k].tolist() if K is not None else None)
        elif o['geo']<0: put(Matrix.Identity(4))
        else: put(Matrix(np.array(o['m']).reshape(4,4).T.tolist()))
def camera(name,p,q,lens,focus=None,f=2.8,shift=(0,0)):
    c=bpy.data.cameras.new(name);c.lens=lens;c.clip_end=2000;c.shift_x,c.shift_y=shift;o=bpy.data.objects.new(name,c);bpy.context.scene.collection.objects.link(o);o.location=B(p);o.rotation_euler=(B(q)-B(p)).to_track_quat('-Z','Y').to_euler()
    if focus is not None: c.dof.use_dof=True;c.dof.focus_distance=(B(focus)-B(p)).length;c.dof.aperture_fstop=f
    return o

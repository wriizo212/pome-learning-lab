# The otter of the tutorial's 3D practice as one small file: shapes in 16 bits, one colour for each part.
import bpy,sys,os,json,struct,math
import numpy as np
from mathutils import Vector,noise
HERE=os.path.dirname(os.path.abspath(__file__));OUT=sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.read_factory_settings(use_empty=True)
with bpy.data.libraries.load(os.path.join(HERE,'out','toys.blend')) as (src,dst):dst.meshes=[m for m in src.meshes if m.startswith('toy_otter')]
O=[]
total=sum(len(m.polygons) for m in dst.meshes)*2
for m in dst.meshes:
    o=bpy.data.objects.new('otter',m);bpy.context.scene.collection.objects.link(o);O.append(o)
    if len(m.polygons)>300:d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,17000/total)
print('EX parts',len(O),'faces',total)
# a wet river stone below it
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1);s=bpy.context.object;s.data.name='stone'
for v in s.data.vertices:
    p=v.co.copy();n=noise.noise(p*1.4+Vector((3,1,7)))*.16+noise.noise(p*4)*.035+noise.noise(p*11)*.012;v.co=p*(1+n);v.co.x*=1.28;v.co.y*=1.12;v.co.z=max(-.36,min(v.co.z,.34+.1*v.co.z+.02*n*10))*.8
s.location.z=-.30
for p in s.data.polygons:p.use_smooth=True
sm=bpy.data.materials.new('stone');s.data.materials.append(sm)
dg=bpy.context.evaluated_depsgraph_get();parts=[];mats=[]
def bs(m):
    b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED');c=b.inputs['Base Color'].default_value;return [round(x,4) for x in c[:3]],round(b.inputs['Roughness'].default_value,2)
allp=[];alln=[];groups=[]
for ob in O+[s]:
    e=ob.evaluated_get(dg);m=e.to_mesh();m.transform(ob.matrix_world);m.calc_loop_triangles();cn=np.empty(len(m.loops)*3,np.float32);m.corner_normals.foreach_get('vector',cn);cn=cn.reshape(-1,3);co=np.empty(len(m.vertices)*3,np.float32);m.vertices.foreach_get('co',co);co=co.reshape(-1,3)
    tv=np.array([t.vertices[:] for t in m.loop_triangles]);tl=np.array([t.loops[:] for t in m.loop_triangles]);mi=np.array([t.material_index for t in m.loop_triangles])
    for k in sorted(set(mi)):
        w=mi==k;c,r=([.12,.115,.10],.5) if ob is s else bs(ob.data.materials[k]);groups.append((co[tv[w]].reshape(-1,3),cn[tl[w]].reshape(-1,3),c,r,'stone' if ob is s else 'otter'))
M={}
for p,n,c,r,name in groups:M.setdefault((tuple(c),r,name),[]).append((p,n))
groups=[(np.concatenate([x[0] for x in v]),np.concatenate([x[1] for x in v]),list(k[0]),k[1],k[2]) for k,v in M.items()]
P=np.concatenate([g[0] for g in groups]);lo=P.min(0);hi=P.max(0);sz=float((hi-lo).max());index=[];pos=[];nor=[];heads=[];seen={};
for p,n,c,r,name in groups:
    q=np.round((p-lo)/sz*65535).astype(np.uint16);nn=np.round(np.clip(n,-1,1)*127).astype(np.int8);start=len(index);seen={}
    for a,b in zip(map(tuple,q),map(tuple,nn)):
        key=(a,tuple(int(x)//10 for x in b));i=seen.get(key)
        if i is None:i=seen[key]=len(pos);pos.append(a);nor.append(b)
        index.append(i)
    heads.append(dict(name=name,color=c,rough=r,start=start,count=len(index)-start))
assert len(pos)<65536
h=json.dumps(dict(count=len(pos),index=len(index),lo=[round(float(x),5) for x in lo],size=round(sz,5),parts=heads),separators=(',',':')).encode();h+=b' '*(-len(h)%4)
P=np.array(pos,np.uint16);N=np.array(nor,np.int8);N4=np.zeros((len(N),4),np.int8);N4[:,:3]=N;P4=np.zeros((len(P),4),np.uint16);P4[:,:3]=P
open(OUT,'wb').write(struct.pack('<I',len(h))+h+P4.tobytes()+N4.tobytes()+np.array(index,np.uint16).tobytes())
print('EX',len(pos),len(index)//3,os.path.getsize(OUT),lo,hi,[(x['name'],x['color'],x['rough'],x['count']//3) for x in heads])

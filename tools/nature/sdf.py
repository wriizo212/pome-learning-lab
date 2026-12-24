# Round, living shapes: distance functions joined smoothly, meshed by OpenVDB, thinned, and unwrapped by Blender.
import numpy as np, math, bpy, openvdb
def ell(c,r,R=None):
    c=np.array(c,float);r=np.array(r,float)
    def f(p):
        q=p-c
        if R is not None:q=q@R
        a=np.linalg.norm(q/r,axis=-1);b=np.linalg.norm(q/(r*r),axis=-1);return a*(a-1)/np.maximum(b,1e-6)
    f.box=(c-r.max(),c+r.max());return f
def cap(a,b,ra,rb):
    a=np.array(a,float);b=np.array(b,float);d=b-a;L=(d@d)
    def f(p):
        t=np.clip(((p-a)@d)/L,0,1);return np.linalg.norm(p-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
    m=max(ra,rb);f.box=(np.minimum(a,b)-m,np.maximum(a,b)+m);return f
def chain(pts,rs): return [cap(pts[i],pts[i+1],rs[i],rs[i+1]) for i in range(len(pts)-1)]
def smooth(fs,k):   # polynomial smooth union
    def f(p):
        d=fs[0](p)
        for g in fs[1:]:
            e=g(p);h=np.clip(.5+.5*(e-d)/k,0,1);d=e*(1-h)+d*h-k*h*(1-h)
        return d
    f.box=(np.min([g.box[0] for g in fs],0),np.max([g.box[1] for g in fs],0));return f
def mirror(fn): return [fn(1),fn(-1)]
def mesh(f,voxel,tris,uv=True):
    lo,hi=f.box[0]-voxel*4,f.box[1]+voxel*4;n=np.ceil((hi-lo)/voxel).astype(int)+1;ax=[lo[i]+np.arange(n[i])*voxel for i in range(3)];D=np.empty(n,np.float32);Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij')
    for i,x in enumerate(ax[0]): D[i]=f(np.stack([np.full_like(Y,x),Y,Z],-1))
    g=openvdb.FloatGrid(float(voxel*3));g.gridClass=openvdb.GridClass.LEVEL_SET;g.copyFromArray(np.clip(D,-voxel*3,voxel*3));V,Tr,Q=g.convertToPolygons(0.,0.);V=V*voxel+lo;F=np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]]+([Tr] if len(Tr) else []))
    # outwards, by the slope of the distance itself
    a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]];nn=np.cross(b-a,c-a);m=(a+b+c)/3;e=voxel*.5;gr=np.stack([f(m+np.eye(3)[i]*e)-f(m-np.eye(3)[i]*e) for i in range(3)],-1);bad=(nn*gr).sum(-1)<0;F[bad]=F[bad][:,[0,2,1]]
    me=bpy.data.meshes.new('t');me.from_pydata(V.tolist(),[],F.tolist());o=bpy.data.objects.new('t',me);s=bpy.context.scene;s.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True)
    if tris<len(F):
        d=o.modifiers.new('d','DECIMATE');d.ratio=tris/len(F);d.use_collapse_triangulate=True;bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=1.25,island_margin=.012,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
    me=o.data;me.calc_loop_triangles();v=np.array([x.co[:] for x in me.vertices]);L=np.array([t.loops[:] for t in me.loop_triangles]);lv=np.array([l.vertex_index for l in me.loops]);u=np.array([x.uv[:] for x in me.uv_layers.active.data]);bpy.data.objects.remove(o)
    # one vertex per corner that has its own place in the picture
    key=np.concatenate([lv[:,None],np.round(u*1e5).astype(int)],1);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);P=v[lv[first]];U=u[first];T=inv[L];e=voxel;N=np.stack([f(P+np.eye(3)[i]*e)-f(P-np.eye(3)[i]*e) for i in range(3)],-1);N/=np.maximum(1e-9,np.linalg.norm(N,axis=1))[:,None];return P,N,U,T
def organic(k,node,atlas,mat,f,voxel,tris,size,weight=1.,copies=None):
    P,N,U,T=mesh(f,voxel,tris);U=U-U.min(0);w=U.max(0);k.add(node,atlas,mat,P,N,U*size,T,(w[0]*size,w[1]*size),weight,copies);return len(T)

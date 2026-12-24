# The body under the clothes, and the clothes themselves: cloth is laid over the body and left to fall, so folds come from the simulation.
# Rest pose of the crew rig, metres from the pelvis joint: x to the left hand of the picture is minus, y up, the face looks to -z.
import numpy as np, math, bpy, bmesh, time
from sdf import *
HIP,KNEE,ANKLE=.069,-.196,-.367
def legs(g=0.):   # body of the legs and seat; g is how far the cloth stands off
    seat=[ell((0,.012,.004),(.116+g,.066+g,.074+g)),ell((0,.052,.0),(.112+g,.055+g,.072+g))];out=[]
    for s in(1,-1):
        leg=smooth(chain([(s*.064,-.03,.002),(s*HIP,-.10,-.002),(s*HIP,-.190,-.004),(s*HIP,-.27,.004),(s*HIP,-.352,.004)],[.056+g,.0515+g,.0405+g,.0415+g,.034+g]),.02)
        out.append(smooth(seat+[ell((s*.052,-.030,.030),(.058+g,.064+g,.054+g)),leg],.03))
    return smooth(out,.006)
def torso(g=0.):
    a=[ell((0,.03,.0),(.112+g,.06+g,.072+g)),ell((0,.125,-.002),(.112+g,.115+g,.075+g)),ell((0,.225,-.004),(.122+g,.105+g,.079+g)),ell((0,.292,.008),(.105+g,.045+g,.060+g))]
    for s in(1,-1): a+=[cap((s*.05,.312,.006),(s*.128,.303,.002),.036+g,.036+g),ell((s*.052,.235,-.034),(.056+g,.045+g,.042+g))]
    a+=[cap((0,.30,.012),(0,.352,.004),.046+g,.040+g)]
    return smooth(a,.035)
def arm(g=0.): # right hand side, +x
    return smooth(chain([(.126,.300,.0),(.149,.258,.002),(.163,.170,.004),(.164,.10,.0),(.164,.030,.0)],[.0335+g,.0370+g,.0325+g,.0315+g,.0230+g]),.02)
def raw(f,voxel,cut=None):   # even mesh of a shape, no thinning; cut keeps the part where cut(P) is true
    lo,hi=f.box[0]-voxel*4,f.box[1]+voxel*4;n=np.ceil((hi-lo)/voxel).astype(int)+1;ax=[lo[i]+np.arange(n[i])*voxel for i in range(3)];D=np.empty(n,np.float32);Y,Z=np.meshgrid(ax[1],ax[2],indexing='ij')
    for i,x in enumerate(ax[0]): D[i]=f(np.stack([np.full_like(Y,x),Y,Z],-1))
    g=openvdb.FloatGrid(float(voxel*3));g.gridClass=openvdb.GridClass.LEVEL_SET;g.copyFromArray(np.clip(D,-voxel*3,voxel*3));V,Tr,Q=g.convertToPolygons(0.,0.);V=V*voxel+lo
    a,b,c=V[Q[:,0]],V[Q[:,1]],V[Q[:,2]];nn=np.cross(b-a,c-a);m=(a+b+c)/3;e=voxel*.5;gr=np.stack([f(m+np.eye(3)[i]*e)-f(m-np.eye(3)[i]*e) for i in range(3)],-1)
    if ((nn*gr).sum(-1)<0).mean()>.5: Q=Q[:,::-1]
    for _ in range(3):   # onto the true surface, so no steps are left
        g_=np.stack([f(V+np.eye(3)[i]*e)-f(V-np.eye(3)[i]*e) for i in range(3)],-1);g_/=np.maximum(1e-9,np.linalg.norm(g_,axis=1))[:,None];V=V-g_*np.clip(f(V),-voxel,voxel)[:,None]*.9
    if cut is not None:
        k=cut(V);Q=Q[k[Q].all(1)];u=np.unique(Q);ix=np.full(len(V),-1);ix[u]=np.arange(len(u));V=V[u];Q=ix[Q]
    return V,Q
S=2.   # the solver works best near life size
def obj(name,V,Q):
    V=np.asarray(V)*S;me=bpy.data.meshes.new(name);me.from_pydata(np.stack([V[:,0],-V[:,2],V[:,1]],-1).tolist(),[],[list(map(int,q)) for q in Q]);me.update();o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
def back(co): co=co/S;return np.stack([co[:,0],co[:,2],-co[:,1]],-1)
def drape(name,V,Q,skins,pin,frames=36,grow=.06,mass=.28,bend=.4,tension=18,gravity=1.,move=None,friction=8,thick=.0045):
    """skins: list of (V,Q) the cloth lies on. pin: weight 0..1 per vertex. grow: how much larger the cloth is than the space it has. move: how far pinned points travel."""
    t=time.time();s=bpy.context.scene;s.gravity=(0,0,-9.81*gravity);s.frame_start=1;s.frame_end=frames+2
    for i,(v,q) in enumerate(skins):
        b=obj(name+'_body'+str(i),v,q);b.modifiers.new('c','COLLISION');b.collision.thickness_outer=.004;b.collision.cloth_friction=friction;b.collision.damping=.6
    o=obj(name,V,Q);g=o.vertex_groups.new(name='pin')
    for w in np.unique(np.round(pin,2)):
        if w>0: g.add([int(i) for i in np.where(np.round(pin,2)==w)[0]],float(w),'REPLACE')
    if move is not None:
        o.shape_key_add(name='a');k=o.shape_key_add(name='b');P=(np.asarray(V)+move)*S;k.data.foreach_set('co',np.stack([P[:,0],-P[:,2],P[:,1]],-1).reshape(-1));k.value=0;k.keyframe_insert('value',frame=1);k.value=1;k.keyframe_insert('value',frame=int(frames*.6))
    m=o.modifiers.new('cloth','CLOTH');c=m.settings;c.quality=8;c.mass=mass;c.tension_stiffness=c.compression_stiffness=tension;c.shear_stiffness=tension*.4;c.bending_stiffness=bend;c.tension_damping=c.compression_damping=8;c.bending_damping=.6;c.air_damping=2;c.vertex_group_mass='pin';c.pin_stiffness=3;c.shrink_min=c.shrink_max=-grow
    m.collision_settings.collision_quality=3;m.collision_settings.distance_min=thick;m.collision_settings.use_self_collision=True;m.collision_settings.self_distance_min=thick*.8;m.collision_settings.self_friction=4;m.point_cache.frame_start=1;m.point_cache.frame_end=frames+2
    for f in range(1,frames+1): s.frame_set(f)
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());me=e.to_mesh();P=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',P);P=back(P.reshape(-1,3));e.to_mesh_clear();o.modifiers.remove(m)
    for x in [x for x in bpy.data.objects if x.name.startswith(name)]: bpy.data.objects.remove(x)
    print('DRAPE',name,len(V),'points',round(time.time()-t,1),'s',flush=True);return P
def even(V,Q,n=2,k=.5,free=None):   # soft average over neighbours, takes out the finest crumple
    e=np.concatenate([Q[:,[i,(i+1)%Q.shape[1]]] for i in range(Q.shape[1])]);e=np.concatenate([e,e[:,::-1]]);c=np.bincount(e[:,0],minlength=len(V))
    for _ in range(n):
        m=np.stack([np.bincount(e[:,0],V[e[:,1],i],len(V)) for i in range(3)],-1)/np.maximum(1,c)[:,None];V=V+(m-V)*(k if free is None else k*free[:,None])
    return V
def outside(V,f,gap,n=4):   # pushed clear of another shape
    e=.0015
    for _ in range(n):
        d=f(V);g=np.stack([f(V+np.eye(3)[i]*e)-f(V-np.eye(3)[i]*e) for i in range(3)],-1);g/=np.maximum(1e-9,np.linalg.norm(g,axis=1))[:,None];V=V+g*np.clip(gap-d,0,.02)[:,None]
    return V

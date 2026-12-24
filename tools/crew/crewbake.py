# crewbake.py -- [size] [draft]: light shapes from the fine ones, one shared picture, colour/roughness/slope/shading read off the fine shapes. Result: bake/crew-*.png and bake/crew1.glb
import time;t0=time.time()
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scene import *
import crewset,json,struct
args=sys.argv[sys.argv.index('--')+1:];Z=int(args[0]) if args else 2048;s=start();L=crewset.build();M=crewset.finishes();print('built',round(time.time()-t0),'s',flush=True)
if 'list' in args: [print(p.name,len(p.V),len(p.F)) for p in L];sys.exit()
def add(name,V,F_,mat=None,rest=None):
    me=bpy.data.meshes.new(name);me.from_pydata(toB(np.asarray(V,float)).tolist(),[],[tuple(map(int,q)) for q in F_]);me.validate();me.update();me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new(name,me);s.collection.objects.link(o)
    if rest is not None and len(me.vertices)==len(rest): a=me.attributes.new('rest','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',toB(rest).astype(np.float32).reshape(-1))
    if mat: me.materials.append(M[mat].m)
    return o
def only(o): bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
def thin(o,n):
    bpy.context.view_layer.objects.active=o;o.data.calc_loop_triangles();k=len(o.data.loop_triangles)
    if n<k: d=o.modifiers.new('d','DECIMATE');d.ratio=n/k;d.use_collapse_triangulate=True;only(o);bpy.ops.object.modifier_apply(modifier='d')
hi=[];lo=[]
for p in L:
    h=add('hi-'+p.name,p.V,p.F,p.mat,p.rest);hi.append(h)
    # outward faces
    only(h);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    closed=p.name not in('trousers','sleeve','vest','shirt','neck','head','swatch','plain')
    if closed: bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    if p.name in('trousers','sleeve','vest'): d=h.modifiers.new('s','SUBSURF');d.levels=d.render_levels=1;only(h);bpy.ops.object.modifier_apply(modifier='s')
    q=getattr(p,'lo',None);l=add('lo-'+p.name,*(q if q else (p.V,p.F)));
    if closed: only(l);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
    if not q and not p.keep: thin(l,p.tris)
    # unwrap: along the grid where there is one, else by direction
    only(l);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    if p.name=='head':
        bpy.ops.uv.smart_project(angle_limit=1.5,island_margin=.0)
    else: bpy.ops.uv.smart_project(angle_limit=1.22,island_margin=.004)
    bpy.ops.object.mode_set(mode='OBJECT');me=l.data;uv=np.empty(len(me.loops)*2);u=me.uv_layers.active
    if p.name=='head':   # one sheet, centred on the face
        nr,nc=66,49;V=np.array([v.co[:] for v in me.vertices]).reshape(nr,nc,3);du=np.r_[0,np.cumsum(np.linalg.norm(np.diff(V[24],axis=0),axis=1))];dv=np.r_[0,np.cumsum(np.linalg.norm(np.diff(V[:,24],axis=0),axis=1)[::1])];lv=np.array([a.vertex_index for a in me.loops]);U=np.stack([du[lv%nc],np.minimum(dv,dv[-1])[lv//nc]],-1);u.data.foreach_set('uv',U.reshape(-1))
    else:
        u.data.foreach_get('uv',uv);U=uv.reshape(-1,2);lv=np.array([a.vertex_index for a in me.loops]);me.calc_loop_triangles();T=np.array([t.loops[:] for t in me.loop_triangles]);V=np.array([v.co[:] for v in me.vertices]);A3=np.linalg.norm(np.cross(V[lv[T[:,1]]]-V[lv[T[:,0]]],V[lv[T[:,2]]]-V[lv[T[:,0]]]),axis=1).sum();e1,e2=U[T[:,1]]-U[T[:,0]],U[T[:,2]]-U[T[:,0]];A2=np.abs(e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0]).sum();U=U*math.sqrt(A3/max(1e-12,A2));u.data.foreach_set('uv',U.reshape(-1))
    U=np.empty(len(me.loops)*2);u.data.foreach_get('uv',U);u.data.foreach_set('uv',U*p.w);lo.append(l)
# one picture for all of them
bpy.ops.object.select_all(action='DESELECT')
for l in lo:l.select_set(True)
bpy.context.view_layer.objects.active=lo[0];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT')
bpy.ops.uv.pack_islands(udim_source='CLOSEST_UDIM',rotate=True,scale=True,margin_method='FRACTION',margin=.0022,shape_method='CONCAVE');bpy.ops.object.mode_set(mode='OBJECT')
print('unwrapped',round(time.time()-t0),'s',flush=True)
far=[]
for p,l in zip(L,lo):
    if not p.far: far.append(None);continue
    f=l.copy();f.data=l.data.copy();f.name='far-'+p.name;s.collection.objects.link(f);thin(f,p.far);far.append(f)
s.render.bake.margin=max(3,Z//256);s.render.bake.use_clear=False;s.cycles.use_denoising=False;s.render.bake.use_selected_to_active=True;w=bpy.data.worlds.new('w');s.world=w;w.light_settings.distance=.045
imgs={n:bpy.data.images.new(n,Z,Z,alpha=False) for n in('col','rm','nor','ao')}
for n,i in imgs.items(): i.colorspace_settings.name='sRGB' if n=='col' else 'Non-Color';i.generated_color={'col':(.6,.58,.55,1),'rm':(1,.85,0,1),'nor':(.5,.5,1,1),'ao':(1,1,1,1)}[n]
tm=bpy.data.materials.new('t');tm.use_nodes=True;ti=tm.node_tree.nodes.new('ShaderNodeTexImage');tm.node_tree.nodes.active=ti
for m in M.values(): c=m.n.new('ShaderNodeCombineColor');m.put(c.inputs[1],m.rough);m.put(c.inputs[2],m.metal);m.rm=c.outputs[0]
for l in lo: l.data.materials.clear();l.data.materials.append(tm)
for f in far:
    if f:f.hide_render=True
headset={'head','ears','hair','helmet','liner','muffs','hat','neck_'}
for n,how,smp in(('col','EMIT',12),('rm','EMIT',8),('nor','NORMAL',4),('ao','AO',48)):
    ti.image=imgs[n];s.cycles.samples=smp
    for m in M.values(): m.show(n if how=='EMIT' else 'shade')
    for p,h,l in zip(L,hi,lo):
        for q,a,b in zip(L,hi,lo): b.hide_render=b is not l;a.hide_render=(a is not h) if how!='AO' else not(a is h or (q.name in headset)==(p.name in headset) and not {q.name,p.name}&{'hat','swatch','muffs','radio','badge','pouch'} and not(p.name in('head','ears') and q.name in('hat',)))
        bpy.ops.object.select_all(action='DESELECT');h.select_set(True);l.select_set(True);bpy.context.view_layer.objects.active=l;s.render.bake.cage_extrusion=p.cage;s.render.bake.max_ray_distance=p.cage*2.2;bpy.ops.object.bake(type=how)
    print('OK',n,round(time.time()-t0),'s',flush=True)
px=lambda n:(lambda a:(imgs[n].pixels.foreach_get(a),a.reshape(Z,Z,4))[1])(np.empty(Z*Z*4,np.float32));rm=px('rm');rm[:,:,0]=px('ao')[:,:,0];rm[:,:,3]=1;imgs['rm'].pixels.foreach_set(rm.reshape(-1))
for n in('col','rm','nor'): i=imgs[n];i.filepath_raw=os.path.join(HERE,'bake','crew-'+n+'.png');i.file_format='PNG';i.save()
# ---- file for the page
bin_=b'';views=[];acc=[];meshes=[];nodes=[];tot=0;ft=0
def view_(data,target):
    global bin_
    bin_+=b'\0'*(-len(bin_)%4);views.append(dict(buffer=0,byteOffset=len(bin_),byteLength=len(data),target=target));bin_+=data;return len(views)-1
for p,l,f in zip(L,lo,far):
    for tag,o in((p.name,l),('far-'+p.name,f)):
        if o is None: continue
        me=o.data;me.calc_loop_triangles();lv=np.array([a.vertex_index for a in me.loops]);V=np.array([v.co[:] for v in me.vertices]);Nn=np.array([v.normal[:] for v in me.vertices]);U=np.empty(len(me.loops)*2);me.uv_layers.active.data.foreach_get('uv',U);U=U.reshape(-1,2);T=np.array([t.loops[:] for t in me.loop_triangles])
        key=np.concatenate([lv[:,None],np.round(U*65535).astype(int)],1);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);P=V[lv[first]];N=Nn[lv[first]];U=U[first];T=inv[T];P=np.stack([P[:,0],P[:,2],-P[:,1]],-1);N=np.stack([N[:,0],N[:,2],-N[:,1]],-1);U=np.clip(np.stack([U[:,0],1-U[:,1]],-1),0,1)
        a,b=P.min(0),P.max(0);sc=float((b-a).max());Q=np.round((P-a)/sc*65535).astype('<u2');q4=np.zeros((len(Q),4),'<u2');q4[:,:3]=Q;n4=np.zeros((len(N),4),'i1');n4[:,:3]=np.round(N*127);b0=len(acc);c=len(P)
        for data,ct,ty,norm,cnt,ex in((q4.tobytes(),5123,'VEC3',True,c,dict(min=[int(v) for v in Q.min(0)],max=[int(v) for v in Q.max(0)])),(n4.tobytes(),5120,'VEC3',True,c,{}),(np.round(U*65535).astype('<u2').tobytes(),5123,'VEC2',True,c,{}),(T.astype('<u2').tobytes(),5123,'SCALAR',False,T.size,{})):
            v=view_(data,34963 if ty=='SCALAR' else 34962)
            if ty=='VEC3': views[v]['byteStride']=8 if ct==5123 else 4
            acc.append(dict(bufferView=v,componentType=ct,count=int(cnt),type=ty,**({'normalized':True} if norm else {}),**ex))
        meshes.append(dict(primitives=[dict(attributes=dict(POSITION=b0,NORMAL=b0+1,TEXCOORD_0=b0+2),indices=b0+3,material=0)]));nodes.append(dict(name=tag,mesh=len(meshes)-1,translation=[float(v) for v in a],scale=[sc]*3));tot+=len(T);print('PART',tag,len(T),'tris',c,'points')
js=dict(asset=dict(version='2.0',generator='POME Lab tools/crew/crewbake.py (Blender)'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(bin_))],materials=[dict(name='crew')])
j=json.dumps(js,separators=(',',':')).encode();j+=b' '*(-len(j)%4);bin_+=b'\0'*(-len(bin_)%4);out=os.path.join(HERE,'bake','crew1.glb');open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(bin_))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(bin_),0x004E4942)+bin_);print('GLB',os.path.getsize(out),'bytes',tot,'tris',round(time.time()-t0),'s')

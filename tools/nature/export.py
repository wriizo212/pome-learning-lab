# export.py -- SET OUT ATLAS...: 16-bit positions and UVs, 8-bit normals, one mesh per part and picture set. Any glTF viewer opens it.
import sys,os,json,struct;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scene import *
args=sys.argv[sys.argv.index('--')+1:];start();m_,k=load(args[0]);out=args[1];atl=args[2:];layout(k,atl);groups={}
for p in k.p:
    by={}
    for c in p['copies']: by.setdefault(c[0],[]).append(c)
    for nd,cs in by.items(): groups.setdefault((nd,p['atlas']),[]).append(dict(p,copies=cs))
bin=b'';views=[];acc=[];meshes=[];nodes=[];tot=0
def view_(data,target):
    global bin
    bin+=b'\0'*(-len(bin)%4);views.append(dict(buffer=0,byteOffset=len(bin),byteLength=len(data),target=target));bin+=data;return len(views)-1
mats_=atl+['glass']
for (n,a),ps in groups.items():
    P,N,U,T,_=gather(ps);key=np.round(np.concatenate([P*2e4,N*120,U*6e4],1)).astype(np.int64);_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1)
    T=inv[T];T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])];seen=np.full(len(first),-1);u,fi=np.unique(T.reshape(-1),return_index=True);seq=u[np.argsort(fi)];seen[seq]=np.arange(len(seq));T=seen[T];src=first[seq];P,N,U=P[src],N[src],U[src];U=np.stack([U[:,0],1-U[:,1]],-1)
    lo,hi=P.min(0),P.max(0);sc=float((hi-lo).max());Q=np.round((P-lo)/sc*65535).astype('<u2');q4=np.zeros((len(Q),4),'<u2');q4[:,:3]=Q;n4=np.zeros((len(N),4),'i1');n4[:,:3]=np.round(N*127);big=len(P)>65535;c=len(P);b0=len(acc)
    for data,ct,ty,norm,cnt,ex in((q4.tobytes(),5123,'VEC3',True,c,dict(min=[int(v) for v in Q.min(0)],max=[int(v) for v in Q.max(0)])),(n4.tobytes(),5120,'VEC3',True,c,{}),(np.round(np.clip(U,0,1)*65535).astype('<u2').tobytes(),5123,'VEC2',True,c,{}),(T.astype('<u4' if big else '<u2').tobytes(),5125 if big else 5123,'SCALAR',False,T.size,{})):
        v=view_(data,34963 if ty=='SCALAR' else 34962)
        if ty=='VEC3': views[v]['byteStride']=8 if ct==5123 else 4
        acc.append(dict(bufferView=v,componentType=ct,count=int(cnt),type=ty,**({'normalized':True} if norm else {}),**ex))
    g=a if a!='-' else 'glass';meshes.append(dict(primitives=[dict(attributes=dict(POSITION=b0,NORMAL=b0+1,TEXCOORD_0=b0+2),indices=b0+3,material=mats_.index(g))]));nodes.append(dict(name=n+'-'+g,mesh=len(meshes)-1,translation=[float(v) for v in lo],scale=[sc]*3));tot+=len(T);print('PART',n,a,len(T),c)
js=dict(asset=dict(version='2.0',generator='POME Lab tools/nature/export.py (Blender)'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=list(range(len(nodes))))],nodes=nodes,meshes=meshes,accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(bin))],materials=[dict(name=a,**({'alphaMode':'BLEND'} if a=='glass' else {})) for a in mats_])
j=json.dumps(js,separators=(',',':')).encode();j+=b' '*(-len(j)%4);bin+=b'\0'*(-len(bin)%4);open(out,'wb').write(struct.pack('<III',0x46546C67,2,28+len(j)+len(bin))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(bin),0x004E4942)+bin);print('GLB',os.path.getsize(out),'bytes',tot,'tris')

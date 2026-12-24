# ground.py -- [names]: square pieces of ground seen from straight above. Everything that crosses an edge comes back on the other side, so they repeat without a seam.
import sys,os,math,time;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));t0=time.time()
from scene import *
from leaves import Mesh,hx
import leaves
S=dict(turf=1.5,estate=2.2,laterite=2.0,gravel=1.1)
def soil(tile,c1,c2,c3,depth,scale=1.):
    m=bpy.data.materials.new('soil');m.use_nodes=True;t=m.node_tree;t.nodes.clear();n=t.nodes.new;l=t.links.new;g=n('ShaderNodeNewGeometry');x=n('ShaderNodeSeparateXYZ');l(g.outputs['Position'],x.inputs[0])
    def op(o,a,b=0.):
        q=n('ShaderNodeMath');q.operation=o
        for i,v in enumerate((a,b)):
            if hasattr(v,'links'): l(v,q.inputs[i])
            else: q.inputs[i].default_value=v
        return q.outputs[0]
    k=2*PI/tile;R=scale;cx,sx,cy,sy=[op('MULTIPLY',op(o,op('MULTIPLY',v,k)),R) for v,o in((x.outputs[0],'COSINE'),(x.outputs[0],'SINE'),(x.outputs[1],'COSINE'),(x.outputs[1],'SINE'))]
    c=n('ShaderNodeCombineXYZ');[l(v,c.inputs[i]) for i,v in enumerate((cx,sx,cy))]
    def noise(sc,det,rough=.62):
        q=n('ShaderNodeTexNoise');q.noise_dimensions='4D';l(c.outputs[0],q.inputs['Vector']);l(sy,q.inputs['W']);q.inputs['Scale'].default_value=sc;q.inputs['Detail'].default_value=det;q.inputs['Roughness'].default_value=rough;return q.outputs[0]
    def ramp(v,a,b): q=n('ShaderNodeMapRange');q.interpolation_type='SMOOTHSTEP';l(v,q.inputs[0]);q.inputs[1].default_value=a;q.inputs[2].default_value=b;return q.outputs[0]
    def mix(f,a,b):
        q=n('ShaderNodeMix');q.data_type='RGBA';l(f,q.inputs['Factor']);A=[i for i in q.inputs if i.type=='RGBA']
        for s_,v in zip(A,(a,b)):
            if hasattr(v,'links'): l(v,s_)
            else: s_.default_value=(*v,1)
        return [o for o in q.outputs if o.type=='RGBA'][0]
    a=noise(1.6,9);b=noise(5.5,10,.7);d=noise(22,4,.7);col=mix(ramp(a,.36,.64),c1,c2);col=mix(op('MULTIPLY',ramp(b,.5,.7),.7),col,c3);col=mix(op('MULTIPLY',ramp(d,.5,.75),.35),col,tuple(v*.45 for v in c1))
    h=op('ADD',op('MULTIPLY',b,1.),op('MULTIPLY',d,.35));bu=n('ShaderNodeBump');bu.inputs['Distance'].default_value=depth;l(h,bu.inputs['Height']);p=n('ShaderNodeBsdfPrincipled');l(col,p.inputs['Base Color']);p.inputs['Roughness'].default_value=1;p.inputs['Specular IOR Level'].default_value=0;l(bu.outputs[0],p.inputs['Normal']);o=n('ShaderNodeOutputMaterial');l(p.outputs[0],o.inputs[0]);return m
def vertexmat():
    m=bpy.data.materials.new('v');m.use_nodes=True;t=m.node_tree;p=t.nodes['Principled BSDF'];a=t.nodes.new('ShaderNodeVertexColor');a.layer_name='col';t.links.new(a.outputs[0],p.inputs['Base Color']);p.inputs['Roughness'].default_value=.9;p.inputs['Specular IOR Level'].default_value=.1;return m
def wrap(o,tile):
    for i in(-1,0,1):
        for j in(-1,0,1):
            if i or j: q=bpy.data.objects.new('w',o.data);q.location=(i*tile,j*tile,0);bpy.context.scene.collection.objects.link(q)
def blades(m,R,n,tile,L,w,cols,clump=0,flat=.0,dens=None):
    c=R.random((max(1,clump),2))*tile-tile/2
    for i in range(n):
        x,y=(R.random(2)*tile-tile/2) if not clump or R.random()<.35 else c[R.integers(clump)]+R.normal(size=2)*tile*.045
        x=(x+tile/2)%tile-tile/2;y=(y+tile/2)%tile-tile/2;a=R.random()*6.28;l=L*(.5+.9*R.random());co=hx(cols[R.integers(len(cols))])*(.65+.65*R.random());up=.35+.9*R.random()-flat
        m.blade([x,y,.0],[math.cos(a),math.sin(a),up],[0,0,1],l,w*(.7+.7*R.random()),co*.6,co*1.15,co*1.25,bend=(0,0,-1.0-.7*R.random()),fold=.3,n=4,shape=lambda t:(1-t**2)*(.8+.2*t))
def pebbles(R,n,tile,r0,r1,cols,mat,sink=.4,flat=.7):
    k=[]
    for v in range(5):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=1);o=bpy.context.object;co=np.array([q.co[:] for q in o.data.vertices])
        for _ in range(11):
            d=R.normal(size=3);d/=np.linalg.norm(d);h=.6+.28*R.random();e=co@d-h;co-=np.maximum(0,e)[:,None]*d*.85
        o.data.vertices.foreach_set('co',co.reshape(-1));o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));k.append(o.data);bpy.data.objects.remove(o)
    V=[];T=[];C=[];off=0
    for i in range(n):
        me=k[i%5];co=np.array([q.co[:] for q in me.vertices]) if not hasattr(pebbles,'c'+str(i%5)) else getattr(pebbles,'c'+str(i%5));setattr(pebbles,'c'+str(i%5),co);tr=getattr(pebbles,'t'+str(i%5),None)
        if tr is None: tr=np.array([p.vertices[:] for p in me.polygons]);setattr(pebbles,'t'+str(i%5),tr)
        r=r0+(r1-r0)*R.random()**2.5;a=R.random()*6.28;c,s=math.cos(a),math.sin(a);p=co*[r,r*(.6+.4*R.random()),r*flat];p=p@np.array([[c,s,0],[-s,c,0],[0,0,1]])+[*(R.random(2)*tile-tile/2),r*flat*(1-2*sink)+R.random()*r*.2];col=hx(cols[R.integers(len(cols))])*(.65+.6*R.random());V.append(p);T.append(tr+off);C.append(np.tile(col,(len(p),1)));off+=len(p)
    m=Mesh();m.P,m.T,m.C=V,T,C;m.n=off;leaves.MAT=mat;return m.make('pebbles')
def main():
    for name in [a for a in sys.argv[sys.argv.index('--')+1:] if a in S] or list(S):
        for v in list(pebbles.__dict__): delattr(pebbles,v)
        s=start();tile=S[name];R=np.random.default_rng(sum(map(ord,name)));vm=vertexmat();leaves.MAT=vm;leaves.R=R;px=1024
        brown=(hx('#4a3423'),hx('#6b4c31'),hx('#2f2015'));red=(hx('#8a4f2c'),hx('#a8673b'),hx('#6e3c22'))
        mat=soil(tile,*(red if name=='laterite' else(hx('#7d6e58'),hx('#94836a'),hx('#5d5040')) if name=='gravel' else brown),.03 if name!='gravel' else .01)
        bpy.ops.mesh.primitive_plane_add(size=tile*3);bpy.context.object.data.materials.append(mat)
        if name=='turf':
            m=Mesh();blades(m,R,15000,tile,.062,.0024,['#5d8a34','#6f9c3e','#4a742b','#86a94a','#a39a55'],42);wrap(m.make('b'),tile)
        if name=='estate':
            m=Mesh();blades(m,R,9500,tile,.085,.0034,['#4f7a2e','#618a38','#3f6426','#8d8a4a'],26)
            for i in range(26):  # fallen leaflets and small weeds
                x,y=R.random(2)*tile-tile/2;a=R.random()*6.28;c=hx(['#8f7440','#a58a52','#6d5530'][i%3]);
                for j in range(1 if i%3 else 6): b=a+(j*.3 if i%3==0 else 0);m.blade([x+j*.02,y,.045+.01*R.random()],[math.cos(b),math.sin(b),.02],[0,0,1],.30*(.6+.5*R.random()),.0065,c*.8,c*1.1,c*1.3,bend=(R.normal()*.3,R.normal()*.3,-.05),fold=.2,n=6)
            for i in range(130):
                x,y=R.random(2)*tile-tile/2;c=hx(['#5f8f3a','#76a548','#4a7a30'][i%3])
                for j in range(5): a=j*1.256+i;m.blade([x,y,.05],[math.cos(a),math.sin(a),.35],[0,0,1],.036*(.7+.6*R.random()),.0095,c*.8,c*1.1,c*1.3,bend=(0,0,-.8),fold=.15,n=5)
            wrap(m.make('b'),tile);wrap(pebbles(R,60,tile,.006,.02,['#7a6a52','#5a4a38'],vm),tile)
        if name=='laterite':
            wrap(pebbles(R,1500,tile,.0035,.020,['#a9764a','#8d5a37','#b98a5e','#6f4429','#c0a07a'],vm,.55),tile);m=Mesh();blades(m,R,160,tile,.05,.002,['#7d8a40','#6d7a34'],7);wrap(m.make('b'),tile)
        if name=='gravel': wrap(pebbles(R,3000,tile,.006,.024,['#9b9384','#7f776a','#b5ad9c','#8a7a64','#6a645b','#a08f78'],vm,.42),tile)
        w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.82
        l=bpy.data.lights.new('s','SUN');l.energy=1.25;l.angle=.6;o=bpy.data.objects.new('s',l);o.rotation_euler=(.55,-.35,0);s.collection.objects.link(o)
        c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=tile;q=bpy.data.objects.new('c',c);q.location=(0,0,5);s.collection.objects.link(q);s.camera=q;s.render.resolution_x=s.render.resolution_y=px;s.cycles.samples=80;s.cycles.use_denoising=False;s.view_settings.view_transform='Standard';s.render.image_settings.file_format='PNG';s.render.filepath=os.path.join(HERE,'bake','g-'+name+'.png');bpy.ops.render.render(write_still=True);print('OK',name,round(time.time()-t0),'s',flush=True)
if __name__=='__main__': main()

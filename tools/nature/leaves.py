# leaves.py -- [scale]: draws every leaf card of the nature set from real leaf shapes, lit softly, with alpha. Result: bake/leaf.png (2048) and bake/leaf-*.png
import bpy,sys,os,math,time;import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));t0=time.time();R=np.random.default_rng(5)
def hx(h): return np.array([((c/12.92) if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(1,3,5))])
class Mesh:
    def __init__(s): s.P=[];s.T=[];s.C=[];s.n=0
    def strip(s,rows,cols):   # rows: [k][m][3]; cols: same shape, or [k][3]
        P=np.asarray(rows,float);C=np.asarray(cols,float);k,m=P.shape[:2]
        if C.ndim==2: C=np.repeat(C[:,None],m,1)
        i=np.arange(k*m).reshape(k,m)+s.n;a,b,c,d=i[:-1,:-1],i[:-1,1:],i[1:,:-1],i[1:,1:]
        s.P.append(P.reshape(-1,3));s.C.append(C.reshape(-1,3));s.T.append(np.concatenate([np.stack([a,b,d],-1).reshape(-1,3),np.stack([a,d,c],-1).reshape(-1,3)]));s.n+=k*m
    # a blade: starts at p, goes along d, bends towards g, with a folded middle rib
    def blade(s,p,d,up,L,w,base,tip,rib,bend=(0,0,0),fold=.35,n=9,shape=lambda t:np.sin(np.pi*min(1,.12+.88*t))**.7*(1-t**6),dry=0,wave=0):
        p=np.array(p,float);d=np.array(d,float);d/=np.linalg.norm(d);up=np.array(up,float);rows=[];cols=[];ph=R.random()*6
        for i in range(n+1):
            t=i/n;side=np.cross(up,d);side/=max(1e-6,np.linalg.norm(side));nn=np.cross(d,side);h=w*max(.02,shape(t));c=base*(1-t)+tip*t
            if dry and t>1-dry: c=c*(1-(k:=min(1,(t-1+dry)/dry*1.6)))+hx('#8a6a35')*k
            wv=wave*math.sin(t*9+ph);rows.append([p-side*h+nn*(h*fold+wv),p-side*h*.5+nn*h*fold*.5,p-side*h*.10+nn*.001,p,p+side*h*.10+nn*.001,p+side*h*.5+nn*h*fold*.5,p+side*h+nn*(h*fold-wv)]);q=c*.82
            cols.append([q,c,rib*.8+c*.2,rib,rib*.8+c*.2,c*1.06,q]);p=p+d*L/n;d=d+np.array(bend)*(1/n)*(1+1.4*t);d/=np.linalg.norm(d)
        s.strip(rows,cols)
    def tube(s,pts,rad,col,m=8):
        pts=np.asarray(pts,float);d=np.gradient(pts,axis=0);rows=[];cols=[]
        for i,(p,t) in enumerate(zip(pts,d)):
            t=t/np.linalg.norm(t);a=np.cross(t,[0,0,1.]) if abs(t[2])<.9 else np.cross(t,[1.,0,0]);a/=np.linalg.norm(a);b=np.cross(t,a);r=rad(i/(len(pts)-1));rows.append([p+(a*math.cos(k)+b*math.sin(k))*r for k in np.linspace(0,2*math.pi,m+1)]);cols.append(col(i/(len(pts)-1)))
        s.strip(rows,cols)
    def make(s,name):
        P,T,C=np.concatenate(s.P),np.concatenate(s.T),np.concatenate(s.C);me=bpy.data.meshes.new(name);me.vertices.add(len(P));me.vertices.foreach_set('co',P.reshape(-1));me.loops.add(T.size);me.loops.foreach_set('vertex_index',T.reshape(-1));me.polygons.add(len(T));me.polygons.foreach_set('loop_start',np.arange(0,T.size,3))
        me.update(calc_edges=True);me.polygons.foreach_set('use_smooth',[True]*len(T));a=me.color_attributes.new('col','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.concatenate([C,np.ones((len(C),1))],1).reshape(-1));me.materials.append(MAT);o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
# picture plane: x across, y up the card, z towards the camera
def frond(old=False,seed=1):
    global R;R=np.random.default_rng(seed);m=Mesh();L=2.0;n=128;rib=hx('#b9b466') if not old else hx('#a08a50')
    green=[hx(c) for c in(('#4f8030','#5f8f35','#3f6f2a','#6c9a3b') if not old else('#5f7a33','#7f8438','#4d6a2c','#96883f'))]
    for i in range(n):
        for sd in(-1,1):
            t=(i+.5*(sd>0)+R.random()*.35)/n;f=.07+.925*t;ln=(.05+.345*np.sin(np.pi*min(1,.16+.84*t))**.62*(1-.34*t))*(.9+.18*R.random())*(.84 if old else 1);ang=math.radians((66-34*t)+R.normal()*5);tier=(i%3-1)
            d=np.array([sd*math.sin(ang),math.cos(ang),.34*tier+R.normal()*.08]);y=f*L*.985;w=.0098*(1.05-.35*t)*(.9+.25*R.random())
            c=green[R.integers(4)]*(.82+.36*R.random());dry=.10+.16*R.random() if R.random()<(.75 if old else .25) else 0
            if old and R.random()<.16: c=hx('#8b7038')*(.8+.4*R.random())
            if R.random()<(.10 if old else .025): ln*=.55
            m.blade([sd*.007,y,.004],d,[0,0,1],ln,w,c*.8,c*1.12,hx('#a9b560')*.9 if not old else hx('#a99a55'),bend=(sd*(-.10),-.52-.35*R.random()+.45*t,-.30-.3*R.random()),fold=.42,n=9,dry=dry,wave=.0012)
    ys=np.linspace(0,L*.985,40);m.tube([[.006*math.sin(y*2.3),y,.012*(1-y/L)] for y in ys],lambda t:.0215*(1-t)**.8+.003,lambda t:rib*(.72+.35*t))
    for i in range(22):   # spines on the bare stalk
        sd=1 if i%2 else -1;y=.02+.13*R.random();m.blade([sd*.016,y,0],[sd,.5,.2],[0,0,1],.03+.02*R.random(),.003,rib*.6,rib*.5,rib*.6,n=3)
    return m,((-.371,.371,0,2.0) if not old else (-.309,.309,0,2.0))
def tuft(kind,seed,n,W,H,cols,wd,spread,tipbend,heads=0):
    global R;R=np.random.default_rng(seed);m=Mesh();S=1.
    for i in range(n):
        x=np.clip(R.normal(),-1.8,1.8)*W*.09;lean=np.clip(R.normal(),-1.7,1.7)*spread;L=H*(.42+.50*R.random()**.6)*(1-.28*min(1,abs(lean)/max(.01,spread*1.7)));c=hx(cols[R.integers(len(cols))])*(.75+.5*R.random());z=R.normal()*W*.10
        m.blade([x,-.004,z],[lean,1,R.normal()*.25],[R.normal()*.7,0,1],L,wd*(.7+.6*R.random()),c*.55,c*1.15,c*1.3,bend=(np.sign(lean+R.normal()*.1)*tipbend*R.random()*1.2,-tipbend*.45*R.random(),0),fold=.4,n=12,shape=lambda t:(1-t**2.2)*(.75+.25*min(1,t*6)),dry=.25*R.random() if R.random()<.4 else 0)
    for i in range(heads):
        x=(i-(heads-1)/2)*W*.13+R.normal()*W*.02;L=H*(.60+.17*R.random());b=(i-(heads-1)/2)*.07+R.normal()*.03;pts=[[x+b*t*t*L,t*L,.05+.02*i] for t in np.linspace(0,1,14)];m.tube(pts,lambda t:.0065*W/.5,lambda t:hx('#6f8a3e'))
        q=np.array(pts[-1]);k=np.array([b*2,1,0]);k/=np.linalg.norm(k);h=.13*H
        if kind=='cat': m.tube([q+k*h*t for t in np.linspace(0,1,8)],lambda t:.021*W/.5*(1-(abs(t-.5)*2)**8*.75),lambda t:hx('#5d3820')*(.9+.2*math.sin(t*40)));m.tube([q+k*(h+.10*H*t) for t in np.linspace(0,1,5)],lambda t:.006*W/.5*(1-t*.8),lambda t:hx('#9b8350'))
        else:
            for j in range(34): u=j/34;m.blade(q+k*h*1.3*u,[R.normal()*.9,1,R.normal()*.5],[0,0,1],.055*H*(1.1-u),.004*W/.5,hx('#a58c5a'),hx('#c9b684'),hx('#a58c5a'),n=3)
    return m,(-W/2,W/2,0,H)
def fern(seed=3):
    global R;R=np.random.default_rng(seed);m=Mesh()
    for i in range(17):
        a=(i/16-.5)*2.5+R.normal()*.08;L=.44*(.75+.3*R.random())*(1.45-.55*abs(a))*(1-.18*abs(a));d=np.array([math.sin(a),math.cos(a),.2+R.random()*.3]);d/=np.linalg.norm(d);p=np.array([a*.012,.0,R.random()*.05]);c=hx(['#5b8c32','#74a23c','#47752b'][i%3])*(.8+.4*R.random());pts=[p.copy()]
        for k in range(30):
            t=k/30;s=np.cross([0,0,1.],d);s/=np.linalg.norm(s);w=.052*math.sin(math.pi*min(1,.12+.88*t))**.6*(1-.5*t)
            for sd in(-1,1): m.blade(p,s*sd+d*.25,[0,0,1],w,.0052,c*.8,c*1.12,c*1.2,bend=(0,-.3,-.2),n=4)
            p=p+d*L/30;d=d+np.array([math.sin(a)*.018,-.022*(1+t*1.7),-.012]);d/=np.linalg.norm(d);pts.append(p.copy())
        m.tube(pts,lambda t:.0024*(1.2-t),lambda t:hx('#7d8a44'),5)
    return m,(-.34,.34,-.01,.93)
def broad(seed=8,W=.6,H=.83):
    global R;R=np.random.default_rng(seed);m=Mesh()
    for i in range(15):
        a=(R.random()-.5)*1.5;hgt=H*(.35+.5*R.random());pts=[[math.sin(a)*hgt*t*.62,hgt*t,.03*i/15] for t in np.linspace(0,1,10)];m.tube(pts,lambda t:.0055*(1.2-t),lambda t:hx('#6b7a3a'),6)
        for k in range(8):
            t=.25+.75*k/7;q=np.array(pts[min(9,int(t*9))]);sd=1 if k%2 else -1;c=hx(['#4c7f35','#639341','#3c6a2b','#7ba247'][R.integers(4)])*(.8+.4*R.random());b=a+sd*(1.15-.55*t)+R.normal()*.2
            if k==7:b=a
            m.blade(q,[math.sin(b),math.cos(b),.35+R.random()*.3],[R.normal()*.3,0,1],.15*(1.25-.5*t)*(.8+.4*R.random()),.036*(1.2-.4*t),c*.85,c*1.1,hx('#a5bd6b'),bend=(0,-.6,-.4),fold=.22,n=10,shape=lambda t:math.sin(math.pi*min(1,.06+.94*t))**.75*(1-t**8),wave=.004)
    return m,(-W/2,W/2,0,H)
def shrub(seed=12,W=.6,H=.948):
    global R;R=np.random.default_rng(seed);m=Mesh()
    for i in range(46):
        a=(R.random()-.5)*2.1;r=R.random()**.6;b=np.array([math.sin(a)*W*.42*r,H*(.10+.80*r*math.cos(a*.7)),R.random()*.12]);s=[[0,0,0],[b[0]*.3,b[1]*.55,b[2]*.5],b];m.tube([np.array(s[0])*(1-t)**2+np.array(s[1])*2*t*(1-t)+b*t*t for t in np.linspace(0,1,8)],lambda t:.006*(1.3-t),lambda t:hx('#5b4a30'),5)
        for k in range(13):
            c=hx(['#3f6e2c','#55853a','#2f5a25','#6d9a45'][R.integers(4)])*(.75+.5*R.random());g=R.random()*6.28;m.blade(b+np.array([R.normal()*.028,R.normal()*.034,R.random()*.05]),[math.cos(g),math.sin(g)*.8+.25,.3+.3*R.random()],[R.normal()*.4,R.normal()*.4,1],.062*(.7+.6*R.random()),.0125,c*.85,c*1.15,c*1.45,bend=(0,-.5,-.2),fold=.25,n=6)
    return m,(-W/2,W/2,0,H)
CELLS=dict(fresh=(0,0,760,2048,lambda:frond(False,1)),old=(760,0,640,2048,lambda:frond(True,7)),grass=(1400,0,648,448,lambda:tuft('grass',11,150,.72,.498,['#5f8a35','#7aa343','#4b742c','#92a64f'],.0050,.27,.62)),
 reed=(1400,448,324,640,lambda:tuft('reed',13,46,.42,.83,['#5d8436','#73963f','#47702d'],.0062,.085,.22,4)),cat=(1724,448,324,640,lambda:tuft('cat',17,34,.42,.83,['#4f7a38','#688c44','#3c652c'],.0078,.075,.18,4)),
 fern=(1400,1088,324,448,fern),weed=(1724,1088,324,448,broad),shrub=(1724,1536,324,512,shrub))
def main():
    global MAT
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=bpy.context.preferences.addons['cycles'].preferences;c.compute_device_type='OPTIX';c.get_devices()
    for d in c.devices:d.use=d.type=='OPTIX'
    s.cycles.device='GPU';s.cycles.samples=64;s.cycles.use_denoising=False;s.render.film_transparent=True;s.view_settings.view_transform='Standard';s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.cycles.pixel_filter_type='GAUSSIAN';s.cycles.filter_width=1.2
    MAT=bpy.data.materials.new('leaf');MAT.use_nodes=True;t=MAT.node_tree;t.nodes.clear();n=t.nodes.new;l=t.links.new;a=n('ShaderNodeVertexColor');a.layer_name='col';ao=n('ShaderNodeAmbientOcclusion');ao.samples=8;ao.inputs['Distance'].default_value=.10;ge=n('ShaderNodeNewGeometry');dt=n('ShaderNodeVectorMath');dt.operation='DOT_PRODUCT';l(ge.outputs['Normal'],dt.inputs[0]);dt.inputs[1].default_value=(-.32,.42,.85)
    r=n('ShaderNodeMapRange');l(dt.outputs['Value'],r.inputs[0]);r.inputs[1].default_value=.15;r.inputs[2].default_value=1.;r.inputs[3].default_value=.58;r.inputs[4].default_value=1.12;q=n('ShaderNodeMapRange');l(ao.outputs['AO'],q.inputs[0]);q.inputs[1].default_value=.1;q.inputs[2].default_value=.95;q.inputs[3].default_value=.38;q.inputs[4].default_value=1.
    x=n('ShaderNodeMath');x.operation='MULTIPLY';l(r.outputs[0],x.inputs[0]);l(q.outputs[0],x.inputs[1]);e=n('ShaderNodeEmission');l(a.outputs['Color'],e.inputs[0]);l(x.outputs[0],e.inputs[1]);o=n('ShaderNodeOutputMaterial');l(e.outputs[0],o.inputs[0])
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));s.collection.objects.link(cam);s.camera=cam;cam.data.type='ORTHO';cam.data.clip_end=50;only=[a for a in sys.argv[sys.argv.index('--')+1:] if a in CELLS] or list(CELLS)
    for name in only:
        x0,y0,w,h,f=CELLS[name];m,(l0,l1,b0,b1)=f();ob=m.make(name);k=6;s.render.resolution_x,s.render.resolution_y=w-2*k,h-2*k;W=l1-l0;H=W*(h-2*k)/(w-2*k);cam.location=((l0+l1)/2,b0+H/2,10);cam.data.ortho_scale=max(W,H);s.render.filepath=os.path.join(HERE,'bake','leaf-'+name+'.png');bpy.ops.render.render(write_still=True);bpy.data.objects.remove(ob);print('OK',name,m.n,'verts',round(H,3),'high',round(time.time()-t0),'s',flush=True)
if __name__=='__main__': main()

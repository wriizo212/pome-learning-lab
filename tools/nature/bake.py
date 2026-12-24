# bake.py -- SET ATLAS [size]: colour, roughness+metal, slope and corner shading of one picture set
import time;t0=time.time()
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scene import *
args=sys.argv[sys.argv.index('--')+1:];SET,A=args[:2];Z=int(args[2]) if len(args)>2 else 2048;s=start();m_,k=load(SET);layout(k,[A],2048);M=m_.finishes();s.render.bake.margin=max(3,Z//256);s.render.bake.use_clear=False;s.cycles.use_denoising=False
w=bpy.data.worlds.new('w');s.world=w;w.light_settings.distance=getattr(m_,'AO',.5);show=getattr(m_,'SHOW',None);states=getattr(m_,'STATES',{'':None})
own=[p for p in k.p if p['atlas']==A];rest=[dict(p,copies=p['copies'][1:]) for p in own if len(p['copies'])>1]+[p for p in k.p if p['atlas'] not in(A,'-')]
o=objects(own,M,True,show,'bake');others=objects(rest,M,False,show,'rest') if rest else None
for y in getattr(m_,'GROUND',[0]): bpy.ops.mesh.primitive_plane_add(size=300,location=(0,0,y-.002))
imgs={}
def image(n,srgb):
    i=bpy.data.images.new(n,Z,Z,alpha=False,float_buffer=False);i.colorspace_settings.name='sRGB' if srgb else 'Non-Color';i.generated_color=(.5,.5,1,1) if n=='nor' else getattr(m_,'FILL',(.2,.2,.15,1)) if srgb else(1,.8,0,1);imgs[n]=i;return i
for m in M.values():
    c=m.n.new('ShaderNodeCombineColor');m.put(c.inputs[1],m.rough);m.put(c.inputs[2],m.metal);m.rm=c.outputs[0];m.im=m.n.new('ShaderNodeTexImage');m.n.active=m.im
bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
for n,how,srgb,smp in(('col','EMIT',True,14),('rm','EMIT',False,8),('nor','NORMAL',False,4),('ao','AO',False,64)):
    i=image(n,srgb);s.cycles.samples=smp
    for m in M.values(): m.im.image=i;m.show(n if how=='EMIT' else 'shade')
    bpy.ops.object.bake(type=how);print('OK',A,n,round(time.time()-t0),'s',flush=True)
def px(n): a=np.empty(Z*Z*4,np.float32);imgs[n].pixels.foreach_get(a);return a.reshape(Z,Z,4)
rm=px('rm');rm[:,:,0]=np.clip(px('ao')[:,:,0],0,1);rm[:,:,3]=1;imgs['rm'].pixels.foreach_set(rm.reshape(-1))
for n in('col','rm','nor'): i=imgs[n];i.filepath_raw=os.path.join(HERE,'bake',f'{A}-{n}.png');i.file_format='PNG';i.save()
if SET=='nature':   # the trunk unrolled to a strip, for palms further away
    H=2.75;W,Hh=312,500;ob=objects([p for p in k.p if p['copies'][0][0]=='trunk']+[dict(p,copies=[('trunk',place((math.sin(a)*.215,2.52,math.cos(a)*.215),(0,1,0)))]) for a,n in((.4,'ripe'),(2.5,'unripe'),(4.6,'ripe')) for p in k.p if p['copies'][0][0]==n],M,name='high')
    q=np.linspace(0,2*PI,25);ys=np.linspace(0,H,2);P=np.array([[[math.sin(a)*.37,y,math.cos(a)*.37] for a in q] for y in ys]).reshape(-1,3);U=np.array([[a/(2*PI),y/H] for y in ys for a in q]);i=np.arange(50).reshape(2,25);a_,b_,c_,d_=i[:-1,:-1],i[:-1,1:],i[1:,:-1],i[1:,1:];T=np.concatenate([np.stack([a_,b_,d_],-1).reshape(-1,3),np.stack([a_,d_,c_],-1).reshape(-1,3)]);Nn=P*[1,0,1]/.37
    low=mesh('low',P,Nn,U,T,[0]*len(T),M,['bark']);im=bpy.data.images.new('strip',W,Hh,alpha=False);tm=bpy.data.materials.new('t');tm.use_nodes=True;x=tm.node_tree.nodes.new('ShaderNodeTexImage');x.image=im;tm.node_tree.nodes.active=x;low.data.materials.clear();low.data.materials.append(tm)
    for z in bpy.data.objects:
        if z.name not in('high','low'): z.hide_render=True
    for m in M.values():   # colour with its corner shade
        a=m.n.new('ShaderNodeAmbientOcclusion');a.samples=8;a.inputs['Distance'].default_value=.12;v=m.op('POWER',a.outputs['AO'],1.3);m.lit=m.mix(v,(0,0,0),m.col);m.show('lit')
    bpy.ops.object.select_all(action='DESELECT');ob.select_set(True);low.select_set(True);bpy.context.view_layer.objects.active=low;s.render.bake.use_selected_to_active=True;s.render.bake.max_ray_distance=.36;s.render.bake.cage_extrusion=.0;s.cycles.samples=32;bpy.ops.object.bake(type='EMIT');im.filepath_raw=os.path.join(HERE,'bake','strip.png');im.file_format='PNG';im.save()
print('DONE',A,round(time.time()-t0),'s')

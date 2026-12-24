# bake.py -- C|D [size]: colour, roughness+metal, normal and corner shading for one atlas
import time;t0=time.time()
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scene import *
args=sys.argv[sys.argv.index('--')+1:];A=args[0];S=int(args[1]) if len(args)>1 else 2048
s=start();k=build();layout(k);M=mats.make();s.render.bake.margin=max(3,S//256);s.render.bake.use_clear=False;s.cycles.use_denoising=False
w=bpy.data.worlds.new('w');s.world=w;w.light_settings.distance=.7
def obj(name,ps,first=False):
    if not ps: return None
    P,N,U,T,m=gather(ps,first);used=sorted(set(m));ix={v:i for i,v in enumerate(used)};return mesh(name,P,N,U,T,[ix[v] for v in m],M,used)
def rest(ps): return [dict(p,copies=p['copies'][1:]) for p in ps if len(p['copies'])>1]
# three states: open section with the recovery units, closed fronts, and the plain route
ps=[p for p in k.p if p['atlas']!='-'];kind=lambda p:'front' if isfront(p) else 'plain' if p['node']=='mode1' else 'integ' if p['node']=='integ' else 'cut' if p['node']=='cut' else 'base'
sets={n:[p for p in ps if kind(p)==n] for n in('base','integ','cut','front','plain')}
ob={n:(obj(n,[p for p in q if p['atlas']==A],True),obj(n+'2',[p for p in q if p['atlas']!=A]+rest([p for p in q if p['atlas']==A]))) for n,q in sets.items()}
show={'base':('base','cut'),'integ':('base','cut','integ'),'cut':('base','cut'),'front':('base','front'),'plain':('base','plain')}
for g in grounds(): pass
imgs={}
def image(n,srgb):
    i=bpy.data.images.new(n,S,S,alpha=False,float_buffer=False);i.colorspace_settings.name='sRGB' if srgb else 'Non-Color'
    i.generated_color=(.5,.5,1,1) if n=='nor' else(.25,.33,.31,1) if srgb else(1,.6,0,1);imgs[n]=i;return i
for m in M.values():
    c=m.n.new('ShaderNodeCombineColor');m.put(c.inputs[1],m.rough);m.put(c.inputs[2],m.metal);m.rm=c.outputs[0];m.im=m.n.new('ShaderNodeTexImage');m.n.active=m.im
for n,how,srgb,smp in(('col','EMIT',True,12),('rm','EMIT',False,8),('nor','NORMAL',False,4),('ao','AO',False,48)):
    i=image(n,srgb);s.cycles.samples=smp
    for m in M.values(): m.im.image=i;m.show(n if how=='EMIT' else 'shade')
    for name,(o,_) in ob.items():
        if not o: continue
        for q,pair in ob.items():
            for x in pair:
                if x: x.hide_render=q not in show[name]
        bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
        bpy.ops.object.bake(type=how);print('OK',A,n,name,round(time.time()-t0),'s',flush=True)
def px(n):
    a=np.empty(S*S*4,np.float32);imgs[n].pixels.foreach_get(a);return a.reshape(S,S,4)
rm=px('rm');rm[:,:,0]=np.clip(px('ao')[:,:,0],0,1);rm[:,:,3]=1;imgs['rm'].pixels.foreach_set(rm.reshape(-1))
s.view_settings.view_transform='Standard'
for n in('col','rm','nor'):
    i=imgs[n];i.filepath_raw=os.path.join(HERE,'bake',f'{A}-{n}.png');i.file_format='PNG';i.save()
print('DONE',A,round(time.time()-t0),'s')

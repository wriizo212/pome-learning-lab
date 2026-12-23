# bake.py -- A|B [size]: colour, roughness+metal, normal and corner shading for one atlas
import time;t0=time.time()
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scene import *
args=sys.argv[sys.argv.index('--')+1:];A=args[0];S=int(args[1]) if len(args)>1 else 2048
s=start();k=build();layout(k);M=mats.make();s.render.bake.margin=max(3,S//256);s.render.bake.use_clear=False;s.cycles.use_denoising=False
w=bpy.data.worlds.new('w');s.world=w;w.light_settings.distance=.7
def obj(name,ps,first=False):
    P,N,U,T,m=gather(ps,first);used=sorted(set(m));ix={v:i for i,v in enumerate(used)};return mesh(name,P,N,U,T,[ix[v] for v in m],M,used),used
def rest(ps): return [dict(p,copies=p['copies'][1:]) for p in ps if len(p['copies'])>1]
back=[p for p in k.p if p['node'] not in('front','glass','glassrail')];front=[p for p in k.p if p['node']=='front'];rails=[p for p in k.p if p['node']=='glassrail']
mine=lambda ps:[p for p in ps if p['atlas']==A];others=lambda ps:[p for p in ps if p['atlas'] not in(A,'-')]
b,ub=obj('back',mine(back),True);f,uf=obj('front',mine(front),True)
around=obj('around',others(back)+rest(mine(back)))[0];of=others(front)+rest(mine(front));around2=obj('around2',of)[0] if of else None
rail=obj('rail',mine(rails),True)[0] if mine(rails) else None
imgs={}
def image(n,srgb):
    i=bpy.data.images.new(n,S,S,alpha=False,float_buffer=False);i.colorspace_settings.name='sRGB' if srgb else 'Non-Color'
    i.generated_color=(.5,.5,1,1) if n=='nor' else(.25,.33,.31,1) if srgb else(1,.6,0,1);imgs[n]=i;return i
for m in M.values():
    c=m.n.new('ShaderNodeCombineColor');m.put(c.inputs[1],m.rough);m.put(c.inputs[2],m.metal);m.rm=c.outputs[0];m.im=m.n.new('ShaderNodeTexImage');m.n.active=m.im
for n,kind,srgb,smp in(('col','EMIT',True,12),('rm','EMIT',False,8),('nor','NORMAL',False,4),('ao','AO',False,48)):
    i=image(n,srgb);s.cycles.samples=smp
    for m in M.values(): m.im.image=i;m.show(n if kind=='EMIT' else 'shade')
    for o,hide in((b,True),(f,False),(rail,True)):
        if not o: continue
        if rail: rail.hide_render=o is not rail
        for q in(f,around2):
            if q: q.hide_render=hide
        bpy.ops.object.select_all(action='DESELECT');o.hide_render=False;o.select_set(True);bpy.context.view_layer.objects.active=o
        bpy.ops.object.bake(type=kind);print('OK',A,n,o.name,round(time.time()-t0),'s',flush=True)
px=lambda n:np.array(imgs[n].pixels[:],np.float32).reshape(S,S,4)
rm=px('rm');rm[:,:,0]=np.clip(px('ao')[:,:,0],0,1);rm[:,:,3]=1;imgs['rm'].pixels[:]=rm.reshape(-1).tolist()
s.view_settings.view_transform='Standard'
for n in('col','rm','nor'):
    i=imgs[n];i.filepath_raw=os.path.join(HERE,'bake',f'{A}-{n}.png');i.file_format='PNG';i.save()
print('DONE',A,round(time.time()-t0),'s')

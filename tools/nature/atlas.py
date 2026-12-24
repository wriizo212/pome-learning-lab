# Puts the plants into one picture. Colour is spread under the see-through parts, so that small copies of the picture keep green edges.
import bpy,sys,os,numpy as np
H=os.path.dirname(os.path.abspath(__file__));B=os.path.join(H,'bake','')
CELL=dict(fresh=(0,0,760,2048),old=(760,0,640,2048),grass=(1400,0,648,448),reed=(1400,448,324,640),cat=(1724,448,324,640),fern=(1400,1088,324,448),weed=(1724,1088,324,448),shrub=(1724,1536,324,512))
def read(p):
    i=bpy.data.images.load(p);w,h=i.size;a=np.empty(w*h*4,np.float32);i.colorspace_settings.name='Non-Color';i.pixels.foreach_get(a);return a.reshape(h,w,4)[::-1].copy()
def half(a): return (a[0::2,0::2]+a[1::2,0::2]+a[0::2,1::2]+a[1::2,1::2])/4
def bleed(c,a):   # pull colour up a pyramid, push it back into the holes
    if min(a.shape[:2])<=2: return c/np.maximum(a,1e-5)[...,None]
    low=bleed(half(c*1.),half(a));up=low.repeat(2,0).repeat(2,1);own=c/np.maximum(a,1e-5)[...,None];k=np.clip(a*3,0,1)[...,None];return own*k+up*(1-k)
out=np.zeros((2048,2048,4),np.float32)
for n,(x,y,w,h) in CELL.items():
    p=B+'leaf-'+n+'.png'
    if not os.path.exists(p): print('MISSING',n);continue
    a=read(p);P=6;h0,w0=a.shape[:2];W,Hh=w-2*P,h-P if n not in('fresh','old') else h-2*P
    if (w0,h0)!=(W,Hh): print('size',n,(w0,h0),(W,Hh))
    W,Hh=min(W,w0),min(Hh,h0);out[y+h-(P if n in('fresh','old') else 0)-Hh:y+h-(P if n in('fresh','old') else 0),x+P:x+P+W]=a[h0-Hh:,:W]
al=out[...,3];rgb=bleed(out[...,:3]*al[...,None],al)
s=read(B+'strip.png');sh,sw=s.shape[:2];X,Y=1400,1536;ys=np.arange(512)*sh//512;xs=np.clip((np.arange(324)-6)*sw//312,-sw,2*sw)%sw;rgb[Y:Y+512,X:X+324]=s[ys][:,xs,:3];al[Y:Y+512,X:X+324]=1
o=np.concatenate([np.clip(rgb,0,1),al[...,None]],-1);i=bpy.data.images.new('a',2048,2048,alpha=True);i.colorspace_settings.name='Non-Color';i.alpha_mode='CHANNEL_PACKED';i.pixels.foreach_set(o[::-1].reshape(-1));i.filepath_raw=B+'leaf.png';i.file_format='PNG';i.save()
j=bpy.data.images.new('b',2048,2048,alpha=False);j.colorspace_settings.name='Non-Color';o[...,3]=1;j.pixels.foreach_set(o[::-1].reshape(-1));j.filepath_raw=B+'leafrgb.png';j.file_format='PNG';j.save();print('OK atlas')

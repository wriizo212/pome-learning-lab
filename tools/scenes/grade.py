# grade.py -- [--sat 1.2] in.png out.png [in out ...]: glow round bright spots, a little more colour, darker corners, warm light and cool shade
import bpy,sys,numpy as np
A=sys.argv[sys.argv.index('--')+1:];sat=1.2
if '--sat' in A: i=A.index('--sat');sat=float(A[i+1]);del A[i:i+2]
def box(a,r):
    for ax in(0,1):
        p=np.pad(a,[(r+1,r) if k==ax else (0,0) for k in range(3)],'edge');c=np.cumsum(p,ax,dtype=np.float64);n=a.shape[ax];a=((np.take(c,range(2*r+1,2*r+1+n),ax)-np.take(c,range(0,n),ax))/(2*r+1)).astype(np.float32)
    return a
import os
for src,dst in zip(map(os.path.abspath,A[::2]),map(os.path.abspath,A[1::2])):
    im=bpy.data.images.load(src);im.colorspace_settings.name='Non-Color';w,h=im.size;a=np.empty(w*h*4,np.float32);im.pixels.foreach_get(a);a=a.reshape(h,w,4)[:,:,:3]
    k=max(1,w//480);hh,ww=h//k,w//k;s=a[:hh*k,:ww*k].reshape(hh,k,ww,k,3).mean((1,3));lum=s@np.array([.3,.6,.1],np.float32);g=s*np.clip((lum-.72)/.28,0,1)[:,:,None]
    g=sum(box(box(box(g,r),r),r)*q for r,q in((3,.5),(9,.3),(24,.2)))
    y=np.clip((np.arange(h)+.5)/k-.5,0,hh-1);x=np.clip((np.arange(w)+.5)/k-.5,0,ww-1);y0=y.astype(int);x0=x.astype(int);y1=np.minimum(y0+1,hh-1);x1=np.minimum(x0+1,ww-1);fy=(y-y0)[:,None,None].astype(np.float32);fx=(x-x0)[None,:,None].astype(np.float32)
    G=(g[y0][:,x0]*(1-fx)+g[y0][:,x1]*fx)*(1-fy)+(g[y1][:,x0]*(1-fx)+g[y1][:,x1]*fx)*fy;a=1-(1-a)*(1-.30*np.clip(G,0,1))
    l=(a@np.array([.2126,.7152,.0722],np.float32))[:,:,None];a=l+(a-l)*sat;t=np.clip(l,0,1);a=a+(t-.5)*np.array([.035,.008,-.035],np.float32)
    c=np.clip(a,0,1);a=c*.72+(c*c*(3-2*c))*.28
    yy=(np.arange(h)/h-.5)[:,None];xx=(np.arange(w)/w-.5)[None,:];v=1-.42*np.clip(xx*xx+yy*yy-.12,0,1);a=np.clip(a*v[:,:,None],0,1)
    o=bpy.data.images.new('o',w,h,float_buffer=True);o.colorspace_settings.name='Non-Color';o.pixels.foreach_set(np.concatenate([a,np.ones((h,w,1),np.float32)],2).astype(np.float32).reshape(-1));o.filepath_raw=dst;o.file_format='PNG';o.save();print('OK',dst,flush=True)

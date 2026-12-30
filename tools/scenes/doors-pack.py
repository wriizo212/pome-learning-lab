# out/g-*.png -> tree/process/doors/*.webp : tall 1360 and 760, wide 2000 and 960
from PIL import Image
import os
O='../../process/doors/';os.makedirs(O,exist_ok=True)
for n in('murid','guru','teroka'):
    for src,sizes in((n,(('',1360),('-s',760))),(n+'L',(('-w',2000),('-ws',960)))):
        im=Image.open('out/g-%s-hd.png'%src).convert('RGB')
        for k,w in sizes: f=O+n+k+'.webp';im.resize((w,round(im.height*w/im.width)),Image.LANCZOS).save(f,quality=84 if w>1000 else 80,method=6);print(f,os.path.getsize(f)//1024,'KB')

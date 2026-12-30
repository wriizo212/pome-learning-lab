from PIL import Image
import os,sys
out='../tree/process/class';os.makedirs(out,exist_ok=True)
for n in 'fish frog turtle bird crab snail otter dragonfly'.split():
    im=Image.open(n+'.png').convert('RGBA');b=im.getchannel('A').point(lambda a:255 if a>12 else 0).getbbox();c=im.crop(b);s=int(max(c.size)*1.06);q=Image.new('RGBA',(s,s),(0,0,0,0));q.paste(c,((s-c.width)//2,(s-c.height)//2));q=q.resize((320,320),Image.LANCZOS);q.save(f'{out}/{n}.webp',quality=88,method=6);bg=Image.new('RGBA',(320,320),(30,74,62,255));bg.alpha_composite(q);bg.convert('RGB').save('c-'+n+'.jpg',quality=92);print(n,os.path.getsize(f'{out}/{n}.webp'))

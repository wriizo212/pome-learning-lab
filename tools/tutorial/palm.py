import sys;src=open('pics.py',encoding='utf8').read();src=src[:src.index("D=A[1].split(',')")];exec(src)
md.hide_render=True
for o in s.objects:
    if o.name.startswith('set_') and o.data and o.parent and any(o.name.startswith('set_'+k) for k in kinds): o.hide_render=True
c=(-12.6,1.35,19.5);shoot('grow-d',c,(-14.35,1.5,5.2),70,1120,840,8)

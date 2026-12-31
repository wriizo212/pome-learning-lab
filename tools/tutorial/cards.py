# the eight title cards on the screens in the river: a number, a title, and the river line of the lab
from PIL import Image,ImageDraw,ImageFont
import math
N=['Open the link','Choose your door','Make your class card','Six tasks before','Missions in 3D','Six new tasks','Look back','Your result']
F=lambda s,b=1:ImageFont.truetype('C:/Windows/Fonts/'+('segoeuib.ttf' if b else 'segoeui.ttf'),s)
W,H=1600,900
for i,n in enumerate(N):
    im=Image.new('RGB',(W,H),(9,42,36));d=ImageDraw.Draw(im)
    for y in range(H):d.line((0,y,W,y),fill=tuple(round(a+(b-a)*y/H) for a,b in zip((16,66,54),(6,28,26))))
    for k in range(5):
        pts=[(x,690+k*34+26*math.sin(x/170+k*.9+i)) for x in range(-10,W+20,10)];d.line(pts,fill=tuple(round(c*(.9-.14*k)) for c in (70,176,166)),width=5)
    d.text((96,40),str(i+1),font=F(430),fill=(217,245,138))
    d.text((100,540),n,font=F(118),fill=(246,248,241),anchor='ls') if False else d.text((470,340),n,font=F(116 if len(n)<17 else 98),fill=(246,248,241),anchor='lm')
    im.save('out/card%d.png'%i)

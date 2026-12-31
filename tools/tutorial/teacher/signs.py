from PIL import Image,ImageDraw,ImageFont
import math
F=lambda s:ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',s)
for i,n in enumerate(['Before','Missions','After','Look back','Result']):
    im=Image.new('RGB',(940,240),(244,240,222));d=ImageDraw.Draw(im);d.rectangle((0,206,940,240),fill=(70,176,166));d.ellipse((26,26,190,190),fill=(20,58,48));d.text((108,106),str(i+1),font=F(118),fill=(217,245,138),anchor='mm');d.text((224,106),n,font=F(136 if len(n)<9 else 128),fill=(20,52,43),anchor='lm');im.save('out/sign%d.png'%i)
W,H=1600,900;im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
for y in range(H):d.line((0,y,W,y),fill=tuple(round(a+(b-a)*y/H) for a,b in zip((16,66,54),(6,28,26))))
for k in range(5):d.line([(x,640+k*42+30*math.sin(x/170+k*.9)) for x in range(-10,W+20,10)],fill=tuple(round(c*(.9-.14*k)) for c in (70,176,166)),width=6)
d.text((110,300),'Teacher’s page',font=F(150),fill=(246,248,241),anchor='lm');d.text((114,440),'POME Lab',font=F(74),fill=(217,245,138),anchor='lm');im.save('out/cardt.png')

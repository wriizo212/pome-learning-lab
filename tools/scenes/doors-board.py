# python doors-board.py, from this folder: the picture on the teacher's board: the class river, bars before and after, animal cards. No words, so it works in both languages.
from PIL import Image,ImageDraw
import math
W,H=1600,1000;im=Image.new('RGB',(W,H),(246,247,240));d=ImageDraw.Draw(im);P='../../process/class/'
G=(31,122,84);L=(120,205,110);S=(196,206,200);A=(44,140,190)
for k,(a,b) in enumerate([(.28,.72),(.4,.86),(.22,.6),(.5,.92),(.34,.78),(.18,.66)]):
    x=110+k*150;y=560
    for v,c,o in((a,S,0),(b,G if k%2 else L,56)): d.rounded_rectangle((x+o,y-430*v,x+o+48,y),10,fill=c)
d.line((90,562,1010,562),fill=(60,80,72),width=6)
cx,cy,r=1290,330,190
d.ellipse((cx-r,cy-r,cx+r,cy+r),fill=S);d.pieslice((cx-r,cy-r,cx+r,cy+r),-90,-90+.76*360,fill=A);d.ellipse((cx-100,cy-100,cx+100,cy+100),fill=(246,247,240));d.line((cx-46,cy+4,cx-10,cy+42,cx+54,cy-40),fill=G,width=22,joint='curve')
pts=[(x,740+22*math.sin(x/130)) for x in range(0,W+1,20)]
for i in range(len(pts)-1):
    t=i/len(pts);c=tuple(round(a+(b-a)*t) for a,b in zip((132,84,40),(70,176,206)));d.polygon([pts[i],pts[i+1],(pts[i+1][0],H),(pts[i][0],H)],fill=c)
for k,n in enumerate(['crab','snail','turtle','bird','frog','otter','dragonfly','fish']):
    try:a=Image.open(P+n+'.webp').convert('RGBA').resize((170,170),Image.LANCZOS)
    except Exception as e:print(e);continue
    im.paste(a,(60+k*188,680+round(16*math.sin(k*1.4))),a)
im.save('out/board.png')

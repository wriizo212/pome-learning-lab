"""Blender -b --factory-startup -P tools/crew-kit.py. Dimensions in mm.
Bake an editable shell, vent inserts, face and brow rail for the POME crew.
Export compact indexed parts for the same skin palette as the clothing.
"""
import bpy, math, json, struct, base64
from pathlib import Path
from math import cos, sin, tau
root=Path(__file__).resolve().parent.parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.scene.unit_settings.scale_length=.001
mats={}
for name,c in dict(shell=(1,.59,.04),trim=(.75,.87,.81),seal=(.023,.041,.043),skin=(.56,.29,.18),badge=(.08,.53,.39)).items():
    m=bpy.data.materials.new(name)
    m.diffuse_color=(*c,1)
    mats[name]=m
def profile(name,key,rows,n=24,detail=None):
    verts=[]; faces=[]
    for j,(h,rx,rz,z0) in enumerate(rows):
        for i in range(n):
            a=tau*i/n
            p=[rx*sin(a),h,z0-rz*cos(a)]
            if detail: detail(p,j,a)
            verts.append((p[0],-p[2],p[1]))
            if j:
                q=(j-1)*n+i;r=(j-1)*n+(i+1)%n
                faces.append((q,q+n,r+n,r))
    faces.extend([tuple(range(n)),tuple(reversed(range(len(verts)-n,len(verts))))])
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces);mesh.update()
    for f in mesh.polygons:f.use_smooth=True
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mats[key])
def insert(name,key,x,y,z,sx,sy,sz,angle=0,tilt=0,radius=1.8):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,-z,y))
    o=bpy.context.object;o.name=name;o.dimensions=(sx,sz,sy)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.rotation_euler=(tilt,0,angle)
    o.data.materials.append(mats[key])
    m=o.modifiers.new("Rolled edge",'BEVEL');m.width=radius;m.segments=2
    bpy.ops.object.modifier_apply(modifier=m.name)
    for f in o.data.polygons:f.use_smooth=True
# Sculpt the planes of the face about the rig's blink line (100 mm).
# The nose has a narrow bridge, a broader tip and two alar wings.
def face(p,j,a):
    x,y,z=p
    if cos(a)<.14:return
    def bump(cx,cy,rx,ry):
        return math.exp(-((abs(x)-cx)/rx)**2-((y-cy)/ry)**2)
    p[2]+=5.7*bump(34,101,21,13)-4*bump(34,120,31,9)
    p[2]-=7*bump(48,77,23,14)+3*bump(21,43,25,12)
    p[2]-=10*bump(0,94,10,25)+15*bump(0,68,12,11)+6*bump(12,64,7,6)
    p[2]-=3*bump(0,14,22,11)+2*bump(7,51,4,9)
    p[2]+=2*bump(23,41,5,7)
profile("Mandible, cheeks, orbits and nasal bridge","skin",[
 (-10,27,34,-29),(-4,43,51,-27),(3,51,62,-21),(12,58,67,-18),
 (23,67,72,-15),(32,72,75,-14),(39,74,77,-12),(46,76,79,-11),
 (54,79,81,-10),(60,81,82,-9),(64,82,84,-8),(69,83,85,-7),
 (74,84,86,-6),(82,85,87,-5),(91,86,89,-3),(100,86,89,-2),
 (109,86,89,-1),(119,87,91,0),(128,87,92,0),(143,85,91,1),
 (162,78,82,3),(185,42,48,0)],48,face)
# Tapered outer helix and inner fold, separate from the jaw contour.
def fold(side,name,cx,cy,cz,w,h,tube,arc=1.0,offset=0):
    verts=[];faces=[];n=26
    for i in range(n+1):
        a=tau*(offset+arc*i/n)
        r=tube*(.78+.22*cos(a))
        for k in range(6):
            b=tau*k/6
            x=side*(cx+sin(b)*r+2*cos(a))
            y=cy+(h+cos(b)*r)*cos(a)
            z=cz+(w+cos(b)*r)*sin(a)+.18*(y-cy)
            verts.append((x,-z,y))
            if i:
                q=(i-1)*6+k;v=(i-1)*6+(k+1)%6
                face=(q,v,v+6,q+6)
                faces.append(face if side<0 else face[::-1])
    m=bpy.data.meshes.new(name);m.from_pydata(verts,[],faces);m.update()
    for f in m.polygons:f.use_smooth=True
    obj=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mats["skin"])
for side in [-1,1]:
    fold(side,"Helix",96,85,1,13,25,4)
    fold(side,"Antihelix",97,86,2,6,13,2.9,.68,-.17)
    insert("Ratchet anchor","seal",side*96,136,40,9,12,21,0,.22,2)
    insert("Temple reflector","trim",side*98,169,16,4,9,32,0,.09,1)
    for j in range(3):
        insert("Vent lip","trim",side*(94-j*.9),187,11*j-13,3,2,7,0,0,.75)
def rim(p,j,a):
    v=max(0,cos(a))
    p[2]-=36*v*v
    p[1]-=11*v**3
profile("Overhanging rain peak","shell",[(139,100,106,1),(140,109,112,1),(143,111,113,1),(146,109,111,1),(148,99,103,1)],36,rim)
profile("Impact liner","seal",[(130,90,96,0),(132,99,101,0),(142,100,101,0)],24)
profile("HDPE crown","shell",[(140,100,103,0),(149,102,106,1),(154,101,105,2),(157,98,103,2),(173,96,101,2),(195,90,96,2),(212,81,87,2),(226,66,71,2),(235,44,49,2),(239,24,24,2),(240,5,5,2)],32)
profile("Reflective tape","trim",[(159,98.7,103.7,2),(166,97.9,102.9,2)],32)
for side in [-1,1]:
    insert("Lamp socket","seal",side*97,156,-7,10,17,36,0,0,3)
    insert("Clip","shell",side*102,156,-8,4,9,25)
    for i in range(4):
        insert("Louver","seal",side*(92-i*i*.6),192,side*0+11*i-14,4,6,7)
    insert("Badge chevron","badge",side*57,177,-81,23,7,4,-side*.62)
    insert("Side rib","shell",side*40,231,1,10,11,88,0,0,4)
insert("Crown ridge","shell",0,239,2,24,13,93,0,0,5)
insert("Brow lamp mount","seal",0,178,-100,40,26,10,0,-.17,4)
insert("Brow lamp","trim",0,178,-105,31,16,4,0,-.17,2)
insert("LED","badge",0,178,-107,17,11,3)
bpy.context.scene.render.engine='CYCLES'
bpy.ops.wm.save_as_mainfile(filepath=str(root.parent/'POME-Crew-46.blend'),compress=True)
data={}
for obj in bpy.context.scene.objects:
    key=obj.data.materials[0].name
    pos,indices=data.setdefault(key,([],[]))
    mesh=obj.data;mesh.calc_loop_triangles()
    offset=len(pos)//3
    for v in mesh.vertices:
        x,y,z=obj.matrix_world@v.co
        pos.extend(round(a*100) for a in (x,z,-y))
    for tri in mesh.loop_triangles:
        indices.extend(offset+i for i in tri.vertices)
def encode(values):
    return base64.b64encode(struct.pack('<'+'h'*len(values),*values)).decode()
baked={k:[encode(p),encode(f)] for k,(p,f) in data.items()}
(root/'process'/'helmet-mesh.mjs').write_text('// Generated by tools/crew-kit.py with Blender. 0.01 mm, little endian.\nexport default '+json.dumps(baked)+';\n')
print([(k,len(v[0])//3,len(v[1])//3) for k,v in data.items()])

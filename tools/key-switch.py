import bpy as b, math, sys, os
from mathutils import Vector
from math import pi, sin,cos, radians
argv=sys.argv[sys.argv.index('--')+1:]
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine="CYCLES"
s.render.film_transparent=True
s.cycles.samples=int(argv[1])
s.cycles.filter_width=1.1
s.cycles.use_denoising=True
s.cycles.max_bounces=6
s.cycles.transmission_bounces=4
s.cycles.diffuse_bounces=2
s.cycles.transparent_max_bounces=6
s.render.resolution_x=s.render.resolution_y=int(argv[0])
s.render.resolution_percentage=100
s.render.image_settings.file_format="PNG"
s.render.image_settings.color_mode='RGBA'
s.render.image_settings.color_depth='8'
s.render.use_persistent_data=True
s.view_settings.view_transform='Khronos PBR Neutral'
s.world=b.data.worlds.new('Studio')
s.world.color=(.28,.27,.255)
def mat(name,color,rough,metal=0,trans=0,coat=0,grain=0):
 m=b.data.materials.new(name); m.use_nodes=True
 nodes=m.node_tree.nodes
 bs=nodes.get("Principled BSDF")
 for k,v in [('Base Color',(*color,1)),('Roughness',rough),('Metallic',metal),('Transmission Weight',trans),('Coat Weight',coat),('Coat Roughness',.19),('IOR',1.52)]:
  bs.inputs[k].default_value=v
 if grain:
  p=nodes.new('ShaderNodeTexCoord')
  n=nodes.new('ShaderNodeTexNoise')
  n.inputs['Scale'].default_value=grain
  n.inputs['Detail'].default_value=2
  m.node_tree.links.new(p.outputs['Object'],n.inputs['Vector'])
  bump=nodes.new('ShaderNodeBump')
  bump.inputs['Strength'].default_value=.47
  bump.inputs['Distance'].default_value=.062
  m.node_tree.links.new(n.outputs['Fac'],bump.inputs['Height'])
  m.node_tree.links.new(bump.outputs[0],bs.inputs['Normal'])
 return m
graph=mat('Graphite',(.016,.016,.0168),.398,grain=16)
gold=mat('Gold plated',(1,.48,.046),.20,.94)
chrome=mat('Chrome',(.68,.686,.698),.19,.995)
sun=mat('Sun',(1,.53,.0001),.29,coat=.085,grain=14)
mark=mat('Mark',(1,.53,.00002),.60,grain=18)
mark.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.028
smoke=mat('Polycarbonate',(.29,.30,.32),.14,.08,.72,.25)
smoke2=mat('Injection',(.024,.025,.027),.22,.09,.2,.15)
onyx=mat('Onyx',(.009,.010,.011),.32,.15,.08,.06)
silver=mat('Aluminum',(.55,.56,.57),.28,.97)
groups={'cap':[],'switch':[],'coil':[],'socket':[]}
def add(o,m,bevel=0,smooth=False):
 groups[g].append(o)
 o.data.materials.append(m)
 if bevel:
  mod=o.modifiers.new('edge','BEVEL');mod.width=bevel;mod.segments=4;mod.harden_normals=True
  mod=o.modifiers.new('normal','WEIGHTED_NORMAL');mod.keep_sharp=True
 if smooth:
  for p in o.data.polygons:p.use_smooth=True
 return o
def geo(pts,faces,m,bevel=0,smooth=False):
 me=b.data.meshes.new('Surface');me.from_pydata(pts,[],faces);me.update()
 o=b.data.objects.new('Shell',me);s.collection.objects.link(o)
 if m==mark:
  o.visible_shadow=False
  sw=o.modifiers.new('Print','SHRINKWRAP'); sw.target=cap; sw.wrap_method='NEAREST_SURFACEPOINT';sw.offset=.007
 return add(o,m,bevel,smooth)
def box(x,y,z,w,d,h,m,bevel=.07):
 pts=[(x+xx*w/2,y+yy*d/2,z+zz*h/2) for zz in (-1,1) for xx,yy in ((-1,-1),(1,-1),(1,1),(-1,1))]
 faces=[(0,3,2,1),(4,5,6,7)]+[(i,(i+1)%4,(i+1)%4+4,i+4) for i in range(4)]
 return geo(pts,faces,m,bevel)
def cyl(x,y,z,r,h,m,bevel=.06):
 b.ops.mesh.primitive_cylinder_add(vertices=64,radius=r,depth=h,location=(x,y,z))
 return add(b.context.object,m,bevel,True)
def path(pts,m,r):
 c=b.data.curves.new("Bend","CURVE");c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=6;c.resolution_u=3
 sp=c.splines.new('POLY');sp.points.add(len(pts)-1)
 for a,p in zip(sp.points,pts):a.co=(*p,1)
 o=b.data.objects.new('Wire',c);s.collection.objects.link(o)
 return add(o,m)
def shell(rings,m,cavity=0):
 pts=[];faces=[];n=12;total=4*(n+1)
 for i,(w,z,r) in enumerate(rings):
  for a in range(4):
   for j in range(n+1):
    th=(a+j/n)*pi/2
    x=(w-r)*(1 if a in (0,3) else -1)+r*cos(th)
    y=(w-r)*(1 if a in (0,1) else -1)+r*sin(th)
    pts.append((x,y,z+(x*x+y*y)*cavity*max(0,min(1,(z-2.1)/6))))
  if i:
   for k in range(total):
    idx=(i-1)*total+k; nxt=(i-1)*total+(k+1)%total
    faces.append((idx,nxt,nxt+total,idx+total))
 faces+=[tuple(reversed(range(total))),tuple(range((len(rings)-1)*total,len(rings)*total))]
 return geo(pts,faces,m,0,True)
g='cap'
rings=[(8,1.80,.86),(8.73,1.80,1.10),(8.90,1.86,1.24),(8.99,1.99,1.31),(9,2.13,1.32),(8.98,2.33,1.31),(8.87,2.75,1.3),(7.98,6.08,1.39),(7.52,8.29,1.48),(7.47,8.56,1.50),(7.36,8.84,1.46),(7.17,9.04,1.4),(6.95,9.14,1.34),(6.70,9.175,1.33),(6.48,9.18,1.29)]
rings.extend((w/4,9.18,w/12) for w in reversed(range(1,26)))
cap=shell(rings,graph,.0048)
cap.modifiers.new('Rounded edges','SUBSURF').levels=2
# dt logo. Vertical skew and cutlines from approved SVG, broken into non-overlapping bands.
def vertex(x,y):
 a=(x+3-y*math.tan(radians(5))-48)*.088
 d=(30-y)*.088
 return (a,d,9.30+(a*a+d*d)*.0048)
def band(x1,x2,x3,x4,y1,y2):
 pts=[];faces=[]
 for i in range(21):
  t=i/20
  for j in range(21):
   u=j/20
   pts.append(vertex((1-t)*(x1*(1-u)+x2*u)+t*(x3*(1-u)+x4*u),y1*(1-t)+y2*t))
   if i*j>0:
    idx=i*21+j
    faces.append((idx-22,idx-1,idx,idx-21))
 geo(pts,faces,mark,0,True)
for args in [(36,50,36,50,0,17),(14,50,0,50,17,31),(0,14,0,14,31,46),(36,50,36,50,31,45),(36,50,36,49.0667,45,46),(0,49.0667,0,36,46,60),(56,70,56,70,0,17),(56,95,56,82,17,31),(56,70,56,70,31,46),(56,100,56,86,46,60)]:band(*args)
def fband(x1,x2,z1,z2,dx=0):
 def y(z):return -9.00+(z-2.75)*(.89/3.33)
 geo([(x1,y(z1),z1),(x2,y(z1),z1),(x2+dx,y(z2),z2),(x1+dx,y(z2),z2)],[(0,1,2,3)],mark)
fband(2.74,5.05,4.06,4.33)
fband(2.4,2.74,4.06,4.33)
fband(4.8,5.05,4.33,5.56)
fband(2.24,2.64,4.195,5.08,.86)
fband(2.24,2.64,4.195,3.31,.86)
g='switch'
# Clear polycarbonate top plate with visible chamfered side rails and latches
box(0,0,-1.70,14.35,14.35,.65,smoke,.2)
box(0,0,-1.28,13.7,13.7,.23,smoke2,.09)
for i in (-1,1):
 box(i*5.07,0,-.17,2.42,11.87,2.08,smoke,.3)
 box(0,i*5.11,-.12,8.05,2.39,2.18,smoke,.32)
 for j in (-1,1):
  box(i*5.18,j*4.95,.31,1.63,1.76,1.74,smoke,.2)
  cyl(i*5.16,j*4.91,1.19,.37,.08,onyx)
  cyl(i*5.16,j*4.91,1.21,.24,.08,chrome)
  box(i*6.86,j*3.35,-1.08,.72,2.34,2.54,smoke,.11)
  box(i*6.88,j*3.35,-1.83,.77,2.65,.56,smoke,.10)
  box(i*6.01,j*1.54,.03,.61,.48,1.63,smoke,.07)
  box(i*4.68,j*6.22,-.42,2.3,.8,1.51,smoke,.08)
  box(i*2.53,j*6.29,-.48,.82,1.5,1.98,smoke,.09)
  box(i*2.53,j*6.51,-.44,.51,1.28,1.54,gold,.07)
 box(0,i*6.23,.04,3.26,.52,.6,smoke,.09)
 box(0,i*6.17,-.68,3.37,.47,.63,onyx,.08)
for i in range(-4,5):
 box(i*.33,-6.52,-.62,.075,.22,.63,smoke,.025)
box(0,0,-.04,7.91,7.91,2.18,smoke2,.24)
box(0,0,.95,7.39,7.39,.64,smoke,.17)
box(0,0,1.18,6.49,6.49,.51,onyx,.13)
box(0,0,1.42,5.65,5.65,.76,sun,.18)
cyl(0,0,1.85,2.52,.56,sun,.11)
box(0,0,3.03,5.04,1.52,2.65,sun,.105)
box(0,0,3.05,1.48,5.02,2.65,sun,.105)
for i in (-1,1):
 for j in (-1,1):
  cyl(i*2.32,j*2.32,1.804,.197,.02,onyx)
  cyl(i*2.32,j*2.32,1.82,.13,.03,gold)
g='coil'
coil=[]
for i in range(801):
 a=i/800
 u=a*2*pi*7
 coil.append((2.45*cos(u),2.45*sin(u),-1.84-4.71*a))
path(coil,chrome,.22)
g='socket'
box(0,0,-2.61,14.28,14.25,1.37,onyx,.17)
box(0,0,-2.0,14.07,14.07,.37,smoke2,.09)
box(0,0,-3.08,13.12,13.12,1.44,smoke2,.21)
box(0,0,-4.35,11.86,11.86,2.59,smoke2,.27)
box(0,0,-1.85,9.73,9.73,.31,onyx,.13)
cyl(0,0,-1.55,2.88,.63,smoke2)
cyl(0,0,-1.13,1.38,1.11,onyx)
cyl(0,0,-5.92,1.99,2.42,onyx,.21)
for i in (-1,1):
 for j in (-1,1):
  box(i*5.65,j*5.65,-4.20,1.0,1.0,2.64,onyx,.1)
  box(i*6.92,j*3.35,-2.86,.76,2.51,1.31,smoke2,.08)
  box(i*7.1,j*3.35,-2.72,.72,1.48,.6,smoke,.08)
  box(i*4.86,j*6.37,-3.17,1.40,.84,1.74,onyx,.10)
  box(i*4.08,j*5.96,-4.15,.38,.58,2.56,onyx)
  box(i*5.18,j*2.56,-1.59,.52,3.68,.99,gold,.07)
  box(i*6.28,j*4.35,-4.02,.53,.92,1.33,onyx,.06)
 box(i*3.78,-3.1,-6.7,.94,.48,3.34,gold,.065)
 box(i*3.78,-3.1,-8.51,.61,.42,.49,gold,.06)
 box(i*2.27,-6.13,-4.09,1.37,.51,2.36,onyx)
 box(i*2.27,-6.4,-4.17,.71,.11,.86,gold,.025)
 cyl(i*4.92,3,-5.87,.67,1.86,onyx)
for i in (-1,1):
 for j in (-1,1):
  cyl(i*5.93,j*5.88,-1.807,.628,.194,smoke,.065)
  cyl(i*5.93,j*5.88,-1.699,.414,.088,onyx,.06)
  cyl(i*5.93,j*5.88,-1.658,.279,.052,gold,.033)
  slit=box(i*5.93,j*5.88,-1.635,.384,.067,.037,onyx,.018)
  box(i*5.18,j*2.56,-1.09,.204,3.31,.080,smoke2,.036)
  box(j*2.82,i*5.93,-1.705,2.24,.592,.27,onyx,.072)
  box(j*2.82,i*5.93,-1.537,1.51,.282,.132,smoke2,.05)
  box(i*2.8,j*2.89,-1.54,1.67,.26,.49,smoke2,.056)
 for j in range(-3,4):
  box(j*.35,i*4.11,-1.56,.176,1.25,.435,smoke2,.028)
cyl(0,0,-.579,1.02,.08,smoke2,.024)
cyl(0,0,-.523,.69,.055,onyx,.016)
for i in range(-4,5):
 box(5.95,i*.67,-4.18,.62,.27,1.96,onyx,.06)
box(0,-6.07,-4.16,3.38,.37,1.39,smoke,.1)
box(0,-6.28,-4.17,2.23,.18,.49,onyx,.04)
def setup(obj,loc,target=(0,0,0)):
 s.collection.objects.link(obj);obj.location=loc
 obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def studio(loc,size,height,power,color=(1,1,1)):
 light=b.data.lights.new('Softbox','AREA');light.shape='RECTANGLE';light.size=size;light.size_y=height;light.color=color;light.energy=power
 setup(b.data.objects.new('Light',light),loc)
studio((-17,-16,27),21,13,12400)
studio((21,16,24),11,16,7900)
studio((19,17,3),2.5,17,1720,(1,.88,.72))
studio((-11,11,9),5,21,1910,(.91,.96,1))
studio((3,-21,.2),16,8,1100)
studio((-9,-11,-10),8,15,900,(1,.78,.38))
cam=b.data.cameras.new('Product');cam.type='ORTHO';cam.ortho_scale=29.9
s.camera=b.data.objects.new('Camera',cam)
setup(s.camera,(23,-41,30.15),(0,0,.7))
for desired in argv[2:]:
 for name,layers in groups.items():
  for o in layers:
   o.hide_render=desired!=name and desired!='all'
 s.render.filepath=os.path.abspath(desired+'.png')
 b.ops.render.render(write_still=True)


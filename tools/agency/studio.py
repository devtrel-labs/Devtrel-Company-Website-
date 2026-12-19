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
s.render.threads_mode='FIXED'
s.render.threads=5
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
 if active is not None: o.parent=active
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

active=None
black=mat('Matte vinyl',(.008,.008,.009),.37,.15,grain=25)
coal=mat('Polymer',(.014,.014,.015),.38,.16,grain=20)
abs=mat('ABS',(.019,.02,.022),.29,.12,grain=27)
char=mat('Tint',(.041,.043,.045),.22,.45,grain=41)
gloss=mat('Shiny',(.01,.01,.012),.22,.6,coat=.18)
alum=mat('Machined',(.34,.35,.36),.27,.94,grain=65)
brass=mat('Gold',(.99,.63,.08),.26,.88,grain=68)
ink=mat('Printed',(.003,.003,.004),.62)
ink.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.009
yellow=mat('Yellow ink',(1,.548,.0001),.48,grain=55)
grey=mat('Gray',(.33,.33,.3),.46)
pale=mat('Bright',(.79,.79,.73),.42)
def empty(x=0,y=0,z=0,a=0,rx=0,ry=0,parent=None):
 o=b.data.objects.new('Body',None)
 s.collection.objects.link(o)
 o.parent=parent;o.location=(x,y,z)
 o.rotation_euler=(radians(rx),radians(ry),radians(a))
 return o
def bevel(o,r):
 mod=o.modifiers.new('Rounded','BEVEL');mod.width=r;mod.segments=5;mod.harden_normals=True
 mod=o.modifiers.new('normal','WEIGHTED_NORMAL');mod.keep_sharp=True
 return o
def cut(obj,tool):
 mod=obj.modifiers.new('Cut','BOOLEAN');mod.object=tool;mod.operation='DIFFERENCE';mod.solver='EXACT'
 b.context.view_layer.objects.active=obj
 b.ops.object.modifier_apply(modifier=mod.name)
 b.data.objects.remove(tool,do_unlink=True)
 return obj
def shape(pts,z,h,m,r=.02):
 n=len(pts)
 return geo([(x,y,z+a*h*.5) for a in (-1,1) for x,y in pts],[tuple(reversed(range(n))),tuple(range(n,n*2))]+[(i,(i+1)%n,n+(i+1)%n,i+n) for i in range(n)],m,r)
def plate(x,y,z,w,d,h,rad,m,r=.005):
 pt=[]
 for i,(h1,h2) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
  for j in range(8):
   t=(i+j/7)*pi/2;pt.append((x+h1*(w/2-rad)+rad*cos(t),y+h2*(d/2-rad)+rad*sin(t)))
 return shape(pt,z,h,m,r)
def logo(x,y,z,w,m):
 scale=w*.01
 def xy(u,v):return (x+(u+3-v*math.tan(radians(5))-48)*scale,y+(30-v)*scale,z)
 for a,c,d,e,j,k in [(36,50,36,50,0,17),(14,50,0,50,17,31),(0,14,0,14,31,46),(36,50,36,50,31,45),(36,50,36,49.0667,45,46),(0,49.0667,0,36,46,60),(56,70,56,70,0,17),(56,95,56,82,17,31),(56,70,56,70,31,46),(56,100,56,86,46,60)]:
  o=geo([xy(a,j),xy(d,k),xy(e,k),xy(c,j)],[(0,1,2,3)],m);o.visible_shadow=False
bold=b.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Bold.ttf')
mono=b.data.fonts.load('/System/Library/Fonts/Monaco.ttf')
def text(t,x,y,z,sz,m,font=bold,align="LEFT",angle=0):
 c=b.data.curves.new('Type','FONT');c.body=t;c.size=sz;c.font=font;c.align_x=align;c.align_y="CENTER"
 o=b.data.objects.new('Inscription',c);s.collection.objects.link(o)
 o.location=(x,y,z);o.rotation_euler[2]=radians(angle);o.visible_shadow=False
 return add(o,m)
def screw(x,y,z,rad):
 cyl(x,y,z,rad,.014,ink,.002)
 cyl(x,y,z+.012,rad*.81,.035,char,.012)
 for i in [0,1]:
  o=box(0,0,0,rad*.98,rad*.21,.008,ink,.001)
  o.location=(x,y,z+.032);o.rotation_euler[2]=radians(23+i*90)
def setup(obj,loc,target=(0,0,0)):
 s.collection.objects.link(obj);obj.location=loc
 obj.rotation_euler=(Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
def studio(loc,size,height,power,color=(1,1,1)):
 light=b.data.lights.new('Softbox','AREA');light.shape='RECTANGLE';light.size=size;light.size_y=height;light.color=color;light.energy=power
 setup(b.data.objects.new('Light',light),loc)
def render(file,cam=(2,-24,55),coverage=.92):
 studio((-13,-9,23),14,8,8150)
 studio((20,14,20),3.7,12,3650)
 studio((9,12,3),2,23,1850,(1,.83,.61))
 studio((-12,14,13),5.6,17,2450,(.91,.96,1))
 studio((-8,-14,-2),20,2,510)
 studio((3,11,27),11,3,1800)
 c=b.data.cameras.new('Product');c.type='ORTHO'
 s.camera=b.data.objects.new('Camera',c)
 setup(s.camera,cam)
 b.context.view_layer.update()
 dep=b.context.evaluated_depsgraph_get()
 world=s.camera.matrix_world.copy()
 mat=world.inverted()
 pts=[]
 for o in s.objects:
  if o.type=='MESH':
   a=o.evaluated_get(dep)
   pts += [(mat @ a.matrix_world) @ v.co for v in a.data.vertices]
 lx=min(p.x for p in pts);rx=max(p.x for p in pts);ly=min(p.y for p in pts);ry=max(p.y for p in pts)
 c.ortho_scale=max(rx-lx,ry-ly)/coverage
 s.camera.location=world @ Vector(((lx+rx)/2,(ly+ry)/2,0))
 s.render.filepath=os.path.abspath(file+'.png')
 b.ops.render.render(write_still=True)


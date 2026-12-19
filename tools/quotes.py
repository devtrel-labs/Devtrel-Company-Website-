# Rebuild the transparent review chapter sequence with Blender 5.3 and cwebp.
# Run blender -b --factory-startup -t 7 -P quotes.py for the full sequence.
# Add -- preview to render only seven small PNG poses.
import bpy,math,sys,os,subprocess
from mathutils import Vector
from math import pi,sin,cos
B=bpy
def scene():
 global sc
 B.ops.wm.read_factory_settings(use_empty=True)
 sc=B.context.scene
 sc.render.engine='CYCLES'
 sc.cycles.device='CPU';sc.cycles.samples=28 if FINAL else 5
 sc.cycles.use_denoising=True
 sc.cycles.max_bounces=5;sc.cycles.diffuse_bounces=2;sc.cycles.glossy_bounces=3
 sc.cycles.sample_clamp_indirect=2
 sc.cycles.adaptive_threshold=.055
 sc.render.resolution_x=1000;sc.render.resolution_y=850
 sc.render.resolution_percentage=100 if FINAL else 48
 sc.render.image_settings.file_format='PNG'
 sc.render.image_settings.color_mode='RGB'
 sc.view_settings.view_transform='Standard'
 sc.world=B.data.worlds.new('Studio');sc.world.use_nodes=True
 bg=sc.world.node_tree.nodes.get('Background');bg.inputs['Color'].default_value=(.6,.61,.65,1);bg.inputs['Strength'].default_value=.17
def look(obj,at):
 obj.rotation_euler=(Vector(at)-obj.location).to_track_quat('-Z','Y').to_euler()
def cam(at,loc,lens):
 B.ops.object.camera_add(location=loc)
 obj=B.context.object;look(obj,at)
 obj.data.lens=lens
 sc.camera=obj
def light(loc,at,w,h,pwr,color=(1,1,1),spread=2.7):
 B.ops.object.light_add(type='AREA',location=loc)
 obj=B.context.object;obj.data.energy=pwr;obj.data.color=color;obj.data.shape='RECTANGLE';obj.data.size=w;obj.data.size_y=h;obj.data.spread=spread;look(obj,at)
def mesh(name,vs,fs,mat=None,smooth=False,uvs=None):
 m=B.data.meshes.new(name);m.from_pydata(vs,[],fs);m.update()
 obj=B.data.objects.new(name,m);sc.collection.objects.link(obj)
 if mat:obj.data.materials.append(mat)
 if smooth:
  for f in m.polygons:f.use_smooth=True
 if uvs:
  uv=m.uv_layers.new(name='Ink')
  for i,loop in enumerate(m.loops):uv.data[i].uv=uvs[loop.vertex_index]
 return obj
def material(name,color,rough=.45,metal=0,scale=0,depth=0,amp=.15,spec=.45):
 m=B.data.materials.new(name);m.use_nodes=True
 n=m.node_tree.nodes;l=m.node_tree.links;p=n.get('Principled BSDF')
 p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Specular IOR Level'].default_value=spec
 if scale:
  tc=n.new('ShaderNodeTexCoord');noise=n.new('ShaderNodeTexNoise')
  noise.inputs['Scale'].default_value=scale;noise.inputs['Detail'].default_value=3
  bump=n.new('ShaderNodeBump');bump.inputs['Distance'].default_value=depth;bump.inputs['Strength'].default_value=amp
  l.new(tc.outputs['Object'],noise.inputs['Vector']);l.new(noise.outputs['Fac'],bump.inputs['Height']);l.new(bump.outputs['Normal'],p.inputs['Normal'])
 return m

os.chdir(os.path.dirname(os.path.abspath(__file__)))
destination=os.path.join('..','public','story','quotes')
os.makedirs(destination,exist_ok=True)
FINAL=False
scene()
pre='preview' in sys.argv
sc.cycles.samples=5 if pre else 11
sc.render.resolution_x=sc.render.resolution_y=448 if pre else 900
sc.render.resolution_percentage=100;sc.render.use_persistent_data=False
sc.cycles.max_bounces=4;sc.cycles.diffuse_bounces=1;sc.cycles.glossy_bounces=3
sc.cycles.use_adaptive_sampling=False
sc.render.image_settings.color_mode='RGBA'
sc.render.film_transparent=True;sc.render.image_settings.compression=10
sc.view_settings.exposure=-.99
sc.world.node_tree.nodes.get('Background').inputs['Strength'].default_value=.24
color=material('Warm Yellow',(.98,.486,.001),.235,.13,spec=.32)
p=color.node_tree.nodes.get('Principled BSDF')
p.inputs['Coat Weight'].default_value=.27
p.inputs['Coat Roughness'].default_value=.15
metal=material('Bright chrome',(.89,.885,.84),.163,.99)
bronze=material('Golden edge',(.99,.45,.036),.218,.94)
rim=material('Satin edge',(.091,.089,.083),.30,.92)
band=material('Charcoal',(.011,.011,.012),.266,.62)
gap=material('Shadow gap',(.004,.0045,.005),.28,.32)
def instance(name):
 o=B.data.objects.new(name,None);sc.collection.objects.link(o);return o
root=instance('Assembly')
pts=[(0,1.58)]
def curve(x1,y1,x2,y2,x3,y3,n=20):
 x0,y0=pts[-1]
 for i in range(1,n+1):
  t=i/n;u=1-t
  pts.append((u**3*x0+3*u*u*t*x1+3*u*t*t*x2+t**3*x3,u**3*y0+3*u*u*t*y1+3*u*t*t*y2+t**3*y3))
curve(.645,1.58,1.06,1.125,1.06,.43,25)
curve(1.06,-.49,.478,-1.268,-.545,-1.557,34)
curve(-.627,-1.581,-.689,-1.55,-.71,-1.465,9)
curve(-.745,-1.322,-.797,-1.123,-.807,-1.057,8)
curve(-.817,-1.001,-.793,-.958,-.719,-.924,7)
curve(-.306,-.734,-.042,-.524,.027,-.293,19)
curve(.038,-.255,.013,-.229,-.033,-.24,5)
curve(-.621,-.332,-1.014,.062,-1.014,.614,23)
curve(-1.014,1.174,-.591,1.58,0,1.58,24)
pts.pop()
N=len(pts)
normals=[]
for i in range(N):
 u=(Vector(pts[(i+1)%N])-Vector(pts[i-1])).normalized()
 normals.append(Vector((-u.y,u.x)))
# Polished rim, satin chassis, chamfered centerline, and continuous front fillet
half=[(.000,.015,bronze),(.036,.015,bronze),(.045,.012,bronze),(.051,.003,bronze),(.053,-.005,gap),
 (.057,-.006,gap),(.061,-.001,rim),(.067,.005,rim),(.081,.008,rim),(.23,.008,rim),
 (.245,.005,band),(.255,-.004,band),(.259,-.012,gap),(.272,-.012,gap),(.278,-.004,metal),(.280,.008,metal),
 (.285,.020,metal),(.296,.024,metal),(.34,.024,metal),(.352,.020,metal),(.36,.009,metal),(.363,0,bronze),(.366,-.006,bronze),
 (.368,-.008,color)]
for j in range(1,14):
 t=pi*.5*j/13
 half.append((.368+.095*sin(t),-.008-.095*(1-cos(t)),color))
layers=[(-z,s,m) for z,s,m in reversed(half[1:])]+half
points=[];faces=[];ms=[]
palette=[color,metal,bronze,rim,band,gap]
for k,(z,edge,mat) in enumerate(layers):
 for i,pt in enumerate(pts):
  x,y=Vector(pt)+normals[i]*edge
  points.append((x,y,z))
 if k==0: continue
 for i in range(N):
  a=(k-1)*N+i;b=(k-1)*N+(i+1)%N
  faces.append((a,a+N,b+N,b));ms.append(palette.index(mat))
faces.append(tuple(range(N)));ms.append(0)
faces.append(tuple(range(len(points)-1,len(points)-1-N,-1)));ms.append(0)
objects=[]
for j in range(2):
 o=mesh('Closing quotation',points,faces)
 for m in palette:o.data.materials.append(m)
 for i,f in enumerate(o.data.polygons):f.use_smooth=i<len(faces)-2;f.material_index=ms[i]
 o.parent=root;objects.append(o)
cam((0,0,0),(0,0,14),85)
# Long rectangular studio reflections
light((-4,3,6),(0,0,0),5.5,3.6,735)
light((5,1,3),(0,0,0),1.4,6.6,304,(1,.99,.95))
light((-4.3,-3,1.1),(0,0,0),1.4,5.5,168,(.91,.945,1))
light((0,-5,-1),(0,0,0),5.5,1.1,180,(.85,.92,1))
light((0,4,-2.5),(0,0,0),5.9,1.9,520)
light((-1,1,7),(0,0,0),6.1,6.1,240)
light((1.7,-2.2,-5),(0,0,0),5.1,3.1,388)
light((4.5,-1,-.3),(0,0,0),.45,5,104)
poses=[(0,-19,-54,-12,0,1),(4,-14,-27,9,.04,1.04),(11,18,60,22,1,1.00),(17,15,23,-7,.05,1.03),(19,13,16,-12,.04,1.04),(25,-29,-57,-23,1,.96),(31,-21,-19,10,.03,1.08),(35,4,40,16,.29,1.02)]
def shot(i):
 for k in range(1,len(poses)):
  a,b=poses[k-1],poses[k]
  if i<=b[0]:break
 t=(i-a[0])/(b[0]-a[0])
 t=t*t*(3-2*t)
 x,y,z,p,s=[v+(w-v)*t for v,w in zip(a[1:],b[1:])]
 root.rotation_euler=(x*pi/180,y*pi/180,z*pi/180)
 root.scale=(s,s,s)
 for j,o in enumerate(objects):
  u=j*2-1
  o.location=(u*(1.174+.1*p),u*(.065+.29*p),u*(.034+.11*p))
  o.rotation_euler=(u*(.027+.07*p),u*.024,u*.009)
 out=('preview' if pre else destination+os.sep)+str(i).zfill(3)
 sc.render.filepath=os.path.abspath(out+'.png')
 B.ops.render.render(write_still=True)
 if not pre:
  subprocess.run(['cwebp','-quiet','-q','88','-alpha_q','96',out+'.png','-o',out+'.webp'],check=True)
  os.remove(out+'.png')
indices=[4,18,31,11,25,0,35]
if not pre:indices+= [i for i in range(36) if i not in indices]
if '--only' in sys.argv:indices=[int(i) for i in sys.argv[sys.argv.index('--only')+1:]]
for i in indices:shot(i)

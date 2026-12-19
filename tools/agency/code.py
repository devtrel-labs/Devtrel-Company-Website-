# Render with Blender from tools/agency, passing width, samples and output stem.
# A paired set of cut aluminum brackets around a removable slash.
exec(open('studio.py').read())
s.render.resolution_y = int(argv[0]) * 3 // 5
shell=mat('Powder coated graphite',(.015,.016,.0175),.32,.48,coat=.17,grain=45)
rim=mat('Black chrome',(.035,.037,.04),.22,.92,coat=.18)
rubber=mat('Grip',(.009,.0095,.010),.54,.1,grain=63)
steel=mat('Edge',(.53,.52,.48),.25,.98,grain=48)
lit=mat('Rich yellow',(1,.54,.009),.27,.14,coat=.27)
def inset(pts,r):
 def normal(a,b):
  v=Vector((a[1]-b[1],b[0]-a[0]));return v.normalized()
 def off(a,b,c):
  i=normal(a,b);j=normal(b,c)
  return tuple(Vector(b)+(i+j)*(r/(1+i.dot(j))))
 return [off(pts[i-1],p,pts[(i+1)%len(pts)]) for i,p in enumerate(pts)]
def stack(pts):
 if sum(a[0]*d[1]-a[1]*d[0] for a,d in zip(pts,pts[1:]+pts[:1]))<0:pts.reverse()
 def layer(col,z,t,bevel,delta=0):
  shape(inset(pts,delta),z,t,col,bevel)
 layer(rubber,-.94,.31,.11,.085)
 layer(rim,-.61,.53,.12)
 layer(chrome,-.38,.11,.032,.008)
 layer(ink,-.29,.14,.016,.061)
 layer(lit,-.19,.154,.026,.037)
 layer(ink,-.095,.08,.022,.06)
 layer(shell,.253,.67,.088)
 layer(steel,.546,.16,.055,.002)
 layer(black,.65,.15,.065,.009)
 layer(shell,.716,.28,.11,.027)
corner=[(-6.45,.79),(-2.98,3.66),(-1.81,2.19),(-4.53,0),(-1.81,-2.19),(-2.98,-3.66),(-6.45,-.79)]
rig=empty(a=-6,rx=2,ry=-17)
segments=[]
for side in (1,-1):
 active=empty(-.72*side,parent=rig)
 segments.append(active)
 stack([(x*side,y) for x,y in corner])
 for i in range(3):
  grip=empty(-5.96*side,(i-1)*.205,.857,parent=active)
  obj=plate(0,0,0,.38,.104,.017,.05,ink,.005);obj.parent=grip
  obj=plate(.019,0,.012,.33,.066,.022,.03,char,.009);obj.parent=grip
 for sign in (1,-1):
  screw(-3.076*side,sign*2.84,.857,.147)
 active=empty(-4.53*side,side*-1.425,.857,39,parent=active)
 for i in range(11):
  y=.014 if i%5 else .116
  plate((i-5)*.175,0,.002,.022,y+.165,.002,.007,grey if i!=5 else yellow,0)
# 'split' produces two interlocking plates with their own edges and lettering.
# The orthographic seam through the chassis is x = .6089255 - .217851*y.
split='split' in argv
def trim(obj,side):
 # Keep the soft outer contour but machine a narrow bevel along the inner cut.
 import bmesh
 b.context.view_layer.objects.active=obj
 b.ops.object.modifier_apply(modifier='edge')
 mesh=bmesh.new()
 mesh.from_mesh(obj.data)
 normal=Vector((1,-1.095/4.59,0)).normalized()*side
 cut=bmesh.ops.bisect_plane(mesh,geom=[*mesh.verts,*mesh.edges,*mesh.faces],
  plane_co=.008*normal,plane_no=normal,dist=1e-6,clear_inner=True)
 edges=[e for e in cut['geom_cut'] if isinstance(e,bmesh.types.BMEdge)]
 bmesh.ops.holes_fill(mesh,edges=edges)
 mesh.normal_update()
 bmesh.ops.bevel(mesh,geom=edges,offset=.035,segments=4,affect='EDGES')
 mesh.to_mesh(obj.data)
 mesh.free()

for side in ((-1,1) if split else (0,)):
 active=empty(parent=rig)
 segments.insert(-1,active)
 stack([(-2.03,-4.59),(-.16,-4.59),(2.03,4.59),(.16,4.59)])
 if side:
  for o in active.children:
   trim(o,side)
 active=empty(a=-13.42,parent=active)
 offset=.068*side-.064 if side else 0
 logo(offset,0,.86,1.215,mark)
 if side:
  # Each complete letter travels with its plate.
  for o in list(active.children):
   if side*sum(v.co.x for v in o.data.vertices)<0:
    b.data.objects.remove(o,do_unlink=True)
 for sign in (1,-1):
  for i in range(8):
   y=sign*(3.05+i*.136)
   plate(.29*side,y,.86,.485 if side else 1.065,.084,.016,.04,ink,.003)
   plate(.29*side,y,.872,.445 if side else 1.02,.045,.012,.021,char,.004)
  plate(.19*side,sign*2.59,.86,.26 if side else .64,.065,.015,.03,lit,.008)
active=None
studio((-12,-12,24),14,9,5300)
studio((14,11,15),4,17,4150)
studio((12,8,1),2,23,2900,(1,.81,.51))
studio((-13,12,7),4,18,4300,(.91,.95,1))
studio((-8,-14,-2),16,1,620)
studio((3,14,23),11,3,2220)
c=b.data.cameras.new('Product');c.type='ORTHO';c.ortho_scale=17.9
s.camera=b.data.objects.new('Camera',c)
setup(s.camera,(0,-32,53))
def render_at(base):
 s.render.filepath=os.path.abspath(base+'.png')
 b.ops.render.render(write_still=True)
if 'parts' in argv or split:
 for i,segment in enumerate(segments):
  if split and i not in (1,2): continue
  for j,other in enumerate(segments):
   for o in other.children_recursive:
    o.hide_render=j!=i
  render_at(argv[2]+(['','left','right'][i] if split else str(i)))
else:render_at(argv[2])

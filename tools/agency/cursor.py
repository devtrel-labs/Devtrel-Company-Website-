# Run blender -b -t 5 -P cursor.py -- 1300 16 hero
# Set last argument to 'turn' for 12 additional frames, set width 540.
exec(open('studio.py').read())
rig=empty(a=33,rx=4,ry=-23)
active=rig
polygon=[(0,5.63),(-3.98,-2.54),(-1.10,-1.63),(-1.10,-5.28),(1.10,-5.28),(1.10,-1.63),(3.98,-2.54)]
def inset(r):
 def inward(a,b):
  q=Vector((a[1]-b[1],b[0]-a[0]));return q.normalized()
 def trim(a,b,c):
  i=inward(a,b);j=inward(b,c)
  return tuple(Vector(b)+(i+j)*(r/(1+i.dot(j))))
 return [trim(polygon[i-1],p,polygon[(i+1)%7]) for i,p in enumerate(polygon)]
def layer(m,lo,hi,rad,offset):
 return shape(inset(offset),(lo+hi)*0.5,hi-lo,m,rad)
glaze=mat('Obsidian',(.009,.009,.009),.24,.35,0,.28)
semi=mat('Platen',(.010,.010,.0105),.265,.16,grain=42)
layer(glaze,-.99,-.28,.19,.025)
layer(chrome,-.34,-.22,.048,.028)
layer(ink,-.22,-.16,.018,.114)
layer(sun,-.16,-.018,.025,.051)
layer(coal,-.018,.26,.093,.035)
layer(alum,.23,.39,.047,.046)
layer(glaze,.36,.74,.148,.052)
layer(mark,.73,.773,.020,.269)
layer(ink,.769,.782,.005,.324)
layer(semi,.78,.867,.039,.35)
# Registration grooves for the rear grip.
for i in range(3):
 y=-4.6+i*.195
 plate(0,y,.87,.985,.105,.02,.052,black,.009)
 plate(0,y,.885,.96,.087,.064,.043,char,.025)
active=empty(0,.15,.868,-35,parent=rig)
logo(0,0,.004,2.41,mark)
active=None
def pose(i):
 t=i/12
 rig.rotation_euler=(radians(7-24*t),radians(24-35*t),radians(38-7*t))
def frame(i):
 pose(i)
 # Let the camera center on the true projected silhouette throughout the turn.
 b.context.view_layer.update()
 dep=b.context.evaluated_depsgraph_get()
 world=s.camera.matrix_world.copy()
 camera=world.inverted()
 points=[]
 for ob in s.objects:
  if ob.type=='MESH':
   a=ob.evaluated_get(dep)
   points += [(camera@a.matrix_world)@v.co for v in a.data.vertices]
 lx=min(p.x for p in points);rx=max(p.x for p in points)
 ly=min(p.y for p in points);ry=max(p.y for p in points)
 s.camera.data.ortho_scale=max(rx-lx,ry-ly)/.944
 s.camera.location=world @ Vector(((lx+rx)/2,(ly+ry)/2,0))
 s.render.filepath=os.path.abspath(f'turn{i:02d}.png')
 b.ops.render.render(write_still=True)
pose(0)
render(argv[2],cam=(0,-24,55),coverage=.944)
if argv[2]=='turn':
 for i in range(1,13):
  frame(i)

# From tools/agency run Blender -b -P test-bench.py -- 1480 24 /tmp/bench
# 10-unit orthographic plate. Live screen 11,18–89,74%, switch 26,79–74,90%.
exec(open('studio.py').read())
s.render.threads=3
powder=mat('Graphite powder coat',(.028,.029,.03),.36,.45,grain=57)
rubber=mat('Shock guard',(.010,.0105,.011),.48,.15,grain=77)
lip=mat('Anodized steel',(.137,.139,.14),.27,.9,grain=49)
alloy=mat('Bent aluminum',(.037,.039,.04),.26,.68,grain=66)
cap=mat('Yellow rubber', (1,.57,.001),.42,.055,grain=71)
cap.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.17
poly=mat('Overmold',(1,.55,.0001),.31,.1,grain=37)
display=mat('Anti-reflective glass',(.010,.011,.0115),.39,.12)
display.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.055

def ring(x,y,z,w,h,d,rad,wall,m,bev):
 a=plate(x,y,z,w,h,d,rad,m,0)
 tool=plate(x,y,z,w-2*wall,h-2*wall,d*2,rad-wall,ink,0)
 bevel(cut(a,tool),bev)

# Molded impact jacket and inset faceplate.
plate(0,0,-.13,9.19,9.4,1.39,.76,poly,.22)
plate(0,0,.49,8.96,9.11,.31,.655,ink,.094)
plate(0,0,.579,8.91,9.065,.31,.622,alloy,.091)
plate(0,0,.62,8.785,8.937,.32,.586,rubber,.11)
plate(0,0,.747,8.573,8.73,.117,.475,lip,.043)
plate(0,0,.797,8.526,8.683,.134,.459,powder,.063)

# Yellow hard points, inset retaining screws and protective rails.
for side in [-1,1]:
 for sign in [-1,1]:
  x,y=side*3.836,sign*3.88
  cyl(x,y,.869,.204,.024,lip,.009)
  cyl(x,y,.885,.183,.022,ink,.005)
  cyl(x,y,.905,.151,.055,alum,.022)
  cyl(x,y,.933,.093,.007,alloy,.003)
  a=plate(0,0,0,.16,.049,.015,.02,ink,.004)
  a.location=(x,y,.939)
  a.rotation_euler[2]=radians(45 if side==sign else 118)
  a=plate(0,0,0,.16,.049,.015,.02,ink,.004)
  a.location=(x,y,.939)
  a.rotation_euler[2]=radians(135 if side==sign else 208)
 for yy in [-2.2,2.2]:
  plate(side*4.456,yy,.592,.416,2.285,.596,.185,rubber,.086)
  for i in range(11):
   plate(side*4.492,yy+(i-5)*.172,.891,.306,.08,.062,.035,abs,.026)
 for yy in [-.8,.8]:
  plate(side*4.486,yy,.597,.191,.375,.166,.076,poly,.038)

# Soft inset viewport, machined rim and rubber gasket.
plate(0,.4,.893,8.183,5.985,.102,.406,ink,.036)
ring(0,.4,.966,8.148,5.948,.157,.384,.139,alloy,.04)
ring(0,.4,1.032,8.069,5.869,.055,.338,.046,lip,.015)
plate(0,.4,.946,7.8,5.6,.049,.212,display,.019)

# Printed signature flanked by a fine calibration scale.
logo(0,3.864,.866,1.096,mark)
for side in [-1,1]:
 for i in range(21):
  x=side*(1.025+i*.109)
  h=.191 if i%5==0 else .085
  plate(x,3.86,.87,.021,h,.006,.005,mark if i==0 else alum,.001)

# Wide tactile switch with a shadow gap, smooth convex rim and broad blank cap.
plate(0,-3.45,.88,5.205,1.506,.079,.405,lip,.034)
plate(0,-3.45,.931,5.162,1.462,.118,.38,graph,.047)
plate(0,-3.45,.975,5.046,1.34,.115,.323,ink,.028)
plate(0,-3.45,1.049,4.874,1.178,.233,.254,brass,.066)
plate(0,-3.45,1.146,4.8,1.1,.295,.226,cap,.111)
for side in [-1,1]:
 for j in range(3):
  plate(side*(1.975+.082*j),-3.45,1.303,.043,.357,.028,.018,poly,.013)
 # Acoustic grille above a fine wire mesh.
 for i in range(6):
  y=-3.45+(i-2.5)*.157
  x=side*3.189
  plate(x,y,.872,.845,.118,.035,.051,alloy,.012)
  plate(x,y,.892,.796,.087,.023,.04,ink,.006)
  for k in range(14):
   box(x+(k-6.5)*.051,y,.904,.006,.069,.004,rubber,.001)

studio((-10,12,18),11,7,5730)
studio((13,12,5),4,17,2930,(1,.845,.57))
studio((0,-16,5),17,1.7,980,(.91,.95,1))
studio((-15,-1,4),3,21,3100,(.95,.965,1))
studio((6,-2,25),7,16,1360)
c=b.data.cameras.new('Front')
c.type='ORTHO'
c.ortho_scale=10
s.camera=b.data.objects.new('Camera',c)
setup(s.camera,(0,0,30))
s.render.filepath=os.path.abspath(argv[2]+'.png')
b.ops.render.render(write_still=True)

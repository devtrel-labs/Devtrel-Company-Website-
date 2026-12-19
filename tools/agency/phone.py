# Render three optically aligned layers with the same camera and lights.
# From tools/agency, run blender -b -t 4 -P phone.py -- 1152 20 /path/to/tmp
# Export each transparent PNG with cwebp -q 91 -m 6 -alpha_q 96.
exec(open('studio.py').read())


s.render.threads=4
rig=empty(a=-22,rx=3,ry=-32)
body=empty(parent=rig)
panel=empty(parent=rig)
cover=empty(parent=rig)
dark=mat('DLC finish',(.052,.052,.05),.29,.87,grain=32)
edge=mat('Brushed titanium',(.176,.179,.186),.245,.83)
gasket=mat('Gasket',(.005,.005,.005),.38)
glass=mat('Glass',(.008,.008,.0085),.20,.25,coat=.31)
screen=mat('Ink',(.002,.002,.002),.42)
screen.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.17
active=body
# Unbranded case with opposing bevels, aerial bands and side buttons.
plate(0,0,-.23,5.415,11.37,.097,.798,gloss,.042)
plate(0,0,-.196,5.51,11.48,.089,.877,edge,.044)
plate(0,0,-.015,5.56,11.53,.421,.89,dark,.062)
plate(0,0,.16,5.55,11.52,.091,.89,silver,.031)
plate(0,0,.215,5.47,11.44,.082,.85,gasket,.03)
plate(0,0,.26,5.38,11.35,.052,.82,char,.02)
for side in [-1,1]:
 for y in [-4.56,4.56]:
  box(2.77*side,y,-.01,.024,.086,.35,abs,.006)
 for y,l in ([(1.3,1.48),(-2.3,.68)] if side==1 else [(.7,.73),(1.65,.73)]):
  for x,width,m in [(2.782,.09,ink),(2.82,.114,mark if y<0 else edge)]:
   box(x*side,y,-.012,width,l-(.062 if x>2.8 else 0),.253 if x<2.8 else .2,m,.055)
for i in range(7):
 for side in [-1,1]:
  o=cyl((.855+i*.168)*side,-5.765,-.013,.058,.02,ink,.005)
  o.rotation_euler.x=pi/2
box(0,-5.761,-.015,.845,.032,.204,gasket,.016)
box(0,-5.787,-.015,.642,.032,.047,brass,.014)
plate(0,0,.29,5.18,11.17,.063,.77,ink,.015)
# Internal circuitry and logic board, no manufacturer markings.
for i in range(17):
 z=.329
 path([(2.04-i*.12,-3.5,z),(2.04-i*.12,-2.2+.02*i,z),(.75-i*.12,-.91+.02*i,z),(.75-i*.12,4.1,z)],brass if i%3==0 else char,.034)
for x,y,w,d in [(-1.78,2.16,1.04,3.62),(-.11,2.03,1.82,1.89),(1.73,3.1,1.15,2.28),(.82,-1.46,2.11,3.75),(-1.46,-1.56,1.42,3.26),(0,-4.46,3.95,1.01),(-.64,4.71,2.67,.57)]:
 plate(x,y,.356,w,d,.061,.05,edge,.014)
 plate(x,y,.39,w-.086,d-.086,.061,.05,coal,.012)
 for i in range(int(d/.127)):
  for direction in [-1,1]:
   box(x+direction*(w/2+.04),y-d/2+i*.127+.054,.36,.146,.056,.052,brass,.009)
for i in range(4):
 for side in [-1,1]:
  screw(side*2.34,4.72-i*3.12,.35,.09)
active=panel
# Bright sandwich of insulating film and display driver.
plate(0,0,.445,5.36,11.33,.051,.81,ink,.018)
plate(0,0,.49,5.39,11.35,.067,.84,brass,.018)
plate(0,0,.535,5.34,11.3,.048,.82,char,.012)
for j in range(36):
 y=j*.274-4.84
 box(0,y,.565,4.83,.016,.009,brass,.002)
for i in range(18):
 box(i*.275-2.33,0,.565,.016,10.47,.009,brass,.002)
for r in [1.28,1.55,1.72,1.794,1.87,1.95,2.04]:
 path([(r*cos(i*pi/80),r*sin(i*pi/80),.565) for i in range(161)],mark,.017)
plate(0,-2.63,.562,.72,.393,.063,.073,black,.018)
plate(0,5.28,.561,1.31,.21,.051,.105,black,.016)
active=cover
plate(0,0,.603,5.45,11.41,.084,.842,edge,.035)
plate(0,0,.67,5.45,11.41,.113,.85,gloss,.051)
plate(0,0,.724,5.34,11.31,.075,.82,glass,.032)
plate(0,0,.76,5.12,11.09,.026,.73,screen,.009)
plate(0,4.974,.774,1.463,.332,.032,.166,ink,.009)
cyl(.472,4.97,.796,.104,.017,gasket,.004)
cyl(.472,4.97,.807,.057,.02,smoke2,.005)
plate(0,-5.272,.78,1.79,.043,.014,.02,pale,.004)
# Gold ripple wallpaper. Each stroke is clipped to the display glass.
for i in range(32):
 v=i/31
 pts=[]
 for j in range(101):
  x=(j/100-.5)*5.07
  y=.22*x+4.8*(v-.5)+sin(1.12*x+3.45*v)*(.55+1.42*v)
  if math.fabs(y) < 5.41 and (max(0, math.fabs(x)-1.8)**2+max(0,math.fabs(y)-4.77)**2)**.5<.72:
   pts.append((x,y,.789+.017*v))
 if len(pts)>1:
  path(pts,mark if i%12<10 else gold,.015+v*.013)
active=None
camera=b.data.cameras.new('Product')
camera.type='ORTHO'
camera.ortho_scale=12.75
s.camera=b.data.objects.new('Camera',camera)
setup(s.camera,(0,-26,55))
studio((-9,-12,22),13,5,4250)
studio((24,-3,17),2.6,18,3650)
studio((7,16,6),4.1,19,3250,(1,.83,.6))
studio((-12,14,11),5.6,17,2150,(.98,.98,1))
studio((1,-14,-3),14,4,1100)
studio((-7,-9,-6),3,16,1350,(1,.69,.16))
studio((-12,1,4),2,18,850)
for name,layer in [('base',body),('panel',panel),('cover',cover)]:
 for ob in s.objects:
  if ob.type in ('CURVE','MESH'):
   ob.hide_render=(ob.parent!=layer)
 s.render.filepath=os.path.join(argv[2],'device-'+name+'.png')
 b.ops.render.render(write_still=True)

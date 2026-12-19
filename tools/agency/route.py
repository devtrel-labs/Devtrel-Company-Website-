# From tools/agency, run blender -b -P route.py -- 1460 18 /tmp web app automation
exec(open('studio.py').read())
from builtins import abs
layers={}
def layer(name):
 global active
 active=empty(a=-33)
 layers[name]=active
def deck(tone,trim):
 for z,w,t,material in [(-.36,8.88,.16,gloss),(-.26,8.96,.12,trim),
                        (-.135,9,.21,tone),(-.035,8.96,.055,alum),(0,8.89,.041,tone)]:
  plate(0,0,z,w,w,t,.63,material,min(.045,t*.39))
 for sign in [-1,1]:
  for i in range(18):
   box(2.7-i*.116,4.502*sign,-.125,.064,.014,.129,ink,.004)
  for i in range(3):
   box(4.508*sign,-3.3+i*.24,-.126,.016,.16,.065,mark,.006)

c=b.data.cameras.new('Product')
c.type='ORTHO'
c.ortho_scale=13.3
s.camera=b.data.objects.new('Camera',c)
setup(s.camera,(0,-39,23))
studio((-12,-11,21),10,8,4850)
studio((16,9,9),4,12,3100,(1,.92,.81))
studio((9,15,3),3,22,2750,(1,.74,.31))
studio((-16,12,8),8,18,4750,(.91,.95,1))
studio((-3,-15,-3),14,3,750)
studio((0,12,21),11,3,1860)
road=mat("Asphalt",(.085,.086,.09),.63)
ceramic=mat("Porcelain",(.73,.717,.66),.45,.11)
cement=mat("Concrete",(.40,.4,.38),.48)
tarmac=mat('Basalt',(.028,.029,.03),.31,.44)
enamel=mat('Enamel',(1,.56,.0001),.24,.09,coat=.3)
layer('base')
deck(char,brass)
plate(0,0,.058,8.75,8.75,.063,.62,mark,.02)
plate(0,0,.093,8.58,8.58,.043,.54,black,.015)
for i in range(4):
 active=empty(a=i*90,parent=layers['base'])
 screw(3.88,3.88,.128,.18)
 for j in range(5):
  for k in range(3):
   x=-2.47+j*1.175;y=-3.74+k*.49
   plate(x,y,.195,1,.37,.156,.049,graph,.019)
   for side in [-1,1]:
    plate(x+side*.41,y,.291,.071,.265,.02,.012,brass,.004)
 for j in range(13):
  x=-1.55+j*.25
  path([(x,-2.62,.13),(x,-2,.13),(x+.28,-1.72,.13)],gold,.021)
plate(0,0,.16,3.56,3.56,.12,.27,alum)
plate(0,0,.23,3.35,3.35,.1,.23,ink)
for x in range(9):
 for y in range(9):
  box((x-4)*.31,(y-4)*.31,.32,.205,.205,.09,brass,.027)

layer('chip')
deck(tarmac,chrome)
for i in range(4):
 active=empty(a=i*90,parent=layers['chip'])
 for j in range(14):
  a=-1.61+j*.244
  v=2.1+(6-abs(6-j))*.115
  q=a+(-1 if j<7 else 1)*(.21+abs(j-6.5)*.16)
  path([(a,-1.71,.048),(a,-v,.048),(q,-v-abs(q-a),.048),(q,-3.995,.048)],brass if j%3 else alum,.017)
  plate(a,-1.868,.12,.093,.397,.139,.038,chrome,.024)
  plate(q,-4.03,.064,.11,.11,.06,.052,brass,.02)
 screw(3.845,3.845,.04,.196)
 for j in range(6):
  plate(2.1+j*.245,3.55,.15,.155,.776,.23,.052,black,.026)
  for y in [3.22,3.88]:
   box(2.1+j*.245,y,.177,.153,.108,.195,alum,.018)
plate(0,0,.166,3.76,3.76,.196,.23,black,.06)
plate(0,0,.331,3.59,3.59,.157,.166,brass,.051)
plate(0,0,.456,3.556,3.556,.107,.166,graph,.038)
plate(0,0,.529,3.34,3.34,.09,.14,char,.025)
active=layers['chip']
logo(0,0,.578,1.86,mark)

# Each product model sits on the same film plane as the chip and the memory board.
s.render.threads=4
ivory=mat('Warm white',(.91,.89,.81),.4,.08)
pewter=mat('Machined edges',(.28,.29,.31),.31,.69,grain=35)
mustard=mat('Enamel edges',(.76,.335,.003),.26,.37,coat=.21)
shell=mat('Ceramic chassis',(.6,.59,.565),.34,.17)
vellum=mat('Matte',(.38,.37,.35),.51,.16)
aluminium=mat('Ceramic aluminum',(.75,.74,.69),.41,.47,grain=30)
def mount(name):
 layer(name)
 deck(tarmac,mark)
 plate(0,0,.047,8.78,8.78,.078,.56,alum,.029)
 plate(0,0,.105,8.71,8.71,.122,.52,shell,.033)
 plate(0,0,.167,8.57,8.57,.026,.47,ceramic,.01)
 for q in range(4):
  anchor=empty(a=q*90,parent=active)
  details(anchor)
def details(anchor):
 global active
 active=anchor
 screw(3.89,3.89,.19,.14)
 for x in range(10):
  plate(.11*x-3.4,3.96,.183,.043,.256,.019,.019,char,.008)
 for x in range(9):
  plate(.148*x+1.91,3.96,.185,.021,.163 if x%4==0 else .076,.012,.01,road,.005)
 active=anchor.parent
def dot(x,y,z,r,m):
 cyl(x,y,z,r,.062,m,.017)
def line(x,y,z,w,h,m,t=.07):
 plate(x,y,z,w,h,t,min(w,h)*.477,m,t*.34)
def annulus(x,y,z,r,m,thick):
 path([(x+r*cos(i*pi/64),y+r*sin(i*pi/64),z) for i in range(129)],m,thick)
def fastening(x,y,h,material):
 cyl(x,y,.18+h*.5,.146,h,material,.021)
 cyl(x,y,.24,.253,.09,pewter,.029)

# Product one. A browser, with a die-cast pointer above a recessed control.
mount('web')
for x in [-2.87,2.87]:
 for y in [-2.33,1.43]:fastening(x,y,1.07+.27*y,chrome)
active=empty(0,-.47,1.274,rx=16,parent=layers['web'])
plate(0,0,-.093,7.69,5.92,.264,.41,black,.066)
plate(0,0,.022,7.69,5.92,.093,.4,silver,.038)
plate(0,0,.11,7.61,5.85,.16,.36,tarmac,.063)
plate(0,-.406,.22,7.31,4.731,.093,.244,ivory,.037)
for i,m in enumerate([enamel,pale,grey]):dot(-3.26+i*.344,2.40,.221,.112,m)
line(.28,2.409,.235,3.57,.336,road)
line(.28,2.411,.279,2.036,.068,ceramic,.033)
for i in range(3):line(3.151,2.245+i*.155,.235,.55,.079,pale,.066)
# A graphic layout with a relief photograph, typography, and the primary action.
for i,w in enumerate([2.07,2.74]):line(-3.17+w*.5,1.30-.47*i,.324,w,.315,coal,.109)
for i,w in enumerate([2.26,2.53,1.65]):line(-3.17+w*.5,.22-.292*i,.309,w,.115,vellum)
line(-2.09,-1.104,.339,2.21,.716,enamel,.153)
line(-2.09,-1.104,.425,1.12,.13,black,.06)
plate(1.696,.061,.318,3.113,3.026,.164,.219,black,.053)
cyl(2.369,.76,.415,.426,.108,mark,.045)
shape([(.37,-1.201),(1.255,.53),(2.04,-.543),(2.49,.04),(3.04,-1.201)],.46,.167,ceramic,.051)
for i in range(3):
 line(-2.26+i*2.22,-2.134,.299,1.89,.189,shell)
active=empty(.436,-.94,2.625,a=68,rx=27,ry=9,parent=layers['web'])
arrow=[(0,1.872),(-1.33,-.79),(-.38,-.52),(-.38,-1.85),(.38,-1.85),(.38,-.52),(1.33,-.79)]
for z,h,m,scale,bevel_size in [(-.17,.238,gloss,1,.065),(-.038,.073,chrome,1,.019),(.084,.226,mustard,.997,.046),(.231,.152,enamel,.976,.057)]:
 shape([(x*scale,y*scale) for x,y in arrow],z,h,m,bevel_size)

# Product two. A graphite phone projects a new message above its display.
mount('app')
for i in range(3):annulus(0,0,.184,3.35+i*.13,vellum,.011)
for y in [-2.853,2.284]:
 for x in [-1.114,1.114]:
  fastening(x,y,1.05+.218*y,pewter)
active=empty(-.28,-.28,1.33,a=5,rx=13,parent=layers['app'])
plate(0,0,-.186,4.05,7.97,.12,.721,graph,.046)
plate(0,0,-.076,4.106,8.015,.248,.747,pewter,.069)
plate(0,0,.075,4.10,8.012,.113,.744,chrome,.047)
plate(0,0,.145,4.02,7.97,.164,.729,gloss,.071)
plate(0,0,.24,3.764,7.722,.052,.61,ink,.021)
for sign in [-1,1]:
 for i in range(5):
  o=cyl(sign*(.696+.135*i),-4.012,-.041,.037,.021,black,.006)
  o.rotation_euler.x=pi/2
 for y in [-3.006,3.005]:box(2.061*sign,y,-.028,.036,.058,.194,black,.009)
 for y in ([1.36] if sign==1 else [.744,1.676]):
  plate(2.064*sign,y,-.04,.099,1.117 if sign==1 else .68,.147,.042,alum,.038)
box(0,-4.013,-.041,.643,.031,.14,black,.019)
box(0,-4.035,-.041,.476,.023,.055,brass,.018)
line(0,3.39,.288,1.206,.289,tarmac)
dot(.318,3.39,.307,.084,gloss)
dot(.318,3.39,.346,.047,pewter)
line(0,-3.547,.29,1.23,.051,pale,.033)
plate(0,.928,.307,3.236,3.702,.114,.302,ivory,.044)
for i,h in enumerate([.48,1.21,.888,1.604,1.187,1.96]):
 x=-1.08+.427*i
 plate(x,-.483+h*.5,.459,.254,h,.201,.107,enamel if i in [3,5] else tarmac,.043)
line(-.351,2.148,.431,1.73,.191,graph,.131)
for i in range(2):
 y=-1.652-1.004*i
 plate(0,y,.31,3.231,.836,.1,.175,char,.033)
 dot(-1.114,y,.399,.236,pale if i else enamel)
 line(.114,y+.113,.402,1.459,.105,ceramic,.086)
 line(-.16,y-.12,.402,.92,.086,vellum,.054)
active=empty(1.78,.287,2.651,a=10,rx=40,ry=-6,parent=layers['app'])
def message(w,d,r):
 points=[]
 for corner,(side,sign) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
  for i in range(12):
   a=(corner+i/11)*pi/2
   points.append((side*(w/2-r)+r*cos(a),sign*(d/2-r)+r*sin(a)))
  if corner==2:points += [(-.812,-d/2),(-1.027,-d/2-.645),(.083,-d/2)]
 return points
shape(message(3.69,2.486,.599),-.117,.424,mustard,.138)
shape(message(3.67,2.46,.602),.129,.299,enamel,.114)
for i in range(3):cyl(-.847+i*.847,.034,.313,.247,.124,ink,.051)
# A gear train. One common pitch divides each wheel and the phase of each
# follower is derived from its direction relative to the hub.
mount('automation')
plate(0,0,.211,7.21,7.21,.141,.613,char,.049)
plate(0,0,.279,7.09,7.09,.041,.56,alum,.018)
plate(0,0,.308,6.945,6.945,.051,.524,tarmac,.019)
for side in [-1,1]:
 for i in range(11):
  x=side*(3.69+i*.001)
  line(x,-.917+i*.163,.216,.251,.057,grey,.029)
 for j in range(6):
  plate(2.27+j*.17,side*2.8,.445,.083,.793,.361,.036,alum,.028)
for i in range(4):
 active=empty(a=i*90,parent=layers['automation'])
 for j in range(5):
  path([(-3.18+j*.135,3.18,.352),(-3.18+j*.135,2.554-j*.099,.352),(-1+j*.135,.374-j*.099,.352)],brass,.023)

def wheel(x,y,teeth,angle,primary=False):
 global active
 active=empty(x,y,.893,a=math.degrees(angle),parent=layers['automation'])
 rad=teeth*.13
 ring=rad-.26
 color=enamel if primary else aluminium
 cyl(0,0,-.37,ring,.312,char,.071)
 cyl(0,0,-.252,ring+.014,.09,brass if primary else chrome,.031)
 outline=[]
 for i in range(teeth):
  for k,r in [(-.5,rad-.269),(-.289,rad-.269),(-.169,rad+.24),(.169,rad+.24),(.289,rad-.269)]:
   a=(i+k)*2*pi/teeth
   outline.append((r*cos(a),r*sin(a)))
 body=shape(outline,.122,.715,color,.046)
 b.context.view_layer.objects.active=body
 for mod in list(body.modifiers):b.ops.object.modifier_apply(modifier=mod.name)
 for i in range(6 if primary else 4):
  a=i*2*pi/(6 if primary else 4)
  rad0=ring*.706
  cut(body,cyl(rad0*cos(a),rad0*sin(a),.15,ring*.137,1.3,ink,0))
 bevel(body,.012)
 annulus(0,0,.48,ring*.914,mustard if primary else pewter,.017)
 cyl(0,0,.486,ring*.489,.189,mustard if primary else alum,.041)
 cyl(0,0,.539,ring*.421,.189,pewter,.041)
 cyl(0,0,.618,ring*.355,.118,chrome,.03)
 cyl(0,0,.665,ring*.303,.107,tarmac,.023)
 cyl(0,0,.712,ring*.224,.069,alum,.023)
 r=ring*.119
 shape([(r*cos(i*pi/3),r*sin(i*pi/3)) for i in range(6)],.754,.048,ink,.01)

cx,cy=-.52,.95
wheel(cx,cy,16,0,True)
for x,y,n in [(2.38,-1.14,11),(-2.07,-2.02,9)]:
 a=math.atan2(y-cy,x-cx)
 wheel(x,y,n,a+pi+(a*16-pi)/n)

for name,obj in layers.items():
 if argv[3:] and name not in argv[3:]:continue
 for group in layers.values():
  for part in group.children_recursive:part.hide_render=group!=obj
 s.render.filepath=os.path.join(argv[2],name+'.png')
 b.ops.render.render(write_still=True)

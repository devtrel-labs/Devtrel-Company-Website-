# Render with Blender from tools/agency. Arguments are width, sample count,
# destination directory, and one of plan, build, launch.
exec(open("studio.py").read())
from builtins import abs
s.render.threads=4
out=os.path.join(argv[2],argv[3])
paper=mat('Natural white',(.75,.74,.672),.57,grain=55)
carbon=mat('Carbon',(.026,.026,.028),.43,.51,grain=44)
titanium=mat('Satin titanium',(.43,.42,.398),.24,.89,grain=66)
lemon=mat('Moulded yellow',(1,.524,.0002),.39,.07,coat=.08,grain=41)
guide=mat('Grid',(.41,.402,.375),.51)
def line(a,b,z,r=.014,m=ink):
 path([(*a,z),(*b,z)],m,r)
def rod(x,length,r,m,be=.025,sides=64,rt=None):
 if rt is None:rt=r
 verts=[]
 for j in [0,1]:
  for k in range(sides):
   t=pi*2*k/sides
   R=rt if j else r
   verts.append((x+length*(j-.5),R*cos(t),R*sin(t)))
 fs=[tuple(reversed(range(sides))),tuple(range(sides,2*sides))]
 for k in range(sides):
  a=k;c=(k+1)%sides;fs.append((a,c,c+sides,a+sides))
 return geo(verts,fs,m,be,sides>8)
def arrow(x,y,z,scale,m):
 pts=[(-.67,-.07),(.31,-.07),(.04,-.34),(.136,-.44),(.57,0),(.136,.44),(.04,.34),(.31,.07),(-.67,.07)]
 shape([(x+a*scale,y+d*scale) for a,d in pts],z,.012,m,.003)
def pencil():
 rod(1.44,6.52,.338,lemon,.028,6)
 rod(-1.84,.195,.302,chrome)
 rod(-1.96,.109,.319,black)
 rod(-3.35,2.72,.293,carbon)
 for j in range(24):
  for side in (-1,1):
   pts=[]
   for i in range(31):
    t=i/30; a=(j/24+side*t*1.65)*pi*2
    pts.append((-4.61+t*2.56,.291*cos(a),.291*sin(a)))
   path(pts,graph,.007)
 for x in [-4.67,-3.84,-3,-2.08]:
  rod(x,.077,.312,gloss,.008)
 rod(-4.805,.21,.292,alum,.013)
 for x in [-4.87,-4.81,-4.75]:rod(x,.023,.305,graph,.004)
 rod(-5.23,.65,.068,chrome,.007,64,.256)
 rod(-5.59,.122,.066,black,.006)
 rod(-5.75,.254,.038,alum,.003)
 rod(-5.93,.182,.022,graph,.002)
 rod(4.7,.224,.302,chrome)
 rod(4.873,.151,.312,black)
 rod(5.174,.46,.271,lemon,.02)
 rod(5.434,.067,.258,chrome,.011)
 rod(5.636,.357,.216,black,.026)
 rod(5.82,.048,.199,lemon,.01)
 box(4.633,-.012,.343,.198,.242,.218,titanium,.047)
 plate(3.67,-.012,.448,2.128,.28,.103,.087,chrome,.032)
 plate(3.67,-.012,.503,1.628,.175,.006,.06,black,.002)
 box(2.764,-.012,.375,.193,.24,.174,titanium,.029)
 screw(4.606,-.012,.504,.065)
 logo(-1.273,0,.298,.641,ink)
 text('0.5',1.981,0,.297,.211,ink,mono)
 for k in range(3):box(.356+.085*k,0,.296,.025,.213,.006,ink,.001)
if argv[3]=='plan':
 rig=empty(a=-16,rx=10,ry=-11)
 active=rig
 plate(0,0,-.47,9.66,11.96,.48,.581,graph,.105)
 plate(0,0,-.316,9.687,11.989,.095,.587,titanium,.031)
 plate(0,0,-.093,9.69,11.99,.381,.589,carbon,.091)
 plate(0,-.044,.11,9.18,11.46,.105,.39,graph,.032)
 for i in range(16):
  plate(0,-.174,.176+.018*i,8.798,10.854,.016,.134,paper,.003)
 plate(0,-.174,.47,8.8,10.86,.04,.135,paper,.01)
 for x in (-4.525,4.525):
  for y in (-5.66,5.64):screw(x,y,.099,.138)
 # Brass-backed sprung clamp with engraved mark.
 plate(0,5.27,.428,4.9,1.43,.522,.237,black,.065)
 plate(0,5.31,.684,4.972,1.393,.144,.244,titanium,.047)
 plate(0,4.895,.839,4.415,1.118,.208,.225,carbon,.057)
 rod(0,4.28,.207,chrome).location=(0,5.537,.954)
 for x in [-1.742,0,1.742]:
  rod(x,.682,.264,black,.043).location=(0,5.537,.954)
 for x in (-1.88,1.88):screw(x,4.793,.945,.121)
 logo(0,4.824,.946,.98,mark)
 plate(0,4.323,.691,4.23,.246,.369,.103,gloss,.055)
 plate(0,4.208,.784,3.68,.028,.064,.01,mark,.009)
 # Grid, registration marks and two linked booking screens.
 for i in range(33):
  x=-4+i*.25
  line((x,-5.04),(x,3.04),.492,.004,guide)
 for i in range(33):
  y=-5+i*.25
  line((-4,y),(4,y),.492,.004,guide)
 for x in [-4,4]:
  for y in [-5,3]:
   line((x-.11,y),(x+.11,y),.497)
   line((x,y-.11),(x,y+.11),.497)
 text('Booking flow',-3.849,3.65,.495,.661,ink)
 text('01 / 03',3.899,3.64,.495,.31,ink,bold,'RIGHT')
 for i,x in enumerate((-1.973,1.973)):
  y=.403-.43*i
  plate(x,y,.502,3.085,4.846,.011,.339,ink,.002)
  plate(x,y,.509,2.966,4.719,.01,.288,paper,.002)
  plate(x,y+2.128,.516,.664,.113,.01,.054,ink,.001)
  plate(x,y-2.139,.517,.924,.051,.012,.024,ink,.002)
  if i==0:
   text('Pick a date',x-1.192,y+1.457,.518,.45,ink)
   for r in range(4):
    for c in range(5):
     day=1+5*r+c
     u=x-1+c*.50;v=y+.814-r*.453
     if day==12:cyl(u,v,.516,.215,.008,mark,.002)
     text(str(day),u,v,.523,.27,ink,bold,'CENTER')
   for t in [-1.11,1.11]:line((x+t,y-.961),(x+t,y-.991),.517,.015)
   plate(x,y-1.493,.52,2.398,.563,.015,.228,mark,.004)
   text('Continue',x,y-1.496,.532,.282,ink,bold,'CENTER')
  else:
   cyl(x,y+.592,.53,.755,.029,ink,.006)
   cyl(x,y+.592,.548,.712,.012,mark,.004)
   path([(x+u,y+.592+v,.559) for u,v in [(-.4,.014),(-.126,-.255),(.412,.266)]],ink,.077)
   text('Confirmed',x,y-.715,.52,.428,ink,bold,'CENTER')
   plate(x,y-1.475,.52,2.398,.568,.015,.228,ink,.004)
   text('Done',x,y-1.478,.533,.284,paper,bold,'CENTER')
 # Draw a linking turn between the screens.
 path([(-1.97,-1.348,.57),(-1.97,-2.939,.57),(-.11,-2.939,.57),(-.11,-.28,.57),(.375,-.28,.57)],ink,.035)
 arrow(.14,-.28,.573,.442,ink)
 active=empty(.397,-3.801,.853,16,parent=rig)
 pencil()
 render(out,(2,-39,48),.945)
if argv[3]=='build':
 active=empty(a=5,rx=5,ry=22)
 # Deep machined bezel, edge inlay, then carbon-black working surface.
 for z,w,h,t,r,col,rounding in [
  (-.98,11.88,9.15,.54,.97,graph,.144),
  (-.662,12.22,9.42,.315,1.05,titanium,.075),
  (-.394,12.09,9.28,.286,1.01,gloss,.054),
  (-.24,12.02,9.26,.136,.97,lemon,.035),
  (-.127,12.07,9.26,.112,.991,black,.025),
  (.163,12.23,9.43,.54,1.06,carbon,.107),
  (.441,12.15,9.34,.151,1,alum,.061),
  (.535,12.08,9.26,.174,.953,gloss,.04),
  (.62,11.92,9.14,.171,.917,graph,.052),
  (.735,11.5,8.722,.09,.762,black,.026),
  (.794,11.27,8.44,.093,.641,char,.024)]:
  plate(0,0,z,w,h,t,r,col,rounding)
 plate(0,-.546,.885,11.21,7.286,.123,.57,ink,.035)
 for x in [-5.535,5.535]:
  for y in [-4.204,4.204]:screw(x,y,.716,.136)
 for j in range(3):
  x=-4.844+j*.72
  cyl(x,3.595,.859,.286,.038,ink,.01)
  cyl(x,3.595,.905,.214,.115,mark if j==0 else titanium,.035)
 text('booking.ts',-2.38,3.586,.867,.43,pale,mono)
 logo(4.707,3.582,.873,.987,mark)
 for j in range(26):
  x=-2.969+j*.237
  box(x,-4.721,.17,.122,.037,.281,ink,.018)
 for j in range(13):
  y=2.01-j*.236
  box(6.11,y,.101,.035,.113,.202,black,.018)
 # Layered slash glyph and both brackets are cast and chamfered individually.
 corner=[(-4.113,1.532),(-2.194,2.963),(-1.601,2.07),(-3.02,1.003),(-1.601,-.102),(-2.194,-.993),(-4.113,.474)]
 def raised(pts,face,trim):
  if sum(a[0]*d[1]-a[1]*d[0] for a,d in zip(pts,pts[1:]+pts[:1]))<0:pts.reverse()
  shape(pts,1.083,.24,gloss,.071)
  shape(pts,1.203,.105,trim,.015)
  shape(pts,1.445,.441,face,.069)
 for side in [-1,1]:
  raised([(side*u,y*0.885-.12) for u,y in corner],paper,titanium)
 raised([(-1.46,-1.37),(-.35,-1.37),(1.278,2.493),(.167,2.493)],lemon,brass)
 # Actual two-line syntax, with step indices and an insertion cursor.
 for i in range(2):
  text(str(i+1),-4.986,-2.158-i*.87,.978,.453,grey,mono)
  line((-4.38,-1.879),(-4.38,-3.348),.97,.009,char)
 for u,v,t,col in [
 (-3.85,-2.156,'const',yellow),(-2.37,-2.156,'slot =',pale),(-.62,-2.156,'await',yellow),(.875,-2.156,'pick()',pale),
 (-3.85,-3.068,'await',yellow),(-2.37,-3.068,'reserve(slot)',pale)]:
  text(t,u,v,.967,.544,col,mono)
 box(.825,-3.076,.96,.048,.552,.019,yellow,.002)
 render(out,(-2,-29,47),.944)
if argv[3]=='launch':
 rig=empty(a=-25,ry=-8)
 active=rig
 # Tapered injection-moulded return key, with a deep radiused lip.
 rings=[(4.33,3.24,.519),(4.61,3.24,.689),(4.694,3.281,.725),(4.74,3.369,.766),(4.73,3.53,.777),(4.707,3.689,.772),(4.164,5.634,.822),(4.072,5.971,.84),(4.007,6.132,.862),(3.895,6.269,.861),(3.771,6.348,.834),(3.588,6.381,.786),(3.392,6.381,.732),(3.18,6.381,.72)]
 verts=[];faces=[]
 for i,(w,z,r) in enumerate(rings):
  for a in range(4):
   for j in range(14):
    th=(a+j/13)*pi/2
    x=(w-r)*(1 if a in (0,3) else -1)+r*cos(th)
    y=(w-r-.63)*(1 if a in (0,1) else -1)+r*sin(th)
    verts.append((x,y,z))
  if i:
   for k in range(56):
    u=(i-1)*56+k;v=(i-1)*56+(k+1)%56
    faces.append((u,v,v+56,u+56))
 faces+=[tuple(reversed(range(56))),tuple(range((len(rings)-1)*56,len(rings)*56))]
 geo(verts,faces,lemon,0,True)
 pts=[(-2.637,-.52),(-.707,-2.352),(-.158,-1.78),(-1.081,-.926),(2.174,-.926),(2.174,1.946),(1.37,1.946),(1.37,-.115),(-1.081,-.115),(-.158,.744),(-.707,1.323)]
 shape(pts,6.419,.118,ink,.047)
 active=empty(0,-3.836,4.595,rx=74.65,parent=rig)
 logo(2.713,0,.019,1.43,ink)
 for i in range(13):
  h=.144 if i%3 else .36
  box(i*.169-3.687,0,.021,.044,h,.01,ink,.003)
 active=rig
 # Slide and central spring with a pair of brass guide posts.
 plate(0,0,3.15,8.283,6.984,.327,.523,black,.071)
 plate(0,0,2.946,7.363,6.05,.226,.407,chrome,.063)
 plate(0,0,2.734,6.237,4.814,.374,.333,graph,.063)
 cyl(0,0,2.413,1.873,.446,titanium,.091)
 cyl(0,0,2.071,1.69,.327,black,.071)
 cyl(0,0,1.003,1.308,2.058,graph,.132)
 cyl(0,0,-.749,.871,2.183,chrome,.116)
 cyl(0,0,-2.149,1.46,1.044,graph,.092)
 coil=[]
 for i in range(1001):
  f=i/1000
  theta=f*pi*2*5.57
  coil.append((1.49*cos(theta),1.49*sin(theta),2.117-4.277*f))
 path(coil,brass,.142)
 for sign in [-1,1]:
  x=2.835*sign
  cyl(x,0,2.172,.386,.801,black)
  cyl(x,0,.013,.305,3.782,chrome)
  cyl(x,0,-1.53,.467,1.326,graph)
  cyl(x,0,-.962,.5,.174,brass)
  cyl(x,0,1.813,.401,.209,graph)
 # Lower chassis and contact pins.
 for z,w,t,m in [(-4.33,6.91,1.362,carbon),(-3.66,7.73,.585,black),(-3.298,7.866,.159,lemon),(-3.072,7.885,.302,gloss),(-2.681,7.974,.535,smoke),(-2.394,7.622,.129,titanium),(-2.203,7.425,.289,carbon)]:
  plate(0,0,z,w,w-.956,t,.592,m,min(.095,t*.25))
 for i in [-1,1]:
  for d in [-1,1]:
   screw(i*3.067,d*2.498,-2.054,.253)
   box(i*3.634,d*1.663,-3.744,.838,.921,1.813,smoke,.059)
   box(i*3.827,d*1.663,-3.689,.487,.611,1.639,alum,.059)
   box(i*3.882,d*1.663,-3.699,.484,.34,.405,ink,.036)
   box(i*2.669,d*3.096,-3.922,.934,.712,1.187,graph,.072)
   box(i*2.669,d*3.456,-3.922,.536,.143,.833,brass,.032)
  for n in range(8):
   box((n-3.5)*.343,i*3.023,-4.426,.179,.198,.8,ink,.015)
  plate(0,i*2.636,-1.921,3.609,.487,.394,.169,smoke,.044)
  box(0,i*2.638,-1.721,2.451,.202,.032,brass,.01)
  box(i*1.933,-1.453,-5.947,.522,.296,1.955,brass,.063)
  box(i*1.933,-1.453,-6.994,.355,.228,.322,brass,.048)
 cyl(0,0,-5.521,1.031,1.348,gloss,.081)
 render(out,(1,-38,30),.946)

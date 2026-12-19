exec(open('studio.py').read())
rig=empty(a=-2,rx=0,ry=-8)
active=empty(.0,0,0,-43,parent=rig)
ruler=plate(0,0,0,16.6,3.71,.49,.21,coal,0)
cut(ruler,cyl(-7.61,.09,0,.29,1,ink,0))
cut(ruler,plate(.29,-.70,.235,15.65,.75,.12,.25,ink,0))
bevel(ruler,.048)
plate(.29,-.695,.194,15.57,.663,.037,.208,gloss)
plate(.29,-.685,.217,15.01,.061,.027,.014,mark)
box(.0,1.44,.25,16.56,.6,.013,yellow,.002)
box(.0,-1.81,.172,16.50,.094,.14,alum,.009)
text("DEVTREL", -6.78,-.048,.247,.35,pale,mono)
text("SCALE   1 / 100", 2.22,-.047,.25,.25,pale,mono)
logo(7.39,.047,.254,.99,mark)
for i in range(151):
 x=-7.50+.1*i
 depth=.18 if i%5 else .30 if i%10 else .516
 box(x,1.731-depth/2,.26,.019 if i%5 else .032,depth,.006,ink,0)
 if i%10==0:text(str(i//10),x,.845,.259,.39,pale,mono,'CENTER')
 depth=.14 if i%5 else .29
 box(x,-1.737+depth/2,.26,.015 if i%5 else .032,depth,.006,grey,0)
# pencil along screen diagonal
active=empty(.13,.05,1.08,46,0,0,parent=rig)
def part(x,length,r,m,be=.025,sides=96,rt=None):
 if rt is None:rt=r
 verts=[]
 for j in [0,1]:
  for k in range(sides):
   t=pi*2*(k)/sides
   R=rt if j else r
   verts.append((x+length*(j-.5),R*cos(t),R*sin(t)))
 fs=[tuple(reversed(range(sides))),tuple(range(sides,2*sides))]
 for k in range(sides):
  a=k;c=(k+1)%sides;fs.append((a,c,c+sides,a+sides))
 return geo(verts,fs,m,be,sides>8)
part(2.6,8.94,.774,black,.075,6)
part(-1.99,.37,.72,brass)
part(-2.12,.14,.743,coal)
part(-4.72,4.98,.715,char)
for j in range(30):
 for way in [1,-1]:
  def kn(t):
   a=(j/30+way*t*.90)*pi*2
   return (-6.97+t*4.55,.711*cos(a),.711*sin(a))
  path([kn(i/96) for i in range(97)],graph,.016)
for x in [-7.1,-6.12,-4.7,-3.28,-2.3]:
 part(x,.14,.734,gloss)
part(-7.40,.49,.697,alum,.018)
for x in [-7.54,-7.36,-7.22]:part(x,.03,.707,ink,.004)
part(-8.24,1.31,.155,chrome,.013,96,.629)
part(-8.93,.195,.145,gloss)
part(-9.22,.487,.095,chrome)
part(-9.51,.23,.047,graph,.012,48,.059)
part(7.2,.53,.72,alum,.04)
part(7.51,.08,.697,coal)
part(8.16,1.18,.639,yellow,.042)
part(8.76,.14,.621,gloss)
part(9.13,.65,.533,chrome,.04)
part(9.47,.25,.56,black,.062)
part(9.605,.03,.49,sun,.018)
# clip mounted near butt
box(6.97,-.14,.790,.47,.62,.417,alum,.075)
plate(5.52,-.14,1.006,3.46,.549,.196,.21,chrome,.058)
plate(5.52,-.14,1.105,2.89,.285,.009,.1,char,.003)
box(4.18,-.14,.815,.33,.506,.295,alum,.083)
screw(6.73,-.14,1.113,.109)
logo(-.94,.0,.674,1.09,mark)
text("Devtrel",.0,.0,.675,.70,pale)
text("0.5",2.89,.0,.674,.33,mark,mono)
render('drafting',(3,-16,49),.941)

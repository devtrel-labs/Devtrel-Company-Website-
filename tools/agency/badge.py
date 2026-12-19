exec(open('studio.py').read())
rig=empty(a=-14,rx=3,ry=-10)
active=empty(parent=rig)
def layer(width,height,z,thickness,rad,m,bev=.025):
 shell=plate(0,0,z,width,height,thickness,rad,m,0)
 cut(shell,plate(0,2.70,0,1.56,.50,2,.21,m,0))
 bevel(shell,bev)
 return shell
layer(10,6.63,-.20,.22,.53,coal,.054)
layer(10.08,6.69,-.042,.149,.59,sun,.034)
layer(10.1,6.7,.132,.201,.6,black,.055)
layer(9.84,6.4,.239,.043,.46,char,.016)
layer(9.74,6.30,.274,.045,.43,graph,.012)
# top identification
logo(-2.37,.13,.300,3.98,mark)
text('Devtrel',.11,.17,.302,1.34,pale)
text('STUDIO',-4.34,2.615,.306,.234,pale,mono)
text('ACCESS',4.34,2.615,.306,.234,pale,mono,'RIGHT')
box(0,-1.574,.304,8.72,.019,.006,grey,0)
text('TEAM PASS',-4.34,-2.31,.306,.55,pale,mono)
for v,w in enumerate([1,1,3,2,1,2,3,3,1,2,3,1,1,3,3,2,2,1,1,1,3,2,2,1,3,2,1,1,3,1,3,2]):
 box(1.488+v*.091,-2.304,.306,.021*w,.711,.003,mark,0)
# stitching
for j in [-1,1]:
 for i in range(22):
  box(j*4.67,-2.651+.249*i,.306,.021,.135,.018,char,.005)
for a in [-1]:
 for i in range(4):
  radius=.48+.12*i
  t0=-.716+a*.04
  path([(3.57+radius*cos(t0+j*.068),1.73+radius*sin(t0+j*.068),.307) for j in range(22)],mark,.031)

# chrome-clad eyelet
eyelet=plate(0,2.70,.219,1.91,.761,.27,.34,alum,0)
cut(eyelet,plate(0,2.70,0,1.53,.46,2,.208,coal,0))
bevel(eyelet,.032)
# continuous folded leather tab
nylon=mat('Strap',(.013,.013,.016),.455,grain=68)
cord=mat('Cord',(.01,.01,.012),.38,grain=50)
def ribbon(pts,width,thick,m,bev=.018):
 vs=[]
 for i,(x,y,z) in enumerate(pts):
  a=Vector(pts[max(0,i-1)])
  b=Vector(pts[min(len(pts)-1,i+1)])
  diff=(b-a).normalized()
  lat=diff.cross(Vector((0,0,1))).normalized()
  if not lat.length:lat=Vector((1,0,0))
  perp=lat.cross(diff).normalized()
  origin=Vector((x,y,z))
  for t1,t2 in [(-1,-1),(1,-1),(1,1),(-1,1)]:
   vs.append(origin+lat*t1*width*.5+perp*t2*thick*.5)
 fs=[]
 for i in range(len(pts)-1):
  for j in range(4):
   a=i*4+j;d=i*4+(j+1)%4
   fs.append((a,a+4,d+4,d))
 N=len(vs)
 fs.extend([(0,1,2,3),(N-1,N-2,N-3,N-4)])
 return geo(vs,fs,m,bev)
plate(0,3.543,.454,1.133,1.815,.165,.17,nylon,.045)
plate(0,3.554,-.41,1.133,1.852,.16,.15,nylon,.045)
box(0,2.737,.025,1.07,.182,.882,black,.049)
for i in range(20):
 box(0,2.798+i*.072,.525,1.09,.026,.031,cord,.011)
plate(0,4.098,.023,1.382,.721,1.145,.125,alum,.104)
plate(0,4.084,.571,1.21,.529,.069,.067,char,.028)
screw(0,4.09,.608,.18)
# Woven single continuous loop
def pos(t):
 phi=t*2*pi
 x=-.49*(1-cos(phi))+1.85*sin(phi)
 y=4.11+2.95*(1-cos(phi))
 z=-.07+.485*sin(phi)+.16*(1-cos(phi))
 return (x,y,z)
pts=[pos(i/168) for i in range(169)]
ribbon(pts,1.09,.12,nylon)
for j in range(-8,9):
 t=j/16
 cv=[]
 for i in range(169):
  p=Vector(pts[i])
  v=(Vector(pts[min(168,i+1)])-Vector(pts[max(0,i-1)])).normalized()
  lat=v.cross(Vector((0,0,1))).normalized()
  cv.append(p+lat*t+Vector((0,0,.055)))
 path(cv,cord if j not in [-7,7] else grey,.017 if j not in [-7,7] else .011)
render('badge',(7,-29,55),.93)

# A removable check of two-tone anodised aluminum on a grooved inspection dial
exec(open('studio.py').read())
active=empty(a=-12,ry=19,rx=-5)
def disk(z,r,d,m,b=.05):
 o=cyl(0,0,z,r,d,m,b)
 return o
disk(-.83,4.42,.58,coal,.19)
disk(-.6,4.46,.14,alum)
disk(-.44,4.45,.19,yellow)
disk(-.12,4.5,.54,graph,.115)
disk(.13,4.48,.13,chrome)
disk(.22,4.45,.14,graph)
disk(.31,4.26,.13,black)
disk(.38,3.73,.08,gold)
disk(.43,3.69,.12,coal)
disk(.49,3.46,.07,ink)
disk(.53,3.38,.13,black)
for i in range(135):
 a=i*2*pi/135
 o=box(0,0,0,.029,.116 if i%5 else .28,.008,grey if i%5 else yellow,0)
 o.location=(4.022*sin(a),4.022*cos(a),.38);o.rotation_euler.z=-a
 o=box(0,0,0,.098,.135,.32,char,.02)
 o.location=(4.454*sin(a),4.454*cos(a),-.131);o.rotation_euler.z=-a
for i in range(4):
 a=i*pi*.5+pi*.25
 screw(3.99*sin(a),3.99*cos(a),.385,.17)
pts=[(-3.01,-.13),(-2.14,.85),(-.83,-.21),(1.92,2.76),(2.89,1.83),(-.67,-2.08)]
def tick(z,h,m,r,k):
 shape([(x*k,(y-.13)*k) for x,y in reversed(pts)],z,h,m,r)
tick(.91,.66,alum,.09,1.04)
tick(1.22,.13,chrome,.055,1.03)
tick(1.35,.22,gold,.05,1)
tick(1.55,.39,sun,.11,1)
logo(0,-2.714,.611,.69,mark)
active=None
render(argv[2],(1,-33,53),.94)


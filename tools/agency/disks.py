exec(open('studio.py').read())
rig=empty(a=-10,rx=-1,ry=-11)
active=empty()
def disk(i,x,y,a):
 global active
 active=empty(x,y,i*.589,a,parent=rig)
 outline=[(-4.5,-4.7),(4.5,-4.7),(4.5,3.85),(3.67,4.7),(-4.5,4.7)]
 for height,h in [(-.108,.208),(.108,.208)]:
  shell=shape(outline,height,h,coal if i==2 else abs,0)
  for j in [-1,1]:
   cut(shell,plate(j*4.09,-3.89,0,.46,.88,.9,.038,coal,0))
  if height>0:
   cut(shell,plate(.025,3.2,.34,6.18,3.5,.45,.13,coal,0))
   cut(shell,plate(0,-1.7,.315,6.95,5.88,.31,.12,coal,0))
  bevel(shell,.039)
 for j in [-1,1]:
  box(j*4.14,-2.25,.224,.51,.083,.033,gloss,.006)
  screw(j*4.09,-3.07,.218,.125)
  for k in range(5):
   box(j*4.07,-.95+k*.175,.22,.52,.086,.038,abs,.014)
  for k in range(2):
   y0=3.5-k*.42
   cyl(j*3.72,y0,.216,.114,.015,gloss,.004)
   cyl(j*3.72,y0,.226,.069,.016,ink,.006)
 plate(-4.09,-4.01,-.065,.48,.63,.06,.035,char,.016)
 box(-4.09,-3.79,-.02,.32,.052,.05,coal,.007)
 if i==2:text("HD",3.61,1.97,.229,.37,grey)
 shape([(-4.16,3.8),(-3.63,3.8),(-3.895,4.285)],.222,.019,black,.007)
 plate(.02,3.07,.129,5.97,3.065,.019,.1,gloss)
 plate(-.91,3.13,.162,1.27,2.72,.081,.11,ink)
 plate(1.57,3.16,.158,1.26,2.68,.067,.1,coal)
 gate=plate(.36,3.21,.23,4.58,3.104,.062,.106,brass if i==2 else alum,0)
 cut(gate,plate(1.56,3.272,.27,1.07,2.527,.365,.094,graph,0))
 bevel(gate,.024)
 box(.36,4.762,.03,4.51,.041,.43,brass if i==2 else alum,.014)
 for v in range(9):
  box(-1.48+v*.073,3.214,.262,.021,2.25,.009,gold if i==2 else chrome,.002)
 text("1.44",-.61,2.38,.267,.414,ink)
 text("MB",.362,2.362,.268,.177,ink,mono)
 plate(0,-1.7,.172,6.845,5.74,.017,.071,ink)
 label=yellow if i==2 else black
 contrast=ink if i==2 else mark
 plate(0,-1.72,.189,6.68,5.52,.025,.072,label)
 z=.204
 logo(-1.79,-.41,z,2.31,contrast)
 text('Devtrel',.043,-.633,z,1.00,contrast)
 for v in range(3):
  box(0,-1.50-v*.59,z,6.02,.016,.003,contrast,0)
 text("QA", -3.0,-3.55,z,.86,contrast)
 text("RELEASE CHECKS", -2.98,-4.03,z,.17,contrast,mono)
 for v,w in enumerate([1,1,3,2,1,2,3,3,1,2,3,1,1,3,3,2,2,1,1,1,3,2,2,1,3,2,1,1,3]):
  box(.463+v*.087,-3.53,z,.019*w,.556,.003,contrast,0)
 text('DT / 0'+str(3-i),2.955,-4.019,z,.187,contrast,mono,"RIGHT")
disk(0,-1.85,1.65,31)
disk(1,1.95,1.02,-17)
disk(2,-.06,-1.42,9)
render(argv[2],(7,-23,52),.925)

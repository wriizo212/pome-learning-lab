# x right, y up, z towards the road. One unit is about 1.6 m.
GOLD=dict(sun=(-.78,.36,.42),power=5.8,sky=.21,mist=.0032,cloudlight=2.2,cloud=.6,cloudcol=(1.,.72,.50),ev=.15)
SHOTS=dict(
 loji=dict(world='plant',cam=(3.1,2.35,9.0),look=(-1.15,1.8,0),lens=31,focus=(-1.4,1.5,1.4),f=8,**GOLD),
 lebar=dict(world='plant',cam=(-6.9,1.6,7.0),look=(-3.3,2.1,0),lens=19.5,focus=(-1.4,1.5,1.4),f=5.6,aspect=2.4,**GOLD),
 pekerja=dict(world='plant',cam=(-.55,1.0,3.5),look=(1.25,.86,2.55),lens=40,focus=(1.05,.95,2.6),f=2.8,hide=(80,81,82,83,84,85,86,87,186,187,188),**GOLD),
 kru=dict(world='plant',cam=(-1.0,1.05,3.75),look=(.5,.93,2.35),lens=28,focus=(1.05,.95,2.6),f=2.8,aspect=2.4,hide=(80,81,82,83,84,85,86,87,186,187,188),**GOLD),
 senja=dict(world='plant',cam=(3.1,2.35,9.0),look=(-1.15,1.8,0),lens=31,focus=(-1.4,1.5,1.4),f=5.6,sun=(-.9,.07,-.35),power=.6,warm=(1.,.5,.3),sky=.17,mist=.006,cloudlight=.9,cloud=.6,cloudcol=(1.,.5,.42),lamps=5.,ev=.75,posts=((-5.6,2.3,3.2),(-2.6,2.3,3.4),(.4,2.3,3.4),(3.6,2.3,3.4))),
 kolam=dict(world='ponds',cam=(8.0,3.1,8.4),look=(-.6,.5,-1.3),lens=27,focus=(1.4,.6,0),f=8,reach=22,blades=70000,**{**GOLD,'mist':.0045}),
)

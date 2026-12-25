"""Original counting mill and three connected exhibit bays, registered to a 1000 × 500 playfield.
Render one: blender -b -P scripts/render-counting-gallery.py -- mill"""
import math
import sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts/lib'))
import bpy
from blender_toys import block, beam, cone, rock, clear, render, finish

out = ROOT / 'public/games/toy-machines'
out.mkdir(parents=True, exist_ok=True)
ink, teal, brass = '274A53','24958E','DDAC51'
wood, maple, paper = '955D40','D79B61','FFE7B4'
red, blue = 'C55E45','588999'
elevation=math.radians(18)


def box(x,y,z,w,d,h,color,r=.05):
    return block((x,y,z),(w,d,h),color,r)


def rod(a,b,r,color):
    return beam(a,b,r,color,24)


def disc(x,y,z,r,depth,color):
    return rod((x,y,z),(x,y-depth,z),r,color)


def arch(x,y,z,r,color,thick):
    for i in range(16):
        a,b=i*math.pi/16,(i+1)*math.pi/16
        rod((x+r*math.cos(a),y,z+r*math.sin(a)),
            (x+r*math.cos(b),y,z+r*math.sin(b)),thick,color)


def mill():
    # Timber workshop with high windows, storage drawers and a long enamel workbench.
    box(0,3.6,3.2,18,.4,10,'B5CEC1')
    # Ceiling beam above the windows and a deep bench front fill the 2:1 frame.
    box(0,3.2,6.05,18,.7,.34,wood)
    for x in [-6.0,-1.7,2.6,6.9]: box(x-2.15,3.1,5.62,.26,.6,.62,maple)
    box(0,.05,-1.45,17,3.9,3.1,'7E4C35')
    for i in range(9): box(-7.6+i*1.9,-1.95,-1.25,1.72,.14,1.55,wood,.08)
    for x in [-6.0,-1.7,2.6,6.9]:
        box(x,3.30,3.4,3.85,.22,3.30,wood)
        box(x,3.15,3.4,3.59,.16,3.02,'B7DCDB')
        box(x,3,3.4,.12,.12,3.05,paper)
        box(x,3,3.6,3.6,.12,.12,paper)
        box(x,2.95,1.8,3.95,.63,.17,maple)
    box(0,0,.22,17,4,.36,wood,.11)
    for i in range(27):
        box(-8.2+i*.63,0,.46,.61,4.05,.2,maple if i%3 else 'D0A372',.03)
    # Main cast-iron cheek supporting the return wheel and the hopper.
    for x in [-6.8,-4.65]:
        box(x,0,.81,.63,1.72,.51,ink,.12)
        box(x,0,1.86,.41,.9,2.0,teal)
    box(-5.72,.1,2.8,2.75,1.48,.46,teal,.15)
    box(-5.76,.05,3.23,1.18,.98,.48,ink,.12)
    cone((-5.76,.05,3.89),.55,.99,.93,brass,32)
    cone((-5.76,.05,4.40),1.04,1.04,.15,teal,32)
    cone((-5.76,.05,4.49),.83,.82,.04,ink,32)
    for i in range(3):
        cone((-5.88+i*.03,.03,4.52+i*.067),.36,.36,.055,brass,48)
    # Connecting throat, riveting, and the small pinion behind the driving crank.
    box(-4.82,0,3.69,1.77,.53,.18,teal)
    for y in [-.32,.32]: rod((-5.62,y,3.76),(-3.83,y,3.76),.07,brass)
    box(-5.7,.12,2.06,2.3,.52,1.12,teal,.24)
    for x in [-6.58,-4.78]:
        for z in [1.78,2.33]: disc(x,-.16,z,.075,.08,brass)
    disc(-4.63,-.3,2.68,.41,.19,ink)
    disc(-4.63,-.52,2.68,.32,.1,brass)
    for i in range(6):
        a=i*math.tau/6
        disc(-4.63+.22*math.cos(a),-.63,2.68+.22*math.sin(a),.054,.04,ink)
    for j in range(4):
        box(-2.1+j*.32,2.78,2.02,.24,.32,.43,[teal,blue,red,brass][j])
    # The drums sit on the rear posts of the coin box, leaving the rail entrance clear.
    for x in [4.4,6.52]:
        box(x,.75,2.49,.16,.27,1.95,ink)
    box(5.45,.74,3.52,2.75,.53,1.16,teal,.14)
    box(5.45,.42,3.52,2.47,.15,.90,brass,.08)
    box(5.45,.31,3.52,2.27,.12,.74,ink,.07)
    for x in [4.22,6.68]:
        for z in [3.13,3.92]: disc(x,.44,z,.035,.04,paper)
    # Coin rail projected from (267,104) through (542,175) to (744,225).
    left=(-3.8,0,3.68); right=(3.93,0,1.64)
    for y in [-.19,.35]:
        rod((left[0],y,left[2]),(right[0],y,right[2]),.085,brass)
    for t in [.05,.36,.62,.92]:
        x=left[0]+t*(right[0]-left[0]); z=left[2]+t*(right[2]-left[2])
        box(x,.19,(z+.60)/2,.21,.38,z-.60,teal)
        box(x,.19,.64,.65,.65,.15,ink)
        disc(x,-.05,z-.15,.09,.08,brass)
    rod((-4.65,0,3.68),left,.11,brass)
    # Stop-gate bearing and collection chest. The ten sockets are positioned live.
    disc(.64,-.27,2.40,.19,.20,teal)
    box(4.48,-.1,1.09,4.64,1.73,1.12,teal,.16)
    box(4.48,-.12,1.71,4.78,1.86,.15,brass)
    box(4.48,-.12,1.80,3.97,1.39,.06,ink)
    for x in [2.23,6.73]: box(x,-.99,1.12,.13,.11,1.08,brass)
    box(-.55,-1.45,.4,2.65,1.00,.28,wood)
    for x in [-.98,-.57,-.16]:
        cone((x,-1.41,.62),.22,.22,.12,brass)
    render(out/'counting-mill.png',(1600,800),(0,0,2.2),16,sky='D1E5D8',elevation=elevation)


def gallery():
    # A repeating three-bay architectural strip, with a clear, raised plinth in each bay.
    box(0,2.3,3.4,18,.4,9,'C8AB7E')
    # Cornice and plinth keep repeating every third of the strip, like the bays.
    box(0,2.0,5.35,18,.5,.3,wood)
    box(0,1.98,5.62,18,.36,.14,brass)
    box(0,.1,-1.5,18,3.9,3.1,'7E4C35')
    for i in range(18): box(-7.5+i*8/9,-1.9,-1.15,.76,.14,1.3,wood,.08)
    box(0,.2,.16,18,4,.44,wood)
    for i in range(32):
        box(-7.75+i*.50,.3,.43,.48,4.0,.15,'C5986A' if i%4 else 'B98B60',.023)
    for j,x in enumerate([-16/3,0,16/3]):
        lining=['376F79','8B624D','567663'][j]
        box(x,1.96,2.52,4.84,.41,4.08,lining,.26)
        box(x,1.70,2.44,4.32,.15,3.60,lining,.24)
        arch(x,1.50,2.78,1.85,brass,.07)
        for dx in [-1.84,1.84]:
            box(x+dx,1.50,1.80,.14,.18,2.03,brass)
        for k in range(5):
            a=(k+1)*math.pi/6
            disc(x+math.cos(a)*1.62,1.50,2.8+math.sin(a)*1.62,.055,.08,paper)
        for dx in [-2.51,2.51]:
            box(x+dx,1.31,2.55,.23,.65,4.13,maple)
            for z in [.67,3.94,4.20]: box(x+dx,1.31,z,.38,.83,.16,brass)
        for rad,z,h,color in [(1.42,.61,.20,wood),(1.15,.92,.48,teal),(1.43,1.23,.18,brass),(1.36,1.35,.10,paper)]:
            cone((x,.16,z),rad,rad,h,color,48)
        for dx in [-2.04,2.04]:
            disc(x+dx,1.35,3.0,.15,.17,ink)
            rod((x+dx,1.3,2.95),(x+dx,.99,2.96),.055,brass)
            cone((x+dx,.92,3.18),.1,.16,.33,paper)
            cone((x+dx,.92,3.38),.19,.07,.08,brass)
    for y in [-1.39,-1.63]:
        box(0,y,.62,17,.10,.1,ink)
    render(out/'discovery-gallery.png',(1600,800),(0,0,2.2),16,sky='E6D5AC',elevation=elevation)


def wheel():
    disc(0,.16,0,.88,.17,ink)
    disc(0,-.02,0,.81,.12,brass)
    disc(0,-.15,0,.66,.09,teal)
    for i in range(8):
        a=i*math.tau/8
        x,z=math.cos(a),math.sin(a)
        disc(x*.46,-.25,z*.46,.14,.055,ink)
        disc(x*.7,-.21,z*.7,.043,.055,paper)
    disc(0,-.24,0,.20,.16,brass)
    rod((.13,-.42,0),(.68,-.42,0),.079,paper)
    disc(.68,-.40,0,.135,.28,red)
    render(out/'mill-wheel.png',(260,260),(0,0,0),1.98,elevation=.065)



def optical_ring(radius,inner,y,depth,color):
    # Hollow machined tube. Preserve a genuine opening for the live magnified view.
    sides=96
    vertices=[]
    for r,yy in [(radius,y),(inner,y),(inner,y+depth),(radius,y+depth)]:
        for i in range(sides):
            a=i*math.tau/sides
            vertices.append((r*math.cos(a),yy,.12+r*math.sin(a)))
    faces=[]
    for row in range(4):
        for i in range(sides):
            j=(i+1)%sides
            faces.append((row*sides+i,row*sides+j,((row+1)%4)*sides+j,((row+1)%4)*sides+i))
    mesh=bpy.data.meshes.new("Lathed brass")
    mesh.from_pydata(vertices,[],faces)
    obj=bpy.data.objects.new("Optical bezel",mesh)
    bpy.context.collection.objects.link(obj)
    finish(obj,color,.024)


def camera():
    for x in [-1.4,1.4]:
        rod((x*.76,.22,-1.06),(x,.22,-1.93),.12,brass)
        disc(x,.42,-2.03,.28,.51,ink)
        disc(x,-.10,-2.03,.17,.07,brass)
    box(0,.10,-1.89,3.47,.73,.24,teal)
    optical_ring(2.03,1.755,.12,.48,ink)
    optical_ring(2.00,1.88,-.02,.20,brass)
    optical_ring(1.90,1.754,-.10,.21,teal)
    optical_ring(1.80,1.746,-.15,.12,brass)
    for i in range(28):
        a=i*math.tau/28
        grip=box(2.02*math.sin(a),.08,.12+2.02*math.cos(a),.14,.29,.12,ink,.035)
        grip.rotation_euler.y=a
    for i in range(8):
        a=(i+.5)*math.tau/8
        disc(1.95*math.cos(a),-.038,.12+1.95*math.sin(a),.045,.06,paper)
    box(1.68,.18,1.73,.59,.33,.32,teal)
    box(1.68,.15,1.97,.37,.32,.21,red,.09)
    render(out/'gallery-camera.png',(580,462),(0,0,0),580/75,elevation=0)


picked=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
for model in [mill,gallery,wheel,camera]:
    if picked and model.__name__ not in picked: continue

    clear()
    model()

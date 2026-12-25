"""Two original toy theatres. The live mechanisms share this orthographic projection."""
import sys
import math
from pathlib import Path
import bpy

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts" / "lib"))
from blender_toys import block, beam, cone, rock, render, clear

navy, steel, mint = "214B5C", "527C85", "209C98"
gold, honey, wood = "F2BA49", "D79553", "9C5F37"
cream, ivory, red = "FFE8B9", "F6F5DC", "CF654F"
out = ROOT / "public/games/toy-machines"
out.mkdir(parents=True, exist_ok=True)


def box(x,y,z,w,d,h,c,b=.06):
    return block((x,y,z),(w,d,h),c,b)


def rod(x,y,z,xx,yy,zz,r,c):
    return beam((x,y,z),(xx,yy,zz),r,c)


def house(x,y,w,d,h,wall,roof):
    box(x,y,h/2,w,d,h,wall)
    for side in [-1,1]:
        tile=box(x+side*w*.25,y,h+.20,w*.62,d+.32,.22,roof)
        tile.rotation_euler.y=side*.38
    for k in [-.26,.25]:
        box(x+k*w,y-d/2-.03,h*.62,.24,.07,.38,navy)


def dock(two_wagons=False):
    box(0,3,-.47,48,33,.6,"57B6C5")
    for i in range(30):
        x=(i*3.71)%26-13
        y=(i*2.13)%13-4
        box(x,y,-.142,.25+(i%4)*.16,.042,.025,"9CDBD9",.015)
    for x,y,s in [(-9,10,3),(-4,12,3.8),(2,13,4),(8,11,3.3)]:
        rock((x,y,-.6),(s*1.7,s,s*.8),"86B9A0",2)
    box(0,7.55,-.02,20,3.15,.46,"B49B75")
    box(0,6.04,.18,20,.22,.17,cream)
    for i in range(16):
        box(-9.5+i*1.25,5.92,-.02,.12,.13,.62,wood)
    for x,y in [(-7,5.7),(-4,7.3),(1,7.2),(4,6.4)]:
        rod(x,y,.26,x,y,1.35,.10,wood)
        rock((x,y,1.51),(.71,.60,.87),"679780",2)
    for i in range(6):
        house(-7+i*2.9,7.3+(i%2),1.4,1.35,1.1+(i%3)*.16,cream,[mint,red,steel][i%3])
    cone((6,6.6,1.15),.47,.31,2.3,ivory)
    cone((6,6.6,1.65),.385,.36,.32,red)
    cone((6,6.6,2.45),.43,.43,.36,navy)
    cone((6,6.6,2.79),.55,.025,.36,red)
    box(0,-.05,.25,15.6,3.5,.42,wood)
    for i in range(42):
        box(-7.7+i*.375,-.05,.5,.35,3.52,.15,"DCA971" if i%3 else "CE965D",.024)
    for x in [-7.55,7.55]:
        for y in [-1.65,1.43]:
            cone((x,y,.14),.23,.23,1.3,wood)
            cone((x,y,.79),.25,.25,.12,cream)
    for x in [-7,7]:
        box(x,.8,.69,.85,.97,.25,navy)
        box(x,.8,2.73,.44,.54,4.0,mint)
        rod(x,.78,3.35,x+(-1 if x>0 else 1)*1.28,.78,4.6,.13,mint)
        for z in [1.12,4.55]: box(x,.8,z,.56,.65,.19,gold)
    for z in [4.27,4.94]:
        box(0,.72,z,14.65,.55,.20,navy)
    for i in range(14):
        rod(-7+i,.71,4.34 if i%2==0 else 4.87,-6+i,.71,4.87 if i%2==0 else 4.34,.105,gold)
    box(0,.72,5.07,14.65,.66,.13,mint)
    x,y=-3.6,3.15
    rock((x,y,.02),(1.3,.48,.38),navy,2)
    box(x,y,.25,1.89,.65,.12,cream)
    box(x+.27,y,.57,.64,.53,.53,ivory)
    box(x+.27,y-.28,.64,.45,.06,.18,steel)
    box(x+.27,y,.89,.86,.77,.11,red)
    for xx in [-.55,-.18]: box(x+xx,y,.43,.29,.36,.30,honey)
    for xx in [-6.55,6.52]:
        cone((xx,-1.33,.75),.14,.13,.33,navy)
        cone((xx,-1.33,.94),.21,.21,.10,gold)
    # Wooden loading rollers at the left and individual wagons on the dock rail.
    for x in [-6.45,-6.15,-5.85,-5.55,-5.25]:
        rod(x,-.73,.76,x,.65,.76,.13,steel)
    for y in [-.70,.38]: box(1.69,y,.66,9.6,.13,.12,navy)
    for x in ([-2.3,5.3] if two_wagons else [-2.3,1.5,5.3]):
        for xx in [x-.83,x+.83]:
            rod(xx,-.97,.76,xx,-.63,.76,.20,navy)
        box(x,-.04,.90,2.69,1.83,.22,steel)
        for y in [-.91,.84]: box(x,y,1.10,2.68,.15,.34,mint)
        for xx in [x-1.28,x+1.28]: box(xx,-.04,1.12,.16,1.8,.38,gold)
    render(out/("quay-two.png" if two_wagons else "quay.png"),(1600,800),(0,0,1.65),16,sky="BCE7E6",elevation=math.radians(22))


def printshop():
    box(0,6,3,22,.32,10,"95BEB6")
    for x in [-6,-1.9,2.2,6.3]:
        box(x,5.75,3.5,3.65,.24,3.2,cream)
        box(x,5.59,3.5,3.34,.14,2.93,"A2D9DD")
        box(x,5.44,3.5,.13,.15,2.96,ivory)
        box(x,5.44,3.65,3.34,.15,.13,ivory)
        box(x,5.48,1.83,3.9,.65,.19,honey)
    box(0,1,-.18,24,14,.40,"866142")
    for i in range(17):
        box(-8+i,-.1,.19,.975,5.55,.43,"CE935A" if i%3 else "DFA76B",.04)
    box(0,-2.88,-.1,17,.25,.54,wood)
    # Machined base, back legs and crosshead. The turret and ram enter from the front.
    box(.25,.1,.68,5.6,2.35,.50,navy,.18)
    box(.25,.1,1.01,5.2,2.00,.19,mint,.08)
    for x in [-1.77,2.27]:
        box(x,.85,2.65,.48,.67,3.32,mint,.16)
        box(x,.85,1.46,.70,.87,.45,navy)
        box(x,.85,4.11,.68,.80,.26,gold)
    box(.25,.85,4.42,4.71,.95,.61,mint,.22)
    for x in [-1.77,2.27]:
        rod(x,.30,4.41,x,.20,4.41,.13,gold)
    box(.25,-.18,1.27,3.55,1.54,.27,steel)
    box(.25,-.20,1.46,3.25,1.35,.13,ivory)
    for i in range(5):
        box(5.44+.02*(i%2),-.16,.56+i*.092,2.43,2.0,.09,cream if i%2 else ivory,.035)
    for x in [3.65,6.9]:
        rod(x,.35,.89,x,-.66,.89,.21,mint)
    # Return springs and drive shaft connect the lever to the crosshead.
    for x in [-1.77,2.27]:
        for z in [2.0,2.15,2.30,2.45,2.60,2.75]:
            cone((x,.85,z),.30,.30,.065,steel)
    rod(.25,.17,3.85,.25,.17,4.4,.25,steel)
    rod(2.14,-.50,3.30,2.14,.91,3.30,.19,navy)
    # A slanted specimen stand and two brass clamps for the lesson sheet.
    panel=box(-4.95,.58,2.21,3.05,.30,2.80,wood,.11)
    panel.rotation_euler.x=-.10
    page=box(-4.95,.36,2.21,2.83,.11,2.56,ivory,.055)
    page.rotation_euler.x=-.10
    for x in [-5.86,-4.03]:
        box(x,.38,3.51,.34,.32,.27,gold)
        box(x,.69,.85,.34,.65,.95,wood)
    for j in range(3):
        box(-6.6+j*.48,2.8,.91,.34,.85,1.12,[mint,red,gold][j])
    for x in [4.5,5.25,6.0]:
        cone((x,2.8,.82),.25,.31,.76,["497A90","D58755","547E65"][int((x-4.5)/.75)])
        cone((x,2.8,1.26),.32,.32,.13,navy)
    render(out/"press.png",(1600,800),(0,0,1.65),16,sky="CBE4DC",elevation=math.radians(22))



def carriage():
    for x in [-.47,.47]:
        for y in [-.18,.23]:
            rod(x,y-.075,.32,x,y+.075,.32,.225,navy)
            rod(x,y-.09,.32,x,y-.10,.32,.105,steel)
    box(0,0,-.01,1.62,.83,.56,gold,.13)
    box(-.18,-.45,-.01,.85,.09,.37,mint)
    for x in [-.43,-.20,.03]: box(x,-.505,0,.085,.04,.21,cream,.02)
    for x in [-.65,.64]:
        for z in [-.17,.18]: rod(x,-.41,z,x,-.47,z,.048,navy)
    for x in [-.21,.21]: box(x,0,-.39,.15,.36,.39,steel)
    rod(-.35,-.04,-.52,.35,-.04,-.52,.15,navy)
    render(out/"carriage.png",(256,204),(0,0,0),2.16,elevation=math.radians(16))


def flywheel():
    for i in range(18):
        a=i*math.tau/18
        tooth=box(math.sin(a)*.98,0,math.cos(a)*.98,.18,.28,.22,steel,.045)
        tooth.rotation_euler.y=a
    rod(0,.09,0,0,-.11,0,.99,navy)
    rod(0,-.12,0,0,-.18,0,.88,mint)
    rod(0,-.19,0,0,-.21,0,.71,navy)
    for i in range(6):
        a=i*math.tau/6
        rod(0,-.22,0,math.cos(a)*.81,-.22,math.sin(a)*.81,.075,steel)
        rod(math.cos(a)*.77,-.22,math.sin(a)*.77,math.cos(a)*.77,-.28,math.sin(a)*.77,.07,gold)
    rod(0,-.25,0,0,-.38,0,.18,gold)
    render(out/"flywheel.png",(256,256),(0,0,0),2.28,elevation=math.radians(7))



def die():
    box(0,.05,0,1,.26,1.06,wood,.14)
    box(0,-.11,.035,.99,.11,1.01,gold,.13)
    box(0,-.19,.045,.87,.105,.91,cream,.10)
    render(out/"die.png",(144,152),(0,0,0),1.17,elevation=math.radians(8))


def lever():
    rod(0,0,0,.58,0,1.12,.092,steel)
    rod(.04,-.065,.08,.54,-.065,1.04,.032,gold)
    rock((.58,0,1.12),(.21,.21,.21),red,3)
    rod(0,.04,0,0,-.12,0,.19,navy)
    rod(0,-.13,0,0,-.20,0,.13,gold)
    render(out/"lever.png",(168,208),(.30,0,.54),2,elevation=0)


picked=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
for name,model in [('quay',dock),('quay-two',lambda: dock(True)),('press',printshop),('carriage',carriage),('flywheel',flywheel),('die',die),('lever',lever)]:
    if picked and name not in picked: continue

    clear()
    model()

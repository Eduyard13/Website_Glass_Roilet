# Blender 4.3, Cycles. Run from repository root with blender -b -P tools/anatomy-model.py
# Illustrative longitudinal sections. Clip 7 = lift, clips 1–6 = detail views.
import bpy as b,math as m,sys,os
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES';s.world=b.data.worlds.new('Studio');s.world.color=(.68,.7,.74)
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.cycles.max_bounces=3;s.cycles.use_denoising=False;s.render.use_persistent_data=True
s.cycles.use_animated_seed=False
def mat(n,c,metal=.72,r=.31):
 a=b.data.materials.new(n);a.use_nodes=True;p=a.node_tree.nodes.get('Principled BSDF');p.inputs[0].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=r;return a
coat=mat('Satin',(.17,.225,.245)); dark=mat('Graphite',(.025,.047,.058)); alu=mat('Aluminium',(.53,.57,.59));seal=mat('Seal',(.01,.015,.017),0);warm=mat('Bronze',(.56,.32,.13));green=mat('Motor',(.023,.16,.163),.59);ivory=mat('Stone',(.84,.80,.71),0)
def group():
 o=b.data.objects.new('axis',None);s.collection.objects.link(o);return o
rot=group();lift=group()
def end(a,be,g):
 o=b.context.object;o.data.materials.append(a);o.parent=g
 if be:
  f=o.modifiers.new('Edges','BEVEL');f.width=be;f.segments=3;f.harden_normals=True
 return o
def box(x,y,z,w,d,h,a=coat,be=.014,g=None):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=b.context.object;o.dimensions=(w,d,h);b.ops.object.transform_apply(location=False,rotation=False,scale=True);return end(a,be,g)
def tube(x,r,w,a,g=None,n=96,y=0,z=0):
 b.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=w,location=(x,y,z),rotation=(0,m.pi/2,0));o=end(a,.009,g)
 if n>16:
  for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
 return o
import random
from bpy_extras.object_utils import world_to_camera_view
random.seed(26)
s.cycles.max_bounces=2
bronze=mat('Satin bronze',(.365,.223,.126),.76,.31)
rim=mat('Fine anodising',(.67,.465,.26),.8,.29)
glass=mat('Clear PC',(.69,.86,.89),0,.085)
nt=glass.node_tree;new=nt.nodes.new;link=nt.links.new
p=nt.nodes.get('Principled BSDF');p.inputs['IOR'].default_value=1.585
mix=new('ShaderNodeMixShader');fr=new('ShaderNodeFresnel');fr.inputs[0].default_value=1.59
trans=new('ShaderNodeBsdfTransparent');trans.inputs[0].default_value=(.895,.952,.949,1)
link(fr.outputs[0],mix.inputs[0]);link(trans.outputs[0],mix.inputs[1]);link(p.outputs[0],mix.inputs[2]);link(mix.outputs[0],nt.nodes.get('Material Output').inputs[0])
s.cycles.transparent_max_bounces=10
s.world.color=(.63,.66,.69)
box(0,0,-3.76,200,200,.16,ivory)
box(0,1.9,1,80,.11,15,ivory)
for x in [-4.7,-2.62,2.1,4.7]:box(x,1.81,-.9,.14,.12,7,ivory,.015)
lid=group();motor=group();cap=group();insert=group();rail=group();front=group()
# Hood and end caps, sectional opening on the drive side
box(0,.71,0,6.81,.046,1.43,bronze)
box(0,.07,.718,6.81,1.35,.052,bronze)
box(-3.36,0,0,.097,1.46,1.45,bronze,.031)
box(3.36,0,0,.083,1.46,1.45,bronze,.026,cap)
for z in [-.58,.58]:
 for y in [-.54,.54]:tube(3.407,.045,.02,alu,cap,6,y,z)
box(-2.01,-.683,.103,2.8,.066,1.21,bronze,.016,lid)
o=box(-2.01,-.572,-.59,2.8,.056,.303,bronze,.012,lid);o.rotation_euler.x=.812
box(-2.01,-.72,.621,2.76,.009,.014,rim,.003,lid)
box(-2.01,-.72,-.423,2.76,.009,.01,rim,.002,lid)
for x in [-3.23,-.81]:
 o=tube(x,.034,.02,alu,lid,12,-.718,-.343);o.rotation_euler=(m.pi/2,0,0)
tube(-3.23,.17,.23,dark)
# hollow octagonal shaft, cut back around the tubular motor
for x,w in [(-1.35,3.54),(2.98,.275)]:
 for j in range(8):
  a=(j+.5)*m.pi/4;o=box(x,.342*m.cos(a),.342*m.sin(a),w,.025,.296,alu,.004,rot);o.rotation_euler.x=a
  o=box(x,.355*m.cos(a),.355*m.sin(a),w,.006,.014,coat,.001,rot);o.rotation_euler.x=a
tube(1.95,.244,2.45,dark,motor)
for x in [.75,.795,2.64,2.7]:tube(x,.251,.022,alu,motor)
tube(.58,.1,.32,alu,motor,8);tube(.355,.33,.15,coat,motor,8)
tube(.44,.26,.024,warm,motor);tube(3.113,.322,.113,coat,motor,8);tube(3.204,.285,.089,warm,motor);tube(3.27,.242,.11,dark,motor,8)
for j in range(6):tube(3.33,.022,.021,alu,motor,8,.164*m.cos(j*m.pi/3),.164*m.sin(j*m.pi/3))
# Vertical channels and paired brush strips
for sign in [-1,1]:
 x=3.25*sign
 box(x+sign*.118,.49,-2.197,.038,.292,2.94,bronze,.007)
 for side in [-1,1]:
  g=rail if side<0 and sign>0 else None
  box(x,.49+side*.126,-2.197,.234,.04,2.94,bronze,.006,g)
  box(x-.094*sign,.49+side*.101,-2.197,.044,.024,2.94,seal,.002,g)
  box(x-.08*sign,.49+side*.148,-2.197,.008,.003,2.94,rim,.001,g)
  if sign<0:box(x+.09,.49+side*.059,-2.197,.036,.065,2.94,seal,.002)
  else:
   verts=[];faces=[]
   for j in range(1850):
    X=x-.09+random.uniform(-.018,.018);Z=-.741-random.random()*2.9;n=len(verts)
    for Y,z in [(.09,Z),(.021,Z+random.uniform(-.014,.014))]:
     for dx,dz in [(-.002,-.002),(.002,-.002),(0,.002)]:verts.append((X+dx,.49+side*Y,z+dz))
    for k in range(3):faces.append((n+k,n+(k+1)%3,n+3+(k+1)%3,n+3+k))
   mesh=b.data.meshes.new('Brush');mesh.from_pydata(verts,[],faces);o=b.data.objects.new('Brush',mesh);s.collection.objects.link(o);o.parent=g;mesh.materials.append(seal)
# cutaway bottom rail
box(0,.554,-.123,6.48,.027,.221,bronze,.004,lift)
for z in [-.03,-.232]:box(0,.49,z,6.48,.156,.022,bronze,.004,lift)
box(-.87,.423,-.13,4.74,.026,.188,bronze,.004,lift)
front.parent=lift;insert.parent=lift
box(2.37,.423,-.13,1.74,.026,.188,bronze,.004,front)
box(.0,.489,-.135,6.42,.09,.13,alu,.008,insert)
box(0,.49,-.264,6.46,.1,.044,seal,.012,lift)
box(0,.405,-.199,6.46,.01,.008,rim,.001,lift)
# Rigid strips joined at articulated ribs, fed from the guide tangent
pitch=.359
bars=[]
for j in range(14):
 g=group();bars.append(g)
 box(0,0,0,6.47,.029,pitch-.041,glass,.005,g)
 box(0,0,pitch/2,6.47,.067,.048,bronze,.008,g)
 box(0,-.035,pitch/2+.011,6.47,.004,.006,rim,.001,g)
 box(0,-.031,pitch/2-.009,6.47,.014,.014,dark,.005,g)
 box(0,0,pitch/2-.027,6.47,.043,.012,seal,.002,g)
 box(0,.035,pitch/2-.011,6.47,.004,.006,rim,.001,g)
tube(0,.031,6.46,bronze,lift,24,.49,0)
# Append -- --lift to render the interactive linear sequence.
interactive='--lift' in sys.argv
def path(a):
 if interactive:
  radius=.425+.073*travel
  if a<=0:return Vector((0,.49+(radius-.49)*max(0,1+a*.49/.74),a*.49))
  r=radius-.011*a
  return Vector((0,r*m.cos(a),r*m.sin(a)))
 if a<=0:return Vector((0,.49,a*.49))
 r=.49-.009*a
 return Vector((0,r*m.cos(a),r*m.sin(a)))
def wind(u):
 global travel;travel=u
 z=-3.39+u*2.628;lift.location.z=z
 a=z/.49
 for j,g in enumerate(bars):
  A=path(a);lo=a;hi=a+1.3
  for _ in range(16):
   mid=(lo+hi)/2
   if (path(mid)-A).length<pitch:lo=mid
   else:hi=mid
  a=hi;B=path(a);D=B-A
  g.location=(A+B)*.5;g.rotation_euler.x=m.atan2(-D.y,D.z)
  # Expose shaft / drive in longitudinal section
  for o in g.children:
   trim=max(0,min(1,(g.location.z+.67)/.47))
   if interactive:
    if A.z>-.35 or a>1:trim=1
    o.scale.x=1-.455*trim;o.location.x=-1.47*trim
    continue
   if a>0:trim=1
   o.scale.x=1-.55*trim;o.location.x=-1.78*trim
 rot.rotation_euler.x=a
def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
for xyz,e,size,col in [((-4,-5,6),900,5,(1,.91,.8)),((4,1,5),740,4,(1,.96,.85)),((3,-4,-1),290,3,(.8,.89,1))]:
 b.ops.object.light_add(type='AREA',location=xyz);o=b.context.object;o.data.energy=e;o.data.size=size;o.data.color=col;aim(o,(0,0,-1))
b.ops.object.camera_add();cam=b.context.object;s.camera=cam;cam.data.type='ORTHO'
def pose(k,u):
 wind(u if k==7 else .47*u if k==2 else 0)
 lid.location=(0,-1.35*u if k==1 else 0,1.78*u if k==1 else 0)
 cap.location.x=2.58*u if k==3 else 0
 motor.location.x=1.76*u if k==3 else 0
 rail.location.y=-.116*u if k==5 else 0
 front.location.y=-.28*u if k==6 else 0
 front.location.z=-.42*u if k==6 else 0
 insert.location.y=-.196*u if k==6 else 0
 if k==6:lift.location.z+=u*.48
 if k==2:lid.location.x=-1.5*u
 target=Vector((.03,0,-1.41))
 dest=[target,(-1.37,-.4,.58),(-.38,0,0),(2.96,0,0),(.43,.49,-1.60),(3.13,.46,-.926),(2.33,.44,-3.11),target][k]
 target=target.lerp(Vector(dest),u)
 view=Vector((5,-16,3.18)).lerp(Vector([(5,-16,3.18),(6,-16,4),(5,-16,3),(5,-16,4),(11,-15,4),(-2,-4,16),(7,-16,4),(5,-16,3.18)][k]),u)
 cam.location=target+view;aim(cam,target);cam.data.ortho_scale=10.63+([10.63,8.48,4.77,6.83,2.36,1.35,2.68,10.63][k]-10.63)*u
 cam.data.clip_start=.02
 for obj in s.objects:
  if obj.type=='MESH':
   obj.hide_render=bool(k==5 and u>.48 and (obj.parent in (lid,rot,cap,motor) or obj.parent in bars[7:] or (obj.parent is None and obj.location.z>-.72 and obj.dimensions.x<15)))

 if k==4:
  for g in bars:
   for ob in g.children:
    t=min(1.,u*1.6);ob.scale.x=ob.scale.x*(1-t)+.565*t;ob.location.x=ob.location.x*(1-t)-1.405*t
def render(n,w,samples):
 s.cycles.samples=samples;s.render.resolution_x=w;s.render.resolution_y=w*9//16;s.render.resolution_percentage=100;s.render.filepath=os.path.abspath(('move/' if interactive else 'am/')+n+'.png');b.ops.render.render(write_still=True)
if interactive:
 os.makedirs("move",exist_ok=True)
 for i in range(121):
  pose(7,i/120)
  render('%03d'%i,1280,3)
else:
 os.makedirs("am",exist_ok=True)
 for k in range(8):
  pose(k,1)
  render('hd'+str(k),2560,12)
 for k in [7,1,2,3,4,5,6]:
  n=63 if k==7 else 32
  for i in range(n):
   pose(k,(1-m.cos(m.pi*i/(n-1)))/2)
   render('f%d%02d'%(k,i),1440,3)

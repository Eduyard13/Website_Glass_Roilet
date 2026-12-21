# Blender 4.3: blender -b -P tools/parts-model.py -- clear 165
# Modes: clear, brush, bottom, shaft. Convert PNG via ImageMagick:
# convert clear.png -blur 0x0.72 -quality 83 clear-hd.webp
# convert clear.png -resize 1200x900 -blur 0x0.54 -quality 84 clear.webp
import bpy as b, math as m,sys
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene
s.render.engine='CYCLES';s.cycles.samples=32;s.cycles.use_denoising=False
s.render.resolution_x=1200;s.render.resolution_y=900;s.render.resolution_percentage=int(sys.argv[-1])
s.render.film_transparent=True
s.world=b.data.worlds.new("Sky");s.world.color=(.73,.78,.85)
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
def mat(n,c,metal=0,r=.38):
 a=b.data.materials.new(n);a.use_nodes=True;p=a.node_tree.nodes.get('Principled BSDF');p.inputs[0].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=r;return a
stone=mat('Travertine',(.6,.5,.4));nt=stone.node_tree;new=nt.nodes.new
noise=new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=5;noise.inputs['Detail'].default_value=7
v=new('ShaderNodeVectorMath');v.operation='MULTIPLY';v.inputs[1].default_value=(.48,.65,3);link=nt.links.new;link(new('ShaderNodeTexCoord').outputs['Object'],v.inputs[0]);link(v.outputs[0],noise.inputs[0])
r=new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.25;r.color_ramp.elements[0].color=(.26,.17,.1,1);r.color_ramp.elements[1].position=.69;r.color_ramp.elements[1].color=(.92,.8,.62,1);link(noise.outputs[0],r.inputs[0]);p=nt.nodes.get('Principled BSDF');link(r.outputs[0],p.inputs[0]);u=new('ShaderNodeBump');u.inputs['Strength'].default_value=.28;u.inputs['Distance'].default_value=.022;link(noise.outputs[0],u.inputs['Height']);link(u.outputs[0],p.inputs['Normal'])
bronze=mat('Bronze',(.18,.115,.07),.76,.29);dark=mat('Graphite',(.028,.046,.048),.6);edge=mat('Section',(.66,.53,.32),.75);silver=mat('Steel',(.43,.48,.5),.8);black=mat('Seal',(.008,.009,.009));glass=mat('Clear',(.76,.91,.94),0,.085);glass.node_tree.nodes.get('Principled BSDF').inputs['Transmission Weight'].default_value=.96
def box(x,y,z,w,d,h,a,be=.012,ang=0):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=b.context.object;o.dimensions=(w,d,h);b.ops.object.transform_apply(location=False,rotation=False,scale=True);o.rotation_euler.x=ang;o.data.materials.append(a)
 if be:
  f=o.modifiers.new('edge','BEVEL');f.width=be;f.segments=3;f.harden_normals=True
 return o
import random
random.seed(20)
mode=sys.argv[-2]
s.cycles.samples=12 if int(sys.argv[-1])>50 else 4
s.cycles.sample_clamp_indirect=2
glass.node_tree.nodes.get('Principled BSDF').inputs['IOR'].default_value=1.58
dark=mat('Anodized',(.095,.125,.133),.8,.26)
floor=mat('Ivory',(.81,.758,.66))
def shaft(y,z,R,L,a,n=64):
 b.ops.mesh.primitive_cylinder_add(vertices=n,radius=R,depth=L,location=(0,y,z),rotation=(0,m.pi/2,0));o=b.context.object;o.data.materials.append(a);f=o.modifiers.new('lip','BEVEL');f.width=.009;f.segments=3
def pane(z,h,w=5,x=0):
 box(x,0,z,w,.135,h,glass,.016)
def socket(z,sign=1,w=5):
 box(0,0,z,w,.41,.068,dark)
 for side in (-1,1):
  box(0,side*.164,z+sign*.137,w,.082,.26,dark)
  box(0,side*.096,z+sign*.126,w,.05,.22,black)
  box(0,side*.206,z+sign*.217,w,.009,.014,silver,.003)
if mode=='clear':
 pane(1.05,1.12,4.7);pane(-.92,1.4,4.7)
 for k in (-1,1):socket(k*.17,k)
 shaft(0,0,.148,5,dark);shaft(0,0,.094,5.015,silver);shaft(0,0,.066,5.02,black)
 pins=[(-1,0,1.07),(1,-.2,-.3),(-2.51,0,0)]
 ground=-1.67
elif mode=='bottom':
 pane(.56,2,4.8);socket(-.52)
 for y in [-.27,.27]:
  box(0,y,-.99,5,.075,.94,dark)
  for z in [-.66,-1.34]:box(0,y*1.14,z,5,.018,.025,black)
 for z in [-.53,-.82,-1.45]:box(0,0,z,5,.52,.064,dark)
 box(-.23,0,-1.164,5.35,.392,.495,silver,.04)
 box(0,0,-1.55,6.45,2.1,.145,stone,.022)
 pins=[(-.8,0,.7),(.7,-.31,-.99),(-2.9,0,-1.16)]
 ground=-1.64
elif mode=='brush':
 pane(-.4,2.62,3.8,.45)
 box(-1.89,0,0,.14,1.14,3.74,dark)
 for k in [-1,1]:
  box(-1.23,k*.506,0,1.28,.13,3.74,dark)
  box(-1.54,k*.367,0,.54,.15,3.74,dark)
  box(-.81,k*.365,0,.27,.15,3.74,black)
  box(-.62,k*.419,0,.056,.19,3.74,silver)
  # Individual brush fibres
  mesh=b.data.meshes.new('Pile');vs=[];fs=[]
  for i in range(4200):
   x=random.uniform(-.936,-.69);z=random.uniform(-1.85,1.85);j=len(vs)
   for y,X,Z in [(.31,x,z),(.071,x+random.uniform(-.026,.026),z+random.uniform(-.027,.027))]:
    for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]:vs.append((X+u*.004,y*k,Z+v*.004))
   for n in range(4):fs.append([j+n,j+(n+1)%4,j+4+(n+1)%4,j+n+4])
  mesh.from_pydata(vs,[],fs);obj=b.data.objects.new('Brush',mesh);s.collection.objects.link(obj);mesh.materials.append(mat('Nylon',(.047,.04,.033)))
 pins=[(-1.36,-.57,.14),(-.78,-.19,1.82),(1,0,.55)]
 ground=-1.9
else:
 shaft(0,0,.45,3.98,silver,8);shaft(0,0,.345,4,black,8)
 for z in [-.02]:
  box(0,1.44,z,4.1,.086,3,dark);box(0,0,1.47,4.1,2.94,.09,dark)
  box(2.04,0,0,.08,2.94,3,dark);box(0,-1.43,1.23,4.1,.09,.46,dark)
  box(0,.27,-1.47,4.1,2.3,.085,dark)
 for i in range(26):
  t=(i-25)*m.pi/6;R=1.245+(i-25)*.029
  y,z=-R*m.cos(t),-R*m.sin(t)
  shaft(y,z,.102,3.89,dark)
  if i:
   dy,dz=y-Y,z-Z;box(0,(Y+y)/2,(Z+z)/2,3.86,.058,m.hypot(dy,dz)-.115,glass,.01,m.atan2(-dy,dz))
  Y,Z=y,z
 for z in [-.39,-1.17,-1.95]:
  box(0,Y,z,3.86,.058,.64,glass);shaft(Y,z-.39,.101,3.89,dark)
 pins=[(.45,-1.48,1.21),(-2,0,0),(-.4,Y,-1.95),(-1.4,Y,-1.56)]
 ground=-2.56
box(0,0,ground-.1,200,200,.2,floor)
def aim(o):o.rotation_euler=(Vector((0,0,-.27 if mode=='shaft' else 0))-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(7,-11,6.6) if mode=='brush' else (-10,-12,5.2));cam=s.camera=b.context.object;aim(cam);cam.data.type='ORTHO';cam.data.ortho_scale=8.25 if mode=='shaft' else 7.25
for pos,w in [((-4,-5,7),550),((5,1,6),750),((1,5,3),370)]:
 b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;o.data.energy=w;o.data.shape='RECTANGLE';o.data.size=5;o.data.size_y=1.4;aim(o)
b.context.view_layer.update()
for point in pins:
 q=world_to_camera_view(s,cam,Vector(point));print('PIN',round(q.x*1200),round((1-q.y)*900))
s.render.filepath=mode+'.png';b.ops.render.render(write_still=True)

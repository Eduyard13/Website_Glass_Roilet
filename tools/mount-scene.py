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
def aim(o):o.rotation_euler=(Vector((2.5,.9,-.55))-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(-8,-14,5.3));cam=s.camera=b.context.object;aim(cam);cam.data.type='ORTHO';cam.data.ortho_scale=10.65
for pos,w in [((-4,-5,7),1150),((6,-2,4),650),((1,5,3),900)]:
 b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;o.data.energy=w;o.data.size=5;aim(o)
mode=sys.argv[-3];clear=sys.argv[-2]=='clear';y,z={'overlay':(-.81,.81),'inset':(.81,-.81),'combined':(.81,.81)}[mode]
if mode=='combined':
 box(5.1,.83,.83,1.2,1.66,1.66,stone)
 box(2.85,2.38,.83,5.7,1.44,1.66,stone);box(2.85,1.55,1.94,5.7,3.1,.56,stone)
else:box(2.85,1.55,1.11,5.7,3.1,2.22,stone)
box(5.1,1.55,-2.05,1.2,3.1,4.1,stone)
# recessed glazing and frame
box(2.25,2.56,-2.05,4.5,.06,4.1,glass)
for x in [4.32,1.05]:box(x,2.49,-2.05,.25,.32,4.1,dark)
box(2.25,2.49,-.13,4.5,.32,.26,dark)
W=5 if mode=='overlay' else 4.5
def panel(Y,Z,d,h,a=dark,ang=0):box(W/2,Y,Z,W,d,h,a,.009,ang)
panel(y,z+.78,1.6,.04);panel(y+.78,z,.04,1.55);panel(y-.78,z+.17,.04,1.24);panel(y-.61,z-.61,.04,.47,dark,m.pi/4);panel(y-.12,z-.78,.7,.04)
box(W-.035,y,z,.07,1.54,1.55,dark)
# hollow octagonal shaft, articulated turns
for i in range(8):
 t=i*m.pi/4;panel(y+.28*m.cos(t),z+.28*m.sin(t),.038,.232,silver,t)
for i in range(37):
 t=(i-36)*m.pi/9;R=.64+(i-36)*.008
 panel(y+R*m.cos(t),z+R*m.sin(t),.126,R*.344,bronze if not clear or i%2==0 else glass,t)
Y=y+.64
for j in range(4 if clear else 8):
 step=.52 if clear else .26;Z=z-.1-step*(j+.5)
 panel(Y,Z,.058 if clear else .1,step-.012,glass if clear else bronze)
 panel(Y,Z-step/2+.018,.115,.072 if clear else .026,dark)
panel(Y,z-2.27,.14,.18,dark);panel(Y,z-2.38,.085,.045,black)
for off in [-.116,.116]:box(W-.22,Y+off,(z-.8-4.1)/2,.44,.065,z+3.3,dark)
box(W-.06,Y,(z-.8-4.1)/2,.12,.19,z+3.3,dark)
b.context.view_layer.update()
for point in [(1,y-.8,z+.4),(0,y,z),(1,Y,z-1.6),(W-.25,Y-.15,-3.3),(3.8,0,1.95)]:
 q=world_to_camera_view(s,cam,Vector(point));print('PIN',round(q.x*1200),round((1-q.y)*900))
s.render.filepath=mode+'-'+sys.argv[-2]+'.png';b.ops.render.render(write_still=True)

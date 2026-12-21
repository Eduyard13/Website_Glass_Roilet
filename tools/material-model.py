# Blender 4.3: blender -b -P model.py -- foam 200 (or extruded)
# convert foam.png -blur 0x0.65 -quality 84 foam-hd.webp
# convert foam.png -resize 1200x900 -quality 85 foam.webp
import bpy as b, sys, math as m
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;mode=sys.argv[-2];soft=mode=='foam'
s.render.engine='CYCLES';s.cycles.samples=12 if int(sys.argv[-1])>50 else 3;s.cycles.use_denoising=False
s.render.resolution_x=1200;s.render.resolution_y=900;s.render.resolution_percentage=int(sys.argv[-1])
s.world=b.data.worlds.new("Sky");s.world.color=(.64,.68,.73)
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
def mat(n,c,metal=0,r=.38):
 a=b.data.materials.new(n);a.use_nodes=True;p=a.node_tree.nodes.get('Principled BSDF');p.inputs[0].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=r;return a
coat=mat('Graphite satin',(.17,.21,.23),.7,.32);cut=mat('Cut aluminium',(.64,.66,.65),.74,.35);inner=mat('Aluminium',(.26,.26,.25),.65,.43)
ivory=mat('Studio',(.88,.823,.72));foam=mat('Foam',(.84,.59,.28))
nt=foam.node_tree;new=nt.nodes.new;link=nt.links.new
n=new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=64;n.inputs['Detail'].default_value=3
link(new('ShaderNodeTexCoord').outputs['Object'],n.inputs[0])
r=new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.31;r.color_ramp.elements[0].color=(.42,.235,.09,1);r.color_ramp.elements[1].position=.62;r.color_ramp.elements[1].color=(1,.825,.52,1)
link(n.outputs[0],r.inputs[0]);p=nt.nodes.get('Principled BSDF');link(r.outputs[0],p.inputs[0])
u=new('ShaderNodeBump');u.inputs['Strength'].default_value=.65;u.inputs['Distance'].default_value=.024;link(n.outputs[0],u.inputs['Height']);link(u.outputs[0],p.inputs['Normal'])
def sweep(poly,z,a=coat,x=-3.75,end=3.75,be=.006):
 mesh=b.data.meshes.new(a.name);k=len(poly)
 mesh.from_pydata([(X,y,z+h) for X in (x,end) for y,h in poly],[],[list(reversed(range(k))),list(range(k,2*k))]+[(j,(j+1)%k,(j+1)%k+k,j+k) for j in range(k)])
 mesh.update();obj=b.data.objects.new(a.name,mesh);s.collection.objects.link(obj)
 mesh.materials.append(a);mesh.materials.append(cut if a!=foam else a)
 for q in mesh.polygons[:2]:q.material_index=1
 b.context.view_layer.objects.active=obj;obj.select_set(True);b.ops.object.mode_set(mode='EDIT');b.ops.mesh.select_all(action='SELECT');b.ops.mesh.normals_make_consistent(inside=False);b.ops.object.mode_set(mode='OBJECT');obj.select_set(False)
 f=obj.modifiers.new('Edges','BEVEL');f.width=be;f.segments=3;f.harden_normals=True
def rect(y1,y2,l,h):return [(y1,l),(y2,l),(y2,h),(y1,h)]
T=.019 if soft else .046
def front(h):return -.193+.032*(h/.425)**2
def back(h):return .129+.032*(h/.425)**2
H=[-.42+i*.84/18 for i in range(19)]
for j in range(4):
 z=j-1.5
 for func,d in [(front,T),(back,-T)]:
  sweep([(func(h),h) for h in H]+[(func(h)+d,h) for h in reversed(H)],z,coat,-.67 if j==2 and d>0 else -3.75)
 for l in [-.42,.42-T]:sweep(rect(-.161,.161,l,l+T),z)
 if soft:
  hs=[h for h in H if abs(h)<.42];hs=[-.42+T]+hs+[.42-T]
  sweep([(front(h)+T,h) for h in hs]+[(back(h)-T,h) for h in reversed(hs)],z,foam,-3.748,3.748,.002)
 else:sweep(rect(-.15,.09,-.022,.022),z,inner)
 # Male hook and open lower receiver of next slat
 sweep([(-.025,.42),(.019,.42),(.019,.5),(.081,.5),(.081,.555),(-.025,.555)],z)
 sweep([(-.137,-.42),(-.137,-.545),(-.058,-.545),(-.058,-.51),(-.099,-.51),(-.099,-.42)],z)
 sweep([(.104,-.42),(.104,-.531),(.05,-.531),(.05,-.565),(.14,-.565),(.14,-.42)],z)
b.ops.mesh.primitive_plane_add(size=200,location=(0,0,-2.068));b.context.object.data.materials.append(ivory)
def aim(o):o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
b.ops.object.camera_add(location=(-11,-11,3.5));cam=s.camera=b.context.object;aim(cam);cam.data.type='ORTHO';cam.data.ortho_scale=8.65
for pos,w,size in [((-5,-3,6),410,4),((3,-3,5),550,4),((1,4,3),670,5),((-6,1,1),140,2)]:
 b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;o.data.energy=w;o.data.shape='RECTANGLE';o.data.size=size;o.data.size_y=1.5;aim(o)
b.context.view_layer.update()
for pt in [(-2.6,-.15,.71),(-3.75,-.15,-.5),(-1.7,-.12,.5),(.7,-.16,-1),(1,-.18,1.45)]:
 v=world_to_camera_view(s,cam,Vector(pt));print('PIN',round(v.x*1200),round((1-v.y)*900))
s.render.filepath=mode+'.png';b.ops.render.render(write_still=True)

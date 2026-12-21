import bpy as b, math as m, os, random
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=6;s.cycles.max_bounces=3;s.cycles.use_denoising=False
s.world=b.data.worlds.new('Studio');s.world.color=(.65,.72,.81)
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
os.makedirs('finish',exist_ok=True)
def mat(c,metal=0,r=.45,grain=0):
 a=b.data.materials.new('Finish');a.use_nodes=True;t=a.node_tree;p=t.nodes.get('Principled BSDF')
 p.inputs[0].default_value=(*c,1);p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=r
 if grain:
  n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=grain
  t.links.new(t.nodes.new('ShaderNodeTexCoord').outputs['Object'],n.inputs[0])
  q=t.nodes.new('ShaderNodeBump');q.inputs['Strength'].default_value=.3;q.inputs['Distance'].default_value=.009 if grain<100 else .00025
  t.links.new(n.outputs[0],q.inputs['Height']);t.links.new(q.outputs[0],p.inputs['Normal'])
 return a
def box(x,y,z,w,d,h,a,r=.003):
 b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=b.context.object;o.dimensions=(w,d,h);b.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.data.materials.append(a)
 if r:
  f=o.modifiers.new('Edges','BEVEL');f.width=r;f.segments=4;f.harden_normals=True
 return o
def aim(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
for xyz,e,size,col in [((-3,-4,5),510,3,(1,.87,.7)),((4,-2,3),270,3,(.8,.91,1))]:
 b.ops.object.light_add(type='AREA',location=xyz);o=b.context.object;o.data.energy=e;o.data.size=size;o.data.color=col;aim(o,(0,0,1))
b.ops.object.light_add(type='SUN');sun=b.context.object;sun.data.energy=2.1;sun.data.angle=.07;sun.location=(-4,-3,6);aim(sun,(0,0,0))
b.ops.object.camera_add();cam=b.context.object;s.camera=cam;cam.data.lens=63
def render(n,v,t,w=1440,h=960):
 cam.location=v;aim(cam,t);s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100;s.render.filepath=os.path.abspath('finish/'+n+'.png');b.ops.render.render(write_still=True)
stone=mat((.65,.52,.39),grain=36);black=mat((.019,.025,.024));wood=mat((.19,.084,.035),grain=55);al=mat((.46,.48,.48),.82)
colors=[(.88,.87,.82),(.61,.46,.31),(.126,.157,.174),(.125,.057,.032),(.52,.56,.58)]
paint=mat(colors[0],.37,.32,380);shader=paint.node_tree.nodes.get('Principled BSDF')
def color(i):
 shader.inputs[0].default_value=(*colors[i],1);shader.inputs['Metallic'].default_value=.74 if i==4 else .35
box(0,0,-.061,15,12,.12,stone)
for x in [-2.4,2.4]:
 box(x,.42,2,2,.75,5,black)
 for j in range(7):box(x,.1,j*.62+.31,2,.2,.617,stone,.005)
for j in range(4):box(0,.1,2.97+j*.62,2.797,.2,.617,stone)
for j in range(16):box(-2.01-j*.07,-.038,1.8,.044,.11,4,wood)
box(0,-.29,3.54,10,1.7,.18,stone)
box(0,2.65,1.7,7,.2,4,stone)
for j in range(42):box(-2+j*.065,2.5,1.6,.04,.13,3.4,wood)
box(.53,1.42,.25,1.42,.68,.44,mat((.25,.25,.19)),.08)
box(.53,1.72,.59,1.42,.18,.59,mat((.45,.42,.3)),.08)
box(0,.235,2.51,2.78,.31,.29,paint,.022)
box(0,.21,2.36,2.76,.21,.019,black)
for x in [-1.34,1.34]:
 box(x,.18,1.18,.104,.123,2.36,paint,.006)
 box(x*.96,.215,1.18,.015,.08,2.36,black)
box(0,.19,.052,2.59,.07,.08,paint,.009);box(0,.19,.009,2.57,.05,.016,black)
def slat(z):
 # Curved powder-coated face with rolled lips and recessed joints.
 pts=[(-.015,-.039),(-.022,-.035),(-.023,-.031),(-.018,-.028)]+[(-.019-.004*m.sin(m.pi*i/14),-.026+.056*i/14) for i in range(15)]+[(-.016,.036),(-.01,.037),(-.01,.041),(.007,.041),(.01,-.039)]
 n=len(pts);mesh=b.data.meshes.new('Roll formed slat');mesh.from_pydata([(x,y+.19,t+z) for x in (-1.295,1.295) for y,t in pts],[],[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]+[tuple(range(n)),tuple(reversed(range(n,2*n)))])
 o=b.data.objects.new('Aluminium',mesh);s.collection.objects.link(o);mesh.materials.append(paint)
 for f in mesh.polygons[4:18]:f.use_smooth=True
 return o
slats=[slat(.131+i*.079) for i in range(29)]
v=(2.65,-7.95,2.36);t=(0,.21,1.36)
for i in [3,0,1,2,4]:
 color(i);render('wall'+str(i),v,t)
 render('macro'+str(i),(.27,-.32,1.53),(0,.17,1.35),960,720)
# Continuous landscape mapped in world space onto the slat faces.
art=mat((1,1,1),.18);tree=art.node_tree;nodes=tree.nodes;link=tree.links.new
geo=nodes.new('ShaderNodeNewGeometry');sep=nodes.new('ShaderNodeSeparateXYZ');link(geo.outputs['Position'],sep.inputs[0])
noise=nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=2.1;noise.inputs['Detail'].default_value=5
vec=nodes.new('ShaderNodeCombineXYZ');link(sep.outputs[0],vec.inputs[0]);link(vec.outputs[0],noise.inputs[0])
add=nodes.new('ShaderNodeMath');link(sep.outputs[2],add.inputs[0]);link(noise.outputs[0],add.inputs[1])
mul=nodes.new('ShaderNodeMath');mul.operation='MULTIPLY';mul.inputs[1].default_value=.36;link(add.outputs[0],mul.inputs[0])
ramp=nodes.new('ShaderNodeValToRGB');ramp.color_ramp.interpolation='CONSTANT'
for a,c in [(0,(.014,.055,.05)),(.36,(.033,.14,.12)),(.49,(.1,.24,.21)),(.57,(.4,.28,.14)),(.59,(.29,.43,.38)),(.69,(.82,.65,.42))]:
 e=ramp.color_ramp.elements.new(a) if a else ramp.color_ramp.elements[0];e.color=(*c,1)
link(mul.outputs[0],ramp.inputs[0]);link(ramp.outputs[0],nodes.get('Principled BSDF').inputs[0])
for o in slats:o.data.materials[0]=art
color(3);render('print',(2,-5.7,1.7),(0,.17,1.25),1200,720)
for o in slats:o.hide_render=True
glass=mat((.69,.86,.89),0,.085)
nt=glass.node_tree;new=nt.nodes.new;link=nt.links.new
p=nt.nodes.get('Principled BSDF');p.inputs['IOR'].default_value=1.585
mix=new('ShaderNodeMixShader');fr=new('ShaderNodeFresnel');fr.inputs[0].default_value=1.59
trans=new('ShaderNodeBsdfTransparent');trans.inputs[0].default_value=(.895,.952,.949,1)
link(fr.outputs[0],mix.inputs[0]);link(trans.outputs[0],mix.inputs[1]);link(p.outputs[0],mix.inputs[2]);link(mix.outputs[0],nt.nodes.get('Material Output').inputs[0])
s.cycles.transparent_max_bounces=10
b.ops.object.light_add(type='AREA',location=(-1,1.1,2.4))
inside=b.context.object;inside.data.energy=76;inside.data.size=1.2;aim(inside,(0,2.5,1.15))
for j in range(16):
 box(0,.19,.161+j*.142,2.59,.006,.136,glass,.001)
 box(0,.19,.232+j*.142,2.59,.029,.017,paint,.003)
for i in range(5):color(i);render('clear'+str(i),v,t)
for o in s.objects:
 if o.type=='MESH':o.hide_render=True
box(0,0,-.08,9,9,.16,stone)
for i,c in enumerate(colors+[(.16,.22,.21),(.04,.12,.1),(.12,.06,.05),(.39,.17,.1),(.53,.4,.24),(.89,.81,.65)]):
 a=(i-5)*.216
 box(-.3+.64*m.sin(a),-.46+.64*m.cos(a),.018+i*.009,.285,1.56,.008,mat(c,.24),.003).rotation_euler.z=-a
b.ops.mesh.primitive_cylinder_add(radius=.046,depth=.025,location=(-.3,-.46,.119));b.context.object.data.materials.append(al)
for j in range(3):
 x=.68+.16*j
 box(x,-.1,.061,.15,1.18,.11,mat(colors[j+2],.54),.008)
 box(x,-.692,.061,.125,.004,.087,black)
inside.hide_render=True;render('ral',(1.85,-3.45,5.95),(0,.065,0),1200,720)

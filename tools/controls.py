# Blender 4.3: blender -b -P tools/controls.py -- 1440 ; -- 1440 motion
import bpy as b, sys, math as m, random
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
w=int(args[0]);motion='motion' in args
regions={
 'remote':[('',0,256,336,824,36),('key',760,684,244,264,22)],
 'switch':[('',0,0,440,1080,36),('key',568,564,656,336,22)],
 'crank':[('',0,0,1248,1080,36)],
 'spring':[('',0,0,1152,1080,36)],
}
for k in ['belt','remote','switch','spring','crank']:
 if ('select' in args or len(args)>2) and k not in args:continue
 random.seed(41)
 b.ops.wm.read_factory_settings(use_empty=True)
 s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=6 if motion else (24 if w>800 else 3);s.cycles.max_bounces=2;s.cycles.use_animated_seed=False;s.render.use_persistent_data=True;s.render.image_settings.compression=8;s.cycles.use_denoising=False
 s.render.resolution_x=w;s.render.resolution_y=w*3//4;s.render.resolution_percentage=100
 s.view_settings.look='AgX - Medium High Contrast'
 s.world=b.data.worlds.new('sky');s.world.color=(.55,.65,.82)
 def mat(name,c,metal=0,r=.36,grain=0):
  a=b.data.materials.new(name);a.use_nodes=True;n=a.node_tree.nodes;l=a.node_tree.links.new;p=n.get('Principled BSDF')
  for key,val in [('Base Color',(*c,1)),('Metallic',metal),('Roughness',r)]:p.inputs[key].default_value=val
  if grain:
   t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=grain;t.inputs['Detail'].default_value=6
   h=n.new('ShaderNodeBump');h.inputs['Strength'].default_value=.38;h.inputs['Distance'].default_value=.025
   l(t.outputs[0],h.inputs['Height']);l(h.outputs[0],p.inputs['Normal'])
   f=n.new('ShaderNodeValToRGB');f.color_ramp.elements[0].position=.29;f.color_ramp.elements[0].color=(*[v*.49 for v in c],1);f.color_ramp.elements[1].position=.69;f.color_ramp.elements[1].color=(*c,1)
   l(t.outputs[0],f.inputs[0]);l(f.outputs[0],p.inputs[0])
  return a
 stone=mat('travertine',(.78,.65,.5),0,.62,18);black=mat('seal',(.012,.017,.019));gold=mat('champagne',(.63,.39,.18),.84,.26);alu=mat('slats',(.19,.235,.25),.65,.32);dark=mat('graphite',(.042,.065,.067),.55);white=mat('porcelain',(.83,.79,.69));belt=mat('woven',(.36,.25,.16),0,.81,115)
 def box(x,y,z,X,Y,Z,a,r=.012,cyl=False):
  if cyl:b.ops.mesh.primitive_cylinder_add(vertices=48,radius=.5,depth=1,location=(x,y,z))
  else:b.ops.mesh.primitive_cube_add(size=1,location=(x,y,z))
  o=b.context.object;o.dimensions=(X,Y,Z);b.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(a)
  if r:
   e=o.modifiers.new('edge','BEVEL');e.width=r;e.segments=4;e.harden_normals=True
   o.modifiers.new('normals','WEIGHTED_NORMAL')
  return o
 def rod(p,q,d,a):
  u=Vector(p);v=Vector(q);o=box(*((u+v)/2),d,d,(u-v).length,a,.004,True);o.rotation_euler=(v-u).to_track_quat('Z','Y').to_euler();return o
 def group(children,pos):
  o=b.data.objects.new('pivot',None);s.collection.objects.link(o);o.location=pos
  for c in children:c.parent=o;c.location-=Vector(pos)
  return o
 def move(o,key,axis,delta,end=36):
  a=getattr(o,key);v=a[axis]
  for frame,d in [(1,0),(end,delta)]:
   a[axis]=v+d;o.keyframe_insert(data_path=key,frame=frame,index=axis)
  a[axis]=v
 box(2,.42,0,4,.85,12,stone)
 box(-.12,.36,0,.24,.22,10,dark);box(-.12,.24,0,.2,.03,10,alu);box(-.04,.218,0,.012,.01,10,gold)
 box(-3,4,-2,12,9,.1,stone)
 for i in range(55):
  b.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=random.uniform(.25,1.1),location=(random.uniform(-7,1),random.uniform(3,6),random.uniform(-1.9,.6)))
  b.context.object.data.materials.append(mat('garden',(random.uniform(.045,.22),random.uniform(.12,.31),.045)))
 slats=[box(-3,.38,-.29,5.78,.14,.245,dark),box(-3,.38,-.425,5.76,.11,.035,black)]
 for i in range(23):
  slats.extend([box(-3,.38,i*.218-.055,5.76,.095,.212,alu,.017),box(-3,.398,i*.218+.05,5.76,.055,.046,black)])
 target=(.03,0,0);dist=2.12
 if k=='spring':
  target=(-.81,.16,-.28);dist=1.94
  for x in [-1.22,-.62]:
   slats.extend([box(x,.296,-.29,.125,.043,.157,gold),box(x,.2,-.29,.08,.2,.101,dark)])
  slats.append(box(-.92,.099,-.29,.68,.093,.106,gold,.035))
 if k=='belt':
  target=(.11,-.18,.065);dist=1.77
  box(.36,-.065,-.25,.25,.135,.65,dark,.05);box(.36,-.157,-.25,.224,.151,.616,white,.05)
  box(.36,-.166,.052,.17,.086,.025,black)
  box(.36,-.06,.65,.24,.12,.19,dark,.025);rod((.27,-.128,.65),(.45,-.128,.65),.082,gold)
  # A flexible pull, two runs of tape meeting at the reinforced grip.
  # The top run lengthens while the lower run feeds into the spring winder.
  top=Vector((.36,-.17,.65));base=Vector((.36,-.17,.055))
  runs=[box(0,0,0,.136,.013,1,belt,.003) for _ in range(2)]
  grip=group([box(.36,0,0,.139,.021,.108,dark,.005),
    *[box(.36,-.011,h,.132,.003,.008,gold,.001) for h in [-.042,.042]],
    *[box(.36,-.012,h,.105,.004,.004,white,.001) for h in [-.012,0,.012]]],(.36,0,0))
  grip.location.x=.36
  for j in range(36):
   t=j/35;f=t*t*(3-2*t)
   hand=Vector((.36,-.17-.165*m.sin(m.pi*t)**2,.548-.38*f))
   grip.location=hand;grip.keyframe_insert(data_path='location',frame=j+1)
   for obj,u,v in [(runs[0],top,hand),(runs[1],hand,base)]:
    obj.location=(u+v)/2;obj.rotation_euler=(u-v).to_track_quat('Z','Y').to_euler()
    obj.scale.z=(u-v).length+.003
    for prop in ['location','rotation_euler','scale']:obj.keyframe_insert(data_path=prop,frame=j+1)
 if k=='crank':
  target=(.14,-.19,0);dist=2.65
  box(.34,-.03,.86,.27,.06,.27,dark,.05)
  rod((.34,0,.86),(.34,-.43,.86),.103,gold)
  box(.34,-.43,.86,.14,.14,.17,dark,.035)
  rod((.25,-.43,.86),(.43,-.43,.86),.061,gold)
  rod((.34,-.43,.81),(.34,-.43,-.43),.064,gold)
  rod((.34,-.43,.13),(.34,-.43,-.31),.097,dark)
  crank=group([rod((.34,-.43,-.43),(.7,-.43,-.43),.075,gold),rod((.7,-.43,-.43),(.7,-.43,-.81),.061,gold),rod((.7,-.43,-.39),(.7,-.43,-.79),.107,dark)],(.34,-.43,-.43))
  move(crank,'rotation_euler',2,-2*m.pi)
 if k in ['remote','switch']:
  remote=k=='remote';x=.39;y=-.93 if remote else 0
  W,H=(.54,1.24) if remote else (.79,.79)
  if remote:
   box(.3,-1.2,-.81,3,2.4,.36,stone,.022)
   target=(.14,-1.095,-.02);dist=2.09
  else:target=(.13,0,0);dist=1.86
  box(x,y-.07,0,W,.14,H,dark,.068);box(x,y-.134,0,W-.021,.051,H-.024,gold,.024);box(x,y-.162,0,W-.05,.045,H-.05,dark,.021)
  for i in [1,0,-1]:
   z=i*(.266 if remote else .207)+(.09 if remote else 0)
   if remote:button=rod((x,y-.18,z),(x,y-.21,z),.232,alu)
   else:button=box(x,y-.194,z,.61,.039,.2,white,.013)
   ink=white if remote else dark
   marks=[rod((x+j*.046,y-.215,z-i*.014),(x,y-.215,z+i*.028),.018,ink) for j in [-1,1]] if i else [box(x,y-.215,z,.063,.01,.063,ink,.004)]
   if i==1:
    key=group([button]+marks,(x,y-.2,z));move(key,'location',1,.012,4);key.location.y-=0;key.keyframe_insert(data_path='location',index=1,frame=10)
    led=box(x,y-.187,.525 if remote else .335,.076,.008,.013,gold,.002)
    glow=gold.copy();led.data.materials[0]=glow;p=glow.node_tree.nodes.get('Principled BSDF');p.inputs['Emission Color'].default_value=(1,.52,.12,1)
    for j,v in [(1,0),(4,12),(12,9),(22,0)]:
     a=p.inputs['Emission Strength'];a.default_value=v;a.keyframe_insert(data_path='default_value',frame=j)
 curtain=group(slats,(0,0,0))
 if k=='belt':
  for j in range(36):
   t=j/35;f=t*t*(3-2*t)
   curtain.location.z=1.32*(m.hypot(.102+.38*f,.165*m.sin(m.pi*t)**2)-.102)
   curtain.keyframe_insert(data_path='location',frame=j+1)
 else:move(curtain,'location',2,.57 if k!='crank' else .31)
 def aim(o):o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
 b.ops.object.camera_add(location=Vector(target)+Vector((-.38,-1,.19))*dist*1.72);cam=s.camera=b.context.object;aim(cam);cam.data.lens=64;cam.data.dof.use_dof=True;cam.data.dof.focus_distance=(cam.location-Vector(target)).length;cam.data.dof.aperture_fstop=.85 if k=='remote' else .72
 for pos,power,size,col in [((-3,-3,4),330,3,(1,.86,.69)),((3,-2,1),115,2,(.86,.94,1)),((-2,2,3),455,2,(1,.94,.78))]:
  b.ops.object.light_add(type='AREA',location=pos);o=b.context.object;o.data.energy=power;o.data.color=col;o.data.size=size;aim(o)
 s.frame_end=36;s.frame_set(1);s.render.filepath='//'+k if b.data.filepath else __import__('os').getcwd()+'/'+k
 if motion:
  # Optional tiles preserve the high-sample still on static surfaces.
  if 'tiles' in args:
   s.render.use_border=True;s.render.use_crop_to_border=True
   for tag,x,y,width,height,frames in regions[k]:
    s.render.border_min_x=x/w;s.render.border_max_x=(x+width)/w
    s.render.border_min_y=y/(w*.75);s.render.border_max_y=(height+y)/(w*.75)
    s.frame_end=frames
    s.render.filepath=__import__('os').getcwd()+'/'+k+tag
    b.ops.render.render(animation=True)
  else:b.ops.render.render(animation=True)
 else:s.render.filepath+='.png';b.ops.render.render(write_still=True)

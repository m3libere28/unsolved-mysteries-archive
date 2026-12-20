import bpy,math,json,os
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
R=os.path.dirname(os.path.abspath(__file__))
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=64;s.cycles.use_denoising=True
s.render.resolution_x=2560;s.render.resolution_y=1440;s.render.resolution_percentage=100
s.world.color=(.006,.008,.01)
def mat(name,c,rough=.5,metal=0):
 m=bpy.data.materials.new(name);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal
 n=m.node_tree.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1100;b=m.node_tree.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.08;b.inputs['Distance'].default_value=.00015;m.node_tree.links.new(n.outputs['Fac'],b.inputs['Height']);m.node_tree.links.new(b.outputs['Normal'],p.inputs['Normal']);return m
reelmetal=mat('Satin silver reel alloy',(.38,.40,.43),.48,.65)
wood=mat('Dark walnut',(.065,.027,.012),.4);paint=mat('Worn charcoal enamel',(.025,.028,.026),.34,.45);brass=mat('Patinated brass',(.13,.12,.09),.34,.8);wall=mat('Charcoal plaster',(.027,.033,.036),.95);black=mat('Screen matte',(.0003,.0005,.0006),.2);steel=mat('Brushed dark steel',(.075,.085,.09),.3,.8)
# Licensed CC0 photographic PBR surfaces at closeup scale.
def pbr(material,folder,amount=1):
 import glob
 paths=glob.glob(os.path.join(R,'..','intro-resources',folder,'*'))
 origin=bpy.data.objects.get('Physical texture origin')
 if not origin:
  origin=bpy.data.objects.new('Physical texture origin',None);bpy.context.scene.collection.objects.link(origin)
 nodes=material.node_tree.nodes;links=material.node_tree.links;p=nodes.get('Principled BSDF')
 for token,socket,space in [('diff','Base Color','sRGB'),('rough','Roughness','Non-Color')]:
  file=next((x for x in paths if token in os.path.basename(x)),None)
  if not file:continue
  tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(file,check_existing=True);tex.image.colorspace_settings.name=space;tex.projection='BOX';tex.projection_blend=.2
  coord=nodes.new('ShaderNodeTexCoord');coord.object=origin;links.new(coord.outputs['Object'],tex.inputs['Vector'])
  if token=='diff' and amount<1:
   mix=nodes.new('ShaderNodeMixRGB');mix.inputs[0].default_value=amount;mix.inputs[1].default_value=p.inputs['Base Color'].default_value;links.new(tex.outputs['Color'],mix.inputs[2]);links.new(mix.outputs[0],p.inputs[socket])
  else:links.new(tex.outputs['Color'],p.inputs[socket])
 # Shared world-space coordinates retain one photographed tile per physical metre.
 normal_file=next((x for x in paths if 'nor_gl' in os.path.basename(x)),None)
 if normal_file and folder=='wood_table':
  tex=nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(normal_file,check_existing=True);tex.image.colorspace_settings.name='Non-Color';tex.projection='BOX';tex.projection_blend=.25
  coord=nodes.new('ShaderNodeTexCoord');coord.object=origin;links.new(coord.outputs['Object'],tex.inputs['Vector'])
  normal=nodes.new('ShaderNodeNormalMap');normal.inputs['Strength'].default_value=.28;links.new(tex.outputs['Color'],normal.inputs['Color']);links.new(normal.outputs['Normal'],p.inputs['Normal'])
pbr(wood,'wood_table');pbr(paint,'rusty_metal_02',.012)
for n in black.node_tree.nodes:
 if n.type=='BUMP':n.inputs['Strength'].default_value=0
black.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.7
black.node_tree.nodes.get('Principled BSDF').inputs['Specular IOR Level'].default_value=.025

def cube(name,loc,scale,m,bevel=.02):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=name;o.dimensions=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(m)
 if bevel:mod=o.modifiers.new('Physical softened edges','BEVEL');mod.width=bevel;mod.segments=3;o.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
 return o
def cyl(name,loc,r,depth,m,rot=(math.pi/2,0,0)):
 bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=depth,location=loc,rotation=rot);o=bpy.context.object;o.name=name;o.data.materials.append(m);mod=o.modifiers.new('Machined bevel','BEVEL');mod.width=.003;mod.segments=3;return o
cube('Floor',(0,1,-.08),(9,9,.15),wood);cube('Back wall',(0,2.1,2.1),(9,.15,4.4),wall)
cube('Solid worktable',(0,.0,.76),(3.5,1.35,.10),wood)
for x in [-1.5,1.5]:cube('Desk leg',(x,.3,.37),(.10,.10,.74),paint)
# Real cabinet with screen opening assembled from separate beveled frame pieces.
x=.64;y=.05;z=1.50;front=-.25
cube('Cabinet back',(x,.28,z),(1.72,.55,1.25),wood,.045)
cube('Upper bezel',(x,front,z+.61),(1.72,.15,.075),paint)
cube('Lower bezel',(x,front,z-.60),(1.72,.15,.085),paint)
cube('Left bezel',(x-.80,front,z),(.12,.15,1.12),paint)
cube('Control fascia',(x+.69,front,z),(.24,.15,1.12),paint)
sx=x-.11;sw=1.30;sh=sw*3/4;sy=front-.081
cube('Inner screen black',(sx,sy,z),(sw,.005,sh),black,.001)
for dz in [-sh/2-.014,sh/2+.014]:cube('Inner glass rim',(sx,sy-.002,z+dz),(sw+.04,.018,.025),steel,.005)
for dx in [-sw/2-.014,sw/2+.014]:cube('Inner glass rim',(sx+dx,sy-.002,z),(.025,.018,sh+.04),steel,.005)
for zz,rr in [(z+.24,.072),(z+.03,.045),(z-.12,.025)]:cyl('Tuning knob',(x+.66,front-.10,zz),rr,.05,brass)
for i in range(10):cube('Speaker vent',(x+.66,front-.09,z-.27+i*.013),(.20,.01,.004),black,.001)
for xx in [x-.62,x+.62]:cube('Rubber foot',(xx,.04,.85),(.13,.30,.08),black,.008)
for xx in [x-.77,x+.79]:
 for zz in [z-.43,z+.44]:cyl('Cabinet screw',(xx,front-.083,zz),.009,.008,steel)
# Close-up machined hardware: ribbed knobs, index pointers, etched dial rings.
for zz,rr in [(z+.24,.072),(z+.03,.045),(z-.12,.025)]:
 for i in range(32):
  a=i*math.tau/32
  cube('Knob grip rib',(x+.66+math.sin(a)*rr,front-.115,zz+math.cos(a)*rr),(.002,.026,.004),steel,.0007)
 cube('Dial pointer',(x+.66,front-.132,zz+rr*.45),(.003,.003,rr*.55),steel,.0006)
 for i in range(20):
  a=(i/19-.5)*math.pi*1.6
  o=cube('Dial calibration tick',(x+.66+math.sin(a)*(rr+.015),front-.084,zz+math.cos(a)*(rr+.015)),(.002,.002,.006),steel,.0003);o.rotation_euler[1]=a
# Rubber gasket and a second molded front lip.
for dz in [-sh/2-.024,sh/2+.024]:cube('Recessed black gasket',(sx,sy-.003,z+dz),(sw+.065,.012,.009),black,.003)
for dx in [-sw/2-.024,sw/2+.024]:cube('Recessed black gasket',(sx+dx,sy-.003,z),(.009,.012,sh+.065),black,.003)

cube('Upper inset lip filler',(x-.10,front-.002,z+.535),(1.43,.14,.05),paint,.006)
cube('Lower inset lip filler',(x-.10,front-.002,z-.535),(1.43,.14,.06),paint,.006)
cube('Right cabinet endcap',(x+.835,front,z),(.05,.15,1.12),paint,.012)
# Background reel deck, desk console and practical lamp.
for xx in [-.89,-.47]:
 cube('Reel wall mounting upright',(xx,2.0,1.15),(.055,.055,.9),steel,.008)
 cube('Reel mounting shelf arm',(xx,1.70,.82),(.055,.65,.055),steel,.008)
 for zz in [.82,1.54]:cyl('Bracket anchor',(xx,1.966,zz),.014,.012,brass)
cube('Reel deck',(-.68,1.4,1.25),(.54,.22,.85),paint)
for xx in [-.84,-.52]:
 cyl('Tape reel',(xx,1.265,1.50),.15,.025,reelmetal)
 for i in range(3):
  a=i*math.tau/3;cyl('Reel aperture',(xx+math.cos(a)*.075,1.246,1.5+math.sin(a)*.075),.035,.008,black)
for xx in [-.84,-.52]:
 cyl('Magnetic tape pack',(xx,1.278,1.5),.126,.025,black)
 cyl('Silver reel hub',(xx,1.235,1.5),.027,.023,reelmetal)
for xx in [-.84,-.62]:
 cube('VU meter bezel',(xx,1.275,1.15),(.16,.018,.10),steel,.005)
 cube('VU meter face',(xx,1.263,1.15),(.135,.006,.075),brass,.001)
 o=cube('VU meter needle',(xx,1.258,1.15),(.002,.003,.055),black,.0004);o.rotation_euler[1]=.4
for xx in [-.85,-.7,-.55]:cyl('Tape path capstan',(xx,1.245,1.30),.014,.045,steel)
curve=bpy.data.curves.new('Visible magnetic tape path','CURVE');curve.dimensions='3D';curve.bevel_depth=.0018;curve.bevel_resolution=2;sp=curve.splines.new('POLY');pts=[(-.94,1.222,1.39),(-.85,1.222,1.30),(-.70,1.222,1.26),(-.55,1.222,1.30),(-.42,1.222,1.39)];sp.points.add(len(pts)-1)
for point,value in zip(sp.points,pts):point.co=(*value,1)
o=bpy.data.objects.new('Threaded magnetic tape',curve);s.collection.objects.link(o);o.data.materials.append(black)
cube('Mixing console' ,(-1.03,-.20,.85),(.65,.40,.10),paint)
for i in range(8):
 cube('Fader rail',(-1.28+i*.065,-.20,.91),(.009,.25,.006),steel,.002);cube('Fader cap',(-1.28+i*.065,-.20+(i%3)*.035,.92),(.035,.035,.02),brass,.004)
cyl('Lamp stem',(-1.4,.15,1.19),.018,.75,steel,(0,0,0));cyl('Lamp base',(-1.4,.15,.83),.15,.025,paint,(0,0,0))
bpy.ops.mesh.primitive_cone_add(vertices=64,radius1=.18,radius2=.075,depth=.17,location=(-1.4,.15,1.59));bpy.context.object.data.materials.append(mat('Lamp linen',(.16,.13,.075),.94))
for face in bpy.context.object.data.polygons:face.use_smooth=True
def light(name,loc,power,color,size):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.color=color;d.shape='DISK';d.size=size;o=bpy.data.objects.new(name,d);s.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector((.4,0,1.2))-o.location).to_track_quat('-Z','Y').to_euler();return o
light('Amber practical',(-1.4,-.1,1.51),95,(1,.42,.12),.22);light('Soft cold bounce',(1.8,-1.7,2.2),45,(.48,.57,.65),2.0);light('Warm overhead',(.7,.5,2.8),80,(1,.55,.24),1.2)
hdr=os.path.join(R,'..','intro-resources','old_depot','old_depot_1k.hdr')
if os.path.exists(hdr):
 s.world.use_nodes=True;wn=s.world.node_tree.nodes;wl=s.world.node_tree.links;env=wn.new('ShaderNodeTexEnvironment');env.image=bpy.data.images.load(hdr);wl.new(env.outputs['Color'],wn.get('Background').inputs['Color']);wn.get('Background').inputs['Strength'].default_value=.045
d=bpy.data.cameras.new('Camera');cam=bpy.data.objects.new('Camera',d);s.collection.objects.link(cam);cam.location=(-.30,-3.55,1.90);target=Vector((.18,.15,1.52));cam.rotation_euler=(target-Vector(cam.location)).to_track_quat('-Z','Y').to_euler();d.lens=34;s.camera=cam;d.dof.use_dof=True;d.dof.focus_distance=(Vector((sx,sy,z))-cam.location).length;d.dof.aperture_fstop=3.5
# Replace prototype cabinet with Gabriel Radic's CC0 Poly Haven Television_01.
remove=('Cabinet','Upper bezel','Lower bezel','Left bezel','Control fascia','Inner screen','Inner glass','Rubber foot','Tuning knob','Speaker vent','Knob grip','Dial pointer','Dial calibration','Recessed black','Upper inset','Lower inset','Right cabinet')
remove += ('Reel','Bracket','Tape','Magnetic','Silver reel','VU meter','Threaded magnetic','Mixing console','Fader')
for ob in list(s.objects):
 if ob.type in {'MESH','CURVE'} and ob.name.startswith(remove):bpy.data.objects.remove(ob,do_unlink=True)
asset=os.path.abspath(os.path.join(R,'..','intro-resources','Television_01','Television_01_4k.blend'))
with bpy.data.libraries.load(asset,link=False) as (source,destination):destination.objects=source.objects
factor=3.4;origin=Vector((.64,.10,.8101))
for ob in destination.objects:
 if ob:s.collection.objects.link(ob);ob.scale=(factor,)*3;ob.location=origin
# Conservative 4:3 inscribed region inside the rounded glass, with physical glass margin.
sx=.64+(-.24+.109)/2*factor;sw=(.109+.24)*factor;sh=sw*3/4;sy=.10-.1934*factor;z=.8101+.25915*factor
corners=[(sx-sw/2,sy,z+sh/2),(sx+sw/2,sy,z+sh/2),(sx+sw/2,sy,z-sh/2),(sx-sw/2,sy,z-sh/2)]
cube('Professional flat screen insert',(sx,sy,z),(sw,.001,sh),black,.0001)
converted={}
d.dof.focus_distance=(Vector((sx,sy,z))-cam.location).length
bpy.context.view_layer.update()
# Export all original meshes with evaluated dimensions for the Unreal scene.
bpy.ops.object.select_all(action='DESELECT')
for o in s.objects:
 if o.type=='MESH':o.select_set(True)
bpy.ops.export_scene.fbx(filepath=os.path.join(R,'intro-room.fbx'),use_selection=True,apply_unit_scale=True,axis_forward='-Z',axis_up='Y',object_types={'MESH'},bake_space_transform=False)
bpy.context.view_layer.update()
proj=[]
for c in corners:
 v=world_to_camera_view(s,cam,Vector(c));proj.append([v.x*2560,(1-v.y)*1440])
manifest={'units':'meters','screenWorldCorners':corners,'screenPixelCorners':proj,'resolution':[2560,1440],'camera':{'location':list(cam.location),'rotationEuler':list(cam.rotation_euler),'lens':d.lens},'materials':[{ 'name':m.name,'color':list(m.diffuse_color),'roughness':m.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value,'metallic':m.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value} for m in bpy.data.materials if m.use_nodes]}
manifest['professionalTV']={'source':'https://polyhaven.com/a/Television_01','license':'CC0','author':'Gabriel Radic','convertedTextures':converted,'material':'Television_01'}
manifest['materialTextures']={m.name:[{'file':n.image.filepath,'name':n.image.name,'colorspace':n.image.colorspace_settings.name} for n in m.node_tree.nodes if n.type=='TEX_IMAGE'] for m in bpy.data.materials if m.use_nodes}
json.dump(manifest,open(os.path.join(R,'scene-manifest.json'),'w'),indent=2)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(R,'intro-room.blend'))
try:
 prefs=bpy.context.preferences.addons['cycles'].preferences;prefs.compute_device_type='OPTIX';prefs.get_devices()
 for device in prefs.devices:device.use=device.type!='CPU'
 s.cycles.device='GPU'
except Exception:pass
s.render.filepath=os.path.join(R,'intro-room-proof.png');bpy.ops.render.render(write_still=True)

# Phone art direction: long-lens-style orthographic closeup; screen fully visible.
cam.data.type='ORTHO';cam.data.ortho_scale=1.9;cam.data.dof.use_dof=False;cam.location=(sx,-3,z+.10);cam.rotation_euler=(Vector((sx,sy,z))-cam.location).to_track_quat('-Z','Y').to_euler()
s.render.resolution_x=1080;s.render.resolution_y=1600
bpy.context.view_layer.update()
phone=[]
for c in corners:
 v=world_to_camera_view(s,cam,Vector(c));phone.append([v.x*1080,(1-v.y)*1600])
manifest['mobile']={'resolution':[1080,1600],'screenPixelCorners':phone,'camera':{'location':list(cam.location),'rotationEuler':list(cam.rotation_euler),'type':'ORTHO','orthoScale':1.9}}
json.dump(manifest,open(os.path.join(R,'scene-manifest.json'),'w'),indent=2)
s.render.filepath=os.path.join(R,'intro-room-mobile.png');bpy.ops.render.render(write_still=True)

import bpy,os
from mathutils import Vector
root=r'C:/Users/m3lib/Documents/ChatGPT/Unsolved Mysteries - Codex Archive'
bpy.ops.wm.open_mainfile(filepath=os.path.join(root,'assets/intro-3d/intro-room.blend'))
bpy.data.objects['Back wall'].location.y=3.2
pivot=Vector((-1.4,.15,.8175))
for o in bpy.data.objects:
 if o.type=='MESH' and (o.name.startswith('Lamp ') or any(m and m.name.startswith('Lamp linen') for m in o.data.materials)):
  o.location=pivot+(o.location-pivot)*1.5;o.scale*=1.5
bpy.ops.object.select_all(action='DESELECT')
for o in bpy.data.objects:
 if o.type=='MESH':o.select_set(True)
bpy.ops.export_scene.fbx(filepath=os.path.join(root,'unreal/Geometry/intro-room-proportioned.fbx'),use_selection=True,apply_unit_scale=True,axis_forward='-Z',axis_up='Y',bake_space_transform=False,object_types={'MESH'},use_mesh_modifiers=True)

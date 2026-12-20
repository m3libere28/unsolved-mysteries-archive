import bpy,os,json,math
from mathutils import Vector,Matrix
R=os.path.dirname(os.path.abspath(__file__));base=os.path.abspath(os.path.join(R,'..','intro-3d','intro-room.blend'));bpy.ops.wm.open_mainfile(filepath=base)
added=[]
for ident,target,loc in [('book_encyclopedia_set_01',(.55,.28,.35),(-1.05,.05,.81)),('alarm_clock_01',(.30,.14,.25),(-1.65,-.10,.81)),('binder_notebook',(.58,.30,.045),(-1.72,-.65,.815)),('wooden_bookshelf_worn',(1.0,.4,2.1),(-5.2,1.0,0))]:
 folder=os.path.abspath(os.path.join(R,'..','intro-resources',ident))
 with bpy.data.libraries.load(os.path.join(folder,ident+'.blend'),link=False) as (src,dst):dst.objects=src.objects
 meshes=[o for o in dst.objects if o and o.type=='MESH' and not o.name.startswith(('wdg','Sphere_stash')) and o.name!='binder_notebook_closed'];print('OBJS',[(o.name,list(o.dimensions)) for o in meshes],flush=True)
 if ident=='book_encyclopedia_set_01':meshes=[o for o in meshes if o.name.endswith(('book01','book02','book03','book04','book05','book06'))]
 for o in meshes:bpy.context.scene.collection.objects.link(o)
 bpy.context.view_layer.update()
 points=[o.matrix_world@Vector(c) for o in meshes for c in o.bound_box];mins=Vector([min(p[i] for p in points) for i in range(3)]);maxs=Vector([max(p[i] for p in points) for i in range(3)]);size=maxs-mins;scale=3.4;print(ident,list(size),scale,flush=True);worlds={o.name:o.matrix_world.copy() for o in meshes}
 print('ASSETBOUNDS',ident,list(size),scale,flush=True)
 for o in meshes:
  world=worlds[o.name];evaluated=o.evaluated_get(bpy.context.evaluated_depsgraph_get());o.data=bpy.data.meshes.new_from_object(evaluated);o.modifiers.clear();o.constraints.clear();o.animation_data_clear();o.parent=None;o.matrix_world=Matrix.Translation(Vector(loc)) @ Matrix.Scale(scale,4) @ Matrix.Translation(-mins) @ world;added.append(o)
  for mat in o.data.materials:
   if mat and mat.use_nodes:
    for node in mat.node_tree.nodes:
     if node.type=='TEX_IMAGE' and node.image:
      node.image.filepath=os.path.join(folder,'textures',os.path.basename(node.image.filepath));node.image.reload()
 bpy.context.view_layer.update()
bpy.context.view_layer.update()
bpy.ops.object.select_all(action='DESELECT')
for o in added:o.select_set(True)
bpy.ops.export_scene.fbx(filepath=os.path.join(R,'room-props.fbx'),use_selection=True,apply_unit_scale=True,axis_forward='-Z',axis_up='Y',object_types={'MESH'})
materials={}
for o in added:
 for m in o.data.materials:
  if m and m.use_nodes:materials[m.name]=[{'file':n.image.filepath,'name':n.image.name,'colorspace':n.image.colorspace_settings.name} for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.image]
json.dump({'materials':materials,'sources':['https://polyhaven.com/a/'+x for x in ['alarm_clock_01','book_encyclopedia_set_01','binder_notebook']],'license':'CC0'},open(os.path.join(R,'props-manifest.json'),'w'),indent=2)
s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=24;s.render.resolution_percentage=60;s.render.filepath=os.path.join(R,'dressed-room-proof.png')
try:
 p=bpy.context.preferences.addons['cycles'].preferences;p.compute_device_type='OPTIX';p.get_devices()
 for d in p.devices:d.use=d.type!='CPU'
 s.cycles.device='GPU'
except:pass
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(R,'dressed-room.blend'));bpy.ops.render.render(write_still=True)

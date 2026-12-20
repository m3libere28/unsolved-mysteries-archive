import unreal,json,os,math
P=unreal.Paths.project_dir();ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
source=os.path.join(os.path.dirname(ROOT),'assets','intro-3d');m=json.load(open(os.path.join(source,'scene-manifest.json')))
if unreal.EditorAssetLibrary.does_asset_exist('/Game/IntroRoom'):unreal.EditorLevelLibrary.load_level('/Game/IntroRoom')
else:unreal.EditorLevelLibrary.new_level('/Game/IntroRoom')
unreal.SystemLibrary.execute_console_command(unreal.EditorLevelLibrary.get_editor_world(),'r.RayTracing.Shadows.SamplesPerPixel 16')
for old in unreal.EditorLevelLibrary.get_all_level_actors():unreal.EditorLevelLibrary.destroy_actor(old)
t=unreal.AssetImportTask();t.filename=os.path.join(ROOT,'Geometry','intro-room-proportioned.fbx');t.destination_path='/Game/Geometry';t.automated=True;t.replace_existing=True;t.save=True
opts=unreal.FbxImportUI();opts.import_mesh=True;opts.import_materials=True;opts.import_textures=True;opts.import_as_skeletal=False;opts.static_mesh_import_data.combine_meshes=True;t.options=opts
unreal.AssetToolsHelpers.get_asset_tools().import_asset_tasks([t])
for path in t.imported_object_paths:
 a=unreal.load_asset(path)
 if isinstance(a,unreal.StaticMesh):unreal.EditorLevelLibrary.spawn_actor_from_object(a,unreal.Vector(0,0,0))
def vec(p):return unreal.Vector(p[0]*100,-p[1]*100,p[2]*100)
mobile=os.path.exists(os.path.join(P,'mobile-mode.flag'));W,H=(1080,1600) if mobile else (2560,1440);orthoWidth=m['mobile']['camera']['orthoScale']*W/H*100
if mobile:m['camera']=m['mobile']['camera']
# Blender -Y is camera-facing; FBX swaps x/y consistently.
loc=vec(m['camera']['location']);corners=[vec(p) for p in m['screenWorldCorners']];center=sum(corners,unreal.Vector())/4
rx,ry,rz=m['camera']['rotationEuler'];forward=unreal.Vector(-math.sin(rz)*math.sin(rx),-math.cos(rz)*math.sin(rx),-math.cos(rx))
cam=unreal.EditorLevelLibrary.spawn_actor_from_class(unreal.CameraActor,loc,unreal.MathLibrary.find_look_at_rotation(loc,loc+forward*100))
cam.camera_component.set_editor_property('field_of_view',2*math.degrees(math.atan(36/(2*m['camera'].get('lens',37)))))
if mobile:
 cam.camera_component.set_editor_property('projection_mode',unreal.CameraProjectionMode.ORTHOGRAPHIC)
 cam.camera_component.set_editor_property('ortho_width',orthoWidth)
cam.camera_component.set_editor_property('aspect_ratio',W/H)
cam.camera_component.set_editor_property('constrain_aspect_ratio',True)
import re
norm=lambda x:re.sub('[^a-z0-9]','',str(x).lower())
materials={}
for mat in m['materials']:
 name='M_'+re.sub('[^a-zA-Z0-9]','_',mat['name']);asset=unreal.load_asset('/Game/Materials/'+name) if unreal.EditorAssetLibrary.does_asset_exist('/Game/Materials/'+name) else unreal.AssetToolsHelpers.get_asset_tools().create_asset(name,'/Game/Materials',unreal.Material,unreal.MaterialFactoryNew())
 if not asset:asset=unreal.load_asset('/Game/Materials/'+name)
 unreal.MaterialEditingLibrary.delete_all_material_expressions(asset)
 if 'screen' in mat['name'].lower():mat.update(roughness=.9,metallic=0)
 if 'enamel' in mat['name'].lower():mat.update(color=[.018,.021,.022,1],roughness=.58,metallic=0)
 color=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionConstant3Vector,-300,0);color.set_editor_property('constant',unreal.LinearColor(*mat['color']));unreal.MaterialEditingLibrary.connect_material_property(color,'',unreal.MaterialProperty.MP_BASE_COLOR)
 if 'linen' in mat['name'].lower():
  glow=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionConstant3Vector,-300,-200);glow.set_editor_property('constant',unreal.LinearColor(.32,.18,.065));unreal.MaterialEditingLibrary.connect_material_property(glow,'',unreal.MaterialProperty.MP_EMISSIVE_COLOR)
 spec=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionConstant,-300,300);spec.set_editor_property('r',.01 if 'screen' in mat['name'].lower() else .25);unreal.MaterialEditingLibrary.connect_material_property(spec,'',unreal.MaterialProperty.MP_SPECULAR)
 for prop,value,y in [(unreal.MaterialProperty.MP_ROUGHNESS,mat['roughness'],100),(unreal.MaterialProperty.MP_METALLIC,mat['metallic'],200)]:
  node=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionConstant,-300,y);node.set_editor_property('r',value);unreal.MaterialEditingLibrary.connect_material_property(node,'',prop)
 folder='wood_table' if 'walnut' in mat['name'].lower() else 'painted_plaster_wall' if 'plaster' in mat['name'].lower() else None
 if folder:
  texturefile=os.path.join(os.path.dirname(ROOT),'assets','intro-resources',folder,folder+'_diff_2k.jpg')
  task=unreal.AssetImportTask();task.filename=texturefile;task.destination_path='/Game/Textures';task.automated=True;task.replace_existing=True;unreal.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
  tex=unreal.load_asset(task.imported_object_paths[0]);unreal.EditorAssetLibrary.save_loaded_asset(tex);node=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionTextureSample,-500,-200);node.set_editor_property('texture',tex)
  tint=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionMultiply,-200,-200);factor=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionConstant,-400,-350);factor.set_editor_property('r',.35 if folder=='wood_table' else .18);unreal.MaterialEditingLibrary.connect_material_expressions(node,'RGB',tint,'A');unreal.MaterialEditingLibrary.connect_material_expressions(factor,'',tint,'B');unreal.MaterialEditingLibrary.connect_material_property(tint,'',unreal.MaterialProperty.MP_BASE_COLOR)
  world=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionWorldPosition,-1100,-200);scale=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionConstant,-1100,-100);scale.set_editor_property('r',.01);mul=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionMultiply,-900,-200);mask=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionComponentMask,-700,-200);mask.set_editor_property('r',True);mask.set_editor_property('g',folder=='wood_table');mask.set_editor_property('b',folder!='wood_table');unreal.MaterialEditingLibrary.connect_material_expressions(world,'',mul,'A');unreal.MaterialEditingLibrary.connect_material_expressions(scale,'',mul,'B');unreal.MaterialEditingLibrary.connect_material_expressions(mul,'',mask,'');unreal.MaterialEditingLibrary.connect_material_expressions(mask,'',node,'UVs')
  if folder=='wood_table':
   sidemask=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionComponentMask,-700,-500);sidemask.set_editor_property('r',True);sidemask.set_editor_property('g',False);sidemask.set_editor_property('b',True);unreal.MaterialEditingLibrary.connect_material_expressions(mul,'',sidemask,'')
   side=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionTextureSample,-500,-500);side.set_editor_property('texture',node.get_editor_property('texture'));unreal.MaterialEditingLibrary.connect_material_expressions(sidemask,'',side,'UVs')
   normalws=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionVertexNormalWS,-900,-700);nz=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionComponentMask,-700,-700);nz.set_editor_property('r',False);nz.set_editor_property('g',False);nz.set_editor_property('b',True);unreal.MaterialEditingLibrary.connect_material_expressions(normalws,'',nz,'');absolute=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionAbs,-500,-700);unreal.MaterialEditingLibrary.connect_material_expressions(nz,'',absolute,'')
   blend=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionLinearInterpolate,-300,-500);unreal.MaterialEditingLibrary.connect_material_expressions(side,'RGB',blend,'A');unreal.MaterialEditingLibrary.connect_material_expressions(node,'RGB',blend,'B');unreal.MaterialEditingLibrary.connect_material_expressions(absolute,'',blend,'Alpha');unreal.MaterialEditingLibrary.connect_material_expressions(blend,'',tint,'A')
  for suffix,prop in [('_rough_2k.jpg',unreal.MaterialProperty.MP_ROUGHNESS),('_nor_dx_1k.png',unreal.MaterialProperty.MP_NORMAL)]:
   task=unreal.AssetImportTask();task.filename=os.path.join(os.path.dirname(ROOT),'assets','intro-resources',folder,folder+suffix);task.destination_path='/Game/Textures';task.automated=True;task.replace_existing=True;unreal.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
   tex=unreal.load_asset(task.imported_object_paths[0]);tex.set_editor_property('srgb',False);unreal.EditorAssetLibrary.save_loaded_asset(tex)
   expr=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionTextureSample,-500,400 if prop==unreal.MaterialProperty.MP_NORMAL else 250);expr.set_editor_property('texture',tex)
   if prop==unreal.MaterialProperty.MP_NORMAL:expr.set_editor_property('sampler_type',unreal.MaterialSamplerType.SAMPLERTYPE_NORMAL)
   unreal.MaterialEditingLibrary.connect_material_expressions(mask,'',expr,'UVs');unreal.MaterialEditingLibrary.connect_material_property(expr,'RGB' if prop==unreal.MaterialProperty.MP_NORMAL else 'R',prop)
 if norm(mat['name']).startswith('television01'):
  tvdir=os.path.join(os.path.dirname(ROOT),'assets','intro-resources','Television_01','textures')
  for filename,prop,normal in [('Television_01_diff_4k.jpg',unreal.MaterialProperty.MP_BASE_COLOR,False),('Television_01_roughness_4k.jpg',unreal.MaterialProperty.MP_ROUGHNESS,False),('Television_01_metallic_4k.exr',unreal.MaterialProperty.MP_METALLIC,False),('Television_01_nor_dx_4k.exr',unreal.MaterialProperty.MP_NORMAL,True)]:
   task=unreal.AssetImportTask();task.filename=os.path.join(tvdir,filename);task.destination_path='/Game/Textures/Television';task.automated=True;task.replace_existing=True;unreal.AssetToolsHelpers.get_asset_tools().import_asset_tasks([task])
   tex=unreal.load_asset(task.imported_object_paths[0]);tex.set_editor_property('srgb',prop==unreal.MaterialProperty.MP_BASE_COLOR)
   if normal:tex.set_editor_property('compression_settings',unreal.TextureCompressionSettings.TC_NORMALMAP)
   unreal.EditorAssetLibrary.save_loaded_asset(tex)
   expr=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionTextureSample,-500,600);expr.set_editor_property('texture',tex)
   if normal:expr.set_editor_property('sampler_type',unreal.MaterialSamplerType.SAMPLERTYPE_NORMAL)
   elif prop!=unreal.MaterialProperty.MP_BASE_COLOR:expr.set_editor_property('sampler_type',unreal.MaterialSamplerType.SAMPLERTYPE_LINEAR_COLOR)
   unreal.MaterialEditingLibrary.connect_material_property(expr,'RGB' if normal or prop==unreal.MaterialProperty.MP_BASE_COLOR else 'R',prop)
 unreal.MaterialEditingLibrary.recompile_material(asset);unreal.EditorAssetLibrary.save_loaded_asset(asset);materials[norm(mat['name'])]=asset
exec(open(os.path.join(ROOT,'Scripts','import_dressing.py')).read())
for actor in unreal.EditorLevelLibrary.get_all_level_actors():
 if isinstance(actor,unreal.StaticMeshActor):
  comp=actor.static_mesh_component
  open(os.path.join(P,'material-slots.json'),'w').write(json.dumps([{'slot':str(x.material_slot_name),'material':str(x.material_interface)} for x in comp.static_mesh.static_materials],indent=2))
  for n in range(comp.get_num_materials()):
   old=comp.get_material(n);key=norm(comp.static_mesh.static_materials[n].material_slot_name)
   match=next((materials[k] for k in sorted(materials,key=len,reverse=True) if k in key),None)
   if match:comp.set_material(n,match)
for pos,power,color,size in [((-120,200,230),32,(1,.72,.44),110),((180,120,190),11,(.28,.45,.72),130),((20,-100,230),9,(.38,.52,.7),100)]:
 a=unreal.EditorLevelLibrary.spawn_actor_from_class(unreal.RectLight,unreal.Vector(*pos));a.set_actor_rotation(unreal.MathLibrary.find_look_at_rotation(a.get_actor_location(),unreal.Vector(0,50,100)),False);c=a.light_component;c.set_mobility(unreal.ComponentMobility.MOVABLE);c.set_cast_raytraced_shadows(unreal.CastRayTracedShadow.ENABLED);c.set_editor_property('intensity',power);c.set_light_color(unreal.LinearColor(*color));c.set_editor_property('source_width',size);c.set_editor_property('source_height',size)
shaft=unreal.EditorLevelLibrary.spawn_actor_from_class(unreal.SpotLight,unreal.Vector(-110,30,260),unreal.MathLibrary.find_look_at_rotation(unreal.Vector(-110,30,260),unreal.Vector(-75,-100,95)))
c=shaft.light_component;c.set_mobility(unreal.ComponentMobility.MOVABLE);c.set_editor_property('intensity',260);c.set_light_color(unreal.LinearColor(.32,.43,.58));c.set_editor_property('inner_cone_angle',12);c.set_editor_property('outer_cone_angle',25);c.set_editor_property('volumetric_scattering_intensity',5.0)
fog=unreal.EditorLevelLibrary.spawn_actor_from_class(unreal.ExponentialHeightFog,unreal.Vector(0,0,0))
fogcomp=fog.get_component_by_class(unreal.ExponentialHeightFogComponent);fogcomp.set_editor_property('fog_density',.028);fogcomp.set_editor_property('fog_max_opacity',.25);fogcomp.set_editor_property('enable_volumetric_fog',True)
pp=unreal.EditorLevelLibrary.spawn_actor_from_class(unreal.PostProcessVolume,unreal.Vector());pp.set_editor_property('unbound',True)
settings=pp.get_editor_property('settings');settings.set_editor_property('override_auto_exposure_bias',True);settings.set_editor_property('auto_exposure_bias',-1);pp.set_editor_property('settings',settings)
unreal.EditorLevelLibrary.save_current_level()
rotation=cam.get_actor_rotation();fwd=unreal.MathLibrary.get_forward_vector(rotation);right=unreal.MathLibrary.get_right_vector(rotation);up=unreal.MathLibrary.get_up_vector(rotation);focal=W/(2*math.tan(math.radians(cam.camera_component.field_of_view)/2))
projected=[]
for corner in corners:
 delta=corner-loc;depth=delta.dot(fwd);projected.append([W/2+delta.dot(right)*W/orthoWidth,H/2-delta.dot(up)*W/orthoWidth] if mobile else [W/2+focal*delta.dot(right)/depth,H/2-focal*delta.dot(up)/depth])
open(os.path.join(P,'screen-projection-mobile.json' if mobile else 'screen-projection.json'),'w').write(json.dumps({'engine':'Unreal5.8.3','resolution':[W,H],'screenPixelCorners':projected,'cameraLocation':[loc.x,loc.y,loc.z],'cameraRotation':[rotation.pitch,rotation.yaw,rotation.roll]},indent=2))
output=os.path.join(P,'render-mobile.png' if mobile else 'render-desktop.png')
if os.path.exists(output):os.remove(output)
state={'n':0,'task':None}
def tick(dt):
 state['n']+=1
 if state['n']==180:state['task']=unreal.AutomationLibrary.take_high_res_screenshot(W,H,output,camera=cam,delay=1)
 if state['n']>200 and os.path.exists(output):
  unreal.unregister_slate_post_tick_callback(handle);unreal.SystemLibrary.quit_editor()
 if state['n']>1800:unreal.unregister_slate_post_tick_callback(handle);unreal.SystemLibrary.quit_editor()
handle=unreal.register_slate_post_tick_callback(tick)

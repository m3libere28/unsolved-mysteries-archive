import unreal,json,os,re
D=os.path.join(os.path.dirname(ROOT),'assets','intro-dressing')
t=unreal.AssetImportTask();t.filename=os.path.join(D,'room-props.fbx');t.destination_path='/Game/Dressing';t.automated=True;t.replace_existing=True;t.save=True
opts=unreal.FbxImportUI();opts.import_mesh=True;opts.static_mesh_import_data.combine_meshes=True;t.options=opts
unreal.AssetToolsHelpers.get_asset_tools().import_asset_tasks([t])
for path in t.imported_object_paths:
 a=unreal.load_asset(path)
 if isinstance(a,unreal.StaticMesh):unreal.EditorLevelLibrary.spawn_actor_from_object(a,unreal.Vector())
for name,images in json.load(open(os.path.join(D,'props-manifest.json')))['materials'].items():
 assetpath='/Game/Materials/M_'+name
 asset=unreal.load_asset(assetpath) if unreal.EditorAssetLibrary.does_asset_exist(assetpath) else unreal.AssetToolsHelpers.get_asset_tools().create_asset('M_'+name,'/Game/Materials',unreal.Material,unreal.MaterialFactoryNew())
 unreal.MaterialEditingLibrary.delete_all_material_expressions(asset)
 if name.endswith('_glass'):
  asset.set_editor_property('blend_mode',unreal.BlendMode.BLEND_MASKED)
  opacity=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionConstant);opacity.set_editor_property('r',0.0);unreal.MaterialEditingLibrary.connect_material_property(opacity,'',unreal.MaterialProperty.MP_OPACITY_MASK)
 for image in images:
  f=image['file'];normal='_nor_' in f;diff='_diff_' in f
  prop=unreal.MaterialProperty.MP_NORMAL if normal else unreal.MaterialProperty.MP_BASE_COLOR if diff else unreal.MaterialProperty.MP_METALLIC if '_metal' in f else unreal.MaterialProperty.MP_ROUGHNESS
  t=unreal.AssetImportTask();t.filename=f;t.destination_path='/Game/Textures/Dressing';t.automated=True;t.replace_existing=True
  unreal.AssetToolsHelpers.get_asset_tools().import_asset_tasks([t]);tex=unreal.load_asset(t.imported_object_paths[0]);tex.set_editor_property('srgb',diff)
  if normal:tex.set_editor_property('compression_settings',unreal.TextureCompressionSettings.TC_NORMALMAP);tex.set_editor_property('flip_green_channel',True)
  unreal.EditorAssetLibrary.save_loaded_asset(tex)
  node=unreal.MaterialEditingLibrary.create_material_expression(asset,unreal.MaterialExpressionTextureSample);node.set_editor_property('texture',tex)
  if normal:node.set_editor_property('sampler_type',unreal.MaterialSamplerType.SAMPLERTYPE_NORMAL)
  elif not diff:node.set_editor_property('sampler_type',unreal.MaterialSamplerType.SAMPLERTYPE_LINEAR_COLOR)
  unreal.MaterialEditingLibrary.connect_material_property(node,'RGB' if diff or normal else 'R',prop)
 unreal.MaterialEditingLibrary.recompile_material(asset);unreal.EditorAssetLibrary.save_loaded_asset(asset);materials[norm(name)]=asset

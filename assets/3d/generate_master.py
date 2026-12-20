"""Original blank manila dossier model + Cycles material masters. No baked case text."""
import bpy, math, os, json
from mathutils import Vector
ROOT=os.path.dirname(os.path.abspath(__file__))
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
scene.render.engine='CYCLES'; scene.cycles.device='CPU'; scene.cycles.samples=96
scene.cycles.use_denoising=True; scene.render.threads_mode='FIXED';scene.render.threads=8
scene.render.resolution_x=1024;scene.render.resolution_y=1440;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.image_settings.color_mode='RGBA';scene.render.film_transparent=True
scene.view_settings.view_transform='AgX'; scene.view_settings.look='AgX - Medium High Contrast'
scene.world.color=(.15,.15,.15)
def rgb(h):
 c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
 return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c)+(1,)
def stock(name):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;n.clear()
 out=n.new('ShaderNodeOutputMaterial');p=n.new('ShaderNodeBsdfPrincipled');p.inputs['Roughness'].default_value=.88;p.inputs['Specular IOR Level'].default_value=.24;p.inputs['Sheen Weight'].default_value=.12;l.new(p.outputs['BSDF'],out.inputs['Surface'])
 uv=n.new('ShaderNodeTexCoord');coarse=n.new('ShaderNodeTexNoise');coarse.inputs['Scale'].default_value=7.5;coarse.inputs['Detail'].default_value=3;coarse.inputs['Roughness'].default_value=.7;l.new(uv.outputs['UV'],coarse.inputs['Vector'])
 ramp=n.new('ShaderNodeValToRGB');ramp.color_ramp.elements[0].position=.15;ramp.color_ramp.elements[0].color=rgb('cbb58e');ramp.color_ramp.elements[1].position=.85;ramp.color_ramp.elements[1].color=rgb('dfc99e');l.new(coarse.outputs['Fac'],ramp.inputs['Fac']);l.new(ramp.outputs['Color'],p.inputs['Base Color'])
 mapping=n.new('ShaderNodeVectorMath');mapping.operation='MULTIPLY';mapping.inputs[1].default_value=(7,45,1);l.new(uv.outputs['UV'],mapping.inputs[0]);fibers=n.new('ShaderNodeTexNoise');fibers.inputs['Scale'].default_value=15;fibers.inputs['Detail'].default_value=2;fibers.inputs['Roughness'].default_value=.72;l.new(mapping.outputs[0],fibers.inputs['Vector'])
 fine=n.new('ShaderNodeTexNoise');fine.inputs['Scale'].default_value=340;fine.inputs['Detail'].default_value=2;l.new(uv.outputs['UV'],fine.inputs['Vector']);mix=n.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=.4;l.new(fibers.outputs['Fac'],mix.inputs[1]);l.new(fine.outputs['Fac'],mix.inputs[2]);b=n.new('ShaderNodeBump');b.inputs['Strength'].default_value=.35;b.inputs['Distance'].default_value=.018;l.new(mix.outputs[0],b.inputs['Height']);l.new(b.outputs['Normal'],p.inputs['Normal'])
 # Narrow worn perimeter: discoloration is confined to the outer 2 percent.
 sep=n.new('ShaderNodeSeparateXYZ');l.new(uv.outputs['UV'],sep.inputs[0]);dist=[]
 for channel in ['X','Y']:
  sub=n.new('ShaderNodeMath');sub.operation='SUBTRACT';sub.inputs[0].default_value=1;l.new(sep.outputs[channel],sub.inputs[1]);mn=n.new('ShaderNodeMath');mn.operation='MINIMUM';l.new(sep.outputs[channel],mn.inputs[0]);l.new(sub.outputs[0],mn.inputs[1]);dist.append(mn)
 edge=n.new('ShaderNodeMath');edge.operation='MINIMUM';l.new(dist[0].outputs[0],edge.inputs[0]);l.new(dist[1].outputs[0],edge.inputs[1]);mask=n.new('ShaderNodeMapRange');mask.clamp=True;mask.inputs['From Min'].default_value=0;mask.inputs['From Max'].default_value=.018;mask.inputs['To Min'].default_value=.42;mask.inputs['To Max'].default_value=0;l.new(edge.outputs[0],mask.inputs['Value']);edgecolor=n.new('ShaderNodeMixRGB');l.new(mask.outputs[0],edgecolor.inputs[0]);l.new(ramp.outputs['Color'],edgecolor.inputs[1]);edgecolor.inputs[2].default_value=rgb('b49a72');l.new(edgecolor.outputs[0],p.inputs['Base Color'])
 # Pressure-scuff color follows the raised/depressed physical crease, not random dirt.
 base=edgecolor.outputs[0]
 for slope,offset,fade in [(.254,.656,False),(-.3585,.336,True)]:
  for shift,color,strength in [(0,'927b56',.18),(.008,'f2dfb6',.28)]:
   mul=n.new('ShaderNodeMath');mul.operation='MULTIPLY';mul.inputs[1].default_value=slope;l.new(sep.outputs['X'],mul.inputs[0]);add=n.new('ShaderNodeMath');add.operation='ADD';add.inputs[1].default_value=offset+shift;l.new(mul.outputs[0],add.inputs[0]);diff=n.new('ShaderNodeMath');diff.operation='SUBTRACT';l.new(sep.outputs['Y'],diff.inputs[0]);l.new(add.outputs[0],diff.inputs[1]);ab=n.new('ShaderNodeMath');ab.operation='ABSOLUTE';l.new(diff.outputs[0],ab.inputs[0]);maskcrease=n.new('ShaderNodeMapRange');maskcrease.clamp=True;maskcrease.inputs['From Max'].default_value=.007;maskcrease.inputs['To Min'].default_value=strength;maskcrease.inputs['To Max'].default_value=0;l.new(ab.outputs[0],maskcrease.inputs['Value']);fac=maskcrease.outputs[0]
   if fade:
    taper=n.new('ShaderNodeMapRange');taper.clamp=True;taper.inputs['From Max'].default_value=.45;taper.inputs['To Min'].default_value=1;taper.inputs['To Max'].default_value=0;l.new(sep.outputs['X'],taper.inputs['Value']);product=n.new('ShaderNodeMath');product.operation='MULTIPLY';l.new(fac,product.inputs[0]);l.new(taper.outputs[0],product.inputs[1]);fac=product.outputs[0]
   colorcrease=n.new('ShaderNodeMixRGB');l.new(fac,colorcrease.inputs[0]);l.new(base,colorcrease.inputs[1]);colorcrease.inputs[2].default_value=rgb(color);base=colorcrease.outputs[0]
 l.new(base,p.inputs['Base Color'])
 return m
material=stock('Buff compressed cotton manila — original procedural fibers')
def sheet(name,w,h,z,warp=True):
 nx,ny=64,88;verts=[];uvs=[];faces=[]
 for j in range(ny+1):
  v=j/ny*2-1
  for i in range(nx+1):
   u=i/nx*2-1;x=u*w/2*math.sqrt(1-.009*v*v);y=v*h/2*math.sqrt(1-.009*u*u)
   dz=(.004*math.sin(5*x+2*y)+.003*math.sin(13*y+.8*x)+abs(u)**14*.005*math.sin(34*v)) if warp else 0
   if warp:
    dz+=.105*math.exp(-((u-.94)**2/.025+(v+.96)**2/.018))-.022*math.exp(-((u+.953)/.018)**2)
    # Two shallow pressure ridges catch grazing light; no printed creases.
    d1=y-(.34*x+2.35);d2=y-(-.48*x-2.85)
    dz+=(.030*math.exp(-((d1-.045)/.065)**2)-.024*math.exp(-(d1/.038)**2))*math.exp(-((x+.4)/3.3)**4)
    dz+=(.025*math.exp(-((d2+.035)/.06)**2)-.019*math.exp(-(d2/.035)**2))*math.exp(-((x+1.8)/1.45)**4)
   verts.append((x,y,z+dz));uvs.append(((u+1)/2,(v+1)/2))
 for j in range(ny):
  for i in range(nx):
   k=j*(nx+1)+i;faces.append((k,k+1,k+nx+2,k+nx+1))
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update();ob=bpy.data.objects.new(name,me);scene.collection.objects.link(ob);ob.data.materials.append(material)
 layer=me.uv_layers.new(name='Manila stock coordinates')
 for poly in me.polygons:
  poly.use_smooth=True
  for loop in poly.loop_indices:layer.data[loop].uv=uvs[me.loops[loop].vertex_index]
 sol=ob.modifiers.new('Real board thickness .024 units','SOLIDIFY');sol.thickness=.024;sol.offset=-1;sol.material_offset=1;sol.material_offset_rim=1;ob.data.materials.append(material)
 bevel=ob.modifiers.new('Compressed rounded board edges','BEVEL');bevel.width=.009;bevel.segments=3
 return ob
back=sheet('Backboard with shallow wear',6.26,8.35,-.10,False)
cover=sheet('Articulated cover — left spine crease and lifted corner',6.2,8.3,.025,True)
def cube(name,loc,scale,mat,radius=.05):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);ob=bpy.context.object;ob.name=name;ob.dimensions=scale;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);ob.data.materials.append(mat);bevel=ob.modifiers.new('Soft die-cut corners','BEVEL');bevel.width=radius;bevel.segments=5;ob.modifiers.new('Weighted edge normals','WEIGHTED_NORMAL');return ob
cube('Integrated top-left index tab',(-1.85,4.27,-.095),(1.72,.38,.032),material,.10)
paper=bpy.data.materials.new('Unprinted inner archival paper');paper.diffuse_color=rgb('efe7d5');paper.use_nodes=True;paper.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=rgb('efe7d5');paper.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.94
for i in range(5):cube('Layered inner paper %02d'%i,(.008*i,-.012*i,-.075+i*.015),(6.06,8.13,.008),paper,.012)
# The hinge is actual compressed stock geometry, not a painted line.
cube('Top scored fold channel',(0,4.075,.031),(6.09,.025,.014),material,.006)
def area(name,loc,power,size):
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,0))-o.location).to_track_quat('-Z','Y').to_euler()
area('Large soft upper-left studio window',(-4.5,6.5,9),850,7)
area('Gentle neutral bounce',(5,-3,6),220,6)
area('Low grazing light for pressure creases',(-6,1,3),120,4)
cam=bpy.data.cameras.new('Near-orthographic material camera');camera=bpy.data.objects.new('Camera',cam);scene.collection.objects.link(camera);scene.camera=camera;camera.location=(0,-.65,20);camera.rotation_euler=(Vector((0,.10,0))-camera.location).to_track_quat('-Z','Y').to_euler();cam.type='ORTHO';cam.ortho_scale=9.2;cam.lens=55
scene.render.filepath=os.path.join(ROOT,'folder-master-front.png')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'folder-master.blend'))
bpy.ops.render.render(write_still=True)
tab=bpy.data.objects['Integrated top-left index tab'];tab.hide_render=True
scene.render.filepath=os.path.join(ROOT,'folder-cover-front.png');scene.cycles.samples=64
bpy.ops.render.render(write_still=True);tab.hide_render=False
# Export the evaluated board (warping + real thickness + bevels), not a quad.
evaluated=cover.evaluated_get(bpy.context.evaluated_depsgraph_get());mesh=evaluated.to_mesh();mesh.calc_loop_triangles();positions=[];normals=[];uvs=[];groups=[];last=None
for tri in mesh.loop_triangles:
 start=len(positions)//3
 if last!=tri.material_index:groups.append({'start':start,'count':0,'materialIndex':tri.material_index});last=tri.material_index
 for li in tri.loops:
  v=mesh.vertices[mesh.loops[li].vertex_index];positions.extend(round(float(a),6) for a in v.co)
  n=mesh.corner_normals[li].vector;normals.extend(round(float(a),6) for a in n)
  uvs.extend(round(float(a),6) for a in mesh.uv_layers.active.data[li].uv)
 groups[-1]['count']+=3
evaluated.to_mesh_clear()
with open(os.path.join(ROOT,'folder-cover-geometry.json'),'w') as f:json.dump({'width':6.2,'height':8.3,'positions':positions,'normals':normals,'uvs':uvs,'groups':groups,'source':'Original Blender 5.2.1 evaluated Solidify + Bevel cover'},f,separators=(',',':'))
# Bake only the procedural stock's diffuse color, without studio lighting.
bpy.ops.object.select_all(action='DESELECT');cover.select_set(True);bpy.context.view_layer.objects.active=cover
albedo=bpy.data.images.new('Manila stock albedo master',width=1024,height=1368,alpha=False);target=material.node_tree.nodes.new('ShaderNodeTexImage');target.image=albedo;material.node_tree.nodes.active=target
scene.cycles.samples=8;scene.render.bake.use_pass_direct=False;scene.render.bake.use_pass_indirect=False;scene.render.bake.use_pass_color=True;scene.render.bake.margin=8
bpy.ops.object.bake(type='DIFFUSE',pass_filter={'COLOR'})
albedo.filepath_raw=os.path.join(ROOT,'folder-stock-albedo.png');albedo.file_format='PNG';albedo.save()
height=bpy.data.images.new('Manila fiber height master',width=1024,height=1368,alpha=False);height.colorspace_settings.name='Non-Color';target.image=height
nodes=material.node_tree.nodes;links=material.node_tree.links;out=next(n for n in nodes if n.type=='OUTPUT_MATERIAL');principled=next(n for n in nodes if n.type=='BSDF_PRINCIPLED');fiber=next(n for n in nodes if n.type=='MIX_RGB' and n.blend_type=='MULTIPLY');emission=nodes.new('ShaderNodeEmission');links.new(fiber.outputs[0],emission.inputs['Color']);links.new(emission.outputs[0],out.inputs['Surface'])
bpy.ops.object.bake(type='EMIT');height.filepath_raw=os.path.join(ROOT,'folder-stock-height.png');height.file_format='PNG';height.save();links.new(principled.outputs['BSDF'],out.inputs['Surface']);nodes.remove(emission)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'folder-master.blend'))
print('ORIGINAL_FOLDER_MASTER_COMPLETE',ROOT)

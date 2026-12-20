import bpy,json,os
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
R=os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.open_mainfile(filepath=os.path.join(R,'intro-room.blend'))
s=bpy.context.scene;o=bpy.data.objects['Television_01'];me=o.data
adj=[[] for v in me.vertices]
for e in me.edges:a,b=e.vertices;adj[a].append(b);adj[b].append(a)
seen=set();glass=set()
for i in range(len(adj)):
 if i in seen:continue
 stack=[i];seen.add(i);vs=[]
 while stack:
  v=stack.pop();vs.append(v)
  for n in adj[v]:
   if n not in seen:seen.add(n);stack.append(n)
 if len(vs)==100 and min(me.vertices[v].co.x for v in vs)<-.2:glass=set(vs);break
def emission(name,color):
 m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;n.clear();e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(*color,1);out=n.new('ShaderNodeOutputMaterial');m.node_tree.links.new(e.outputs[0],out.inputs[0]);return m
black=emission('Mask black',(0,0,0));white=emission('Mask glass',(1,1,1))
for ob in s.objects:
 if ob.type=='MESH':
  ob.data.materials.clear();ob.data.materials.append(black)
  for p in ob.data.polygons:p.material_index=0
 if ob.name in {'Television_01','Professional flat screen insert'}:
  ob.data.materials.clear();ob.data.materials.append(white)
  for p in ob.data.polygons:p.material_index=0
# Entire television forms the solid occluder.
s.render.engine='CYCLES';s.cycles.samples=16;s.cycles.use_denoising=False;s.world.color=(0,0,0);s.view_settings.view_transform='Standard';s.view_settings.look='None';s.view_settings.exposure=0;s.view_settings.gamma=1;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGB'
cam=s.camera;cam.data.dof.use_dof=False
xmin=min(me.vertices[v].co.x for v in glass);xmax=max(me.vertices[v].co.x for v in glass);zmin=min(me.vertices[v].co.z for v in glass);zmax=max(me.vertices[v].co.z for v in glass);y=min(me.vertices[v].co.y for v in glass)-.0001
corners=[list(o.matrix_world@Vector(p)) for p in [(xmin,y,zmax),(xmax,y,zmax),(xmax,y,zmin),(xmin,y,zmin)]]
report={'glassLocalBounds':[xmin,xmax,zmin,zmax],'coverageWorldCorners':corners,'note':'Rendered visible original curved glass with physical bezel occlusion; black flat insert hidden. Mask remains in full-plate coordinates.'}
for name,res in [('desktop',(2560,1440)),('phone',(1080,1600))]:
 if name=='phone':
  m=json.load(open(os.path.join(R,'scene-manifest.json')))['mobile']['camera'];cam.location=m['location'];cam.rotation_euler=m['rotationEuler'];cam.data.type='ORTHO';cam.data.ortho_scale=m['orthoScale']
 s.render.resolution_x,s.render.resolution_y=res;s.render.resolution_percentage=100;bpy.context.view_layer.update()
 q=[]
 for c in corners:
  v=world_to_camera_view(s,cam,Vector(c));q.append([v.x*res[0],(1-v.y)*res[1]])
 report[name]={'resolution':res,'coveragePixelCorners':q,'mask':'tv-body-mask-'+name+'.png'}
 s.render.filepath=os.path.join(R,'tv-body-mask-'+name+'.png');bpy.ops.render.render(write_still=True)
json.dump(report,open(os.path.join(R,'tv-body-mask-metadata.json'),'w'),indent=2)

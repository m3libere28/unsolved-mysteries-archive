import unreal,runpy,os
state={'n':0}
def start(dt):
 state['n']+=1
 if state['n']==10:
  unreal.unregister_slate_post_tick_callback(handle)
  runpy.run_path(os.path.join(unreal.Paths.project_dir(),'Scripts','build_scene.py'),run_name='__main__')
handle=unreal.register_slate_post_tick_callback(start)



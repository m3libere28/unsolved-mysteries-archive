"""Fit mixed pillarboxed 4:3 and full-width 16:9 montage without cropping picture content."""
from pathlib import Path
import subprocess
import numpy as np
from PIL import Image
source=Path('C:/Users/m3lib/Desktop/Unsolved_Mysteries_30_Second_Montage.mp4')
target=Path('assets/video/selected-montage.mp4')
decoder=subprocess.Popen(['ffmpeg','-v','error','-i',str(source),'-vf','scale=960:540','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
encoder=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','960x720','-r','30','-i','-','-an','-c:v','libx264','-preset','medium','-crf','20','-movflags','+faststart',str(target)],stdin=subprocess.PIPE)
counts={'pillarbox_removed':0,'full_width_preserved':0}
while True:
 data=decoder.stdout.read(960*540*3)
 if not data:break
 if len(data)!=960*540*3:raise RuntimeError('Incomplete frame')
 a=np.frombuffer(data,dtype=np.uint8).reshape((540,960,3))
 # Strictly black encoded side bands, not merely dark scene content.
 bands=[a[:,8:112],a[:,848:952]]
 bars=all(z.mean()<5 and z.std(axis=(0,1)).max()<.8 for z in bands)
 im=Image.fromarray(a)
 if bars:
  out=im.crop((120,0,840,540)).resize((960,720),Image.Resampling.LANCZOS)
  counts['pillarbox_removed']+=1
 else:
  out=Image.new('RGB',(960,720));out.paste(im,(0,90));counts['full_width_preserved']+=1
 encoder.stdin.write(out.tobytes())
encoder.stdin.close()
if decoder.wait()!=0 or encoder.wait()!=0:raise RuntimeError('Encoding failed')
print(counts)

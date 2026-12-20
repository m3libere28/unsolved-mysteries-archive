# CRT effect source

Serenity Shader by gingerbeardman: https://github.com/gingerbeardman/webgl-crt-shader
Pinned source commit: 3b4b3447a19b8819716dfca7e0286b396fbe587f
MIT license retained in assets/vendor/crt/LICENSE. CRTShader.js is unmodified. crt-native.js is our minimal WebGL bridge; no Three.js or external CDN required.

API: import {createCRT,createOriginalDemoSource} from './crt-native.js'; const source=createOriginalDemoSource(); createCRT(source.canvas,{mount,drawSource:source.draw}); HTMLVideoElement also accepted when same-origin or CORS-authorized. Caller owns native video controls, captions, licensing and playback lifecycle.

30fps capped640x480 output, offscreen/hidden pause, reduced motion static sample, no flicker. Native controls remain outside shader. No YouTube extraction or iframe modification. Actual show footage needs an authorized local/CORS video file; demo uses original moving calibration artwork.

Owner review URLs: intro.html?crt=demo shows the effect inside the furnished television; crt-preview.html compares the original animation with actual shader curvature. Default intro.html retains the unmodified official provider player and its user controls. The native glass mask receives a small visual inner-seal fit (1.8 percent width,2.8 percent height) after geometry rendering, while provider content is never masked or distorted.

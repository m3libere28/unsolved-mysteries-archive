# Original manila folder master

Built and rendered in **Blender 5.2.1 LTS**, Cycles CPU, 96 samples for the complete folder and 64 for the cover-only view. No downloaded stock model, photograph, show artwork or baked case text is used in this material master.

The model contains a curved manila cover, real Solidify thickness and beveled edges, pressure crease geometry, a scored top hinge, left spine compression, worn corner curl, integrated tab, and five inner paper layers. The stock shader combines procedural fibers, roughness, micro-bump and restrained crease/rim wear. Large area lights provide the render's illumination.

## Reproduce

From the project directory:

```powershell
& 'C:/Program Files/Blender Foundation/Blender 5.2/blender.exe' --background --factory-startup --python assets/3d/generate_master.py
python assets/3d/optimize_assets.py
```

`folder-master.blend` and `generate_master.py` are editable source. The PNG files are render/bake evidence. `folder-cover-geometry.json` is the unoptimized evaluated mesh export and is **not requested by the website**.

## Website assets

- `folder-cover-surface.webp`: cover-only, trimmed transparent silhouette for DOM composition.
- `folder-master-front.webp`: complete raytraced blank folder including tab.
- `folder-cover-front.webp`: complete cover-only camera frame.
- `folder-stock-albedo.webp`: diffuse stock color, shared by CSS and the WebGL material.
- `folder-stock-height.webp`: procedural fiber height; non-color material input.
- `folder-cover-runtime.json`: tiny binary layout/material-group manifest.
- `folder-cover.mesh`: manually gzip-compressed, quantized mesh; 249,872 bytes.
- `folder-cover.bin`: 377,952-byte uncompressed compatibility fallback.

The runtime mesh has 13,506 deduplicated vertices, 26,976 triangles and two material draw groups. JavaScript decompresses the `.mesh` bytes itself; it does not depend on GitHub Pages supplying a compression header. Positions/normals/UVs use 16-bit packing, with position ranges in the manifest. The render loop remains on demand. Case text, current-status labels and photographs are applied separately and remain accessible as HTML in the reader.

## DOM page snapshots

The reader lazy-loads the unmodified **html2canvas 1.4.1** UMD build from `html2canvas-1.4.1.min.js`; its MIT notice is retained and `html2canvas-LICENSE.txt` includes the license. Source: https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js. Project documentation: https://html2canvas.hertzen.com/documentation.

Snapshots render the existing `.reader-content` composition in a detached cloned dialog, with native closed disclosures explicitly collapsed and a static range-control representation. No live reading content is mutated. Cross-origin images are attempted with CORS, tainted canvases and proxies are disallowed. Captures are cached for at most three page/viewport/scroll states; only the current page and one anticipated neighbor are warmed in the background. The actual selectable HTML remains the resting reader. Snapshot failure or delay retains the legible text-based texture fallback.

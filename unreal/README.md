# Unreal splash plate production

This is the actual Unreal Engine 5.8.3 editor project used to import the Blender scene and render the web splash background. The browser uses optimized rendered plates; it does not require Unreal, a GPU server, or Pixel Streaming.

`Content/Python/init_unreal.py` defers the build script until the editor is initialized. `Scripts/build_scene.py` imports `../assets/intro-3d/intro-room.fbx`, overrides procedural materials with real PBR maps, builds movable warm/cool lighting, and captures the camera with the automation screenshot API. Shader Model 6 and hardware ray tracing are configured explicitly because the project otherwise starts with SM5 and disables ray tracing.

Launch `UnrealEditor-Cmd.exe ArchiveIntro.uproject -unattended -nosplash -RenderOffscreen -dx12 -sm6 -stdout -FullStdOutLogOutput` using absolute paths. Initial SM6 and ray tracing shader compilation takes longer than subsequent runs.

The absence of `mobile-mode.flag` renders 2560×1440 desktop. Creating that flag renders 1080×1600 portrait with an orthographic camera that keeps the full 4:3 screen visible. The resulting `screen-projection*.json` files are derived from the actual Unreal camera, not guessed CSS coordinates. Their corner order is top-left, top-right, bottom-right, bottom-left. Perspective quads require a projective transform, not only a bounding rectangle.

Large source/intermediate files in `Content/`, `DerivedDataCache/`, `Intermediate/`, `Saved/`, logs and raw PNGs are production assets, not published website files. Copy only reviewed optimized outputs into the web assets directory.

Current intermediate renders are integration proofs, not a claim that the photorealism review is complete. Source/texture licensing is documented in `../assets/intro-resources/`.

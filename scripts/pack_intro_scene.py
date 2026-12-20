"""Package approved offline renders and their exact camera projections for the web.

Run only after visual review of both engine frames. Source models/maps remain
offline; this produces two optimized plates and a small runtime manifest.
"""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "intro-scene"


def package(kind, image_name, projection_name):
    projection = json.loads((ROOT / "unreal" / projection_name).read_text())
    image = Image.open(ROOT / "unreal" / image_name)
    width, height = image.size
    assert projection["resolution"] == [width, height], "Camera/image size mismatch"
    corners = projection["screenPixelCorners"]
    assert len(corners) == 4 and all(len(p) == 2 for p in corners)
    assert all(0 <= x <= width and 0 <= y <= height for x, y in corners), "Screen is cropped"
    area = abs(sum(corners[i][0] * corners[(i+1) % 4][1] - corners[(i+1) % 4][0] * corners[i][1] for i in range(4))) / 2
    assert area > width * height * .1, "Screen is too small for the entrance"
    target = f"room-{kind}.webp"
    image.convert("RGB").save(OUT / target, "WEBP", quality=92, method=6)
    return {"image": f"assets/intro-scene/{target}", "resolution": [width, height], "screenPixelCorners": corners}


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True, parents=True)
    manifest = {
        "pipeline": "Blender scene assembly, Unreal Engine offline rendering, browser-projected official player",
        "resources": "docs/INTRO_SCENE_RESOURCES.md",
        "desktop": package("desktop", "render-desktop.png", "screen-projection.json"),
        "mobile": package("phone", "render-mobile.png", "screen-projection-mobile.json"),
    }
    (OUT / "scene.json").write_text(json.dumps(manifest, indent=2) + "\n")
    print(json.dumps({p.name: p.stat().st_size for p in OUT.iterdir()}, indent=2))

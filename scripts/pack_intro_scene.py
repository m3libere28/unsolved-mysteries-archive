"""Package approved offline renders and their exact camera projections for the web.

Run only after visual review of both engine frames. Source models/maps remain
offline; this produces two optimized plates and a small runtime manifest.
"""
import json
import sys
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance, ImageOps

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "intro-scene"
RELEASE = "room-scale-dust-4"
GLASS = json.loads((ROOT / "assets" / "intro-3d" / "screen-mask-metadata.json").read_text())


def tight_coverage(corners, matte):
    """Fit the player to the actual matte, avoiding unnecessary UI clipping.

    The curved mesh's frontmost bounding plane overscans its recessed edges.
    Rectify the visible matte into that plane, measure its occupied bounds,
    then project those tight bounds back with the same homography.
    """
    (x0,y0),(x1,y1),(x2,y2),(x3,y3) = corners
    dx1,dx2,dx3 = x1-x2,x3-x2,x0-x1+x2-x3
    dy1,dy2,dy3 = y1-y2,y3-y2,y0-y1+y2-y3
    det = dx1*dy2-dx2*dy1
    g,h = (dx3*dy2-dx2*dy3)/det,(dx1*dy3-dx3*dy1)/det
    a,b,c = x1-x0+g*x1,x3-x0+h*x3,x0
    d,e,f = y1-y0+g*y1,y3-y0+h*y3,y0
    # Sample beyond the model bounds to include the small art-directed inner-rim fit.
    k = 1-g*.05-h*.05
    a,b,c,d,e,f,g,h = a*1.1/k,b*1.1/k,(c-a*.05-b*.05)/k,d*1.1/k,e*1.1/k,(f-d*.05-e*.05)/k,g*1.1/k,h*1.1/k
    rw,rh = 1280,960
    flat = matte.transform((rw,rh),Image.Transform.PERSPECTIVE,
        (a/rw,b/rh,c,d/rw,e/rh,f,g/rw,h/rh),Image.Resampling.BICUBIC)
    left,top,right,bottom = flat.point(lambda v:255 if v>8 else 0).getbbox()
    u0,v0,u1,v1 = max(0,(left-1)/rw),max(0,(top-1)/rh),min(1,(right+1)/rw),min(1,(bottom+1)/rh)
    def project(u,v):
        return [(a*u+b*v+c)/(g*u+h*v+1),(d*u+e*v+f)/(g*u+h*v+1)]
    return [project(u,v) for u,v in [(u0,v0),(u1,v0),(u1,v1),(u0,v1)]]


def package(kind, image_name, projection_name):
    projection = json.loads((ROOT / "unreal" / projection_name).read_text())
    image = Image.open(ROOT / "unreal" / image_name)
    width, height = image.size
    assert projection["resolution"] == [width, height], "Camera/image size mismatch"
    glass = GLASS[kind]
    assert glass["resolution"] == [width, height], "Glass mask/camera size mismatch"
    corners = glass["coveragePixelCorners"]
    assert len(corners) == 4 and all(len(p) == 2 for p in corners)
    # The full coverage rectangle can overscan slightly at the bowed corners;
    # only the actual visible-glass silhouette is displayed by the alpha matte.
    assert all(-width*.05 <= x <= width*1.05 and -height*.05 <= y <= height*1.05 for x,y in corners)
    area = abs(sum(corners[i][0] * corners[(i+1) % 4][1] - corners[(i+1) % 4][0] * corners[i][1] for i in range(4))) / 2
    assert area > width * height * .1, "Screen is too small for the entrance"
    target = f"room-{kind}.webp"
    if "--masks-only" not in sys.argv:
        frame = ImageEnhance.Color(image.convert("RGB")).enhance(.78)
        ImageEnhance.Brightness(frame).enhance(.95).save(OUT / target, "WEBP", quality=92, method=6)
    matte = Image.open(ROOT / "assets" / "intro-3d" / glass["mask"]).convert("L")
    assert matte.size == (width, height)
    # Remove sub-visible render dithering in solid regions, retain edge antialiasing.
    matte = matte.point(lambda value: 0 if value < 8 else 255 if value > 247 else value)
    left,top,right,bottom = matte.getbbox()
    cx,cy = (left+right)/2,(top+bottom)/2
    # User-requested visual fit over the dark inner seal, not the metal bezel.
    sx,sy = 1.018,1.028
    matte = matte.transform(matte.size,Image.Transform.AFFINE,
        (1/sx,0,cx*(1-1/sx),0,1/sy,cy*(1-1/sy)),Image.Resampling.BICUBIC)
    matte = matte.filter(ImageFilter.GaussianBlur(2)).point(lambda v:max(0,min(255,round((v-64)*255/128))))
    corners = tight_coverage(corners, matte)
    mask = Image.new("RGBA", matte.size, (255,255,255,255))
    mask.putalpha(matte)
    mask_name = f"glass-{kind}.webp"
    mask.save(OUT / mask_name, "WEBP", lossless=True, method=6)
    body = Image.open(ROOT / "assets" / "intro-3d" / f"tv-body-mask-{kind}.png").convert('L')
    body = body.point(lambda value:0 if value<8 else 255 if value>247 else value)
    air = Image.new('RGBA',body.size,(255,255,255,255));air.putalpha(ImageOps.invert(body))
    air_name=f'air-{kind}.webp';air.save(OUT/air_name,'WEBP',lossless=True,method=6)
    return {"image": f"assets/intro-scene/{target}?v={RELEASE}", "mask": f"assets/intro-scene/{mask_name}?v={RELEASE}", "airMask":f"assets/intro-scene/{air_name}?v={RELEASE}", "resolution": [width, height], "screenPixelCorners": corners, "flatPlayerCorners": projection["screenPixelCorners"]}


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
